// Core rules for SUNLOCK STAIRCASE. A duel is three canal locks, one player hand, one rival
// with face-up NEXT/THEN cards, one oil pool, a five-stop suit wheel and a chain counter.
// Every function mutates a plain-data state object, so the bot can clone and search it.

import { RULES } from './config.js';
import { CARDS, STARTER_DECK, cardById, deckForRival } from './cards.js';
import { RIVALS, rivalByIndex } from './rivals.js';
import { CHARTERS, charterById } from './charters.js';
import { RELICS, relicById } from './relics.js';
import { LANES, SUIT_WHEEL, nextSuit, isWheelNext } from './suits.js';
import { createRandom, shuffle, hash32 } from './random.js';

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function laneName(lane) {
  return LANES[lane]?.name ?? 'Lock';
}

export function relicValue(state, type) {
  let total = 0;
  for (const id of state.player.relics) {
    const relic = relicById(id);
    if (relic && relic.effect.type === type) total += relic.effect.value;
  }
  return total;
}

export function flowValue(state) {
  return RULES.flowBase + relicValue(state, 'flowBonus');
}

export function chainStep(state) {
  return RULES.chainBase + relicValue(state, 'chainBonus');
}

export function wheelValue(state) {
  return RULES.wheelBase + relicValue(state, 'wheelBonus');
}

export function isFlooded(state, lane) {
  for (let i = 0; i <= lane; i += 1) {
    if (state.gates[i]) return true;
  }
  return false;
}

export function gateCost(state, lane) {
  const passive = rivalByIndex(state.rivalIndex).passive;
  return Math.max(0, RULES.gateCosts[lane] - relicValue(state, 'gateDiscount') + passive.gateTax);
}

export function nextClosedGate(state) {
  for (const lane of RULES.gateOrder) {
    if (!state.gates[lane]) return lane;
  }
  return -1;
}

export function cardMaxDef(state, side, lane) {
  const inst = state[side].lanes[lane];
  if (!inst) return 0;
  const card = cardById(inst.cardId);
  return card.def + inst.bonusDef + (isFlooded(state, lane) ? flowValue(state) : 0);
}

export function cardCurDef(state, side, lane) {
  const inst = state[side].lanes[lane];
  if (!inst) return 0;
  return Math.max(0, cardMaxDef(state, side, lane) - inst.dmg);
}

export function cardInst(state, side, lane) {
  return state[side].lanes[lane] ?? null;
}

export function playerCardCount(state) {
  return state.player.lanes.filter(Boolean).length;
}

function reshuffle(list, seed, salt) {
  const random = createRandom(hash32(seed, salt, list.length + 97));
  return shuffle([...list], random);
}

export function drawPlayerCard(state, count = 1) {
  const drawn = [];
  for (let n = 0; n < count; n += 1) {
    if (state.player.deck.length === 0) {
      if (state.player.discard.length === 0) break;
      state.player.deck = reshuffle(state.player.discard, state.seed, state.turn + 31);
      state.player.discard = [];
    }
    const id = state.player.deck.pop();
    if (state.player.hand.length >= RULES.maxHand) {
      state.player.discard.push(id);
    } else {
      state.player.hand.push(id);
      drawn.push(id);
    }
  }
  return drawn;
}

export function drawRivalCard(state) {
  if (state.rival.deck.length === 0) {
    if (state.rival.discard.length === 0) return null;
    state.rival.deck = reshuffle(state.rival.discard, state.seed, state.turn + 73 + state.rivalIndex);
    state.rival.discard = [];
  }
  return state.rival.deck.pop() ?? null;
}

export function offerOrders(state) {
  const base = hash32(state.seed, state.rivalIndex + 1, state.turn * 7 + 3);
  const picks = [];
  let k = 0;
  while (picks.length < RULES.offersPerTurn && k < 80) {
    const idx = (base + k * 13 + k * k * 7) % CHARTERS.length;
    if (!picks.includes(idx)) picks.push(idx);
    k += 1;
  }
  return picks.map((charterIndex) => ({ charterId: CHARTERS[charterIndex].id, chosen: false }));
}

