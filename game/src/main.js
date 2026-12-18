// Boot and the live game loop. URL parameters:
//   ?shot=title|cover|victory|defeat  stage a deterministic real-engine scene for screenshots.
//   ?autoplay=win|loss|campaign        run the real engine in the browser and report the result.
//   ?seed=N                           seed the campaign (default 1 for reproducible tests).

import { RULES } from './config.js';
import { cardById } from './cards.js';
import { rivalByIndex } from './rivals.js';
import { relicById } from './relics.js';
import {
  createDuel, playCard, openGate, openNextGate, chooseOrder, endTurn, previewStrike,
  previewIncoming, draftRelic,
} from './engine.js';
import { botPlayDuel, botPlayCampaign, recklessPlayDuel } from './bot.js';
import {
  createRenderer, SCREEN_DEFEAT, SCREEN_TABLE, SCREEN_TITLE, SCREEN_VICTORY,
} from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autoplay = params.get('autoplay');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();

let state = null;
let screen = SCREEN_TITLE;
let run = { seed: Number.isInteger(seedParam) ? seedParam : 1, rivalIndex: 0, relics: [RULES.startingRelic], wins: 0 };
let ui = makeUi();
let fx = { floaters: [] };
let lastTime = performance.now();
let dealStart = performance.now();
let shotView = null;

function makeUi() {
  return {
    time: 0,
    hoverCard: null,
    hoverLane: null,
    hoverOrder: null,
    hoverButton: null,
    hoverRelic: null,
    drag: null,
    dragPos: null,
    dragStart: null,
    dragLane: null,
    preview: null,
    hoverPreview: null,
    lifted: null,
    chainPop: null,
    selectedCard: null,
    headline: null,
  };
}

function setStatus(message) {
  if (statusEl) statusEl.textContent = message;
  window.__lastStatus = message;
}

function expose() {
  window.__game = {
    get state() { return state; },
    get screen() { return screen; },
    get run() { return run; },
    get ui() { return ui; },
    renderer,
  };
}

function newSeed() {
  return Math.floor(Math.random() * 900000000) + 1;
}

function startRun(seed) {
  audio.ensure();
  run = { seed: seed ?? newSeed(), rivalIndex: 0, relics: [RULES.startingRelic], wins: 0 };
  startDuel(run.rivalIndex, run.relics, run.seed);
}

function startDuel(rivalIndex = run.rivalIndex, relics = run.relics, seed = run.seed) {
  run.rivalIndex = rivalIndex;
  run.relics = [...relics];
  state = createDuel({ rivalIndex, seed, relics: run.relics });
  screen = SCREEN_TABLE;
  ui = makeUi();
  fx = { floaters: [] };
  dealStart = performance.now();
  const rival = rivalByIndex(rivalIndex);
  setStatus(`Duel ${rivalIndex + 1}/12 vs ${rival.name}, ${rival.title}. Turn 1.`);
  expose();
}

function toTitle() {
  state = null;
  screen = SCREEN_TITLE;
  ui = makeUi();
  ui.time = 0;
  setStatus('SUNLOCK STAIRCASE. Press Enter or click Play.');
  expose();
}

function syncPhase() {
  if (!state) return;
  if (state.phase === 'victory' && screen === SCREEN_TABLE) {
    screen = SCREEN_VICTORY;
    ui = makeUi();
    ui.time = 0;
    ui.hoverRelic = state.draft[0] ?? null;
    audio.play('win');
    setStatus(`Victory over ${state.result.rivalName} in ${state.result.turns} turns. Draft a relic.`);
  } else if (state.phase === 'defeat' && screen === SCREEN_TABLE) {
    screen = SCREEN_DEFEAT;
    ui = makeUi();
    ui.time = 0;
    audio.play('lose');
    setStatus(`Defeat. ${state.result.cause}.`);
  }
  expose();
}

function bestLaneForCard(cardId) {
  let bestLane = 0;
  let bestScore = -Infinity;
  for (let lane = 0; lane < 3; lane += 1) {
    const preview = previewStrike(state, cardId, lane);
    const score = (preview.lethal ? 1000 : 0) + preview.keepDamage * 10 + preview.guardDamage * 2 + preview.ownDef * 0.2 + (preview.flooded ? 2 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestLane = lane;
    }
  }
  return bestLane;
}

