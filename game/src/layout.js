// Where everything sits on the 1280x720 canvas, and which thing a pointer is over. The renderer
// and the input handler both read these rectangles, so a button is drawn where it is hit.
import { BEDS, BED_COLS, BED_ROWS, PLOTS_PER_BED, TILE } from './config.js';
import { CROPS } from './crops.js';

export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const slot = index % PLOTS_PER_BED;
  return { x: BEDS[bed].x + (slot % BED_COLS) * TILE, y: BEDS[bed].y + Math.floor(slot / BED_COLS) * TILE, w: TILE, h: TILE };
}

export function bedRect(bed) {
  return { x: BEDS[bed].x, y: BEDS[bed].y, w: BED_COLS * TILE, h: BED_ROWS * TILE };
}

export function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** The plot under the point, or -1. */
export function plotAt(x, y) {
  for (let index = 0; index < BEDS.length * PLOTS_PER_BED; index += 1) {
    if (inside(plotRect(index), x, y)) return index;
  }
  return -1;
}

export const WELL = { x: 548, y: 324, w: 64, h: 64 };
export const SHELF = { x: 8, y: 66, w: 224, rowHeight: 56, firstRow: 98 };
export const COMPOST_ROW = { x: 8, y: 548, w: 224, h: 52 };

export function seedRow(index) {
  return { x: SHELF.x, y: SHELF.firstRow + index * SHELF.rowHeight, w: SHELF.w, h: SHELF.rowHeight - 4 };
}

export function buyButton(index) {
  const row = seedRow(index);
  return { x: row.x + row.w - 44, y: row.y + 8, w: 36, h: row.h - 16 };
}

export const COMPOST_BUY = { x: COMPOST_ROW.x + COMPOST_ROW.w - 44, y: COMPOST_ROW.y + 8, w: 36, h: 36 };

export const CALENDAR = { x: 944, y: 66, w: 328, h: 204, gridX: 996, gridY: 104, cellW: 38, cellH: 38 };
export const FORECAST = { x: 944, y: 278, w: 328, h: 54 };
export const GOAL = { x: 944, y: 340, w: 328, h: 64 };
export const BASKET = { x: 944, y: 412, w: 328, h: 218 };
export const SELL_BUTTON = { x: 956, y: 588, w: 304, h: 36 };

export function basketSlot(index) {
  return { x: BASKET.x + 12 + (index % 2) * 158, y: BASKET.y + 38 + Math.floor(index / 2) * 33, w: 152, h: 29 };
}

export function toolSlot(index) {
  return { x: 244 + index * 100, y: 646, w: 92, h: 64 };
}

export const CAN_GAUGE = { x: 756, y: 650, w: 174, h: 26 };
export const ENERGY_GAUGE = { x: 756, y: 684, w: 174, h: 26 };
export const ALMANAC_BUTTON = { x: 944, y: 650, w: 160, h: 58 };
export const SLEEP_BUTTON = { x: 1112, y: 650, w: 160, h: 58 };
export const MESSAGE_AREA = { x: 8, y: 640, w: 224, h: 72 };

export function cropIndex(cropId) {
  return CROPS.findIndex((crop) => crop.id === cropId);
}

export function dayCell(day) {
  const index = day - 1;
  return { x: CALENDAR.gridX + (index % 7) * CALENDAR.cellW, y: CALENDAR.gridY + Math.floor(index / 7) * CALENDAR.cellH, w: CALENDAR.cellW - 2, h: CALENDAR.cellH - 2 };
}

/** Where the gardener stands to work on a plot: just below it, on the bed. */
export function standPoint(index) {
  const rect = plotRect(index);
  return { x: rect.x + rect.w / 2 + 22, y: rect.y + rect.h - 6 };
}
