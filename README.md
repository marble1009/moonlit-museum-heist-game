# moonlit-museum-heist-game

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/marble1009/moonlit-museum-heist-game/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/marble1009/moonlit-museum-heist-game/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**Moonlit Museum Heist** — a top-down stealth game. Three moonlit galleries, patrolling guards with occluded flashlight vision cones and learnable dotted patrol routes, rotating security cameras, shadow alcoves, crates and walls that block line of sight, a gem to steal in each gallery, and an exit door to reach unseen. Guards investigate noises; slipping away at the last moment earns a near-miss bonus, and a clean run earns the Ghost rank.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network.

- **WASD / arrow keys** — move (running footsteps are heard by nearby guards)
- **Shift** — sneak silently (slower, but guards spot you more slowly and from closer)
- **Mouse aim + click, or F** — throw a distraction pebble; guards investigate the noise
- **P** pause · **R** retry gallery · **M** mute · **Enter** start / continue
- Hide in ☾ shadow and behind cover. Steal the gem, grab coins for score, then reach **EXIT**. If the eye meter fills, you're caught.

Source layout: `game/index.html` is the core game (levels, patrols, detection, rendering); `game/stealth-systems.js` owns pebbles, footstep noise, cameras, shadow zones, particles and museum dressing.

Deterministic screenshot scenes: `game/index.html?shot=heist`, `?shot=distract`, `?shot=camera`, `?shot=win`.

Built with an AI agent for the make.fun bounty above. MIT licensed.
