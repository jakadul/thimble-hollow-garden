// Raw pointer and keyboard events, turned into queues the loop drains each frame. Pointer
// positions are mapped from the scaled canvas back to the 1280x720 drawing space.
import { HEIGHT, WIDTH } from './config.js';

export function createInput(canvas) {
  const input = { mouse: { x: -1, y: -1 }, clicks: [], keys: [] };
  function toCanvas(event) {
    const box = canvas.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * WIDTH, y: ((event.clientY - box.top) / box.height) * HEIGHT };
  }
  canvas.addEventListener('mousemove', (event) => {
    input.mouse = toCanvas(event);
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toCanvas(event);
    input.mouse = point;
    input.clicks.push({ x: point.x, y: point.y, button: event.button });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    input.keys.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  });
  return input;
}

/** Hand over and empty the queued clicks and keys. */
export function drainInput(input) {
  const taken = { clicks: input.clicks, keys: input.keys };
  input.clicks = [];
  input.keys = [];
  return taken;
}
