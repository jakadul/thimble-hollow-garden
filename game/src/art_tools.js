// The gardener, the five tools and the well, drawn from canvas paths. Tools are drawn pointing
// up-right with their grip at the origin so the same icon works in the toolbar and in the hand.
import { circle, ellipse, roundRect } from './draw.js';
import { PALETTE } from './config.js';

function line(ctx, x0, y0, x1, y1, color, width) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** The watering can: body, spout and rose, handle. `tilt` (0..1) pours the spout downward. */
export function drawCan(ctx, x, y, size, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.rotate(-tilt * 0.55);
  ctx.beginPath();
  ctx.moveTo(-26, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(14, 22);
  ctx.lineTo(-22, 22);
  ctx.closePath();
  ctx.fillStyle = '#4f9fb5';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2c6a80';
  ctx.stroke();
  ellipse(ctx, -4, -14, 22, 5, '#79c4d8');
  line(ctx, 16, 4, 40, -18, '#2c6a80', 7);
  line(ctx, 16, 4, 40, -18, '#4f9fb5', 4);
  ctx.save();
  ctx.translate(40, -18);
  ctx.rotate(0.9);
  roundRect(ctx, -4, -9, 8, 18, 3);
  ctx.fillStyle = '#d6b25a';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(-26, 4, 14, Math.PI * 0.55, Math.PI * 1.5);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c6a80';
  ctx.stroke();
  circle(ctx, -7, 3, 3, '#e8f7fb');
  ctx.restore();
}

function drawHoe(ctx, size) {
  ctx.save();
  ctx.scale(size / 64, size / 64);
  line(ctx, -22, 26, 20, -22, '#8a5a2c', 6);
  ctx.beginPath();
  ctx.moveTo(14, -28);
  ctx.lineTo(34, -10);
  ctx.lineTo(24, -4);
  ctx.lineTo(8, -20);
  ctx.closePath();
  ctx.fillStyle = '#b9c2c8';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#6f7a82';
  ctx.stroke();
  ctx.restore();
}

function drawSeedPacket(ctx, size) {
  ctx.save();
  ctx.scale(size / 64, size / 64);
  roundRect(ctx, -18, -26, 36, 52, 5);
  ctx.fillStyle = '#f2e3b3';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#8a6a3a';
  ctx.stroke();
  ctx.fillStyle = '#e5452b';
  ctx.fillRect(-18, -26, 36, 12);
  circle(ctx, 0, 2, 9, '#5aa63c');
  ellipse(ctx, -4, 0, 4, 6, '#86c24f', -0.6);
  ellipse(ctx, 4, -2, 4, 6, '#86c24f', 0.6);
  circle(ctx, -6, 18, 2, '#6a4629');
  circle(ctx, 0, 20, 2, '#6a4629');
  circle(ctx, 6, 18, 2, '#6a4629');
  ctx.restore();
}

function drawSickle(ctx, size) {
  ctx.save();
  ctx.scale(size / 64, size / 64);
  line(ctx, -14, 26, -2, 6, '#8a5a2c', 7);
  ctx.beginPath();
  ctx.arc(8, -6, 22, Math.PI * 0.55, Math.PI * 1.6);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#c8d0d4';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#6f7a82';
  ctx.stroke();
  ctx.restore();
}

function drawCompost(ctx, size) {
  ctx.save();
  ctx.scale(size / 64, size / 64);
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.quadraticCurveTo(0, -30, 22, -14);
  ctx.lineTo(26, 24);
  ctx.quadraticCurveTo(0, 32, -26, 24);
  ctx.closePath();
  ctx.fillStyle = '#8a6a3a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5a4020';
  ctx.stroke();
  ctx.fillStyle = '#3f8a3a';
  ctx.beginPath();
  ctx.arc(0, 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, -3, 2, 3.5, 6, '#86c24f', -0.7);
  ellipse(ctx, 4, 3, 3.5, 6, '#86c24f', 0.7);
  ctx.restore();
}

/** Draw a tool icon centred on (x, y), `size` px tall. */
export function drawTool(ctx, tool, x, y, size, tilt = 0) {
  if (tool === 'can') {
    drawCan(ctx, x, y, size, tilt);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (tool === 'hoe') drawHoe(ctx, size);
  else if (tool === 'seeds') drawSeedPacket(ctx, size);
  else if (tool === 'sickle') drawSickle(ctx, size);
  else drawCompost(ctx, size);
  ctx.restore();
}

/**
 * The gardener: straw hat, round face, green overalls. Feet at (x, y); `facing` is -1 or 1, `bob`
 * lifts the body while walking; the held tool is drawn by the caller after this.
 */
export function drawGardener(ctx, x, y, facing, bob) {
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  ellipse(ctx, 0, bob, 17, 5, 'rgba(0,0,0,0.25)');
  roundRect(ctx, -11, -26, 9, 24, 4);
  ctx.fillStyle = '#4a6fa5';
  ctx.fill();
  roundRect(ctx, 2, -26, 9, 24, 4);
  ctx.fill();
  roundRect(ctx, -14, -50, 28, 30, 9);
  ctx.fillStyle = '#4f9a3a';
  ctx.fill();
  ctx.fillStyle = '#f2e3b3';
  ctx.fillRect(-14, -44, 28, 7);
  circle(ctx, 0, -60, 12, '#f0c9a0');
  circle(ctx, 4, -61, 1.8, PALETTE.ink);
  ellipse(ctx, 0, -68, 22, 5, '#e2bd62');
  ctx.beginPath();
  ctx.arc(0, -69, 11, Math.PI, 0);
  ctx.fillStyle = '#e8c872';
  ctx.fill();
  ctx.fillStyle = '#c9402f';
  ctx.fillRect(-11, -71, 22, 3);
  ctx.restore();
}

/** The stone well in the middle of the beds, where the can is filled. */
export function drawWell(ctx, x, y, glow) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 16, 29, 11, 'rgba(0,0,0,0.25)');
  roundRect(ctx, -24, -2, 48, 24, 8);
  ctx.fillStyle = '#9a9a92';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#66665e';
  ctx.stroke();
  ellipse(ctx, 0, -2, 24, 9, '#6a6a62');
  ellipse(ctx, 0, -2, 19, 6.5, glow ? '#7fd0f2' : '#4aa3d8');
  line(ctx, -22, -2, -22, -30, '#8a5a2c', 5);
  line(ctx, 22, -2, 22, -30, '#8a5a2c', 5);
  ctx.beginPath();
  ctx.moveTo(-30, -28);
  ctx.lineTo(0, -44);
  ctx.lineTo(30, -28);
  ctx.closePath();
  ctx.fillStyle = '#c9402f';
  ctx.fill();
  ctx.restore();
}
