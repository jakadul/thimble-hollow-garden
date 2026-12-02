// Canvas drawing primitives shared by every view: text with one font stack, rounded panels, bars
// and small helpers. No game knowledge lives here.
export const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, Arial, sans-serif";

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Draw `str` at x,y. Options: size, color, weight, align, base, shadow (a colour drawn 2px under). */
export function text(ctx, str, x, y, options = {}) {
  const { size = 20, color = '#f6edd2', weight = 'bold', align = 'left', base = 'middle', shadow = null } = options;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, x + 2, y + 2);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function textWidth(ctx, str, size, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  return ctx.measureText(str).width;
}

/** A filled rounded panel with a darker edge. */
export function panel(ctx, x, y, w, h, fill, edge, radius = 12) {
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

/** A horizontal gauge, `frac` full (0..1). */
export function gauge(ctx, x, y, w, h, frac, color, back = 'rgba(0,0,0,0.45)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const filled = Math.max(0, Math.min(1, frac)) * w;
  if (filled > 1) {
    ctx.save();
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillRect(x, y, filled, h);
    ctx.restore();
  }
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

/** Smooth 0..1 ease used by pops and fades. */
export function easeOut(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}
