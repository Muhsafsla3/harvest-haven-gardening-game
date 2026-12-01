// Harvest Haven — main: boot, HUD, game loop, buttons, day & season modals.
import { CROPS, CROP_ORDER, SEASON_NAME, SEASON_DAYS, WEATHER_LABEL, specialForDay, sellPrice } from './config.js';
import { createWorld, endDay, buySeed, sellAll, score, isReady } from './world.js';
import { drawGarden, canvasSize, weatherLine } from './render.js';
import { clickPlot, plotFromPoint, describeTool, bindKeyboard, hintFor } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { applyShot, shotTitle } from './shots.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

let world = createWorld();
let mouse = null; // {x, y, row, col} in canvas coords, or null
let shotMouse = null;
if (shot >= 1 && shot <= 4) {
  shotMouse = applyShot(world, shot);
  mouse = shotMouse;
}

const canvas = $('garden');
const ctx = canvas.getContext('2d');
const size = canvasSize();
canvas.width = size.w;
canvas.height = size.h;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function renderCalendar() {
  const cal = $('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cell = el('span', 'cal-day' + (d === world.day ? ' today' : '') + (d < world.day ? ' past' : ''));
    cell.textContent = CROPS[specialForDay(d)].emoji;
    cell.title = `Day ${d} — Special: ${CROPS[specialForDay(d)].name} (+50%)`;
    cal.appendChild(cell);
  }
  $('dayLabel').textContent = `Day ${world.day} / ${SEASON_DAYS} · ${SEASON_NAME}`;
  $('weatherLabel').textContent = weatherLine(world);
}

function renderInventory() {
  const seeds = $('seeds');
  seeds.innerHTML = '';
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    const row = el('div', 'inv-row');
    const left = el('span', 'inv-name', `${crop.emoji} ${crop.name}`);
    const count = el('span', 'inv-count', `× ${world.seeds[key] ?? 0}`);
    const buy = el('button', 'buy-btn', `Buy ${crop.seedCost}🪙`);
    buy.addEventListener('click', () => {
      const err = buySeed(world, key);
      if (err) { world.log.unshift(err); sfx.error(); } else sfx.coin();
      renderAll();
    });
    row.append(left, count, buy);
    seeds.appendChild(row);
  }
  const harv = $('harvest');
  harv.innerHTML = '';
  let total = 0;
  for (const key of CROP_ORDER) {
    const n = world.harvest[key] ?? 0;
    const crop = CROPS[key];
    const row = el('div', 'inv-row');
    row.append(el('span', 'inv-name', `${crop.emoji} ${crop.name}`));
    row.append(el('span', 'inv-count', `× ${n} · ${sellPrice(key, world.day)}🪙 each`));
    harv.appendChild(row);
    total += n * sellPrice(key, world.day);
  }
  $('sellBtn').textContent = total > 0 ? `Sell basket (${total}🪙)` : 'Sell basket (empty)';
}

function renderTools() {
  const bar = $('tools');
  bar.innerHTML = '';
  const mk = (label, active, fn) => {
    const b = el('button', 'tool-btn' + (active ? ' active' : ''), label);
    b.addEventListener('click', () => { fn(); renderAll(); });
    bar.appendChild(b);
  };
  mk('💧 Water (W)', world.tool === 'water', () => { world.tool = 'water'; });
  mk('🧺 Harvest (H)', world.tool === 'harvest', () => { world.tool = 'harvest'; });
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    mk(`${crop.emoji} ${crop.name} (${CROP_ORDER.indexOf(key) + 1})`, world.tool === 'seed:' + key, () => {
      world.tool = 'seed:' + key;
      world.selectedSeed = key;
      sfx.plant();
    });
  }
  $('toolHint').textContent = describeTool(world);
}

function renderLog() {
  const log = $('log');
  log.innerHTML = '';
  for (const line of world.log.slice(0, 5)) {
    log.appendChild(el('div', 'log-line', line));
  }
}