export function offerRelics(state, count = 3) {
  const owned = new Set(state.player.relics);
  const pool = RELICS.filter((relic) => !owned.has(relic.id));
  const base = hash32(state.seed, state.rivalIndex + 5, state.turn * 11 + 7);
  const picks = [];
  let k = 0;
  while (picks.length < count && picks.length < pool.length && k < 120) {
    const idx = (base + k * 17 + k * k * 5) % pool.length;
    if (!picks.includes(pool[idx].id)) picks.push(pool[idx].id);
    k += 1;
  }
  return picks;
}

export function intentValue(state, intent) {
  if (!intent) return 0;
  const card = cardById(intent.cardId);
  const passive = rivalByIndex(state.rivalIndex).passive;
  if (intent.mode === 'STRIKE') {
    return card.atk + passive.strike + (isFlooded(state, intent.lane) ? passive.tide : 0) + state.rival.nextStrikeBonus;
  }
  if (intent.mode === 'GUARD') {
    return card.def + passive.guard + state.rival.nextGuardBonus;
  }
  return 0;
}

export function intentText(state, intent) {
  if (!intent) return 'NO INTENT';
  const value = intentValue(state, intent);
  if (intent.mode === 'STRIKE') return `STRIKE ${LANES[intent.lane].short} ${value}`;
  if (intent.mode === 'GUARD') return `GUARD ${LANES[intent.lane].short} ${value}`;
  return `CLOSE ${LANES[intent.lane].short} GATE`;
}

export function createIntent(state, cardId) {
  const card = cardById(cardId);
  let mode = 'STRIKE';
  if (card.keyword === 'GUARD') mode = 'GUARD';
  else if (card.pattern === 'tide' && card.cost <= 1) mode = 'SABOTAGE';
  let lane = 0;
  if (mode === 'STRIKE') {
    const ranked = [0, 1, 2]
      .map((l) => ({ l, def: cardCurDef(state, 'player', l), tie: (card.id + state.turn + l * 2 + state.rivalIndex) % 3 }))
      .sort((a, b) => a.def - b.def || a.tie - b.tie);
    lane = ranked[0].l;
  } else if (mode === 'GUARD') {
    const empty = [0, 1, 2].filter((l) => state.rival.lanes[l] === null);
    if (empty.length > 0) {
      const ranked = empty
        .map((l) => ({ l, threat: cardCurDef(state, 'player', l), tie: (card.id + state.turn + l) % 3 }))
        .sort((a, b) => b.threat - a.threat || a.tie - b.tie);
      lane = ranked[0].l;
    } else {
      const ranked = [0, 1, 2]
        .map((l) => ({ l, def: cardCurDef(state, 'rival', l), tie: (card.id + state.turn + l) % 3 }))
        .sort((a, b) => a.def - b.def || a.tie - b.tie);
      lane = ranked[0].l;
    }
  } else {
    const open = [0, 1, 2].filter((l) => state.gates[l]);
    lane = open.length > 0 ? Math.max(...open) : (card.id + state.turn) % 3;
  }
  return { cardId, mode, lane };
}