function updateHover(x, y) {
  const hit = renderer.hitTest(x, y);
  if (screen !== SCREEN_TABLE) {
    ui.hoverButton = hit?.id ?? null;
    ui.hoverRelic = hit?.id === 'relic' ? hit.relicId : null;
    return;
  }
  ui.hoverButton = hit?.id === 'endTurn' ? 'endTurn' : null;
  ui.hoverOrder = hit?.id === 'order' ? hit.index : null;
  ui.hoverLane = hit?.id === 'lane' ? hit.lane : null;
  if (ui.drag) {
    ui.dragPos = { x, y };
    const lane = hit?.id === 'lane' ? hit.lane : null;
    ui.drag.lane = lane;
    ui.dragLane = lane;
    ui.preview = lane !== null && lane !== undefined ? previewStrike(state, ui.drag.cardId, lane) : null;
    ui.hoverPreview = null;
    ui.hoverCard = null;
    return;
  }
  const handHit = hit?.id === 'hand' ? hit : null;
  ui.hoverCard = handHit ? handHit.index : null;
  if (handHit) {
    const cardId = state.player.hand[handHit.index];
    const lane = ui.hoverLane ?? bestLaneForCard(cardId);
    const preview = previewStrike(state, cardId, lane);
    ui.hoverPreview = { cardId, lane };
    ui.preview = preview;
  } else {
    ui.hoverPreview = null;
    ui.preview = null;
  }
}

function playCardAt(handIndex, lane) {
  if (!state || state.phase !== 'playing') return;
  const result = playCard(state, handIndex, lane);
  if (!result.ok) {
    audio.play('error');
    setStatus(result.reason);
    return;
  }
  audio.play('card');
  if (result.preview.chainAfter > 0) audio.play('chain');
  if (result.preview.breakGuard) audio.play('strike');
  ui.chainPop = { chain: result.preview.chainAfter, bonus: result.preview.chainBonus };
  ui.selectedCard = null;
  ui.drag = null;
  ui.dragLane = null;
  ui.preview = null;
  ui.hoverPreview = null;
  ui.lifted = null;
  const laneX = 52 + lane * 300 + 150;
  fx.floaters.push({
    text: result.preview.breakGuard ? `-${result.preview.keepDamage} KEEP` : result.preview.guardDamage > 0 ? `-${result.preview.guardDamage} DEF` : `-${result.preview.keepDamage} KEEP`,
    x: laneX,
    y: 250,
    life: 1,
    size: 28,
    color: result.preview.keepDamage > 0 ? '#d93a2f' : '#17324a',
  });
  syncPhase();
}

function doChooseOrder(index) {
  if (!state || state.phase !== 'playing') return;
  const result = chooseOrder(state, index);
  if (!result.ok) {
    audio.play('error');
    setStatus(result.reason);
    return;
  }
  audio.play('order');
  ui.chainPop = null;
  syncPhase();
}

function doGateNext() {
  if (!state || state.phase !== 'playing') return;
  const result = openNextGate(state);
  if (!result.ok) {
    audio.play('error');
    setStatus(result.reason);
    return;
  }
  audio.play('gate');
  syncPhase();
}

function doGateLane(lane) {
  if (!state || state.phase !== 'playing') return;
  const result = openGate(state, lane);
  if (!result.ok) {
    audio.play('error');
    setStatus(result.reason);
    return;
  }
  audio.play('gate');
  syncPhase();
}

function doEndTurn() {
  if (!state || state.phase !== 'playing') return;
  const result = endTurn(state);
  if (!result.ok) {
    audio.play('error');
    setStatus(result.reason);
    return;
  }
  audio.play('click');
  if (result.rivalEvent?.mode === 'STRIKE') audio.play('strike');
  ui.selectedCard = null;
  ui.chainPop = null;
  ui.drag = null;
  ui.dragLane = null;
  ui.preview = null;
  ui.hoverPreview = null;
  dealStart = performance.now();
  syncPhase();
}

function advanceCaptain() {
  if (!state) return;
  run.wins += 1;
  if (run.rivalIndex >= 11) {
    setStatus('Grand Keeper! All 12 locks cleared.');
    window.__campaignComplete = true;
    toTitle();
    return;
  }
  startDuel(run.rivalIndex + 1, run.relics, run.seed);
}

function cycleSelected(delta) {
  if (!state || state.phase !== 'playing') return;
  const count = state.player.hand.length;
  if (count === 0) return;
  if (ui.selectedCard === null || ui.selectedCard === undefined) ui.selectedCard = delta > 0 ? 0 : count - 1;
  else ui.selectedCard = (ui.selectedCard + delta + count) % count;
  audio.play('click');
  const cardId = state.player.hand[ui.selectedCard];
  const lane = ui.hoverLane ?? bestLaneForCard(cardId);
  ui.hoverPreview = { cardId, lane };
  ui.preview = previewStrike(state, cardId, lane);
}

