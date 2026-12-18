// Deterministic keeper bot: it reads the same face-up NEXT/THEN cards the player sees,
// values defense against INCOMING, opens gates when it can still afford a card, and uses a
// small beam search over (hand card, lane) plays to find lethal or the best chain line.

import { RULES } from './config.js';
import { cardById } from './cards.js';
import { rivalByIndex } from './rivals.js';
import { charterById } from './charters.js';
import {
  cloneState, createDuel, playCard, openGate, openNextGate, chooseOrder, endTurn,
  gateCost, nextClosedGate, previewIncoming, previewStrike, cardCurDef, cardMaxDef,
  isFlooded, intentValue, finishDefeat, draftRelic, flowValue,
} from './engine.js';

const SETUP_EFFECTS = new Set(['oil', 'draw', 'chain', 'flood', 'oilNext', 'shield']);

export function scoreState(state) {
  if (state.phase === 'victory') return 100000 - state.turn * 5 + state.player.keep * 2;
  if (state.phase === 'defeat') return -100000 + state.turn;
  let score = 0;
  score += (state.rival.maxKeep - state.rival.keep) * 14;
  score += state.player.keep * 9;
  score += state.stats.rivalCardsBroken * 6;
  for (let lane = 0; lane < 3; lane += 1) {
    score -= cardCurDef(state, 'rival', lane) * 1.8;
    score += cardCurDef(state, 'player', lane) * 2.2;
    if (state.player.lanes[lane] && isFlooded(state, lane)) score += 2.5;
  }
  const incoming = previewIncoming(state);
  score -= incoming.net * 11;
  score += state.player.hand.length * 2.0;
  score += state.player.oil * 1.5;
  score += state.player.chain * 1.5;
  score += state.gates.filter(Boolean).length * 2.5;
  if (state.rival.next) {
    score -= Math.max(0, intentValue(state, state.rival.next) - 4) * 0.35;
  }
  return score;
}

function refusalAvoidValue(charter) {
  const { type, value } = charter.refusal;
  switch (type) {
    case 'keep': return value * 9;
    case 'strike': return value * 10;
    case 'heal': return value * 9;
    case 'guard': return value * 2;
    case 'oil': return value * 1.5;
    default: return 0;
  }
}

function orderEffectBonus(state, charter) {
  const { type, value } = charter.effect;
  if (type === 'shield') return value * 10;
  if (type === 'oilNext') return value * 1.5;
  return 0;
}

function evaluateOrder(state, index) {
  const order = state.player.orders[index];
  if (!order) return null;
  const charter = charterById(order.charterId);
  if (charter.cost > state.player.oil) return null;
  const after = cloneState(state);
  const result = chooseOrder(after, index);
  if (!result.ok) return null;
  const score = scoreState(after) + refusalAvoidValue(charter) + orderEffectBonus(state, charter);
  return { index, charter, score, after };
}

function bestOrder(state, filter) {
  let best = null;
  for (let i = 0; i < state.player.orders.length; i += 1) {
    const order = state.player.orders[i];
    if (!order) continue;
    const charter = charterById(order.charterId);
    if (filter && !filter(charter)) continue;
    const evaluated = evaluateOrder(state, i);
    if (evaluated && (!best || evaluated.score > best.score)) best = evaluated;
  }
  return best;
}

function maybeOpenGates(state) {
  let opened = 0;
  while (opened < 3) {
    const lane = nextClosedGate(state);
    if (lane === -1) break;
    const cost = gateCost(state, lane);
    if (cost > 0 && state.player.oil < cost + 1) break;
    if (cost === 0 && state.player.oil < 0) break;
    const before = scoreState(state);
    const after = cloneState(state);
    const result = openGate(after, lane);
    if (!result.ok) break;
    const afterScore = scoreState(after);
    const worthwhile = afterScore >= before - 0.5 || state.gates.filter(Boolean).length < 2;
    if (!worthwhile) break;
    openGate(state, lane);
    opened += 1;
  }
}

