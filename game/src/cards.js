// The 144-card lock-keepers' deck: 12 named cards for each of the 12 captains.
// Card 1-12 (Alder) is also the player's starter deck. Each row is
// [suit, pattern, oil cost, ATK, DEF, keyword].

import { SUIT_BY_ID, PATTERN_BY_ID } from './suits.js';
import { KEYWORD_TEXT } from './config.js';

const NAME_HEADS = [
  'Alder', 'Brine', 'Cinder', 'Dawn', 'Ember', 'Fen',
  'Gale', 'Harbor', 'Ivy', 'Jetty', 'Kelp', 'Lantern',
];

const NAME_TAILS = [
  'Gate', 'Heron', 'Lamp', 'Key', 'Bell', 'Reed',
  'Barge', 'Weir', 'Sluice', 'Paddle', 'Mooring', 'Ferry',
];

const CARD_ROWS = [
  // 1 Alder — starter deck and Captain Mirela Vane's mirror deck
  ['reed', 'tide', 1, 3, 4, 'GUARD'],
  ['heron', 'arch', 1, 4, 3, 'SURGE'],
  ['lamp', 'dawn', 1, 4, 3, 'BRACE'],
  ['key', 'cargo', 1, 3, 4, 'PIERCE'],
  ['bell', 'crew', 2, 6, 5, 'GUARD'],
  ['reed', 'crew', 2, 5, 6, 'RALLY'],
  ['heron', 'tide', 2, 6, 5, 'SURGE'],
  ['lamp', 'arch', 2, 5, 6, 'BRACE'],
  ['key', 'dawn', 3, 8, 7, 'PIERCE'],
  ['bell', 'cargo', 3, 8, 8, 'GUARD'],
  ['reed', 'arch', 0, 2, 2, ''],
  ['heron', 'dawn', 1, 4, 4, ''],

  // 2 Brine — Captain Oren Tallow, the Dawn Ferry
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 4, 4, ''],
  ['lamp', 'dawn', 1, 4, 3, 'SURGE'],
  ['key', 'cargo', 1, 4, 3, 'PIERCE'],
  ['bell', 'crew', 2, 6, 5, ''],
  ['reed', 'crew', 2, 6, 5, 'GUARD'],
  ['heron', 'tide', 2, 7, 5, 'SURGE'],
  ['lamp', 'arch', 2, 6, 5, 'BRACE'],
  ['key', 'dawn', 3, 9, 7, 'PIERCE'],
  ['bell', 'cargo', 3, 9, 8, 'GUARD'],
  ['reed', 'dawn', 1, 4, 4, 'RALLY'],
  ['heron', 'cargo', 2, 6, 6, ''],

  // 3 Cinder — Captain Sable Quill, the Heron Reach
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 4, 3, 'SURGE'],
  ['lamp', 'dawn', 1, 5, 3, 'SURGE'],
  ['key', 'cargo', 1, 4, 3, 'PIERCE'],
  ['bell', 'crew', 2, 7, 5, ''],
  ['reed', 'crew', 2, 6, 5, 'GUARD'],
  ['heron', 'tide', 2, 7, 5, 'SURGE'],
  ['lamp', 'arch', 2, 6, 5, 'BRACE'],
  ['key', 'dawn', 3, 9, 7, 'PIERCE'],
  ['bell', 'cargo', 3, 9, 8, ''],
  ['reed', 'dawn', 1, 4, 4, 'RALLY'],
  ['key', 'arch', 2, 7, 6, 'PIERCE'],

  // 4 Dawn — Captain Brannoch Pike, the Bell Weir
  ['reed', 'tide', 0, 2, 3, 'GUARD'],
  ['heron', 'arch', 1, 3, 5, 'GUARD'],
  ['lamp', 'dawn', 1, 4, 4, 'BRACE'],
  ['key', 'cargo', 1, 4, 4, ''],
  ['bell', 'crew', 2, 6, 6, 'GUARD'],
  ['reed', 'crew', 2, 5, 7, 'RALLY'],
  ['heron', 'tide', 2, 6, 6, 'BRACE'],
  ['lamp', 'arch', 2, 6, 6, 'GUARD'],
  ['key', 'dawn', 3, 8, 8, 'BRACE'],
  ['bell', 'cargo', 3, 8, 9, 'GUARD'],
  ['reed', 'dawn', 1, 4, 4, 'RALLY'],
  ['bell', 'tide', 2, 6, 7, 'GUARD'],

  // 5 Ember — Captain Isolde Marrow, the Lock Stair
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 5, 3, ''],
  ['lamp', 'dawn', 1, 5, 3, 'SURGE'],
  ['key', 'cargo', 1, 4, 3, 'PIERCE'],
  ['bell', 'crew', 2, 7, 5, ''],
  ['reed', 'crew', 2, 7, 5, ''],
  ['heron', 'tide', 2, 8, 5, 'SURGE'],
  ['lamp', 'arch', 2, 6, 5, 'BRACE'],
  ['key', 'dawn', 3, 10, 7, 'PIERCE'],
  ['bell', 'cargo', 3, 9, 7, ''],
  ['reed', 'dawn', 1, 5, 4, ''],
  ['key', 'arch', 2, 7, 6, 'PIERCE'],

  // 6 Fen — Captain Cassian Rook, the Sun Gate
  ['reed', 'tide', 0, 2, 2, 'RALLY'],
  ['heron', 'arch', 1, 4, 4, ''],
  ['lamp', 'dawn', 1, 4, 4, 'BRACE'],
  ['key', 'cargo', 1, 4, 4, ''],
  ['bell', 'crew', 2, 6, 6, 'RALLY'],
  ['reed', 'crew', 2, 6, 6, 'GUARD'],
  ['heron', 'tide', 2, 6, 6, 'BRACE'],
  ['lamp', 'arch', 2, 6, 6, 'RALLY'],
  ['key', 'dawn', 3, 8, 8, 'BRACE'],
  ['bell', 'cargo', 3, 8, 8, 'GUARD'],
  ['reed', 'dawn', 1, 4, 5, 'RALLY'],
  ['heron', 'crew', 2, 6, 7, 'BRACE'],

  // 7 Gale — Captain Nerissa Fold, the Reed Marsh
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 4, 4, ''],
  ['lamp', 'dawn', 1, 5, 3, 'SURGE'],
  ['key', 'cargo', 1, 4, 4, 'PIERCE'],
  ['bell', 'crew', 2, 7, 5, ''],
  ['reed', 'crew', 2, 6, 6, 'GUARD'],
  ['heron', 'tide', 2, 7, 6, ''],
  ['lamp', 'arch', 2, 6, 6, 'BRACE'],
  ['key', 'dawn', 3, 9, 7, 'PIERCE'],
  ['bell', 'cargo', 3, 9, 8, 'GUARD'],
  ['reed', 'dawn', 1, 4, 4, 'RALLY'],
  ['heron', 'cargo', 2, 7, 6, 'SURGE'],

  // 8 Harbor — Captain Halvard Kest, the Brass Keys
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 4, 4, 'GUARD'],
  ['lamp', 'dawn', 1, 5, 4, ''],
  ['key', 'cargo', 1, 4, 4, 'PIERCE'],
  ['bell', 'crew', 2, 7, 6, ''],
  ['reed', 'crew', 2, 7, 6, 'RALLY'],
  ['heron', 'tide', 2, 7, 6, 'SURGE'],
  ['lamp', 'arch', 2, 6, 7, 'BRACE'],
  ['key', 'dawn', 3, 9, 8, 'PIERCE'],
  ['bell', 'cargo', 3, 9, 8, 'GUARD'],
  ['reed', 'dawn', 1, 4, 4, ''],
  ['bell', 'tide', 2, 7, 6, 'GUARD'],

  // 9 Ivy — Captain Ysra Vane, the Tidal Stair
  ['reed', 'tide', 0, 2, 3, 'GUARD'],
  ['heron', 'arch', 1, 4, 5, 'GUARD'],
  ['lamp', 'dawn', 1, 4, 4, 'BRACE'],
  ['key', 'cargo', 1, 4, 4, ''],
  ['bell', 'crew', 2, 6, 7, 'GUARD'],
  ['reed', 'crew', 2, 6, 7, 'RALLY'],
  ['heron', 'tide', 2, 7, 6, ''],
  ['lamp', 'arch', 2, 6, 7, 'BRACE'],
  ['key', 'dawn', 3, 9, 8, 'PIERCE'],
  ['bell', 'cargo', 3, 8, 9, 'GUARD'],
  ['reed', 'dawn', 1, 4, 5, 'RALLY'],
  ['heron', 'crew', 2, 7, 7, 'GUARD'],

  // 10 Jetty — Captain Dax Corbel, the Cargo Quay
  ['reed', 'tide', 0, 2, 2, ''],
  ['heron', 'arch', 1, 5, 4, 'SURGE'],
  ['lamp', 'dawn', 1, 5, 4, 'SURGE'],
  ['key', 'cargo', 1, 5, 4, 'PIERCE'],
  ['bell', 'crew', 2, 7, 6, ''],
  ['reed', 'crew', 2, 7, 6, ''],
  ['heron', 'tide', 2, 8, 6, 'SURGE'],
  ['lamp', 'arch', 2, 6, 7, 'BRACE'],
  ['key', 'dawn', 3, 10, 8, 'PIERCE'],
  ['bell', 'cargo', 3, 10, 8, ''],
  ['reed', 'dawn', 1, 5, 4, 'RALLY'],
  ['key', 'arch', 2, 8, 6, 'PIERCE'],

  // 11 Kelp — Captain Orla Fen, the Heron Crown
  ['reed', 'tide', 0, 2, 3, 'GUARD'],
  ['heron', 'arch', 1, 4, 5, 'GUARD'],
  ['lamp', 'dawn', 1, 4, 5, 'BRACE'],
  ['key', 'cargo', 1, 4, 5, ''],
  ['bell', 'crew', 2, 6, 7, 'GUARD'],
  ['reed', 'crew', 2, 6, 8, 'RALLY'],
  ['heron', 'tide', 2, 7, 7, 'BRACE'],
  ['lamp', 'arch', 2, 6, 8, 'GUARD'],
  ['key', 'dawn', 3, 9, 9, 'BRACE'],
  ['bell', 'cargo', 3, 9, 10, 'GUARD'],
  ['reed', 'dawn', 1, 4, 5, 'RALLY'],
  ['heron', 'crew', 2, 7, 7, ''],

  // 12 Lantern — Lord Emeric Sluice, the Grand Lock
  ['reed', 'tide', 0, 2, 3, 'GUARD'],
  ['heron', 'arch', 1, 5, 5, 'SURGE'],
  ['lamp', 'dawn', 1, 5, 4, 'BRACE'],
  ['key', 'cargo', 1, 5, 4, 'PIERCE'],
  ['bell', 'crew', 2, 8, 6, 'GUARD'],
  ['reed', 'crew', 2, 7, 7, 'RALLY'],
  ['heron', 'tide', 2, 8, 6, 'SURGE'],
  ['lamp', 'arch', 2, 7, 7, 'BRACE'],
  ['key', 'dawn', 3, 10, 8, 'PIERCE'],
  ['bell', 'cargo', 3, 10, 9, 'GUARD'],
  ['reed', 'dawn', 1, 5, 5, 'RALLY'],
  ['key', 'arch', 2, 8, 7, 'PIERCE'],
];

export const CARDS = CARD_ROWS.map((row, index) => {
  const [suit, pattern, cost, atk, def, keyword] = row;
  const deck = Math.floor(index / 12);
  const slot = index % 12;
  const name = `${NAME_HEADS[deck]} ${NAME_TAILS[slot]}`;
  return {
    id: index + 1,
    name,
    suit,
    pattern,
    cost,
    atk,
    def,
    keyword,
    deck,
    suitInfo: SUIT_BY_ID[suit],
    patternInfo: PATTERN_BY_ID[pattern],
    text: keyword ? KEYWORD_TEXT[keyword] : 'No keyword — pure lock and load.',
  };
});

export const CARD_COUNT = CARDS.length;
export const STARTER_DECK = CARDS.slice(0, 12).map((card) => card.id);

export function cardById(id) {
  return CARDS[id - 1] ?? null;
}

export function deckForRival(rivalIndex) {
  const start = (rivalIndex % 12) * 12;
  return CARDS.slice(start, start + 12).map((card) => card.id);
}

export function cardArithmeticLabel(card) {
  const keyword = card.keyword ? card.keyword : 'LOCK';
  return `${keyword} · ${card.patternInfo.name}`;
}
