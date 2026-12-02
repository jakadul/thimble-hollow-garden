// The game's brain between input and state: turns a click or key into a tool use, a purchase, a
// sale, a sleep or a screen change, and fires the matching sound, particles and words. Rules stay
// in actions.js, economy.js and day.js; this file only routes and reacts.
import { BEDS, CAN_MAX, COMPOST_COST, PLOT_COUNT, TOOLS } from './config.js';
import { CROPS, cropById } from './crops.js';
import { RESULT_COMPOST, RESULT_DEED, RESULT_HARVEST, RESULT_NONE, RESULT_PEST, RESULT_PLANT, RESULT_REFILL, RESULT_TILL, RESULT_CLEAR, RESULT_WATER, refillCan, selectSeed, selectTool, useTool } from './actions.js';
import { buyCompost, buySeed, basketValue, sellAll } from './economy.js';
import { dawn, sleep } from './day.js';
import { PHASE_NIGHT, PHASE_PLAY, PHASE_YEAR, createState } from './state.js';
import { createEffects, floater, flyCrop, spawnDust, spawnSparkles, spawnWater, updateEffects } from './effects.js';
import { SCREEN_ALMANAC, SCREEN_PLAY, SCREEN_TITLE, createUi, say, updateUi, walkTo } from './ui.js';
import { ALMANAC_BUTTON, COMPOST_BUY, COMPOST_ROW, SELL_BUTTON, SLEEP_BUTTON, WELL, basketSlot, buyButton, cropIndex, inside, plotAt, plotRect, seedRow, toolSlot } from './layout.js';
import { sounds, toggleMute, wakeAudio } from './audio.js';

const GRID_COLS = 8;
const GRID_ROWS = 6;

/** The plot index at a column 0..7 and row 0..5 of the whole garden (two beds across, two down). */
function plotAtGrid(col, row) {
  const bed = (row >= 3 ? 2 : 0) + (col >= 4 ? 1 : 0);
  return bed * 12 + (row % 3) * 4 + (col % 4);
}

function gridOf(index) {
  const bed = Math.floor(index / 12);
  const slot = index % 12;
  return { col: (bed % 2) * 4 + (slot % 4), row: Math.floor(bed / 2) * 3 + Math.floor(slot / 4) };
}

export function createGame(seed, screen = SCREEN_TITLE) {
  const game = { seed, state: createState(seed), ui: createUi(), fx: createEffects(), clock: 0 };
  game.ui.screen = screen;
  return game;
}

export function restart(game) {
  game.state = createState(Math.floor(Math.random() * 1e9));
  game.ui.screen = SCREEN_PLAY;
  game.ui.night = 0;
  game.fx = createEffects();
}

