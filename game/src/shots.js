// Deterministic real-engine scenes behind ?shot=title|cover|victory|defeat. Every table scene
// is played forward through the same engine functions the live game uses; the cover's lifted
// card is a real previewStrike of a hand card aimed at a real flooded lane.

import { RULES } from './config.js';
import { cardById } from './cards.js';
import { charterById } from './charters.js';
import {
  createDuel, openGate, chooseOrder, playCard, endTurn, previewStrike, previewIncoming,
} from './engine.js';
import { botPlayDuel, recklessPlayDuel } from './bot.js';
import { SCREEN_DEFEAT, SCREEN_TABLE, SCREEN_TITLE, SCREEN_VICTORY } from './render.js';

const COVER = { rivalIndex: 1, seed: 14764, relics: ['brass-compass', 'dawn-lantern'] };

function coverPilotTurn(state) {
  if (state.turn === 1) {
    openGate(state, 0);
    openGate(state, 1);
  }
  let orderIdx = -1;
  const pref = ['oil', 'strike', 'guard', 'heal', 'shield', 'oilNext', 'draw'];
  for (const type of pref) {
    for (let i = 0; i < state.player.orders.length; i += 1) {
      const charter = charterById(state.player.orders[i].charterId);
      if (charter.cost <= state.player.oil && charter.effect.type === type) {
        orderIdx = i;
        break;
      }
    }
    if (orderIdx >= 0) break;
  }
  if (orderIdx < 0) {
    for (let i = 0; i < state.player.orders.length; i += 1) {
      const charter = charterById(state.player.orders[i].charterId);
      if (charter.cost <= state.player.oil) {
        orderIdx = i;
        break;
      }
    }
  }
  if (orderIdx >= 0) chooseOrder(state, orderIdx);
  let best = null;
  for (let i = 0; i < state.player.hand.length; i += 1) {
    const id = state.player.hand[i];
    if (id === 3 || id === 9) continue;
    const card = cardById(id);
    if (card.cost > state.player.oil) continue;
    for (let lane = 0; lane < 3; lane += 1) {
      const preview = previewStrike(state, id, lane);
      const value = preview.keepDamage * 10 + preview.guardDamage + (lane === 0 ? -8 : 0);
      if (!best || value > best.value) best = { i, lane, value };
    }
  }
  if (best) playCard(state, best.i, best.lane);
  endTurn(state);
}

function stageCover() {
  const state = createDuel(COVER);
  let guard = 0;
  while (state.phase === 'playing' && state.turn < 4 && guard < 12) {
    coverPilotTurn(state);
    guard += 1;
  }
  // Turn 4: buy the free Chain +2 order, play Alder Lamp into Barge, then aim Alder Sluice at Heron.
  const orderIndex = state.player.orders.findIndex((order) => order.charterId === 1);
  if (orderIndex >= 0) chooseOrder(state, orderIndex);
  const lampIndex = state.player.hand.indexOf(3);
  if (lampIndex >= 0) playCard(state, lampIndex, 1);
  const sluiceIndex = state.player.hand.indexOf(9);
  const preview = previewStrike(state, 9, 0);
  const incoming = previewIncoming(state);
  const headline = `PLAY SLUICE ${preview.total} OR LOSE ${incoming.net} KEEP`;
  return {
    screen: SCREEN_TABLE,
    state,
    view: {
      screen: SCREEN_TABLE,
      headline,
      ui: {
        time: 1.35,
        hoverCard: sluiceIndex,
        drag: { cardId: 9, lane: 0 },
        dragLane: 0,
        preview,
        lifted: { x: 4, y: 238, w: 160, h: 224 },
        chainPop: { chain: preview.chainAfter, bonus: preview.chainBonus },
        hoverOrder: null,
        hoverButton: null,
        selectedCard: null,
      },
      fx: {},
    },
  };
}

function stageVictory() {
  const state = botPlayDuel({ rivalIndex: 1, seed: 4, relics: ['brass-compass', 'dawn-lantern'] });
  return {
    screen: SCREEN_VICTORY,
    state,
    view: {
      screen: SCREEN_VICTORY,
      ui: { time: 1.6, hoverRelic: state.draft[0] ?? null, hoverButton: null },
      fx: {},
    },
  };
}

function stageDefeat() {
  const state = recklessPlayDuel({ rivalIndex: 1, seed: 1, relics: ['brass-compass', 'dawn-lantern'] });
  return {
    screen: SCREEN_DEFEAT,
    state,
    view: {
      screen: SCREEN_DEFEAT,
      ui: { time: 1.2, hoverButton: null },
      fx: {},
    },
  };
}

export function stageShot(name) {
  if (name === 'cover') return stageCover();
  if (name === 'victory') return stageVictory();
  if (name === 'defeat') return stageDefeat();
  return {
    screen: SCREEN_TITLE,
    state: null,
    view: { screen: SCREEN_TITLE, ui: { time: 1.2, hoverButton: null }, fx: {} },
  };
}
