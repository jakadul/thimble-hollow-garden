// View-only state: where the pointer is, the gardener's walk, the toast line and open overlays.
// None of it is game rules, so a saved or staged game never needs it.
import { standPoint } from './layout.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ALMANAC = 'almanac';

export function createUi() {
  return {
    screen: SCREEN_PLAY,
    hover: -1,
    mouse: { x: 640, y: 360 },
    gardener: { x: 580, y: 470, tx: 580, ty: 470, facing: 1, walk: 0 },
    pour: 0,
    swing: 0,
    message: '',
    messageAge: 99,
    night: 0,
    dawn: 0,
    shake: 0,
  };
}

/** Send the gardener to work on a plot. */
export function walkTo(ui, plotIndex) {
  const spot = standPoint(plotIndex);
  ui.gardener.tx = spot.x;
  ui.gardener.ty = spot.y;
  ui.gardener.facing = spot.x > ui.gardener.x ? 1 : -1;
}

export function say(ui, message) {
  ui.message = message;
  ui.messageAge = 0;
}

export function updateUi(ui, dt) {
  const g = ui.gardener;
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const distance = Math.hypot(dx, dy);
  const step = Math.min(distance, 520 * dt);
  if (distance > 0.5) {
    g.x += (dx / distance) * step;
    g.y += (dy / distance) * step;
    g.walk += dt * 14;
  } else {
    g.walk = 0;
  }
  ui.pour = Math.max(0, ui.pour - dt);
  ui.swing = Math.max(0, ui.swing - dt);
  ui.messageAge += dt;
  ui.shake = Math.max(0, ui.shake - dt);
}
