// The 1024x640 renderer: title, live table, VICTORY draft, DEFEAT, plus hit regions for mouse
// and keyboard play. All art is drawn from the game's own modules; no network or image files.

import { VIEW, COLORS, LAYOUT, FONT_UI, FONT_DISPLAY, RULES } from './config.js';
import { cardById } from './cards.js';
import { rivalByIndex } from './rivals.js';
import { charterById } from './charters.js';
import { relicById } from './relics.js';
import { LANES, SUIT_BY_ID } from './suits.js';
import {
  drawBackground, drawRivalCharacter, drawHeroCharacter, drawPortraitChip, drawGateWheel,
  drawLockGateIcon, drawOilDrop, drawRelicIcon, drawSunburst, drawConfetti, drawSuitIcon,
  roundRect, fillRound, drawSun,
} from './scene.js';
import { drawCardFace, drawLiftedCard, drawIntentCard, drawRelicCard, wrapText } from './cards-render.js';
import {
  cardCurDef, cardMaxDef, isFlooded, flowValue, previewStrike, previewIncoming, intentValue,
  gateCost, nextClosedGate, cardInst,
} from './engine.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_TABLE = 'table';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_DEFEAT = 'defeat';

function setFont(ctx, size, weight = 'bold', display = false) {
  ctx.font = `${weight} ${size}px ${display ? FONT_DISPLAY : FONT_UI}`;
}

function text(ctx, str, x, y, size, color, opts = {}) {
  const { weight = 'bold', align = 'left', baseline = 'alphabetic', display = false, stroke = null, strokeWidth = 0, maxWidth = null } = opts;
  ctx.save();
  let s = size;
  setFont(ctx, s, weight, display);
  if (maxWidth) {
    while (ctx.measureText(str).width > maxWidth && s > 10) {
      s -= 0.5;
      setFont(ctx, s, weight, display);
    }
  }
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
  return s;
}

function pill(ctx, x, y, w, h, fill, stroke, label, labelColor, size = 14) {
  fillRound(ctx, x, y, w, h, h / 2, fill, stroke, 1.5);
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, labelColor, { align: 'center', baseline: 'middle' });
}

function prettyIntent(state, intent) {
  if (!intent) return '—';
  const value = intentValue(state, intent);
  if (intent.mode === 'STRIKE') return `Strike ${LANES[intent.lane].short} ${value}`;
  if (intent.mode === 'GUARD') return `Guard ${LANES[intent.lane].short} ${value}`;
  return `Close ${LANES[intent.lane].short} gate`;
}

function counterVerb(state) {
  const intent = state.rival.next;
  if (!intent) return '—';
  if (intent.mode === 'STRIKE') return 'GUARD or +DEF';
  if (intent.mode === 'GUARD') return 'break it or race';
  return 'race or re-open';
}

function computeHeadline(state, view) {
  if (view.headline) return view.headline;
  const ui = view.ui ?? {};
  if (ui.preview && (ui.drag || ui.hoverPreview)) {
    const card = cardById(ui.drag?.cardId ?? ui.hoverPreview.cardId);
    const short = card.name.split(' ').slice(1).join(' ').toUpperCase() || card.name.toUpperCase();
    const inc = previewIncoming(state).net;
    if (inc > 0) return `PLAY ${short} ${ui.preview.total} OR LOSE ${inc} KEEP`;
    return `PLAY ${short} ${ui.preview.total} — ${ui.preview.keepDamage} TO KEEP`;
  }
  const inc = previewIncoming(state);
  if (inc.net > 0) return `GUARD ${LANES[inc.lane].short.toUpperCase()} ${inc.net} OR LOSE ${inc.net} KEEP`;
  if (state.player.orderChosen) return 'ORDER SET — PLAY CARDS OR END TURN';
  return 'BUY 1 ORDER, PLAY CARDS, END TURN';
}

function handLayout(count) {
  const w = LAYOUT.handCard.w;
  const h = LAYOUT.handCard.h;
  const y = LAYOUT.handCard.y;
  if (count <= 0) return [];
  const span = 592;
  const step = count === 1 ? 0 : Math.min(108, (span - w) / (count - 1));
  const total = (count - 1) * step + w;
  const x0 = 220 + (span - total) / 2;
  const center = (count - 1) / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + i * step,
    y: y + Math.abs(i - center) ** 2 * 0.9,
    w,
    h,
    rot: ((i - center) * 1.8 * Math.PI) / 180,
  }));
}

