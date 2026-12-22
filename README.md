# best-escape-room-game

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/roc-alan/best-escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/roc-alan/best-escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Escape the Drowned Light** — a one-room escape game in a storm-lashed
lighthouse. The lamp-room door has sealed itself behind three locks (a
keypad, a symbol dial and a brass padlock), the causeway is under white
water, and the sea is coming up through the floor: eight minutes of dry
floor. Every clue is in the room, in plain sight — a painting captioned
“the hour the light died”, a stopped clock, a red book of tides, a fern
pot with a secret, and a cat who does not care.

Played with mouse (click the room) and keyboard (1–8 for hotspots, digits
for the keypad, arrows for the dial, H for a hint that costs thirty
seconds). Static files only, no network, no build step; all art is canvas
paths and all sound is synthesized WebAudio (rain, surf, thunder, locks).

## Run it

```sh
python3 -m http.server -d game 8080   # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — state, input and the puzzle chain
- `game/src/art.js` — the whole room, drawn in canvas
- `game/src/story.js` — clues, messages and puzzle answers
- `game/src/audio.js` — synthesized rain, sea and lock sounds
- `screenshots/` — four real renders of the game
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