function cycleLane(delta) {
  if (!state || state.phase !== 'playing') return;
  ui.hoverLane = ui.hoverLane === null || ui.hoverLane === undefined ? 0 : (ui.hoverLane + delta + 3) % 3;
  if (ui.selectedCard !== null && ui.selectedCard !== undefined) {
    const cardId = state.player.hand[ui.selectedCard];
    if (cardId !== undefined) {
      ui.hoverPreview = { cardId, lane: ui.hoverLane };
      ui.preview = previewStrike(state, cardId, ui.hoverLane);
    }
  }
}

function handleDown(x, y) {
  audio.ensure();
  const hit = renderer.hitTest(x, y);
  if (screen === SCREEN_TITLE) {
    if (hit?.id === 'play') startRun(newSeed());
    return;
  }
  if (screen === SCREEN_VICTORY) {
    if (hit?.id === 'relic') {
      if (draftRelic(state, hit.relicId)) {
        run.relics = [...state.player.relics];
        audio.play('draft');
        setStatus(`Drafted ${relicById(hit.relicId).name}. Press Enter for the next captain.`);
        expose();
      }
    } else if (hit?.id === 'nextCaptain') {
      if (state.result?.drafted) advanceCaptain();
      else {
        audio.play('error');
        setStatus('Draft one relic first.');
      }
    } else if (hit?.id === 'title') {
      toTitle();
    }
    return;
  }
  if (screen === SCREEN_DEFEAT) {
    if (hit?.id === 'retry') startDuel(run.rivalIndex, run.relics, run.seed);
    else if (hit?.id === 'title') toTitle();
    return;
  }
  if (screen !== SCREEN_TABLE || !state) return;
  if (hit?.id === 'hand') {
    const cardId = state.player.hand[hit.index];
    ui.drag = { cardId, handIndex: hit.index, lane: null };
    ui.dragPos = { x, y };
    ui.dragStart = { x, y };
    ui.selectedCard = hit.index;
    ui.hoverPreview = null;
    ui.preview = null;
    audio.play('click');
    return;
  }
  if (hit?.id === 'order') {
    doChooseOrder(hit.index);
    return;
  }
  if (hit?.id === 'gate') {
    doGateNext();
    return;
  }
  if (hit?.id === 'gateHeader') {
    doGateLane(hit.lane);
    return;
  }
  if (hit?.id === 'endTurn') {
    doEndTurn();
    return;
  }
  if (hit?.id === 'lane') {
    if (ui.selectedCard !== null && ui.selectedCard !== undefined) playCardAt(ui.selectedCard, hit.lane);
    return;
  }
}

function handleUp(x, y) {
  if (screen !== SCREEN_TABLE || !ui.drag) return;
  const drag = ui.drag;
  const moved = ui.dragStart ? Math.hypot(x - ui.dragStart.x, y - ui.dragStart.y) : 999;
  if (drag.lane !== null && drag.lane !== undefined) {
    playCardAt(drag.handIndex, drag.lane);
  } else if (moved > 14) {
    ui.selectedCard = null;
  }
  ui.drag = null;
  ui.dragLane = null;
  ui.preview = null;
  ui.dragPos = null;
  ui.dragStart = null;
  updateHover(x, y);
}

