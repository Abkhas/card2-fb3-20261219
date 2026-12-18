// Tuning numbers, the bright dawn palette and the 1024x640 pixel layout used by the renderer.

export const VIEW = { width: 1024, height: 640 };

export const RULES = {
  startKeep: 30,
  startOil: 3,
  handStart: 5,
  handDraw: 1,
  maxHand: 8,
  flowBase: 3,
  wheelBase: 6,
  chainBase: 2,
  surgeBonus: 3,
  braceReduce: 2,
  pierceBonus: 2,
  rallyBonus: 2,
  gateCosts: [2, 1, 1],
  gateOrder: [1, 2, 0],
  offersPerTurn: 3,
  maxTurns: 40,
  startingRelic: 'brass-compass',
};

export const COLORS = {
  ink: '#17324a',
  inkSoft: '#3e5b70',
  cream: '#fffaf0',
  creamDeep: '#f7e8c9',
  paper: '#fffdf7',
  skyTop: '#ffe9c4',
  skyMid: '#ffd9a8',
  skyLow: '#c9eef0',
  water: '#55c7d6',
  waterDeep: '#1a97b0',
  waterLight: '#b8f0f4',
  brass: '#e0a52e',
  brassDark: '#9b6518',
  brassLight: '#ffe39a',
  coral: '#e85d4a',
  coralDark: '#b43a2c',
  gold: '#f4b63f',
  emerald: '#2aa876',
  navy: '#17324a',
  panel: 'rgba(255, 250, 240, 0.94)',
  panelLine: 'rgba(23, 50, 74, 0.16)',
  shadow: 'rgba(23, 50, 74, 0.22)',
  danger: '#d93a2f',
  good: '#128a63',
};

export const FONT_UI = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

// Pixel layout at 1024x640. The lifted card on the cover sits in the left margin so it never
// covers the three priced orders, the chain strip or the acting rival.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1024, h: 48 },
  rival: { x: 0, y: 48, w: 1024, h: 166 },
  board: { x: 0, y: 214, w: 1024, h: 168 },
  chain: { x: 164, y: 382, w: 846, h: 26 },
  orders: { x: 164, y: 410, w: 848, h: 56 },
  hand: { x: 0, y: 468, w: 1024, h: 172 },
  lanes: [
    { x: 52, w: 322, rivalCardX: 170, playerCardX: 272, headerX: 170, gateX: 60 },
    { x: 384, w: 360, rivalCardX: 390, playerCardX: 642, headerX: 390, gateX: 0 },
    { x: 754, w: 250, rivalCardX: 762, playerCardX: 880, headerX: 762, gateX: 762 },
  ],
  card: { y: 240, w: 96, h: 134 },
  gate: { x: 496, y: 240, size: 140 },
  rivalCharacter: { x: 44, y: 46, w: 174, h: 168 },
  rivalNext: { x: 286, y: 50, w: 110, h: 140 },
  rivalThen: { x: 410, y: 50, w: 110, h: 140 },
  rivalBanner: { x: 270, y: 190, w: 530, h: 24 },
  rivalLife: { x: 908, y: 112, size: 64 },
  incoming: { x: 908, y: 184, size: 48 },
  orderButton: { x: 164, y: 411, w: 278, h: 54, gap: 7 },
  handCard: { y: 472, w: 118, h: 164 },
  lifted: { x: 4, y: 238, w: 160, h: 224 },
  endTurn: { x: 824, y: 566, w: 180, h: 64 },
  playerKeep: { x: 22, y: 536, size: 64 },
  playerOil: { x: 132, y: 532, size: 40 },
  relicRow: { x: 16, y: 584, w: 196, h: 24, gap: 3 },
};

export const KEYWORD_TEXT = {
  GUARD: 'GUARD: rival NEXT strikes redirect here.',
  SURGE: 'SURGE: flooded lane adds +3 ATK and draws 1.',
  BRACE: 'BRACE: takes 2 less damage from each rival strike.',
  PIERCE: 'PIERCE: breaking a guard adds +2 overflow to Keep.',
  RALLY: 'RALLY: adjacent friendly cards gain +2 DEF.',
};
