# Ashen Tide — Keeper of the Drowned Light

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/serauis/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/serauis/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder built for the make.fun bounty
[best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/).

The sea took the town, the stairs, and everyone you loved — but the lighthouse lamp
still burns, because you feed it the only fuel left: **your memories**. Your deck is a
life story. Cards you *burn* leave the fight as ash, and every handful of ash makes the
Light burst against the Hollowing. Descend the flooded spiral of rooms — battles, elites,
strange choices, lamp-room rests, a smuggler's cache — and put out the Heart of the Dark
at the bottom, or lose your light trying.

## How to play

- **Map:** click a glowing room to descend. ⚔️ fight · 💀 elite (relic reward) · ❓ strange
  room with a choice · 🔥 rest (heal 30% or upgrade a card) · 🪙 shop · 🫀 the boss.
- **Combat:** each turn draw 5 cards, gain 3 Energy (amber orbs). Click a card to play it;
  targeted cards then ask you to click an enemy. Enemy **intents** above their heads show
  exactly what they will do next — plan around them.
- **Statuses:** 💔 Frayed (+50% damage taken), 🌫️ Dimmed (−25% damage dealt),
  🔥 Kindle (burns through Block each turn), ✨ Flare (+attack damage), 🛡️ Block.
- **Burning:** cards marked *Burn* (and all Powers) exhaust into the ash pile; every 5 ash
  the Light bursts for 12 damage to all enemies and heals you.
- **Rewards:** after each fight pick 1 of 3 new memories (or skip), collect gold, tonics
  and relics, and grow a deck that can survive the Heart.
- **Seeds:** the title screen takes a run seed — same seed, same flooded rooms.

## Controls

| Input | Action |
|---|---|
| Mouse | Click cards, enemies, rooms, choices |
| `1`–`9` | Play / select card in hand (also picks rewards) |
| `Q` `W` `R` | Drink tonic 1 / 2 / 3 |
| `E` or `Space` | End turn |
| `D` | View deck & relics |
| `M` | Peek at the map |
| `H` | Help |
| `Esc` | Cancel targeting / close overlay |

## What's inside

- **36 distinct cards** (attack / skill / power / curse, costs 0–3, every one upgradeable)
  across starter, common, uncommon and rare rarities.
- **13 enemies** — 10 kinds of the Hollowing, 2 elites, and the Heart of the Dark boss —
  each with its own telegraphed intent pattern (attacks, blocks, buffs, debuffs, curses, heals).
- **14 relics**, 4 tonics, 6 story events with choices, a shop with card removal,
  rest-site healing/upgrading, card-reward drafts, victory and death screens with run stats.
- All art is hand-drawn SVG/CSS in code; all sound is WebAudio-synthesized (bells, paper,
  fire). No network requests, no external fonts or libraries, no build step.

## Run it

```sh
node serve.ts        # then open http://localhost:8080/
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Staged screenshot scenes: `?shot=cover`, `?shot=map`, `?shot=reward`, `?shot=boss`.

Hand in the entry (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

```
main.ts                 hand-in program (buildDossier from vendor/)
serve.ts                tiny static server for local play
vendor/makefun-game.ts  kit library, unchanged
game/index.html         page shell
game/src/style.css      all styling: cards, map, combat, rooms
game/src/cards.js       the 36 memory-cards and their effects
game/src/content.js     enemies, encounters, relics, tonics, events
game/src/art.js         every SVG picture, drawn in code
game/src/audio.js       WebAudio-synthesized sound effects
game/src/engine.js      run state, seeded RNG, spiral map, combat rules
game/src/main.js        screens, input, animation, screenshot scenes
screenshots/            1-cover, 2-map, 3-reward, 4-boss (real renders)
CANDIDATES.md           the concept ladder this game was picked from
```

MIT licensed — see `LICENSE`.
