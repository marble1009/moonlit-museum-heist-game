"use strict";
/* stealth-systems.js — the stealth mechanics layer of Moonlit Museum Heist.
   Owns everything that makes hiding a system rather than a stat:
     · distraction pebbles the thief throws with the mouse (guards investigate)
     · running footsteps that nearby guards hear, and the rings that show noise
     · rotating security cameras with sweeping cones (later galleries)
     · laser tripwires: cross running and the alarm spikes, sneak to duck under
     · moonless shadow alcoves where the thief is harder to spot
     · particles, floating score popups and the objective guide arrow
   The core game (index.html) owns movement, patrols, chase and detection;
   it calls the reset / update / draw hooks below and reads the queries. */

/* ---------- live effect state ---------- */
const fx = {
  pebbles: [],        // {x,y,sx,sy,tx,ty,t,landed} flying distraction pebbles
  rings: [],          // {x,y,r,max,color} expanding noise / footstep rings
  sparks: [],         // {x,y,vx,vy,life,color} pickup particles
  popups: [],         // {x,y,text,color,life} floating score text
  throwCooldown: 0,   // seconds until the next pebble can be thrown
  stepTimer: 0,       // stride clock for footstep noise
  laserCooldown: 0,   // seconds until a tripwire can fire again
  heardPopupCd: 0,    // throttles the "guards heard you" popup
  nearMissArmed: false
};

function resetStealthSystems() {
  fx.pebbles.length = 0; fx.rings.length = 0;
  fx.sparks.length = 0; fx.popups.length = 0;
  fx.throwCooldown = 0; fx.stepTimer = 0; fx.laserCooldown = 0;
  fx.heardPopupCd = 0; fx.nearMissArmed = false;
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
    if (d > 270) continue;
    const off = Math.abs(angDiff(Math.atan2(player.y - cam.y, player.x - cam.x), cameraAngle(cam, t)));
    if (off < 0.42 && lineOfSight(cam, player)) best = Math.max(best, (1 - d / 270) * (1 - off / 0.42));
  }
  return best;
}
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
/* The laser beam the player is touching, or null. */
function touchingLaser(levelIndex, player) {
  for (const beam of LASERS[levelIndex] || []) {
    if (distToSegment(player.x, player.y, beam.x1, beam.y1, beam.x2, beam.y2) < 13) return beam;
  }
  return null;
}

/* ---------- actions ---------- */
function throwPebble(player, tx, ty) {
  if (fx.throwCooldown > 0) return false;
  fx.throwCooldown = 2.2;
  fx.pebbles.push({ x: player.x, y: player.y, sx: player.x, sy: player.y, tx, ty, t: 0 });
  return true;
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.35, sp = 46 + (i % 5) * 24;
    fx.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 28, life: 0.8, color });
  }
}
function popup(x, y, text, color = "#ffd75e") {
  fx.popups.push({ x, y, text, color, life: 1.6 });
}
function noiseRing(x, y, max, color) { fx.rings.push({ x, y, r: 6, max, color }); }

