// Plays the full year with the autopilot on a few seeds and prints coins and goals per season, to
// keep the year winnable but not trivial. Run: node tools/balance.mjs
import { createState } from '../game/src/state.js';
import { autopilotUntil } from '../game/src/autopilot.js';
import { SEASON_GOALS } from '../game/src/config.js';

for (const seed of [1, 2, 3, 4, 5, 6]) {
  const state = createState(seed);
  const trail = [];
  for (let day = 8; day <= 29; day += 7) {
    autopilotUntil(state, Math.min(day, 28));
    trail.push(state.earned.map((value) => Math.round(value)).join('/'));
  }
  autopilotUntil(state, 29);
  console.log(`seed ${seed} phase ${state.phase} coins ${Math.round(state.coins)} earned ${state.earned.map(Math.round).join(' / ')} goals ${SEASON_GOALS.join(' / ')} wilted ${state.stats.wilted} frozen ${state.stats.frozen} harvested ${state.stats.harvested} beds ${state.openBeds.map(Number).join('')}`);
}
