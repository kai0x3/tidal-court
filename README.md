# Lanterns of the Tidal Court — a card duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kai0x3/tidal-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kai0x3/tidal-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entry for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

## The game

**Lanterns of the Tidal Court** is a complete, original card duel against
**The Keeper**, an AI opponent. You both start at **30 ♥ Life** with a 30-card
deck and a hand of five. Every turn your **Tide** grows by one (max 8) and
refills; click a glowing card to play it for its Tide cost.

- **18 original cards** across four suits — ☾ **Moon** (control), ≈ **Wave**
  (tempo), ♨ **Ember** (damage), ❦ **Leaf** (growth) — from the 1-cost
  Glimmer Moth to the 7⚔/6♥ Tidal Dragon. Every card shows its cost, suit,
  rules text, and ⚔ Attack / ♥ Health.
- **Traits that matter:** **Rush** creatures attack at once, **Guard**
  creatures must be attacked first, **Draw / Heal / Bloom** trigger when
  played, and three spells (Spark Sigil, Crashing Wave, Moonlit Blessing)
  swing the board.
- **A real opponent:** the Keeper plays its most expensive affordable cards,
  holds its board-clearing Wave for value, clears your Guards, trades up when
  profitable, and otherwise strikes your Life. Three difficulties
  (Casual 24 ♥ / Standard 30 ♥ / Master 36 ♥ and an extra card).
- **Full loop:** title screen with a card fan, the table with both hands
  (the Keeper's face-down), both boards, Life/Tide/turn/score always visible,
  a narrating log, win and loss screens with score, turns, creatures felled
  and Life left, and instant restart. Fatigue damage ends stalled games.
- Synthesized WebAudio sound effects (no audio files), keyboard play
  (1–8 play a card, E/Enter ends the turn, M mutes), and it plays fully
  offline from `game/index.html` — no network, no libraries, no build step.

## How to play

1. Click **Play the Duel** and pick a Keeper difficulty.
2. Click a glowing card in your hand to play it (Tide pays its cost).
3. Click a gold-ringed creature, then an enemy creature or the Keeper
   himself to attack. Guards must be cleared first.
4. Press **End Turn** and watch the Keeper answer. First to 0 ♥ loses.

## Screenshots

![Title screen](screenshots/1-title.jpg)
![The table mid-duel: both hands, both boards, Life and Tide](screenshots/2-battle.jpg)
![Win screen](screenshots/3-win.jpg)
![Loss screen](screenshots/4-loss.jpg)

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
the judge dossier with the vendored make.fun library in
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — page shell (title, battle, win/loss screens)
- `game/src/cards.js` — the 18-card set, suits and traits
- `game/src/main.js` — game state, Keeper AI, rendering, input, shot states
- `game/src/audio.js` — synthesized sound effects
- `game/src/style.css` — the tidal table and parchment cards
- `screenshots/` — real renders of the game (`?shot=title|battle|win|loss`)
- `main.ts`, `vendor/makefun-game.ts` — make.fun entry program and library

## License

MIT — see [LICENSE](LICENSE).