export function createDuel({ rivalIndex = 0, seed = 1, relics = [RULES.startingRelic], rivalKeep = null } = {}) {
  const rival = rivalByIndex(rivalIndex);
  const random = createRandom((seed | 0) + rivalIndex * 1009 + 7);
  const playerDeck = shuffle([...STARTER_DECK], random);
  const rivalDeck = shuffle(deckForRival(rivalIndex), random);
  // Three cards from the captain's deck stand guard on the three locks before the first turn.
  // GUARD-keyword cards are picked first, then the highest-DEF cards.
  const guardPicks = [...rivalDeck]
    .sort((a, b) => {
      const ca = cardById(a);
      const cb = cardById(b);
      const ga = ca.keyword === 'GUARD' ? 0 : 1;
      const gb = cb.keyword === 'GUARD' ? 0 : 1;
      return ga - gb || cb.def - ca.def || a - b;
    })
    .slice(0, 3);
  for (const id of guardPicks) {
    const at = rivalDeck.indexOf(id);
    if (at >= 0) rivalDeck.splice(at, 1);
  }
  const state = {
    seed: seed | 0,
    rivalIndex,
    turn: 1,
    phase: 'playing',
    gates: [false, false, false],
    player: {
      keep: RULES.startKeep,
      maxKeep: RULES.startKeep,
      oil: 0,
      deck: playerDeck,
      hand: [],
      discard: [],
      lanes: [null, null, null],
      relics: [...relics],
      chain: 0,
      lastPlayed: null,
      orders: [],
      orderChosen: false,
      nextOilPenalty: 0,
      nextOilBonus: 0,
      shieldNext: 0,
    },
    rival: {
      rivalId: rival.id,
      keep: rivalKeep ?? rival.life,
      maxKeep: rivalKeep ?? rival.life,
      deck: rivalDeck,
      discard: [],
      lanes: guardPicks.map((id) => ({ cardId: id, dmg: 0, bonusDef: rival.passive.guard + 4 })),
      next: null,
      then: null,
      nextStrikeBonus: 0,
      nextGuardBonus: 0,
    },
    stats: {
      turns: 1,
      cardsPlayed: 0,
      strikes: 0,
      damageDealt: 0,
      gatesOpened: 0,
      gatesClosed: 0,
      peakChain: 0,
      rivalCardsBroken: 0,
      playerCardsBroken: 0,
      rivalStrikes: 0,
      ordersChosen: 0,
      refusals: 0,
    },
    lastStrike: null,
    lastOrder: null,
    log: [],
    result: null,
    draft: [],
  };
  state.player.maxKeep = RULES.startKeep + relicValue(state, 'keepBonus');
  state.player.keep = state.player.maxKeep;
  state.player.oil = RULES.startOil + relicValue(state, 'oilPerTurn');
  drawPlayerCard(state, RULES.handStart + relicValue(state, 'openingDraw'));
  const first = drawRivalCard(state);
  const second = drawRivalCard(state);
  state.rival.next = first ? createIntent(state, first) : null;
  state.rival.then = second ? createIntent(state, second) : null;
  state.player.orders = offerOrders(state);
  state.log.push(`Turn 1 — ${rival.name} holds ${LANES[state.rival.next?.lane ?? 0].name}.`);
  return state;
}

export function previewStrike(state, cardId, lane) {
  const card = cardById(cardId);
  const flooded = isFlooded(state, lane);
  const flow = flooded ? flowValue(state) : 0;
  const surge = card.keyword === 'SURGE' && flooded ? RULES.surgeBonus : 0;
  const last = state.player.lastPlayed ? cardById(state.player.lastPlayed) : null;
  const match = last ? (last.suit === card.suit || last.pattern === card.pattern) : false;
  const chainAfter = last ? (match ? state.player.chain + 1 : 0) : state.player.chain;
  const wheel = last ? isWheelNext(last.suit, card.suit) : false;
  const wheelBonus = wheel ? wheelValue(state) : 0;
  const chainBonus = chainAfter * chainStep(state);
  const strikeBonus = relicValue(state, 'strikeBonus');
  const total = card.atk + flow + surge + wheelBonus + chainBonus + strikeBonus;
  const guardInst = state.rival.lanes[lane];
  const guardCard = guardInst ? cardById(guardInst.cardId) : null;
  const guardDef = guardInst ? cardCurDef(state, 'rival', lane) : 0;
  let guardDamage = 0;
  let breakGuard = false;
  let overflow = 0;
  let keepDamage = 0;
  if (guardInst) {
    guardDamage = Math.min(total, guardDef);
    breakGuard = total >= guardDef;
    overflow = breakGuard ? total - guardDef + (card.keyword === 'PIERCE' ? RULES.pierceBonus : 0) : 0;
    keepDamage = overflow;
  } else {
    keepDamage = total;
  }
  const lethal = keepDamage >= state.rival.keep;
  const ownDef = card.def + (flooded ? flowValue(state) : 0) + relicValue(state, 'guardBonus');
  const terms = [`${card.atk}`, `FLOW ${flow}`];
  if (surge > 0) terms.push(`SURGE ${surge}`);
  terms.push(`WHEEL ${wheelBonus}`);
  if (strikeBonus > 0) terms.push(`RELIC ${strikeBonus}`);
  terms.push(`CHAIN +${chainBonus}`);
  const arithmetic = `${terms.join(' + ')} = ${total}`;
  return {
    cardId: card.id,
    cardName: card.name,
    lane,
    base: card.atk,
    flow,
    surge,
    wheel,
    wheelBonus,
    chainAfter,
    chainBonus,
    strikeBonus,
    total,
    flooded,
    match,
    guardName: guardCard?.name ?? null,
    guardDef,
    guardDamage,
    breakGuard,
    overflow,
    pierce: card.keyword === 'PIERCE' ? RULES.pierceBonus : 0,
    keepDamage,
    lethal,
    ownDef,
    arithmetic,
  };
}

