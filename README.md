# SKY COURIER — Island Run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/sybl2710-creator/best-flight-game-20261126-0057/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/sybl2710-creator/best-flight-game-20261126-0057/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

SKY COURIER is an original Three.js flight game over a procedural tropical
island. Fly a low-poly prop plane through 8 glowing target rings, mind your
fuel, and land back on the runway — or push your luck in Free Flight. Three
missions (Ring Run, Courier, Free Flight), chase + cockpit cameras, throttle /
pitch / roll / yaw, stall and crash physics, and a live HUD with altitude,
speed, heading, rings, score and time.

## Play it

No build step, no network. Serve `game/` with any static file server and open
`index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

- W/S throttle up/down · Arrow keys or mouse pitch/roll · A/D yaw
- C switch camera (chase / cockpit) · P pause · R restart · M mute

## What is in the game

- Procedural island: heightfield terrain, sea, beaches, trees, houses, a
  hangar, windsock and drifting clouds; a marked runway with lights.
- 8 glowing target rings with an autopilot-friendly flight model: lift, drag,
  stall, fuel burn, crash and landing detection.
- Mission flow: title screen, in-flight HUD (altitude, speed, heading, rings,
  score, timer, throttle, fuel), mission-complete and crash screens.
- Procedural WebAudio sounds only (engine, wind, ring chimes) — no audio
  files, no network requests at runtime.
- Fixed-step simulation decoupled from rendering; deterministic staged frames
  via `?shot=start|play|end&seed=N` (see `shots.json`).

## Tech

- three.js, vendored byte-for-byte under `game/vendor/three/` and loaded
  through a single import map in `game/index.html`.
- Static ES modules, procedural geometry and audio — no external assets, no
  network requests at runtime.
- `main.ts` (Node 22) copies `game/` and `screenshots/` into the output
  directory and builds `dossier.json` with the kit's unchanged
  `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=cxn0skwa&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
