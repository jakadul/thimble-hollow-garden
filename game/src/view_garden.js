// The garden view: ground, four raised beds with every plot's soil, plant and water, the well,
// the gardener with the tool in hand, effects, weather, dusk and the hover tooltip.
import { BEDS, ENERGY_MAX, PALETTE, PLOT_COUNT, SEASON_NAMES, TILE } from './config.js';
import { drawDeadPlant, drawCropIcon, drawPlant } from './art_plants.js';
import { drawBedFrame, drawDaylight, drawGround, drawMoisture, drawTile, drawWeather } from './art_world.js';
import { drawGardener, drawTool, drawWell } from './art_tools.js';
import { cropById, fitWord } from './crops.js';
import { circle, clamp01, easeOut, ellipse, panel, text } from './draw.js';
import { bedRect, plotRect, WELL, basketSlot, cropIndex } from './layout.js';
import { seasonOf } from './calendar.js';
import { stageOf } from './soil.js';

/** Paint the plant (or dead plant) standing in a plot, with its planting pop and a gentle sway. */
function drawPlotPlant(ctx, rect, plot, clock, index) {
  if (plot.cropId === null) return;
  const baseX = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 16;
  const pop = 1 + 0.25 * Math.sin(clamp01(1 - plot.pop) * Math.PI) * (plot.pop > 0 ? 1 : 0);
  if (plot.dead !== null) {
    drawDeadPlant(ctx, plot.dead, baseX, baseY, 1.1);
    return;
  }
  const stage = stageOf(plot);
  const sway = Math.sin(clock * 1.6 + index * 0.9) * 0.05;
  drawPlant(ctx, plot.cropId, stage, baseX, baseY, 0.95 * pop, sway);
  if (plot.pest) drawPestBadge(ctx, rect, clock, index);
  if (plot.ripe) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 5 + index);
    circle(ctx, rect.x + rect.w - 14, rect.y + 14, 9, `rgba(255,224,90,${0.65 + 0.3 * pulse})`);
    text(ctx, '!', rect.x + rect.w - 14, rect.y + 15, { size: 17, color: '#6a3a00', align: 'center' });
  }
}

/** A little aphid badge at a plot's top-left corner: the plant is infested and growing at half speed. */
function drawPestBadge(ctx, rect, clock, index) {
  const x = rect.x + 16;
  const y = rect.y + 16;
  const wiggle = Math.sin(clock * 9 + index) * 1.5;
  circle(ctx, x, y, 12, 'rgba(120,20,20,0.85)');
  ellipse(ctx, x - 3, y + 2 + wiggle * 0.3, 4.5, 3.4, '#2a1a2e');
  ellipse(ctx, x + 4, y - 2 - wiggle * 0.3, 4.5, 3.4, '#2a1a2e');
  circle(ctx, x - 7, y + 1, 1.6, '#2a1a2e');
  circle(ctx, x + 8, y - 3, 1.6, '#2a1a2e');
  ctx.strokeStyle = '#2a1a2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 4);
  ctx.lineTo(x - 9, y + 8 + wiggle);
  ctx.moveTo(x + 1, y + 4);
  ctx.lineTo(x - 1, y + 9 - wiggle);
  ctx.moveTo(x + 2, y - 1);
  ctx.lineTo(x + 8, y + 3 + wiggle);
  ctx.stroke();
}

function drawLockedBed(ctx, bed, coins) {
  const rect = bedRect(bed);
  ctx.fillStyle = 'rgba(70,70,60,0.62)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const afford = coins >= BEDS[bed].deed;
  panel(ctx, cx - 112, cy - 36, 224, 72, 'rgba(36,26,18,0.92)', afford ? PALETTE.coin : '#75705f');
  text(ctx, 'LOCKED BED', cx, cy - 14, { size: 20, align: 'center', color: '#f6edd2' });
  text(ctx, `Click to buy: $${BEDS[bed].deed}`, cx, cy + 14, { size: 20, align: 'center', color: afford ? PALETTE.coin : '#b9b3a0' });
}

