// Data integrity + deterministic bot check. Run from the repository root:
//   node tools/bot-test.mjs
import { CARDS, CARD_COUNT } from '../game/src/cards.js';
import { RIVALS, RIVAL_COUNT } from '../game/src/rivals.js';
import { CHARTERS, CHARTER_COUNT } from '../game/src/charters.js';
import { RELICS, RELIC_COUNT } from '../game/src/relics.js';
import { SUITS, PATTERNS, LANES } from '../game/src/suits.js';
import { RULES } from '../game/src/config.js';
import { botPlayDuel, botPlayCampaign } from '../game/src/bot.js';

const counts = {
  cards: CARD_COUNT,
  rivals: RIVAL_COUNT,
  charters: CHARTER_COUNT,
  relics: RELIC_COUNT,
  suits: SUITS.length,
  patterns: PATTERNS.length,
  lanes: LANES.length,
};
const uniqueIds = new Set(CARDS.map((card) => card.id)).size;
const uniqueNames = new Set(CARDS.map((card) => card.name)).size;
const assigned = new Set();
for (const rival of RIVALS) {
  for (let i = 0; i < 12; i += 1) assigned.add(rival.deck * 12 + i + 1);
}
const dataOk = counts.cards === 144 && counts.rivals === 12 && counts.charters === 36 && counts.relics === 24
  && counts.suits === 5 && counts.patterns === 5 && counts.lanes === 3
  && uniqueIds === 144 && uniqueNames === 144 && assigned.size === 144;

let wins = 0;
let plays = 0;
const lines = [];
for (let rivalIndex = 0; rivalIndex < RIVAL_COUNT; rivalIndex += 1) {
  const row = [];
  for (let seed = 1; seed <= 5; seed += 1) {
    const state = botPlayDuel({ rivalIndex, seed, relics: [RULES.startingRelic] });
    plays += 1;
    if (state.phase === 'victory') wins += 1;
    row.push(`${state.phase === 'victory' ? 'W' : 'L'}${state.turn}/${state.player.keep}`);
  }
  lines.push(`${String(rivalIndex + 1).padStart(2)} ${RIVALS[rivalIndex].name.padEnd(20)} ${row.join(' ')}`);
}
const campaign = botPlayCampaign(1);
const campaignWins = campaign.results.filter((result) => result.winner === 'player').length;

console.log('Counts:', JSON.stringify(counts));
console.log(`Unique ids ${uniqueIds}/144, unique names ${uniqueNames}/144, cards in rival decks ${assigned.size}/144`);
console.log(lines.join('\n'));
console.log(`Bot result: ${wins}/${plays} wins (12 captains x seeds 1-5)`);
console.log(`Campaign seed 1: ${campaignWins}/12 wins, ${campaign.relics.length} relics owned`);

if (!dataOk || wins !== plays || campaignWins !== 12) {
  console.error('BOT CHECK FAILED');
  process.exit(1);
}
console.log('BOT CHECK PASSED');
