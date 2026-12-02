// Boot and the one loop. Input is drained every frame, the game advances by real time, and the
// renderer paints. ?shot=<scene> stages a screenshot scene instead of running the loop, and
// ?seed=N fixes the year's weather.
import { createGame, handleClick, handleKey, setPointer, updateGame } from './controller.js';
import { createInput, drainInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);
const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const shot = params.get('shot');

function runShot(name) {
  const game = stageShot(name, seed);
  let painted = 0;
  function paint() {
    renderer.draw(game);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const game = createGame(seed);
  window.__game = game;
  const input = createInput(canvas);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const taken = drainInput(input);
    setPointer(game, input.mouse);
    for (const click of taken.clicks) handleClick(game, click.x, click.y);
    for (const key of taken.keys) handleKey(game, key);
    updateGame(game, dt);
    renderer.draw(game);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