export function beamSearchPlays(state) {
  if (state.player.hand.length === 0) return;
  const beamWidth = 12;
  const maxDepth = 4;
  let beam = [{ state: cloneState(state), actions: [], score: scoreState(state) }];
  let best = beam[0];
  outer: for (let depth = 0; depth < maxDepth; depth += 1) {
    const next = [];
    for (const node of beam) {
      if (node.state.phase !== 'playing') continue;
      const hand = node.state.player.hand;
      for (let handIndex = 0; handIndex < hand.length; handIndex += 1) {
        const card = cardById(hand[handIndex]);
        if (card.cost > node.state.player.oil) continue;
        for (let lane = 0; lane < 3; lane += 1) {
          const after = cloneState(node.state);
          const result = playCard(after, handIndex, lane);
          if (!result.ok) continue;
          const score = scoreState(after);
          const entry = {
            state: after,
            actions: [...node.actions, { cardId: card.id, lane }],
            score,
          };
          next.push(entry);
          if (entry.score > best.score) best = entry;
          if (after.phase === 'victory') break outer;
        }
      }
    }
    if (next.length === 0) break;
    next.sort((a, b) => b.score - a.score);
    beam = next.slice(0, beamWidth);
    if (beam[0].score > best.score) best = beam[0];
  }
  if (best.actions.length === 0) return;
  for (const action of best.actions) {
    if (state.phase !== 'playing') break;
    const idx = state.player.hand.indexOf(action.cardId);
    if (idx === -1) continue;
    playCard(state, idx, action.lane);
  }
}

export function botTakeTurn(state) {
  if (state.phase !== 'playing') return;
  // 1. Immediate lethal through an order strike.
  const lethalOrder = bestOrder(state, (charter) => charter.effect.type === 'strike' && charter.effect.value >= state.rival.keep);
  if (lethalOrder) {
    chooseOrder(state, lethalOrder.index);
    return;
  }
  // 2. Setup orders first (oil, draw, chain, free gate, shield, next-turn oil).
  if (!state.player.orderChosen) {
    const setup = bestOrder(state, (charter) => SETUP_EFFECTS.has(charter.effect.type));
    if (setup) chooseOrder(state, setup.index);
  }
  // 3. Open gates while keeping at least 1 oil for a card.
  maybeOpenGates(state);
  // 4. Play cards with beam search.
  beamSearchPlays(state);
  if (state.phase !== 'playing') return;
  // 5. Spend the order slot if it is still open.
  if (!state.player.orderChosen) {
    const finish = bestOrder(state, null);
    if (finish) chooseOrder(state, finish.index);
  }
  if (state.phase !== 'playing') return;
  // 6. End turn and let the rival resolve NEXT.
  endTurn(state);
}

export function botPlayDuel({ rivalIndex = 0, seed = 1, relics = [RULES.startingRelic], maxTurns = RULES.maxTurns } = {}) {
  const state = createDuel({ rivalIndex, seed, relics });
  let guard = 0;
  while (state.phase === 'playing' && state.turn <= maxTurns && guard < maxTurns * 4) {
    botTakeTurn(state);
    guard += 1;
  }
  if (state.phase === 'playing') finishDefeat(state, `Turn limit (${maxTurns})`, 0);
  return state;
}

export function botPlayCampaign(seed = 1) {
  let relics = [RULES.startingRelic];
  const results = [];
  for (let rivalIndex = 0; rivalIndex < 12; rivalIndex += 1) {
    const state = botPlayDuel({ rivalIndex, seed, relics });
    results.push({
      rivalIndex,
      rivalName: rivalByIndex(rivalIndex).name,
      winner: state.result?.winner,
      turns: state.result?.turns,
      keepLeft: state.result?.keepLeft,
      peakChain: state.result?.peakChain,
    });
    if (state.phase !== 'victory') break;
    if (state.draft.length > 0) {
      const pick = state.draft[0];
      draftRelic(state, pick);
      relics = [...state.player.relics];
    }
  }
  return { results, relics };
}

export function recklessPlayDuel({ rivalIndex = 0, seed = 1, relics = [RULES.startingRelic] } = {}) {
  const state = createDuel({ rivalIndex, seed, relics });
  let guard = 0;
  while (state.phase === 'playing' && guard < 30) {
    endTurn(state);
    guard += 1;
  }
  return state;
}

export function previewBestPlay(state) {
  let best = null;
  for (let i = 0; i < state.player.hand.length; i += 1) {
    const card = cardById(state.player.hand[i]);
    if (card.cost > state.player.oil) continue;
    for (let lane = 0; lane < 3; lane += 1) {
      const preview = previewStrike(state, card.id, lane);
      const value = preview.keepDamage * 10 + preview.guardDamage * 2 + preview.ownDef - card.cost * 2;
      if (!best || value > best.value) best = { handIndex: i, cardId: card.id, lane, preview, value };
    }
  }
  return best;
}
