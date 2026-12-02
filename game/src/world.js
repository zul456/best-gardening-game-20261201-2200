// Sunpetal Acres: the garden itself. A world is fifteen soil plots, a seed
// pouch, a harvest basket, a watering can, and a year of four seasons.
// Everything the player does — plant, water, harvest, pull weeds, shoo
// aphids, buy seeds — runs through here, and so does the clock: a day is
// ten seconds, a season four days, and at the end of winter the harvest
// festival closes the year and the final score is shown.
import {
  CAN_MAX,
  CAN_PER_WATER,
  CAN_REFILL_PER_SECOND,
  CROPS,
  DAY_SECONDS,
  DRY_GROWTH,
  GRID,
  MOISTURE_DECAY_PER_SECOND,
  PANEL,
  PEST_NIBBLE_PER_SECOND,
  PEST_SPAWN_PER_SECOND,
  SCORE_PER_HARVEST,
  SEASONS,
  SEASON_DAYS,
  START_COINS,
  START_SEEDS,
  STAGE_BUDDING,
  STAGE_RIPE,
  TOOLBAR,
  WATERED_GROWTH,
  WEED_GROWTH,
  WEED_SPAWN_PER_SECOND,
} from './config.js';
import { createRng } from './random.js';

export const PLOT_COUNT = GRID.cols * GRID.rows;

/** The centre of a plot, in field coordinates. */
export function plotCentre(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.plotW + GRID.gapX) + GRID.plotW / 2,
    y: GRID.y + row * (GRID.plotH + GRID.gapY) + GRID.plotH / 2,
  };
}

/** Which plot, if any, a point in field coordinates falls on. */
export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const c = plotCentre(i);
    if (Math.abs(x - c.x) <= GRID.plotW / 2 && Math.abs(y - c.y) <= GRID.plotH / 2) return i;
  }
  return -1;
}

/** Which seed-shop row, if any, a point falls on (right panel). */
export function shopRowAt(x, y) {
  if (x < PANEL.x + 16 || x > PANEL.x + PANEL.w - 16) return -1;
  for (let i = 0; i < CROPS.length; i += 1) {
    const top = PANEL.y + 52 + i * 56;
    if (y >= top && y <= top + 48) return i;
  }
  return -1;
}

/** Which toolbar button, if any, a point falls on. */
export function toolbarHit(x, y) {
  if (y < TOOLBAR.y + 8 || y > TOOLBAR.y + TOOLBAR.h - 8) return null;
  for (let i = 0; i < CROPS.length; i += 1) {
    const left = TOOLBAR.x + 8 + i * 148;
    if (x >= left && x <= left + 136) return { type: 'seed', index: i };
  }
  const canLeft = TOOLBAR.x + 8 + 3 * 148;
  if (x >= canLeft && x <= canLeft + 136) return { type: 'can' };
  return null;
}

/** Growth stage 0..4 from a plot's progress: seed, sprout, growing, budding, ripe. */
export function stageOf(plot) {
  if (plot.crop === null) return -1;
  if (plot.progress >= 1) return STAGE_RIPE;
  return Math.min(STAGE_BUDDING, Math.floor(plot.progress * 4));
}

function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0.35, weed: false, pest: false, phase: 0 };
}

export function createWorld(seed, demo = false) {
  const world = {
    seed,
    rng: createRng(seed),
    time: 0,
    stepCount: 0,
    demo,
    plots: [],
    seeds: [...START_SEEDS],
    harvested: [0, 0, 0],
    coins: START_COINS,
    coinsEarned: 0,
    score: 0,
    selectedSeed: 0,
    mode: 'seed',
    can: CAN_MAX,
    dayTime: 0,
    day: 1,
    season: 0,
    over: false,
    hoverPlot: -1,
    effects: [],
    banner: { text: '', timer: 0 },
    notice: { text: '', timer: 0 },
    totalPlanted: 0,
    totalHarvested: 0,
  };
  resetWorld(world, seed, demo);
  return world;
}

