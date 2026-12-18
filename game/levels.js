"use strict";
/* levels.js — the three galleries of Moonlit Museum Heist, as data.
   Each gallery: walls and crates that block sight lines, guard patrol routes,
   coins, the gem on its pedestal, and the exit door. Difficulty climbs:
   Gallery I teaches patrols and pebbles, Gallery II adds a sweeping security
   camera and laser tripwires, Gallery III adds a second camera, more lasers
   and four guards. Shadow alcoves (safe, harder to spot) live here too. */

const LEVELS = [
  { name: "Gallery I — The Sapphire", gemName: "Moon Sapphire", gemColor: "#4fc9ff",
    feature: "Patrolling guards — throw a pebble (click) to pull them away",
    start: { x: 82, y: 500 }, gem: { x: 838, y: 150 }, exit: { x: 858, y: 492 },
    walls: [[210, 150, 26, 230], [430, 260, 26, 220], [650, 140, 26, 230],
            [210, 150, 246, 24], [650, 356, 190, 24]],
    crates: [[300, 430, 54, 54], [520, 150, 54, 54], [740, 430, 54, 54],
             [120, 270, 48, 48], [545, 430, 48, 48]],
    guards: [{ path: [[320, 200], [320, 420]], speed: 62 },
             { path: [[760, 210], [560, 210]], speed: 55 }],
    coins: [[150, 150], [480, 120], [760, 310], [380, 520]] },
  { name: "Gallery II — The Emerald", gemName: "Verdant Emerald", gemColor: "#2fe8a0",
    feature: "NEW: security camera + laser tripwires — sneak (Shift) to duck under",
    start: { x: 78, y: 130 }, gem: { x: 340, y: 320 }, exit: { x: 868, y: 500 },
    walls: [[180, 230, 300, 24], [480, 230, 24, 190], [180, 420, 300, 24],
            [650, 140, 24, 220], [650, 380, 220, 24]],
    crates: [[300, 130, 52, 52], [560, 300, 52, 52], [760, 250, 56, 56],
             [120, 350, 48, 48], [560, 480, 52, 52], [790, 120, 46, 46]],
    guards: [{ path: [[250, 180], [700, 180]], speed: 70 },
             { path: [[580, 470], [580, 290]], speed: 64 },
             { path: [[830, 450], [700, 450]], speed: 58 }],
    coins: [[120, 520], [430, 140], [730, 320], [880, 160], [250, 480]] },
  { name: "Gallery III — The Star Ruby", gemName: "Star Ruby", gemColor: "#ff5470",
    feature: "Four guards, two cameras, two lasers — the full museum",
    start: { x: 640, y: 520 }, gem: { x: 480, y: 128 }, exit: { x: 84, y: 500 },
    walls: [[150, 170, 24, 280], [786, 170, 24, 280], [150, 170, 240, 24],
            [570, 170, 240, 24], [330, 310, 300, 24], [330, 310, 24, 140],
            [606, 310, 24, 140]],
    crates: [[240, 265, 54, 54], [666, 265, 54, 54], [430, 390, 54, 54],
             [240, 470, 48, 48], [676, 470, 48, 48], [455, 220, 50, 50]],
    guards: [{ path: [[250, 135], [710, 135]], speed: 76 },
             { path: [[480, 265], [480, 490]], speed: 66 },
             { path: [[110, 320], [110, 490]], speed: 62 },
             { path: [[850, 490], [850, 320]], speed: 62 }],
    coins: [[90, 130], [870, 130], [480, 360], [250, 400], [710, 400], [90, 320]] }
];

/* Moonless alcoves: inside one, guards spot you slower and from closer. */
const SHADOW_ZONES = [
  [[36, 320, 120, 150], [806, 400, 118, 96], [452, 96, 150, 64]],
  [[36, 440, 128, 108], [690, 96, 150, 70], [392, 460, 140, 88]],
  [[36, 96, 104, 100], [820, 96, 104, 100], [408, 460, 144, 88], [36, 440, 104, 108]]
];

/* Rotating security cameras (later galleries): sweeping red cones. */
const CAMERAS = [
  [],
  [{ x: 480, y: 92, base: Math.PI / 2, sweep: 0.85, speed: 0.55, phase: 0 }],
  [{ x: 480, y: 92, base: Math.PI / 2, sweep: 0.95, speed: 0.62, phase: 0 },
   { x: 480, y: 540, base: -Math.PI / 2, sweep: 0.8, speed: 0.5, phase: 2.1 }]
];

/* Laser tripwires: cross one running and the alarm spikes; sneak to duck under. */
const LASERS = [
  [],
  [{ x1: 196, y1: 254, x2: 196, y2: 420 }, { x1: 674, y1: 430, x2: 856, y2: 430 }],
  [{ x1: 392, y1: 182, x2: 568, y2: 182 }, { x1: 354, y1: 468, x2: 582, y2: 468 }]
];
