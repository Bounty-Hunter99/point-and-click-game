// Art: every room painted in canvas vector shapes — gradients, silhouettes, lamplight.
// Draw functions take (ctx, state, t) where t is seconds for gentle animation.
import { PALETTE } from './config.js';

function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

function rain(ctx, t, density, slant) {
  ctx.save(); ctx.strokeStyle = 'rgba(190,220,240,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < density; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3) % 1320) + ((t * 260 + seed) % 60) * slant;
    const y = ((seed * 3.1 + t * 620) % 580) - 20;
    ctx.moveTo(x, y); ctx.lineTo(x - 4 * slant, y + 16);
  }
  ctx.stroke(); ctx.restore();
}

function seaAndSky(ctx, t, lit) {
  grad(ctx, 0, 0, 1280, 330, [[0, '#0a1226'], [0.55, '#1d2c4e'], [1, '#33507a']]);
  // storm clouds
  ctx.fillStyle = 'rgba(16,24,44,0.85)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 210 + t * 14) % 1450) - 90;
    ctx.beginPath(); ctx.ellipse(cx, 44 + (i % 3) * 26, 150, 34, 0, 0, Math.PI * 2); ctx.fill();
  }
  // moon behind cloud
  glow(ctx, 1090, 74, 90, '#dfe9ff', 0.5);
  ctx.fillStyle = '#e8eefc'; ctx.beginPath(); ctx.arc(1090, 74, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,24,44,0.75)'; ctx.beginPath(); ctx.ellipse(1072, 66, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
  // sea
  grad(ctx, 0, 330, 1280, 222, [[0, '#1c4a6b'], [0.4, '#143a56'], [1, '#0b2438']]);
  ctx.strokeStyle = 'rgba(191,227,234,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 344 + i * 8.4;
    const off = Math.sin(t * 1.6 + i * 1.7) * 14;
    ctx.beginPath();
    for (let x = -20; x < 1300; x += 90) {
      ctx.moveTo(x + off, y); ctx.quadraticCurveTo(x + 24 + off, y - 4, x + 48 + off, y);
    }
    ctx.stroke();
  }
  if (lit) drawPetrel(ctx, t);
}

function drawPetrel(ctx, t) {
  const x = 900 + Math.sin(t * 0.22) * 26;
  const y = 318 + Math.sin(t * 1.3) * 3;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#0b1526';
  ctx.beginPath(); ctx.moveTo(-58, 8); ctx.lineTo(58, 8); ctx.lineTo(44, 22); ctx.lineTo(-44, 22); ctx.closePath(); ctx.fill();
  rect(ctx, -34, -8, 44, 16, '#12233c');
  rect(ctx, 16, -20, 8, 20, '#0b1526');
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 5; i++) ctx.fillRect(-28 + i * 11, -4, 5, 5);
  ctx.fillRect(18, -16, 4, 4);
  glow(ctx, -6, -2, 46, '#ffd97a', 0.35);
  ctx.restore();
}

