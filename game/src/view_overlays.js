// Full-screen layers over the garden: the title card, the almanac of crops, the night report and
// the year-end fair results.
import { PALETTE, SEASON_COLORS, SEASON_GOALS, SEASON_NAMES, HEIGHT, WIDTH } from './config.js';
import { CROPS, fitWord } from './crops.js';
import { drawCropIcon } from './art_plants.js';
import { drawMoon, drawStar, drawWeatherIcon } from './art_icons.js';
import { circle, clamp01, panel, roundRect, text } from './draw.js';
import { dayInSeason } from './calendar.js';
import { hash01 } from './random.js';

export const RANK_TITLES = ['Seedling', 'Weekend Weeder', 'Green Thumb', 'Head Gardener', 'Legend of the Hollow'];

function veil(ctx, alpha, color = '10,8,20') {
  ctx.fillStyle = `rgba(${color},${alpha})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

export function drawTitle(ctx, clock) {
  veil(ctx, 0.55, '20,30,10');
  panel(ctx, 250, 110, 780, 470, 'rgba(36,26,18,0.94)', '#f2d27a', 18);
  text(ctx, 'THIMBLE HOLLOW', 640, 176, { size: 66, color: '#f2d27a', align: 'center', shadow: '#000' });
  text(ctx, 'a year in four raised beds', 640, 226, { size: 28, color: '#cfe8a8', align: 'center', weight: 'normal' });
  const lines = [
    ['Till, sow, water and harvest 8 crops across 4 seasons', '#f6edd2'],
    ['28 days: every crop ripens on its own schedule', '#f6edd2'],
    ['Water and soil carry from day to day; frost ends the year', '#f6edd2'],
    ['Earn each season’s coin goal to win the Hollow fair', PALETTE.coin],
  ];
  lines.forEach(([line, color], index) => text(ctx, line, 640, 292 + index * 38, { size: 24, color, align: 'center' }));
  text(ctx, 'Mouse: click tiles, shelf and buttons     Keys: 1-5 tools, Q/E seeds, S sell, N sleep, B almanac', 640, 468, { size: 19, color: '#cbbf9f', align: 'center', weight: 'normal' });
  const pulse = 0.65 + 0.35 * Math.sin(clock * 4);
  roundRect(ctx, 440, 500, 400, 56, 14);
  ctx.fillStyle = `rgba(79,138,58,${pulse})`;
  ctx.fill();
  text(ctx, 'CLICK OR PRESS SPACE TO PLANT', 640, 529, { size: 24, align: 'center' });
}

function fitColor(word) {
  if (word === 'best') return '#6fc24a';
  if (word === 'fair') return '#d6b33a';
  if (word === 'poor') return '#c9783a';
  return '#c9483a';
}

export function drawAlmanac(ctx) {
  veil(ctx, 0.7);
  panel(ctx, 70, 60, 1140, 600, 'rgba(46,34,22,0.97)', '#f2d27a', 16);
  text(ctx, 'ALMANAC: what each crop wants', 100, 96, { size: 32, color: '#f2d27a' });
  text(ctx, 'B or Esc closes', 1180, 96, { size: 18, color: '#cbbf9f', align: 'right', weight: 'normal' });
  const heads = [['CROP', 150], ['SEED > SELLS', 330], ['DAYS', 470], ['REGROWS', 540]];
  heads.forEach(([label, x]) => text(ctx, label, x, 140, { size: 17, color: '#cbbf9f' }));
  SEASON_NAMES.forEach((name, index) => text(ctx, name.slice(0, 3).toUpperCase(), 676 + index * 74, 140, { size: 17, color: SEASON_COLORS[index], align: 'center' }));
  text(ctx, 'NOTE', 972, 140, { size: 17, color: '#cbbf9f' });
  CROPS.forEach((crop, index) => {
    const y = 176 + index * 52;
    roundRect(ctx, 90, y - 24, 1100, 46, 8);
    ctx.fillStyle = index % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.2)';
    ctx.fill();
    drawCropIcon(ctx, crop.id, 120, y, 36);
    text(ctx, crop.name, 150, y, { size: 22 });
    text(ctx, `$${crop.seed} > $${crop.price}${crop.yield > 1 ? ` x${crop.yield}` : ''}`, 330, y, { size: 22, color: PALETTE.coin });
    text(ctx, `${crop.days}d`, 470, y, { size: 22 });
    text(ctx, crop.regrow > 0 ? `every ${crop.regrow}d` : '-', 540, y, { size: 20, color: crop.regrow > 0 ? '#9be05a' : '#8a7f68' });
    for (let season = 0; season < 4; season += 1) {
      const word = fitWord(crop, season);
      roundRect(ctx, 676 + season * 74 - 32, y - 15, 64, 30, 8);
      ctx.fillStyle = fitColor(word);
      ctx.fill();
      text(ctx, word, 676 + season * 74, y, { size: 18, color: '#1a1208', align: 'center' });
    }
    text(ctx, crop.note, 972, y, { size: 18, color: '#cfe8a8', weight: 'normal' });
  });
  const rules = 'Soil needs 30% water each night, two dry nights wilt a plant. Rain and snow refill every bed.';
  text(ctx, rules, 100, 612, { size: 20, color: '#9fd6f2' });
  text(ctx, 'Frost kills all but kale. Heavy crops drain soil, peas feed it. Pests halve growth and spread: hoe them off.', 100, 640, { size: 18, color: '#f6edd2', weight: 'normal' });
}

function drawStars(ctx, clock) {
  for (let index = 0; index < 70; index += 1) {
    const twinkle = 0.5 + 0.5 * Math.sin(clock * 2 + index);
    circle(ctx, hash01(index, 20) * WIDTH, hash01(index, 21) * HEIGHT, 1.2 + hash01(index, 22) * 1.6, `rgba(255,248,210,${0.35 + 0.5 * twinkle})`);
  }
}

export function drawNight(ctx, state, fade, clock) {
  const report = state.report;
  veil(ctx, 0.84 * clamp01(fade), '10,10,40');
  if (fade < 0.4) return;
  drawStars(ctx, clock);
  drawMoon(ctx, 1130, 130, 90);
  panel(ctx, 340, 120, 600, 450, 'rgba(26,22,48,0.95)', '#8aa0d8', 18);
  text(ctx, `NIGHT OF DAY ${report.day}`, 640, 168, { size: 36, color: '#cfd8ff', align: 'center' });
  text(ctx, `${SEASON_NAMES[report.season]}, day ${dayInSeason(report.day)} of 7`, 640, 206, { size: 22, color: SEASON_COLORS[report.season], align: 'center' });
  const rows = [
    [`${report.grew + report.ripened}`, 'plants grew overnight', '#9be05a'],
    [`${report.ready}`, 'crops are ripe for the sickle', PALETTE.coin],
    [`${report.thirsty}`, 'plants went thirsty', report.thirsty > 0 ? '#e5a24a' : '#8a93b8'],
    [`${report.infested}`, 'plants have pests: use the hoe', report.infested > 0 ? '#d98a5a' : '#8a93b8'],
    [`${report.wilted + report.frozen}`, 'plants wilted or froze', report.wilted + report.frozen > 0 ? PALETTE.danger : '#8a93b8'],
  ];
  rows.forEach(([count, label, color], index) => {
    text(ctx, count, 450, 252 + index * 40, { size: 34, color, align: 'right' });
    text(ctx, label, 478, 254 + index * 40, { size: 24, color: '#e8ecff' });
  });
  text(ctx, `Purse: $${Math.floor(state.coins)}`, 640, 448, { size: 28, color: PALETTE.coin, align: 'center' });
  drawWeatherIcon(ctx, report.tomorrow, 520, 498, 44);
  text(ctx, `Tomorrow: ${report.tomorrow === 'sun' ? 'sunny' : report.tomorrow}`, 556, 498, { size: 24, color: '#e8ecff' });
  const pulse = 0.6 + 0.4 * Math.sin(clock * 4);
  text(ctx, 'SPACE: wake up', 640, 542, { size: 22, color: `rgba(255,230,150,${pulse})`, align: 'center' });
}

function bestSeasonName(state) {
  let best = 0;
  for (let season = 1; season < SEASON_NAMES.length; season += 1) if (state.earned[season] > state.earned[best]) best = season;
  return `${SEASON_NAMES[best]} ($${Math.floor(state.earned[best])})`;
}

export function drawYear(ctx, state, clock) {
  veil(ctx, 0.82, '20,16,10');
  panel(ctx, 220, 60, 840, 600, 'rgba(46,34,22,0.97)', '#f2d27a', 18);
  text(ctx, 'HOLLOW FAIR: YEAR’S END', 640, 110, { size: 44, color: '#f2d27a', align: 'center', shadow: '#000' });
  const stars = state.stars;
  text(ctx, RANK_TITLES[stars], 640, 158, { size: 32, color: '#cfe8a8', align: 'center' });
  SEASON_NAMES.forEach((name, index) => {
    const y = 214 + index * 62;
    const earned = Math.floor(state.earned[index]);
    const met = earned >= SEASON_GOALS[index];
    roundRect(ctx, 260, y - 26, 760, 54, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
    text(ctx, name, 290, y, { size: 26, color: SEASON_COLORS[index] });
    text(ctx, `earned $${earned} of $${SEASON_GOALS[index]}`, 560, y, { size: 24 });
    drawStar(ctx, 960, y, 40, met ? PALETTE.coin : 'rgba(255,255,255,0.18)');
  });
  const lines = [
    `Final purse $${Math.floor(state.coins)}`,
    `${state.stats.harvested} crops harvested   ${state.stats.planted} sown`,
    `best season: ${bestSeasonName(state)}`,
  ];
  lines.forEach((line, index) => text(ctx, line, 640, 488 + index * 38, { size: index === 0 ? 32 : 24, color: index === 0 ? PALETTE.coin : '#f6edd2', align: 'center' }));
  const pulse = 0.6 + 0.4 * Math.sin(clock * 4);
  text(ctx, 'PRESS R TO GARDEN ANOTHER YEAR', 640, 624, { size: 24, color: `rgba(255,230,150,${pulse})`, align: 'center' });
}
