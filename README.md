# flight-game-20261219-entry

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/yusufzmmz/flight-game-20261219-entry/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/yusufzmmz/flight-game-20261219-entry/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**OTTERWING ATLAS — 8 aircraft · 12 sorties · 74 rings · 6 airfields · 4 modes.** An original chase-and-cockpit flight game in plain JavaScript and canvas, no engine, no build step, no network. Fly a named roster (Otter Pup trainer to Nightjar Ace) through 12 named sorties over patchwork farmland, a winding river, pine ridges, harbour town and mesa: thread gold rings, drop medicine and letter sacks on targets, mark rescue flares, crab into crosswind finals, and outrun three named storm fronts (Glass Squall, Iron Hail, Lantern Gale) that chew the hull. Throttle and turn discipline are real — climbs bleed speed, wings stall, cargo makes turns heavy, fuel runs out — and every landing is scored on centreline, sink and speed. Stars unlock aircraft, cash and 12 named refits and 12 feats build the career across 4 modes (Career Sorties, Ring Trial, Storm Rescue, Landing School).

The aircraft stays in frame with lit instruments: altitude, speed and heading on the HUD, a cockpit view with moving dials, attitude ball, warning lamps and yoke (C swaps cameras), an objective chevron with distance, fuel/hull/throttle bars, and an atlas minimap of the 6 fields. Controls: **W/S** throttle, **↑/↓** pitch, **←/→** or **A/D** bank, mouse steers, **Space** drops cargo or a flare, **Enter** flies, **P** pauses, **M** mutes the synthesised engine, wind and thunder.

Source is split one job per file under `game/src/`: `config.js` the named roster and sorties, `world.js` the flight simulation, `terrain.js` the projected country, `plane.js` the aircraft, `cockpit.js` instruments and HUD, `screens.js` hangar board and report, `shots.js` deterministic screenshot scenes, with `input.js`, `audio.js` and `random.js` in support. `main.ts` hands the game in with the vendored make.fun library.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
