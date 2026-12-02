// The end of a day: night falls, every plot grows or suffers, the report is written, and dawn
// restores energy and water. After the last day of winter the year is over.
import { BED_COLS, BED_ROWS, CAN_MAX, ENERGY_MAX, PEST_CHANCE, PEST_SPREAD, PLOTS_PER_BED, SEASON_GOALS, YEAR_DAYS } from './config.js';
import { seasonOf } from './calendar.js';
import { NIGHT_FROST, NIGHT_GREW, NIGHT_RIPE, NIGHT_THIRSTY, NIGHT_WILT, nightOnPlot, weatherOnPlot } from './soil.js';
import { PHASE_NIGHT, PHASE_PLAY, PHASE_YEAR } from './state.js';

/** Count the season goals met so far. */
export function goalsMet(state) {
  let met = 0;
  for (let season = 0; season < SEASON_GOALS.length; season += 1) {
    if (state.earned[season] >= SEASON_GOALS[season]) met += 1;
  }
  return met;
}

/** The plots next to `index` inside its bed (left, right, above, below). */
function neighbours(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const slot = index % PLOTS_PER_BED;
  const col = slot % BED_COLS;
  const row = Math.floor(slot / BED_COLS);
  const found = [];
  if (col > 0) found.push(index - 1);
  if (col < BED_COLS - 1) found.push(index + 1);
  if (row > 0) found.push(index - BED_COLS);
  if (row < BED_ROWS - 1) found.push(index + BED_COLS);
  return found.filter((other) => Math.floor(other / PLOTS_PER_BED) === bed);
}

/** Pests arrive on growing plants by chance, and creep to growing neighbours of an infested plot. */
function rollPests(state, season) {
  const infested = new Set();
  state.plots.forEach((plot, index) => {
    if (plot.pest && plot.dead === null && plot.cropId !== null) for (const other of neighbours(index)) infested.add(other);
  });
  let count = 0;
  state.plots.forEach((plot, index) => {
    if (plot.cropId === null || plot.dead !== null || plot.pest) return;
    const chance = PEST_CHANCE[season] + (infested.has(index) ? PEST_SPREAD : 0);
    if (state.rng() < chance) {
      plot.pest = true;
      count += 1;
    }
  });
  return count;
}

/** Sleep: run the night on every plot, write the report, and move to the night screen. */
export function sleep(state) {
  const season = seasonOf(state.day);
  const report = { day: state.day, season, grew: 0, ripened: 0, wilted: 0, frozen: 0, thirsty: 0, earned: state.earned[season], coins: state.coins };
  for (const plot of state.plots) {
    const result = nightOnPlot(plot, season);
    if (result === NIGHT_GREW) report.grew += 1;
    else if (result === NIGHT_RIPE) report.ripened += 1;
    else if (result === NIGHT_WILT) report.wilted += 1;
    else if (result === NIGHT_FROST) report.frozen += 1;
    else if (result === NIGHT_THIRSTY) report.thirsty += 1;
  }
  report.pests = rollPests(state, season);
  report.infested = state.plots.filter((plot) => plot.pest && plot.dead === null).length;
  state.stats.wilted += report.wilted;
  state.stats.frozen += report.frozen;
  state.stats.ripened += report.ripened;
  report.ready = state.plots.filter((plot) => plot.ripe && plot.dead === null).length;
  report.tomorrow = state.weather[Math.min(state.day, YEAR_DAYS - 1)];
  state.report = report;
  state.phase = PHASE_NIGHT;
  return report;
}

/** Leave the night screen: the next day dawns, or the year closes. */
export function dawn(state) {
  state.day += 1;
  state.energy = ENERGY_MAX;
  state.can = CAN_MAX;
  if (state.day > YEAR_DAYS) {
    state.day = YEAR_DAYS;
    state.stars = goalsMet(state);
    state.phase = PHASE_YEAR;
  } else {
    for (const plot of state.plots) weatherOnPlot(plot, state.weather[state.day - 1]);
    state.phase = PHASE_PLAY;
  }
}