export function playCard(state, handIndex, lane) {
  if (state.phase !== 'playing') return { ok: false, reason: 'Duel is over.' };
  if (lane < 0 || lane > 2) return { ok: false, reason: 'Pick a lock lane.' };
  const cardId = state.player.hand[handIndex];
  if (cardId === undefined) return { ok: false, reason: 'No card there.' };
  const card = cardById(cardId);
  if (card.cost > state.player.oil) return { ok: false, reason: `Needs ${card.cost} OIL.` };
  const preview = previewStrike(state, cardId, lane);
  state.player.oil -= card.cost;
  state.player.hand.splice(handIndex, 1);
  const oldOwn = state.player.lanes[lane];
  if (oldOwn) state.player.discard.push(oldOwn.cardId);

  if (card.keyword === 'RALLY') {
    for (const adjacent of [lane - 1, lane + 1]) {
      const inst = state.player.lanes[adjacent];
      if (inst) inst.bonusDef += RULES.rallyBonus;
    }
  }
  state.player.lanes[lane] = {
    cardId,
    dmg: 0,
    bonusDef: relicValue(state, 'guardBonus'),
  };

  const rivalGuard = state.rival.lanes[lane];
  if (rivalGuard) {
    rivalGuard.dmg += preview.guardDamage;
    if (preview.breakGuard) {
      state.rival.lanes[lane] = null;
      state.rival.discard.push(rivalGuard.cardId);
      state.stats.rivalCardsBroken += 1;
      state.rival.keep = Math.max(0, state.rival.keep - preview.keepDamage);
      state.stats.damageDealt += preview.keepDamage;
    }
  } else {
    state.rival.keep = Math.max(0, state.rival.keep - preview.keepDamage);
    state.stats.damageDealt += preview.keepDamage;
  }

  state.player.lastPlayed = cardId;
  state.player.chain = preview.chainAfter;
  state.stats.peakChain = Math.max(state.stats.peakChain, state.player.chain);
  state.stats.cardsPlayed += 1;
  state.stats.strikes += 1;

  if (card.keyword === 'SURGE' && preview.flooded) {
    drawPlayerCard(state, 1);
  }

  state.lastStrike = {
    ...preview,
    cardId,
    cardName: card.name,
    lane,
    actualKeepDamage: preview.keepDamage,
    broke: preview.breakGuard,
    targetGuardName: preview.guardName,
  };
  state.log.push(
    preview.breakGuard
      ? `${card.name} hits ${LANES[lane].short} for ${preview.total}: breaks ${preview.guardName} (${preview.guardDef}) and sends ${preview.keepDamage} to Keep.`
      : rivalGuard
        ? `${card.name} hits ${LANES[lane].short} for ${preview.total} into ${preview.guardName} (${preview.guardDef} DEF).`
        : `${card.name} strikes ${LANES[lane].short} for ${preview.total} to rival Keep.`,
  );
  if (state.rival.keep <= 0) finishVictory(state);
  return { ok: true, card, preview, victory: state.phase === 'victory' };
}

export function openGate(state, lane) {
  if (state.phase !== 'playing') return { ok: false, reason: 'Duel is over.' };
  if (lane < 0 || lane > 2) return { ok: false, reason: 'No such gate.' };
  if (state.gates[lane]) return { ok: false, reason: 'Gate already open.' };
  const cost = gateCost(state, lane);
  if (state.player.oil < cost) return { ok: false, reason: `Gate needs ${cost} OIL.` };
  state.player.oil -= cost;
  state.gates[lane] = true;
  state.stats.gatesOpened += 1;
  const heal = relicValue(state, 'healOnGate');
  if (heal > 0) state.player.keep = Math.min(state.player.maxKeep, state.player.keep + heal);
  state.log.push(`Opened ${LANES[lane].name} gate for ${cost} OIL — lanes ${LANES[lane].short} downstream gain FLOW +${flowValue(state)}.`);
  return { ok: true, lane, cost, flow: flowValue(state) };
}

export function openNextGate(state) {
  const lane = nextClosedGate(state);
  if (lane === -1) return { ok: false, reason: 'All gates are open.' };
  return openGate(state, lane);
}

