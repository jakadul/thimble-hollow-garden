// The season's calendar: which season and day-of-season a day number is, and the year's weather
// (rolled once per year from the seed), so the forecast the player sees is the weather that comes.
import { DAYS_PER_SEASON, SEASON_NAMES, YEAR_DAYS } from './config.js';

export const WEATHER_SUN = 'sun';
export const WEATHER_RAIN = 'rain';
export const WEATHER_SNOW = 'snow';
const RAIN_CHANCE = [0.35, 0.15, 0.3, 0.3];

/** Season index 0..3 of day 1..28. */
export function seasonOf(day) {
  return Math.min(SEASON_NAMES.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Day 1..7 inside its season. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(day) {
  return SEASON_NAMES[seasonOf(day)];
}

/** The weather of every day of the year: sun, rain, or snow in winter; day 1 is always dry. */
export function rollWeather(random) {
  const weather = [];
  for (let day = 1; day <= YEAR_DAYS; day += 1) {
    const season = seasonOf(day);
    const wet = day > 1 && random() < RAIN_CHANCE[season];
    weather.push(wet ? (season === 3 ? WEATHER_SNOW : WEATHER_RAIN) : WEATHER_SUN);
  }
  return weather;
}

export function isWet(weather) {
  return weather === WEATHER_RAIN || weather === WEATHER_SNOW;
}
