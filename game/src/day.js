// The end of a day: night falls, every plot grows or suffers, the report is written, and dawn
// restores energy and water. After the last day of winter the year is over.
import { CAN_MAX, ENERGY_MAX, SEASON_GOALS, YEAR_DAYS } from './config.js';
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
