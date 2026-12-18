"use strict";
/* hud.js — everything the player reads: the objective pill that always says
   what to do next ("STEAL THE STAR RUBY" → "ESCAPE TO THE EXIT"), score and
   clock, the pebble cooldown, the BEING SEEN detection meter with its red
   vignette, the always-visible controls strip, and the title / caught /
   gallery-cleared / master-thief screens. The first screen teaches the whole
   game: steal the gem, hide from the cones, escape unseen. */

/* Top bar: title + gallery left, big objective centre, score/clock/pebble right. */
function drawHUD(ctx, W) {
  ctx.fillStyle = "rgba(7,11,29,.96)"; ctx.fillRect(0, 0, W, 64);
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(W, 64); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#f7ead0"; ctx.font = "bold 20px Georgia";
  ctx.fillText("🌙 Moonlit Museum Heist", 16, 28);
  ctx.font = "14px Georgia"; ctx.fillStyle = "#a9c2f2";
  ctx.fillText(level.name, 16, 50);
  // objective pill — the one thing to do next, impossible to miss
  const objective = hasGem ? "➜ ESCAPE TO THE EXIT!" : "💎 STEAL THE " + level.gemName.toUpperCase();
  ctx.font = "bold 19px Georgia";
  const ow = ctx.measureText(objective).width + 36;
  const ox = W / 2 - ow / 2;
  ctx.fillStyle = hasGem ? "#0d5c33" : "#123a5c"; rr(ctx, ox, 12, ow, 40, 20); ctx.fill();
  ctx.strokeStyle = hasGem ? "#8dffb8" : level.gemColor; ctx.lineWidth = 2.6;
  rr(ctx, ox, 12, ow, 40, 20); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.fillText(objective, W / 2, 38);
  // score, clock, pebble readiness
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd75e"; ctx.font = "bold 18px Georgia";
  ctx.fillText("★ " + score, W - 118, 28);
  const t = Math.floor(totalTime);
  ctx.fillStyle = "#cfe0ff"; ctx.font = "16px Georgia";
  ctx.fillText("⏱ " + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"), W - 118, 50);
  const ready = fx.throwCooldown <= 0;
  ctx.fillStyle = ready ? "#eaf6ff" : "#5a6a8c";
  ctx.beginPath(); ctx.arc(W - 82, 26, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = ready ? "#7fc9ff" : "#39466e"; ctx.lineWidth = 2; ctx.stroke();
  if (!ready) { // cooldown sweep
    ctx.fillStyle = "rgba(20,30,60,.75)"; ctx.beginPath(); ctx.moveTo(W - 82, 26);
    ctx.arc(W - 82, 26, 8, -Math.PI / 2, -Math.PI / 2 + (fx.throwCooldown / 2.2) * Math.PI * 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = ready ? "#bfe6ff" : "#7a8ab0"; ctx.font = "bold 11px Georgia"; ctx.textAlign = "center";
  ctx.fillText(ready ? "pebble ready" : "pebble…", W - 58, 50);
}

/* Detection meter + red vignette: how close you are to being caught. */
function drawDetection(ctx, W, H) {
  if (detection <= 0.15 || mode !== "play") return;
  if (detection > 0.3) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, "rgba(255,30,40,0)");
    g.addColorStop(1, "rgba(255,30,40," + (0.42 * detection).toFixed(3) + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = "rgba(0,0,0,.72)"; rr(ctx, W / 2 - 130, 76, 260, 28, 14); ctx.fill();
  ctx.strokeStyle = detection > 0.65 ? "#ff5040" : "#ffd75e"; ctx.lineWidth = 2;
  rr(ctx, W / 2 - 130, 76, 260, 28, 14); ctx.stroke();
  ctx.fillStyle = detection > 0.65 ? "#ff5040" : "#ffd75e";
  if (detection > 0.02) { rr(ctx, W / 2 - 124, 81, 248 * detection, 18, 9); ctx.fill(); }
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px Georgia"; ctx.textAlign = "center";
  ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(0,0,0,.8)";
  const label = "👁 BEING SEEN!";
  ctx.strokeText(label, W / 2, 95); ctx.fillText(label, W / 2, 95);
}

/* Bottom strip: controls always on screen, message pill just above it. */
function drawControlsStrip(ctx, W, H) {
  ctx.fillStyle = "rgba(7,11,29,.96)"; ctx.fillRect(0, H - 32, W, 32);
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, H - 32); ctx.lineTo(W, H - 32); ctx.stroke();
  ctx.textAlign = "center"; ctx.font = "bold 14.5px Georgia"; ctx.fillStyle = "#e8eefc";
  ctx.fillText("WASD  move      SHIFT  sneak (silent, duck under lasers)      CLICK / F  throw pebble ♪" +
               "      ☾ shadow = safe      P pause · R retry · M mute", W / 2, H - 11);
  if (messageT > 0 && mode === "play") {
    ctx.font = "bold 16.5px Georgia";
    const w = Math.min(W - 60, ctx.measureText(message).width + 44);
    ctx.fillStyle = "rgba(7,11,29,.88)"; rr(ctx, W / 2 - w / 2, H - 76, w, 36, 18); ctx.fill();
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 1.8; rr(ctx, W / 2 - w / 2, H - 76, w, 36, 18); ctx.stroke();
    ctx.fillStyle = "#f7ead0"; ctx.fillText(message, W / 2, H - 53);
  }
  if (paused && mode === "play") drawOverlayPanel(ctx, W, H, "⏸ Paused",
    "Press P to resume · R restarts the gallery", "");
}

/* Shared panel for the between-action screens. */
function drawOverlayPanel(ctx, W, H, title, sub, extra) {
  ctx.fillStyle = "rgba(5,8,24,.66)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(13,20,48,.96)"; rr(ctx, W / 2 - 350, 150, 700, 252, 20); ctx.fill();
  ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 3.5; rr(ctx, W / 2 - 350, 150, 700, 252, 20); ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#f7ead0"; ctx.font = "bold 48px Georgia";
  ctx.fillText(title, W / 2, 224);
  ctx.font = "19px Georgia"; ctx.fillStyle = "#cfe0ff";
  const lines = (sub || "").split("\n");
  lines.forEach((s, i) => ctx.fillText(s, W / 2, 272 + i * 31));
  if (extra) {
    ctx.fillStyle = "#ffd75e"; ctx.font = "bold 21px Georgia";
    ctx.fillText(extra, W / 2, 272 + lines.length * 31 + 18);
  }
}

/* Title: the whole game in one screen — goal, danger, controls. */
function drawTitleScreen(ctx, W, H, frame) {
  ctx.fillStyle = "rgba(5,8,24,.58)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(13,20,48,.94)"; rr(ctx, W / 2 - 380, 104, 760, 392, 22); ctx.fill();
  ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 3.5; rr(ctx, W / 2 - 380, 104, 760, 392, 22); ctx.stroke();
  drawGem(ctx, W / 2 - 322, 168, "#4fc9ff", 1.05, frame);
  drawGem(ctx, W / 2 + 322, 168, "#ff5470", 1.05, frame);
  ctx.textAlign = "center"; ctx.fillStyle = "#f7ead0"; ctx.font = "bold 52px Georgia";
  ctx.fillText("Moonlit Museum Heist", W / 2, 184);
  ctx.font = "bold 21px Georgia"; ctx.fillStyle = "#ffd75e";
  ctx.fillText("1 · STEAL the gem      2 · HIDE from the flashlights      3 · ESCAPE unseen", W / 2, 232);
  ctx.font = "18.5px Georgia"; ctx.fillStyle = "#cfe0ff";
  const lines = [
    "Three galleries, patrolling guards, sweeping cameras, laser tripwires.",
    "WASD move — running footsteps are heard. SHIFT sneaks silently",
    "and ducks under lasers. CLICK / F throws a pebble: guards investigate ♪",
    "Hide in ☾ shadow and behind display cases. If the 👁 meter fills,",
    "you are caught — break line of sight to shake off suspicion."
  ];
  lines.forEach((s, i) => ctx.fillText(s, W / 2, 276 + i * 30));
  const pulse = 0.75 + Math.sin(frame * 0.08) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#8dffb8"; ctx.font = "bold 25px Georgia";
  ctx.fillText("▶  Press ENTER (or click) to begin the heist", W / 2, 462);
  ctx.globalAlpha = 1;
}

/* Caught / cleared / master-thief screens, with the run's story in numbers. */
function drawEndScreens(ctx, W, H, frame) {
  if (mode === "caught") {
    drawOverlayPanel(ctx, W, H, "🚨 Caught!",
      "The flashlights found you in " + level.name + ".\n" +
      "Watch the amber cones, break line of sight behind cover,\n" +
      "sneak when a patrol turns your way — or throw a pebble ♪",
      "Press R to retry this gallery");
  } else if (mode === "clear") {
    drawOverlayPanel(ctx, W, H, "💎 Gallery Cleared!",
      "The " + level.gemName + " is yours" +
      (ghostBonus ? " — and nobody ever saw you. 👻 GHOST BONUS +300" : ".") + "\n" +
      "Score so far: " + score + " · Near misses: " + nearMisses,
      "Press ENTER for " + LEVELS[levelIndex + 1].name);
  } else if (mode === "win") {
    drawGem(ctx, W / 2 - 110, 112, "#4fc9ff", 1.1, frame);
    drawGem(ctx, W / 2, 100, "#2fe8a0", 1.3, frame);
    drawGem(ctx, W / 2 + 110, 112, "#ff5470", 1.1, frame);
    const t = Math.floor(totalTime);
    const rank = caught === 0 && alarms === 0 ? "👻 GHOST — never seen, never heard" :
      caught === 0 ? "🌙 Shadow — never caught" : "🦝 Lucky Raccoon — got away with it";
    drawOverlayPanel(ctx, W, H, "🏆 Master Thief!",
      "All three gems stolen, museum none the wiser.\n" +
      "Rank: " + rank + "\n" +
      "Score: " + score + " · Time: " + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0") +
      " · Near misses: " + nearMisses + " · Caught: " + caught,
      "Press ENTER to play again");
  }
}