function tileCentre(index) {
  const rect = plotRect(index);
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

/** Use the held tool on a plot and answer with sound, particles and a word. */
export function actOnPlot(game, index) {
  const { state, ui, fx } = game;
  const at = tileCentre(index);
  const result = useTool(state, index);
  if (!result.ok) {
    sounds.deny();
    say(ui, result.msg);
    floater(fx, result.msg, at.x, at.y - 10, '#ffb1a0');
    ui.shake = 0.15;
    return result;
  }
  walkTo(ui, index);
  ui.swing = 0.25;
  say(ui, result.msg);
  if (result.kind === RESULT_WATER) {
    ui.pour = 0.4;
    spawnWater(fx, at.x, at.y);
    sounds.water();
  } else if (result.kind === RESULT_PEST) {
    spawnSparkles(fx, at.x - 20, at.y - 20, '#c9a0e0');
    sounds.till();
    floater(fx, 'Pests gone', at.x, at.y - 24, '#e0c8f0');
  } else if (result.kind === RESULT_TILL || result.kind === RESULT_CLEAR) {
    spawnDust(fx, at.x, at.y);
    sounds.till();
  } else if (result.kind === RESULT_PLANT) {
    spawnDust(fx, at.x, at.y + 10, '#5a3a1c');
    sounds.plant();
    floater(fx, result.msg, at.x, at.y - 24, '#cfe8a8');
  } else if (result.kind === RESULT_HARVEST) {
    sounds.harvest();
    spawnSparkles(fx, at.x, at.y);
    for (let count = 0; count < result.count; count += 1) flyCrop(fx, result.cropId, at, at);
    floater(fx, result.msg, at.x, at.y - 24, '#ffe28a');
  } else if (result.kind === RESULT_COMPOST) {
    spawnDust(fx, at.x, at.y, '#6a8a3a');
    sounds.plant();
  } else if (result.kind === RESULT_DEED) {
    sounds.sell();
    spawnSparkles(fx, at.x, at.y);
  }
  return result;
}

export function doSell(game) {
  const { state, fx, ui } = game;
  const value = basketValue(state.basket, state.day);
  if (value <= 0) {
    sounds.deny();
    say(ui, 'Nothing to sell yet');
    return;
  }
  sellAll(state);
  sounds.sell();
  spawnSparkles(fx, SELL_BUTTON.x + 150, SELL_BUTTON.y);
  floater(fx, `+$${value}`, SELL_BUTTON.x + 150, SELL_BUTTON.y - 10, '#ffe28a');
  say(ui, `Sold the basket for $${value}`);
}

export function doSleep(game) {
  sleep(game.state);
  game.ui.night = 0;
  sounds.night();
}

function doWake(game) {
  dawn(game.state);
  game.ui.dawn = 1;
  if (game.state.phase === PHASE_YEAR) sounds.fanfare();
  else sounds.dawn();
}

function doRefill(game) {
  const result = refillCan(game.state);
  say(game.ui, result.msg);
  if (result.ok) {
    sounds.refill();
    spawnWater(game.fx, WELL.x + 32, WELL.y + 50);
    floater(game.fx, 'Can full', WELL.x + 32, WELL.y - 6, '#9fd6f2');
  } else sounds.deny();
}

function cycleSeed(game, step) {
  const index = cropIndex(game.state.seedId);
  selectSeed(game.state, CROPS[(index + step + CROPS.length) % CROPS.length].id);
}

function buyOnShelf(game, cropId) {
  if (buySeed(game.state, cropId, 1)) {
    sounds.buy();
    say(game.ui, `Bought ${cropById(cropId).name} seeds`);
  } else {
    sounds.deny();
    say(game.ui, 'Not enough coins');
  }
}

function clickPlay(game, x, y) {
  const { state, ui } = game;
  if (inside(SELL_BUTTON, x, y)) return doSell(game);
  if (inside(SLEEP_BUTTON, x, y)) return doSleep(game);
  if (inside(ALMANAC_BUTTON, x, y)) {
    ui.screen = SCREEN_ALMANAC;
    return undefined;
  }
  for (let index = 0; index < TOOLS.length; index += 1) {
    if (inside(toolSlot(index), x, y)) return selectTool(state, TOOLS[index]);
  }
  for (let index = 0; index < CROPS.length; index += 1) {
    if (inside(buyButton(index), x, y)) return buyOnShelf(game, CROPS[index].id);
    if (inside(seedRow(index), x, y)) return selectSeed(state, CROPS[index].id);
  }
  if (inside(COMPOST_BUY, x, y)) {
    if (buyCompost(state)) {
      sounds.buy();
      say(ui, `Bought compost for $${COMPOST_COST}`);
    } else sounds.deny();
    return undefined;
  }
  if (inside(COMPOST_ROW, x, y)) return selectTool(state, 'compost');
  if (inside(WELL, x, y)) return doRefill(game);
  const index = plotAt(x, y);
  if (index >= 0) actOnPlot(game, index);
  return undefined;
}

export function handleClick(game, x, y) {
  wakeAudio();
  const { state, ui } = game;
  if (ui.screen === SCREEN_TITLE) ui.screen = SCREEN_PLAY;
  else if (ui.screen === SCREEN_ALMANAC) ui.screen = SCREEN_PLAY;
  else if (state.phase === PHASE_NIGHT) doWake(game);
  else if (state.phase === PHASE_YEAR) restart(game);
  else clickPlay(game, x, y);
}

function moveCursor(game, dx, dy) {
  const { ui } = game;
  const from = gridOf(ui.hover >= 0 ? ui.hover : 0);
  const col = Math.max(0, Math.min(GRID_COLS - 1, from.col + dx));
  const row = Math.max(0, Math.min(GRID_ROWS - 1, from.row + dy));
  ui.hover = plotAtGrid(col, row);
  ui.mouse = { x: plotRect(ui.hover).x + 60, y: plotRect(ui.hover).y + 30 };
}

export function handleKey(game, key) {
  wakeAudio();
  const { state, ui } = game;
  if (ui.screen === SCREEN_TITLE) {
    if (key === ' ' || key === 'Enter') ui.screen = SCREEN_PLAY;
    return;
  }
  if (ui.screen === SCREEN_ALMANAC) {
    if (key === 'b' || key === 'Escape' || key === ' ') ui.screen = SCREEN_PLAY;
    return;
  }
  if (state.phase === PHASE_NIGHT) {
    if (key === ' ' || key === 'Enter') doWake(game);
    return;
  }
  if (state.phase === PHASE_YEAR) {
    if (key === 'r' || key === ' ') restart(game);
    return;
  }
  if (key >= '1' && key <= '5') selectTool(state, TOOLS[Number(key) - 1]);
  else if (key === 'q') cycleSeed(game, -1);
  else if (key === 'e') cycleSeed(game, 1);
  else if (key === 's') doSell(game);
  else if (key === 'n') doSleep(game);
  else if (key === 'b') ui.screen = SCREEN_ALMANAC;
  else if (key === 'f') doRefill(game);
  else if (key === 'm') say(ui, toggleMute() ? 'Sound off' : 'Sound on');
  else if (key === 'ArrowLeft' || key === 'a') moveCursor(game, -1, 0);
  else if (key === 'ArrowRight' || key === 'd') moveCursor(game, 1, 0);
  else if (key === 'ArrowUp' || key === 'w') moveCursor(game, 0, -1);
  else if (key === 'ArrowDown') moveCursor(game, 0, 1);
  else if ((key === ' ' || key === 'Enter') && ui.hover >= 0) actOnPlot(game, ui.hover);
  else if (key === ' ' && ui.hover === -2) doRefill(game);
}

/** Track the pointer: which plot (or the well) it is over. */
export function setPointer(game, mouse) {
  const { ui } = game;
  if (mouse.x < 0) return;
  ui.mouse = mouse;
  if (ui.screen !== SCREEN_PLAY || game.state.phase !== PHASE_PLAY) {
    ui.hover = -1;
    return;
  }
  const index = plotAt(mouse.x, mouse.y);
  ui.hover = index >= 0 ? index : inside(WELL, mouse.x, mouse.y) ? -2 : -1;
}

export function updateGame(game, dt) {
  game.clock += dt;
  updateUi(game.ui, dt);
  updateEffects(game.fx, dt);
  if (game.state.phase === PHASE_NIGHT) game.ui.night = Math.min(1, game.ui.night + dt * 1.4);
  game.ui.dawn = Math.max(0, game.ui.dawn - dt * 1.6);
}

export { BEDS, CAN_MAX, PLOT_COUNT, RESULT_NONE, RESULT_REFILL, SCREEN_PLAY };
