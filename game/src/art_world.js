// The ground, paths, raised beds, soil tiles, sky tint and weather: everything of the garden that
// is not a plant or a person. The meadow changes with the season so a screenshot tells the month.
import { BEDS, BED_COLS, BED_ROWS, HEIGHT, PALETTE, TILE, WIDTH } from './config.js';
import { circle, ellipse, lerp, roundRect } from './draw.js';
import { hash01 } from './random.js';
import { WEATHER_RAIN, WEATHER_SNOW } from './calendar.js';

const MEADOW = ['#7fb04e', '#6a9f3c', '#b08a3a', '#cfd9dc'];
const MEADOW_DARK = ['#6d9a42', '#5a8a32', '#9a7530', '#b9c6cb'];
const PATH = ['#e0cfa0', '#e6d29a', '#d3b985', '#e9eef0'];

/** Meadow, stone paths and the little seasonal decorations scattered on the grass. */
export function drawGround(ctx, season, clock) {
  ctx.fillStyle = MEADOW[season];
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let index = 0; index < 90; index += 1) {
    const x = 236 + hash01(index, 1) * 712;
    const y = 60 + hash01(index, 2) * 580;
    ctx.fillStyle = MEADOW_DARK[season];
    ctx.fillRect(x, y, 3, 8);
    ctx.fillRect(x + 5, y + 2, 3, 6);
  }
  ctx.fillStyle = PATH[season];
  ctx.fillRect(232, 324, 716, 64);
  ctx.fillRect(548, 62, 64, 580);
  for (let index = 0; index < 34; index += 1) {
    const horizontal = index % 2 === 0;
    const x = horizontal ? 240 + hash01(index, 3) * 700 : 556 + hash01(index, 4) * 50;
    const y = horizontal ? 332 + hash01(index, 5) * 50 : 70 + hash01(index, 6) * 560;
    ellipse(ctx, x, y, 7, 4, 'rgba(120,96,60,0.25)');
  }
  drawSeasonDecor(ctx, season, clock);
}

function drawSeasonDecor(ctx, season, clock) {
  for (let index = 0; index < 26; index += 1) {
    const x = 238 + hash01(index, 7) * 706;
    const y = 62 + hash01(index, 8) * 576;
    const onBed = BEDS.some((bed) => x > bed.x - 6 && x < bed.x + BED_COLS * TILE + 6 && y > bed.y - 6 && y < bed.y + BED_ROWS * TILE + 6);
    if (onBed) continue;
    if (season === 0) {
      circle(ctx, x, y, 3.5, index % 2 ? '#f6b8d2' : '#fff4c8');
      circle(ctx, x, y, 1.3, '#f2b630');
    } else if (season === 1) {
      circle(ctx, x, y, 3.2, index % 3 ? '#f2d230' : '#f08ab0');
    } else if (season === 2) {
      ellipse(ctx, x, y + Math.sin(clock + index) * 1.5, 5, 3, index % 2 ? '#d9702a' : '#c9402f', 0.6);
    } else {
      ellipse(ctx, x, y, 9, 4, 'rgba(255,255,255,0.8)');
    }
  }
}

/** A raised bed: a wooden frame with soil tiles drawn by `drawTile` on top. */
export function drawBedFrame(ctx, bed, locked) {
  const x = BEDS[bed].x - 8;
  const y = BEDS[bed].y - 8;
  roundRect(ctx, x, y, BED_COLS * TILE + 16, BED_ROWS * TILE + 16, 10);
  ctx.fillStyle = locked ? '#8d8a7c' : PALETTE.wood;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = locked ? '#5a584e' : PALETTE.woodDark;
  ctx.stroke();
}

function mixColor(a, b, t) {
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

const DRY = [150, 104, 62];
const WET = [76, 48, 26];
const GRASS = [118, 168, 74];

/** One soil tile: tilled loam darkened by its water, furrow lines, or untouched grass. */
export function drawTile(ctx, rect, plot, hovered, clock) {
  const { x, y, w, h } = rect;
  if (!plot.tilled) {
    ctx.fillStyle = mixColor(GRASS, GRASS, 0);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(60,110,40,0.5)';
    for (let index = 0; index < 5; index += 1) ctx.fillRect(x + 8 + hash01(x, index) * (w - 18), y + 10 + hash01(y, index) * (h - 24), 3, 9);
  } else {
    ctx.fillStyle = mixColor(DRY, WET, Math.min(1, plot.moisture / 80));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(40,22,10,0.28)';
    for (let row = 0; row < 3; row += 1) ctx.fillRect(x + 6, y + 18 + row * 22, w - 12, 4);
    if (plot.fertility >= 60) {
      ctx.fillStyle = 'rgba(30,14,4,0.18)';
      ctx.fillRect(x, y, w, h);
    }
  }
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(40,22,10,0.35)';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (hovered) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = `rgba(255,248,200,${0.7 + 0.25 * Math.sin(clock * 8)})`;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  }
}

/** A tiny moisture gauge along the tile's bottom edge, so water that carries over is visible. */
export function drawMoisture(ctx, rect, moisture) {
  const width = (rect.w - 12) * (moisture / 100);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(rect.x + 6, rect.y + rect.h - 8, rect.w - 12, 4);
  ctx.fillStyle = moisture < 30 ? PALETTE.danger : PALETTE.water;
  ctx.fillRect(rect.x + 6, rect.y + rect.h - 8, width, 4);
}

/** Dusk tint over the garden: none in the morning, deepening as the day's energy is spent. */
export function drawDaylight(ctx, spent) {
  const dusk = Math.max(0, (spent - 0.45) / 0.55);
  if (dusk <= 0) return;
  ctx.fillStyle = `rgba(70,30,90,${0.34 * dusk * dusk})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = `rgba(255,150,60,${0.14 * Math.sin(Math.min(1, dusk) * Math.PI)})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

/** Streaks of rain or drifting snow across the garden for a wet day. */
export function drawWeather(ctx, weather, clock) {
  if (weather === WEATHER_RAIN) {
    ctx.fillStyle = 'rgba(60,80,110,0.16)';
    ctx.fillRect(236, 62, 708, 580);
    ctx.strokeStyle = 'rgba(190,225,250,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let index = 0; index < 70; index += 1) {
      const x = 236 + ((hash01(index, 9) * 708 + clock * 90) % 708);
      const y = 62 + ((hash01(index, 10) * 580 + clock * 520) % 580);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  } else if (weather === WEATHER_SNOW) {
    ctx.fillStyle = 'rgba(200,220,240,0.12)';
    ctx.fillRect(236, 62, 708, 580);
    for (let index = 0; index < 60; index += 1) {
      const x = 236 + ((hash01(index, 11) * 708 + Math.sin(clock + index) * 20 + clock * 12) % 708);
      const y = 62 + ((hash01(index, 12) * 580 + clock * 55) % 580);
      circle(ctx, x, y, 2.6, 'rgba(255,255,255,0.9)');
    }
  }
}
