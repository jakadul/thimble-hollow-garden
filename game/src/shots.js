// The screenshot scenes behind ?shot=garden|almanac|night|year. Each one plays the real rules
// forward from a fresh year (through the same tool functions a click uses) and then freezes a
// moment, so every screenshot is a true frame of the game and the same seed gives the same frame.
import { ENERGY_MAX, PLOTS_PER_BED } from './config.js';
import { CROPS } from './crops.js';
import { autopilotStep, autopilotUntil } from './autopilot.js';
import { actOnPlot, createGame } from './controller.js';
import { dawn, sleep } from './day.js';
import { selectSeed, selectTool, useTool } from './actions.js';
import { sellAll } from './economy.js';
import { tillPlot } from './soil.js';
import { SCREEN_ALMANAC, SCREEN_PLAY, walkTo } from './ui.js';
import { plotRect } from './layout.js';

/** What the showcase gardener sows, as [day, crop, how many]: every crop at a different age by day 14. */
const SOWING = [
  [1, 'radish', 3], [1, 'lettuce', 3], [1, 'pea', 3], [1, 'strawberry', 4],
  [2, 'carrot', 3], [3, 'lettuce', 2], [5, 'kale', 2], [4, 'tomato', 4], [7, 'carrot', 2],
  [2, 'pumpkin', 3], [8, 'tomato', 2], [9, 'radish', 3], [10, 'strawberry', 2],
  [11, 'pea', 2], [12, 'radish', 2], [12, 'lettuce', 3], [13, 'kale', 2], [13, 'radish', 3], [13, 'lettuce', 2],
];

function sow(state, cropId, count) {
  selectSeed(state, cropId);
  let planted = 0;
  for (let index = 0; index < state.plots.length && planted < count; index += 1) {
    const plot = state.plots[index];
    if (state.openBeds[plot.bed] && plot.tilled && plot.cropId === null) {
      state.energy = ENERGY_MAX;
      if (useTool(state, index, 'seeds').ok) planted += 1;
    }
  }
}

/** Play days 1..lastDay with the showcase sowing plan; the gardener harvests and sells until two days before the end, so the last frame holds ripe crops and a full basket. */
function playShowcase(state, lastDay) {
  state.coins = 120;
  for (const crop of CROPS) state.seeds[crop.id] = 12;
  for (let bed = 0; bed < 3; bed += 1) {
    state.openBeds[bed] = true;
    for (let slot = 0; slot < PLOTS_PER_BED; slot += 1) tillPlot(state.plots[bed * PLOTS_PER_BED + slot]);
  }
  for (const plot of state.plots) plot.pop = 0;
  while (state.day < lastDay) {
    for (const [day, cropId, count] of SOWING) if (day === state.day) sow(state, cropId, count);
    state.energy = ENERGY_MAX;
    let guard = 0;
    const working = state.day < lastDay - 2;
    while (autopilotStep(state, { sow: false, harvest: working }) !== null && guard < 200) guard += 1;
    if (working) sellAll(state);
    sleep(state);
    dawn(state);
  }
  state.energy = ENERGY_MAX;
  let cut = 0;
  for (let index = state.plots.length - 1; index >= 0 && cut < 5; index -= 1) {
    if (state.plots[index].ripe && useTool(state, index, 'sickle').ok) cut += 1;
  }
}

/** A growing plot in the lower-left bed to pour on (its tooltip then lands on the quiet lower beds). */
function pickTarget(state) {
  const first = 2 * PLOTS_PER_BED + 4;
  for (let index = first; index < state.plots.length; index += 1) {
    const plot = state.plots[index];
    if (plot.cropId !== null && plot.dead === null && !plot.ripe) return index;
  }
  return first;
}

/** Stage the named scene and return the game to paint. */
export function stageShot(name, seed) {
  const game = createGame(seed, SCREEN_PLAY);
  const { state, ui } = game;
  if (name === 'year') {
    autopilotUntil(state, 29);
    game.clock = 3;
    return game;
  }
  playShowcase(state, 14);
  if (name === 'night') {
    state.energy = 4;
    sleep(state);
    ui.night = 1;
    game.clock = 2;
    return game;
  }
  if (name === 'almanac') {
    ui.screen = SCREEN_ALMANAC;
    return game;
  }
  state.energy = 25;
  state.can = 7;
  selectTool(state, 'can');
  const target = pickTarget(state);
  const rect = plotRect(target);
  ui.mouse = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  ui.hover = target;
  walkTo(ui, target);
  ui.gardener.x = ui.gardener.tx;
  ui.gardener.y = ui.gardener.ty;
  actOnPlot(game, target);
  game.clock = 1.2;
  for (let step = 0; step < 6; step += 1) game.fx.clock += 0.05;
  for (const particle of game.fx.particles) {
    particle.y += 14;
    particle.life = Math.max(particle.life, 0.35);
  }
  return game;
}
