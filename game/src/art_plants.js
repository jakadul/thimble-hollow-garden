// Every crop drawn at every stage of growth, plus the small harvested-item icons. A plant is drawn
// with its roots at (x, y) and a unit height of about 60px at stage 3; `sway` is a gentle sine from
// the clock so the beds look alive. Stage 0 is a sprout, 1 growing, 2 budding, 3 ripe.
import { circle, ellipse } from './draw.js';
import { cropById } from './crops.js';

const GROWTH = [0.32, 0.55, 0.8, 1];

/** One leaf: an ellipse that starts at the origin and points along `angle` (0 is straight up). */
function leaf(ctx, angle, length, width, color, sway = 0) {
  ctx.save();
  ctx.rotate(angle + sway);
  ellipse(ctx, 0, -length / 2, width / 2, length / 2, color);
  ctx.restore();
}

function stem(ctx, x0, y0, x1, y1, color, width) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawSprout(ctx, crop, sway) {
  leaf(ctx, -0.7, 11, 7, crop.leaf, sway);
  leaf(ctx, 0.7, 11, 7, crop.leaf, sway);
  stem(ctx, 0, 0, 0, -7, '#7fb24a', 2.5);
}

function drawRoot(ctx, crop, stage, g, sway) {
  const leaves = 3 + stage * 2;
  for (let index = 0; index < leaves; index += 1) {
    const angle = ((index - (leaves - 1) / 2) / leaves) * 1.9;
    leaf(ctx, angle, 26 * g + 6, 8 + stage * 1.5, index % 2 ? crop.leaf : '#6bbd47', sway * (1 + index * 0.1));
  }
  if (stage >= 2) {
    const carrot = crop.id === 'carrot';
    const size = stage === 3 ? 1 : 0.65;
    if (carrot) {
      ctx.beginPath();
      ctx.moveTo(-7 * size, 1);
      ctx.lineTo(7 * size, 1);
      ctx.lineTo(0, 15 * size + 3);
      ctx.closePath();
      ctx.fillStyle = stage === 3 ? crop.color : '#cfc04a';
      ctx.fill();
    } else {
      circle(ctx, 0, 1, 8 * size, stage === 3 ? crop.color : '#e9a6b4');
      circle(ctx, -2.5, -1.5, 2.3 * size, 'rgba(255,255,255,0.45)');
    }
  }
}

function drawRosette(ctx, crop, stage, g, sway) {
  const count = 5 + stage * 2;
  const kale = crop.id === 'kale';
  for (let index = 0; index < count; index += 1) {
    const angle = ((index / (count - 1)) - 0.5) * 2.5;
    const length = (kale ? 30 : 26) * g + 6 - Math.abs(angle) * 4;
    const width = (kale ? 11 : 13) * (0.55 + g * 0.5);
    leaf(ctx, angle, length, width, index % 2 ? crop.leaf : crop.color, sway * 0.7);
  }
  if (stage >= 2) {
    ellipse(ctx, 0, -9 * g, 7 * g + 3, 9 * g + 2, kale ? '#2c6a4f' : '#b8e87a');
    if (kale && stage === 3) {
      for (let index = -2; index <= 2; index += 1) circle(ctx, index * 6, -16 + Math.abs(index) * 2, 3.2, '#4f9b78');
    }
  }
}

function drawPea(ctx, crop, stage, g, sway) {
  const height = 52 * g + 6;
  stem(ctx, -11, 2, -11, -height, '#8a5a2c', 3);
  stem(ctx, 11, 2, 11, -height, '#8a5a2c', 3);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let step = 1; step <= 5; step += 1) ctx.lineTo(Math.sin(step * 1.8 + sway * 3) * 9, -(height * step) / 5);
  ctx.lineWidth = 3;
  ctx.strokeStyle = crop.leaf;
  ctx.stroke();
  for (let step = 1; step <= 2 + stage; step += 1) {
    const y = -(height * step) / (3 + stage) - 4;
    ctx.save();
    ctx.translate(step % 2 ? 7 : -7, y);
    leaf(ctx, step % 2 ? 1.1 : -1.1, 13 * g + 4, 9, crop.leaf, sway);
    ctx.restore();
  }
  if (stage >= 2) {
    for (let pod = 0; pod < stage; pod += 1) {
      ctx.save();
      ctx.translate(pod % 2 ? 9 : -9, -height * 0.4 - pod * 9);
      ctx.rotate(pod % 2 ? -0.5 : 0.5);
      ellipse(ctx, 0, 0, 3.5, stage === 3 ? 10 : 6, stage === 3 ? '#9be05a' : '#7fba54');
      ctx.restore();
    }
  }
}

