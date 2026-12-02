// Money: what the market pays on a given day, selling the basket, and buying seeds, compost and
// bed deeds. Each season the market leans toward some crops, and a daily wobble keeps prices honest.
import { BEDS, COMPOST_COST } from './config.js';
import { CROPS, cropById } from './crops.js';
import { hash01 } from './random.js';
import { seasonOf } from './calendar.js';

/** Crops each season's market pays extra for, and by how much. */
export const MARKET_THEMES = [
  { crops: ['strawberry', 'pea'], bonus: 1.4 },
  { crops: ['tomato', 'strawberry'], bonus: 1.4 },
  { crops: ['pumpkin', 'carrot'], bonus: 1.45 },
  { crops: ['kale'], bonus: 1.5 },
];

/** Multiplier of the base price for a crop on a day: season theme times a +-12% wobble. */
export function marketMultiplier(cropId, day) {
  const theme = MARKET_THEMES[seasonOf(day)];
  const themed = theme.crops.includes(cropId) ? theme.bonus : 1;
  const index = CROPS.findIndex((crop) => crop.id === cropId);
  return themed * (0.88 + 0.24 * hash01(day, index));
}

/** Coins one item of the crop fetches today. */
export function priceToday(cropId, day) {
  return Math.round(cropById(cropId).price * marketMultiplier(cropId, day));
}

/** Total coins the basket would fetch today. */
export function basketValue(basket, day) {
  let total = 0;
  for (const crop of CROPS) total += (basket[crop.id] ?? 0) * priceToday(crop.id, day);
  return total;
}

/** Sell everything in the basket; returns the coins earned. */
export function sellAll(state) {
  const earned = basketValue(state.basket, state.day);
  for (const crop of CROPS) state.basket[crop.id] = 0;
  state.coins += earned;
  state.earned[seasonOf(state.day)] += earned;
  state.stats.sold += earned;
  return earned;
}

export function buySeed(state, cropId, count = 1) {
  const cost = cropById(cropId).seed * count;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  return true;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_COST) return false;
  state.coins -= COMPOST_COST;
  state.compost += 1;
  return true;
}

export function buyDeed(state, bed) {
  const deed = BEDS[bed].deed;
  if (state.openBeds[bed] || state.coins < deed) return false;
  state.coins -= deed;
  state.openBeds[bed] = true;
  return true;
}
