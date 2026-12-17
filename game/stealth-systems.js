"use strict";
/* stealth-systems.js — the second-generation stealth layer for Moonlit Museum Heist.
   Owns everything the first build lacked:
     · distraction pebbles the thief throws with the mouse (guards investigate the noise)
     · running footsteps that nearby guards hear, and the rings that show the noise
     · rotating security cameras with sweeping cones in the later galleries
     · moonless shadow alcoves where the thief is harder to spot
     · particles, floating score popups and near-miss feedback
     · museum dressing: framed paintings, statues, plants and display cases
   The core game (index.html) owns movement, patrols and detection; it calls the
   reset / update / draw hooks below and reads cameraSight() and inShadow(). */

/* ---------- per-gallery stealth furniture (level index -> placements) ---------- */
const SHADOW_ZONES = [
  [[36, 300, 120, 150], [806, 386, 118, 96], [452, 84, 150, 74]],
  [[36, 430, 128, 118], [690, 84, 150, 80], [392, 452, 140, 96]],
  [[36, 84, 104, 110], [820, 84, 104, 110], [408, 452, 144, 96], [36, 452, 104, 96]]
];
const CAMERAS = [
  [],
  [{ x: 480, y: 84, base: Math.PI / 2, sweep: 0.85, speed: 0.55, phase: 0 }],
  [{ x: 480, y: 84, base: Math.PI / 2, sweep: 0.95, speed: 0.62, phase: 0 },
   { x: 480, y: 548, base: -Math.PI / 2, sweep: 0.8, speed: 0.5, phase: 2.1 }]
];
const STATUES = [[86, 150], [874, 150]];
const PLANTS = [[150, 104], [810, 104], [150, 540], [810, 540]];
const PAINTINGS = [
  { x: 120, hue: "#7a4a8c", kind: "moon" }, { x: 262, hue: "#2c6e8f", kind: "ship" },
  { x: 404, hue: "#8f5a2c", kind: "deer" }, { x: 546, hue: "#3f7a4d", kind: "pine" },
  { x: 688, hue: "#8c3a4a", kind: "rose" }, { x: 830, hue: "#4a5a9c", kind: "star" }
];

/* ---------- live state ---------- */
const fx = {
  pebbles: [],        // {x,y,tx,ty,t} flying distraction pebbles
  rings: [],          // {x,y,r,max,color} expanding noise / footstep rings
  sparks: [],         // {x,y,vx,vy,life,color} pickup particles
  popups: [],         // {x,y,text,color,life} floating score text
  throwCooldown: 0,
  stepTimer: 0,
  nearMissArmed: false
};

function resetStealthSystems() {
  fx.pebbles.length = 0; fx.rings.length = 0;
  fx.sparks.length = 0; fx.popups.length = 0;
  fx.throwCooldown = 0; fx.stepTimer = 0; fx.nearMissArmed = false;
}

/* ---------- queries the core detection loop uses ---------- */
function inShadow(levelIndex, p) {
  for (const z of SHADOW_ZONES[levelIndex] || []) {
    if (p.x > z[0] && p.x < z[0] + z[2] && p.y > z[1] && p.y < z[1] + z[3]) return true;
  }
  return false;
}
function cameraAngle(cam, t) { return cam.base + Math.sin(t * cam.speed + cam.phase) * cam.sweep; }
/* How strongly any camera sees the player right now: 0 (unseen) .. 1 (dead centre). */
function cameraSight(levelIndex, player, t, lineOfSight, angDiff) {
  let best = 0;
  for (const cam of CAMERAS[levelIndex] || []) {
    const d = Math.hypot(player.x - cam.x, player.y - cam.y);
    if (d > 265) continue;
    const off = Math.abs(angDiff(Math.atan2(player.y - cam.y, player.x - cam.x), cameraAngle(cam, t)));
    if (off < 0.42 && lineOfSight(cam, player)) best = Math.max(best, (1 - d / 265) * (1 - off / 0.42));
  }
  return best;
}

/* ---------- actions ---------- */
function throwPebble(player, tx, ty) {
  if (fx.throwCooldown > 0) return false;
  fx.throwCooldown = 2.4;
  fx.pebbles.push({ x: player.x, y: player.y, sx: player.x, sy: player.y, tx, ty, t: 0 });
  return true;
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.35, sp = 42 + (i % 5) * 22;
    fx.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26, life: 0.75, color });
  }
}
function popup(x, y, text, color = "#ffd75e") {
  fx.popups.push({ x, y, text, color, life: 1.5 });
}
function noiseRing(x, y, max, color) { fx.rings.push({ x, y, r: 6, max, color }); }