function applyOrderEffect(state, charter) {
  const { type, value } = charter.effect;
  let extra = '';
  switch (type) {
    case 'oil':
      state.player.oil += value;
      break;
    case 'draw': {
      const drawn = drawPlayerCard(state, value);
      extra = drawn.length ? ` (drew ${drawn.map((id) => cardById(id).name).join(', ')})` : ' (deck empty)';
      break;
    }
    case 'strike':
      state.rival.keep = Math.max(0, state.rival.keep - value);
      state.stats.damageDealt += value;
      break;
    case 'guard':
      for (const inst of state.player.lanes) {
        if (inst) inst.bonusDef += value;
      }
      break;
    case 'flood': {
      const lane = nextClosedGate(state);
      if (lane >= 0) {
        state.gates[lane] = true;
        state.stats.gatesOpened += 1;
        const heal = relicValue(state, 'healOnGate');
        if (heal > 0) state.player.keep = Math.min(state.player.maxKeep, state.player.keep + heal);
        extra = ` (${LANES[lane].name})`;
      } else {
        state.player.oil += 2;
        extra = ' (all gates open: +2 OIL)';
      }
      break;
    }
    case 'chain':
      state.player.chain += value;
      break;
    case 'heal':
      state.player.keep = Math.min(state.player.maxKeep, state.player.keep + value);
      break;
    case 'shield':
      state.player.shieldNext += value;
      break;
    case 'oilNext':
      state.player.nextOilBonus += value;
      break;
    default:
      break;
  }
  return extra;
}

export function chooseOrder(state, index) {
  if (state.phase !== 'playing') return { ok: false, reason: 'Duel is over.' };
  if (state.player.orderChosen) return { ok: false, reason: 'One order per turn.' };
  const order = state.player.orders[index];
  if (!order) return { ok: false, reason: 'No order there.' };
  const charter = charterById(order.charterId);
  if (charter.cost > state.player.oil) return { ok: false, reason: `Order needs ${charter.cost} OIL.` };
  state.player.oil -= charter.cost;
  order.chosen = true;
  state.player.orderChosen = true;
  state.stats.ordersChosen += 1;
  const extra = applyOrderEffect(state, charter);
  state.lastOrder = {
    charterId: charter.id,
    name: charter.name,
    cost: charter.cost,
    text: charter.text,
    refusalText: charter.refusalText,
    extra,
  };
  state.log.push(`Order: ${charter.name} (${charter.cost} OIL) — ${charter.text}${extra}.`);
  if (state.rival.keep <= 0) finishVictory(state);
  return { ok: true, charter, extra, victory: state.phase === 'victory' };
}

export function applyRefusals(state) {
  const applied = [];
  for (const order of state.player.orders) {
    if (order.chosen) continue;
    const charter = charterById(order.charterId);
    const { type, value } = charter.refusal;
    state.stats.refusals += 1;
    switch (type) {
      case 'strike':
        state.rival.nextStrikeBonus += value;
        break;
      case 'guard':
        state.rival.nextGuardBonus += value;
        break;
      case 'heal':
        state.rival.keep = Math.min(state.rival.maxKeep, state.rival.keep + value);
        break;
      case 'oil':
        state.player.nextOilPenalty += value;
        break;
      case 'keep':
        state.player.keep -= value;
        break;
      default:
        break;
    }
    applied.push(`${charter.name}: ${charter.refusalText}`);
    if (state.player.keep <= 0) {
      finishDefeat(state, `Refusal losses (${charter.name})`, value);
      return applied;
    }
  }
  return applied;
}