export function resetWorld(world, seed, demo = false) {
  world.seed = seed;
  world.rng = createRng(seed);
  world.time = 0;
  world.stepCount = 0;
  world.demo = demo;
  world.plots = Array.from({ length: PLOT_COUNT }, () => emptyPlot());
  world.seeds = [...START_SEEDS];
  world.harvested = [0, 0, 0];
  world.coins = START_COINS;
  world.coinsEarned = 0;
  world.score = 0;
  world.selectedSeed = 0;
  world.mode = 'seed';
  world.can = CAN_MAX;
  world.dayTime = 0;
  world.day = 1;
  world.season = 0;
  world.over = false;
  world.hoverPlot = -1;
  world.effects = [];
  world.banner = { text: '', timer: 0 };
  world.notice = { text: '', timer: 0 };
  world.totalPlanted = 0;
  world.totalHarvested = 0;
  if (demo) {
    // The title screen's garden: beds already growing at several stages,
    // so the first frame shows what the game is. Progress is spread across
    // all five stages on purpose — a title full of ripe crops would look
    // finished before the player has begun.
    const mix = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2];
    const starts = [0.1, 0.3, 0.55, 0.75, 1, 0.2, 0.4, 0.6, 1, 0.15, 0.35, 0.5, 0.7, 0.25, 0.45];
    for (let i = 0; i < PLOT_COUNT; i += 1) {
      const plot = world.plots[i];
      plot.crop = mix[i];
      plot.progress = starts[i];
      plot.moisture = 0.8;
      plot.phase = world.rng.next() * Math.PI * 2;
    }
  }
  for (const plot of world.plots) plot.phase = world.rng.next() * Math.PI * 2;
}

function seasonName(world) {
  return SEASONS[world.season].name;
}

function growthMultiplier(world, plot) {
  const crop = CROPS[plot.crop];
  let rate = plot.moisture > 0.25 ? WATERED_GROWTH : DRY_GROWTH;
  if (crop.favoured.includes(world.season)) rate *= 1.35;
  else rate *= 0.8;
  if (plot.weed) rate *= WEED_GROWTH;
  return rate;
}

function say(world, text) {
  world.notice = { text, timer: 1.6 };
}

export function buySeed(world, index, audio) {
  const crop = CROPS[index];
  if (world.coins < crop.seedCost) {
    say(world, `Need ${crop.seedCost} coins for ${crop.name}`);
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[index] += 1;
  world.selectedSeed = index;
  world.mode = 'seed';
  if (audio) audio.click();
  say(world, `Bought 1 ${crop.name} seed`);
  return true;
}

export function plantPlot(world, index, audio) {
  const plot = world.plots[index];
  if (plot.crop !== null) return false;
  const crop = world.selectedSeed;
  if (world.seeds[crop] <= 0) {
    say(world, `No ${CROPS[crop].name} seeds — buy more`);
    return false;
  }
  world.seeds[crop] -= 1;
  plot.crop = crop;
  plot.progress = 0;
  plot.moisture = 0.55;
  plot.weed = false;
  plot.pest = false;
  world.totalPlanted += 1;
  if (audio) audio.plant();
  return true;
}

export function waterPlot(world, index, audio) {
  const plot = world.plots[index];
  if (world.can < CAN_PER_WATER) {
    say(world, 'Can is empty — wait for a refill');
    return false;
  }
  world.can -= CAN_PER_WATER;
  plot.moisture = 1;
  const c = plotCentre(index);
  for (let i = 0; i < 6; i += 1) {
    world.effects.push({
      kind: 'drop',
      x: c.x + world.rng.range(-46, 46),
      y: c.y + world.rng.range(-30, 10),
      t: 0.55,
      max: 0.55,
    });
  }
  if (audio) audio.water();
  return true;
}

export function harvestPlot(world, index, audio) {
  const plot = world.plots[index];
  if (plot.crop === null || plot.progress < 1) return false;
  const crop = CROPS[plot.crop];
  world.coins += crop.sell;
  world.coinsEarned += crop.sell;
  world.score += crop.sell + SCORE_PER_HARVEST;
  world.harvested[plot.crop] += 1;
  world.totalHarvested += 1;
  const c = plotCentre(index);
  for (let i = 0; i < 8; i += 1) {
    world.effects.push({
      kind: 'spark',
      x: c.x + world.rng.range(-50, 50),
      y: c.y + world.rng.range(-40, 30),
      t: 0.7,
      max: 0.7,
    });
  }
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = 0.4;
  if (audio) {
    audio.harvest();
    audio.coin();
  }
  say(world, `+${crop.sell} coins — ${crop.name} harvested`);
  return true;
}

/** The one-click context action on a plot: weed, pest, harvest, plant, water. */
export function clickPlot(world, index, audio) {
  const plot = world.plots[index];
  if (plot.weed) {
    plot.weed = false;
    if (audio) audio.weed();
    say(world, 'Weed pulled');
    return true;
  }
  if (plot.pest) {
    plot.pest = false;
    if (audio) audio.pest();
    say(world, 'Aphids shooed away');
    return true;
  }
  if (plot.crop !== null && plot.progress >= 1) return harvestPlot(world, index, audio);
  if (plot.crop === null) {
    if (world.mode === 'can') return waterPlot(world, index, audio);
    return plantPlot(world, index, audio);
  }
  // A growing crop: water it when the can is in hand or the soil is dry.
  if (world.mode === 'can' || plot.moisture <= 0.25) return waterPlot(world, index, audio);
  return plantPlot(world, index, audio);
}

function spawnWeedsAndPests(world, dt) {
  if (world.rng.next() < WEED_SPAWN_PER_SECOND * dt) {
    const candidates = world.plots.map((p, i) => (p.weed ? -1 : i)).filter((i) => i >= 0);
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(world.rng.next() * candidates.length)];
      world.plots[pick].weed = true;
    }
  }
  if (world.rng.next() < PEST_SPAWN_PER_SECOND * dt) {
    const candidates = world.plots
      .map((p, i) => (p.crop !== null && p.progress < 1 && !p.pest ? i : -1))
      .filter((i) => i >= 0);
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(world.rng.next() * candidates.length)];
      world.plots[pick].pest = true;
    }
  }
}

