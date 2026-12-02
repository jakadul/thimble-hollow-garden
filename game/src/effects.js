// The short-lived things that make actions answer at once: water drops, soil dust, sparkles,
// floating words, and harvested crops flying to the basket. Plain data with an update step; the
// garden view draws them.
import { PALETTE } from './config.js';

export function createEffects() {
  return { particles: [], floaters: [], flyers: [], clock: 0, rain: [] };
}

function push(fx, particle) {
  if (fx.particles.length < 400) fx.particles.push(particle);
}

/** A splash of drops falling from a can's spout onto a tile. */
export function spawnWater(fx, x, y) {
  for (let index = 0; index < 16; index += 1) {
    const spread = (index / 16 - 0.5) * 36;
    push(fx, { kind: 'drop', x: x + spread * 0.5, y: y - 40 - (index % 4) * 6, vx: spread * 0.4, vy: 120 + (index % 5) * 30, life: 0.5 + (index % 3) * 0.08, max: 0.6, color: index % 3 ? PALETTE.water : '#bfe6f7', size: 3 });
  }
}

/** Soil crumbs thrown up by the hoe or a seed going in. */
export function spawnDust(fx, x, y, color = '#8a5a30') {
  for (let index = 0; index < 10; index += 1) {
    const angle = (index / 10) * Math.PI * 2;
    push(fx, { kind: 'dust', x, y, vx: Math.cos(angle) * 55, vy: Math.sin(angle) * 35 - 40, life: 0.45, max: 0.45, color, size: 3.5 });
  }
}

export function spawnSparkles(fx, x, y, color = PALETTE.coin) {
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    push(fx, { kind: 'spark', x, y, vx: Math.cos(angle) * 90, vy: Math.sin(angle) * 90 - 30, life: 0.6, max: 0.6, color, size: 4 });
  }
}

export function floater(fx, label, x, y, color = '#fff6d6') {
  fx.floaters.push({ label, x, y, life: 1.1, max: 1.1, color });
}

/** A harvested crop icon that flies from the plot to a slot in the basket. */
export function flyCrop(fx, cropId, from, to) {
  fx.flyers.push({ cropId, from, to, life: 0.7, max: 0.7 });
}

export function updateEffects(fx, dt) {
  fx.clock += dt;
  for (const particle of fx.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    if (particle.kind !== 'drop') particle.vy += 160 * dt;
  }
  fx.particles = fx.particles.filter((particle) => particle.life > 0);
  for (const item of fx.floaters) {
    item.life -= dt;
    item.y -= 34 * dt;
  }
  fx.floaters = fx.floaters.filter((item) => item.life > 0);
  for (const flyer of fx.flyers) flyer.life -= dt;
  fx.flyers = fx.flyers.filter((flyer) => flyer.life > 0);
}
