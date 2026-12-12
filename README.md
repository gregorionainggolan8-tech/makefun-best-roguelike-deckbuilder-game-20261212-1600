# EMBERFERRY

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gregorionainggolan8-tech/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gregorionainggolan8-tech/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)


A complete, original roguelike deckbuilder in the browser. Wren, last
lantern-keeper of the ash river, ferries the drowned toward a sunken
lighthouse across 12 landings — battles, elites, rests, shops, events and
treasure — ending at the Sunken Keeper.

**Signature mechanics**

- **Flame**: cards kindle your lantern; others burn Flame for huge effects
  (Pyre, Douse & Endure, Drowned Choir). It gutters by 1 every turn.
- **Silt**: damage-over-time that chokes enemies at the start of their turn.
- **Echo Bell**: replays the last card you played, free.
- Honest enemy **intents**, 30+ cards (attack/skill/power, all upgradeable),
  10 relics, potions, gold, a branching map, seeded runs (`?seed=word`).

**Play**: serve `game/` with any static server (`node serve.ts`), open it in
desktop Chrome. Mouse, or keys 1–9 to play cards and E to end the turn.
No build step, no network requests, no external assets — all art is
CSS/SVG drawn in code, all sound is procedural WebAudio.

**Hand-in**: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` + `screenshots/` to the output and writes `dossier.json`.
