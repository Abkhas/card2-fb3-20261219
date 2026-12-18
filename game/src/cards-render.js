// Card faces: board cards (96x134), hand cards (118x164), lifted hover card (160x224),
// face-up rival NEXT/THEN cards (110x140) and relic draft cards (128x179).

import { FONT_UI } from './config.js';
import { drawSuitIcon, drawPatternGlyph, drawRelicIcon, roundRect, fillRound } from './scene.js';

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text).split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = word;
      if (lines >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
    lines += 1;
  }
  return lines;
}

function cardBase(ctx, card, x, y, w, h, opts = {}) {
  const { ghost = false, highlight = false, dim = false, selected = false, flooded = false } = opts;
  ctx.save();
  if (dim) ctx.globalAlpha = 0.55;
  if (ghost) {
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#128a63';
    ctx.fillStyle = 'rgba(85, 199, 214, 0.22)';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#128a63';
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SNAP', x + w / 2, y + h / 2);
    ctx.restore();
    return;
  }
  // shadow
  ctx.shadowColor = 'rgba(23, 50, 74, 0.28)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#fffef9');
  bg.addColorStop(0.55, '#fff8e9');
  bg.addColorStop(1, '#fbeacb');
  fillRound(ctx, x, y, w, h, 10, bg, card.suitInfo.color, 2.5);
  ctx.shadowColor = 'transparent';
  if (highlight || selected) {
    ctx.shadowColor = 'rgba(244, 182, 63, 0.9)';
    ctx.shadowBlur = 14;
    roundRect(ctx, x, y, w, h, 10);
    ctx.strokeStyle = '#f4b63f';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
  }
  if (flooded) {
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 11);
    ctx.strokeStyle = 'rgba(85, 199, 214, 0.95)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const { ghost = false, dim = false, highlight = false, selected = false, flooded = false, showKeyword = true, scale = 1, defValue = null, damage = 0 } = opts;
  cardBase(ctx, card, x, y, w, h, { ghost, dim, highlight, selected, flooded });
  if (ghost) return;
  const k = (w / 96) * scale;
  const suit = card.suitInfo;
  const pattern = card.patternInfo;
  ctx.save();
  if (dim) ctx.globalAlpha = 0.55;
  // clipped top band and watermark
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y, w, 10 * k);
  ctx.globalAlpha = (dim ? 0.55 : 1) * 0.08;
  drawSuitIcon(ctx, suit.shape, x + w / 2, y + h * 0.52, 76 * k, suit.color, suit.dark);
  ctx.restore();
  // suit icon top-left
  drawSuitIcon(ctx, suit.shape, x + 16 * k, y + 23 * k, 22 * k, suit.color, suit.dark);
  // cost badge top-right
  const cr = 14 * k;
  const ccx = x + w - 16 * k;
  const ccy = y + 19 * k;
  ctx.beginPath();
  ctx.arc(ccx, ccy, cr, 0, Math.PI * 2);
  ctx.fillStyle = '#17324a';
  ctx.fill();
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 2.2 * k;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.font = `bold ${18 * k}px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), ccx, ccy + 1 * k);
  // ATK label + numeral
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold ${14 * k}px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('ATK', x + 8 * k, y + 49 * k);
  ctx.fillStyle = '#17324a';
  ctx.font = `bold ${38 * k}px ${FONT_UI}`;
  ctx.fillText(String(card.atk), x + 7 * k, y + 82 * k);
  // DEF label + shield box
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold ${14 * k}px ${FONT_UI}`;
  ctx.fillText('DEF', x + 54 * k, y + 49 * k);
  fillRound(ctx, x + 52 * k, y + 55 * k, 38 * k, 30 * k, 6 * k, suit.light, suit.color, 1.6 * k);
  ctx.fillStyle = suit.dark;
  ctx.font = `bold ${29 * k}px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(defValue ?? card.def), x + 71 * k, y + 79 * k);
  if (damage > 0) {
    fillRound(ctx, x + w / 2 - 14 * k, y + 5 * k, 28 * k, 16 * k, 5 * k, '#d93a2f', '#fffaf0', 1.2 * k);
    ctx.fillStyle = '#fffaf0';
    ctx.font = `bold ${14 * k}px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`-${damage}`, x + w / 2, y + 13.5 * k);
  }
  // keyword pill
  if (showKeyword && card.keyword) {
    const kw = card.keyword;
    ctx.font = `bold ${14 * k}px ${FONT_UI}`;
    const tw = ctx.measureText(kw).width;
    const pillW = Math.min(w - 12 * k, Math.max(44 * k, tw + 12 * k));
    fillRound(ctx, x + (w - pillW) / 2, y + 84 * k, pillW, 17 * k, 6 * k, suit.light, suit.color, 1.2 * k);
    ctx.fillStyle = suit.dark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kw, x + w / 2, y + 93 * k);
  }
  // pattern ribbon
  const ribX = x + 6 * k;
  const ribY = y + h - 30 * k;
  const ribW = w - 30 * k;
  fillRound(ctx, ribX, ribY, ribW, 17 * k, 5 * k, pattern.color, null);
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold ${14 * k}px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pattern.name, ribX + ribW / 2, ribY + 9 * k);
  // bottom-right suit icon
  drawSuitIcon(ctx, suit.shape, x + w - 14 * k, y + h - 14 * k, 16 * k, suit.color, suit.dark);
  // waterline for flooded cards
  if (flooded) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 10);
    ctx.clip();
    ctx.fillStyle = 'rgba(85, 199, 214, 0.85)';
    ctx.fillRect(x, y + h - 4 * k, w, 4 * k);
    ctx.restore();
  }
  ctx.restore();
}

