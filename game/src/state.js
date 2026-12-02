// The whole game state in one plain object: the day, purse, energy, water can, seed and harvest
// inventories, every plot, and the year's weather. Nothing here draws; the renderer only reads it.
import { BEDS, CAN_MAX, ENERGY_MAX, PLOT_COUNT, PLOTS_PER_BED, SEASON_NAMES, START } from './config.js';
import { CROPS } from './crops.js';
import { createRandom } from './random.js';
import { rollWeather } from './calendar.js';
import { createPlot, tillPlot } from './soil.js';

export const PHASE_PLAY = 'play';
export const PHASE_NIGHT = 'night';
export const PHASE_YEAR = 'year';

export function createState(seed) {
  const weather = rollWeather(createRandom(seed));
  const rng = createRandom(seed + 7919);
  const plots = [];
  for (let index = 0; index < PLOT_COUNT; index += 1) plots.push(createPlot(Math.floor(index / PLOTS_PER_BED)));
  const state = {
    seed,
    rng,
    day: 1,
    phase: PHASE_PLAY,
    coins: START.coins,
    earned: SEASON_NAMES.map(() => 0),
    energy: ENERGY_MAX,
    can: CAN_MAX,
    compost: START.compost,
    seeds: {},
    basket: {},
    plots,
    openBeds: BEDS.map((bed) => bed.deed === 0),
    weather,
    tool: 'seeds',
    seedId: 'radish',
    report: null,
    stats: { harvested: 0, sold: 0, planted: 0, wilted: 0, frozen: 0, ripened: 0 },
    stars: 0,
  };
  for (const crop of CROPS) {
    state.seeds[crop.id] = START.seeds[crop.id] ?? 0;
    state.basket[crop.id] = 0;
  }
  for (let bed = 0; bed < START.tilledBeds; bed += 1) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot += 1) tillPlot(plots[bed * PLOTS_PER_BED + slot]);
  }
  for (const plot of plots) plot.pop = 0;
  return state;
}