export function previewIncoming(state) {
  const intent = state.rival.next;
  if (!intent || intent.mode !== 'STRIKE') {
    return { raw: 0, value: 0, net: 0, lane: intent?.lane ?? null, originalLane: intent?.lane ?? null, redirected: false, breaks: false, targetName: null, targetDef: 0, cardName: intent ? cardById(intent.cardId).name : null };
  }
  const card = cardById(intent.cardId);
  let lane = intent.lane;
  let redirected = false;
  const guardAtTarget = state.player.lanes[lane] && cardById(state.player.lanes[lane].cardId).keyword === 'GUARD';
  if (!guardAtTarget) {
    for (let l = 0; l < 3; l += 1) {
      const inst = state.player.lanes[l];
      if (inst && cardById(inst.cardId).keyword === 'GUARD') {
        if (l !== lane) {
          lane = l;
          redirected = true;
        }
        break;
      }
    }
  }
  const raw = intentValue(state, intent);
  let value = Math.max(0, raw - state.player.shieldNext);
  const targetInst = state.player.lanes[lane];
  const targetCard = targetInst ? cardById(targetInst.cardId) : null;
  if (targetCard && targetCard.keyword === 'BRACE') value = Math.max(0, value - RULES.braceReduce);
  const targetDef = targetInst ? cardCurDef(state, 'player', lane) : 0;
  const breaks = targetInst ? value >= targetDef : false;
  const net = targetInst ? (breaks ? value - targetDef : 0) : value;
  return {
    raw,
    value,
    net,
    lane,
    originalLane: intent.lane,
    redirected,
    breaks,
    targetName: targetCard?.name ?? null,
    targetDef,
    cardName: card.name,
  };
}

export function resolveRivalNext(state) {
  const intent = state.rival.next;
  if (!intent) return { skipped: true };
  const card = cardById(intent.cardId);
  const passive = rivalByIndex(state.rivalIndex).passive;
  const events = [];
  if (intent.mode === 'STRIKE') {
    const incoming = previewIncoming(state);
    const lane = incoming.lane;
    let value = incoming.value;
    state.rival.nextStrikeBonus = 0;
    state.player.shieldNext = 0;
    const targetInst = state.player.lanes[lane];
    const targetCard = targetInst ? cardById(targetInst.cardId) : null;
    if (targetInst) {
      const oldDef = cardCurDef(state, 'player', lane);
      targetInst.dmg += value;
      if (value >= oldDef) {
        state.player.lanes[lane] = null;
        state.player.discard.push(targetInst.cardId);
        state.stats.playerCardsBroken += 1;
        const excess = value - oldDef;
        state.player.keep -= excess;
        events.push(`${card.name} (${value}) breaks ${targetCard.name} at ${LANES[lane].name}; ${excess} reaches your Keep.`);
        if (state.player.keep <= 0) {
          finishDefeat(state, `${rivalByIndex(state.rivalIndex).name}'s ${card.name} broke ${targetCard.name} at ${LANES[lane].name} for ${excess}`, excess);
        }
      } else {
        events.push(`${card.name} (${value}) is absorbed by ${targetCard.name} at ${LANES[lane].name}; ${oldDef - value} DEF left.`);
      }
    } else {
      state.player.keep -= value;
      events.push(`${card.name} strikes ${LANES[lane].name} for ${value} — your Keep takes ${value}.`);
      if (state.player.keep <= 0) {
        finishDefeat(state, `${rivalByIndex(state.rivalIndex).name}'s ${card.name} struck ${LANES[lane].name} for ${value}`, value);
      }
    }
    state.rival.discard.push(card.id);
    state.stats.rivalStrikes += 1;
    state.log.push(...events);
    return { mode: 'STRIKE', lane, value, redirected: incoming.redirected, events };
  }
  if (intent.mode === 'GUARD') {
    const value = intentValue(state, intent);
    state.rival.nextGuardBonus = 0;
    const old = state.rival.lanes[intent.lane];
    if (old) state.rival.discard.push(old.cardId);
    state.rival.lanes[intent.lane] = {
      cardId: card.id,
      dmg: 0,
      bonusDef: Math.max(0, value - card.def),
    };
    events.push(`${card.name} takes guard at ${LANES[intent.lane].name} with ${value} DEF.`);
    state.log.push(...events);
    return { mode: 'GUARD', lane: intent.lane, value, events };
  }
  // SABOTAGE
  let lane = intent.lane;
  if (!state.gates[lane]) {
    const open = [0, 1, 2].filter((l) => state.gates[l]);
    lane = open.length > 0 ? Math.max(...open) : -1;
  }
  if (lane >= 0 && state.gates[lane]) {
    state.gates[lane] = false;
    state.stats.gatesClosed += 1;
    events.push(`${card.name} closes ${LANES[lane].name} gate.`);
    for (const side of ['player', 'rival']) {
      for (let l = 0; l < 3; l += 1) {
        const inst = state[side].lanes[l];
        if (!inst) continue;
        if (cardCurDef(state, side, l) <= 0) {
          state[side].lanes[l] = null;
          state[side].discard.push(inst.cardId);
          events.push(`${cardById(inst.cardId).name} is left high and dry at ${LANES[l].name}.`);
        }
      }
    }
  } else {
    events.push(`${card.name} finds no open gate to close.`);
  }
  state.rival.discard.push(card.id);
  state.log.push(...events);
  return { mode: 'SABOTAGE', lane, events };
}