function drawRocks(ctx) {
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(960, 470); ctx.lineTo(1010, 380); ctx.lineTo(1070, 420); ctx.lineTo(1130, 360);
  ctx.lineTo(1200, 420); ctx.lineTo(1280, 390); ctx.lineTo(1280, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(191,227,234,0.75)';
  ctx.beginPath(); ctx.ellipse(1060, 430, 60, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1180, 420, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawShore(ctx, state, t) {
  seaAndSky(ctx, t, state.flags.lampLit);
  drawRocks(ctx);
  // shore ground
  grad(ctx, 0, 452, 1280, 100, [[0, '#233148'], [1, '#101a2c']]);
  ctx.fillStyle = 'rgba(191,227,234,0.35)';
  ctx.beginPath(); ctx.ellipse(640, 456, 700, 7, 0, 0, Math.PI * 2); ctx.fill();
  // boathouse
  rect(ctx, 120, 300, 250, 160, '#2a1d12');
  tri(ctx, 104, 302, 386, 302, 245, 238, '#180f08');
  rect(ctx, 150, 350, 70, 110, '#120b06');
  rect(ctx, 250, 330, 90, 16, '#4a3220'); // bench
  if (!state.flags.tookScissors) {
    ctx.strokeStyle = '#cfd6e4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(286, 318); ctx.lineTo(300, 306); ctx.moveTo(286, 318); ctx.lineTo(302, 322); ctx.stroke();
    glow(ctx, 294, 314, 26, '#ffd97a', 0.5 + Math.sin(t * 3) * 0.18);
  }
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(320, 320, 26, 30);
  glow(ctx, 333, 335, 60, '#ffd97a', 0.35);
  // boat slip, empty
  ctx.strokeStyle = '#3c2817'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(440, 440); ctx.lineTo(630, 412); ctx.moveTo(450, 452); ctx.lineTo(630, 428); ctx.stroke();
  ctx.fillStyle = '#c8d2e4'; ctx.font = 'italic 15px Georgia'; ctx.fillText('Elias\u2019s slip — empty', 452, 400);
  // cottage door (left)
  rect(ctx, 28, 240, 96, 220, '#241608');
  rect(ctx, 40, 260, 72, 200, '#3a2612');
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(100, 368, 5, 0, Math.PI * 2); ctx.fill();
  drawBram(ctx, state, t);
  rain(ctx, t, 60, 1);
}

function drawBram(ctx, state, t) {
  const x = 862, base = 462;
  const bob = Math.sin(t * 1.8) * 1.6;
  ctx.save(); ctx.translate(x, base + bob);
  // silhouette: oilskin coat, sou'wester hat, net over shoulder
  ctx.fillStyle = '#0c1526';
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.lineTo(-20, -120); ctx.quadraticCurveTo(0, -138, 20, -120);
  ctx.lineTo(28, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -142, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -152, 30, 8, 0, 0, Math.PI * 2); ctx.fill(); // hat brim
  // beard + face hint
  ctx.fillStyle = '#c8b8a2'; ctx.beginPath(); ctx.ellipse(0, -132, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
  // lantern in hand
  glow(ctx, 34, -66, 70, '#ffd97a', state.flags.bramHelped ? 0.65 : 0.45);
  rect(ctx, 26, -80, 16, 22, '#1a1208'); rect(ctx, 29, -76, 10, 13, '#ffd97a');
  // net
  ctx.strokeStyle = 'rgba(160,180,200,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 8, -118); ctx.lineTo(-38 + i * 8, -30); ctx.stroke(); }
  if (state.flags.bramHelped) {
    ctx.fillStyle = '#f3e9d2'; ctx.font = 'italic 15px Georgia';
    ctx.fillText('\u201CLight it, Wren.\u201D', -8, -178);
  }
  ctx.restore();
}

export function drawKitchen(ctx, state, t) {
  grad(ctx, 0, 0, 1280, 552, [[0, '#3a2a18'], [0.6, '#2c1e10'], [1, '#1c1208']]);
  // floorboards
  ctx.fillStyle = '#241608'; ctx.fillRect(0, 452, 1280, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 90) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 30, 552); ctx.stroke(); }
  // window with storm
  rect(ctx, 980, 60, 170, 180, '#0d1526');
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 8; ctx.strokeRect(980, 60, 170, 180);
  ctx.beginPath(); ctx.moveTo(1065, 60); ctx.lineTo(1065, 240); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(984, 64, 162, 172); ctx.clip(); rain(ctx, t, 26, 1); ctx.restore();
  // cupboard
  rect(ctx, 120, 160, 140, 170, '#4a3220');
  rect(ctx, 132, 174, 116, 64, '#5a3d26'); rect(ctx, 132, 250, 116, 64, '#5a3d26');
  if (!state.flags.tookOil) { drawOilCan(ctx, 172, 196, 0.9); glow(ctx, 190, 206, 34, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.15); }
  // table + logbook
  rect(ctx, 420, 356, 250, 18, '#5a3d26'); rect(ctx, 438, 374, 16, 90, '#3c2817'); rect(ctx, 636, 374, 16, 90, '#3c2817');
  ctx.save(); ctx.translate(528, 338); ctx.rotate(-0.06);
  rect(ctx, -58, -16, 116, 30, '#e8dcc0'); rect(ctx, -58, -16, 10, 30, '#7a2e2e');
  ctx.fillStyle = '#5a4a30'; ctx.font = '11px Georgia'; ctx.fillText('LOG', -20, 4);
  ctx.restore();
  if (!state.flags.readLog) glow(ctx, 528, 338, 60, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.15);
  // stove + mantel
  rect(ctx, 700, 280, 160, 180, '#16161c');
  rect(ctx, 712, 292, 136, 70, '#0c0c12');
  if (state.flags.stoveLit) {
    glow(ctx, 780, 330, 90, '#ff9a3c', 0.75);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(780, 344, 30, 16 + Math.sin(t * 9) * 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff7847';
    ctx.beginPath(); ctx.ellipse(780, 350, 18, 10 + Math.cos(t * 11) * 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  rect(ctx, 656, 180, 248, 14, '#5a3d26'); // mantel shelf
  rect(ctx, 690, 128, 54, 52, '#cbb98f'); // photo frame
  ctx.fillStyle = '#33415c'; ctx.fillRect(696, 134, 42, 40);
  if (!state.flags.tookMatches) { rect(ctx, 820, 160, 34, 20, '#b03a2e'); glow(ctx, 837, 170, 30, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.15); }
  // teapot on stove top
  ctx.save(); ctx.translate(758, 258);
  ctx.fillStyle = '#7d8aa0'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(30, -4); ctx.lineTo(52, -14); ctx.lineTo(34, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d8aa0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-34, -2, 12, Math.PI * 0.4, Math.PI * 1.4); ctx.stroke();
  ctx.restore();
  if (!state.flags.tookKey) glow(ctx, 758, 258, 44, '#ffd97a', 0.35 + Math.sin(t * 3) * 0.14);
  // sink + pump
  rect(ctx, 930, 330, 140, 60, '#4a5568'); rect(ctx, 946, 390, 108, 70, '#333d4d');
  ctx.strokeStyle = '#8fa3bd'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1000, 330); ctx.lineTo(1000, 282); ctx.lineTo(1030, 282); ctx.stroke();
  // doors
  rect(ctx, 1146, 190, 104, 262, '#241608'); rect(ctx, 1158, 206, 80, 246, '#3a2612');
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(1226, 336, 5, 0, Math.PI * 2); ctx.fill();
  rect(ctx, 26, 230, 92, 232, '#241608'); rect(ctx, 38, 246, 68, 216, '#33200e');
  ctx.fillStyle = '#bfe3ea'; ctx.font = 'italic 13px Georgia'; ctx.fillText('shore', 52, 268);
  drawCat(ctx, state, t);
  // hanging lamp
  glow(ctx, 640, 90, 260, '#ffca6a', 0.4);
  ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 62); ctx.stroke();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(640, 76, 13, 0, Math.PI * 2); ctx.fill();
}

function drawCat(ctx, state, t) {
  const x = 372, y = 438;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#0f0f14';
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0, 0, Math.PI * 2); ctx.fill(); // body loaf
  ctx.beginPath(); ctx.arc(-32, -12, 15, 0, Math.PI * 2); ctx.fill(); // head
  tri(ctx, -44, -22, -38, -36, -30, -24, '#0f0f14'); tri(ctx, -26, -24, -20, -36, -14, -22, '#0f0f14'); // ears
  ctx.strokeStyle = '#0f0f14'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(38, 2); ctx.quadraticCurveTo(58, -6 + Math.sin(t * 2.2) * 4, 52, -20 + Math.sin(t * 2.2) * 5); ctx.stroke(); // tail
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(-37, -13, 2.4, 0, Math.PI * 2); ctx.arc(-27, -13, 2.4, 0, Math.PI * 2); ctx.fill(); // eyes
  ctx.restore();
}

export function drawStairs(ctx, state, t) {
  grad(ctx, 0, 0, 1280, 552, [[0, '#26304a'], [0.65, '#1a2338'], [1, '#111827']]);
  // curved stair silhouette sweeping up-left
  ctx.fillStyle = '#0d1424';
  ctx.beginPath();
  ctx.moveTo(0, 552); ctx.lineTo(0, 300);
  for (let i = 0; i < 9; i++) { const x = i * 46, y = 300 - i * 22; ctx.lineTo(x + 46, y); ctx.lineTo(x + 46, y - 22); }
  ctx.lineTo(430, 552); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, 268); ctx.quadraticCurveTo(200, 190, 400, 108); ctx.stroke();
  // storm window with rain + occasional lightning glow
  rect(ctx, 556, 86, 178, 218, '#0a1226');
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 9; ctx.strokeRect(556, 86, 178, 218);
  ctx.beginPath(); ctx.moveTo(645, 86); ctx.lineTo(645, 304); ctx.moveTo(556, 195); ctx.lineTo(734, 195); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(560, 90, 170, 210); ctx.clip();
  seaAndSkyMini(ctx, t); rain(ctx, t, 30, 1); ctx.restore();
  if (Math.sin(t * 0.7) > 0.985) glow(ctx, 645, 160, 200, '#dfe9ff', 0.8);
  // portrait
  rect(ctx, 246, 124, 140, 182, '#c9a227'); rect(ctx, 258, 136, 116, 158, '#2c3e63');
  ctx.fillStyle = '#0c1526';
  ctx.beginPath(); ctx.arc(316, 196, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(278, 294); ctx.quadraticCurveTo(316, 232, 354, 294); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'italic 13px Georgia'; ctx.fillText('M. Hart, 1874', 282, 322);
  // toolbox
  rect(ctx, 820, 408, 124, 52, '#7a2e2e'); rect(ctx, 862, 392, 40, 18, '#5c2222');
  // doors
  rect(ctx, 1024, 200, 110, 252, '#1c1208'); rect(ctx, 1036, 216, 86, 236, '#2e1e0e');
  ctx.fillStyle = '#ffd97a'; ctx.font = 'italic 14px Georgia'; ctx.fillText('study', 1062, 242);
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(1112, 340, 5, 0, Math.PI * 2); ctx.fill();
  // up arrow light
  glow(ctx, 140, 170, 90, '#ffd97a', 0.35);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 17px Georgia'; ctx.fillText('\u2191 lamp room', 84, 140);
  rect(ctx, 0, 470, 1280, 82, '#0a0f1e');
}

function seaAndSkyMini(ctx, t) {
  grad(ctx, 556, 86, 178, 218, [[0, '#1d2c4e'], [0.6, '#33507a'], [1, '#143a56']]);
  ctx.strokeStyle = 'rgba(191,227,234,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 230 + i * 14;
    ctx.beginPath(); ctx.moveTo(560, y); ctx.quadraticCurveTo(645, y - 5 + Math.sin(t * 2 + i) * 2, 730, y); ctx.stroke();
  }
}

export function drawStudy(ctx, state, t) {
  grad(ctx, 0, 0, 1280, 552, [[0, '#2e2418'], [0.6, '#211809'], [1, '#150e05']]);
  rect(ctx, 0, 452, 1280, 100, '#180f06');
  // charts on wall
  rect(ctx, 140, 128, 246, 186, '#d9c9a3');
  ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2; ctx.strokeRect(140, 128, 246, 186);
  ctx.strokeStyle = '#3c5a7a'; ctx.beginPath();
  ctx.moveTo(160, 280); ctx.quadraticCurveTo(240, 200, 300, 240); ctx.quadraticCurveTo(340, 262, 368, 220); ctx.stroke();
  ctx.fillStyle = '#0c1526';
  ctx.beginPath(); ctx.moveTo(300, 250); ctx.lineTo(322, 216); ctx.lineTo(344, 252); ctx.closePath(); ctx.fill(); // rocks mark
  ctx.fillStyle = '#7a2e2e'; ctx.font = 'italic 14px Georgia'; ctx.fillText('Petrel route — mind the rocks', 168, 156);
  // desk
  rect(ctx, 420, 356, 360, 20, '#4a3220'); rect(ctx, 440, 376, 18, 84, '#33200e'); rect(ctx, 742, 376, 18, 84, '#33200e');
  // drawer
  rect(ctx, 636, 330, 118, 62, state.flags.drawerOpen ? '#5a3d26' : '#3c2817');
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(695, 361, 6, 0, Math.PI * 2); ctx.fill();
  if (state.flags.drawerOpen && !state.flags.tookLens) { drawLensIcon(ctx, 695, 352, 1); glow(ctx, 695, 352, 40, '#ffd97a', 0.45 + Math.sin(t * 3) * 0.15); }
  if (!state.flags.drawerOpen) { ctx.fillStyle = '#f3e9d2'; ctx.font = '13px Georgia'; ctx.fillText('locked', 672, 326); }
  // note on desk
  ctx.save(); ctx.translate(524, 338); ctx.rotate(0.05); rect(ctx, -42, -14, 84, 28, '#efe3c2');
  ctx.fillStyle = '#5a4a30'; ctx.font = '10px Georgia'; ctx.fillText('for Wren', -22, 3); ctx.restore();
  if (!state.flags.readNote) glow(ctx, 524, 338, 46, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.14);
  // telescope
  ctx.save(); ctx.translate(986, 300); ctx.rotate(-0.5);
  rect(ctx, -70, -10, 140, 20, '#c9a227'); rect(ctx, 60, -13, 26, 26, '#8a6d1a'); ctx.restore();
  ctx.strokeStyle = '#33200e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(986, 310); ctx.lineTo(950, 452); ctx.moveTo(986, 310); ctx.lineTo(1022, 452); ctx.stroke();
  // bookshelf
  rect(ctx, 1080, 120, 150, 240, '#241608');
  const bookColors = ['#7a2e2e', '#2e5a7a', '#3f6b3f', '#8a6d1a', '#5a3a6b'];
  for (let s = 0; s < 3; s++) for (let b = 0; b < 6; b++) rect(ctx, 1092 + b * 22, 140 + s * 76, 16, 52, bookColors[(s * 6 + b) % 5]);
  // door back
  rect(ctx, 1164, 392, 96, 70, '#120b06');
  glow(ctx, 640, 120, 240, '#ffca6a', 0.3);
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(640, 86, 11, 0, Math.PI * 2); ctx.fill();
}

export function drawLampRoom(ctx, state, t) {
  const f = state.flags;
  // glass room: sea all around
  seaAndSky(ctx, t, f.lampLit);
  // floor
  grad(ctx, 0, 452, 1280, 100, [[0, '#2a3348'], [1, '#141c2e']]);
  // mullions
  ctx.fillStyle = 'rgba(10,16,30,0.9)';
  for (let x = 60; x < 1280; x += 190) ctx.fillRect(x, 0, 12, 452);
  ctx.fillRect(0, 300, 1280, 10);
  // the great lamp: pedestal + Fresnel lens
  const cx = 640;
  rect(ctx, cx - 90, 400, 180, 60, '#1a2438'); // pedestal
  rect(ctx, cx - 60, 372, 120, 30, '#c9a227'); // brass collar
  // lens rings
  for (let i = 0; i < 5; i++) {
    const y = 168 + i * 38, w = 108 - Math.abs(i - 2) * 14;
    const g = ctx.createLinearGradient(cx - w, y, cx + w, y);
    if (f.lampLit) { g.addColorStop(0, '#b97e1e'); g.addColorStop(0.5, '#ffe9a8'); g.addColorStop(1, '#b97e1e'); }
    else if (f.lensFitted) { g.addColorStop(0, '#5a6b84'); g.addColorStop(0.5, '#aebfd6'); g.addColorStop(1, '#5a6b84'); }
    else { g.addColorStop(0, '#3d4a61'); g.addColorStop(0.5, '#77879f'); g.addColorStop(1, '#3d4a61'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, y + 16, w, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (!f.lensFitted) {
    // crack across the lens
    ctx.strokeStyle = 'rgba(10,14,24,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 60, 180); ctx.lineTo(cx - 10, 240); ctx.lineTo(cx + 30, 300); ctx.lineTo(cx + 8, 356); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 10, 240); ctx.lineTo(cx - 56, 286); ctx.stroke();
  }
  // flame / wick
  if (f.lampLit) {
    glow(ctx, cx, 250, 300, '#ffd97a', 0.9);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(cx, 252, 22, 34 + Math.sin(t * 7) * 4, 0, 0, Math.PI * 2); ctx.fill();
    // rotating beam
    const ang = Math.sin(t * 0.55) * 0.5;
    ctx.save(); ctx.translate(cx, 250); ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 900, 0);
    bg.addColorStop(0, 'rgba(255,230,160,0.5)'); bg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -70); ctx.lineTo(900, 70); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.scale(-1, 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -70); ctx.lineTo(900, 70); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.restore();
  } else {
    ctx.fillStyle = f.wickTrimmed ? '#e8dcc0' : '#14100a';
    ctx.fillRect(cx - 4, 236, 8, 26);
  }
  // oil gauge
  rect(ctx, 430, 340, 66, 96, '#1a2438');
  rect(ctx, 444, 352, 38, 62, '#0d1526');
  const lvl = f.lampOiled ? 0.85 : 0.06;
  rect(ctx, 448, 352 + 62 * (1 - lvl), 30, 62 * lvl, '#e8a33c');
  ctx.fillStyle = '#f3e9d2'; ctx.font = '12px Georgia'; ctx.fillText('OIL', 452, 432);
  // crank socket
  ctx.save(); ctx.translate(812, 368);
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141c2e'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  if (f.crankFitted) {
    const a = f.lampLit ? t * 1.4 : 0.6;
    ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.stroke();
    ctx.fillStyle = '#5a3d26'; ctx.beginPath(); ctx.arc(Math.cos(a) * 48, Math.sin(a) * 48, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // needs checklist etched on glass (story-readable progress)
  ctx.fillStyle = 'rgba(10,16,30,0.72)';
  ctx.beginPath(); ctx.roundRect(96, 96, 236, 128, 10); ctx.fill();
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('THE LAMP WANTS', 112, 122);
  ctx.font = '14px Georgia';
  const needs = [['Oil poured', f.lampOiled], ['Wick trimmed', f.wickTrimmed], ['Lens fitted', f.lensFitted], ['Crank fitted', f.crankFitted]];
  needs.forEach(([label, done], i) => {
    ctx.fillStyle = done ? '#9fe8a8' : '#c8d2e4';
    ctx.fillText((done ? '\u2713 ' : '\u00B7 ') + label, 112, 148 + i * 20);
  });
  rain(ctx, t, 34, 1);
}

// ---------- item icons (drawn, no image files) ----------
export function drawOilCan(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#b03a2e'; ctx.fillRect(-16, -6, 32, 30);
  ctx.fillStyle = '#8a2a20'; ctx.fillRect(-16, -14, 32, 9);
  ctx.strokeStyle = '#8a2a20'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(26, -22); ctx.stroke();
  ctx.fillStyle = '#e8a33c'; ctx.fillRect(-10, 4, 20, 8);
  ctx.restore();
}
export function drawLensIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#77879f', '#aebfd6', '#77879f'][i];
    ctx.beginPath(); ctx.ellipse(0, -10 + i * 11, 20 - Math.abs(i - 1) * 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawItemIcon(ctx, icon, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  switch (icon) {
    case 'oilcan': drawOilCan(ctx, 0, 0, 1); break;
    case 'key':
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-10, 0, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(22, 0); ctx.moveTo(16, 0); ctx.lineTo(16, 9); ctx.moveTo(22, 0); ctx.lineTo(22, 7); ctx.stroke();
      break;
    case 'lens': drawLensIcon(ctx, 0, 0, 1.1); break;
    case 'scissors':
      ctx.strokeStyle = '#cfd6e4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(14, 12); ctx.moveTo(16, -16); ctx.lineTo(-14, 12); ctx.stroke();
      ctx.beginPath(); ctx.arc(-16, 16, 6, 0, Math.PI * 2); ctx.arc(16, 16, 6, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'matches':
      rect(ctx, -18, -10, 36, 22, '#b03a2e'); rect(ctx, -18, -10, 36, 7, '#e8dcc0');
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-12, -22); ctx.stroke();
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(-13, -24, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'kettle':
      ctx.fillStyle = '#7d8aa0'; ctx.beginPath(); ctx.ellipse(0, 4, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(30, -10); ctx.lineTo(20, 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7d8aa0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -8, 12, Math.PI, 0); ctx.stroke();
      break;
    case 'tea':
      rect(ctx, -13, -8, 26, 22, '#e8dcc0');
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(17, 2, 7, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-11, -6, 22, 5);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, -14); ctx.quadraticCurveTo(-8, -22, -3, -28); ctx.moveTo(5, -14); ctx.quadraticCurveTo(1, -22, 6, -28); ctx.stroke();
      break;
    case 'crank':
      ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(2, -4); ctx.lineTo(18, -4); ctx.stroke();
      ctx.fillStyle = '#5a3d26'; ctx.beginPath(); ctx.arc(20, -4, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(-18, 16, 6, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();
}

export const ROOM_PAINTERS = {
  kitchen: drawKitchen, stairs: drawStairs, study: drawStudy, lamp: drawLampRoom, shore: drawShore,
};
