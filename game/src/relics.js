// The 24 lock-relics. One is owned at the start of a run; each victory offers a draft of three.

const RELIC_ROWS = [
  ['brass-compass', 'Brass Compass', 'oilPerTurn', 1, 'Gain +1 OIL at the start of every turn.', 'compass'],
  ['dawn-lantern', 'Dawn Lantern', 'openingDraw', 1, 'Draw +1 card in your opening hand.', 'lantern'],
  ['heron-feather', 'Heron Feather', 'flowBonus', 1, 'FLOW is +4 instead of +3.', 'feather'],
  ['chain-hook', 'Chain Hook', 'chainBonus', 1, 'Each CHAIN link adds +3 instead of +2.', 'hook'],
  ['wheel-key', 'Wheel Key', 'wheelBonus', 2, 'WHEEL bonus is +8 instead of +6.', 'key'],
  ['gate-grease', 'Gate Grease', 'gateDiscount', 1, 'Opening a gate costs 1 less OIL (min 0).', 'tin'],
  ['keepers-buckler', "Keeper's Buckler", 'guardBonus', 1, 'Every card you play gets +1 DEF.', 'shield'],
  ['flood-marker', 'Flood Marker', 'strikeBonus', 1, 'Every card you play deals +1 ATK.', 'marker'],
  ['stone-keep', 'Stone Keep', 'keepBonus', 4, 'Your Keep starts with +4 (34 total).', 'keep'],
  ['tide-ledger', 'Tide Ledger', 'drawPerTurn', 1, 'Draw +1 card at the start of every turn.', 'ledger'],
  ['sun-dial', 'Sun Dial', 'oilPerTurn', 1, 'Gain +1 more OIL every turn.', 'dial'],
  ['gate-bell', 'Gate Bell', 'healOnGate', 2, 'Heal 2 Keep whenever you open a gate.', 'bell'],
  ['reed-whistle', 'Reed Whistle', 'flowBonus', 1, 'FLOW is +4 instead of +3.', 'whistle'],
  ['oar-chain', 'Oar Chain', 'chainBonus', 1, 'Each CHAIN link adds +3 instead of +2.', 'chain'],
  ['brass-spokes', 'Brass Spokes', 'wheelBonus', 2, 'WHEEL bonus is +8 instead of +6.', 'wheel'],
  ['sump-pump', 'Sump Pump', 'oilPerTurn', 1, 'Gain +1 more OIL every turn.', 'pump'],
  ['lock-quill', 'Lock Quill', 'openingDraw', 1, 'Draw +1 card in your opening hand.', 'quill'],
  ['weir-plate', 'Weir Plate', 'guardBonus', 2, 'Every card you play gets +2 DEF.', 'plate'],
  ['heron-glass', 'Heron Glass', 'strikeBonus', 1, 'Every card you play deals +1 ATK.', 'glass'],
  ['tallow-crate', 'Tallow Crate', 'keepBonus', 5, 'Your Keep starts with +5 (35 total).', 'crate'],
  ['lock-rosary', 'Lock Rosary', 'healOnGate', 3, 'Heal 3 Keep whenever you open a gate.', 'rosary'],
  ['ferry-token', 'Ferry Token', 'gateDiscount', 1, 'Opening a gate costs 1 less OIL (min 0).', 'token'],
  ['dawn-compass', 'Dawn Compass', 'oilPerTurn', 1, 'Gain +1 more OIL every turn.', 'compass'],
  ['grand-ledger', 'Grand Ledger', 'drawPerTurn', 1, 'Draw +1 card at the start of every turn.', 'ledger'],
];

export const RELICS = RELIC_ROWS.map(([id, name, type, value, text, icon]) => ({
  id, name, effect: { type, value }, text, icon,
}));

export const RELIC_COUNT = RELICS.length;

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((relic) => [relic.id, relic]));

export function relicById(id) {
  return RELIC_BY_ID[id] ?? null;
}
