// One garden plot and what a night does to it: tilled soil, the crop in it, its water and fertility.
// Water and fertility carry from day to day; growth happens only overnight and only when the plant
// was watered, fed by the soil and in a season that suits it.
import { PEST_SLOWDOWN, EVAPORATION, FED_MIN, FERTILITY_START, MOISTURE_MAX, RAIN_FILL, SNOW_FILL, THIRST_LIMIT, WATER_ADD, COMPOST_BOOST } from './config.js';
import { cropById } from './crops.js';
import { WEATHER_RAIN, WEATHER_SNOW } from './calendar.js';

export const DEAD_WILT = 'wilt';
export const DEAD_FROST = 'frost';
export const NIGHT_NONE = 'none';
export const NIGHT_GREW = 'grew';
export const NIGHT_RIPE = 'ripe';
export const NIGHT_WILT = 'wilt';
export const NIGHT_FROST = 'frost';
export const NIGHT_THIRSTY = 'thirsty';

export function createPlot(bed) {
  return { bed, tilled: false, cropId: null, growth: 0, ripe: false, thirst: 0, moisture: 0, fertility: FERTILITY_START, dead: null, pest: false, pop: 0 };
}

export function tillPlot(plot) {
  plot.tilled = true;
  plot.pop = 1;
}

/** Remove whatever is left of a dead plant. */
export function clearPlot(plot) {
  plot.cropId = null;
  plot.growth = 0;
  plot.ripe = false;
  plot.thirst = 0;
  plot.dead = null;
  plot.pest = false;
}

export function plantSeed(plot, cropId) {
  clearPlot(plot);
  plot.cropId = cropId;
  plot.pop = 1;
}

export function waterPlot(plot) {
  plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + WATER_ADD);
  plot.pop = 0.6;
}

export function compostPlot(plot) {
  plot.fertility = Math.min(100, plot.fertility + COMPOST_BOOST);
  plot.pop = 0.6;
}

/**
 * Cut the ripe crop. Returns how many items it gave. A regrowing crop keeps its roots and ripens
 * again after `regrow` days; any other crop leaves tilled, empty soil. Legumes feed the soil.
 */
export function harvestPlot(plot) {
  const crop = cropById(plot.cropId);
  plot.fertility = Math.max(0, Math.min(100, plot.fertility - crop.drain));
  if (crop.regrow > 0) {
    plot.growth = crop.days - crop.regrow;
    plot.ripe = false;
  } else {
    clearPlot(plot);
  }
  plot.pest = false;
  plot.pop = 1;
  return crop.yield;
}

/** 0..3: sprout, growing, budding, ripe. */
export function stageOf(plot) {
  if (plot.cropId === null) return -1;
  if (plot.ripe) return 3;
  const crop = cropById(plot.cropId);
  return Math.min(2, Math.floor((plot.growth / crop.days) * 3));
}

function fertilityFactor(fertility) {
  if (fertility >= 60) return 1.15;
  if (fertility >= 30) return 1;
  return 0.6;
}

/** Take the pests off a plant (a hoe's work). */
export function pickPests(plot) {
  plot.pest = false;
  plot.pop = 0.6;
}

/** Rain or snow falling at dawn tops the soil up. */
export function weatherOnPlot(plot, weather) {
  if (weather === WEATHER_RAIN) plot.moisture = Math.max(plot.moisture, RAIN_FILL);
  if (weather === WEATHER_SNOW) plot.moisture = Math.max(plot.moisture, SNOW_FILL);
}

/**
 * Run one night on a plot in `season`: the plant grows if the soil held enough water during the
 * day, then the night takes its evaporation. Returns a NIGHT_* word.
 */
export function nightOnPlot(plot, season) {
  let result = NIGHT_NONE;
  if (plot.cropId !== null && plot.dead === null) {
    const crop = cropById(plot.cropId);
    if (season === 3 && crop.fit[3] === 0) {
      plot.dead = DEAD_FROST;
      result = NIGHT_FROST;
    } else if (plot.moisture < FED_MIN) {
      plot.thirst += 1;
      result = NIGHT_THIRSTY;
      if (plot.thirst >= THIRST_LIMIT) {
        plot.dead = DEAD_WILT;
        plot.ripe = false;
        result = NIGHT_WILT;
      }
    } else {
      plot.thirst = 0;
      if (!plot.ripe) {
        plot.growth += crop.fit[season] * fertilityFactor(plot.fertility) * (plot.pest ? PEST_SLOWDOWN : 1);
        result = NIGHT_GREW;
        if (plot.growth >= crop.days) {
          plot.ripe = true;
          plot.growth = crop.days;
          result = NIGHT_RIPE;
        }
      }
    }
  }
  plot.moisture = Math.max(0, plot.moisture - EVAPORATION[season]);
  return result;
}
