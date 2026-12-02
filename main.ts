// Sunpetal Acres, handed in (Node 22, standard library only): the game is
// this directory's game/ folder — plain static files a desktop browser loads
// offline — and this program copies game/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The caps the scorer enforces: too many screenshots, one too big, too many
// files under game/, or a path too long, and the entry is refused before it
// is ever judged. buildDossier stops at the first refusal it meets, so the
// helper below finds them all first and prints every one.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(allRefusals(out, caps, err));
  process.exitCode = 1;
}

// ---- refusal report: every reason buildDossier would refuse, in one go ----

/** One line per problem, in the same words the dossier caps use. */
function allRefusals(dir: string, caps: DossierCaps, first: Error): string {
  const found: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');

  const entriesOf = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // game/: walk the whole tree, count entries and bytes, flag long paths.
  const gameDir = join(dir, 'game');
  let gameEntries = 0;
  let gameBytes = 0;
  const topCounts = new Map<string, number>();
  try {
    if (!lstatSync(gameDir).isDirectory()) throw new Error('not a directory');
    const stack: string[] = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const shown = rel === '' ? 'game/' : `game/${rel}/`;
      for (const entry of entriesOf(rel === '' ? gameDir : join(gameDir, rel), shown)) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > GAME_PATH_MAX_BYTES) {
          found.push(`dossier cap: game/${path} is a path of ${num(Buffer.byteLength(path))} bytes (max ${num(GAME_PATH_MAX_BYTES)})`);
        }
        gameEntries += 1;
        const top = path.split('/')[0]!;
        topCounts.set(top, (topCounts.get(top) ?? 0) + (rel === '' ? 0 : 1));
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) gameBytes += st.size;
        else found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  } catch {
    found.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
  }
  if (gameEntries > caps.game_max_files) {
    const most = [...topCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `game/${top}/ (${num(count)})`);
    found.push(`dossier cap: game/ has ${num(gameEntries)} files and directories (max ${num(caps.game_max_files)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
  }
  if (gameBytes > caps.game_max_bytes) {
    found.push(`dossier cap: game/'s files come to ${num(gameBytes)} bytes (max ${num(caps.game_max_bytes)})`);
  }
  try {
    const index = lstatSync(join(gameDir, 'index.html'));
    if (!index.isFile()) found.push('dossier: game/index.html is a directory, not the page');
    else if (index.size > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${num(index.size)} bytes (max ${num(INDEX_HTML_MAX_BYTES)})`);
  } catch {
    found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }

  // screenshots/: plain files only, at most four, each a PNG or a JPEG.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  try {
    if (!lstatSync(shotsDir).isDirectory()) throw new Error('not a directory');
    const shots = entriesOf(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${num(shots.length)} files (max ${num(maxShots)}): ${shots.join(', ')}`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const path = join(shotsDir, name);
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${num(bytes)} bytes (max ${num(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${first.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${first.message})`,
  ].join('\n');
}
