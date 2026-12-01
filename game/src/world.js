// Harvest Haven — world: beds, soil moisture, growth, days, economy.
// Water and soil carry between days: a crop only grows on a day its soil is wet.
import { COLS, ROWS, CROPS, CROP_ORDER, SEASON_DAYS, START_COINS, WEATHER, sellPrice, specialForDay } from './config.js';

export function createWorld() {
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      plots.push({ row: r, col: c, crop: null, wateredDays: 0, moisture: 0, tilled: false });
    }
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvested: 0,
    planted: 0,
    plots,
    seeds: { radish: 4, carrot: 3, tomato: 2, pumpkin: 1 },
    harvest: { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    tool: 'water', // 'water' | 'harvest' | 'seed:radish' ...
    selectedSeed: 'radish',
    log: ['Welcome to Harvest Haven! Till a bed, plant seeds, water them.'],
    over: false,
    lastSummary: null,
  };
}

export function plotAt(world, row, col) {
  return world.plots[row * COLS + col];
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const need = CROPS[plot.crop].days;
  if (plot.wateredDays >= need) return 4;
  return Math.min(3, Math.floor((plot.wateredDays / need) * 4));
}

export function isReady(plot) {
  return plot.crop !== null && stageOf(plot) === 4;
}

export function weatherToday(world) {
  return WEATHER[(world.day - 1) % WEATHER.length];
}

export function tillPlot(world, plot) {
  if (plot.tilled) return 'Already tilled.';
  plot.tilled = true;
  world.log.unshift('Bed tilled — ready for seeds.');
  return null;
}

export function plantSeed(world, plot, cropKey) {
  if (!plot.tilled) return 'Till the bed first (click an untilled bed).';
  if (plot.crop) return 'Something already grows here.';
  if ((world.seeds[cropKey] ?? 0) <= 0) return `No ${CROPS[cropKey].name} seeds left — buy more!`;
  world.seeds[cropKey]--;
  plot.crop = cropKey;
  plot.wateredDays = 0;
  plot.moisture = 0;
  world.planted++;
  world.log.unshift(`Planted ${CROPS[cropKey].name}. Water it!`);
  return null;
}

export function waterPlot(world, plot) {
  if (!plot.tilled) return 'Till the bed first.';
  if (!plot.crop) return 'Nothing planted here yet.';
  if (plot.moisture >= 100) return 'Soil is already soaked.';
  plot.moisture = 100;
  world.log.unshift(`Watered the ${CROPS[plot.crop].name}. 💧`);
  return null;
}

export function harvestPlot(world, plot) {
  if (!isReady(plot)) return 'Not ready yet — keep watering.';
  const key = plot.crop;
  world.harvest[key]++;
  world.harvested++;
  plot.crop = null;
  plot.wateredDays = 0;
  plot.moisture = 40; // harvested soil stays a little damp
  world.log.unshift(`Harvested ${CROPS[key].name}! Sell it from the basket.`);
  return null;
}

export function buySeed(world, cropKey) {
  const cost = CROPS[cropKey].seedCost;
  if (world.coins < cost) return 'Not enough coins — sell some harvest first.';
  world.coins -= cost;
  world.seeds[cropKey] = (world.seeds[cropKey] ?? 0) + 1;
  world.log.unshift(`Bought 1 ${CROPS[cropKey].name} seed for ${cost} coins.`);
  return null;
}

export function sellAll(world) {
  let gain = 0;
  let count = 0;
  for (const key of CROP_ORDER) {
    const n = world.harvest[key] ?? 0;
    if (n > 0) {
      gain += n * sellPrice(key, world.day);
      count += n;
      world.harvest[key] = 0;
    }
  }
  if (count === 0) return 'Basket is empty — harvest something first.';
  world.coins += gain;
  world.earned += gain;
  world.log.unshift(`Sold ${count} crops for ${gain} coins! 🪙`);
  return null;
}

// End the day: rain waters everything for free; watered crops grow one stage;
// dry crops stall. Then the next day begins — or the season ends.
export function endDay(world) {
  if (world.over) return null;
  const weather = weatherToday(world);
  let grew = 0;
  let stalled = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (weather === 'rain') plot.moisture = 100;
    if (plot.moisture > 0) {
      plot.wateredDays++;
      plot.moisture = Math.max(0, plot.moisture - 60);
      grew++;
    } else {
      stalled++;
    }
  }
  const ready = world.plots.filter(isReady).length;
  const summary = {
    day: world.day,
    weather,
    grew,
    stalled,
    ready,
    special: specialForDay(world.day),
  };
  world.lastSummary = summary;
  world.log.unshift(
    `Day ${world.day} ends: ${grew} crops grew, ${stalled} thirsty. ${ready} ready to harvest.`,
  );
  if (world.day >= SEASON_DAYS) {
    world.over = true;
    world.log.unshift('Season over! Final score: ' + score(world) + ' points.');
  } else {
    world.day++;
  }
  return summary;
}

export function score(world) {
  return world.coins + world.earned + world.harvested * 5 + world.planted * 2;
}
