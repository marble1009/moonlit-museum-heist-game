"use strict";
/* museum-art.js — how the museum looks: marble checker floor and crimson rug,
   moonlight pools, gilt paintings, statues and palms, glass display cases and
   crates (the cover you hide behind), the gem on its pedestal, coins and the
   exit door. Bright, high-contrast shapes that read at a glance: warm wood and
   ivory cover against a deep blue floor, gold trim everywhere. */

const PAINTINGS = [
  { x: 120, hue: "#8a4fae", kind: "moon" }, { x: 262, hue: "#1f7fa8", kind: "ship" },
  { x: 404, hue: "#c97a26", kind: "deer" }, { x: 546, hue: "#2e9a5b", kind: "pine" },
  { x: 688, hue: "#c93a5e", kind: "rose" }, { x: 830, hue: "#3a5ac9", kind: "star" }
];
const STATUES = [[86, 190], [874, 190]];
const PLANTS = [[150, 130], [810, 130], [150, 535], [810, 535]];

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

/* Marble floor, rug and moonlight. Play area is y 64..568 (HUD above, keys below). */
function drawFloor(ctx, W, H) {
  ctx.fillStyle = "#1c2a52"; ctx.fillRect(0, 0, W, H);
  for (let y = 64; y < H - 32; y += 42) {
    for (let x = 24; x < W - 24; x += 42) {
      ctx.fillStyle = (((x + y) / 42) % 2 < 1) ? "#2b3f6e" : "#23355e";
      ctx.fillRect(x, y, 42, 42);
    }
  }
  ctx.strokeStyle = "rgba(201,162,77,.16)"; ctx.lineWidth = 1;
  for (let x = 24; x <= W - 24; x += 42) { ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, H - 32); ctx.stroke(); }
  for (let y = 64; y <= H - 32; y += 42) { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(W - 24, y); ctx.stroke(); }
  // crimson rug with gold border and diamond pattern
  ctx.fillStyle = "#6e1f3d"; rr(ctx, 292, 238, 376, 196, 16); ctx.fill();
  ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 3.5; rr(ctx, 306, 252, 348, 168, 12); ctx.stroke();
  ctx.strokeStyle = "rgba(232,194,104,.5)"; ctx.lineWidth = 2; rr(ctx, 326, 272, 308, 128, 9); ctx.stroke();
  ctx.fillStyle = "rgba(232,194,104,.35)";
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
    const x = 372 + i * 56, y = 300 + j * 42;
    ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 9, y);
    ctx.closePath(); ctx.fill();
  }
  // moonlight pools from high windows
  for (const [x, y] of [[180, 180], [480, 150], [790, 200], [300, 500], [700, 500]]) {
    const g = ctx.createRadialGradient(x, y, 8, x, y, 135);
    g.addColorStop(0, "rgba(190,225,255,.26)"); g.addColorStop(1, "rgba(190,225,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 135, 74, -0.4, 0, 7); ctx.fill();
  }
  // outer walls
  ctx.fillStyle = "#101a3a";
  ctx.fillRect(0, 64, W, 8); ctx.fillRect(0, H - 40, W, 8);
  ctx.fillRect(0, 64, 24, H); ctx.fillRect(W - 24, 64, 24, H);
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2;
  ctx.strokeRect(24, 72, W - 48, H - 112);
}

