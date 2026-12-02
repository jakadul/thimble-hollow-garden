// Small interface icons: weather, coin, water drop, sun and moon. Each is drawn centred on
// (x, y) and about `size` px across.
import { PALETTE } from './config.js';
import { circle, ellipse } from './draw.js';
import { WEATHER_RAIN, WEATHER_SNOW } from './calendar.js';

export function drawSun(ctx, x, y, size, glow = 0) {
  const r = size * 0.28;
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0) circle(ctx, 0, 0, size * 0.6, `rgba(255,220,100,${0.22 * glow})`);
  ctx.strokeStyle = '#f2b630';
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * r * 1.4, Math.sin(angle) * r * 1.4);
    ctx.lineTo(Math.cos(angle) * r * 1.9, Math.sin(angle) * r * 1.9);
    ctx.stroke();
  }
  circle(ctx, 0, 0, r, '#ffd84a');
  ctx.restore();
}

export function drawMoon(ctx, x, y, size) {
  circle(ctx, x, y, size * 0.4, '#f4efd0');
  circle(ctx, x + size * 0.17, y - size * 0.1, size * 0.34, '#2a2150');
}

function drawCloud(ctx, x, y, size, color) {
  ellipse(ctx, x - size * 0.18, y, size * 0.26, size * 0.2, color);
  ellipse(ctx, x + size * 0.14, y - size * 0.06, size * 0.3, size * 0.24, color);
  ellipse(ctx, x, y + size * 0.08, size * 0.42, size * 0.16, color);
}

/** Weather glyph for 'sun', 'rain' or 'snow'. */
export function drawWeatherIcon(ctx, kind, x, y, size) {
  if (kind === WEATHER_RAIN) {
    drawCloud(ctx, x, y - size * 0.12, size, '#9fb3c4');
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = Math.max(2, size * 0.08);
    ctx.lineCap = 'round';
    for (let index = -1; index <= 1; index += 1) {
      ctx.beginPath();
      ctx.moveTo(x + index * size * 0.2, y + size * 0.16);
      ctx.lineTo(x + index * size * 0.2 - size * 0.06, y + size * 0.38);
      ctx.stroke();
    }
  } else if (kind === WEATHER_SNOW) {
    drawCloud(ctx, x, y - size * 0.12, size, '#c8d4de');
    for (let index = -1; index <= 1; index += 1) circle(ctx, x + index * size * 0.2, y + size * 0.3, size * 0.06, '#ffffff');
  } else {
    drawSun(ctx, x, y, size);
  }
}

export function drawCoin(ctx, x, y, size) {
  circle(ctx, x, y, size / 2, '#b8860b');
  circle(ctx, x, y, size / 2 - 2, PALETTE.coin);
  ctx.fillStyle = '#b8860b';
  ctx.fillRect(x - size * 0.06, y - size * 0.22, size * 0.12, size * 0.44);
}

export function drawDrop(ctx, x, y, size, color = PALETTE.water) {
  ctx.beginPath();
  ctx.moveTo(x, y - size / 2);
  ctx.quadraticCurveTo(x + size * 0.55, y + size * 0.1, x, y + size / 2);
  ctx.quadraticCurveTo(x - size * 0.55, y + size * 0.1, x, y - size / 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawStar(ctx, x, y, size, fill) {
  ctx.beginPath();
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? size / 2 : size / 4.2;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
