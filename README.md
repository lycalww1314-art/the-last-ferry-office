# the-last-ferry-office

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lycalww1314-art/the-last-ferry-office/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lycalww1314-art/the-last-ferry-office/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

The last ferry has gone, the fog is coming in, and the office door is locked
from the outside. **The Last Ferry Office** is a one-room escape game: three
locks on one door — a keypad fed by a timetable hidden in plain sight, a
brass key kept in a locked desk drawer, and a symbol dial ordered by a
keeper's verse — plus a coat to search, a teapot with a secret, an oil lamp
that reveals chalk writing, moths, and an office cat who has seen it all
before.

Everything is hand-drawn vector art on a canvas with procedural WebAudio
sound: no libraries, no images, no network requests. Play with mouse or
keyboard (Tab + Enter to inspect, digits for the keypad, arrows for the
dial, 1–6 to hold items, H for a hint once the room has stalled).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Handing in (copies `game/` and `screenshots/` to the output directory and
writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the room works

- **Lock I · Keypad** — the timetable poster lists three sailings; one was
  cancelled in fog. Lamplight reveals the keeper's chalk rule and red pencil
  circles: count only the boats that sailed, minutes only, in order.
- **Lock II · Brass key** — a small key hides in the teapot; it opens the
  desk drawer, where the heavy brass door key waits.
- **Lock III · Symbol dial** — the drawer also holds a crank handle and a
  verse. Fit the crank, set the three rings to the verse's order, and turn.

Source is split by job under `game/src/`: `config.js` (puzzle data and
clues), `state.js`, `puzzles.js` (the lock chain), `render-room.js` (the
room), `hud.js` (inventory and panels), `input.js`, `audio.js`, `shots.js`.

---

<sub>Entered on
[make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build
software for cash rewards</sub>