function drawStrawberry(ctx, crop, stage, g, sway) {
  const count = 3 + stage * 2;
  for (let index = 0; index < count; index += 1) {
    const angle = ((index / (count - 1)) - 0.5) * 2.7;
    ctx.save();
    ctx.translate(Math.sin(angle) * 6, 0);
    leaf(ctx, angle, 20 * g + 7, 12, index % 2 ? crop.leaf : '#58b04a', sway * 0.6);
    ctx.restore();
  }
  if (stage === 1) circle(ctx, 8, -18 * g, 3, '#fff7d0');
  if (stage >= 2) {
    const berries = stage === 3 ? 5 : 3;
    for (let index = 0; index < berries; index += 1) {
      const bx = (index - (berries - 1) / 2) * 11;
      const by = -5 + (index % 2) * 7;
      ellipse(ctx, bx, by, 5.2, 6.3, stage === 3 ? crop.color : '#f2d9d0');
      if (stage === 3) {
        circle(ctx, bx - 1.5, by - 1, 0.9, '#ffe9a8');
        circle(ctx, bx + 1.8, by + 1.5, 0.9, '#ffe9a8');
        circle(ctx, bx, by - 5.5, 2.6, '#3f9a3a');
      }
    }
  }
}

function drawTomato(ctx, crop, stage, g, sway) {
  const height = 56 * g + 6;
  stem(ctx, 0, 3, 0, -height - 4, '#8a5a2c', 3.5);
  stem(ctx, 0, 0, Math.sin(sway * 3) * 3, -height, crop.leaf, 3);
  for (let index = 0; index < 2 + stage * 2; index += 1) {
    const side = index % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(0, -6 - (index * height) / (3 + stage * 2));
    leaf(ctx, side * 1.15, 18 * g + 6, 11, index % 3 ? crop.leaf : '#58a842', sway);
    ctx.restore();
  }
  if (stage >= 2) {
    const fruits = stage === 3 ? 4 : 2;
    for (let index = 0; index < fruits; index += 1) {
      const fx = index % 2 ? 11 : -11;
      const fy = -height * 0.35 - index * 11;
      circle(ctx, fx, fy, stage === 3 ? 7 : 4.5, stage === 3 ? crop.color : '#9bcf5a');
      if (stage === 3) circle(ctx, fx - 2, fy - 2.5, 1.8, 'rgba(255,255,255,0.5)');
      circle(ctx, fx, fy - (stage === 3 ? 6 : 4), 2, '#3a8f3a');
    }
  }
}

function drawPumpkin(ctx, crop, stage, g, sway) {
  const spread = 30 * g + 6;
  for (let index = 0; index < 2 + stage * 2; index += 1) {
    const side = index % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(side * (4 + index * 2), -2 - (index % 3) * 3);
    leaf(ctx, side * (1.0 + (index % 3) * 0.25), spread * 0.8, 15 + stage * 2, index % 2 ? crop.leaf : '#5aa043', sway * 0.5);
    ctx.restore();
  }
  stem(ctx, -spread * 0.6, 0, spread * 0.6, 0, '#4f8a37', 3);
  if (stage >= 2) {
    const size = stage === 3 ? 17 : 8;
    ellipse(ctx, 0, -size * 0.6, size * 1.2, size * 0.9, stage === 3 ? crop.color : '#8fb04a');
    if (stage === 3) {
      ellipse(ctx, -7, -10, 5, 13, '#ee9a3a');
      ellipse(ctx, 7, -10, 5, 13, '#c9640f');
      ellipse(ctx, 0, -10, 6, 14, crop.color);
    }
    stem(ctx, 0, -size * 1.4, 2, -size * 1.4 - 6, '#4f7a2a', 4);
  }
}

