// Sunpetal Acres: the constants that shape the garden — the field, the beds,
// the three crops, the four seasons, and the clock that turns days into a year.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const BEST_KEY = 'sunpetal-acres-best';

// The garden bed grid: 5 columns by 3 rows of soil plots.
export const GRID = { cols: 5, rows: 3, x: 48, y: 120, plotW: 150, plotH: 140, gapX: 16, gapY: 16 };

// The right-hand panel: seed shop on top, harvest basket below it.
export const PANEL = { x: 884, y: 120, w: 364, h: 452 };

// The bottom toolbar: seed picks, the watering can, and the hints.
export const TOOLBAR = { x: 48, y: 596, w: 814, h: 104 };

// Growth stages a crop passes through, from seed to ripe.
export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_BUDDING = 3;
export const STAGE_RIPE = 4;

// Each crop: how long it takes to ripen (seconds of watered growth),
// what a seed costs, what a harvest pays, and which seasons favour it.
// A day is ten seconds, so the quick crop takes about a day and a half,
// the slow one most of a season — the garden rewards planning, not spam.
export const CROPS = [
  { name: 'Sunpetal', growSeconds: 14, seedCost: 5, sell: 15, favoured: [0, 1], colour: '#ffd23f', leaf: '#3f9e4d' },
  { name: 'Moonberry', growSeconds: 24, seedCost: 12, sell: 35, favoured: [2, 0], colour: '#9b6dd6', leaf: '#5b7fb8' },
  { name: 'Ember Pumpkin', growSeconds: 38, seedCost: 25, sell: 70, favoured: [1, 2], colour: '#ff7a2f', leaf: '#c25e1e' },
];

// The four seasons, in order. A season lasts SEASON_DAYS days; a day lasts
// DAY_SECONDS of real time. A full year is four seasons, then the harvest
// festival ends the run and the final score is shown.
export const SEASONS = [
  { name: 'Spring', colour: '#7cc46a', sky: '#bfe8a8' },
  { name: 'Summer', colour: '#f2b234', sky: '#ffe9a8' },
  { name: 'Autumn', colour: '#d97b2f', sky: '#f2c48d' },
  { name: 'Winter', colour: '#7fa8c9', sky: '#d7e6f2' },
];
export const DAY_SECONDS = 10;
export const SEASON_DAYS = 4;

// Watering: a plot's moisture runs 0..1 and dries out; a watered plot grows
// twice as fast. The can holds CAN_MAX water, spends CAN_PER_WATER per
// watering, and refills on its own.
export const CAN_MAX = 100;
export const CAN_PER_WATER = 10;
export const CAN_REFILL_PER_SECOND = 4;
export const MOISTURE_DECAY_PER_SECOND = 0.06;
export const WATERED_GROWTH = 2;
export const DRY_GROWTH = 0.45;

// Weeds slow a plot's growth; aphids nibble it back. Both are cleared with
// a click, and both keep the garden from ever running itself.
export const WEED_SPAWN_PER_SECOND = 0.05;
export const PEST_SPAWN_PER_SECOND = 0.035;
export const WEED_GROWTH = 0.35;
export const PEST_NIBBLE_PER_SECOND = 0.03;

// Starting purse and seed pouch.
export const START_COINS = 40;
export const START_SEEDS = [4, 2, 1];

// Score: every coin earned counts, plus a bonus per harvest.
export const SCORE_PER_HARVEST = 10;
