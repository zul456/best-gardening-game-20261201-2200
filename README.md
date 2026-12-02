[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zul456/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zul456/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpetal Acres

An entry for the make.fun bounty [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200): build the best gardening game.

You have one year — four seasons, four days each — and fifteen beds of
soil. Plant Sunpetal, Moonberry and Ember Pumpkin seeds, keep them watered
with the can, pull the weeds, shoo the aphids, and pick each crop the day
it ripens. Every harvest pays coins; coins buy more seeds. Crops grow
faster in the seasons they love, and when winter ends the harvest festival
tells you how the year went.

## How to run and play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Controls:

- **Mouse** — click a bed to plant, water or harvest; click a seed in the
  shop to buy it.
- **1 / 2 / 3** — pick Sunpetal, Moonberry or Ember Pumpkin seeds.
- **W** — take the watering can in hand (or put it away).
- **P** — pause. **M** — mute. **R** — restart.

The season calendar sits at the top with the day clock; the seed shop and
harvest basket are on the right; the toolbar at the bottom shows your
seeds and the can's water level. A ripe crop glows — click it before the
season turns.

## Goal

End the year with the biggest harvest. Sunpetal is quick and cheap,
Moonberry pays better, and Ember Pumpkin is slow but worth 70 coins. A
watered bed grows twice as fast, a weedy one barely grows at all, and
aphids nibble a crop back down. The best score is kept in your browser.

## Screenshots

The four images under `screenshots/` are real renders of this game's own
code, staged deterministically with `?shot=title|play|harvest|season&seed=7`.

## Tech

- `game/` — vanilla JavaScript ES modules and canvas 2D; synthesized
  WebAudio effects, no audio or image files, no libraries, no network.
- `main.ts` — the Node 22 program that hands the game in (copies `game/`
  and `screenshots/` to `/output` and writes `dossier.json`).
- `vendor/makefun-game.ts` — the make.fun dossier library, copied unchanged
  from the competition kit.

MIT licensed. Original idea, art, sounds and names — not a copy of any
commercial game.

Referral code: `kz2xm0e8`
