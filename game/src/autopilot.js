// A scripted gardener that plays the real rules: it harvests, clears, sows the crop that pays best
// for the days left, waters thirsty soil and sells. It stands in for a player when the screenshot
// scenes are staged, and in the tests that keep the year balanced.
import { BEDS, PLOTS_PER_BED } from './config.js';
import { CROPS, cropById } from './crops.js';
import { seasonOf } from './calendar.js';
import { RESULT_NONE, refillCan, selectSeed, selectTool, useTool } from './actions.js';
import { buyCompost, buyDeed, buySeed, sellAll } from './economy.js';
import { dawn, sleep } from './day.js';
import { PHASE_NIGHT, PHASE_PLAY } from './state.js';

/** The last day a crop that dies in frost can still be cut. */
const LAST_SAFE_DAY = 21;
const THIRSTY_BELOW = 45;

/** How good `crop` is to sow today: value per day of the plot's time, or -1 when it cannot ripen in time. */
function cropRate(state, crop, sownCount) {
  const season = seasonOf(state.day);
  const fit = crop.fit[season];
  if (fit === 0) return -1;
  const last = crop.fit[3] > 0 ? 28 : LAST_SAFE_DAY;
  const needed = Math.ceil(crop.days / (fit * 1.1));
  if (state.day + needed > last) return -1;
  const extra = crop.regrow > 0 ? Math.floor((last - state.day - needed) / crop.regrow) : 0;
  const value = crop.price * crop.yield * (1 + Math.min(extra, 3) * 0.8) - crop.seed;
  return (value / needed) / (1 + 0.12 * sownCount);
}

/** The id of the best crop to sow now that the purse (or the shelf) can cover, or null. */
function chooseCrop(state, sown) {
  let best = null;
  let bestRate = 0;
  for (const crop of CROPS) {
    const rate = cropRate(state, crop, sown[crop.id] ?? 0);
    const affordable = (state.seeds[crop.id] ?? 0) > 0 || state.coins >= crop.seed + 10;
    if (rate > bestRate && affordable) {
      best = crop.id;
      bestRate = rate;
    }
  }
  return best;
}

function sownCounts(state) {
  const sown = {};
  for (const plot of state.plots) if (plot.cropId !== null && plot.dead === null) sown[plot.cropId] = (sown[plot.cropId] ?? 0) + 1;
  return sown;
}

function firstPlot(state, test) {
  for (let index = 0; index < state.plots.length; index += 1) {
    if (state.openBeds[state.plots[index].bed] && test(state.plots[index])) return index;
  }
  return -1;
}

/**
 * Do the next useful thing (`options.sow` / `options.harvest` set false skip that work). Returns the plot index and the action result, or null when the day's
 * work is done or the gardener is out of energy.
 */
export function autopilotStep(state, options = {}) {
  const tryTool = (index, tool) => {
    selectTool(state, tool);
    const result = useTool(state, index, tool);
    return result.ok ? { index, result } : null;
  };
  const ripe = options.harvest === false ? -1 : firstPlot(state, (plot) => plot.ripe && plot.dead === null);
  if (ripe >= 0) {
    const done = tryTool(ripe, 'sickle');
    if (done) return done;
  }
  const pest = firstPlot(state, (plot) => plot.pest && plot.dead === null);
  if (pest >= 0) {
    const done = tryTool(pest, 'hoe');
    if (done) return done;
  }
  const dead = firstPlot(state, (plot) => plot.dead !== null);
  if (dead >= 0) {
    const done = tryTool(dead, 'hoe');
    if (done) return done;
  }
  const sown = sownCounts(state);
  const choice = chooseCrop(state, sown);
  if (choice !== null && options.sow !== false) {
    const empty = firstPlot(state, (plot) => plot.tilled && plot.cropId === null);
    if (empty >= 0) {
      if ((state.seeds[choice] ?? 0) < 1 && !buySeed(state, choice, 1)) return null;
      selectSeed(state, choice);
      const done = tryTool(empty, 'seeds');
      if (done) return done;
    }
    const raw = firstPlot(state, (plot) => !plot.tilled);
    if (raw >= 0 && (state.coins >= cropById(choice).seed + 20 || (state.seeds[choice] ?? 0) > 0)) {
      const done = tryTool(raw, 'hoe');
      if (done) return done;
    }
  }
  const thirsty = firstPlot(state, (plot) => plot.cropId !== null && plot.dead === null && plot.moisture < THIRSTY_BELOW);
  if (thirsty >= 0) {
    if (state.can < 1) {
      const filled = refillCan(state);
      if (filled.ok) return { index: thirsty, result: filled };
      return null;
    }
    const done = tryTool(thirsty, 'can');
    if (done) return done;
  }
  const poor = firstPlot(state, (plot) => plot.tilled && plot.cropId === null && plot.fertility < 35);
  if (poor >= 0 && state.compost > 0) {
    const done = tryTool(poor, 'compost');
    if (done) return done;
  }
  return null;
}

/** Sell the basket, buy a bed deed or compost when rich, and then sleep through to the next dawn. */
export function autopilotEndDay(state) {
  sellAll(state);
  for (let bed = 0; bed < BEDS.length; bed += 1) {
    if (!state.openBeds[bed] && state.coins >= BEDS[bed].deed + 90) buyDeed(state, bed);
  }
  while (state.compost < 2 && state.coins > 150) buyCompost(state);
  sleep(state);
  if (state.phase === PHASE_NIGHT) dawn(state);
}

/** Play whole days until `state.day` reaches `lastDay` (the gardener sleeps at the end of each). */
export function autopilotUntil(state, lastDay) {
  while (state.day < lastDay && state.phase === PHASE_PLAY) {
    let guard = 0;
    while (autopilotStep(state) !== null && guard < 400) guard += 1;
    autopilotEndDay(state);
  }
}

export { PLOTS_PER_BED, RESULT_NONE };