function renderStats() {
  $('coins').textContent = `🪙 ${world.coins}`;
  const ready = world.plots.filter(isReady).length;
  const growing = world.plots.filter((p) => p.crop && !isReady(p)).length;
  $('stats').textContent = `🌱 ${growing} growing · ✅ ${ready} ready · 🏆 Score ${score(world)} · Goal ${500}🪙`;
  $('special').textContent = `⭐ Today’s Special: ${CROPS[specialForDay(world.day)].name} sells +50%!`;
}

function renderAll() {
  renderCalendar();
  renderInventory();
  renderTools();
  renderLog();
  renderStats();
  drawGarden(ctx, world, mouse);
}

function showModal(title, lines, buttonLabel, onClose) {
  const m = $('modal');
  $('modalTitle').textContent = title;
  const body = $('modalBody');
  body.innerHTML = '';
  for (const line of lines) body.appendChild(el('div', 'modal-line', line));
  const btn = $('modalBtn');
  btn.textContent = buttonLabel;
  btn.onclick = () => { m.classList.add('hidden'); if (onClose) onClose(); };
  m.classList.remove('hidden');
}

function doEndDay() {
  if (world.over) return;
  const s = endDay(world);
  sfx.day();
  renderAll();
  if (world.over) {
    showModal('🌻 Season Over!', [
      `Final score: ${score(world)} points`,
      `Coins: ${world.coins} · Earned: ${world.earned} · Harvested: ${world.harvested} crops`,
      world.coins >= 500 ? '🏆 You beat the 500-coin goal — master gardener!' : 'The 500-coin goal waits for next Spring. Try again!',
    ], 'Play again (R)', () => restart());
  } else {
    const weatherTxt = WEATHER_LABEL[s.weather];
    showModal(`🌙 Day ${s.day} ends — ${weatherTxt}`, [
      `${s.grew} crops grew overnight · ${s.stalled} stayed thirsty`,
      `${s.ready} crops ready to harvest`,
      `Tomorrow’s Special: ${CROPS[specialForDay(world.day)].name} (+50%)`,
    ], 'Start Day ' + world.day, null);
  }
}

function restart() {
  world = createWorld();
  mouse = null;
  if (shot >= 1 && shot <= 4) {
    shotMouse = applyShot(world, shot);
    mouse = shotMouse;
  }
  renderAll();
}

$('endDayBtn').addEventListener('click', doEndDay);
$('sellBtn').addEventListener('click', () => {
  const err = sellAll(world);
  if (err) { world.log.unshift(err); sfx.error(); } else sfx.coin();
  renderAll();
});
$('restartBtn').addEventListener('click', restart);
$('muteBtn').addEventListener('click', () => {
  const m = toggleMute();
  $('muteBtn').textContent = m ? '🔇 Muted' : '🔊 Sound';
});
$('modalBtn').addEventListener('click', () => $('modal').classList.add('hidden'));

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  const hit = plotFromPoint(world, x, y);
  mouse = hit ? { x, y, row: hit.row, col: hit.col } : { x, y, row: -1, col: -1 };
  const hint = $('hint');
  if (hit) hint.textContent = hintFor(world, hit.plot);
  else hint.textContent = '';
  drawGarden(ctx, world, mouse);
});
canvas.addEventListener('mouseleave', () => {
  mouse = shotMouse;
  $('hint').textContent = '';
  drawGarden(ctx, world, mouse);
});
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  const hit = plotFromPoint(world, x, y);
  if (!hit) return;
  clickPlot(world, hit.row, hit.col);
  renderAll();
});

bindKeyboard(() => world, {
  onTool: renderAll,
  onEndDay: doEndDay,
  onRestart: restart,
  onMute: () => { $('muteBtn').textContent = isMuted() ? '🔇 Muted' : '🔊 Sound'; },
});

if (shot >= 1 && shot <= 4) {
  document.title = `Harvest Haven — ${shotTitle(shot)}`;
}
renderAll();
