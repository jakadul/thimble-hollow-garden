// The interface around the garden: top bar with the day's sun, the seed shelf, the season
// calendar with forecast, goal and harvest basket, and the bottom bar with tools, can and energy.
import { CAN_MAX, COMPOST_COST, ENERGY_MAX, PALETTE, TOOLS, TOOL_LABELS, WIDTH, SEASON_COLORS, SEASON_GOALS, SEASON_NAMES, YEAR_DAYS } from './config.js';
import { CROPS } from './crops.js';
import { drawCropIcon } from './art_plants.js';
import { drawCoin, drawDrop, drawMoon, drawStar, drawSun, drawWeatherIcon } from './art_icons.js';
import { drawTool } from './art_tools.js';
import { circle, gauge, panel, roundRect, text } from './draw.js';
import { ALMANAC_BUTTON, BASKET, CALENDAR, CAN_GAUGE, COMPOST_BUY, COMPOST_ROW, ENERGY_GAUGE, FORECAST, GOAL, MESSAGE_AREA, SELL_BUTTON, SLEEP_BUTTON, basketSlot, buyButton, dayCell, seedRow, toolSlot } from './layout.js';
import { dayInSeason, seasonOf } from './calendar.js';
import { basketValue, marketMultiplier, priceToday } from './economy.js';

const PANEL = PALETTE.panel;
const EDGE = PALETTE.panelEdge;

function pointerIn(rect, mouse) {
  return mouse.x >= rect.x && mouse.x < rect.x + rect.w && mouse.y >= rect.y && mouse.y < rect.y + rect.h;
}

export function drawTopBar(ctx, state, clock) {
  const season = seasonOf(state.day);
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 0, WIDTH, 58);
  ctx.fillStyle = SEASON_COLORS[season];
  ctx.fillRect(0, 58, WIDTH, 4);
  text(ctx, 'THIMBLE HOLLOW', 14, 30, { size: 25, color: '#f2d27a', shadow: '#000' });
  text(ctx, `${SEASON_NAMES[season].toUpperCase()}  day ${dayInSeason(state.day)} of 7`, 284, 21, { size: 24, color: SEASON_COLORS[season] });
  text(ctx, `year day ${state.day} / ${YEAR_DAYS}`, 284, 44, { size: 17, color: '#cbbf9f', weight: 'normal' });
  const spent = 1 - state.energy / ENERGY_MAX;
  const trackX = 520;
  const trackW = 380;
  gauge(ctx, trackX, 27, trackW, 8, spent, '#f2b630', 'rgba(255,255,255,0.18)');
  drawSun(ctx, trackX + trackW * spent, 31, 36, 1 + 0.3 * Math.sin(clock * 3));
  drawMoon(ctx, trackX + trackW + 24, 31, 26);
  text(ctx, 'morning', trackX, 49, { size: 16, color: '#cbbf9f', weight: 'normal' });
  text(ctx, 'dusk', trackX + trackW, 49, { size: 16, color: '#cbbf9f', weight: 'normal', align: 'right' });
  drawWeatherIcon(ctx, state.weather[state.day - 1], 970, 30, 38);
  drawCoin(ctx, 1066, 30, 32);
  text(ctx, `${Math.floor(state.coins)}`, 1090, 31, { size: 32, color: PALETTE.coin, shadow: '#000' });
}

function seasonDots(ctx, crop, x, y) {
  for (let season = 0; season < 4; season += 1) {
    const fit = crop.fit[season];
    const cx = x + season * 14;
    circle(ctx, cx, y, 5.5, 'rgba(0,0,0,0.5)');
    if (fit > 0) circle(ctx, cx, y, 3 + 2.5 * fit, SEASON_COLORS[season]);
    else {
      ctx.strokeStyle = PALETTE.danger;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 4, y - 4);
      ctx.lineTo(cx + 4, y + 4);
      ctx.moveTo(cx + 4, y - 4);
      ctx.lineTo(cx - 4, y + 4);
      ctx.stroke();
    }
  }
}