/* Gilt paintings, marble statues and potted palms. */
function drawMuseumDecor(ctx) {
  for (const p of PAINTINGS) {
    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(p.x - 42, 76, 88, 40);
    ctx.fillStyle = "#8a6a25"; ctx.fillRect(p.x - 44, 72, 88, 40);
    ctx.fillStyle = "#e8c268"; ctx.fillRect(p.x - 40, 76, 80, 32);
    ctx.fillStyle = p.hue; ctx.fillRect(p.x - 36, 80, 72, 24);
    ctx.fillStyle = "rgba(255,246,210,.95)";
    if (p.kind === "moon") { ctx.beginPath(); ctx.arc(p.x + 16, 92, 8, 0, 7); ctx.fill();
      ctx.fillStyle = p.hue; ctx.beginPath(); ctx.arc(p.x + 21, 89, 7, 0, 7); ctx.fill(); }
    else if (p.kind === "star") { ctx.font = "19px Georgia"; ctx.textAlign = "center"; ctx.fillText("✦", p.x, 99); }
    else if (p.kind === "ship") { ctx.beginPath(); ctx.moveTo(p.x - 18, 100); ctx.lineTo(p.x + 18, 100);
      ctx.lineTo(p.x + 8, 92); ctx.lineTo(p.x - 8, 92); ctx.fill();
      ctx.fillRect(p.x - 1, 82, 2, 11); ctx.beginPath(); ctx.moveTo(p.x + 2, 82);
      ctx.lineTo(p.x + 13, 91); ctx.lineTo(p.x + 2, 91); ctx.fill(); }
    else if (p.kind === "rose") { ctx.beginPath(); ctx.arc(p.x, 90, 7, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,246,210,.95)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(p.x, 97); ctx.lineTo(p.x, 103); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(p.x, 82); ctx.lineTo(p.x + 12, 102); ctx.lineTo(p.x - 12, 102); ctx.fill(); }
  }
  for (const [x, y] of STATUES) {
    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.beginPath(); ctx.ellipse(x, y + 28, 27, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#46579c"; ctx.fillRect(x - 17, y + 10, 34, 18);
    ctx.fillStyle = "#6a7fc4"; ctx.fillRect(x - 20, y + 5, 40, 7);
    ctx.fillStyle = "#e6ecfa";
    ctx.beginPath(); ctx.ellipse(x, y - 9, 12, 17, 0, 0, 7); ctx.fill();   // robe
    ctx.beginPath(); ctx.arc(x, y - 31, 8.5, 0, 7); ctx.fill();           // head
    ctx.strokeStyle = "#e6ecfa"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 7, y - 18); ctx.lineTo(x + 20, y - 34); ctx.stroke(); // raised arm
  }
  for (const [x, y] of PLANTS) {
    ctx.fillStyle = "#8a5530"; ctx.beginPath();
    ctx.moveTo(x - 12, y + 14); ctx.lineTo(x + 12, y + 14); ctx.lineTo(x + 8, y + 28);
    ctx.lineTo(x - 8, y + 28); ctx.fill();
    ctx.strokeStyle = "#35a35f"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x, y + 14);
      ctx.quadraticCurveTo(x + i * 12, y - 10, x + i * 19, y + 2 + Math.abs(i) * 5); ctx.stroke();
    }
  }
}

/* Cover: glass display cases (walls) and wooden crates block every sight line. */
function drawBlockers(ctx, level) {
  for (const r of level.walls) {
    ctx.fillStyle = "rgba(0,0,0,.45)"; rr(ctx, r[0] + 6, r[1] + 8, r[2], r[3], 6); ctx.fill();
    ctx.fillStyle = "#5a3d22"; rr(ctx, r[0], r[1], r[2], r[3], 6); ctx.fill();       // wood frame
    ctx.fillStyle = "#8a6134"; rr(ctx, r[0] + 3, r[1] + 3, r[2] - 6, r[3] - 6, 5); ctx.fill();
    ctx.fillStyle = "rgba(150,215,235,.5)";                                          // glass top
    rr(ctx, r[0] + 6, r[1] + 6, Math.max(4, r[2] - 12), Math.max(4, r[3] - 12), 4); ctx.fill();
    ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 2; rr(ctx, r[0] + 1.5, r[1] + 1.5, r[2] - 3, r[3] - 3, 6); ctx.stroke();
    // little artifacts glinting inside the case
    ctx.fillStyle = "rgba(255,240,190,.9)";
    const horiz = r[2] > r[3], n = Math.max(1, Math.floor((horiz ? r[2] : r[3]) / 64));
    for (let i = 0; i < n; i++) {
      const x = horiz ? r[0] + (i + 0.5) * r[2] / n : r[0] + r[2] / 2;
      const y = horiz ? r[1] + r[3] / 2 : r[1] + (i + 0.5) * r[3] / n;
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y);
      ctx.closePath(); ctx.fill();
    }
  }
  for (const r of level.crates) {
    ctx.fillStyle = "rgba(0,0,0,.45)"; rr(ctx, r[0] + 6, r[1] + 8, r[2], r[3], 5); ctx.fill();
    ctx.fillStyle = "#9a6c36"; rr(ctx, r[0], r[1], r[2], r[3], 5); ctx.fill();
    ctx.fillStyle = "#bd8a48"; rr(ctx, r[0] + 5, r[1] + 5, r[2] - 10, r[3] - 10, 4); ctx.fill();
    ctx.strokeStyle = "#6e4b24"; ctx.lineWidth = 3.5;
    ctx.strokeRect(r[0] + 5, r[1] + 5, r[2] - 10, r[3] - 10);
    ctx.beginPath(); ctx.moveTo(r[0] + 5, r[1] + 5); ctx.lineTo(r[0] + r[2] - 5, r[1] + r[3] - 5);
    ctx.moveTo(r[0] + r[2] - 5, r[1] + 5); ctx.lineTo(r[0] + 5, r[1] + r[3] - 5); ctx.stroke();
  }
}