/* Send every guard close enough to hear a noise to investigate it. */
function alertGuardsToNoise(guards, x, y, radius) {
  let heard = 0;
  for (const g of guards) {
    if (Math.hypot(g.x - x, g.y - y) < radius && g.alert < 0.85) {
      g.investigate = { x, y, look: 0 };
      g.state = "investigate";
      heard++;
    }
  }
  return heard;
}

/* Advance pebbles, rings, particles, popups and footstep noise. */
function updateStealthSystems(dt, env) {
  fx.throwCooldown = Math.max(0, fx.throwCooldown - dt);
  for (const p of fx.pebbles) {
    p.t += dt * 2.6;
    const k = Math.min(1, p.t);
    p.x = p.sx + (p.tx - p.sx) * k;
    p.y = p.sy + (p.ty - p.sy) * k - Math.sin(k * Math.PI) * 34;
    if (p.t >= 1 && !p.landed) {
      p.landed = true;
      noiseRing(p.tx, p.ty, 120, "rgba(160,210,255,");
      burst(p.tx, p.ty, "#bcd3ff", 8);
      const heard = alertGuardsToNoise(env.guards, p.tx, p.ty, 300);
      popup(p.tx, p.ty - 18, heard ? "♪ guards investigate" : "♪ clink!", "#bcd3ff");
      env.onNoise();
    }
  }
  fx.pebbles = fx.pebbles.filter(p => !p.landed);
  for (const r of fx.rings) r.r += dt * 190;
  fx.rings = fx.rings.filter(r => r.r < r.max);
  for (const s of fx.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 130 * dt; s.life -= dt; }
  fx.sparks = fx.sparks.filter(s => s.life > 0);
  for (const p of fx.popups) { p.y -= dt * 30; p.life -= dt; }
  fx.popups = fx.popups.filter(p => p.life > 0);
  // running is loud: a ring every stride, and guards within earshot turn to look
  if (env.player.moving && !env.player.sneak) {
    fx.stepTimer -= dt;
    if (fx.stepTimer <= 0) {
      fx.stepTimer = 0.34;
      noiseRing(env.player.x, env.player.y, 86, "rgba(255,215,110,");
      alertGuardsToNoise(env.guards, env.player.x, env.player.y, 96);
    }
  } else fx.stepTimer = 0;
}