export function drawSeedShelf(ctx, state, mouse) {
  panel(ctx, 8, 66, 224, 540, PANEL, EDGE);
  text(ctx, 'SEED SHELF', 20, 82, { size: 20, color: '#f2d27a' });
  text(ctx, 'Q / E', 220, 82, { size: 16, color: '#cbbf9f', align: 'right', weight: 'normal' });
  CROPS.forEach((crop, index) => {
    const row = seedRow(index);
    const selected = state.seedId === crop.id;
    const hot = pointerIn(row, mouse);
    roundRect(ctx, row.x + 4, row.y, row.w - 8, row.h, 8);
    ctx.fillStyle = selected ? 'rgba(242,210,122,0.28)' : hot ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.22)';
    ctx.fill();
    if (selected) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = PALETTE.coin;
      ctx.stroke();
    }
    drawCropIcon(ctx, crop.id, row.x + 28, row.y + row.h / 2, 34);
    const owned = state.seeds[crop.id];
    text(ctx, crop.name, row.x + 52, row.y + 15, { size: 19, color: owned > 0 ? '#f6edd2' : '#a89d85' });
    text(ctx, `x${owned}`, row.x + 52, row.y + 37, { size: 18, color: owned > 0 ? '#9be05a' : '#8a7f68' });
    seasonDots(ctx, crop, row.x + 90, row.y + 37);
    const buy = buyButton(index);
    const afford = state.coins >= crop.seed;
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fillStyle = afford ? '#4f8a3a' : '#5a4a3a';
    ctx.fill();
    text(ctx, `$${crop.seed}`, buy.x + buy.w / 2, buy.y + buy.h / 2, { size: 16, color: afford ? '#fff' : '#a89d85', align: 'center' });
  });
  const row = COMPOST_ROW;
  roundRect(ctx, row.x + 4, row.y, row.w - 8, row.h, 8);
  ctx.fillStyle = state.tool === 'compost' ? 'rgba(242,210,122,0.28)' : 'rgba(0,0,0,0.22)';
  ctx.fill();
  drawTool(ctx, 'compost', row.x + 28, row.y + row.h / 2, 38);
  text(ctx, 'Compost', row.x + 52, row.y + 16, { size: 19 });
  text(ctx, `x${state.compost}  +soil`, row.x + 52, row.y + 38, { size: 18, color: '#9be05a' });
  roundRect(ctx, COMPOST_BUY.x, COMPOST_BUY.y, COMPOST_BUY.w, COMPOST_BUY.h, 6);
  ctx.fillStyle = state.coins >= COMPOST_COST ? '#4f8a3a' : '#5a4a3a';
  ctx.fill();
  text(ctx, `$${COMPOST_COST}`, COMPOST_BUY.x + COMPOST_BUY.w / 2, COMPOST_BUY.y + COMPOST_BUY.h / 2, { size: 16, align: 'center' });
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  panel(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h, PANEL, EDGE);
  text(ctx, `${SEASON_NAMES[season].toUpperCase()} CALENDAR`, CALENDAR.x + 12, CALENDAR.y + 18, { size: 20, color: SEASON_COLORS[season] });
  text(ctx, `Year 1`, CALENDAR.x + CALENDAR.w - 12, CALENDAR.y + 18, { size: 18, color: '#cbbf9f', align: 'right' });
  for (let row = 0; row < 4; row += 1) {
    text(ctx, SEASON_NAMES[row].slice(0, 3).toUpperCase(), CALENDAR.x + 10, CALENDAR.gridY + row * CALENDAR.cellH + 18, { size: 16, color: SEASON_COLORS[row] });
  }
  for (let day = 1; day <= YEAR_DAYS; day += 1) {
    const cell = dayCell(day);
    const rowSeason = seasonOf(day);
    const past = day < state.day;
    const today = day === state.day;
    roundRect(ctx, cell.x, cell.y, cell.w, cell.h, 6);
    ctx.fillStyle = today ? SEASON_COLORS[rowSeason] : past ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.2)';
    ctx.fill();
    if (today) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
    }
    text(ctx, `${dayInSeason(day)}`, cell.x + 9, cell.y + 11, { size: 16, color: today ? '#2a2118' : past ? '#8a7f68' : '#f6edd2' });
    const weather = state.weather[day - 1];
    if (day >= state.day && day <= state.day + 2 && weather !== 'sun') drawWeatherIcon(ctx, weather, cell.x + cell.w - 11, cell.y + cell.h - 11, 20);
    else if (day >= state.day && day <= state.day + 2) drawSun(ctx, cell.x + cell.w - 11, cell.y + cell.h - 11, 18);
  }
}

