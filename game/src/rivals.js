// The 12 named lock-captains of the dawn canal. Each captain owns one 12-card deck,
// one keep total, one passive rule and one original portrait palette.

export const RIVALS = [
  {
    id: 'mirela', name: 'Mirela Vane', title: 'Keeper of the Alder Mirror', deck: 0, life: 50,
    passive: { strike: 0, guard: 0, tide: 0, gateTax: 0, name: 'Fair Mirror', text: 'No passive — a clean mirror duel.' },
    quote: 'Show me a keeper who blinks first.',
    palette: { coat: '#1b8f8a', coatDark: '#0d5f5d', scarf: '#ef6a4c', hat: '#f2c14e', hatBand: '#b43a2c', skin: '#f2c7a0', hair: '#5b3a29', bg: '#ffe2b8' },
  },
  {
    id: 'oren', name: 'Oren Tallow', title: 'The Dawn Ferryman', deck: 1, life: 50,
    passive: { strike: 1, guard: 0, tide: 0, gateTax: 0, name: 'Early Oar', text: 'Every rival STRIKE deals +1.' },
    quote: 'First ferry leaves before the herons wake.',
    palette: { coat: '#2f6fb5', coatDark: '#1c4677', scarf: '#f4b63f', hat: '#fff1cf', hatBand: '#2f6fb5', skin: '#e8b58b', hair: '#2f2a2a', bg: '#d9efff' },
  },
  {
    id: 'sable', name: 'Sable Quill', title: 'Heron Reach Scout', deck: 2, life: 51,
    passive: { strike: 0, guard: 0, tide: 1, gateTax: 0, name: 'Tide Reader', text: 'Rival STRIKE gets +1 in a flooded lane.' },
    quote: 'The water tells me where you will step.',
    palette: { coat: '#6b4fc2', coatDark: '#3d2a7a', scarf: '#55c7d6', hat: '#17324a', hatBand: '#55c7d6', skin: '#f0c9a8', hair: '#1d1a2b', bg: '#e7e0ff' },
  },
  {
    id: 'brannoch', name: 'Brannoch Pike', title: 'Bell Weir Warden', deck: 3, life: 51,
    passive: { strike: 0, guard: 1, tide: 0, gateTax: 0, name: 'Weir Wall', text: 'Every rival GUARD gains +1 DEF.' },
    quote: 'Ring the bell. Then try to pass it.',
    palette: { coat: '#b4532a', coatDark: '#743018', scarf: '#f2c14e', hat: '#3e5b70', hatBand: '#f2c14e', skin: '#d9a57d', hair: '#6b4a2f', bg: '#ffe7cf' },
  },
  {
    id: 'isolde', name: 'Isolde Marrow', title: 'Mistress of the Lock Stair', deck: 4, life: 52,
    passive: { strike: 1, guard: 0, tide: 0, gateTax: 0, name: 'Steep Step', text: 'Every rival STRIKE deals +1.' },
    quote: 'Climb. I have already opened the next gate.',
    palette: { coat: '#c23b5a', coatDark: '#7c2038', scarf: '#ffe39a', hat: '#fffaf0', hatBand: '#c23b5a', skin: '#f4cfa9', hair: '#8a3b2a', bg: '#ffe0e6' },
  },
  {
    id: 'cassian', name: 'Cassian Rook', title: 'Sun Gate Tollkeeper', deck: 5, life: 52,
    passive: { strike: 0, guard: 1, tide: 0, gateTax: 0, name: 'Sun Toll', text: 'Every rival GUARD gains +1 DEF.' },
    quote: 'Sunrise is free. Passing is not.',
    palette: { coat: '#d18a1c', coatDark: '#8f5a0c', scarf: '#17324a', hat: '#17324a', hatBand: '#f4b63f', skin: '#e6b48c', hair: '#3a2c22', bg: '#fff0c7' },
  },
  {
    id: 'nerissa', name: 'Nerissa Fold', title: 'Reed Marsh Navigator', deck: 6, life: 53,
    passive: { strike: 0, guard: 0, tide: 1, gateTax: 0, name: 'Marsh Current', text: 'Rival STRIKE gets +1 in a flooded lane.' },
    quote: 'Every channel bends toward my lock.',
    palette: { coat: '#2f8a62', coatDark: '#1a5a3f', scarf: '#f2a65a', hat: '#e9d8a6', hatBand: '#2f8a62', skin: '#eac09a', hair: '#4a3525', bg: '#dff5e8' },
  },
  {
    id: 'halvard', name: 'Halvard Kest', title: 'Keeper of the Brass Keys', deck: 7, life: 53,
    passive: { strike: 1, guard: 0, tide: 0, gateTax: 0, name: 'Brass Edge', text: 'Every rival STRIKE deals +1.' },
    quote: 'I keep every key on this staircase.',
    palette: { coat: '#8a6a3a', coatDark: '#59411f', scarf: '#55c7d6', hat: '#f4b63f', hatBand: '#59411f', skin: '#e2b58e', hair: '#7a7a7a', bg: '#f7ecd8' },
  },
  {
    id: 'ysra', name: 'Ysra Vane', title: 'Tidal Stair Matron', deck: 8, life: 54,
    passive: { strike: 0, guard: 1, tide: 1, gateTax: 0, name: 'Double Sluice', text: 'Rival GUARD +1 DEF; flooded STRIKE +1.' },
    quote: 'The tide keeps my books, and I keep the tide.',
    palette: { coat: '#1f7fa8', coatDark: '#10506c', scarf: '#f4b63f', hat: '#fffaf0', hatBand: '#1f7fa8', skin: '#f0c7a2', hair: '#2b2b3a', bg: '#d9f3fa' },
  },
  {
    id: 'dax', name: 'Dax Corbel', title: 'Cargo Quay Boss', deck: 9, life: 54,
    passive: { strike: 2, guard: 0, tide: 0, gateTax: 0, name: 'Heavy Cargo', text: 'Every rival STRIKE deals +2.' },
    quote: 'Everything on this canal moves through my quay.',
    palette: { coat: '#a04a1a', coatDark: '#642a0c', scarf: '#17324a', hat: '#17324a', hatBand: '#f2c14e', skin: '#c98f63', hair: '#1d1a1a', bg: '#fae4d4' },
  },
  {
    id: 'orla', name: 'Orla Fen', title: 'Heron Crown Admiral', deck: 10, life: 55,
    passive: { strike: 0, guard: 2, tide: 0, gateTax: 0, name: 'Crown Wall', text: 'Every rival GUARD gains +2 DEF.' },
    quote: 'My guards do not break. They are promoted.',
    palette: { coat: '#3a4f8f', coatDark: '#22305c', scarf: '#e85d4a', hat: '#f4b63f', hatBand: '#3a4f8f', skin: '#f2c9a4', hair: '#d9d9e2', bg: '#e3e8ff' },
  },
  {
    id: 'emeric', name: 'Lord Emeric Sluice', title: 'Grand Lock Chancellor', deck: 11, life: 56,
    passive: { strike: 1, guard: 1, tide: 0, gateTax: 0, name: 'Grand Seal', text: 'Rival STRIKE +1 and GUARD +1 DEF.' },
    quote: 'The staircase ends where I say it ends.',
    palette: { coat: '#5b2a6e', coatDark: '#351642', scarf: '#f4b63f', hat: '#f4b63f', hatBand: '#5b2a6e', skin: '#e8bea0', hair: '#d9d9e2', bg: '#f0e0ff' },
  },
];

export const RIVAL_COUNT = RIVALS.length;

export function rivalByIndex(index) {
  return RIVALS[((index % RIVAL_COUNT) + RIVAL_COUNT) % RIVAL_COUNT];
}