/* ---------- drawing ---------- */
function drawShadowZones(ctx, levelIndex) {
  for (const z of SHADOW_ZONES[levelIndex] || []) {
    const g = ctx.createRadialGradient(z[0] + z[2] / 2, z[1] + z[3] / 2, 8,
      z[0] + z[2] / 2, z[1] + z[3] / 2, Math.max(z[2], z[3]) * 0.72);
    g.addColorStop(0, "rgba(2,4,14,.78)");
    g.addColorStop(0.75, "rgba(2,4,14,.55)");
    g.addColorStop(1, "rgba(2,4,14,0)");
    ctx.fillStyle = g;
    ctx.fillRect(z[0] - 26, z[1] - 26, z[2] + 52, z[3] + 52);
    ctx.fillStyle = "rgba(140,170,230,.5)";
    ctx.font = "10px Georgia"; ctx.textAlign = "center";
    ctx.fillText("☾ shadow", z[0] + z[2] / 2, z[1] + 14);
  }
}
function drawMuseumDecor(ctx, levelIndex) {
  // framed paintings along the top wall, each a tiny scene
  for (const p of PAINTINGS) {
    ctx.fillStyle = "#8a6a25"; ctx.fillRect(p.x - 40, 58, 80, 30);
    ctx.fillStyle = "#c9a24d"; ctx.fillRect(p.x - 37, 61, 74, 24);
    ctx.fillStyle = p.hue; ctx.fillRect(p.x - 34, 64, 68, 18);
    ctx.fillStyle = "rgba(255,244,200,.9)";
    if (p.kind === "moon") { ctx.beginPath(); ctx.arc(p.x + 14, 72, 6, 0, 7); ctx.fill(); }
    else if (p.kind === "star") { ctx.font = "13px Georgia"; ctx.textAlign = "center"; ctx.fillText("✦", p.x, 78); }
    else if (p.kind === "ship") { ctx.beginPath(); ctx.moveTo(p.x - 14, 78); ctx.lineTo(p.x + 14, 78); ctx.lineTo(p.x + 6, 70); ctx.lineTo(p.x - 6, 70); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(p.x, 66); ctx.lineTo(p.x + 10, 80); ctx.lineTo(p.x - 10, 80); ctx.fill(); }
  }
  // statues on pedestals in the corners
  for (const [x, y] of STATUES) {
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(x, y + 24, 24, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#3a4a8c"; ctx.fillRect(x - 15, y + 8, 30, 16);
    ctx.fillStyle = "#5a6cae"; ctx.fillRect(x - 18, y + 4, 36, 6);
    ctx.fillStyle = "#c8d2ea";
    ctx.beginPath(); ctx.ellipse(x, y - 8, 10, 15, 0, 0, 7); ctx.fill();   // robe
    ctx.beginPath(); ctx.arc(x, y - 27, 7.5, 0, 7); ctx.fill();           // head
    ctx.strokeStyle = "#c8d2ea"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6, y - 16); ctx.lineTo(x + 17, y - 30); ctx.stroke(); // raised arm
  }
  // potted palms
  for (const [x, y] of PLANTS) {
    ctx.fillStyle = "#7a4a2c"; ctx.beginPath();
    ctx.moveTo(x - 10, y + 14); ctx.lineTo(x + 10, y + 14); ctx.lineTo(x + 7, y + 26); ctx.lineTo(x - 7, y + 26); ctx.fill();
    ctx.strokeStyle = "#2e7a4d"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x, y + 14);
      ctx.quadraticCurveTo(x + i * 11, y - 8, x + i * 17, y + 2 + Math.abs(i) * 5); ctx.stroke();
    }
  }
  void levelIndex;
}
function drawCameras(ctx, levelIndex, t, rayHit) {
  for (const cam of CAMERAS[levelIndex] || []) {
    const a = cameraAngle(cam, t), half = 0.42, view = 265, steps = 22;
    ctx.beginPath(); ctx.moveTo(cam.x, cam.y);
    for (let i = 0; i <= steps; i++) {
      const ang = a - half + (2 * half * i / steps), d = rayHit(cam.x, cam.y, ang, view);
      ctx.lineTo(cam.x + Math.cos(ang) * d, cam.y + Math.sin(ang) * d);
    }
    ctx.closePath();
    const grad = ctx.createRadialGradient(cam.x, cam.y, 8, cam.x, cam.y, view);
    grad.addColorStop(0, "rgba(255,70,90,.30)");
    grad.addColorStop(1, "rgba(255,70,90,.015)");
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = "rgba(255,110,130,.35)"; ctx.lineWidth = 1; ctx.stroke();
    // camera body + blinking eye
    ctx.save(); ctx.translate(cam.x, cam.y); ctx.rotate(a);
    ctx.fillStyle = "#20263e"; ctx.fillRect(-6, -8, 22, 16);
    ctx.fillStyle = "#39466e"; ctx.fillRect(12, -5, 7, 10);
    ctx.restore();
    ctx.fillStyle = (Math.sin(t * 4 + cam.phase) > 0) ? "#ff4055" : "#7a1626";
    ctx.beginPath(); ctx.arc(cam.x, cam.y - 13, 3.4, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,160,175,.85)"; ctx.font = "10px Georgia"; ctx.textAlign = "center";
    ctx.fillText("CAM", cam.x, cam.y - 20);
  }
}
function drawStealthFx(ctx) {
  for (const r of fx.rings) {
    ctx.strokeStyle = r.color + (0.75 * (1 - r.r / r.max)).toFixed(3) + ")";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.62, 0, 7); ctx.stroke();
  }
  for (const p of fx.pebbles) {
    ctx.fillStyle = "rgba(0,0,0,.4)";
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 26, 7, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#d8e4ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 7); ctx.fill();
  }
  for (const s of fx.sparks) {
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.6));
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center"; ctx.font = "bold 15px Georgia";
  for (const p of fx.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillText(p.text, p.x + 1, p.y + 1);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
/* Pulsing ring + arrow that always point at the current objective. */
function drawObjectiveGuide(ctx, player, target, color, frame) {
  const pulse = 30 + Math.sin(frame * 0.09) * 6;
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.arc(target.x, target.y, pulse, 0, 7); ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.arc(target.x, target.y, pulse + 12, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
  const a = Math.atan2(target.y - player.y, target.x - player.x);
  const ax = player.x + Math.cos(a) * 34, ay = player.y + Math.sin(a) * 34;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
  ctx.restore();
}
