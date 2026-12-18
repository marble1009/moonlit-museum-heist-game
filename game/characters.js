"use strict";
/* characters.js — the people and their light. Guards wear scarlet uniforms with
   peaked caps and carry flashlights: their vision cones are bright amber wedges
   clipped by cover, turning red-orange as suspicion rises. The thief is a black
   hood with a cyan scarf, white eye-mask and loot sack, ringed in cyan and
   labelled YOU so the player is unmistakable at any size. */

/* A guard's flashlight vision cone, occluded by walls and crates. */
function drawVisionCone(ctx, g, rayHit) {
  const view = 255, half = 0.52, steps = 28;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(g.x, g.y);
    for (let i = 0; i <= steps; i++) {
      const a = g.angle - half + (2 * half * i / steps), d = rayHit(g.x, g.y, a, view);
      ctx.lineTo(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d);
    }
    ctx.closePath();
  };
  path();
  const grad = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, view);
  const hot = g.alert > 0.05 || g.state === "chase";
  if (hot) { grad.addColorStop(0, "rgba(255,80,50,.62)"); grad.addColorStop(1, "rgba(255,80,50,.06)"); }
  else { grad.addColorStop(0, "rgba(255,205,80,.55)"); grad.addColorStop(1, "rgba(255,205,80,.05)"); }
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = hot ? "rgba(255,120,80,.85)" : "rgba(255,220,130,.8)";
  ctx.lineWidth = 2; ctx.stroke();
  // white-hot flashlight core down the middle of the beam
  const coreD = rayHit(g.x, g.y, g.angle, view * 0.92);
  const core = ctx.createLinearGradient(g.x, g.y,
    g.x + Math.cos(g.angle) * coreD, g.y + Math.sin(g.angle) * coreD);
  core.addColorStop(0, "rgba(255,252,230,.5)"); core.addColorStop(1, "rgba(255,252,230,0)");
  ctx.strokeStyle = core; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(g.x, g.y);
  ctx.lineTo(g.x + Math.cos(g.angle) * coreD, g.y + Math.sin(g.angle) * coreD); ctx.stroke();
}

/* Top-down person, big enough to read: shoulders, swinging arms, head, gear. */
function drawPerson(ctx, p, frame, isGuard) {
  const bob = p.moving ? Math.sin(frame * 0.35) * 1.8 : 0;
  ctx.fillStyle = "rgba(0,0,0,.55)";
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 20, 24, 8.5, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(p.x, p.y + bob * 0.4); ctx.rotate(p.angle);
  const coat = isGuard ? "#c22e3e" : (p.sneak ? "#1d2233" : "#2c3350");
  const swing = p.moving ? Math.sin(frame * 0.35) * 7 : 0;
  // arms
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.ellipse(6, -19 + swing * 0.4, 9, 5.5, -0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, 19 - swing * 0.4, 9, 5.5, 0.5, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(6, -19 + swing * 0.4, 9, 5.5, -0.5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(6, 19 - swing * 0.4, 9, 5.5, 0.5, 0, 7); ctx.stroke();
  // shoulders / coat
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 19, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = isGuard ? "#ffd75e" : "#54e0ff"; ctx.lineWidth = 2.6; ctx.stroke();
  if (isGuard) {
    // white belt, gold buttons, epaulettes
    ctx.fillStyle = "#f4f0e2"; ctx.fillRect(-4, -17, 6, 34);
    ctx.fillStyle = "#ffd75e";
    ctx.beginPath(); ctx.arc(6, -8, 2.6, 0, 7); ctx.arc(6, 0, 2.6, 0, 7); ctx.arc(6, 8, 2.6, 0, 7); ctx.fill();
    ctx.fillRect(-8, -21, 12, 5); ctx.fillRect(-8, 16, 12, 5);
  } else {
    // cyan scarf trailing behind, loot sack on the back
    ctx.strokeStyle = "#54e0ff"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(-26, 8 + swing * 0.5, -34, 2 + swing); ctx.stroke();
    ctx.fillStyle = "#8a6c3e"; ctx.beginPath(); ctx.ellipse(-17, -11, 11, 8.5, 0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = "#5a4520"; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.arc(-20, -13, 3, 0, 7); ctx.fill();
  }
  // head
  ctx.fillStyle = "#f0c08a"; ctx.beginPath(); ctx.arc(5, 0, 12, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.6; ctx.stroke();
  if (isGuard) {
    // navy peaked cap with gold badge, flashlight in the leading hand
    ctx.fillStyle = "#16265c";
    ctx.beginPath(); ctx.arc(3, 0, 13, Math.PI * 0.45, Math.PI * 1.55); ctx.fill();
    ctx.fillRect(-11, -13.5, 8, 27);
    ctx.fillStyle = "#0d183e"; ctx.fillRect(11, -9, 7, 18);            // cap brim
    ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.arc(-3, 0, 3.8, 0, 7); ctx.fill();
    ctx.fillStyle = "#2b2f3a"; ctx.fillRect(17, -4, 13, 8);            // torch body
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(31, 0, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 1.8; ctx.stroke();
  } else {
    // black hood, white eye-mask
    ctx.fillStyle = "#11141f";
    ctx.beginPath(); ctx.arc(2, 0, 13.5, Math.PI * 0.42, Math.PI * 1.58); ctx.fill();
    ctx.fillRect(-13, -13.5, 8, 27);
    ctx.fillStyle = "#f4f7ff"; ctx.fillRect(8, -8.5, 7, 17);
    ctx.fillStyle = "#11141f";
    ctx.beginPath(); ctx.arc(12.5, -4.2, 2.1, 0, 7); ctx.arc(12.5, 4.2, 2.1, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* Suspicion marks over guards: ? investigating, ! alerted or chasing. */
function drawGuardMark(ctx, g, frame) {
  let mark = null, color = "#bfe6ff";
  if (g.state === "chase" || g.alert > 0.6) { mark = "!"; color = "#ff5040"; }
  else if (g.alert > 0.05) { mark = "!"; color = "#ffd75e"; }
  else if (g.state === "investigate") { mark = "?"; color = "#bfe6ff"; }
  if (!mark) return;
  const y = g.y - 36 + Math.sin(frame * 0.15) * 2.5;
  ctx.font = "bold 32px Georgia"; ctx.textAlign = "center";
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,.8)";
  ctx.strokeText(mark, g.x, y);
  ctx.fillStyle = color; ctx.fillText(mark, g.x, y);
}

/* Cyan ring and YOU label so the thief is never lost in the scene. */
function drawPlayerMarker(ctx, player, hidden, frame) {
  ctx.strokeStyle = "rgba(84,224,255,.95)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(player.x, player.y, 27 + Math.sin(frame * 0.1) * 2, 0, 7); ctx.stroke();
  ctx.fillStyle = "#0a2e3d"; rr(ctx, player.x - 22, player.y - 60, 44, 19, 9); ctx.fill();
  ctx.strokeStyle = "#54e0ff"; ctx.lineWidth = 1.8; rr(ctx, player.x - 22, player.y - 60, 44, 19, 9); ctx.stroke();
  ctx.fillStyle = "#d8f6ff"; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText("▼ YOU", player.x, player.y - 46);
  if (hidden || player.sneak) {
    ctx.font = "bold 12.5px Georgia";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.75)";
    const label = hidden ? "☾ hidden in shadow" : "sneaking · silent";
    ctx.strokeText(label, player.x, player.y - 30);
    ctx.fillStyle = hidden ? "#9fdcff" : "#cfe0ff";
    ctx.fillText(label, player.x, player.y - 30);
  }
}