/* A faceted gem with glow and sparkle rays. */
function drawGem(ctx, x, y, color, scale = 1, frame = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
  glow.addColorStop(0, color + "bb"); glow.addColorStop(1, color + "00");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = frame * 0.02 + i * Math.PI / 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); ctx.stroke();
  }
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(0, -21); ctx.lineTo(16, -6); ctx.lineTo(8, 19); ctx.lineTo(-8, 19); ctx.lineTo(-16, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath();
  ctx.moveTo(0, -21); ctx.lineTo(8, -6); ctx.lineTo(-8, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath();
  ctx.moveTo(16, -6); ctx.lineTo(8, 19); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(16, -6); ctx.lineTo(8, 19);
  ctx.lineTo(-8, 19); ctx.lineTo(-16, -6); ctx.closePath(); ctx.stroke();
  ctx.restore();
}

/* Pedestal with glass dome and name plate, until the gem is stolen. */
function drawPedestal(ctx, level, frame) {
  const { x, y } = level.gem;
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); ctx.ellipse(x, y + 30, 36, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#46579c"; rr(ctx, x - 24, y + 14, 48, 18, 4); ctx.fill();
  ctx.fillStyle = "#6a7fc4"; rr(ctx, x - 28, y + 10, 56, 8, 3); ctx.fill();
  ctx.fillStyle = "#e8c268"; rr(ctx, x - 16, y + 4, 32, 7, 3); ctx.fill();   // cushion
  drawGem(ctx, x, y - 12 + Math.sin(frame * 0.06) * 3, level.gemColor, 1.15, frame);
  ctx.strokeStyle = "rgba(190,230,255,.65)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y + 8, 34, Math.PI, 0); ctx.stroke();          // glass dome
  ctx.fillStyle = "rgba(10,14,34,.85)";
  ctx.font = "bold 12px Georgia";
  const label = "💎 " + level.gemName.toUpperCase();
  const w = ctx.measureText(label).width + 18;
  rr(ctx, x - w / 2, y + 36, w, 20, 10); ctx.fill();
  ctx.strokeStyle = level.gemColor; ctx.lineWidth = 1.6; rr(ctx, x - w / 2, y + 36, w, 20, 10); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.fillText(label, x, y + 50);
}

/* The exit door: locked grey until you carry the gem, then glowing green. */
function drawExitDoor(ctx, level, hasGem, frame) {
  const e = level.exit;
  if (hasGem) {
    const g = ctx.createRadialGradient(e.x, e.y, 6, e.x, e.y, 86);
    g.addColorStop(0, "rgba(80,255,160,.5)"); g.addColorStop(1, "rgba(80,255,160,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, 86, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,.5)"; rr(ctx, e.x - 30, e.y - 34, 64, 78, 8); ctx.fill();
  ctx.fillStyle = hasGem ? "#1d9a5b" : "#33406e"; rr(ctx, e.x - 32, e.y - 40, 64, 78, 8); ctx.fill();
  ctx.strokeStyle = hasGem ? "#8dffb8" : "#9db1e8"; ctx.lineWidth = 3.5;
  rr(ctx, e.x - 32, e.y - 40, 64, 78, 8); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  rr(ctx, e.x - 22, e.y - 30, 44, 58, 6); ctx.stroke();
  ctx.fillStyle = hasGem ? "#0d5c33" : "#141c3c"; rr(ctx, e.x - 27, e.y - 58, 54, 20, 10); ctx.fill();
  ctx.strokeStyle = hasGem ? "#8dffb8" : "#9db1e8"; ctx.lineWidth = 1.8;
  rr(ctx, e.x - 27, e.y - 58, 54, 20, 10); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px Georgia"; ctx.textAlign = "center";
  ctx.fillText("EXIT", e.x, e.y - 43);
  ctx.font = "30px Georgia";
  ctx.fillText(hasGem ? "➜" : "🔒", e.x, e.y + 12);
  void frame;
}

/* Gold coins worth +50 each, off the safe route. */
function drawCoins(ctx, coins, frame) {
  for (const c of coins) {
    if (c.taken) continue;
    const bob = Math.sin(frame * 0.07 + c.x) * 2;
    ctx.fillStyle = "rgba(255,215,94,.3)"; ctx.beginPath(); ctx.arc(c.x, c.y + bob, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.arc(c.x, c.y + bob, 9.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#b8860b"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = "#8a6508"; ctx.font = "bold 12px Georgia"; ctx.textAlign = "center";
    ctx.fillText("$", c.x, c.y + bob + 4);
  }
}
