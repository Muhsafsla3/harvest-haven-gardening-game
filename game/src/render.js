// Harvest Haven — render: the garden canvas. All art is drawn in code:
// soil beds, moisture, crops at five growth stages, and the watering can.
import { COLS, ROWS, CROPS, STAGE_NAMES, WEATHER_LABEL } from './config.js';
import { plotAt, stageOf, isReady, weatherToday } from './world.js';

export const PLOT = 104; // px per plot
export const GAP = 10;
export const ORIGIN_X = 14;
export const ORIGIN_Y = 14;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaves(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x - s * 0.45, y - s * 0.2, s * 0.55, s * 0.28, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.45, y - s * 0.2, s * 0.55, s * 0.28, 0.6, 0, Math.PI * 2);
  ctx.ellipse(x, y - s * 0.55, s * 0.4, s * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrop(ctx, plot, cx, cy) {
  const crop = CROPS[plot.crop];
  const stage = stageOf(plot);
  const s = 26;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // seed: two dots in the soil
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath(); ctx.arc(-6, 4, 3.5, 0, Math.PI * 2); ctx.arc(6, 4, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // sprout: two small leaves
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -4); ctx.stroke();
    drawLeaves(ctx, 0, -2, 11, crop.leaf);
  } else if (stage === 2) {
    // growing: stem + leaves
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -8); ctx.stroke();
    drawLeaves(ctx, 0, -4, 18, crop.leaf);
  } else if (stage === 3) {
    // mature: full plant, fruit forming
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -12); ctx.stroke();
    drawLeaves(ctx, 0, -8, 24, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(0, 2, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // ready: big fruit + sparkle
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -10); ctx.stroke();
    drawLeaves(ctx, 0, -8, 26, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(0, 4, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-4, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.font = '16px sans-serif';
    ctx.fillText('✦', 14, -14);
  }
  ctx.restore();
  // stage label under the plot
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(STAGE_NAMES[stage], cx, cy + 40);
}

function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.15);
  // spout
  ctx.strokeStyle = '#7a7f85'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-34, -20); ctx.stroke();
  // rose head
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath(); ctx.arc(-36, -22, 6, 0, Math.PI * 2); ctx.fill();
  // body
  ctx.fillStyle = '#4fc3f7';
  roundRect(ctx, -20, -16, 40, 30, 8); ctx.fill();
  ctx.fillStyle = '#0288d1';
  roundRect(ctx, -20, 8, 40, 6, 3); ctx.fill();
  // handle
  ctx.strokeStyle = '#0288d1'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(22, -2, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // droplets
  ctx.fillStyle = '#4fc3f7';
  for (const [dx, dy] of [[-44, -8], [-40, 2], [-48, 6]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawGarden(ctx, world, mouse) {
  const W = ORIGIN_X * 2 + COLS * PLOT + (COLS - 1) * GAP;
  const H = ORIGIN_Y * 2 + ROWS * PLOT + (ROWS - 1) * GAP;
  ctx.clearRect(0, 0, W, H);
  // sky-grass backdrop
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#b9e39a');
  g.addColorStop(1, '#8ecf6a');
  ctx.fillStyle = g;
  roundRect(ctx, 0, 0, W, H, 16); ctx.fill();

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const plot = plotAt(world, r, c);
      const x = ORIGIN_X + c * (PLOT + GAP);
      const y = ORIGIN_Y + r * (PLOT + GAP);
      const cx = x + PLOT / 2;
      const cy = y + PLOT / 2;
      // soil: darker when wet
      ctx.fillStyle = plot.moisture > 0 ? '#5d4037' : '#8d6e63';
      roundRect(ctx, x, y, PLOT, PLOT, 12); ctx.fill();
      ctx.fillStyle = plot.moisture > 0 ? '#6d4c41' : '#a1887f';
      roundRect(ctx, x + 6, y + 6, PLOT - 12, PLOT - 12, 9); ctx.fill();
      if (!plot.tilled) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌿 Click to till', cx, cy + 4);
      } else {
        // moisture dots
        if (plot.moisture > 0) {
          ctx.fillStyle = '#4fc3f7';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('💧', x + 8, y + 18);
        }
        if (plot.crop) drawCrop(ctx, plot, cx, cy - 4);
        if (isReady(plot)) {
          ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3;
          roundRect(ctx, x + 2, y + 2, PLOT - 4, PLOT - 4, 10); ctx.stroke();
        }
      }
      // hover highlight
      if (mouse && mouse.row === r && mouse.col === c) {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
        roundRect(ctx, x + 1, y + 1, PLOT - 2, PLOT - 2, 11); ctx.stroke();
      }
    }
  }

  // The watering can in hand: drawn at the cursor while the water tool is on.
  if (world.tool === 'water' && mouse && mouse.x !== undefined) {
    drawWateringCan(ctx, mouse.x + 26, mouse.y - 8, 0.9);
  }
}

export function canvasSize() {
  return {
    w: ORIGIN_X * 2 + COLS * PLOT + (COLS - 1) * GAP,
    h: ORIGIN_Y * 2 + ROWS * PLOT + (ROWS - 1) * GAP,
  };
}

export function weatherLine(world) {
  return WEATHER_LABEL[weatherToday(world)];
}
