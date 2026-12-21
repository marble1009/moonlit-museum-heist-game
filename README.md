# moonlit-museum-heist-game

> 🎬 **More playable demos + AI video & data services:** [timstory.dpdns.org](https://timstory.dpdns.org/?utm_source=github&utm_medium=readme)

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/marble1009/moonlit-museum-heist-game/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/marble1009/moonlit-museum-heist-game/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**Moonlit Museum Heist** — a top-down stealth game. Three moonlit galleries, one thief, one gem per gallery, one exit. Scarlet guards patrol learnable dotted routes with bright flashlight vision cones clipped by glass display cases and crates; a fully alerted guard gives chase, but breaking line of sight shakes him off. Rotating security cameras sweep the later galleries, laser tripwires spike the alarm if you cross running (sneak to duck under), shadow alcoves hide you, and thrown pebbles pull patrols away. Near misses and a never-seen Ghost bonus reward patience; a clean run earns the Ghost rank.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network. The objective pill at the top always says what to do next: **STEAL THE GEM**, then **ESCAPE TO THE EXIT**.

- **WASD / arrow keys** — move (running footsteps are heard by nearby guards)
- **Shift** — sneak silently, spot slower, and duck under laser tripwires
- **Mouse aim + click, or F** — throw a distraction pebble; guards investigate the noise
- **P** pause · **R** retry gallery · **M** mute · **Enter** start / continue
- Hide in ☾ shadow and behind cover. If the 👁 BEING SEEN meter fills, you're caught.

Source layout, one job per file: `game/levels.js` (the three galleries as data), `game/stealth-systems.js` (pebbles, footstep noise, cameras, lasers, shadow, effects), `game/museum-art.js` (floor, paintings, display-case cover, gem, exit), `game/characters.js` (guards, thief, vision cones), `game/hud.js` (objective pill, detection meter, controls strip, screens), `game/index.html` (core loop: movement, patrol/investigate/chase AI, detection, input).

Deterministic screenshot scenes: `game/index.html?shot=heist`, `?shot=distract`, `?shot=camera`, `?shot=win`, `?shot=title`.

Built with an AI agent for the make.fun bounty above. MIT licensed.