function handleKey(code) {
  if (screen === SCREEN_TITLE) {
    if (code === 'Enter' || code === 'Space') startRun(newSeed());
    return;
  }
  if (screen === SCREEN_VICTORY) {
    if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      const index = Number(code.slice(-1)) - 1;
      const relicId = state.draft[index];
      if (relicId && draftRelic(state, relicId)) {
        run.relics = [...state.player.relics];
        audio.play('draft');
        setStatus(`Drafted ${relicById(relicId).name}. Press Enter for the next captain.`);
      }
    } else if (code === 'Enter') {
      if (state.result?.drafted) advanceCaptain();
    } else if (code === 'KeyT') {
      toTitle();
    }
    return;
  }
  if (screen === SCREEN_DEFEAT) {
    if (code === 'Enter' || code === 'Space') startDuel(run.rivalIndex, run.relics, run.seed);
    else if (code === 'KeyT') toTitle();
    return;
  }
  if (screen !== SCREEN_TABLE || !state) return;
  if (code === 'Digit1') doChooseOrder(0);
  else if (code === 'Digit2') doChooseOrder(1);
  else if (code === 'Digit3') doChooseOrder(2);
  else if (code === 'KeyG') doGateNext();
  else if (code === 'KeyE' || code === 'Enter') doEndTurn();
  else if (code === 'ArrowLeft' || code === 'KeyA') cycleSelected(-1);
  else if (code === 'ArrowRight' || code === 'KeyD') cycleSelected(1);
  else if (code === 'ArrowUp' || code === 'KeyW') cycleLane(-1);
  else if (code === 'ArrowDown' || code === 'KeyS') cycleLane(1);
  else if (code === 'Space') {
    if (ui.selectedCard !== null && ui.selectedCard !== undefined) {
      const lane = ui.hoverLane ?? 0;
      playCardAt(ui.selectedCard, lane);
    }
  } else if (code === 'Escape') {
    ui.selectedCard = null;
    ui.drag = null;
    ui.dragLane = null;
    ui.preview = null;
    ui.hoverPreview = null;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  ui.time += dt;
  const events = input.takeEvents();
  for (const ev of events) {
    if (ev.type === 'down') handleDown(ev.x, ev.y);
    else if (ev.type === 'up') handleUp(ev.x, ev.y);
    else if (ev.type === 'key') handleKey(ev.code);
    else if (ev.type === 'move' && screen === SCREEN_TABLE && ui.drag) updateHover(ev.x, ev.y);
  }
  if (screen === SCREEN_TABLE && !ui.drag) updateHover(input.pointer.x, input.pointer.y);
  else if (screen !== SCREEN_TABLE) updateHover(input.pointer.x, input.pointer.y);
  fx.floaters = fx.floaters.filter((f) => {
    f.life -= dt * 1.1;
    f.y -= dt * 26;
    return f.life > 0;
  });
  renderer.draw(state, { screen, ui, fx, headline: ui.headline });
  expose();
}

function runAutoplay(mode) {
  if (mode === 'win') {
    state = botPlayDuel({ rivalIndex: 1, seed: 4, relics: ['brass-compass', 'dawn-lantern'] });
    screen = state.phase === 'victory' ? SCREEN_VICTORY : SCREEN_TABLE;
    ui = makeUi();
    ui.time = 1.6;
    ui.hoverRelic = state.draft[0] ?? null;
    renderer.draw(state, { screen, ui, fx: {}, headline: null });
    const summary = { mode, phase: state.phase, turns: state.turn, keep: state.player.keep, damage: state.result?.damageDealt, rival: state.result?.rivalName, draft: state.draft };
    window.__autoplayResult = summary;
    setStatus(`AUTOPLAY win: ${state.phase}, turn ${state.turn}, keep ${state.player.keep}, damage ${state.result?.damageDealt}`);
    expose();
    return;
  }
  if (mode === 'loss') {
    state = recklessPlayDuel({ rivalIndex: 1, seed: 1, relics: ['brass-compass', 'dawn-lantern'] });
    screen = SCREEN_DEFEAT;
    ui = makeUi();
    ui.time = 1.2;
    renderer.draw(state, { screen, ui, fx: {}, headline: null });
    const summary = { mode, phase: state.phase, turns: state.turn, lossNumber: state.result?.lossNumber, cause: state.result?.cause };
    window.__autoplayResult = summary;
    setStatus(`AUTOPLAY loss: ${state.phase}, turn ${state.turn}, cause ${state.result?.cause}`);
    expose();
    return;
  }
  if (mode === 'campaign') {
    const campaign = botPlayCampaign(1);
    window.__autoplayResult = campaign;
    setStatus(`AUTOPLAY campaign: ${campaign.results.filter((r) => r.winner === 'player').length}/12 wins, ${campaign.relics.length} relics`);
    expose();
  }
}

function bootShot(name) {
  shotView = stageShot(name);
  state = shotView.state;
  screen = shotView.screen;
  ui = shotView.view.ui;
  fx = shotView.view.fx;
  renderer.draw(state, shotView.view);
  requestAnimationFrame(() => {
    renderer.draw(state, shotView.view);
    window.__shotReady = true;
    setStatus(`Shot ${name} ready.`);
    expose();
  });
}

window.addEventListener('load', () => {
  if (shot) {
    bootShot(shot);
    return;
  }
  if (autoplay) {
    runAutoplay(autoplay);
    window.__shotReady = true;
    requestAnimationFrame(frame);
    return;
  }
  setStatus('SUNLOCK STAIRCASE. Press Enter or click Play.');
  expose();
  requestAnimationFrame(frame);
});