/* Send every guard close enough to hear a noise to investigate it. */
function alertGuardsToNoise(guards, x, y, radius) {
  let heard = 0;
  for (const g of guards) {
    if (Math.hypot(g.x - x, g.y - y) < radius && g.alert < 0.85 && g.state !== "chase") {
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
  fx.laserCooldown = Math.max(0, fx.laserCooldown - dt);
  fx.heardPopupCd = Math.max(0, fx.heardPopupCd - dt);
  for (const p of fx.pebbles) {
    p.t += dt * 2.6;
    const k = Math.min(1, p.t);
    p.x = p.sx + (p.tx - p.sx) * k;
    p.y = p.sy + (p.ty - p.sy) * k - Math.sin(k * Math.PI) * 38;
    if (p.t >= 1 && !p.landed) {
      p.landed = true;
      noiseRing(p.tx, p.ty, 130, "rgba(140,220,255,");
      burst(p.tx, p.ty, "#bfe6ff", 9);
      const heard = alertGuardsToNoise(env.guards, p.tx, p.ty, 310);
      popup(p.tx, p.ty - 20, heard ? "♪ guards investigate!" : "♪ clink!", "#bfe6ff");
      env.onNoise();
    }
  }
  fx.pebbles = fx.pebbles.filter(p => !p.landed);
  for (const r of fx.rings) r.r += dt * 200;
  fx.rings = fx.rings.filter(r => r.r < r.max);
  for (const s of fx.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 130 * dt; s.life -= dt; }
  fx.sparks = fx.sparks.filter(s => s.life > 0);
  for (const p of fx.popups) { p.y -= dt * 30; p.life -= dt; }
  fx.popups = fx.popups.filter(p => p.life > 0);
  // running is loud: a ring every stride, and guards within earshot come to look
  if (env.player.moving && !env.player.sneak) {
    fx.stepTimer -= dt;
    if (fx.stepTimer <= 0) {
      fx.stepTimer = 0.34;
      noiseRing(env.player.x, env.player.y, 88, "rgba(255,215,110,");
      const heard = alertGuardsToNoise(env.guards, env.player.x, env.player.y, 100);
      if (heard && fx.heardPopupCd <= 0) {
        fx.heardPopupCd = 2.5;
        popup(env.player.x, env.player.y - 36, "♪ footsteps heard!", "#ffd75e");
      }
    }
  } else fx.stepTimer = 0;
}

/* ---------- drawing: shadow, cameras, lasers, effects ---------- */
function drawShadowZones(ctx, levelIndex) {
  for (const z of SHADOW_ZONES[levelIndex] || []) {
    const cx = z[0] + z[2] / 2, cy = z[1] + z[3] / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(z[2], z[3]) * 0.72);
    g.addColorStop(0, "rgba(3,6,20,.82)");
    g.addColorStop(0.75, "rgba(3,6,20,.58)");
    g.addColorStop(1, "rgba(3,6,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(z[0] - 26, z[1] - 26, z[2] + 52, z[3] + 52);
    ctx.strokeStyle = "rgba(120,200,255,.55)"; ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 6]); ctx.strokeRect(z[0], z[1], z[2], z[3]); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(170,220,255,.95)";
    ctx.font = "bold 11px Georgia"; ctx.textAlign = "center";
    ctx.fillText("☾ SHADOW · SAFE", cx, z[1] + z[3] - 9);
  }
}
function drawCameras(ctx, levelIndex, t, rayHit) {
  for (const cam of CAMERAS[levelIndex] || []) {
    const a = cameraAngle(cam, t), half = 0.42, view = 270, steps = 24;
    ctx.beginPath(); ctx.moveTo(cam.x, cam.y);
    for (let i = 0; i <= steps; i++) {
      const ang = a - half + (2 * half * i / steps), d = rayHit(cam.x, cam.y, ang, view);
      ctx.lineTo(cam.x + Math.cos(ang) * d, cam.y + Math.sin(ang) * d);
    }
    ctx.closePath();
    const grad = ctx.createRadialGradient(cam.x, cam.y, 8, cam.x, cam.y, view);
    grad.addColorStop(0, "rgba(255,45,85,.46)");
    grad.addColorStop(1, "rgba(255,45,85,.04)");
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = "rgba(255,110,140,.65)"; ctx.lineWidth = 1.6; ctx.stroke();
    // camera body, lens and blinking eye
    ctx.save(); ctx.translate(cam.x, cam.y); ctx.rotate(a);
    ctx.fillStyle = "#141a2e"; ctx.fillRect(-8, -10, 26, 20);
    ctx.strokeStyle = "#8fa3e8"; ctx.lineWidth = 1.6; ctx.strokeRect(-8, -10, 26, 20);
    ctx.fillStyle = "#ff5470"; ctx.beginPath(); ctx.arc(15, 0, 5, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = (Math.sin(t * 4 + cam.phase) > 0) ? "#ff4055" : "#7a1626";
    ctx.beginPath(); ctx.arc(cam.x, cam.y - 16, 4, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffb3c0"; ctx.font = "bold 11px Georgia"; ctx.textAlign = "center";
    ctx.fillText("CAM", cam.x, cam.y < 130 ? cam.y + 34 : cam.y - 24);
  }
}
function drawLasers(ctx, levelIndex, frame) {
  for (const beam of LASERS[levelIndex] || []) {
    // emitter posts
    for (const [x, y] of [[beam.x1, beam.y1], [beam.x2, beam.y2]]) {
      ctx.fillStyle = "#141a2e"; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = "#ff5470"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#ff8fa5"; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
    }
    // glowing animated beam
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,45,85,.35)"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(beam.x1, beam.y1); ctx.lineTo(beam.x2, beam.y2); ctx.stroke();
    ctx.strokeStyle = "#ff2d55"; ctx.lineWidth = 2.6;
    ctx.setLineDash([14, 7]); ctx.lineDashOffset = -frame * 1.4;
    ctx.beginPath(); ctx.moveTo(beam.x1, beam.y1); ctx.lineTo(beam.x2, beam.y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,220,230,.95)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(beam.x1, beam.y1); ctx.lineTo(beam.x2, beam.y2); ctx.stroke();
    const mx = (beam.x1 + beam.x2) / 2, my = (beam.y1 + beam.y2) / 2;
    ctx.fillStyle = "rgba(20,8,16,.8)";
    const label = "⚠ LASER — sneak under";
    ctx.font = "bold 11px Georgia";
    const w = ctx.measureText(label).width + 14;
    ctx.beginPath(); ctx.roundRect(mx - w / 2, my - 26, w, 17, 8); ctx.fill();
    ctx.fillStyle = "#ffb3c0"; ctx.textAlign = "center";
    ctx.fillText(label, mx, my - 14);
  }
}
function drawStealthFx(ctx) {
  for (const r of fx.rings) {
    ctx.strokeStyle = r.color + (0.85 * (1 - r.r / r.max)).toFixed(3) + ")";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.62, 0, 7); ctx.stroke();
  }
  for (const p of fx.pebbles) {
    // dotted flight arc so the throw reads at a glance
    ctx.strokeStyle = "rgba(190,230,255,.55)"; ctx.lineWidth = 2; ctx.setLineDash([3, 7]);
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const k = i / 16;
      const x = p.sx + (p.tx - p.sx) * k, y = p.sy + (p.ty - p.sy) * k - Math.sin(k * Math.PI) * 38;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 30, 8, 3.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#eaf6ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7fc9ff"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  for (const s of fx.sparks) {
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.6));
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center"; ctx.font = "bold 16px Georgia";
  for (const p of fx.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.75)";
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
/* Pulsing ring + big arrow that always point at the current objective. */
function drawObjectiveGuide(ctx, player, target, color, frame) {
  const pulse = 34 + Math.sin(frame * 0.09) * 7;
  ctx.strokeStyle = color; ctx.lineWidth = 3.5;
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(target.x, target.y, pulse, 0, 7); ctx.stroke();
  ctx.globalAlpha = 0.4;
  ctx.beginPath(); ctx.arc(target.x, target.y, pulse + 14, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
  const a = Math.atan2(target.y - player.y, target.x - player.x);
  const ax = player.x + Math.cos(a) * 42, ay = player.y + Math.sin(a) * 42;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
  ctx.fillStyle = color; ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