function drawButton(ctx, x, y, w, h, label, sub, opts = {}) {
  const { fill = '#e85d4a', fill2 = '#c94332', hover = false, disabled = false, border = '#17324a', textColor = '#fffaf0' } = opts;
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.55;
  ctx.shadowColor = hover ? 'rgba(244, 182, 63, 0.9)' : 'rgba(23, 50, 74, 0.28)';
  ctx.shadowBlur = hover ? 18 : 10;
  ctx.shadowOffsetY = hover ? 2 : 4;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, fill);
  grad.addColorStop(1, fill2);
  fillRound(ctx, x, y, w, h, 16, grad, border, 3);
  ctx.shadowColor = 'transparent';
  if (hover) {
    fillRound(ctx, x + 4, y + 4, w - 8, h - 8, 12, null, '#ffe39a', 2);
  }
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 6 : 0), Math.min(34, h * 0.44), textColor, { align: 'center', baseline: 'middle', stroke: 'rgba(23,50,74,0.65)', strokeWidth: 3 });
  if (sub) text(ctx, sub, x + w / 2, y + h - 13, 14, '#ffe9b0', { align: 'center', baseline: 'middle' });
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let dpr = 1;
  let hitRegions = [];

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(VIEW.width * dpr);
    canvas.height = Math.round(VIEW.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  }

  function addHit(region) {
    hitRegions.push(region);
  }

  function hitTest(x, y) {
    for (let i = hitRegions.length - 1; i >= 0; i -= 1) {
      const r = hitRegions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  function draw(state, view = {}) {
    hitRegions = [];
    ctx.save();
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    const screen = view.screen ?? SCREEN_TITLE;
    if (screen === SCREEN_TITLE) drawTitle(view);
    else if (screen === SCREEN_VICTORY) drawVictory(state, view);
    else if (screen === SCREEN_DEFEAT) drawDefeat(state, view);
    else drawTable(state, view);
    ctx.restore();
  }

  // ------------------------------------------------------------------ TITLE

  function drawTitle(view = {}) {
    const now = view.ui?.time ?? 0;
    drawBackground(ctx, now, 'dawn');
    // warm veil for title readability
    const veil = ctx.createLinearGradient(0, 0, 0, 640);
    veil.addColorStop(0, 'rgba(255, 246, 220, 0.18)');
    veil.addColorStop(0.55, 'rgba(255, 246, 220, 0.38)');
    veil.addColorStop(1, 'rgba(255, 246, 220, 0.72)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, 1024, 640);
    // title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `bold 132px ${FONT_DISPLAY}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 16;
    ctx.strokeText('SUNLOCK', 512, 152);
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 8;
    ctx.strokeText('SUNLOCK', 512, 152);
    const tg = ctx.createLinearGradient(0, 60, 0, 160);
    tg.addColorStop(0, '#ffe27a');
    tg.addColorStop(0.55, '#f4b63f');
    tg.addColorStop(1, '#e85d4a');
    ctx.fillStyle = tg;
    ctx.fillText('SUNLOCK', 512, 152);
    ctx.font = `bold 58px ${FONT_DISPLAY}`;
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 10;
    ctx.strokeText('S T A I R C A S E', 512, 214);
    ctx.fillStyle = '#17324a';
    ctx.fillText('S T A I R C A S E', 512, 214);
    ctx.restore();
    // ribbon
    fillRound(ctx, 262, 228, 500, 30, 15, '#17324a', '#f4b63f', 2);
    text(ctx, 'A DAWN LOCK-KEEPER CARD DUEL', 512, 244, 18, '#ffe39a', { align: 'center', baseline: 'middle' });
    // mechanic sentence
    text(ctx, 'Open a gate. Flood the lane.', 512, 282, 32, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 6, maxWidth: 900 });
    text(ctx, 'Every card downstream gains FLOW +3.', 512, 318, 32, '#b43a2c', { align: 'center', stroke: '#fffaf0', strokeWidth: 6, maxWidth: 940 });
    // hero and rival art
    drawHeroCharacter(ctx, 84, 330, 230, 250, 'cheer', now);
    drawRivalCharacter(ctx, rivalByIndex(0), 710, 330, 230, 250, 'idle', now);
    // play button
    const hoverPlay = view.ui?.hoverButton === 'play';
    drawButton(ctx, 392, 366, 240, 72, 'PLAY', 'Click or press Enter', { hover: hoverPlay, fill: '#f4a63f', fill2: '#e85d4a' });
    addHit({ id: 'play', x: 392, y: 366, w: 240, h: 72 });
    // counts line
    fillRound(ctx, 190, 584, 644, 36, 18, 'rgba(23, 50, 74, 0.88)', '#f4b63f', 2);
    text(ctx, '144 cards  •  12 captains  •  36 charters  •  24 relics  •  5 suits', 512, 603, 20, '#fff3c4', { align: 'center', baseline: 'middle', maxWidth: 620 });
    // small tag
    text(ctx, '3 locks  ·  3 priced orders  ·  NEXT / THEN shown face-up', 512, 566, 18, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 4 });
  }

  // ------------------------------------------------------------------ TABLE

  function drawTable(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    drawBackground(ctx, now, 'dawn');
    // soft readability veil over the table
    const veil = ctx.createLinearGradient(0, 0, 0, 640);
    veil.addColorStop(0, 'rgba(255, 250, 240, 0.25)');
    veil.addColorStop(0.4, 'rgba(255, 250, 240, 0.35)');
    veil.addColorStop(1, 'rgba(255, 250, 240, 0.55)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, 1024, 640);
    drawTopBar(state, view);
    drawRivalZone(state, view);
    drawBoard(state, view);
    drawChainStrip(state, view);
    drawOrders(state, view);
    drawHandZone(state, view);
    drawOverlays(state, view);
  }

  function drawTopBar(state, view) {
    const ui = view.ui ?? {};
    const rival = rivalByIndex(state.rivalIndex);
    const bar = ctx.createLinearGradient(0, 0, 0, 48);
    bar.addColorStop(0, 'rgba(255, 252, 244, 0.98)');
    bar.addColorStop(1, 'rgba(255, 244, 222, 0.96)');
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, 1024, 48);
    ctx.strokeStyle = 'rgba(23, 50, 74, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.lineTo(1024, 48);
    ctx.stroke();
    drawPortraitChip(ctx, 8, 4, 40, rival);
    text(ctx, rival.name, 56, 24, 20, '#17324a', { maxWidth: 190 });
    text(ctx, rival.title, 56, 41, 14, '#3e5b70', { weight: 'normal', maxWidth: 200 });
    const headline = computeHeadline(state, view);
    const danger = headline.includes('LOSE');
    text(ctx, headline, 512, 32, 28, danger ? '#b43a2c' : '#17324a', { align: 'center', maxWidth: 520, stroke: 'rgba(255,250,240,0.9)', strokeWidth: 4 });
    text(ctx, `DECK ${state.player.deck.length}  •  DISCARD ${state.player.discard.length}`, 1014, 22, 18, '#17324a', { align: 'right' });
    text(ctx, `TURN ${state.turn}  •  CHAIN ×${state.player.chain}`, 1014, 40, 14, '#3e5b70', { align: 'right', weight: 'normal' });
  }

  function drawRivalZone(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    const rival = rivalByIndex(state.rivalIndex);
    // soft panel behind the acting rival
    fillRound(ctx, 14, 52, 996, 160, 16, 'rgba(255, 250, 240, 0.58)', 'rgba(23, 50, 74, 0.12)', 1.5);
    const incoming = previewIncoming(state);
    const mood = state.rival.next?.mode === 'GUARD' ? 'guard' : incoming.net > 0 ? 'strike' : 'idle';
    drawRivalCharacter(ctx, rival, 44, 46, 174, 168, mood, now);
    // NEXT / THEN cards
    if (state.rival.next) {
      drawIntentCard(ctx, cardById(state.rival.next.cardId), LAYOUT.rivalNext.x, LAYOUT.rivalNext.y, LAYOUT.rivalNext.w, LAYOUT.rivalNext.h, state.rival.next, state, 'NEXT');
    } else {
      fillRound(ctx, LAYOUT.rivalNext.x, LAYOUT.rivalNext.y, LAYOUT.rivalNext.w, LAYOUT.rivalNext.h, 10, 'rgba(255,250,240,0.7)', '#3e5b70', 2);
      text(ctx, 'NO NEXT', LAYOUT.rivalNext.x + 55, LAYOUT.rivalNext.y + 70, 15, '#3e5b70', { align: 'center', baseline: 'middle' });
    }
    if (state.rival.then) {
      drawIntentCard(ctx, cardById(state.rival.then.cardId), LAYOUT.rivalThen.x, LAYOUT.rivalThen.y, LAYOUT.rivalThen.w, LAYOUT.rivalThen.h, state.rival.then, state, 'THEN');
    } else {
      fillRound(ctx, LAYOUT.rivalThen.x, LAYOUT.rivalThen.y, LAYOUT.rivalThen.w, LAYOUT.rivalThen.h, 10, 'rgba(255,250,240,0.7)', '#3e5b70', 2);
      text(ctx, 'NO THEN', LAYOUT.rivalThen.x + 55, LAYOUT.rivalThen.y + 70, 15, '#3e5b70', { align: 'center', baseline: 'middle' });
    }
    // intent banner
    const banner = `NEXT ${prettyIntent(state, state.rival.next)}  ·  THEN ${prettyIntent(state, state.rival.then)}  ·  COUNTER: ${counterVerb(state)}`;
    fillRound(ctx, LAYOUT.rivalBanner.x, LAYOUT.rivalBanner.y, LAYOUT.rivalBanner.w, LAYOUT.rivalBanner.h, 9, 'rgba(23, 50, 74, 0.94)', '#f4b63f', 1.5);
    text(ctx, banner, LAYOUT.rivalBanner.x + LAYOUT.rivalBanner.w / 2, LAYOUT.rivalBanner.y + 13, 16, '#fff3c4', { align: 'center', baseline: 'middle', maxWidth: LAYOUT.rivalBanner.w - 16 });
    // rival life
    text(ctx, 'RIVAL KEEP', 1014, 60, 14, '#3e5b70', { align: 'right' });
    text(ctx, String(state.rival.keep), 1014, 112, 64, state.rival.keep <= 10 ? '#b43a2c' : '#17324a', { align: 'right' });
    // incoming
    text(ctx, 'INCOMING', 1014, 142, 14, '#b43a2c', { align: 'right' });
    const raw = state.rival.next?.mode === 'STRIKE' ? incoming.raw : 0;
    text(ctx, String(raw), 1014, 186, 48, '#d93a2f', { align: 'right' });
    if (state.rival.next?.mode === 'STRIKE') {
      const netText = incoming.net > 0 ? `→ ${incoming.net} KEEP` : '→ BLOCKED';
      text(ctx, netText, 1014, 205, 14, incoming.net > 0 ? '#b43a2c' : '#128a63', { align: 'right' });
    }
  }

  function drawBoard(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    const flow = flowValue(state);
    const incoming = previewIncoming(state);
    LAYOUT.lanes.forEach((lane, index) => {
      const flooded = isFlooded(state, index);
      const open = state.gates[index];
      // lane panel
      const grad = ctx.createLinearGradient(0, 214, 0, 382);
      if (flooded) {
        grad.addColorStop(0, 'rgba(216, 249, 250, 0.94)');
        grad.addColorStop(1, 'rgba(116, 214, 228, 0.86)');
      } else {
        grad.addColorStop(0, 'rgba(255, 250, 240, 0.94)');
        grad.addColorStop(1, 'rgba(248, 228, 190, 0.88)');
      }
      fillRound(ctx, lane.x, 214, lane.w, 168, 16, grad, flooded ? '#1a97b0' : '#c79f6a', 2.5);
      // wave lines in flooded lanes
      if (flooded) {
        ctx.save();
        roundRect(ctx, lane.x, 214, lane.w, 168, 16);
        ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k += 1) {
          const wy = 250 + k * 34;
          const shift = Math.sin(now * 1.2 + k + index) * 8;
          ctx.beginPath();
          ctx.moveTo(lane.x - 10 + shift, wy);
          ctx.quadraticCurveTo(lane.x + lane.w * 0.3 + shift, wy - 7, lane.x + lane.w * 0.55 + shift, wy);
          ctx.quadraticCurveTo(lane.x + lane.w * 0.8 + shift, wy + 7, lane.x + lane.w + 10 + shift, wy);
          ctx.stroke();
        }
        ctx.restore();
      }
      // lane header
      const isTarget = incoming.lane === index && state.rival.next?.mode === 'STRIKE';
      drawLockGateIcon(ctx, lane.headerX + 11, 226, 22, open, open ? '#128a63' : '#3e5b70');
      addHit({ id: 'gateHeader', lane: index, x: lane.headerX, y: 214, w: 28, h: 26 });
      const nameSize = 20;
      const laneLabel = LANES[index].short.toUpperCase();
      text(ctx, laneLabel, lane.headerX + 27, 233, nameSize, '#17324a');
      setFont(ctx, nameSize);
      const nameW = ctx.measureText(laneLabel).width;
      const statusText = open ? `OPEN · +${flow}` : flooded ? `FLOODED · +${flow}` : 'GATE SHUT';
      const statusW = Math.max(74, statusText.length * 7.2 + 14);
      const sx = lane.headerX + 27 + nameW + 7;
      if (sx + statusW <= lane.x + lane.w - 4) {
        pill(ctx, sx, 216, statusW, 20, open ? '#128a63' : flooded ? '#1677d2' : '#8a6a3a', '#fffaf0', statusText, '#fffaf0', 14);
      }
      if (isTarget) {
        roundRect(ctx, lane.x + 2, 214, lane.w - 4, 168, 14);
        ctx.strokeStyle = 'rgba(217, 58, 47, 0.9)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // rival card slot
      const rInst = state.rival.lanes[index];
      if (rInst) {
        const rc = cardById(rInst.cardId);
        const cur = cardCurDef(state, 'rival', index);
        drawCardFace(ctx, rc, lane.rivalCardX, LAYOUT.card.y, LAYOUT.card.w, LAYOUT.card.h, {
          flooded,
          defValue: cur,
          damage: rInst.dmg,
          highlight: ui.dragLane === index && !!ui.drag,
        });
      } else {
        fillRound(ctx, lane.rivalCardX, LAYOUT.card.y, LAYOUT.card.w, LAYOUT.card.h, 10, 'rgba(255,250,240,0.35)', 'rgba(23,50,74,0.35)', 2);
        ctx.save();
        ctx.setLineDash([6, 5]);
        roundRect(ctx, lane.rivalCardX + 5, LAYOUT.card.y + 5, LAYOUT.card.w - 10, LAYOUT.card.h - 10, 8);
        ctx.strokeStyle = 'rgba(23,50,74,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        text(ctx, 'RIVAL', lane.rivalCardX + 48, LAYOUT.card.y + 62, 14, 'rgba(23,50,74,0.55)', { align: 'center', baseline: 'middle' });
        text(ctx, 'GUARD', lane.rivalCardX + 48, LAYOUT.card.y + 80, 14, 'rgba(23,50,74,0.55)', { align: 'center', baseline: 'middle' });
      }
      // player card slot
      const pInst = state.player.lanes[index];
      if (pInst) {
        const pc = cardById(pInst.cardId);
        const cur = cardCurDef(state, 'player', index);
        drawCardFace(ctx, pc, lane.playerCardX, LAYOUT.card.y, LAYOUT.card.w, LAYOUT.card.h, {
          flooded,
          defValue: cur,
          damage: pInst.dmg,
          highlight: ui.hoverLane === index && !!ui.selectedCard,
        });
      } else {
        const ghostHere = (ui.drag && ui.dragLane === index) || (ui.hoverPreview && ui.hoverPreview.lane === index);
        if (!ghostHere) {
          fillRound(ctx, lane.playerCardX, LAYOUT.card.y, LAYOUT.card.w, LAYOUT.card.h, 10, 'rgba(255,250,240,0.35)', 'rgba(23,50,74,0.35)', 2);
          ctx.save();
          ctx.setLineDash([6, 5]);
          roundRect(ctx, lane.playerCardX + 5, LAYOUT.card.y + 5, LAYOUT.card.w - 10, LAYOUT.card.h - 10, 8);
          ctx.strokeStyle = 'rgba(23,50,74,0.35)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
          text(ctx, 'YOUR', lane.playerCardX + 48, LAYOUT.card.y + 62, 14, 'rgba(23,50,74,0.55)', { align: 'center', baseline: 'middle' });
          text(ctx, 'GUARD', lane.playerCardX + 48, LAYOUT.card.y + 80, 14, 'rgba(23,50,74,0.55)', { align: 'center', baseline: 'middle' });
        }
      }
      addHit({ id: 'lane', lane: index, x: lane.x, y: 214, w: lane.w, h: 168 });
    });
    // central brass gate wheel in the Barge lane
    drawGateWheel(ctx, LAYOUT.gate.x + LAYOUT.gate.size / 2, LAYOUT.gate.y + LAYOUT.gate.size / 2, LAYOUT.gate.size / 2, state.gates[1], flow, now);
    addHit({ id: 'gate', lane: 1, x: LAYOUT.gate.x, y: LAYOUT.gate.y, w: LAYOUT.gate.size, h: LAYOUT.gate.size });
    // click hint on the wheel
    const nextGate = nextClosedGate(state);
    if (nextGate !== -1) {
      const cost = gateCost(state, nextGate);
      fillRound(ctx, 500, 362, 132, 20, 10, 'rgba(23,50,74,0.86)', '#f4b63f', 1.2);
      text(ctx, `CLICK: OPEN ${LANES[nextGate].short.toUpperCase()} ${cost} OIL`, 566, 373, 14, '#ffe39a', { align: 'center', baseline: 'middle', maxWidth: 124 });
    }
  }

  function drawChainStrip(state, view) {
    const ui = view.ui ?? {};
    fillRound(ctx, LAYOUT.chain.x, LAYOUT.chain.y, LAYOUT.chain.w, LAYOUT.chain.h, 8, '#17324a', '#f4b63f', 1.5);
    let arithmetic = 'PICK A CARD TO SEE THE STRIKE ARITHMETIC';
    if (ui.preview) arithmetic = ui.preview.arithmetic;
    else if (state.lastStrike) arithmetic = state.lastStrike.arithmetic;
    text(ctx, arithmetic, 178, 401, 24, '#ffe39a', { maxWidth: 540 });
    text(ctx, 'WHEEL Reed→Heron→Lamp→Key→Bell→Reed', 1002, 400, 14, '#b8f0f4', { align: 'right' });
  }

  function drawOrders(state, view) {
    const ui = view.ui ?? {};
    const { x, y, w, h, gap } = LAYOUT.orderButton;
    state.player.orders.forEach((order, i) => {
      const ox = x + i * (w + gap);
      const charter = charterById(order.charterId);
      const chosen = order.chosen;
      const affordable = charter.cost <= state.player.oil;
      const disabled = state.player.orderChosen && !chosen;
      const hover = ui.hoverOrder === i && !disabled;
      const dim = disabled || !affordable;
      ctx.save();
      if (dim) ctx.globalAlpha = 0.62;
      ctx.shadowColor = chosen ? 'rgba(18, 138, 99, 0.5)' : hover ? 'rgba(244, 182, 63, 0.85)' : 'rgba(23, 50, 74, 0.2)';
      ctx.shadowBlur = chosen || hover ? 14 : 6;
      ctx.shadowOffsetY = 2;
      const grad = ctx.createLinearGradient(ox, y, ox, y + h);
      if (chosen) {
        grad.addColorStop(0, '#fff3c8');
        grad.addColorStop(1, '#f7d98a');
      } else {
        grad.addColorStop(0, '#fffdf7');
        grad.addColorStop(1, '#fbeed4');
      }
      fillRound(ctx, ox, y, w, h, 12, grad, chosen ? '#128a63' : hover ? '#e85d4a' : '#17324a', chosen ? 3.5 : 2.2);
      ctx.shadowColor = 'transparent';
      // number badge
      ctx.beginPath();
      ctx.arc(ox + 22, y + h / 2, 15, 0, Math.PI * 2);
      ctx.fillStyle = chosen ? '#128a63' : '#17324a';
      ctx.fill();
      ctx.strokeStyle = '#f4b63f';
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, String(i + 1), ox + 22, y + h / 2 + 1, 18, '#fff3c4', { align: 'center', baseline: 'middle' });
      const line1 = `${charter.cost} OIL  ·  ${charter.short}`;
      text(ctx, line1, ox + 44, y + 21, 16, !affordable && !chosen ? '#b43a2c' : '#17324a', { maxWidth: chosen ? w - 82 : w - 52 });
      const line2 = `Refuse: ${charter.refusalShort}`;
      text(ctx, line2, ox + 44, y + 42, 14, chosen ? '#0b6b4d' : !affordable ? '#b43a2c' : '#3e5b70', { maxWidth: w - 52 });
      if (chosen) {
        ctx.beginPath();
        ctx.arc(ox + w - 18, y + 15, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#128a63';
        ctx.fill();
        ctx.strokeStyle = '#fffaf0';
        ctx.lineWidth = 2;
        ctx.stroke();
        text(ctx, '✓', ox + w - 18, y + 16, 14, '#fffaf0', { align: 'center', baseline: 'middle' });
      }
      ctx.restore();
      addHit({ id: 'order', index: i, x: ox, y, w, h });
    });
  }

  function drawHandZone(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    const grad = ctx.createLinearGradient(0, 468, 0, 640);
    grad.addColorStop(0, 'rgba(255, 250, 240, 0.62)');
    grad.addColorStop(0.35, 'rgba(255, 250, 240, 0.88)');
    grad.addColorStop(1, 'rgba(255, 247, 230, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 468, 1024, 172);
    ctx.strokeStyle = 'rgba(23, 50, 74, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 468);
    ctx.lineTo(1024, 468);
    ctx.stroke();
    // player keep
    text(ctx, 'YOUR KEEP', 22, 488, 14, '#3e5b70');
    text(ctx, String(state.player.keep), 22, 540, 64, state.player.keep <= 10 ? '#b43a2c' : '#17324a');
    text(ctx, `/${state.player.maxKeep}`, 94, 540, 18, '#3e5b70');
    // oil
    text(ctx, 'OIL', 132, 494, 14, '#3e5b70');
    text(ctx, String(state.player.oil), 132, 536, 40, state.player.oil === 0 ? '#b43a2c' : '#17324a');
    drawOilDrop(ctx, 184, 522, 28, '#e0a52e', '#8f5a0c');
    // relics
    text(ctx, 'RELICS', 16, 580, 14, '#3e5b70');
    const relics = state.player.relics.map(relicById).filter(Boolean);
    const shown = relics.slice(0, 2);
    shown.forEach((relic, i) => {
      const ry = LAYOUT.relicRow.y + i * (LAYOUT.relicRow.h + LAYOUT.relicRow.gap);
      fillRound(ctx, LAYOUT.relicRow.x, ry, LAYOUT.relicRow.w, LAYOUT.relicRow.h, 8, '#fff0c2', '#c98a16', 1.5);
      drawRelicIcon(ctx, relic.icon, LAYOUT.relicRow.x + 15, ry + 12, 18, '#d99a22', '#7a4f08');
      let label = relic.name;
      if (i === 1 && relics.length > 2) label = `${relic.name} +${relics.length - 2}`;
      text(ctx, label, LAYOUT.relicRow.x + 28, ry + 16, 14, '#17324a', { maxWidth: LAYOUT.relicRow.w - 32 });
    });
    // hand cards
    const layout = handLayout(state.player.hand.length);
    layout.forEach((slot, i) => {
      const cardId = state.player.hand[i];
      const card = cardById(cardId);
      const isDragging = ui.drag && ui.drag.cardId === cardId;
      const isHover = ui.hoverCard === i || (ui.lifted && ui.lifted.cardId === cardId);
      const cx = slot.x + slot.w / 2;
      const cy = slot.y + slot.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(slot.rot);
      drawCardFace(ctx, card, -slot.w / 2, -slot.h / 2, slot.w, slot.h, {
        highlight: isHover,
        selected: ui.selectedCard === i,
        dim: isDragging || card.cost > state.player.oil,
        flooded: isHover && ui.preview?.flooded,
      });
      ctx.restore();
      addHit({ id: 'hand', index: i, cardId, x: slot.x, y: slot.y, w: slot.w, h: slot.h });
    });
    // END TURN
    const hoverEnd = ui.hoverButton === 'endTurn';
    drawButton(ctx, LAYOUT.endTurn.x, LAYOUT.endTurn.y, LAYOUT.endTurn.w, LAYOUT.endTurn.h, 'END TURN', 'E', { hover: hoverEnd });
    addHit({ id: 'endTurn', x: LAYOUT.endTurn.x, y: LAYOUT.endTurn.y, w: LAYOUT.endTurn.w, h: LAYOUT.endTurn.h });
  }

  function drawOverlays(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    const incoming = previewIncoming(state);
    // incoming targeting dashed line from INCOMING numeral to target lane
    if (state.rival.next?.mode === 'STRIKE' && incoming.lane !== null) {
      const lane = LAYOUT.lanes[incoming.lane];
      const tx = lane.playerCardX + 48;
      const ty = 300;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([9, 7]);
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.9)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(892, 166);
      ctx.quadraticCurveTo((892 + tx) / 2, 205, tx, ty - 10);
      ctx.stroke();
      ctx.strokeStyle = '#d93a2f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(892, 166);
      ctx.quadraticCurveTo((892 + tx) / 2, 205, tx, ty - 10);
      ctx.stroke();
      ctx.setLineDash([]);
      // arrowhead
      const angle = Math.atan2(ty - 10 - 205, tx - (892 + tx) / 2);
      ctx.fillStyle = '#d93a2f';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - Math.cos(angle - 0.5) * 16, ty - Math.sin(angle - 0.5) * 16);
      ctx.lineTo(tx - Math.cos(angle + 0.5) * 16, ty - Math.sin(angle + 0.5) * 16);
      ctx.closePath();
      ctx.fill();
      // target ring on player slot if empty
      if (!state.player.lanes[incoming.lane]) {
        roundRect(ctx, lane.playerCardX - 3, LAYOUT.card.y - 3, LAYOUT.card.w + 6, LAYOUT.card.h + 6, 12);
        ctx.strokeStyle = 'rgba(217, 58, 47, 0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();
        fillRound(ctx, lane.playerCardX + 8, LAYOUT.card.y + 8, 80, 22, 8, 'rgba(217, 58, 47, 0.92)', '#fffaf0', 1.2);
        text(ctx, `HIT ${incoming.net}`, lane.playerCardX + 48, LAYOUT.card.y + 20, 14, '#fffaf0', { align: 'center', baseline: 'middle' });
      }
      ctx.restore();
    }
    // lifted / dragged card (also shown on plain hover so a card enlarges before you drag it)
    const drag = ui.drag || ui.hoverPreview || null;
    const lifted = ui.lifted || (ui.drag
      ? { x: Math.max(4, Math.min(860, (ui.dragPos?.x ?? 400) - 80)), y: Math.max(226, Math.min(400, (ui.dragPos?.y ?? 360) - 112)), w: 160, h: 224 }
      : ui.hoverPreview ? { x: 4, y: 238, w: 160, h: 224 } : null);
    if (drag && lifted) {
      const card = cardById(drag.cardId);
      const preview = ui.preview ?? previewStrike(state, drag.cardId, drag.lane);
      // snap ghost at target player slot
      if (drag.lane !== null && drag.lane !== undefined) {
        const lane = LAYOUT.lanes[drag.lane];
        drawCardFace(ctx, card, lane.playerCardX, LAYOUT.card.y, LAYOUT.card.w, LAYOUT.card.h, { ghost: true });
        // arrow from lifted card to rival guard or lane
        const targetX = lane.rivalCardX + 48;
        const targetY = state.rival.lanes[drag.lane] ? LAYOUT.card.y + 26 : LAYOUT.card.y + 110;
        const startX = lifted.x + lifted.w;
        const startY = lifted.y + lifted.h * 0.34;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.95)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + targetX) / 2, startY - 28, targetX - 14, targetY);
        ctx.stroke();
        ctx.strokeStyle = '#e85d4a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + targetX) / 2, startY - 28, targetX - 14, targetY);
        ctx.stroke();
        const ang = Math.atan2(targetY - (startY - 28), targetX - 14 - (startX + targetX) / 2);
        ctx.fillStyle = '#e85d4a';
        ctx.beginPath();
        ctx.moveTo(targetX, targetY);
        ctx.lineTo(targetX - Math.cos(ang - 0.45) * 18, targetY - Math.sin(ang - 0.45) * 18);
        ctx.lineTo(targetX - Math.cos(ang + 0.45) * 18, targetY - Math.sin(ang + 0.45) * 18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        // preview badge on the target rival card (keeps the lane header clear)
        if (state.rival.lanes[drag.lane]) {
          const badgeX = lane.rivalCardX + 4;
          const badgeY = LAYOUT.card.y + LAYOUT.card.h - 34;
          const badgeW = LAYOUT.card.w - 8;
          fillRound(ctx, badgeX, badgeY, badgeW, 30, 7, preview.breakGuard ? 'rgba(217, 58, 47, 0.95)' : 'rgba(23, 50, 74, 0.95)', '#fffaf0', 1.5);
          text(ctx, preview.breakGuard ? `BREAK ${preview.guardDef}` : `GUARD -${preview.guardDamage}`, badgeX + badgeW / 2, badgeY + 10, 14, '#fffaf0', { align: 'center', baseline: 'middle' });
          text(ctx, preview.breakGuard ? `KEEP -${preview.keepDamage}` : `HIT ${preview.total}`, badgeX + badgeW / 2, badgeY + 23, 14, '#fffaf0', { align: 'center', baseline: 'middle' });
        }
        // keep damage floater near rival life (left of the numeral, clear of the label)
        if (preview.keepDamage > 0) {
          fillRound(ctx, 808, 76, 100, 30, 10, '#d93a2f', '#fffaf0', 2);
          text(ctx, `-${preview.keepDamage} KEEP`, 858, 92, 16, '#fffaf0', { align: 'center', baseline: 'middle' });
        }
      }
      // lifted card
      drawLiftedCard(ctx, card, lifted.x, lifted.y, lifted.w, lifted.h, {
        flooded: preview.flooded,
        flow: flowValue(state),
        preview,
        incoming: incoming.net,
      });
      // chain pop badge
      if (ui.chainPop) {
        const cp = ui.chainPop;
        const bx = lifted.x + 2;
        const by = lifted.y - 28;
        fillRound(ctx, bx, by, 148, 28, 14, '#f4b63f', '#17324a', 2.5);
        text(ctx, `CHAIN ×${cp.chain}  +${cp.bonus}`, bx + 74, by + 15, 18, '#17324a', { align: 'center', baseline: 'middle' });
      }
    } else if (ui.chainPop && state.player.chain > 0) {
      fillRound(ctx, 452, 246, 124, 26, 13, '#f4b63f', '#17324a', 2);
      text(ctx, `CHAIN ×${state.player.chain}`, 514, 260, 17, '#17324a', { align: 'center', baseline: 'middle' });
    }
    // selected card hint
    if (ui.selectedCard !== null && ui.selectedCard !== undefined && !drag) {
      const cardId = state.player.hand[ui.selectedCard];
      if (cardId !== undefined) {
        const card = cardById(cardId);
        fillRound(ctx, 240, 520, 300, 34, 12, 'rgba(23,50,74,0.9)', '#f4b63f', 1.5);
        text(ctx, `SELECTED: ${card.name} — CLICK A LANE OR DRAG`, 390, 538, 14, '#fff3c4', { align: 'center', baseline: 'middle', maxWidth: 288 });
      }
    }
    // floating combat text
    if (view.fx?.floaters?.length) {
      for (const f of view.fx.floaters) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
        text(ctx, f.text, f.x, f.y - (1 - f.life) * 34, f.size ?? 24, f.color ?? '#d93a2f', { align: 'center', stroke: '#fffaf0', strokeWidth: 5 });
        ctx.restore();
      }
    }
  }

  // ------------------------------------------------------------------ VICTORY

  function drawVictory(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    drawBackground(ctx, now, 'victory');
    drawSunburst(ctx, 512, 300, 760, 28, now, 0.28);
    drawConfetti(ctx, now, 80);
    const veil = ctx.createLinearGradient(0, 0, 0, 640);
    veil.addColorStop(0, 'rgba(255, 249, 230, 0.22)');
    veil.addColorStop(0.5, 'rgba(255, 249, 230, 0.42)');
    veil.addColorStop(1, 'rgba(255, 249, 230, 0.72)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, 1024, 640);
    // VICTORY word
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `bold 112px ${FONT_DISPLAY}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 14;
    ctx.strokeText('VICTORY', 512, 112);
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 7;
    ctx.strokeText('VICTORY', 512, 112);
    const vg = ctx.createLinearGradient(0, 20, 0, 120);
    vg.addColorStop(0, '#ffe27a');
    vg.addColorStop(0.55, '#f4b63f');
    vg.addColorStop(1, '#e85d4a');
    ctx.fillStyle = vg;
    ctx.fillText('VICTORY', 512, 112);
    ctx.restore();
    const rival = rivalByIndex(state.rivalIndex);
    text(ctx, `${rival.name.toUpperCase()} YIELDS THE LOCK`, 512, 150, 24, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 5, maxWidth: 860 });
    // hero flourish
    drawHeroCharacter(ctx, 44, 170, 230, 250, 'cheer', now);
    // stats block
    fillRound(ctx, 36, 424, 320, 198, 18, 'rgba(255, 252, 244, 0.94)', '#17324a', 2.5);
    text(ctx, 'DUEL LEDGER', 58, 454, 22, '#b43a2c');
    const r = state.result ?? {};
    const lines = [
      `Turns ${r.turns ?? 0}   •   Keep ${r.keepLeft ?? 0}/${r.maxKeep ?? 30}`,
      `Peak Chain ×${r.peakChain ?? 0}   •   Cards ${r.cardsPlayed ?? 0}`,
      `Damage ${r.damageDealt ?? 0}   •   Gates ${r.gatesOpened ?? 0}`,
      `Guards broken ${r.guardsBroken ?? 0}   •   Orders ${r.ordersChosen ?? 0}`,
    ];
    lines.forEach((line, i) => text(ctx, line, 56, 492 + i * 31, 22, '#17324a', { maxWidth: 286 }));
    // draft area
    text(ctx, 'DRAFT A RELIC', 704, 196, 28, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 5 });
    text(ctx, 'Choose 1 of 3 — it joins your next duel.', 704, 220, 16, '#3e5b70', { align: 'center', weight: 'normal' });
    const draft = state.draft ?? [];
    const cardW = 128;
    const cardH = 179;
    const gap = 18;
    const totalW = draft.length * cardW + (draft.length - 1) * gap;
    const startX = 704 - totalW / 2;
    draft.forEach((relicId, i) => {
      const relic = relicById(relicId);
      if (!relic) return;
      const x = startX + i * (cardW + gap);
      const y = 238;
      const hover = ui.hoverRelic === relicId;
      drawRelicCard(ctx, relic, x, y - (hover ? 6 : 0), cardW, cardH, { hover, drafted: r.drafted === relicId });
      addHit({ id: 'relic', relicId, x, y: y - (hover ? 6 : 0), w: cardW, h: cardH });
    });
    const drafted = !!r.drafted;
    const hoverNext = ui.hoverButton === 'nextCaptain';
    drawButton(ctx, 580, 562, 220, 58, 'NEXT CAPTAIN', drafted ? 'Enter' : 'Draft a relic first', { hover: hoverNext, disabled: !drafted, fill: '#2aa876', fill2: '#128a63' });
    addHit({ id: 'nextCaptain', x: 580, y: 562, w: 220, h: 58 });
    const hoverTitle = ui.hoverButton === 'title';
    drawButton(ctx, 380, 562, 180, 58, 'TITLE', 'T', { hover: hoverTitle, fill: '#3e5b70', fill2: '#17324a' });
    addHit({ id: 'title', x: 380, y: 562, w: 180, h: 58 });
  }

  // ------------------------------------------------------------------ DEFEAT

  function drawDefeat(state, view) {
    const ui = view.ui ?? {};
    const now = ui.time ?? 0;
    drawBackground(ctx, now, 'defeat');
    // symmetric mirrored gate art
    ctx.save();
    ctx.globalAlpha = 0.5;
    // mirrored lock gates left and right
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(512, 0);
      ctx.scale(side, 1);
      ctx.translate(-512, 0);
      fillRound(ctx, 70, 170, 170, 190, 18, 'rgba(255, 250, 240, 0.85)', '#c79f6a', 3);
      fillRound(ctx, 92, 200, 126, 130, 14, 'rgba(85, 199, 214, 0.65)', '#1a97b0', 2);
      drawLockGateIcon(ctx, 155, 240, 72, false, '#17324a');
      ctx.restore();
    }
    ctx.restore();
    // hero and rival mirrored
    drawHeroCharacter(ctx, 60, 190, 200, 230, 'defeat', now);
    drawRivalCharacter(ctx, rivalByIndex(state.rivalIndex), 764, 190, 200, 230, 'guard', now);
    // veil
    const veil = ctx.createLinearGradient(0, 0, 0, 640);
    veil.addColorStop(0, 'rgba(255, 244, 228, 0.18)');
    veil.addColorStop(0.5, 'rgba(255, 244, 228, 0.32)');
    veil.addColorStop(1, 'rgba(255, 244, 228, 0.7)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, 1024, 640);
    // DEFEAT word
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `bold 112px ${FONT_DISPLAY}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 14;
    ctx.strokeText('DEFEAT', 512, 112);
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 7;
    ctx.strokeText('DEFEAT', 512, 112);
    const dg = ctx.createLinearGradient(0, 20, 0, 120);
    dg.addColorStop(0, '#ffd0b8');
    dg.addColorStop(0.55, '#e85d4a');
    dg.addColorStop(1, '#8f241d');
    ctx.fillStyle = dg;
    ctx.fillText('DEFEAT', 512, 112);
    ctx.restore();
    text(ctx, 'THE LOCK STAIRCASE FALLS SILENT', 512, 150, 24, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 5 });
    const r = state.result ?? {};
    // loss number
    text(ctx, 'FINAL BLOW', 512, 194, 18, '#b43a2c', { align: 'center', stroke: '#fffaf0', strokeWidth: 4 });
    text(ctx, `−${r.lossNumber ?? 0} KEEP`, 512, 256, 64, '#b43a2c', { align: 'center', stroke: '#fffaf0', strokeWidth: 7 });
    // what killed you
    fillRound(ctx, 222, 286, 580, 74, 16, 'rgba(255, 252, 244, 0.94)', '#b43a2c', 2.5);
    text(ctx, 'WHAT KILLED YOU', 512, 308, 14, '#b43a2c', { align: 'center' });
    text(ctx, r.cause ?? 'The rival keeper broke your line.', 512, 338, 22, '#17324a', { align: 'center', maxWidth: 548 });
    // stats
    const statLine = `Turns ${r.turns ?? 0}   •   Keep 0/${r.maxKeep ?? 30}   •   Peak Chain ×${r.peakChain ?? 0}   •   Damage ${r.damageDealt ?? 0}`;
    text(ctx, statLine, 512, 402, 22, '#17324a', { align: 'center', stroke: '#fffaf0', strokeWidth: 4, maxWidth: 900 });
    // buttons
    const hoverRetry = ui.hoverButton === 'retry';
    drawButton(ctx, 286, 520, 220, 62, 'TRY AGAIN', 'Enter', { hover: hoverRetry, fill: '#f4a63f', fill2: '#e85d4a' });
    addHit({ id: 'retry', x: 286, y: 520, w: 220, h: 62 });
    const hoverTitle = ui.hoverButton === 'title';
    drawButton(ctx, 530, 520, 200, 62, 'TITLE', 'T', { hover: hoverTitle, fill: '#3e5b70', fill2: '#17324a' });
    addHit({ id: 'title', x: 530, y: 520, w: 200, h: 62 });
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    draw,
    hitTest,
    resize,
    get hitRegions() { return hitRegions; },
    canvas,
    ctx,
  };
}