function advanceClock(world, dt, audio) {
  world.dayTime += dt;
  if (world.dayTime < DAY_SECONDS) return;
  world.dayTime -= DAY_SECONDS;
  world.day += 1;
  if (world.day <= SEASON_DAYS) return;
  world.day = 1;
  world.season += 1;
  if (world.season >= SEASONS.length) {
    world.season = SEASONS.length - 1;
    world.over = true;
    if (audio) audio.over();
    return;
  }
  world.banner = { text: `${seasonName(world)} has arrived`, timer: 2.4 };
  if (audio) audio.season();
}

export function stepWorld(world, dt, input, audio) {
  if (world.over) return;
  world.time += dt;
  world.stepCount += 1;

  // Keyboard: 1/2/3 pick a seed, W takes the watering can in hand.
  if (input) {
    if (input.justPressed.has('Digit1')) { world.selectedSeed = 0; world.mode = 'seed'; }
    if (input.justPressed.has('Digit2')) { world.selectedSeed = 1; world.mode = 'seed'; }
    if (input.justPressed.has('Digit3')) { world.selectedSeed = 2; world.mode = 'seed'; }
    if (input.justPressed.has('KeyW')) world.mode = world.mode === 'can' ? 'seed' : 'can';
  }

  // The title garden is a backdrop, not a game in progress: its plants
  // sway, but nothing grows, dries, spawns or ages while it waits.
  if (world.demo) {
    for (const plot of world.plots) plot.phase += dt;
    return;
  }

  // Growth, drying, and the can refilling on its own.
  for (const plot of world.plots) {
    plot.phase += dt;
    if (plot.crop !== null && plot.progress < 1) {
      const rate = growthMultiplier(world, plot);
      plot.progress = Math.min(1, plot.progress + (dt * rate) / CROPS[plot.crop].growSeconds);
      if (plot.pest) plot.progress = Math.max(0, plot.progress - dt * PEST_NIBBLE_PER_SECOND);
    }
    plot.moisture = Math.max(0, plot.moisture - dt * MOISTURE_DECAY_PER_SECOND);
  }
  world.can = Math.min(CAN_MAX, world.can + dt * CAN_REFILL_PER_SECOND);
  spawnWeedsAndPests(world, dt);

  // Mouse: hover highlight, then the click.
  if (input) {
    world.hoverPlot = plotAt(input.mouse.x, input.mouse.y);
    if (input.mouse.clicked) {
      const tool = toolbarHit(input.mouse.x, input.mouse.y);
      if (tool) {
        if (tool.type === 'seed') {
          world.selectedSeed = tool.index;
          world.mode = 'seed';
          if (audio) audio.click();
        } else {
          world.mode = world.mode === 'can' ? 'seed' : 'can';
          if (audio) audio.click();
        }
      } else {
        const shop = shopRowAt(input.mouse.x, input.mouse.y);
        if (shop >= 0) buySeed(world, shop, audio);
        else {
          const plot = plotAt(input.mouse.x, input.mouse.y);
          if (plot >= 0) clickPlot(world, plot, audio);
        }
      }
    }
  }

  for (const fx of world.effects) fx.t -= dt;
  world.effects = world.effects.filter((fx) => fx.t > 0);
  if (world.banner.timer > 0) world.banner.timer -= dt;
  if (world.notice.timer > 0) world.notice.timer -= dt;

  advanceClock(world, dt, audio);
}
