// Harvest Haven — input: mouse clicks on plots, keyboard shortcuts.
// Tools: water (W), harvest (H), seeds 1-4. Space / Enter ends the day.
import { COLS, ROWS, CROP_ORDER } from './config.js';
import { plotAt, tillPlot, plantSeed, waterPlot, harvestPlot, isReady } from './world.js';
import { PLOT, GAP, ORIGIN_X, ORIGIN_Y } from './render.js';
import { sfx } from './audio.js';

export function plotFromPoint(world, x, y) {
  const px = x - ORIGIN_X;
  const py = y - ORIGIN_Y;
  if (px < 0 || py < 0) return null;
  const col = Math.floor(px / (PLOT + GAP));
  const row = Math.floor(py / (PLOT + GAP));
  if (col >= COLS || row >= ROWS) return null;
  if (px % (PLOT + GAP) > PLOT || py % (PLOT + GAP) > PLOT) return null;
  return { row, col, plot: plotAt(world, row, col) };
}

// One click does the smart thing for the active tool; returns a message or null.
export function clickPlot(world, row, col) {
  const plot = plotAt(world, row, col);
  let err = null;
  if (!plot.tilled) {
    err = tillPlot(world, plot);
    if (!err) sfx.plant();
  } else if (world.tool === 'water') {
    err = waterPlot(world, plot);
    if (!err) sfx.water();
  } else if (world.tool === 'harvest') {
    err = harvestPlot(world, plot);
    if (!err) sfx.harvest();
  } else if (world.tool.startsWith('seed:')) {
    err = plantSeed(world, plot, world.tool.slice(5));
    if (!err) sfx.plant();
  }
  if (err) {
    world.log.unshift(err);
    sfx.error();
  }
  return err;
}

export function describeTool(world) {
  if (world.tool === 'water') return '💧 Watering Can — click a crop to water it';
  if (world.tool === 'harvest') return '🧺 Harvest — click a ready crop to pick it';
  const key = world.tool.slice(5);
  return `🌱 Planting ${key} — click a tilled bed`;
}

export function bindKeyboard(getWorld, hooks) {
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const world = getWorld();
    const k = e.key.toLowerCase();
    if (k === 'w') { world.tool = 'water'; hooks.onTool(); }
    else if (k === 'h') { world.tool = 'harvest'; hooks.onTool(); }
    else if (k >= '1' && k <= '4') {
      const key = CROP_ORDER[Number(k) - 1];
      world.tool = 'seed:' + key;
      world.selectedSeed = key;
      hooks.onTool();
    } else if (k === ' ' || k === 'enter') {
      e.preventDefault();
      hooks.onEndDay();
    } else if (k === 'r') {
      hooks.onRestart();
    } else if (k === 'm') {
      hooks.onMute();
    }
  });
}

// Smart-click hint: what a click on this plot would do right now.
export function hintFor(world, plot) {
  if (!plot) return '';
  if (!plot.tilled) return 'Click to till this bed';
  if (!plot.crop) return world.tool.startsWith('seed:') ? 'Click to plant' : 'Pick a seed (1–4) to plant';
  if (isReady(plot)) return 'Ready! Switch to Harvest (H) and click';
  if (plot.moisture > 0) return 'Watered — it will grow tonight';
  return 'Thirsty — water it (W)';
}