function drawForecast(ctx, state) {
  panel(ctx, FORECAST.x, FORECAST.y, FORECAST.w, FORECAST.h, PANEL, EDGE);
  const labels = ['TODAY', 'TOMORROW', 'IN 2 DAYS'];
  labels.forEach((label, index) => {
    const day = Math.min(YEAR_DAYS, state.day + index);
    const weather = state.weather[day - 1];
    const x = FORECAST.x + 10 + index * 108;
    text(ctx, label, x, FORECAST.y + 14, { size: 15, color: '#cbbf9f' });
    drawWeatherIcon(ctx, weather, x + 14, FORECAST.y + 38, 28);
    const word = weather === 'rain' ? 'Rain' : weather === 'snow' ? 'Snow' : 'Sunny';
    text(ctx, word, x + 36, FORECAST.y + 38, { size: 19, color: weather === 'sun' ? '#ffe28a' : '#9fd6f2' });
  });
}

function drawGoal(ctx, state) {
  const season = seasonOf(state.day);
  const goal = SEASON_GOALS[season];
  const earned = Math.floor(state.earned[season]);
  panel(ctx, GOAL.x, GOAL.y, GOAL.w, GOAL.h, PANEL, EDGE);
  text(ctx, `${SEASON_NAMES[season].toUpperCase()} GOAL: earn $${goal}`, GOAL.x + 12, GOAL.y + 18, { size: 19, color: '#f2d27a' });
  gauge(ctx, GOAL.x + 12, GOAL.y + 36, GOAL.w - 80, 18, earned / goal, earned >= goal ? PALETTE.good : PALETTE.coin);
  text(ctx, `$${earned}`, GOAL.x + GOAL.w - 12, GOAL.y + 45, { size: 20, color: earned >= goal ? PALETTE.good : PALETTE.coin, align: 'right' });
  drawStar(ctx, GOAL.x + GOAL.w - 58, GOAL.y + 45, 22, earned >= goal ? PALETTE.coin : 'rgba(255,255,255,0.2)');
}

function drawBasket(ctx, state, mouse) {
  panel(ctx, BASKET.x, BASKET.y, BASKET.w, BASKET.h, PANEL, EDGE);
  text(ctx, 'HARVEST BASKET', BASKET.x + 12, BASKET.y + 20, { size: 20, color: '#f2d27a' });
  text(ctx, 'today’s prices', BASKET.x + BASKET.w - 12, BASKET.y + 20, { size: 16, color: '#cbbf9f', align: 'right', weight: 'normal' });
  CROPS.forEach((crop, index) => {
    const slot = basketSlot(index);
    const count = state.basket[crop.id];
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fillStyle = count > 0 ? 'rgba(242,210,122,0.2)' : 'rgba(0,0,0,0.25)';
    ctx.fill();
    ctx.globalAlpha = count > 0 ? 1 : 0.5;
    drawCropIcon(ctx, crop.id, slot.x + 18, slot.y + 15, 26);
    ctx.globalAlpha = 1;
    text(ctx, `x${count}`, slot.x + 38, slot.y + 16, { size: 20, color: count > 0 ? '#fff6d6' : '#8a7f68' });
    const mult = marketMultiplier(crop.id, state.day);
    const color = mult >= 1.15 ? PALETTE.good : mult < 0.95 ? '#e58a7a' : '#d8cdb0';
    text(ctx, `$${priceToday(crop.id, state.day)}${mult >= 1.15 ? '▲' : mult < 0.95 ? '▼' : ''}`, slot.x + slot.w - 6, slot.y + 16, { size: 18, color, align: 'right' });
  });
  const value = basketValue(state.basket, state.day);
  const hot = pointerIn(SELL_BUTTON, mouse);
  roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 10);
  ctx.fillStyle = value > 0 ? (hot ? '#6fb84a' : '#4f8a3a') : '#5a4a3a';
  ctx.fill();
  text(ctx, value > 0 ? `SELL ALL  +$${value}   (S)` : 'BASKET EMPTY', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + SELL_BUTTON.h / 2, { size: 21, align: 'center', color: value > 0 ? '#fff' : '#a89d85' });
}