/** Draw `cropId` at `stage` (0..3), roots at (x, y). `scale` 1 is a full tile; `sway` is radians. */
export function drawPlant(ctx, cropId, stage, x, y, scale = 1, sway = 0) {
  const crop = cropById(cropId);
  const g = GROWTH[stage];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (stage === 0) {
    ellipse(ctx, 0, 2, 12, 5, '#4d2f18');
    drawSprout(ctx, crop, sway);
  } else if (crop.id === 'radish' || crop.id === 'carrot') drawRoot(ctx, crop, stage, g, sway);
  else if (crop.id === 'lettuce' || crop.id === 'kale') drawRosette(ctx, crop, stage, g, sway);
  else if (crop.id === 'pea') drawPea(ctx, crop, stage, g, sway);
  else if (crop.id === 'strawberry') drawStrawberry(ctx, crop, stage, g, sway);
  else if (crop.id === 'tomato') drawTomato(ctx, crop, stage, g, sway);
  else drawPumpkin(ctx, crop, stage, g, sway);
  ctx.restore();
}

/** A plant that died of thirst (wilt) or cold (frost): the same stem, bent and discoloured. */
export function drawDeadPlant(ctx, kind, x, y, scale = 1) {
  const frost = kind === 'frost';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const stemColor = frost ? '#9fc6d8' : '#8a6a3a';
  const leafColor = frost ? '#d6eef8' : '#a8864a';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(2, -16, 12, -22);
  ctx.lineWidth = 3;
  ctx.strokeStyle = stemColor;
  ctx.stroke();
  leaf(ctx, 1.9, 16, 8, leafColor);
  leaf(ctx, -1.7, 14, 8, leafColor);
  ctx.translate(12, -22);
  leaf(ctx, 2.4, 13, 7, leafColor);
  ctx.restore();
}

/** The harvested item as a flat icon centred at (x, y), about `size` px across. */
export function drawCropIcon(ctx, cropId, x, y, size) {
  const crop = cropById(cropId);
  const s = size / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (cropId === 'radish') {
    leaf(ctx, -0.3, 11, 7, crop.leaf);
    ctx.translate(0, 3);
    leaf(ctx, 0.35, 11, 7, '#6bbd47');
    circle(ctx, 0, 6, 9, crop.color);
    circle(ctx, -3, 3, 2.4, 'rgba(255,255,255,0.5)');
  } else if (cropId === 'lettuce') {
    for (let index = 0; index < 5; index += 1) ellipse(ctx, (index - 2) * 5, 3 - Math.abs(index - 2) * 2, 8, 11, index % 2 ? '#6fbf3f' : crop.color);
    ellipse(ctx, 0, 2, 7, 9, '#b8e87a');
  } else if (cropId === 'pea') {
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 6, 14, '#7fd04a');
    for (let index = -1; index <= 1; index += 1) circle(ctx, 0, index * 6, 3.2, '#c8f08a');
  } else if (cropId === 'strawberry') {
    ellipse(ctx, 0, 3, 9, 11, crop.color);
    circle(ctx, -3, 2, 1.2, '#ffe9a8');
    circle(ctx, 3, 6, 1.2, '#ffe9a8');
    circle(ctx, 0, -9, 4.5, '#3f9a3a');
  } else if (cropId === 'tomato') {
    circle(ctx, 0, 2, 11, crop.color);
    circle(ctx, -4, -2, 2.6, 'rgba(255,255,255,0.5)');
    circle(ctx, 0, -9, 3.4, '#3a8f3a');
  } else if (cropId === 'carrot') {
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(0, 15);
    ctx.closePath();
    ctx.fillStyle = crop.color;
    ctx.fill();
    leaf(ctx, -0.4, 9, 5, crop.leaf);
    leaf(ctx, 0.4, 9, 5, '#6bbd47');
  } else if (cropId === 'pumpkin') {
    ellipse(ctx, -6, 2, 7, 11, '#ee9a3a');
    ellipse(ctx, 6, 2, 7, 11, '#c9640f');
    ellipse(ctx, 0, 2, 8, 12, crop.color);
    ctx.fillStyle = '#4f7a2a';
    ctx.fillRect(-2, -13, 4, 6);
  } else {
    for (let index = 0; index < 5; index += 1) ellipse(ctx, (index - 2) * 4.5, 3 - Math.abs(index - 2) * 2, 6, 11, index % 2 ? '#2c6a4f' : '#3f8a68');
    circle(ctx, 0, -4, 4, '#4f9b78');
  }
  ctx.restore();
}
