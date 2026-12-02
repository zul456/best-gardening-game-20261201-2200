// Sunpetal Acres: everything the eye sees — the sky by season, the beds
// with their crops at five stages of growth, the seed shop, the harvest
// basket, the season calendar, the toolbar, and the watering can that
// follows the mouse when it is in hand.
import { CROPS, FIELD, GRID, PANEL, SEASONS, SEASON_DAYS, TOOLBAR } from './config.js';
import { PLOT_COUNT, plotCentre, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSunpetal(ctx, x, y, size, stage, sway) {
  const s = size / 10;
  if (stage === 0) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(x - 3 * s, y + 2 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.arc(x + 3 * s, y - 1 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = '#3f9e4d';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(x, y + 6 * s);
  ctx.quadraticCurveTo(x + sway, y, x + sway * 1.4, y - (stage >= 3 ? 5 : 3) * s);
  ctx.stroke();
  leaf(ctx, x - 2 * s, y + 2 * s, 3 * s, -0.7, '#3f9e4d');
  leaf(ctx, x + 2 * s, y + 3 * s, 3 * s, 0.7, '#57b368');
  if (stage <= 1) return;
  if (stage === 2) {
    leaf(ctx, x - 2.5 * s, y - 1 * s, 2.6 * s, -0.9, '#57b368');
    leaf(ctx, x + 2.5 * s, y - 1 * s, 2.6 * s, 0.9, '#3f9e4d');
    return;
  }
  const topY = y - 5 * s;
  const topX = x + sway * 1.4;
  if (stage === 3) {
    ctx.fillStyle = '#8fce7a';
    ctx.beginPath();
    ctx.arc(topX, topY, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Ripe: a yellow flower with a brown heart.
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(topX + Math.cos(a) * 3.4 * s, topY + Math.sin(a) * 3.4 * s, 2.6 * s, 1.6 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a5a1e';
  ctx.beginPath();
  ctx.arc(topX, topY, 2.4 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoonberry(ctx, x, y, size, stage, sway) {
  const s = size / 10;
  if (stage === 0) {
    ctx.fillStyle = '#d9c8ef';
    ctx.beginPath();
    ctx.arc(x, y + 2 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.arc(x + 5 * s, y - 1 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = '#5b7fb8';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(x, y + 6 * s);
  ctx.quadraticCurveTo(x - sway, y - 1 * s, x - sway * 1.2, y - 4 * s);
  ctx.stroke();
  leaf(ctx, x - 2 * s, y + 2 * s, 3.2 * s, -0.6, '#5b7fb8');
  leaf(ctx, x + 2 * s, y + 1 * s, 3.2 * s, 0.8, '#7ba0d6');
  if (stage <= 1) return;
  if (stage === 2) {
    leaf(ctx, x - 3 * s, y - 2 * s, 2.6 * s, -1.0, '#7ba0d6');
    return;
  }
  const topY = y - 4 * s;
  const topX = x - sway * 1.2;
  if (stage === 3) {
    ctx.fillStyle = '#b79ce0';
    ctx.beginPath();
    ctx.arc(topX - 2 * s, topY, 1.8 * s, 0, Math.PI * 2);
    ctx.arc(topX + 2 * s, topY - 1 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Ripe: a cluster of deep purple berries.
  ctx.fillStyle = '#9b6dd6';
  const berries = [[-3, 0], [3, -1], [0, -3], [-1, 3], [4, 3]];
  for (const [bx, by] of berries) {
    ctx.beginPath();
    ctx.arc(topX + bx * s, topY + by * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8dcff';
  ctx.beginPath();
  ctx.arc(topX - 3.5 * s, topY - 0.5 * s, 0.7 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawPumpkin(ctx, x, y, size, stage, sway) {
  const s = size / 10;
  if (stage === 0) {
    ctx.fillStyle = '#e8cfae';
    ctx.beginPath();
    ctx.arc(x - 2 * s, y + 2 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.arc(x + 4 * s, y, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = '#c25e1e';
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y + 6 * s);
  ctx.quadraticCurveTo(x + sway, y + 1 * s, x + sway * 1.5, y - 2 * s);
  ctx.stroke();
  leaf(ctx, x - 3 * s, y + 3 * s, 4 * s, -0.5, '#c25e1e');
  leaf(ctx, x + 3 * s, y + 2 * s, 4 * s, 0.6, '#e07f35');
  if (stage <= 1) return;
  if (stage === 2) {
    leaf(ctx, x - 4 * s, y, 3.4 * s, -1.1, '#e07f35');
    leaf(ctx, x + 4 * s, y - 1 * s, 3.4 * s, 1.0, '#c25e1e');
    return;
  }
  const topY = y - 1 * s;
  const topX = x + sway * 1.5;
  if (stage === 3) {
    ctx.fillStyle = '#f2a35e';
    ctx.beginPath();
    ctx.arc(topX, topY, 3 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Ripe: a fat orange pumpkin with ridges.
  ctx.fillStyle = '#ff7a2f';
  ctx.beginPath();
  ctx.ellipse(topX, topY + 1 * s, 5 * s, 4.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d95f16';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.ellipse(topX - 2 * s, topY + 1 * s, 1.6 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(topX + 2 * s, topY + 1 * s, 1.6 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#3f9e4d';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(topX, topY - 3 * s);
  ctx.quadraticCurveTo(topX + 2 * s, topY - 6 * s, topX + 4 * s, topY - 5 * s);
  ctx.stroke();
}

const DRAW_CROP = [drawSunpetal, drawMoonberry, drawPumpkin];

function drawPlant(ctx, plot, cx, cy) {
  const stage = stageOf(plot);
  const sway = Math.sin(plot.phase) * 2;
  // Beds are big; the plants need presence — draw them half again as large
  // as a first sketch did, so a bed reads as planted from across the room.
  const size = plot.crop === 2 ? 46 : 40;
  DRAW_CROP[plot.crop](ctx, cx, cy + 6, size, stage, sway);
  if (stage === 4) {
    // A ripe crop glows a little so the eye finds it.
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(plot.phase * 2);
    ctx.fillStyle = '#fff7ae';
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    DRAW_CROP[plot.crop](ctx, cx, cy + 6, size, stage, sway);
  }
}

function drawWeed(ctx, cx, cy, phase) {
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 8, cy + 10);
    ctx.quadraticCurveTo(cx + i * 10 + Math.sin(phase + i) * 3, cy - 6, cx + i * 12, cy - 16);
    ctx.stroke();
  }
}

function drawPest(ctx, cx, cy, phase) {
  const x = cx + Math.sin(phase * 1.7) * 14;
  const y = cy - 14 + Math.cos(phase * 2.3) * 4;
  ctx.fillStyle = '#3a2b1f';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2b1f';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 3);
  ctx.lineTo(x - 8, y - 6);
  ctx.moveTo(x + 4, y - 3);
  ctx.lineTo(x + 8, y - 6);
  ctx.stroke();
}

function drawCanAtCursor(ctx, world, mouse) {
  const x = mouse.x + 16;
  const y = mouse.y - 8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.4, 1.4);
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, -12, -8, 26, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(8, -4, 14, 5);
  ctx.beginPath();
  ctx.moveTo(22, -2);
  ctx.lineTo(30, -8);
  ctx.lineTo(30, 2);
  ctx.lineTo(22, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3f6fb0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-14, 2, 7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  // The water level on a light pill, so it reads over dark soil too.
  const label = `Water ${Math.round(world.can)}`;
  ctx.font = '600 12px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  roundRect(ctx, x - 4, y + 22, w, 18, 9);
  ctx.fill();
  text(ctx, label, x + 2, y + 31, 12, '#2c4a6e', 'left', '600');
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  roundRect(ctx, 24, 12, FIELD.width - 48, 84, 16);
  ctx.fill();
  text(ctx, 'Sunpetal Acres', 44, 40, 26, '#3d6b2f');
  text(ctx, `Coins ${world.coins}   Score ${world.score}`, 44, 72, 16, '#5a4632', 'left', '600');

  // The season calendar: four chips, the current season lit up.
  const chipW = 92;
  const chipH = 52;
  const startX = FIELD.width / 2 - (chipW * 4 + 12 * 3) / 2;
  for (let i = 0; i < SEASONS.length; i += 1) {
    const x = startX + i * (chipW + 12);
    const current = i === world.season;
    ctx.fillStyle = current ? SEASONS[i].colour : '#e8e2d4';
    roundRect(ctx, x, 22, chipW, chipH, 12);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, x, 22, chipW, chipH, 12);
      ctx.stroke();
    }
    text(ctx, SEASONS[i].name, x + chipW / 2, 40, 15, current ? '#ffffff' : '#7a6a55', 'center');
    text(ctx, current ? `Day ${world.day}/${SEASON_DAYS}` : '·', x + chipW / 2, 62, 13, current ? '#ffffff' : '#a89a80', 'center', '600');
  }

  // The day clock on the right.
  const season = SEASONS[world.season];
  text(ctx, `${season.name} · Day ${world.day} of ${SEASON_DAYS}`, FIELD.width - 44, 40, 16, '#3d6b2f', 'right', '700');
  const barW = 220;
  const frac = world.dayTime / 10;
  ctx.fillStyle = '#ddd3bd';
  roundRect(ctx, FIELD.width - 44 - barW, 56, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = season.colour;
  roundRect(ctx, FIELD.width - 44 - barW, 56, barW * frac, 10, 5);
  ctx.fill();
  text(ctx, world.over ? 'Year complete' : 'Daylight', FIELD.width - 44, 82, 12, '#7a6a55', 'right', '600');
}

function drawBeds(ctx, world) {
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const plot = world.plots[i];
    const c = plotCentre(i);
    // Soil.
    ctx.fillStyle = plot.moisture > 0.25 ? '#6b4a2f' : '#8a6a45';
    roundRect(ctx, c.x - GRID.plotW / 2, c.y - GRID.plotH / 2, GRID.plotW, GRID.plotH, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let r = 0; r < 3; r += 1) {
      roundRect(ctx, c.x - GRID.plotW / 2 + 10, c.y - GRID.plotH / 2 + 18 + r * 44, GRID.plotW - 20, 8, 4);
      ctx.fill();
    }
    // Moisture sheen on watered soil.
    if (plot.moisture > 0.25) {
      ctx.save();
      ctx.globalAlpha = 0.18 * plot.moisture;
      ctx.fillStyle = '#7fb3e8';
      roundRect(ctx, c.x - GRID.plotW / 2 + 6, c.y - GRID.plotH / 2 + 6, GRID.plotW - 12, GRID.plotH - 12, 10);
      ctx.fill();
      ctx.restore();
    }
    if (plot.crop !== null) drawPlant(ctx, plot, c.x, c.y);
    if (plot.weed) drawWeed(ctx, c.x + 44, c.y + 30, plot.phase);
    if (plot.pest) drawPest(ctx, c.x, c.y, plot.phase);
    // Growth ring on a growing crop.
    if (plot.crop !== null && plot.progress < 1) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(c.x, c.y + GRID.plotH / 2 - 16, 13, -Math.PI / 2, -Math.PI / 2 + plot.progress * Math.PI * 2);
      ctx.stroke();
    }
    // Hover outline.
    if (world.hoverPlot === i) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, c.x - GRID.plotW / 2, c.y - GRID.plotH / 2, GRID.plotW, GRID.plotH, 14);
      ctx.stroke();
    }
  }
}

function drawPanel(ctx, world) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16);
  ctx.fill();
  text(ctx, 'Seed Shop — click to buy', PANEL.x + 18, PANEL.y + 24, 16, '#3d6b2f');
  for (let i = 0; i < CROPS.length; i += 1) {
    const top = PANEL.y + 52 + i * 56;
    const crop = CROPS[i];
    ctx.fillStyle = i === world.selectedSeed && world.mode === 'seed' ? '#fff3c4' : '#f3ecdc';
    roundRect(ctx, PANEL.x + 16, top, PANEL.w - 32, 48, 10);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(PANEL.x + 40, top + 24, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, PANEL.x + 58, top + 16, 15, '#3d2f1e');
    text(ctx, `${crop.seedCost} coins · sells ${crop.sell}`, PANEL.x + 58, top + 36, 12, '#7a6a55', 'left', '600');
    text(ctx, `x${world.seeds[i]}`, PANEL.x + PANEL.w - 32, top + 24, 18, '#3d6b2f', 'right');
  }
  // Harvest basket.
  const basketTop = PANEL.y + 52 + CROPS.length * 56 + 14;
  text(ctx, 'Harvest Basket', PANEL.x + 18, basketTop + 12, 16, '#3d6b2f');
  let y = basketTop + 40;
  for (let i = 0; i < CROPS.length; i += 1) {
    text(ctx, `${CROPS[i].name}: ${world.harvested[i]} picked`, PANEL.x + 18, y, 14, '#5a4632', 'left', '600');
    y += 22;
  }
  text(ctx, `Total planted ${world.totalPlanted} · harvested ${world.totalHarvested}`, PANEL.x + 18, y + 6, 13, '#7a6a55', 'left', '600');
  text(ctx, `Earned ${world.coinsEarned} coins this year`, PANEL.x + 18, y + 28, 13, '#7a6a55', 'left', '600');
  const fav = CROPS.map((c, i) => (c.favoured.includes(world.season) ? i : -1)).filter((i) => i >= 0);
  text(ctx, `In season now: ${fav.map((i) => CROPS[i].name).join(', ')} grow faster`, PANEL.x + 18, y + 52, 13, '#3d6b2f', 'left', '600');
}

function drawToolbar(ctx, world, input) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  roundRect(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 16);
  ctx.fill();
  for (let i = 0; i < CROPS.length; i += 1) {
    const left = TOOLBAR.x + 8 + i * 148;
    const active = i === world.selectedSeed && world.mode === 'seed';
    ctx.fillStyle = active ? '#ffe9a8' : '#f3ecdc';
    roundRect(ctx, left, TOOLBAR.y + 8, 136, 56, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#f2b234';
      ctx.lineWidth = 3;
      roundRect(ctx, left, TOOLBAR.y + 8, 136, 56, 10);
      ctx.stroke();
    }
    ctx.fillStyle = CROPS[i].colour;
    ctx.beginPath();
    ctx.arc(left + 22, TOOLBAR.y + 36, 10, 0, Math.PI * 2);
    ctx.fill();
    // Short names here — "Ember Pumpkin" does not fit a 136px button.
    const short = ['Sunpetal', 'Moonberry', 'Pumpkin'][i];
    text(ctx, `${i + 1} · ${short}`, left + 38, TOOLBAR.y + 28, 14, '#3d2f1e');
    text(ctx, `seeds x${world.seeds[i]}`, left + 38, TOOLBAR.y + 48, 12, '#7a6a55', 'left', '600');
  }
  const canLeft = TOOLBAR.x + 8 + 3 * 148;
  const canActive = world.mode === 'can';
  ctx.fillStyle = canActive ? '#cfe4ff' : '#e4edf9';
  roundRect(ctx, canLeft, TOOLBAR.y + 8, 136, 56, 10);
  ctx.fill();
  if (canActive) {
    ctx.strokeStyle = '#5b8dd9';
    ctx.lineWidth = 3;
    roundRect(ctx, canLeft, TOOLBAR.y + 8, 136, 56, 10);
    ctx.stroke();
  }
  text(ctx, 'W · Watering can', canLeft + 12, TOOLBAR.y + 28, 14, '#2c4a6e');
  ctx.fillStyle = '#bcd3ee';
  roundRect(ctx, canLeft + 12, TOOLBAR.y + 44, 112, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, canLeft + 12, TOOLBAR.y + 44, 112 * (world.can / 100), 8, 4);
  ctx.fill();
  text(ctx, 'Click a bed to plant, water or harvest · P pause · M mute · R restart', TOOLBAR.x + 8 + 4 * 148 + 8, TOOLBAR.y + 36, 13, '#7a6a55', 'left', '600');
  text(ctx, world.notice.timer > 0 ? world.notice.text : '', TOOLBAR.x + 8 + 4 * 148 + 8, TOOLBAR.y + 60, 13, '#3d6b2f', 'left', '700');
  if (canActive && input) drawCanAtCursor(ctx, world, input.mouse);
}

function drawEffects(ctx, world) {
  for (const fx of world.effects) {
    const a = Math.max(0, fx.t / fx.max);
    if (fx.kind === 'drop') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#5b9bd9';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(30, 45, 25, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#fffdf4';
  roundRect(ctx, FIELD.width / 2 - 330, 150, 660, 380, 20);
  ctx.fill();
  text(ctx, title, FIELD.width / 2, 210, 40, accent, 'center');
  let y = 268;
  for (const line of lines) {
    text(ctx, line, FIELD.width / 2, y, 17, '#4a3d2a', 'center', '600');
    y += 30;
  }
}

export function render(ctx, world, screen, best, input) {
  const season = SEASONS[world.season];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Soft hills behind the garden.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(220, 130, 320, 60, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1080, 110, 300, 50, 0, Math.PI, 0);
  ctx.fill();

  drawTopBar(ctx, world);
  drawBeds(ctx, world);
  drawPanel(ctx, world);
  drawToolbar(ctx, world, screen === SCREEN_PLAY ? input : null);
  drawEffects(ctx, world);

  if (world.banner.timer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.banner.timer);
    text(ctx, world.banner.text, FIELD.width / 2, 130, 26, '#ffffff', 'center');
    ctx.restore();
  }

  if (screen === SCREEN_TITLE) {
    overlay(ctx, 'Sunpetal Acres', [
      'A year in the garden: plant, water and harvest',
      'through spring, summer, autumn and winter.',
      '',
      'Click a bed to plant a seed, water it with the can,',
      'and pick it when it is ripe. Weeds and aphids need',
      'a click too — and seeds cost coins, so harvest well.',
      '',
      'Press Enter or click to start the year.',
    ], '#3d6b2f');
  } else if (screen === SCREEN_PAUSED) {
    overlay(ctx, 'Paused', ['The garden waits for you.', '', 'Press P or click to keep growing.'], '#3d6b2f');
  } else if (screen === SCREEN_OVER) {
    // saveBest runs before this render, so best already equals the score
    // whenever the year set a new record.
    const bestLine = world.score >= best && world.score > 0 ? 'A new best harvest!' : `Best harvest: ${best}`;
    overlay(ctx, 'Harvest Festival', [
      `The year is done — winter has closed the garden.`,
      ``,
      `Final score: ${world.score}   ·   Coins earned: ${world.coinsEarned}`,
      `Planted ${world.totalPlanted} · harvested ${world.totalHarvested}`,
      `Sunpetal ${world.harvested[0]} · Moonberry ${world.harvested[1]} · Pumpkin ${world.harvested[2]}`,
      ``,
      bestLine,
      ``,
      'Press R or click to plant a new year.',
    ], '#b06a1e');
  }
}