export function advanceRivalQueue(state) {
  state.rival.next = state.rival.then;
  const nextCard = drawRivalCard(state);
  state.rival.then = nextCard ? createIntent(state, nextCard) : null;
}

export function startPlayerTurn(state) {
  state.turn += 1;
  state.stats.turns = state.turn;
  state.player.oil = Math.max(0, RULES.startOil + relicValue(state, 'oilPerTurn') + state.player.nextOilBonus - state.player.nextOilPenalty);
  state.player.nextOilBonus = 0;
  state.player.nextOilPenalty = 0;
  state.player.chain = 0;
  state.player.lastPlayed = null;
  state.player.orderChosen = false;
  state.player.orders = offerOrders(state);
  drawPlayerCard(state, RULES.handDraw + relicValue(state, 'drawPerTurn'));
  state.log.push(`Turn ${state.turn} — ${state.player.oil} OIL, ${state.player.hand.length} cards in hand.`);
}

export function endTurn(state) {
  if (state.phase !== 'playing') return { ok: false, reason: 'Duel is over.' };
  const refusals = applyRefusals(state);
  if (state.phase === 'defeat') return { ok: true, refusals, defeat: true };
  const rivalEvent = resolveRivalNext(state);
  if (state.phase === 'defeat') return { ok: true, refusals, rivalEvent, defeat: true };
  advanceRivalQueue(state);
  startPlayerTurn(state);
  return { ok: true, refusals, rivalEvent, defeat: false };
}

export function finishVictory(state) {
  if (state.phase !== 'playing') return;
  state.phase = 'victory';
  state.rival.keep = 0;
  state.result = {
    winner: 'player',
    rivalName: rivalByIndex(state.rivalIndex).name,
    rivalTitle: rivalByIndex(state.rivalIndex).title,
    turns: state.turn,
    keepLeft: state.player.keep,
    maxKeep: state.player.maxKeep,
    peakChain: state.stats.peakChain,
    damageDealt: state.stats.damageDealt,
    gatesOpened: state.stats.gatesOpened,
    cardsPlayed: state.stats.cardsPlayed,
    guardsBroken: state.stats.rivalCardsBroken,
    ordersChosen: state.stats.ordersChosen,
  };
  state.draft = offerRelics(state, 3);
  state.log.push(`VICTORY — ${state.result.rivalName} yields the lock on turn ${state.turn}.`);
}

export function finishDefeat(state, cause, lossNumber) {
  if (state.phase !== 'playing') return;
  state.phase = 'defeat';
  state.player.keep = 0;
  state.result = {
    winner: 'rival',
    rivalName: rivalByIndex(state.rivalIndex).name,
    rivalTitle: rivalByIndex(state.rivalIndex).title,
    cause,
    lossNumber,
    turns: state.turn,
    keepLeft: 0,
    maxKeep: state.player.maxKeep,
    peakChain: state.stats.peakChain,
    damageDealt: state.stats.damageDealt,
    gatesOpened: state.stats.gatesOpened,
    cardsPlayed: state.stats.cardsPlayed,
  };
  state.log.push(`DEFEAT — ${cause}.`);
}

export function draftRelic(state, relicId) {
  if (state.phase !== 'victory') return false;
  if (!state.draft.includes(relicId)) return false;
  if (state.player.relics.includes(relicId)) return false;
  state.player.relics.push(relicId);
  state.draft = state.draft.filter((id) => id !== relicId);
  state.result.drafted = relicId;
  return true;
}

export function describeCard(cardId) {
  const card = cardById(cardId);
  if (!card) return '';
  return `${card.name} — ${card.cost} OIL, ${card.atk} ATK, ${card.def} DEF, ${card.keyword || 'no keyword'}, ${card.suitInfo.name}/${card.patternInfo.name}`;
}

export { RIVALS, CHARTERS, RELICS, LANES, SUIT_WHEEL, nextSuit, isWheelNext };