export function drawLiftedCard(ctx, card, x, y, w, h, opts = {}) {
  const { flooded = false, flow = 3, preview = null, incoming = 0 } = opts;
  const suit = card.suitInfo;
  const pattern = card.patternInfo;
  ctx.save();
  // shadow
  ctx.shadowColor = 'rgba(23, 50, 74, 0.4)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#fffef9');
  bg.addColorStop(0.55, '#fff8e9');
  bg.addColorStop(1, '#fbeacb');
  fillRound(ctx, x, y, w, h, 14, bg, suit.color, 3.5);
  ctx.shadowColor = 'transparent';
  if (flooded) {
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 16);
    ctx.strokeStyle = '#55c7d6';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y, w, 14);
  ctx.globalAlpha = 0.08;
  drawSuitIcon(ctx, suit.shape, x + w / 2, y + h * 0.48, 130, suit.color, suit.dark);
  ctx.restore();
  // suit icon + cost
  drawSuitIcon(ctx, suit.shape, x + 26, y + 38, 34, suit.color, suit.dark);
  ctx.beginPath();
  ctx.arc(x + w - 26, y + 32, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#17324a';
  ctx.fill();
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.font = `bold ${26}px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + w - 26, y + 33);
  // ATK
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold 16px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('ATK', x + 14, y + 76);
  ctx.fillStyle = '#17324a';
  ctx.font = `bold 58px ${FONT_UI}`;
  ctx.fillText(String(card.atk), x + 12, y + 130);
  // DEF
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold 16px ${FONT_UI}`;
  ctx.fillText('DEF', x + 92, y + 76);
  fillRound(ctx, x + 88, y + 84, 62, 50, 10, suit.light, suit.color, 2.5);
  ctx.fillStyle = suit.dark;
  ctx.font = `bold 46px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.def), x + 119, y + 123);
  // keyword pill
  if (card.keyword) {
    ctx.font = `bold 18px ${FONT_UI}`;
    const tw = ctx.measureText(card.keyword).width;
    const pillW = Math.min(w - 20, tw + 26);
    fillRound(ctx, x + (w - pillW) / 2, y + 138, pillW, 24, 8, suit.light, suit.color, 2);
    ctx.fillStyle = suit.dark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.keyword, x + w / 2, y + 151);
  }
  // pattern ribbon
  const ribY = y + 166;
  fillRound(ctx, x + 12, ribY, w - 56, 24, 7, pattern.color, null);
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold 17px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pattern.name, x + 12 + (w - 56) / 2, ribY + 13);
  drawSuitIcon(ctx, suit.shape, x + w - 24, ribY + 12, 24, suit.color, suit.dark);
  // footer text
  const footer = preview
    ? preview.keepDamage > 0
      ? `HIT ${preview.total} · KEEP -${preview.keepDamage}`
      : `HIT ${preview.total} · GUARD -${preview.guardDamage}`
    : flooded
      ? `FLOW +${flow} · ready to strike`
      : card.text;
  ctx.fillStyle = flooded ? '#0d6f86' : '#3e5b70';
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(footer, x + w / 2, y + h - 12, w - 12);
  ctx.restore();
}

export function drawIntentCard(ctx, card, x, y, w, h, intent, state, kind) {
  // kind: 'NEXT' or 'THEN'
  const suit = card.suitInfo;
  const pattern = card.patternInfo;
  ctx.save();
  ctx.shadowColor = 'rgba(23, 50, 74, 0.28)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillRound(ctx, x, y, w, h, 10, '#fffaf0', suit.color, 2.5);
  ctx.shadowColor = 'transparent';
  // intent ribbon
  const ribbonFill = kind === 'NEXT' ? '#e85d4a' : '#17324a';
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = ribbonFill;
  ctx.fillRect(x, y, w, 22);
  ctx.fillStyle = kind === 'NEXT' ? '#fffaf0' : '#ffe39a';
  ctx.font = `bold 16px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kind, x + w / 2, y + 12);
  ctx.restore();
  const oy = y + 22;
  const faceH = h - 22;
  // top band
  ctx.save();
  roundRect(ctx, x + 1, oy, w - 2, faceH - 1, 8);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, oy, w, 7);
  ctx.globalAlpha = 0.08;
  drawSuitIcon(ctx, suit.shape, x + w / 2, oy + faceH * 0.5, 80, suit.color, suit.dark);
  ctx.restore();
  // suit + cost
  drawSuitIcon(ctx, suit.shape, x + 17, oy + 20, 24, suit.color, suit.dark);
  ctx.beginPath();
  ctx.arc(x + w - 17, oy + 17, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#17324a';
  ctx.fill();
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.font = `bold 16px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + w - 17, oy + 18);
  // ATK / DEF
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('ATK', x + 8, oy + 42);
  ctx.fillStyle = '#17324a';
  ctx.font = `bold 38px ${FONT_UI}`;
  ctx.fillText(String(card.atk), x + 7, oy + 74);
  ctx.fillStyle = '#3e5b70';
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.fillText('DEF', x + 58, oy + 42);
  fillRound(ctx, x + 56, oy + 47, 40, 30, 6, suit.light, suit.color, 1.5);
  ctx.fillStyle = suit.dark;
  ctx.font = `bold 29px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.def), x + 76, oy + 71);
  // keyword
  if (card.keyword) {
    ctx.fillStyle = suit.dark;
    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.keyword, x + w / 2, oy + 90);
  }
  // pattern ribbon
  const ribY = oy + faceH - 26;
  fillRound(ctx, x + 7, ribY, w - 34, 17, 5, pattern.color, null);
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pattern.name, x + 7 + (w - 34) / 2, ribY + 9);
  drawSuitIcon(ctx, suit.shape, x + w - 14, ribY + 9, 16, suit.color, suit.dark);
  ctx.restore();
}

