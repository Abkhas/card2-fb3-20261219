// Suits, patterns and the five-stop suit wheel. Every card carries one suit and one pattern;
// both are shown on the card face, and both feed the chain and wheel bonuses.

export const SUIT_WHEEL = ['reed', 'heron', 'lamp', 'key', 'bell'];

export const SUITS = [
  { id: 'reed', name: 'Reed', color: '#178f63', dark: '#0b5f42', light: '#d9f5e8', shape: 'reed' },
  { id: 'heron', name: 'Heron', color: '#1677d2', dark: '#0b4c8c', light: '#dcefff', shape: 'heron' },
  { id: 'lamp', name: 'Lamp', color: '#e08a00', dark: '#9a5a00', light: '#fff0c7', shape: 'lamp' },
  { id: 'key', name: 'Key', color: '#d6453a', dark: '#8f241d', light: '#ffe0dc', shape: 'key' },
  { id: 'bell', name: 'Bell', color: '#7448c9', dark: '#4a2a8a', light: '#ece1ff', shape: 'bell' },
];

export const SUIT_BY_ID = Object.fromEntries(SUITS.map((suit) => [suit.id, suit]));

export const PATTERNS = [
  { id: 'tide', name: 'TIDE', color: '#0e7c9a', light: '#d9f3fa' },
  { id: 'arch', name: 'ARCH', color: '#8a5a2b', light: '#f6e8d6' },
  { id: 'crew', name: 'CREW', color: '#2f6b3a', light: '#dff1e2' },
  { id: 'cargo', name: 'CARGO', color: '#a04a1a', light: '#fae4d4' },
  { id: 'dawn', name: 'DAWN', color: '#c47a00', light: '#fff0c7' },
];

export const PATTERN_BY_ID = Object.fromEntries(PATTERNS.map((pattern) => [pattern.id, pattern]));

export const LANES = [
  { id: 'heron', name: 'Heron Lock', short: 'Heron', gateCost: 2 },
  { id: 'barge', name: 'Barge Lock', short: 'Barge', gateCost: 1 },
  { id: 'bell', name: 'Bell Lock', short: 'Bell', gateCost: 1 },
];

/** The next suit clockwise on the suit wheel, or null for an unknown id. */
export function nextSuit(suitId) {
  const index = SUIT_WHEEL.indexOf(suitId);
  return index === -1 ? null : SUIT_WHEEL[(index + 1) % SUIT_WHEEL.length];
}

/** True when `candidate` is the wheel-next suit after `previous`. */
export function isWheelNext(previous, candidate) {
  return previous !== null && previous !== undefined && nextSuit(previous) === candidate;
}
