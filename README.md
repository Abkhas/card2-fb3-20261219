# SUNLOCK STAIRCASE

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb3-20261219/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb3-20261219/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**A bright dawn canal-lock card duel.** Open a lock gate to flood a lane. Every card downstream gains FLOW +3. Chain suit or pattern matches, ride the five-stop suit wheel, buy one of three priced Keeper's Orders, and break the rival captain's keep before their face-up NEXT/THEN breaks yours.

- **144 cards** — 12 named cards for each of 12 captains; the Alder deck is also your starter.
- **12 captains** — each with a named portrait, a 12-card deck, a keep total and a passive rule.
- **36 charters** — three priced orders are offered every turn; buy one, and the refusals you leave behind charge their loss.
- **24 relics** — one starting relic (Brass Compass) and a three-card draft after every victory.
- **5 suits** — Reed, Heron, Lamp, Key, Bell — each told apart by colour and shape, top-left and bottom-right.
- **5 patterns** — TIDE, ARCH, CREW, CARGO, DAWN — a second way to chain.
- **3 locks** — Heron, Barge and Bell, with a brass gate wheel in the centre of the table.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/` is static files and every image is drawn on the canvas.

To hand in the entry locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **Play a card:** drag a hand card onto a lane, or click a card and then click a lane. Keyboard: `A/D` or arrows pick a card, `W/S` or arrows pick a lane, `Space` plays it.
- **Open a gate:** click the central brass wheel (opens the next closed gate in Barge → Bell → Heron order) or a lane's gate icon. Heron costs 2 OIL; Barge and Bell cost 1 OIL. Opening a gate floods that lane and every lane downstream. Flooded cards get FLOW +3 ATK and DEF.
- **Chain:** playing a card that shares a suit or pattern with the previous card this turn raises CHAIN by 1 (+2 ATK per link). Playing the next suit clockwise on the wheel adds WHEEL +6.
- **Keeper's Orders:** three priced options each turn. Buy at most one with `1`, `2` or `3`; each option shows its cost, effect and refusal loss. Unbought orders charge their refusal at end of turn.
- **Rival NEXT/THEN:** both cards are face-up. NEXT resolves at the end of your turn; THEN becomes NEXT next turn. GUARD cards redirect rival strikes to their lane. BRACE reduces a strike by 2. SURGE adds +3 ATK and draws a card in a flooded lane. PIERCE adds +2 overflow when it breaks a guard. RALLY gives adjacent friendly cards +2 DEF.
- **End turn:** click END TURN or press `E`.
- **Victory / Defeat:** break the rival keep to reach a VICTORY screen and draft one of three relics; if your keep reaches 0, DEFEAT names the final blow and what killed you.

## Screenshots

The four real renders are in `screenshots/`:

1. `1-cover.jpg` — live turn-4 table: Oren Tallow with face-up NEXT/THEN, Heron/Barge/Bell lanes, open Barge wheel, Alder Sluice lifted mid-drag with snap ghost, targeting arrow and `8 + FLOW 3 + WHEEL 6 + CHAIN +6 = 23`.
2. `2-title.jpg` — title, mechanic sentence and PLAY.
3. `3-victory.jpg` — VICTORY, duel ledger and three-relic draft.
4. `4-defeat.jpg` — DEFEAT, final blow, cause and symmetric keepers.

`shots.json` lists the `?shot=` query for each. `?autoplay=win|loss|campaign` runs the real engine in the browser for testing.

## Source map

- `game/src/config.js` — tuning numbers, palette and 1024x640 layout.
- `game/src/suits.js` — five suits, five patterns and the suit wheel.
- `game/src/cards.js` — the 144-card table and deck helpers.
- `game/src/rivals.js` — the 12 captains, decks, passives and palettes.
- `game/src/charters.js` — the 36 priced Keeper's Orders.
- `game/src/relics.js` — the 24 relics.
- `game/src/engine.js` — duel rules: lanes, gates, FLOW, chain, orders, refusals, NEXT/THEN.
- `game/src/bot.js` — deterministic keeper bot and browser autoplay.
- `game/src/scene.js` — canvas art: lock staircase, keepers, gate wheel, suit/relic icons.
- `game/src/cards-render.js` — card faces, lifted card, intent cards and relic draft cards.
- `game/src/render.js` — title, table, VICTORY, DEFEAT and hit regions.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/audio.js` — WebAudio synth for clicks, cards, gates, chains, win and loss.
- `game/src/shots.js` — deterministic real-engine screenshot scenes.
- `game/src/main.js` — boot, loop, campaign flow and URL test hooks.
- `tools/bot-test.mjs` — data counts, 12 captains × 5 seeds bot run and campaign check.

## Bot check

```sh
node tools/bot-test.mjs
```

Expected: 144 cards, 12 rivals, 36 charters, 24 relics, 5 suits; 60/60 wins across all 12 captains on seeds 1–5; 12/12 campaign on seed 1.

## License

MIT. See `LICENSE`.