export function drawRelicCard(ctx, relic, x, y, w, h, opts = {}) {
  const { hover = false, drafted = false } = opts;
  ctx.save();
  ctx.shadowColor = hover ? 'rgba(244, 182, 63, 0.95)' : 'rgba(23, 50, 74, 0.28)';
  ctx.shadowBlur = hover ? 20 : 10;
  ctx.shadowOffsetY = hover ? 2 : 4;
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#fffef8');
  bg.addColorStop(0.6, '#fff5dd');
  bg.addColorStop(1, '#f7e1b5');
  fillRound(ctx, x, y, w, h, 12, bg, hover ? '#e85d4a' : '#c98a16', hover ? 4 : 3);
  ctx.shadowColor = 'transparent';
  // top band
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.fillStyle = '#f4b63f';
  ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + 72, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawRelicIcon(ctx, relic.icon, x + w / 2, y + 66, 58, '#e0a52e', '#7a4f08');
  ctx.fillStyle = '#17324a';
  ctx.font = `bold 18px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(relic.name, x + w / 2, y + 112);
  ctx.fillStyle = '#3e5b70';
  ctx.font = `15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  wrapText(ctx, relic.text, x + w / 2, y + 134, w - 22, 18, 3);
  // draft ribbon
  fillRound(ctx, x + 18, y + h - 26, w - 36, 20, 7, drafted ? '#128a63' : hover ? '#e85d4a' : '#17324a', null);
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(drafted ? 'DRAFTED' : hover ? 'CLICK TO DRAFT' : 'DRAFT RELIC', x + w / 2, y + h - 15);
  ctx.restore();
}
