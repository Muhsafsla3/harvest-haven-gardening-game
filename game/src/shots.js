// Harvest Haven — shots: deterministic garden states for the screenshots.
// These use the game's own world functions and state only — the same code
// path as playing, with the beds arranged to show the game at its best.
// ?shot=1 start · ?shot=2 mid-play · ?shot=3 harvest · ?shot=4 rainy day
import { CROPS, CROP_ORDER } from './config.js';
import { plotAt } from './world.js';
import { PLOT, GAP, ORIGIN_X, ORIGIN_Y } from './render.js';

function setPlot(world, row, col, cropKey, wateredDays, moisture) {
  const plot = plotAt(world, row, col);
  plot.tilled = true;
  plot.crop = cropKey;
  plot.wateredDays = wateredDays;
  plot.moisture = moisture;
  return plot;
}

function mouseOver(row, col) {
  const x = ORIGIN_X + col * (PLOT + GAP) + PLOT / 2;
  const y = ORIGIN_Y + row * (PLOT + GAP) + PLOT / 2;
  return { x, y, row, col };
}

export function applyShot(world, n) {
  for (const plot of world.plots) {
    plot.tilled = true;
    plot.crop = null;
    plot.wateredDays = 0;
    plot.moisture = 0;
  }
  if (n === 1) {
    // Day 1: fresh tilled beds, first seeds in the ground, can in hand.
    world.day = 1;
    world.coins = 60;
    world.seeds = { radish: 4, carrot: 3, tomato: 2, pumpkin: 1 };
    world.harvest = { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 };
    setPlot(world, 0, 0, 'radish', 0, 0);
    setPlot(world, 0, 1, 'carrot', 0, 0);
    setPlot(world, 0, 2, 'radish', 0, 100);
    setPlot(world, 1, 0, 'tomato', 0, 100);
    setPlot(world, 1, 1, 'pumpkin', 0, 0);
    world.tool = 'water';
    world.selectedSeed = 'radish';
    world.log.unshift('Day 1 of Spring — plant your first seeds!');
    return mouseOver(0, 2);
  }
  if (n === 2) {
    // Day 6: crops at every stage, can in hand over a thirsty tomato.
    world.day = 6;
    world.coins = 96;
    world.earned = 36;
    world.seeds = { radish: 3, carrot: 2, tomato: 2, pumpkin: 1 };
    world.harvest = { radish: 2, carrot: 1, tomato: 0, pumpkin: 0 };
    setPlot(world, 0, 0, 'radish', 1, 0);   // ready
    setPlot(world, 0, 1, 'carrot', 2, 0);   // ready
    setPlot(world, 0, 2, 'tomato', 2, 100); // growing, watered
    setPlot(world, 0, 3, 'pumpkin', 3, 100);// mature
    setPlot(world, 0, 4, 'radish', 0, 0);   // seed
    setPlot(world, 0, 5, 'carrot', 1, 100); // growing
    setPlot(world, 1, 0, 'tomato', 1, 0);   // sprout, thirsty
    setPlot(world, 1, 1, 'pumpkin', 1, 100);// sprout
    setPlot(world, 1, 2, 'radish', 1, 40);  // ready
    setPlot(world, 1, 3, 'carrot', 1, 0);   // growing
    setPlot(world, 2, 0, 'tomato', 3, 0);   // ready
    setPlot(world, 2, 1, 'pumpkin', 2, 100);// growing
    world.tool = 'water';
    world.selectedSeed = 'tomato';
    world.log.unshift('Day 6 — the garden is coming alive. Water the thirsty ones!');
    return mouseOver(1, 0);
  }
  if (n === 3) {
    // Day 9: harvest time — beds full of ready crops, basket full, coins up.
    world.day = 9;
    world.coins = 184;
    world.earned = 124;
    world.harvested = 11;
    world.seeds = { radish: 5, carrot: 3, tomato: 2, pumpkin: 2 };
    world.harvest = { radish: 5, carrot: 3, tomato: 2, pumpkin: 1 };
    setPlot(world, 0, 0, 'radish', 1, 0);
    setPlot(world, 0, 1, 'radish', 1, 0);
    setPlot(world, 0, 2, 'carrot', 2, 0);
    setPlot(world, 0, 3, 'carrot', 2, 0);
    setPlot(world, 0, 4, 'tomato', 3, 0);
    setPlot(world, 0, 5, 'tomato', 3, 0);
    setPlot(world, 1, 0, 'pumpkin', 4, 0);
    setPlot(world, 1, 1, 'pumpkin', 3, 100);
    setPlot(world, 1, 2, 'radish', 1, 0);
    setPlot(world, 1, 3, 'carrot', 2, 0);
    setPlot(world, 2, 0, 'tomato', 2, 100);
    setPlot(world, 2, 1, 'pumpkin', 2, 100);
    setPlot(world, 2, 2, 'radish', 0, 100);
    setPlot(world, 3, 0, 'carrot', 1, 100);
    world.tool = 'harvest';
    world.selectedSeed = 'carrot';
    world.log.unshift('Day 9 — so much ready! Harvest, then sell the basket.');
    return mouseOver(0, 4);
  }
  // Shot 4: Day 14, rainy day — rain waters everything, garden lush.
  world.day = 14;
  world.coins = 242;
  world.earned = 182;
  world.harvested = 16;
  world.seeds = { radish: 6, carrot: 4, tomato: 3, pumpkin: 2 };
  world.harvest = { radish: 2, carrot: 2, tomato: 1, pumpkin: 0 };
  setPlot(world, 0, 0, 'tomato', 2, 100);
  setPlot(world, 0, 1, 'tomato', 3, 100);
  setPlot(world, 0, 2, 'pumpkin', 3, 100);
  setPlot(world, 0, 3, 'pumpkin', 4, 100);
  setPlot(world, 0, 4, 'carrot', 2, 100);
  setPlot(world, 0, 5, 'radish', 1, 100);
  setPlot(world, 1, 0, 'carrot', 1, 100);
  setPlot(world, 1, 1, 'tomato', 1, 100);
  setPlot(world, 1, 2, 'radish', 0, 100);
  setPlot(world, 1, 3, 'pumpkin', 2, 100);
  setPlot(world, 2, 0, 'tomato', 3, 100);
  setPlot(world, 2, 1, 'carrot', 2, 100);
  setPlot(world, 3, 0, 'pumpkin', 1, 100);
  setPlot(world, 3, 1, 'radish', 1, 100);
  world.tool = 'water';
  world.selectedSeed = 'tomato';
  world.log.unshift('Day 14 — rain waters the garden for free! Tomato is the Season Special.');
  return mouseOver(0, 1);
}

export function shotTitle(n) {
  return ['', 'First seeds', 'Growing strong', 'Harvest day', 'Rainy day'][n] || 'Garden';
}
