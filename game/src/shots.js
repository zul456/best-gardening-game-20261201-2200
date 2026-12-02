// The screenshot scenes behind ?shot=title|play|harvest|season. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple gardener autopilot (harvest what's ripe, pull
// weeds, shoo aphids, water what's dry, plant what's empty, buy seeds when
// the pouch runs out), so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { CROPS, STEP } from './config.js';
import { buySeed, clickPlot, createWorld, harvestPlot, plantPlot, plotCentre, resetWorld, stepWorld, waterPlot } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 5;
const PLAY_SECONDS = 25;
const HARVEST_SECONDS = 70;
const SEASON_LIMIT_SECONDS = 175;

/** A staged input object with the same shape the live game reads. */
function stagedInput(x = 640, y = 360) {
  return {
    keys: new Set(),
    justPressed: new Set(),
    mouse: { x, y, down: false, clicked: false },
  };
}

/** One gardener decision per step: the most useful click, in priority order. */
function autopilot(world) {
  const plots = world.plots;
  const ripe = plots.findIndex((p) => p.crop !== null && p.progress >= 1);
  if (ripe >= 0) {
    harvestPlot(world, ripe, null);
    return;
  }
  const weed = plots.findIndex((p) => p.weed);
  if (weed >= 0) {
    clickPlot(world, weed, null);
    return;
  }
  const pest = plots.findIndex((p) => p.pest);
  if (pest >= 0) {
    clickPlot(world, pest, null);
    return;
  }
  const dry = plots.findIndex((p) => p.crop !== null && p.progress < 1 && p.moisture <= 0.25);
  if (dry >= 0 && world.can >= 10) {
    waterPlot(world, dry, null);
    return;
  }
  const empty = plots.findIndex((p) => p.crop === null && !p.weed);
  if (empty >= 0) {
    // Plant a crop we still hold seeds for, mixed across types so the
    // beds show the whole garden, not one crop repeated fifteen times.
    const held = [];
    for (let i = 0; i < CROPS.length; i += 1) {
      if (world.seeds[i] > 0) held.push(i);
    }
    if (held.length > 0) {
      const pick = held[Math.floor(world.rng.next() * held.length)];
      world.selectedSeed = pick;
      plantPlot(world, empty, null);
      return;
    }
    // Pouch empty: buy one seed of each type we can afford, so the beds
    // grow a mix of crops that ripen at different times instead of one
    // crop ripening all at once.
    let bought = false;
    for (let i = 0; i < CROPS.length; i += 1) {
      if (world.coins >= CROPS[i].seedCost) {
        buySeed(world, i, null);
        bought = true;
      }
    }
    if (bought) return;
  }
  // Nothing to do: water the driest growing crop so the frame stays alive.
  let driest = -1;
  let driestMoisture = 1;
  plots.forEach((p, i) => {
    if (p.crop !== null && p.progress < 1 && p.moisture < driestMoisture) {
      driest = i;
      driestMoisture = p.moisture;
    }
  });
  if (driest >= 0 && world.can >= 10) waterPlot(world, driest, null);
}

function runSeconds(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.over) break;
    // A gardener acts about three times a second, not sixty — the scenes
    // should look like a person playing, not a machine farming.
    if (i % 21 === 0) autopilot(world);
    stepWorld(world, STEP, stagedInput(), null);
  }
}

/**
 * Set `world` to the named scene (title, play, harvest or season; any other
 * name is title) and return the screen to draw over it, plus the staged
 * mouse the render should show (the watering can in hand on the play shot).
 */
export function stageShot(name, world) {
  if (name === 'title') {
    resetWorld(world, world.seed, true);
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
      stepWorld(world, STEP, stagedInput(), null);
    }
    return { screen: SCREEN_TITLE, input: null };
  }
  if (name === 'play') {
    resetWorld(world, world.seed, false);
    runSeconds(world, PLAY_SECONDS);
    world.mode = 'can';
    const c = plotCentre(7);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, input: stagedInput(c.x, c.y) };
  }
  if (name === 'harvest') {
    resetWorld(world, world.seed, false);
    runSeconds(world, HARVEST_SECONDS);
    const ripe = world.plots.findIndex((p) => p.crop !== null && p.progress >= 1);
    const c = plotCentre(ripe >= 0 ? ripe : 7);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, input: stagedInput(c.x, c.y) };
  }
  // A full year: the autopilot gardens until the harvest festival ends it.
  resetWorld(world, world.seed, false);
  runSeconds(world, SEASON_LIMIT_SECONDS);
  return { screen: SCREEN_OVER, input: null };
}

export { createWorld };
