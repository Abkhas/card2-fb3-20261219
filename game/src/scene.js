// Canvas-drawn art for SUNLOCK STAIRCASE: the dawn canal-lock staircase, the 12 captains,
// the hero keeper, the brass gate wheel, suit icons and small relic icons. No image files.

import { COLORS, FONT_UI, FONT_DISPLAY } from './config.js';
import { SUIT_BY_ID } from './suits.js';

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

export function fillRound(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  roundRect(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function drawSun(ctx, cx, cy, r, time = 0) {
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 244, 190, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 214, 130, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.03);
  ctx.strokeStyle = 'rgba(255, 238, 170, 0.7)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const inner = r * 1.35;
    const outer = r * (i % 2 === 0 ? 2.15 : 1.8);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#fff3b8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawCloud(ctx, x, y, scale, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fffdf6';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * scale, y + 4 * scale, 30 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * scale, y + 5 * scale, 34 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6 * scale, y - 12 * scale, 28 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlyingHeron(ctx, x, y, scale, color = '#3e6f86') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 2);
  ctx.quadraticCurveTo(-8, -12, 0, 0);
  ctx.quadraticCurveTo(8, -12, 20, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 1, 3, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawLockChamber(ctx, x, y, w, h, index, time) {
  // A cream stone lock basin with turquoise water, a brass gate and a tiny keeper cottage.
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(23, 50, 74, 0.12)';
  roundRect(ctx, x + 5, y + 8, w, h, 10);
  ctx.fill();
  // stone body
  const stone = ctx.createLinearGradient(x, y, x, y + h);
  stone.addColorStop(0, '#fff8e8');
  stone.addColorStop(0.55, '#f6e3bf');
  stone.addColorStop(1, '#e4c99b');
  fillRound(ctx, x, y, w, h, 10, stone, '#c79f6a', 2);
  // top rim
  fillRound(ctx, x - 4, y - 7, w + 8, 13, 6, '#fff3d4', '#c79f6a', 2);
  // water basin
  const water = ctx.createLinearGradient(x, y + 14, x, y + h - 10);
  water.addColorStop(0, '#a8f0f2');
  water.addColorStop(1, '#39b9cf');
  fillRound(ctx, x + 10, y + 14, w - 20, h - 28, 8, water, '#1a8fa8', 1.5);
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const wy = y + 24 + i * 13;
    const shift = Math.sin(time * 1.4 + index + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x + 20 + shift, wy);
    ctx.quadraticCurveTo(x + w * 0.35 + shift, wy - 4, x + w * 0.55 + shift, wy);
    ctx.quadraticCurveTo(x + w * 0.75 + shift, wy + 4, x + w - 20 + shift, wy);
    ctx.stroke();
  }
  // brass gate at the downstream (right) end
  const gx = x + w - 26;
  ctx.fillStyle = '#9b6518';
  ctx.fillRect(gx - 2, y + 4, 6, h - 8);
  ctx.fillRect(gx - 14, y + 4, 5, h - 8);
  ctx.fillStyle = '#e0a52e';
  ctx.fillRect(gx - 16, y + 10, 22, 5);
  ctx.fillRect(gx - 16, y + h * 0.55, 22, 5);
  // little cottage on the bank
  const cx = x + 22;
  const cy = y - 8;
  fillRound(ctx, cx, cy - 12, 30, 20, 3, '#fff6e4', '#b98b58', 1.5);
  ctx.fillStyle = '#e85d4a';
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - 12);
  ctx.lineTo(cx + 15, cy - 27);
  ctx.lineTo(cx + 34, cy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b43a2c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#2f6f8f';
  ctx.fillRect(cx + 6, cy - 8, 7, 8);
  // reeds on the upstream bank
  ctx.strokeStyle = '#2f8a62';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    const rx = x - 8 + r * 5;
    ctx.beginPath();
    ctx.moveTo(rx, y + h - 6);
    ctx.quadraticCurveTo(rx - 4, y + 8 + r * 2, rx + 2, y - 10 - r * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLockStaircase(ctx, time = 0) {
  // Five locks climb from the lower-left to the upper-right behind the table.
  const chambers = [
    { x: 12, y: 196, w: 190, h: 64 },
    { x: 196, y: 166, w: 184, h: 62 },
    { x: 374, y: 136, w: 178, h: 60 },
    { x: 548, y: 106, w: 172, h: 58 },
    { x: 716, y: 76, w: 166, h: 56 },
  ];
  // distant hills
  ctx.save();
  ctx.fillStyle = '#b8e0cc';
  ctx.beginPath();
  ctx.moveTo(0, 235);
  ctx.quadraticCurveTo(150, 150, 320, 205);
  ctx.quadraticCurveTo(480, 130, 660, 190);
  ctx.quadraticCurveTo(820, 100, 1024, 185);
  ctx.lineTo(1024, 280);
  ctx.lineTo(0, 280);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#92d0c0';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(210, 190, 430, 235);
  ctx.quadraticCurveTo(650, 175, 860, 225);
  ctx.quadraticCurveTo(950, 205, 1024, 230);
  ctx.lineTo(1024, 290);
  ctx.lineTo(0, 290);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // little waterfalls between chambers
  for (let i = 0; i < chambers.length - 1; i += 1) {
    const a = chambers[i];
    const b = chambers[i + 1];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k += 1) {
      const wx = a.x + a.w - 12 + k * 5;
      ctx.beginPath();
      ctx.moveTo(wx, a.y + 20);
      ctx.quadraticCurveTo(wx + 8, a.y + 44, wx + 14, b.y + 22 + k * 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  chambers.forEach((c, i) => drawLockChamber(ctx, c.x, c.y, c.w, c.h, i, time));
  // sun pennant tower on the top lock
  ctx.save();
  const tx = 930;
  const ty = 66;
  fillRound(ctx, tx, ty - 22, 26, 58, 4, '#fff6e4', '#c79f6a', 2);
  ctx.fillStyle = '#e85d4a';
  ctx.beginPath();
  ctx.moveTo(tx + 13, ty - 48);
  ctx.lineTo(tx + 44, ty - 38);
  ctx.lineTo(tx + 13, ty - 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0a52e';
  ctx.beginPath();
  ctx.arc(tx + 13, ty - 24, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // foreground canal water
  ctx.save();
  const water = ctx.createLinearGradient(0, 260, 0, 640);
  water.addColorStop(0, '#8fe4ec');
  water.addColorStop(0.45, '#3bb9d0');
  water.addColorStop(1, '#1a8fa8');
  ctx.fillStyle = water;
  ctx.fillRect(0, 260, 1024, 380);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = 276 + i * 42;
    const shift = Math.sin(time * 1.1 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(-20 + shift, y);
    ctx.quadraticCurveTo(120 + shift, y - 8, 260 + shift, y);
    ctx.quadraticCurveTo(420 + shift, y + 8, 580 + shift, y);
    ctx.quadraticCurveTo(760 + shift, y - 8, 1040 + shift, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBackground(ctx, time = 0, mood = 'dawn') {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  if (mood === 'defeat') {
    sky.addColorStop(0, '#ffd2c2');
    sky.addColorStop(0.45, '#ffc09a');
    sky.addColorStop(1, '#b7dfe6');
  } else if (mood === 'victory') {
    sky.addColorStop(0, '#fff2c4');
    sky.addColorStop(0.45, '#ffe29a');
    sky.addColorStop(1, '#c8f1ef');
  } else {
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(0.45, COLORS.skyMid);
    sky.addColorStop(1, COLORS.skyLow);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 640);
  drawSun(ctx, 842, 78, 42, time);
  drawCloud(ctx, 130, 72, 1.0, 0.85);
  drawCloud(ctx, 430, 46, 0.8, 0.7);
  drawCloud(ctx, 660, 100, 0.9, 0.75);
  drawFlyingHeron(ctx, 250, 96, 0.9);
  drawFlyingHeron(ctx, 292, 72, 0.7, '#5a8aa0');
  drawFlyingHeron(ctx, 560, 62, 0.8, '#3e6f86');
  drawLockStaircase(ctx, time);
}

export function drawSuitIcon(ctx, shape, cx, cy, size, color, dark = null) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const outline = dark || '#17324a';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  if (shape === 'reed') {
    ctx.fillStyle = color;
    // three leaves on a stem
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.quadraticCurveTo(-1, 2, 0, -11);
    ctx.quadraticCurveTo(2, 2, 0, 11);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 8);
    ctx.quadraticCurveTo(-10, 3, -11, -6);
    ctx.quadraticCurveTo(-4, -2, -1, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 8);
    ctx.quadraticCurveTo(10, 3, 11, -6);
    ctx.quadraticCurveTo(4, -2, 1, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-1, -3, 1.6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'heron') {
    ctx.fillStyle = color;
    // body + curved neck + head + beak
    ctx.beginPath();
    ctx.ellipse(-2, 5, 9, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3, 1);
    ctx.quadraticCurveTo(10, -4, 7, -10);
    ctx.quadraticCurveTo(5, -14, 9, -14);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = outline;
    ctx.beginPath();
    ctx.arc(10, -14, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4b63f';
    ctx.beginPath();
    ctx.moveTo(13, -15);
    ctx.lineTo(21, -12);
    ctx.lineTo(13, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(-4, 3, 4, 2, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'lamp') {
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'key') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(-6, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6e4';
    ctx.beginPath();
    ctx.arc(-6, -5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(9, 10);
    ctx.stroke();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 5);
    ctx.lineTo(2, 8);
    ctx.moveTo(7, 8);
    ctx.lineTo(5, 11);
    ctx.stroke();
  } else if (shape === 'bell') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-9, 7);
    ctx.quadraticCurveTo(-8, -8, 0, -11);
    ctx.quadraticCurveTo(8, -8, 9, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -12, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#f4b63f';
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.quadraticCurveTo(-5, 1, -5, 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPatternGlyph(ctx, patternId, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 16;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (patternId === 'tide') {
    ctx.beginPath();
    ctx.moveTo(-7, 3);
    ctx.quadraticCurveTo(-3, -5, 0, 1);
    ctx.quadraticCurveTo(3, 7, 7, -1);
    ctx.stroke();
  } else if (patternId === 'arch') {
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.lineTo(-7, -1);
    ctx.quadraticCurveTo(0, -10, 7, -1);
    ctx.lineTo(7, 6);
    ctx.stroke();
  } else if (patternId === 'crew') {
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.lineTo(5, -6);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, -6, 4, 2.5, -0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (patternId === 'cargo') {
    ctx.strokeRect(-6, -6, 12, 12);
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(6, 6);
    ctx.moveTo(6, -6);
    ctx.lineTo(-6, 6);
    ctx.stroke();
  } else if (patternId === 'dawn') {
    ctx.beginPath();
    ctx.arc(0, 2, 4.5, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 5);
    ctx.lineTo(8, 5);
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -5);
      ctx.lineTo(i * 5, -8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawRelicIcon(ctx, icon, cx, cy, size, color = '#c98a16', dark = '#7a4f08') {
  const s = size / 32;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = color;
  switch (icon) {
    case 'compass':
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e85d4a'; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(3, 0); ctx.lineTo(0, 7); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case 'lantern':
      fillRound(ctx, -8, -8, 16, 19, 4, color, dark, 2.4);
      ctx.fillStyle = '#fff3a8'; fillRound(ctx, -4, -4, 8, 10, 2, '#fff3a8', dark, 1.5);
      ctx.beginPath(); ctx.arc(0, -11, 5, Math.PI, 0); ctx.stroke();
      break;
    case 'feather':
      ctx.beginPath(); ctx.moveTo(-9, 10); ctx.quadraticCurveTo(-10, -8, 8, -12); ctx.quadraticCurveTo(10, 4, -9, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 9); ctx.lineTo(5, -8); ctx.stroke();
      break;
    case 'hook':
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6, 3); ctx.quadraticCurveTo(-6, 11, 2, 11); ctx.quadraticCurveTo(9, 10, 9, 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-6, -13, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    case 'key':
      ctx.beginPath(); ctx.arc(-5, -5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -1); ctx.lineTo(10, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(3, 8); ctx.moveTo(8, 8); ctx.lineTo(6, 11); ctx.stroke();
      break;
    case 'tin':
      fillRound(ctx, -9, -7, 18, 16, 4, color, dark, 2.4);
      ctx.fillStyle = '#fff6dc'; fillRound(ctx, -10, -11, 20, 6, 3, '#fff6dc', dark, 2);
      break;
    case 'shield':
    case 'plate':
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -8); ctx.lineTo(9, 5); ctx.lineTo(0, 13); ctx.lineTo(-9, 5); ctx.lineTo(-11, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
      break;
    case 'marker':
      ctx.beginPath(); ctx.moveTo(-7, 12); ctx.lineTo(-7, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(10, -5); ctx.lineTo(-6, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case 'keep':
      ctx.fillRect(-9, -4, 18, 16); ctx.strokeRect(-9, -4, 18, 16);
      ctx.fillRect(-11, -10, 6, 7); ctx.strokeRect(-11, -10, 6, 7);
      ctx.fillRect(5, -10, 6, 7); ctx.strokeRect(5, -10, 6, 7);
      ctx.fillStyle = '#fff6dc'; ctx.fillRect(-3, 3, 6, 9); ctx.strokeRect(-3, 3, 6, 9);
      break;
    case 'ledger':
      fillRound(ctx, -10, -12, 20, 24, 3, color, dark, 2.4);
      ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2; for (let i = -6; i <= 6; i += 5) { ctx.beginPath(); ctx.moveTo(-5, i); ctx.lineTo(6, i); ctx.stroke(); }
      break;
    case 'dial':
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff6dc'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.moveTo(0, 0); ctx.lineTo(5, 3); ctx.stroke();
      break;
    case 'bell':
      ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-9, -9, 0, -12); ctx.quadraticCurveTo(9, -9, 10, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 11, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    case 'whistle':
      fillRound(ctx, -10, -4, 20, 9, 4, color, dark, 2.4);
      ctx.beginPath(); ctx.arc(7, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(7, 0, 2.4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'chain':
      ctx.beginPath(); ctx.ellipse(-5, 0, 7, 4.5, 0.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5, 0, 7, 4.5, 0.6, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'wheel':
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.stroke(); }
      break;
    case 'pump':
      ctx.fillRect(-5, -6, 10, 18); ctx.strokeRect(-5, -6, 10, 18);
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -12); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.stroke();
      break;
    case 'quill':
      ctx.beginPath(); ctx.moveTo(-10, 11); ctx.quadraticCurveTo(-6, -8, 10, -12); ctx.quadraticCurveTo(6, 6, -10, 11); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(6, -7); ctx.stroke();
      break;
    case 'glass':
      ctx.beginPath(); ctx.arc(-3, -3, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(-3, -3, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(11, 11); ctx.stroke();
      break;
    case 'crate':
      ctx.fillRect(-11, -9, 22, 18); ctx.strokeRect(-11, -9, 22, 18);
      ctx.beginPath(); ctx.moveTo(-11, -9); ctx.lineTo(11, 9); ctx.moveTo(11, -9); ctx.lineTo(-11, 9); ctx.stroke();
      break;
    case 'rosary':
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(0, 15); ctx.stroke();
      break;
    case 'token':
    default:
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
  }
  ctx.restore();
}

export function drawLockGateIcon(ctx, cx, cy, size, open, color = '#17324a') {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  // posts
  ctx.beginPath();
  ctx.moveTo(-9, 10); ctx.lineTo(-9, -9);
  ctx.moveTo(9, 10); ctx.lineTo(9, -9);
  ctx.stroke();
  // water line
  ctx.strokeStyle = '#1a97b0';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, 8);
  ctx.quadraticCurveTo(-5, 4, 0, 8);
  ctx.quadraticCurveTo(5, 12, 11, 8);
  ctx.stroke();
  ctx.strokeStyle = color;
  if (open) {
    // raised bars
    ctx.beginPath();
    ctx.moveTo(-9, -7); ctx.lineTo(9, -7);
    ctx.moveTo(-9, -3); ctx.lineTo(9, -3);
    ctx.stroke();
    ctx.fillStyle = '#2aa876';
    ctx.beginPath(); ctx.arc(0, 2, 3.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-9, -5); ctx.lineTo(9, -5);
    ctx.moveTo(-9, 0); ctx.lineTo(9, 0);
    ctx.moveTo(-9, 5); ctx.lineTo(9, 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOilDrop(ctx, cx, cy, size, color = '#e0a52e', dark = '#8f5a0c') {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(10, 0, 9, 6);
  ctx.arc(0, 6, 9, 0, Math.PI);
  ctx.quadraticCurveTo(-10, 0, 0, -12);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(-3.5, 3, 2.3, 4.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGateWheel(ctx, cx, cy, radius, open, flow, time = 0) {
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(23, 50, 74, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 4, cy + radius * 0.82, radius * 0.86, radius * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  // outer brass ring
  const ring = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ring.addColorStop(0, '#ffe9a8');
  ring.addColorStop(0.45, '#e0a52e');
  ring.addColorStop(1, '#9b6518');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = ring;
  ctx.fill();
  ctx.strokeStyle = '#6f4510';
  ctx.lineWidth = 4;
  ctx.stroke();
  // inner basin
  const innerR = radius * 0.76;
  const basin = ctx.createRadialGradient(cx - innerR * 0.3, cy - innerR * 0.35, 4, cx, cy, innerR);
  if (open) {
    basin.addColorStop(0, '#d8fbfb');
    basin.addColorStop(0.45, '#55c7d6');
    basin.addColorStop(1, '#127f9c');
  } else {
    basin.addColorStop(0, '#b7c7cc');
    basin.addColorStop(0.5, '#5c7d86');
    basin.addColorStop(1, '#2d4d57');
  }
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = basin;
  ctx.fill();
  ctx.strokeStyle = '#6f4510';
  ctx.lineWidth = 3;
  ctx.stroke();
  // water waves inside when open
  if (open) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i += 1) {
      const wy = cy - innerR * 0.55 + i * innerR * 0.36;
      const shift = Math.sin(time * 2 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(cx - innerR + shift, wy);
      ctx.quadraticCurveTo(cx - innerR * 0.35 + shift, wy - 8, cx + shift, wy);
      ctx.quadraticCurveTo(cx + innerR * 0.35 + shift, wy + 8, cx + innerR + shift, wy);
      ctx.stroke();
    }
    ctx.restore();
  }
  // spokes
  ctx.save();
  ctx.translate(cx, cy);
  const spin = open ? 0.55 + time * 0.25 : 0.18;
  ctx.rotate(spin);
  ctx.strokeStyle = open ? '#f7c95a' : '#c79f6a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.2, Math.sin(a) * radius * 0.2);
    ctx.lineTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9);
    ctx.stroke();
    ctx.strokeStyle = '#8f5a0c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.22, Math.sin(a) * radius * 0.22);
    ctx.lineTo(Math.cos(a) * radius * 0.88, Math.sin(a) * radius * 0.88);
    ctx.stroke();
    ctx.strokeStyle = open ? '#f7c95a' : '#c79f6a';
    ctx.lineWidth = 6;
  }
  ctx.restore();
  // hub
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c95a';
  ctx.fill();
  ctx.strokeStyle = '#6f4510';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#17324a';
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 3, cy - 1, 6, 10);
  // plaque
  const plaqueW = radius * 1.05;
  const plaqueH = 22;
  const py = cy + radius - 22;
  fillRound(ctx, cx - plaqueW / 2, py, plaqueW, plaqueH, 8, open ? '#128a63' : '#d93a2f', '#17324a', 2);
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(open ? `OPEN · FLOW +${flow}` : 'GATE SHUT', cx, py + plaqueH / 2 + 1);
  // water outflow when open
  if (open) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const sx = cx + radius - 4;
      const sy = cy - 26 + i * 26;
      const wob = Math.sin(time * 3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 12, sy - 6 + wob, sx + 24, sy + 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#b8f0f4';
    for (let i = 0; i < 4; i += 1) {
      const dx = cx + radius + 10 + i * 8;
      const dy = cy - 34 + i * 22 + Math.sin(time * 2 + i) * 4;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawKeeper(ctx, x, y, w, h, palette, opts = {}) {
  const { mood = 'idle', hero = false, flip = false, time = 0, prop = 'key' } = opts;
  ctx.save();
  if (flip) {
    ctx.translate(x + w / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(x + w / 2), 0);
  }
  const cx = x + w / 2;
  const baseY = y + h;
  const s = h / 204;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  // shadow
  ctx.fillStyle = 'rgba(23, 50, 74, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, -3, 46, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs and boots
  const legSwing = mood === 'cheer' ? 3 : 0;
  ctx.fillStyle = '#2b3f52';
  fillRound(ctx, -24, -64, 18, 54, 7, '#2b3f52', '#17324a', 2);
  fillRound(ctx, 6, -64, 18, 54, 7, '#2b3f52', '#17324a', 2);
  fillRound(ctx, -29, -16, 26, 14, 6, '#6f4510', '#3a2408', 2);
  fillRound(ctx, 3, -16, 26, 14, 6, '#6f4510', '#3a2408', 2);
  // coat body
  ctx.beginPath();
  ctx.moveTo(-34, -126);
  ctx.quadraticCurveTo(-46, -92, -40, -54);
  ctx.lineTo(40, -54);
  ctx.quadraticCurveTo(46, -92, 34, -126);
  ctx.closePath();
  const coatGrad = ctx.createLinearGradient(-40, -126, 40, -54);
  coatGrad.addColorStop(0, palette.coat);
  coatGrad.addColorStop(1, palette.coatDark);
  ctx.fillStyle = coatGrad;
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // coat opening and belt
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(-10, -124);
  ctx.lineTo(0, -58);
  ctx.lineTo(10, -124);
  ctx.closePath();
  ctx.fill();
  fillRound(ctx, -40, -82, 80, 10, 4, '#17324a', '#0d2233', 2);
  fillRound(ctx, -8, -84, 16, 14, 3, '#f4b63f', '#8f5a0c', 2);
  // buttons
  ctx.fillStyle = '#f4b63f';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-14, -112 + i * 14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f5a0c';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // arms
  ctx.lineCap = 'round';
  // left arm on hip
  ctx.strokeStyle = palette.coatDark;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-34, -118);
  ctx.quadraticCurveTo(-58, -96, -42, -76);
  ctx.stroke();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -118);
  ctx.quadraticCurveTo(-58, -96, -42, -76);
  ctx.stroke();
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(-40, -72, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // right arm raised with prop
  const armLift = mood === 'cheer' ? -14 : mood === 'strike' ? -4 : 0;
  ctx.strokeStyle = palette.coatDark;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(34, -118);
  ctx.quadraticCurveTo(58, -128 + armLift, 62, -150 + armLift);
  ctx.stroke();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, -118);
  ctx.quadraticCurveTo(58, -128 + armLift, 62, -150 + armLift);
  ctx.stroke();
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(63, -154 + armLift, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // prop
  if (prop === 'oar') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(62, -190 + armLift);
    ctx.lineTo(70, -92 + armLift);
    ctx.stroke();
    ctx.fillStyle = '#c98a3a';
    ctx.beginPath();
    ctx.ellipse(72, -84 + armLift, 8, 18, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f4510';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // big brass key
    ctx.save();
    ctx.translate(66, -172 + armLift);
    ctx.rotate(-0.25);
    ctx.strokeStyle = '#8f5a0c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -12, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f4b63f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -12, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f4b63f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 24);
    ctx.moveTo(0, 16);
    ctx.lineTo(9, 16);
    ctx.moveTo(0, 23);
    ctx.lineTo(7, 23);
    ctx.stroke();
    ctx.restore();
  }
  // scarf
  ctx.fillStyle = palette.scarf;
  ctx.beginPath();
  ctx.ellipse(0, -128, 27, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -124);
  ctx.quadraticCurveTo(40, -118, 48, -96);
  ctx.quadraticCurveTo(34, -102, 14, -114);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // head
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.ellipse(0, -158, 25, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // ears
  ctx.beginPath();
  ctx.arc(-24, -156, 5, 0, Math.PI * 2);
  ctx.arc(24, -156, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // hair
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.arc(0, -164, 26, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(22, -150, 12, -146);
  ctx.quadraticCurveTo(0, -154, -12, -146);
  ctx.quadraticCurveTo(-22, -150, -26, -164);
  ctx.closePath();
  ctx.fill();
  // eyes
  const eyeY = -158;
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.ellipse(-10, eyeY, 6.5, 7.5, 0, 0, Math.PI * 2);
  ctx.ellipse(10, eyeY, 6.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#17324a';
  ctx.beginPath();
  ctx.arc(-9, eyeY + 1, 3.2, 0, Math.PI * 2);
  ctx.arc(11, eyeY + 1, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-10, eyeY - 1, 1.1, 0, Math.PI * 2);
  ctx.arc(10, eyeY - 1, 1.1, 0, Math.PI * 2);
  ctx.fill();
  // eyebrows
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'strike') {
    ctx.moveTo(-17, -169); ctx.lineTo(-5, -165);
    ctx.moveTo(17, -169); ctx.lineTo(5, -165);
  } else if (mood === 'defeat') {
    ctx.moveTo(-16, -166); ctx.lineTo(-5, -170);
    ctx.moveTo(16, -166); ctx.lineTo(5, -170);
  } else {
    ctx.moveTo(-16, -168); ctx.quadraticCurveTo(-10, -172, -4, -168);
    ctx.moveTo(16, -168); ctx.quadraticCurveTo(10, -172, 4, -168);
  }
  ctx.stroke();
  // nose
  ctx.strokeStyle = '#b57a58';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -156);
  ctx.quadraticCurveTo(-2, -150, 2, -149);
  ctx.stroke();
  // mouth
  ctx.strokeStyle = '#7c2f2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (mood === 'strike') {
    ctx.ellipse(0, -143, 6, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7c2f2a';
    ctx.fill();
  } else if (mood === 'defeat') {
    ctx.moveTo(-8, -141); ctx.quadraticCurveTo(0, -147, 8, -141);
    ctx.stroke();
  } else {
    ctx.moveTo(-9, -144); ctx.quadraticCurveTo(0, -136, 9, -144);
    ctx.stroke();
  }
  // cheeks
  ctx.fillStyle = 'rgba(232, 93, 74, 0.25)';
  ctx.beginPath();
  ctx.arc(-17, -148, 4.5, 0, Math.PI * 2);
  ctx.arc(17, -148, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // hat
  if (hero) {
    // keeper cap with brim
    ctx.fillStyle = palette.hat;
    ctx.beginPath();
    ctx.ellipse(0, -180, 30, 13, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    fillRound(ctx, -27, -184, 54, 9, 4, palette.hatBand, '#17324a', 2);
    fillRound(ctx, 6, -183, 28, 7, 3, palette.hat, '#17324a', 2);
    ctx.fillStyle = '#f4b63f';
    ctx.beginPath();
    ctx.arc(0, -184, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f5a0c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    // wide-brim keeper hat
    ctx.fillStyle = palette.hat;
    ctx.beginPath();
    ctx.ellipse(0, -180, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, -182);
    ctx.quadraticCurveTo(-24, -206, 0, -208);
    ctx.quadraticCurveTo(24, -206, 26, -182);
    ctx.closePath();
    ctx.fillStyle = palette.hat;
    ctx.fill();
    ctx.stroke();
    fillRound(ctx, -26, -188, 52, 8, 3, palette.hatBand, '#17324a', 2);
    // feather
    ctx.fillStyle = palette.scarf;
    ctx.beginPath();
    ctx.moveTo(20, -190);
    ctx.quadraticCurveTo(40, -206, 44, -196);
    ctx.quadraticCurveTo(32, -190, 22, -184);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // hero shoulder satchel / compass
  if (hero) {
    ctx.strokeStyle = '#8f5a0c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, -118);
    ctx.quadraticCurveTo(0, -96, 30, -112);
    ctx.stroke();
    ctx.fillStyle = '#f4b63f';
    ctx.beginPath();
    ctx.arc(0, -100, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff6dc';
    ctx.beginPath();
    ctx.arc(0, -100, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

export function drawRivalCharacter(ctx, rival, x, y, w, h, mood = 'idle', time = 0) {
  drawKeeper(ctx, x, y, w, h, rival.palette, { mood, hero: false, prop: rival.id === 'oren' ? 'oar' : 'key', time });
}

export function drawHeroCharacter(ctx, x, y, w, h, mood = 'idle', time = 0) {
  const heroPalette = {
    coat: '#1f9d7a', coatDark: '#0f6b55', scarf: '#f4b63f', hat: '#fffaf0', hatBand: '#1f9d7a',
    skin: '#f2c7a0', hair: '#6b3a2a', bg: '#ffe2b8',
  };
  drawKeeper(ctx, x, y, w, h, heroPalette, { mood, hero: true, prop: 'key', time });
}

export function drawPortraitChip(ctx, x, y, size, rival) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = rival.palette.bg;
  ctx.fill();
  ctx.strokeStyle = rival.palette.coatDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.clip();
  // head and hat only
  const cx = x + size / 2;
  const cy = y + size * 0.58;
  ctx.fillStyle = rival.palette.coat;
  ctx.beginPath();
  ctx.ellipse(cx, y + size * 1.05, size * 0.42, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rival.palette.skin;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = rival.palette.hair;
  ctx.beginPath();
  ctx.arc(cx, cy - size * 0.04, size * 0.25, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rival.palette.hat;
  ctx.beginPath();
  ctx.ellipse(cx, cy - size * 0.2, size * 0.34, size * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.2, cy - size * 0.21);
  ctx.quadraticCurveTo(cx - size * 0.18, cy - size * 0.42, cx, cy - size * 0.43);
  ctx.quadraticCurveTo(cx + size * 0.18, cy - size * 0.42, cx + size * 0.2, cy - size * 0.21);
  ctx.closePath();
  ctx.fillStyle = rival.palette.hat;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = rival.palette.hatBand;
  ctx.fillRect(cx - size * 0.2, cy - size * 0.27, size * 0.4, size * 0.06);
  // eyes
  ctx.fillStyle = '#17324a';
  ctx.beginPath();
  ctx.arc(cx - size * 0.08, cy + size * 0.02, size * 0.035, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.08, cy + size * 0.02, size * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7c2f2a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.09, size * 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

export function drawSunburst(ctx, cx, cy, radius, rays = 24, time = 0, alpha = 0.35) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.08);
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    const spread = (Math.PI / rays) * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - spread) * radius, Math.sin(a - spread) * radius);
    ctx.lineTo(Math.cos(a + spread) * radius, Math.sin(a + spread) * radius);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? `rgba(255, 236, 160, ${alpha})` : `rgba(255, 255, 255, ${alpha * 0.7})`;
    ctx.fill();
  }
  ctx.restore();
}

export function drawConfetti(ctx, time, count = 70) {
  const colors = ['#e85d4a', '#f4b63f', '#2aa876', '#55c7d6', '#7448c9', '#ff8fa3', '#fff3b8'];
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const seed = i * 137.5;
    const x = ((seed * 7.3 + Math.sin(time * 0.6 + i) * 40) % 1060) - 18;
    const y = ((seed * 3.1 + time * (45 + (i % 5) * 14)) % 680) - 20;
    const w = 6 + (i % 4) * 2.5;
    const h = 3 + (i % 3) * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (1 + (i % 4) * 0.4) + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

export function drawFlowerReeds(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2f8a62';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 7, 0);
    ctx.quadraticCurveTo(i * 7 - 6, -18 - i * 2, i * 7 + 4, -34 - i * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8fa3';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(4 + i * 13, -30 - i * 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
