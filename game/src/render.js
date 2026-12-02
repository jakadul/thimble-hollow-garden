// One call paints a whole frame: the garden, the panels around it and whichever overlay the game
// is showing. Both the live loop and the screenshot scenes draw through here.
import { HEIGHT, WIDTH } from './config.js';
import { drawGarden } from './view_garden.js';
import { drawBottomBar, drawRightPanels, drawSeedShelf, drawTopBar } from './view_panels.js';
import { drawAlmanac, drawNight, drawTitle, drawYear } from './view_overlays.js';
import { SCREEN_ALMANAC, SCREEN_TITLE } from './ui.js';
import { PHASE_NIGHT, PHASE_YEAR } from './state.js';

export function createRenderer(canvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  return {
    draw(game) {
      const { state, ui, fx, clock } = game;
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      drawGarden(ctx, state, ui, fx, clock);
      drawTopBar(ctx, state, clock);
      drawSeedShelf(ctx, state, ui.mouse);
      drawRightPanels(ctx, state, ui.mouse);
      drawBottomBar(ctx, state, ui, clock);
      if (ui.screen === SCREEN_TITLE) drawTitle(ctx, clock);
      else if (ui.screen === SCREEN_ALMANAC) drawAlmanac(ctx);
      else if (state.phase === PHASE_NIGHT) drawNight(ctx, state, ui.night, clock);
      else if (state.phase === PHASE_YEAR) drawYear(ctx, state, clock);
      if (ui.dawn > 0) {
        ctx.fillStyle = `rgba(10,10,40,${ui.dawn * 0.8})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
    },
  };
}