function drawTooltip(ctx, state, index, mouse) {
  const plot = state.plots[index];
  const season = seasonOf(state.day);
  const lines = [];
  if (!state.openBeds[plot.bed]) lines.push([`Locked bed: deed $${BEDS[plot.bed].deed}`, '#f6edd2']);
  else if (!plot.tilled) lines.push(['Grass: use the hoe (key 1)', '#f6edd2']);
  else {
    if (plot.cropId === null) lines.push(['Tilled soil, ready to sow', '#f6edd2']);
    else if (plot.dead !== null) lines.push([plot.dead === 'frost' ? 'Frozen plant: clear with hoe' : 'Wilted plant: clear with hoe', PALETTE.danger]);
    else {
      const crop = cropById(plot.cropId);
      const days = plot.ripe ? 'RIPE: cut it with the sickle' : `Growth ${plot.growth.toFixed(1)} / ${crop.days} days`;
      lines.push([`${crop.name}: ${days}`, plot.ripe ? PALETTE.coin : '#f6edd2']);
      lines.push([`${SEASON_NAMES[season]} suits it: ${fitWord(crop, season)}`, '#cfe8a8']);
      if (plot.pest) lines.push(['Pests! Half growth: pick with the hoe', PALETTE.danger]);
    }
    lines.push([`Water ${Math.round(plot.moisture)}%   Soil ${Math.round(plot.fertility)}%`, '#9fd6f2']);
  }
  const width = 330;
  const height = 14 + lines.length * 26;
  const x = mouse.x + 20 + width > 940 ? mouse.x - 20 - width : mouse.x + 20;
  const y = Math.max(64, Math.min(mouse.y + 30, 630 - height));
  panel(ctx, x, y, width, height, 'rgba(30,22,14,0.94)', '#f6edd2', 8);
  lines.forEach(([line, color], row) => text(ctx, line, x + 12, y + 20 + row * 26, { size: 18, color }));
}

/** Everything in the middle of the screen. `ui.hover` is the plot under the pointer or -1. */
export function drawGarden(ctx, state, ui, fx, clock) {
  const season = seasonOf(state.day);
  drawGround(ctx, season, clock);
  const well = WELL;
  for (let bed = 0; bed < BEDS.length; bed += 1) drawBedFrame(ctx, bed, !state.openBeds[bed]);
  for (let index = 0; index < PLOT_COUNT; index += 1) {
    const plot = state.plots[index];
    const rect = plotRect(index);
    drawTile(ctx, rect, plot, ui.hover === index, clock);
    if (state.openBeds[plot.bed] && plot.tilled) drawMoisture(ctx, rect, plot.moisture);
  }
  for (let index = 0; index < PLOT_COUNT; index += 1) {
    const plot = state.plots[index];
    if (state.openBeds[plot.bed]) drawPlotPlant(ctx, plotRect(index), plot, clock, index);
  }
  for (let bed = 0; bed < BEDS.length; bed += 1) if (!state.openBeds[bed]) drawLockedBed(ctx, bed, state.coins);
  drawWell(ctx, well.x + 32, well.y + 40, ui.hover === -2);
  drawGardenerAndTool(ctx, state, ui);
  drawEffects(ctx, fx);
  const spent = 1 - state.energy / ENERGY_MAX;
  drawDaylight(ctx, spent);
  drawWeather(ctx, state.weather[state.day - 1], clock);
  if (ui.hover >= 0) drawTooltip(ctx, state, ui.hover, ui.mouse);
}

function drawGardenerAndTool(ctx, state, ui) {
  const g = ui.gardener;
  const bob = Math.abs(Math.sin(g.walk)) * 5;
  drawGardener(ctx, g.x, g.y, g.facing, bob);
  const handX = g.x + g.facing * 26;
  const handY = g.y - 38 - bob;
  const tilt = state.tool === 'can' ? clamp01(ui.pour / 0.35) : 0;
  ctx.save();
  ctx.translate(handX, handY - (ui.swing > 0 ? 8 * Math.sin((ui.swing / 0.25) * Math.PI) : 0));
  ctx.scale(g.facing, 1);
  drawTool(ctx, state.tool, 0, 0, 62, tilt);
  ctx.restore();
}

function drawEffects(ctx, fx) {
  for (const particle of fx.particles) {
    const alpha = clamp01(particle.life / particle.max);
    ctx.globalAlpha = alpha;
    if (particle.kind === 'drop') {
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x - 1.5, particle.y, 3, 9);
    } else {
      circle(ctx, particle.x, particle.y, particle.size * (0.5 + alpha / 2), particle.color);
    }
  }
  ctx.globalAlpha = 1;
  for (const item of fx.floaters) {
    ctx.globalAlpha = clamp01(item.life / 0.5);
    text(ctx, item.label, item.x, item.y, { size: 24, color: item.color, align: 'center', shadow: 'rgba(0,0,0,0.6)' });
  }
  ctx.globalAlpha = 1;
  for (const flyer of fx.flyers) {
    const t = easeOut(1 - flyer.life / flyer.max);
    const slot = basketSlot(cropIndex(flyer.cropId));
    const tx = slot.x + 22;
    const ty = slot.y + 15;
    const x = flyer.from.x + (tx - flyer.from.x) * t;
    const y = flyer.from.y + (ty - flyer.from.y) * t - Math.sin(t * Math.PI) * 60;
    drawCropIcon(ctx, flyer.cropId, x, y, 36 - 8 * t);
  }
}

export { TILE };
