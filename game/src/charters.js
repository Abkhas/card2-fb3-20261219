// The 36 priced Keeper's Orders (charters). Three are offered each turn; you may buy one,
// and the two you refuse (or all three, if you buy none) charge their refusal loss.

const CHARTER_ROWS = [
  ['Keystone Cadence', 0, 'chain', 2, 'guard', 2],
  ['Bail the Sump', 1, 'oil', 2, 'strike', 2],
  ['Borrow the Tow Rope', 0, 'draw', 1, 'oil', 1],
  ['Sound the Lock Bell', 1, 'strike', 3, 'heal', 2],
  ['Grease the Hinge', 1, 'flood', 0, 'guard', 2],
  ['Double the Watch', 1, 'guard', 2, 'strike', 2],
  ["Heron's Shortcut", 1, 'draw', 2, 'oil', 1],
  ["Keeper's Tithe", 0, 'oil', 1, 'keep', 1],
  ['Patch the Paddle', 1, 'heal', 3, 'strike', 2],
  ['Brace the Beam', 0, 'shield', 2, 'guard', 1],
  ['Dawn Ledger', 1, 'oilNext', 2, 'strike', 2],
  ['Sluice the Channel', 1, 'flood', 0, 'oil', 1],
  ['Midsummer Bribe', 1, 'oil', 3, 'keep', 2],
  ["Reed-Cutter's Due", 0, 'strike', 1, 'guard', 1],
  ['Lantern Oil', 0, 'oil', 1, 'strike', 1],
  ['Rope and Pulley', 1, 'draw', 1, 'guard', 1],
  ['Gate-Wheel Kick', 1, 'flood', 0, 'strike', 2],
  ["Keeper's Round", 0, 'heal', 2, 'keep', 1],
  ['Brass Polishing', 1, 'oilNext', 2, 'guard', 1],
  ["Ferryman's Favor", 1, 'draw', 2, 'heal', 2],
  ['Toll Collector', 1, 'oil', 2, 'oil', 1],
  ['Heron Feather', 0, 'shield', 3, 'keep', 1],
  ['Barge Hook', 1, 'strike', 4, 'heal', 2],
  ['Lock-Step Drill', 1, 'chain', 3, 'guard', 2],
  ['Sunshade Pledge', 0, 'guard', 1, 'oil', 1],
  ['Tallow Candle', 0, 'draw', 1, 'keep', 1],
  ['Paddle Splash', 1, 'guard', 3, 'strike', 2],
  ["Weir Warden's Writ", 2, 'flood', 0, 'heal', 2],
  ['Cargo Manifest', 1, 'draw', 2, 'guard', 1],
  ['Midnight Oil', 1, 'oilNext', 2, 'oil', 1],
  ['Sluice Gate Song', 1, 'chain', 2, 'strike', 2],
  ["Keeper's Vigil", 1, 'heal', 4, 'keep', 2],
  ['Brass Key Ring', 2, 'oil', 3, 'strike', 3],
  ['Towpath Sprint', 0, 'strike', 2, 'keep', 1],
  ["Heron's Patience", 1, 'shield', 4, 'strike', 2],
  ['Grand Lock Charter', 2, 'strike', 6, 'heal', 3],
];

export function effectText(type, value) {
  switch (type) {
    case 'oil': return `Gain ${value} OIL`;
    case 'draw': return `Draw ${value} card${value === 1 ? '' : 's'}`;
    case 'strike': return `Deal ${value} to rival Keep`;
    case 'guard': return `Your lane cards +${value} DEF`;
    case 'flood': return 'Open next gate FREE';
    case 'chain': return `Chain +${value} now`;
    case 'heal': return `Heal ${value} Keep`;
    case 'shield': return `Next rival strike -${value}`;
    case 'oilNext': return `+${value} OIL next turn`;
    default: return type;
  }
}

export function refusalText(type, value) {
  switch (type) {
    case 'strike': return `Refuse: rival next strike +${value}`;
    case 'guard': return `Refuse: rival next guard +${value} DEF`;
    case 'heal': return `Refuse: rival heals ${value}`;
    case 'oil': return `Refuse: -${value} OIL next turn`;
    case 'keep': return `Refuse: lose ${value} Keep`;
    default: return `Refuse: ${type}`;
  }
}

export function effectShort(type, value) {
  switch (type) {
    case 'oil': return `+${value} OIL`;
    case 'draw': return `Draw ${value}`;
    case 'strike': return `${value} to rival Keep`;
    case 'guard': return `Lane cards +${value} DEF`;
    case 'flood': return 'Open next gate FREE';
    case 'chain': return `Chain +${value} now`;
    case 'heal': return `Heal ${value} Keep`;
    case 'shield': return `Next strike -${value}`;
    case 'oilNext': return `+${value} OIL next turn`;
    default: return type;
  }
}

export function refusalShort(type, value) {
  switch (type) {
    case 'strike': return `+${value} rival strike`;
    case 'guard': return `+${value} rival guard DEF`;
    case 'heal': return `rival heals ${value}`;
    case 'oil': return `-${value} OIL next turn`;
    case 'keep': return `lose ${value} Keep`;
    default: return type;
  }
}

export const CHARTERS = CHARTER_ROWS.map(([name, cost, effectType, effectValue, refusalType, refusalValue], index) => ({
  id: index + 1,
  name,
  cost,
  effect: { type: effectType, value: effectValue },
  refusal: { type: refusalType, value: refusalValue },
  text: effectText(effectType, effectValue),
  refusalText: refusalText(refusalType, refusalValue),
  short: effectShort(effectType, effectValue),
  refusalShort: refusalShort(refusalType, refusalValue),
}));

export const CHARTER_COUNT = CHARTERS.length;

export function charterById(id) {
  return CHARTERS[id - 1] ?? null;
}