export function drawRightPanels(ctx, state, mouse) {
  drawCalendar(ctx, state);
  drawForecast(ctx, state);
  drawGoal(ctx, state);
  drawBasket(ctx, state, mouse);
}

export function drawBottomBar(ctx, state, ui, clock) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 634, WIDTH, 86);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 634, WIDTH, 4);
  TOOLS.forEach((tool, index) => {
    const slot = toolSlot(index);
    const selected = state.tool === tool;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fillStyle = selected ? 'rgba(242,210,122,0.35)' : 'rgba(0,0,0,0.3)';
    ctx.fill();
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeStyle = selected ? PALETTE.coin : '#6a5a40';
    ctx.stroke();
    drawTool(ctx, tool, slot.x + 32, slot.y + 30, 44);
    text(ctx, `${index + 1}`, slot.x + 10, slot.y + 12, { size: 18, color: '#f2d27a' });
    text(ctx, TOOL_LABELS[index], slot.x + slot.w / 2, slot.y + slot.h - 10, { size: 17, align: 'center', color: selected ? '#fff' : '#cbbf9f' });
    if (tool === 'seeds') drawCropIcon(ctx, state.seedId, slot.x + slot.w - 18, slot.y + 20, 28);
  });
  drawNeed(ctx, CAN_GAUGE, `CAN ${state.can}/${CAN_MAX}`, state.can / CAN_MAX, PALETTE.water);
  drawDrop(ctx, CAN_GAUGE.x + 14, CAN_GAUGE.y + 13, 16, '#d8f2ff');
  drawNeed(ctx, ENERGY_GAUGE, `ENERGY ${Math.ceil(state.energy)}/${ENERGY_MAX}`, state.energy / ENERGY_MAX, state.energy < 8 ? PALETTE.danger : '#8bd04a');
  const almanacHot = pointerIn(ALMANAC_BUTTON, ui.mouse);
  const sleepHot = pointerIn(SLEEP_BUTTON, ui.mouse);
  drawButton(ctx, ALMANAC_BUTTON, 'ALMANAC (B)', almanacHot ? '#6a5a9a' : '#54487e');
  const tired = state.energy < 1;
  drawButton(ctx, SLEEP_BUTTON, tired ? 'SLEEP (N)!' : 'SLEEP (N)', tired ? '#c9663a' : sleepHot ? '#3d6aa0' : '#2f527f', tired ? 0.5 + 0.5 * Math.sin(clock * 6) : 0);
  const area = MESSAGE_AREA;
  const fresh = ui.messageAge < 3;
  text(ctx, fresh ? ui.message : 'Click a tile to use the tool', area.x + 14, area.y + 20, { size: 19, color: fresh ? '#fff6d6' : '#a89d85' });
  text(ctx, '1-5 tools  Q/E seeds', area.x + 14, area.y + 46, { size: 16, color: '#a89d85', weight: 'normal' });
  text(ctx, 'S sell  Space act', area.x + 14, area.y + 66, { size: 16, color: '#a89d85', weight: 'normal' });
}

function drawNeed(ctx, rect, label, frac, color) {
  gauge(ctx, rect.x, rect.y, rect.w, rect.h, frac, color, 'rgba(0,0,0,0.5)');
  text(ctx, label, rect.x + rect.w / 2 + 8, rect.y + rect.h / 2 + 1, { size: 17, color: '#fff', align: 'center', shadow: 'rgba(0,0,0,0.6)' });
}

function drawButton(ctx, rect, label, fill, glow = 0) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = glow > 0 ? `rgba(255,230,150,${glow})` : 'rgba(255,255,255,0.25)';
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2, { size: 21, align: 'center' });
}
