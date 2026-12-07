// Art v2: every room painted in canvas vector shapes — layered gradients, stone and
// wood texture, lamplight pools, animated sea/fire/foam, and a lamp big enough to
// read at contact-sheet size. Draw functions take (ctx, state, t); t is seconds.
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
function rr(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function stoneWall(ctx, x, y, w, h, base, dark) {
  rect(ctx, x, y, w, h, base);
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  for (let row = 0; row * 34 < h; row++) {
    ctx.beginPath(); ctx.moveTo(x, y + row * 34); ctx.lineTo(x + w, y + row * 34); ctx.stroke();
    const off = (row % 2) * 45;
    for (let cx = x + off; cx < x + w; cx += 90) {
      ctx.beginPath(); ctx.moveTo(cx, y + row * 34); ctx.lineTo(cx, y + row * 34 + 34); ctx.stroke();
    }
  }
}
function planks(ctx, x, y, w, h, base, dark) {
  rect(ctx, x, y, w, h, base);
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  for (let px = x; px < x + w; px += 46) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke(); }
}

function rain(ctx, t, density, slant) {
  ctx.save(); ctx.strokeStyle = 'rgba(190,220,240,0.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < density; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3) % 1320) + ((t * 260 + seed) % 60) * slant;
    const y = ((seed * 3.1 + t * 620) % 580) - 20;
    ctx.moveTo(x, y); ctx.lineTo(x - 4 * slant, y + 16);
  }
  ctx.stroke(); ctx.restore();
}

function drawPetrel(ctx, t, lit) {
  const x = lit ? 905 + Math.sin(t * 0.22) * 26 : 980 + Math.sin(t * 0.15) * 14;
  const y = 322 + Math.sin(t * 1.3) * 3;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#0b1526';
  ctx.beginPath(); ctx.moveTo(-72, 10); ctx.lineTo(72, 10); ctx.lineTo(54, 28); ctx.lineTo(-54, 28); ctx.closePath(); ctx.fill();
  rect(ctx, -44, -10, 56, 20, '#16283f');
  rect(ctx, 20, -26, 10, 26, '#0b1526');
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 6; i++) ctx.fillRect(-36 + i * 12, -5, 6, 6);
  ctx.fillRect(22, -21, 5, 5);
  glow(ctx, -8, -2, 56, '#ffd97a', 0.4);
  // wake
  ctx.strokeStyle = 'rgba(191,227,234,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-76, 26); ctx.quadraticCurveTo(-120, 32, -170, 28); ctx.stroke();
  ctx.restore();
}

function seaAndSky(ctx, t, lit) {
  grad(ctx, 0, 0, 1280, 330, [[0, '#081020'], [0.5, '#1a2b4e'], [1, '#33507a']]);
  // layered storm clouds
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 190 + t * (10 + i * 2)) % 1500) - 110;
    ctx.fillStyle = i % 2 ? 'rgba(13,20,38,0.9)' : 'rgba(24,36,60,0.85)';
    ctx.beginPath(); ctx.ellipse(cx, 40 + (i % 3) * 30, 165, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 60, 58 + (i % 3) * 26, 110, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  glow(ctx, 1090, 76, 100, '#dfe9ff', 0.5);
  ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(1090, 76, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(13,20,38,0.8)'; ctx.beginPath(); ctx.ellipse(1070, 66, 36, 17, 0, 0, Math.PI * 2); ctx.fill();
  // sea with whitecaps
  grad(ctx, 0, 330, 1280, 222, [[0, '#1e4e70'], [0.4, '#143a56'], [1, '#0a2136']]);
  for (let i = 0; i < 30; i++) {
    const y = 342 + i * 7.2;
    const off = Math.sin(t * 1.7 + i * 1.7) * 16;
    ctx.strokeStyle = `rgba(191,227,234,${0.24 + (i % 4) * 0.1})`; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -20; x < 1300; x += 86) {
      ctx.moveTo(x + off, y); ctx.quadraticCurveTo(x + 22 + off, y - 4.5, x + 46 + off, y);
    }
    ctx.stroke();
  }
  drawPetrel(ctx, t, lit);
}

function drawRocks(ctx, t) {
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(940, 478); ctx.lineTo(1000, 372); ctx.lineTo(1064, 424); ctx.lineTo(1128, 350);
  ctx.lineTo(1204, 424); ctx.lineTo(1280, 384); ctx.lineTo(1280, 478); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,150,180,0.25)';
  ctx.beginPath(); ctx.moveTo(1000, 372); ctx.lineTo(1064, 424); ctx.lineTo(1018, 430); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1128, 350); ctx.lineTo(1204, 424); ctx.lineTo(1150, 428); ctx.closePath(); ctx.fill();
  // animated foam breaking on the rocks
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.7 + i * 0.27) % 1;
    ctx.fillStyle = `rgba(230,245,250,${0.75 * (1 - ph)})`;
    ctx.beginPath(); ctx.ellipse(1020 + i * 62, 438 + ph * 14, 30 + ph * 46, 6 + ph * 5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawShore(ctx, state, t) {
  seaAndSky(ctx, t, state.flags.lampLit);
  drawRocks(ctx, t);
  // wet shore with lantern reflections
  grad(ctx, 0, 452, 1280, 100, [[0, '#27354e'], [1, '#101a2c']]);
  ctx.fillStyle = 'rgba(191,227,234,0.3)';
  ctx.beginPath(); ctx.ellipse(640, 456, 700, 7, 0, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 900, 470, 120, '#ffd97a', 0.18);
  // lighthouse tower rising at right edge (we stand at its foot)
  ctx.fillStyle = '#141e30';
  ctx.beginPath(); ctx.moveTo(1246, 452); ctx.lineTo(1258, 120); ctx.lineTo(1280, 120); ctx.lineTo(1280, 452); ctx.closePath(); ctx.fill();
  ctx.fillStyle = state.flags.lampLit ? '#ffd97a' : '#233148'; ctx.fillRect(1258, 96, 22, 24);
  if (state.flags.lampLit) glow(ctx, 1269, 108, 90, '#ffd97a', 0.8);
  // boathouse with planks, nets, barrels
  planks(ctx, 118, 296, 256, 164, '#2c1e11', '#1c1208');
  tri(ctx, 100, 298, 390, 298, 245, 230, '#170e06');
  rect(ctx, 148, 348, 72, 112, '#120b06');
  rect(ctx, 246, 330, 96, 16, '#4a3220');
  // hanging net
  ctx.strokeStyle = 'rgba(170,190,210,0.5)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(158 + i * 12, 316); ctx.lineTo(150 + i * 12, 348); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(152, 324 + i * 9); ctx.lineTo(220, 324 + i * 9); ctx.stroke(); }
  // barrels + lobster pot
  ctx.fillStyle = '#3a2612';
  ctx.beginPath(); ctx.ellipse(392, 438, 22, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(424, 442, 18, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241608'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(370, 430); ctx.lineTo(414, 430); ctx.moveTo(406, 434); ctx.lineTo(442, 434); ctx.stroke();
  if (!state.flags.tookScissors) {
    ctx.strokeStyle = '#e6ecf6'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(288, 320); ctx.lineTo(304, 306); ctx.moveTo(288, 320); ctx.lineTo(306, 326); ctx.stroke();
    glow(ctx, 296, 316, 30, '#ffd97a', 0.55 + Math.sin(t * 3) * 0.2);
  }
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(322, 320, 28, 32);
  glow(ctx, 336, 336, 64, '#ffd97a', 0.4);
  // boat slip, empty
  ctx.strokeStyle = '#3c2817'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(440, 442); ctx.lineTo(632, 414); ctx.moveTo(450, 454); ctx.lineTo(632, 430); ctx.stroke();
  ctx.fillStyle = '#d7e2f2'; ctx.font = 'italic 16px Georgia'; ctx.fillText('Elias’s slip — empty', 452, 400);
  // cottage door (left)
  rect(ctx, 26, 236, 100, 224, '#241608');
  rect(ctx, 38, 256, 76, 204, '#3f2a13');
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(102, 366, 5, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 76, 300, 50, '#ffca6a', 0.25);
  drawBram(ctx, state, t);
  // gulls wheeling
  ctx.strokeStyle = 'rgba(220,232,245,0.75)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const gx = 300 + i * 90 + Math.sin(t * 0.8 + i * 2) * 22, gy = 120 + i * 26 + Math.cos(t * 1.1 + i) * 6;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx, gy - 5, gx + 13, gy + flap); ctx.stroke();
  }
  rain(ctx, t, 64, 1);
}

function drawBram(ctx, state, t) {
  const x = 866, base = 462;
  const bob = Math.sin(t * 1.8) * 1.6;
  ctx.save(); ctx.translate(x, base + bob); ctx.scale(1.18, 1.18);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  // oilskin coat with highlights
  ctx.fillStyle = '#0e1830';
  ctx.beginPath();
  ctx.moveTo(-27, 0); ctx.lineTo(-21, -118); ctx.quadraticCurveTo(0, -138, 21, -118);
  ctx.lineTo(29, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,150,190,0.5)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-14, -112); ctx.lineTo(-17, -8); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -142, 17, 0, Math.PI * 2); ctx.fillStyle = '#0e1830'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -153, 31, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.ellipse(0, -140, 10, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c8b0'; ctx.beginPath(); ctx.ellipse(0, -128, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); // beard
  ctx.fillStyle = '#0e1830'; ctx.beginPath(); ctx.arc(-4, -141, 1.8, 0, Math.PI * 2); ctx.arc(5, -141, 1.8, 0, Math.PI * 2); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#0e1830'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -96); ctx.lineTo(32, -70); ctx.stroke();
  glow(ctx, 36, -64, 78, '#ffd97a', state.flags.bramHelped ? 0.7 : 0.5);
  rect(ctx, 28, -80, 17, 24, '#1a1208'); rect(ctx, 31, -76, 11, 14, '#ffe9a8');
  // net over shoulder
  ctx.strokeStyle = 'rgba(170,190,210,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-31 + i * 8, -116); ctx.lineTo(-39 + i * 8, -28); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-38, -100 + i * 20); ctx.lineTo(-8, -104 + i * 20); ctx.stroke(); }
  if (state.flags.bramHelped) {
    ctx.fillStyle = '#f3e9d2'; ctx.font = 'italic 15px Georgia';
    ctx.fillText('“Light it, Wren.”', -10, -182);
  }
  ctx.restore();
}

export function drawKitchen(ctx, state, t) {
  stoneWall(ctx, 0, 0, 1280, 452, '#3d2c1a', 'rgba(20,12,4,0.55)');
  grad(ctx, 0, 0, 1280, 452, [[0, 'rgba(255,180,90,0.10)'], [1, 'rgba(0,0,0,0.25)']]);
  // floorboards + rug
  ctx.fillStyle = '#241608'; ctx.fillRect(0, 452, 1280, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 86) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 28, 552); ctx.stroke(); }
  rr(ctx, 300, 470, 430, 64, 10, '#5c2222');
  rr(ctx, 316, 480, 398, 44, 8, '#7a2e2e');
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; ctx.strokeRect(330, 488, 370, 28);
  // window: storm, sea, distant Petrel
  rect(ctx, 978, 56, 176, 188, '#0d1a30');
  ctx.save(); ctx.beginPath(); ctx.rect(982, 60, 168, 180); ctx.clip();
  grad(ctx, 982, 60, 168, 180, [[0, '#1a2b4e'], [0.55, '#33507a'], [1, '#143a56']]);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(1086, 148, 5, 5); ctx.fillRect(1096, 148, 5, 5);
  ctx.strokeStyle = 'rgba(191,227,234,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(986, 170 + i * 16); ctx.quadraticCurveTo(1066, 162 + i * 16 + Math.sin(t * 2 + i) * 2, 1146, 170 + i * 16); ctx.stroke(); }
  rain(ctx, t, 22, 1); ctx.restore();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 9; ctx.strokeRect(978, 56, 176, 188);
  ctx.beginPath(); ctx.moveTo(1066, 56); ctx.lineTo(1066, 244); ctx.stroke();
  // cupboard with jars
  rect(ctx, 108, 156, 156, 190, '#4a3220');
  rect(ctx, 120, 170, 132, 72, '#5a3d26'); rect(ctx, 120, 254, 132, 72, '#5a3d26');
  ctx.fillStyle = '#8fa3bd'; ctx.fillRect(132, 196, 18, 30); ctx.fillRect(158, 188, 14, 38);
  ctx.fillStyle = '#7a2e2e'; ctx.fillRect(216, 200, 16, 26);
  if (!state.flags.tookOil) { drawOilCan(ctx, 186, 206, 1.05); glow(ctx, 196, 212, 38, '#ffd97a', 0.45 + Math.sin(t * 3) * 0.16); }
  // table + open logbook with writing
  rect(ctx, 414, 358, 264, 18, '#5a3d26'); rect(ctx, 432, 376, 16, 88, '#3c2817'); rect(ctx, 644, 376, 16, 88, '#3c2817');
  ctx.save(); ctx.translate(534, 340); ctx.rotate(-0.05);
  rect(ctx, -66, -18, 132, 34, '#efe3c2'); rect(ctx, -66, -18, 12, 34, '#7a2e2e');
  ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-46, -8 + i * 8); ctx.lineTo(20, -8 + i * 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30, -8 + i * 8); ctx.lineTo(56, -8 + i * 8); ctx.stroke(); }
  ctx.fillStyle = '#5a4a30'; ctx.font = 'bold 11px Georgia'; ctx.fillText('LOG', -44, 12);
  ctx.restore();
  if (!state.flags.readLog) glow(ctx, 534, 340, 66, '#ffd97a', 0.45 + Math.sin(t * 3) * 0.16);
  // mug + ink pot on table
  rect(ctx, 612, 336, 20, 16, '#2e5a7a'); rect(ctx, 448, 340, 12, 12, '#14100a');
  // stove with firebox, kettle steam
  rect(ctx, 694, 274, 172, 186, '#17171f');
  rect(ctx, 706, 288, 148, 76, '#0b0b11');
  ctx.strokeStyle = '#2c2c38'; ctx.lineWidth = 3; ctx.strokeRect(706, 288, 148, 76);
  if (state.flags.stoveLit) {
    glow(ctx, 780, 330, 100, '#ff9a3c', 0.8);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(780, 344, 32, 17 + Math.sin(t * 9) * 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff7847';
    ctx.beginPath(); ctx.ellipse(780, 351, 19, 11 + Math.cos(t * 11) * 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(780, 354, 9, 6 + Math.sin(t * 13) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  rect(ctx, 742, 232, 76, 10, '#2c2c38'); // stovepipe collar
  rect(ctx, 762, 150, 34, 84, '#1d1d26');
  // mantel: photo, candles, matches
  rect(ctx, 650, 178, 260, 14, '#5a3d26');
  rect(ctx, 686, 124, 58, 54, '#cbb98f'); rect(ctx, 692, 130, 46, 42, '#33415c');
  ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.arc(708, 148, 7, 0, Math.PI * 2); ctx.arc(722, 148, 7, 0, Math.PI * 2); ctx.fill();
  for (const cx of [668, 884]) {
    rect(ctx, cx, 152, 8, 26, '#efe3c2');
    glow(ctx, cx + 4, 146, 30, '#ffb347', 0.6);
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.ellipse(cx + 4, 148, 3.4, 6 + Math.sin(t * 8 + cx) * 1.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (!state.flags.tookMatches) { rect(ctx, 818, 158, 36, 20, '#b03a2e'); rect(ctx, 818, 158, 36, 6, '#e8dcc0'); glow(ctx, 836, 168, 32, '#ffd97a', 0.45 + Math.sin(t * 3) * 0.16); }
  // teapot on stove top
  ctx.save(); ctx.translate(758, 256);
  ctx.fillStyle = '#93a5bc'; ctx.beginPath(); ctx.ellipse(0, 0, 36, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-10, -8, 14, 7, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#93a5bc'; ctx.beginPath(); ctx.moveTo(32, -4); ctx.lineTo(56, -15); ctx.lineTo(36, 7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#93a5bc'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-36, -2, 13, Math.PI * 0.4, Math.PI * 1.4); ctx.stroke();
  ctx.fillStyle = '#5a6b84'; ctx.beginPath(); ctx.arc(0, -22, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!state.flags.tookKey) glow(ctx, 758, 256, 48, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.15);
  // sink + pump + cloth hook
  rect(ctx, 924, 330, 150, 62, '#4a5568'); rect(ctx, 940, 392, 118, 68, '#333d4d');
  ctx.strokeStyle = '#8fa3bd'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1000, 330); ctx.lineTo(1000, 280); ctx.lineTo(1032, 280); ctx.stroke();
  ctx.fillStyle = '#8fa3bd'; ctx.beginPath(); ctx.arc(1000, 276, 8, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.tookCloth) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.moveTo(1092, 256); ctx.lineTo(1128, 256); ctx.lineTo(1122, 330); ctx.lineTo(1098, 330); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1096, 318); ctx.lineTo(1124, 318); ctx.stroke();
    glow(ctx, 1110, 292, 34, '#ffd97a', 0.35 + Math.sin(t * 3) * 0.13);
  }
  // hanging pans + herbs
  ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, 60); ctx.lineTo(560, 60); ctx.stroke();
  for (const [px, pr] of [[330, 22], [392, 17], [448, 24]]) {
    ctx.beginPath(); ctx.moveTo(px, 60); ctx.lineTo(px, 84); ctx.stroke();
    ctx.fillStyle = '#3a3a46'; ctx.beginPath(); ctx.arc(px, 84 + pr, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(px - 6, 78 + pr, pr * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#3f6b3f'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(516 + i * 7, 62); ctx.quadraticCurveTo(512 + i * 7, 88, 518 + i * 7, 104); ctx.stroke(); }
  // doors
  rect(ctx, 1146, 190, 104, 262, '#241608'); rect(ctx, 1158, 206, 80, 246, '#3a2612');
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  ctx.strokeRect(1168, 222, 60, 90); ctx.strokeRect(1168, 330, 60, 90);
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(1226, 336, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'italic 14px Georgia'; ctx.fillText('stairs ↑', 1172, 196);
  rect(ctx, 26, 230, 92, 232, '#241608'); rect(ctx, 38, 246, 68, 216, '#33200e');
  ctx.fillStyle = '#bfe3ea'; ctx.font = 'italic 14px Georgia'; ctx.fillText('shore', 50, 268);
  drawCat(ctx, state, t);
  // hanging lamp
  glow(ctx, 640, 96, 290, '#ffca6a', 0.42);
  ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 64); ctx.stroke();
  ctx.fillStyle = '#2c2c38'; ctx.beginPath(); ctx.moveTo(616, 84); ctx.lineTo(664, 84); ctx.lineTo(650, 62); ctx.lineTo(630, 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(640, 82, 11, 0, Math.PI * 2); ctx.fill();
}

function drawCat(ctx, state, t) {
  const x = 376, y = 440;
  ctx.save(); ctx.translate(x, y); ctx.scale(1.25, 1.25);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 10, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14141c';
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-34, -13, 16, 0, Math.PI * 2); ctx.fill();
  tri(ctx, -46, -24, -40, -39, -31, -26, '#14141c'); tri(ctx, -27, -26, -21, -39, -14, -24, '#14141c');
  ctx.strokeStyle = '#14141c'; ctx.lineWidth = 6.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(40, 2); ctx.quadraticCurveTo(60, -6 + Math.sin(t * 2.2) * 4, 54, -22 + Math.sin(t * 2.2) * 5); ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  const blink = Math.sin(t * 0.9) > 0.97 ? 0.4 : 2.5;
  ctx.beginPath(); ctx.ellipse(-39, -14, 2.5, blink, 0, 0, Math.PI * 2); ctx.ellipse(-28, -14, 2.5, blink, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-50, -10); ctx.lineTo(-60, -12); ctx.moveTo(-50, -7); ctx.lineTo(-59, -5); ctx.stroke();
  ctx.restore();
}

export function drawStairs(ctx, state, t) {
  stoneWall(ctx, 0, 0, 1280, 552, '#2a3450', 'rgba(8,12,24,0.6)');
  grad(ctx, 0, 0, 1280, 552, [[0, 'rgba(120,150,200,0.08)'], [1, 'rgba(0,0,0,0.3)']]);
  // curved stair sweeping up-left with brass rail + balusters
  ctx.fillStyle = '#0d1424';
  ctx.beginPath();
  ctx.moveTo(0, 552); ctx.lineTo(0, 302);
  for (let i = 0; i < 9; i++) { const x = i * 48, y = 302 - i * 22; ctx.lineTo(x + 48, y); ctx.lineTo(x + 48, y - 22); }
  ctx.lineTo(440, 552); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const x = i * 48, y = 302 - i * 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 48, y); ctx.stroke(); }
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(8, 266); ctx.quadraticCurveTo(205, 186, 404, 104); ctx.stroke();
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 8; i++) {
    const x = 30 + i * 48, y = 252 - i * 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y + 34); ctx.stroke();
  }
  // storm window
  rect(ctx, 556, 86, 178, 218, '#0a1226');
  ctx.save(); ctx.beginPath(); ctx.rect(560, 90, 170, 210); ctx.clip();
  seaAndSkyMini(ctx, t); rain(ctx, t, 30, 1); ctx.restore();
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 9; ctx.strokeRect(556, 86, 178, 218);
  ctx.beginPath(); ctx.moveTo(645, 86); ctx.lineTo(645, 304); ctx.moveTo(556, 195); ctx.lineTo(734, 195); ctx.stroke();
  if (Math.sin(t * 0.7) > 0.982) glow(ctx, 645, 160, 220, '#dfe9ff', 0.85);
  // portrait with brass plate
  rect(ctx, 240, 116, 152, 194, '#c9a227'); rect(ctx, 252, 128, 128, 170, '#2c3e63');
  ctx.fillStyle = '#0c1526';
  ctx.beginPath(); ctx.arc(316, 194, 27, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(276, 298); ctx.quadraticCurveTo(316, 230, 356, 298); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.arc(316, 192, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0c1526'; ctx.beginPath(); ctx.arc(316, 182, 16, Math.PI, 0); ctx.fill();
  rect(ctx, 272, 312, 88, 20, '#8a6d1a');
  ctx.fillStyle = '#14100a'; ctx.font = 'bold 13px Georgia'; ctx.fillText('M. HART · 1874', 280, 327);
  if (!state.flags.sawPortraitYear) glow(ctx, 316, 322, 50, '#ffd97a', 0.35 + Math.sin(t * 3) * 0.13);
  // second small portrait
  rect(ctx, 430, 150, 84, 106, '#8a6d1a'); rect(ctx, 438, 158, 68, 90, '#22304e');
  ctx.fillStyle = '#0c1526'; ctx.beginPath(); ctx.arc(472, 196, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(448, 248); ctx.quadraticCurveTo(472, 212, 496, 248); ctx.closePath(); ctx.fill();
  // toolbox with code wheels
  rect(ctx, 812, 406, 148, 58, '#7a2e2e'); rect(ctx, 812, 406, 148, 14, '#5c2222');
  rect(ctx, 862, 388, 48, 20, '#5c2222');
  if (!state.flags.toolboxOpen) {
    for (let i = 0; i < 3; i++) {
      rr(ctx, 838 + i * 36, 424, 28, 30, 4, '#14100a');
      ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(String(state.codeDigits[i]), 852 + i * 36, 447); ctx.textAlign = 'left';
    }
    glow(ctx, 886, 438, 44, '#ffd97a', 0.3 + Math.sin(t * 3) * 0.12);
  } else {
    rect(ctx, 812, 388, 148, 18, '#8a3a3a');
    if (!state.flags.tookManual) { rect(ctx, 856, 396, 44, 12, '#2e5a7a'); glow(ctx, 878, 400, 34, '#ffd97a', 0.4 + Math.sin(t * 3) * 0.14); }
  }
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'italic 13px Georgia'; ctx.fillText('Elias’s toolbox', 830, 384);
  // wall sconce
  glow(ctx, 770, 150, 90, '#ffca6a', 0.5);
  rect(ctx, 764, 138, 12, 26, '#8a6d1a');
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(770, 134, 5, 9 + Math.sin(t * 8) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  // doors
  rect(ctx, 1024, 200, 110, 252, '#1c1208'); rect(ctx, 1036, 216, 86, 236, '#2e1e0e');
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(1046, 232, 66, 90); ctx.strokeRect(1046, 336, 66, 90);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'italic 15px Georgia'; ctx.fillText('study', 1060, 242);
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(1112, 340, 5, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 140, 170, 96, '#ffd97a', 0.4);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 18px Georgia'; ctx.fillText('↑ lamp room', 82, 138);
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
  grad(ctx, 0, 0, 1280, 552, [[0, '#332816'], [0.6, '#241a0c'], [1, '#160f06']]);
  // wall panels
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (let x = 60; x < 1280; x += 220) ctx.strokeRect(x, 40, 180, 380);
  rect(ctx, 0, 452, 1280, 100, '#180f06');
  rr(ctx, 380, 468, 520, 62, 10, '#2e4a3f');
  rr(ctx, 396, 478, 488, 42, 8, '#3f6b54');
  // charts with coastline + compass rose
  rect(ctx, 132, 118, 262, 206, '#d9c9a3');
  ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2.4; ctx.strokeRect(132, 118, 262, 206);
  ctx.strokeStyle = '#3c5a7a'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(150, 292); ctx.quadraticCurveTo(220, 210, 290, 244); ctx.quadraticCurveTo(330, 266, 372, 226); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,90,122,0.45)';
  ctx.beginPath(); ctx.moveTo(150, 262); ctx.quadraticCurveTo(230, 196, 310, 228); ctx.stroke();
  ctx.fillStyle = '#0c1526';
  ctx.beginPath(); ctx.moveTo(292, 258); ctx.lineTo(316, 220); ctx.lineTo(340, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe3ea'; ctx.beginPath(); ctx.ellipse(316, 264, 26, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a2e2e'; ctx.font = 'italic bold 15px Georgia'; ctx.fillText('Petrel route — mind the rocks', 158, 146);
  // compass rose
  ctx.save(); ctx.translate(356, 160); ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); ctx.stroke(); }
  ctx.restore();
  // desk with lamp, papers, ink
  rect(ctx, 414, 356, 368, 20, '#4a3220'); rect(ctx, 434, 376, 18, 84, '#33200e'); rect(ctx, 744, 376, 18, 84, '#33200e');
  glow(ctx, 452, 300, 130, '#7fe0a8', 0.35);
  ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(452, 356); ctx.lineTo(452, 306); ctx.stroke();
  ctx.fillStyle = '#2e6b4f'; ctx.beginPath(); ctx.moveTo(424, 306); ctx.lineTo(480, 306); ctx.lineTo(466, 282); ctx.lineTo(438, 282); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(452, 308, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  rect(ctx, 540, 340, 90, 14, '#efe3c2'); rect(ctx, 560, 330, 70, 12, '#e8dcc0');
  rect(ctx, 648, 338, 14, 16, '#14100a');
  // drawer
  rect(ctx, 636, 326, 118, 64, state.flags.drawerOpen ? '#5a3d26' : '#3c2817');
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(636, 326, 118, 64);
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(695, 358, 6.4, 0, Math.PI * 2); ctx.fill();
  if (state.flags.drawerOpen && !state.flags.tookLens) { drawLensIcon(ctx, 695, 350, 1.15); glow(ctx, 695, 350, 44, '#ffd97a', 0.5 + Math.sin(t * 3) * 0.16); }
  if (!state.flags.drawerOpen) { ctx.fillStyle = '#f3e9d2'; ctx.font = '13px Georgia'; ctx.fillText('locked', 672, 322); }
  // note
  ctx.save(); ctx.translate(518, 338); ctx.rotate(0.05); rect(ctx, -44, -14, 88, 28, '#efe3c2');
  ctx.fillStyle = '#5a4a30'; ctx.font = 'italic 11px Georgia'; ctx.fillText('for Wren', -24, 3); ctx.restore();
  if (!state.flags.readNote) glow(ctx, 518, 338, 50, '#ffd97a', 0.45 + Math.sin(t * 3) * 0.15);
  // armchair
  ctx.fillStyle = '#4a2c2c';
  rr(ctx, 850, 330, 92, 110, 14, '#4a2c2c'); rr(ctx, 838, 380, 116, 44, 12, '#5c3636');
  // telescope by window
  rect(ctx, 952, 120, 150, 190, '#0d1a30');
  ctx.save(); ctx.beginPath(); ctx.rect(956, 124, 142, 182); ctx.clip();
  grad(ctx, 956, 124, 142, 182, [[0, '#1a2b4e'], [1, '#143a56']]);
  ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(1064, 156, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(191,227,234,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(960, 250 + i * 18); ctx.quadraticCurveTo(1027, 242 + i * 18, 1094, 250 + i * 18); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 7; ctx.strokeRect(952, 120, 150, 190);
  ctx.save(); ctx.translate(1000, 306); ctx.rotate(-0.5);
  rect(ctx, -74, -11, 148, 22, '#c9a227'); rect(ctx, 64, -14, 28, 28, '#8a6d1a');
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-70, -8, 130, 5);
  ctx.restore();
  ctx.strokeStyle = '#33200e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1000, 316); ctx.lineTo(962, 452); ctx.moveTo(1000, 316); ctx.lineTo(1038, 452); ctx.stroke();
  // bookshelf full + ladder
  rect(ctx, 1112, 108, 156, 262, '#241608');
  const bookColors = ['#7a2e2e', '#2e5a7a', '#3f6b3f', '#8a6d1a', '#5a3a6b', '#8a4a2a'];
  for (let s = 0; s < 3; s++) {
    rect(ctx, 1112, 178 + s * 78, 156, 8, '#33200e');
    for (let b = 0; b < 6; b++) {
      const bh = 46 + ((s * 6 + b) % 3) * 6;
      rect(ctx, 1122 + b * 24, 178 + s * 78 - bh, 17, bh, bookColors[(s * 6 + b) % 6]);
      rect(ctx, 1125 + b * 24, 178 + s * 78 - bh + 6, 11, 3, 'rgba(255,255,255,0.35)');
    }
  }
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1096, 452); ctx.lineTo(1140, 130); ctx.moveTo(1128, 452); ctx.lineTo(1168, 130); ctx.stroke();
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) { const y = 180 + i * 48; ctx.beginPath(); ctx.moveTo(1106 + i * 5, y); ctx.lineTo(1138 + i * 5, y); ctx.stroke(); }
  glow(ctx, 640, 110, 250, '#ffca6a', 0.3);
}

export function drawLampRoom(ctx, state, t) {
  const f = state.flags;
  seaAndSky(ctx, t, f.lampLit);
  drawRocks(ctx, t);
  // floor with reflection
  grad(ctx, 0, 452, 1280, 100, [[0, '#2e3a54'], [1, '#121b2e']]);
  if (f.lampLit) glow(ctx, 640, 480, 320, '#ffd97a', 0.35);
  // glass mullions + diagonal reflections
  ctx.fillStyle = 'rgba(8,13,26,0.92)';
  for (let x = 56; x < 1280; x += 186) ctx.fillRect(x, 0, 13, 452);
  ctx.fillRect(0, 298, 1280, 11);
  ctx.fillStyle = 'rgba(200,225,255,0.07)';
  for (const gx of [150, 520, 890]) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + 90, 0); ctx.lineTo(gx - 60, 452); ctx.lineTo(gx - 150, 452); ctx.closePath(); ctx.fill();
  }
  // rain streaks on glass
  ctx.strokeStyle = 'rgba(200,225,255,0.28)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 14; i++) {
    const gx = (i * 97 + 40) % 1240, gy = ((i * 61 + t * 90) % 430) + 10;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy + 22); ctx.stroke();
  }
  // the great lamp: brass cage + big Fresnel lens
  const cx = 640;
  rect(ctx, cx - 108, 404, 216, 56, '#1a2438');
  rect(ctx, cx - 108, 404, 216, 10, '#c9a227');
  rect(ctx, cx - 72, 374, 144, 32, '#8a6d1a');
  rect(ctx, cx - 84, 120, 168, 16, '#8a6d1a');
  ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 6;
  for (const sx of [-84, 84]) { ctx.beginPath(); ctx.moveTo(cx + sx, 128); ctx.lineTo(cx + sx, 380); ctx.stroke(); }
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 37, w = 128 - Math.abs(i - 2.5) * 13;
    const g = ctx.createLinearGradient(cx - w, y, cx + w, y);
    if (f.lampLit) { g.addColorStop(0, '#b97e1e'); g.addColorStop(0.5, '#fff0b0'); g.addColorStop(1, '#b97e1e'); }
    else if (f.lensFitted) { g.addColorStop(0, '#5a6b84'); g.addColorStop(0.5, '#c2d2e8'); g.addColorStop(1, '#5a6b84'); }
    else { g.addColorStop(0, '#3d4a61'); g.addColorStop(0.5, '#8b9cb4'); g.addColorStop(1, '#3d4a61'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, y + 17, w, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,28,46,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  if (f.lensPolished && f.lensFitted) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [sx, sy] of [[cx - 60, 210], [cx + 44, 268], [cx - 20, 318]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (!f.lensFitted) {
    ctx.strokeStyle = 'rgba(8,12,22,0.95)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(cx - 72, 168); ctx.lineTo(cx - 12, 238); ctx.lineTo(cx + 36, 306); ctx.lineTo(cx + 8, 364); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 12, 238); ctx.lineTo(cx - 68, 292); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 36, 306); ctx.lineTo(cx + 78, 288); ctx.stroke();
  }
  if (f.lampLit) {
    glow(ctx, cx, 252, 340, '#ffd97a', 0.95);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(cx, 254, 26, 40 + Math.sin(t * 7) * 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(cx, 268, 15, 24 + Math.cos(t * 9) * 3, 0, 0, Math.PI * 2); ctx.fill();
    const ang = Math.sin(t * 0.55) * 0.5;
    ctx.save(); ctx.translate(cx, 252); ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 940, 0);
    bg.addColorStop(0, 'rgba(255,230,160,0.55)'); bg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(940, -76); ctx.lineTo(940, 76); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.scale(-1, 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(940, -76); ctx.lineTo(940, 76); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.restore();
    if (f.flareFired) glow(ctx, 210, 130, 170, '#ff6a5e', 0.5 + Math.sin(t * 3) * 0.15);
  } else {
    ctx.fillStyle = f.wickTrimmed ? '#e8dcc0' : '#14100a';
    ctx.save(); ctx.translate(cx, 252); ctx.rotate(f.wickTrimmed ? -0.35 : 0.12);
    ctx.fillRect(-4, -16, 8, 30); ctx.restore();
  }
  // oil gauge
  rect(ctx, 420, 336, 76, 104, '#1a2438');
  rect(ctx, 436, 348, 44, 68, '#0d1526');
  const lvl = f.lampOiled ? 0.86 : 0.06;
  rect(ctx, 440, 348 + 68 * (1 - lvl), 36, 68 * lvl, '#e8a33c');
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 13px Georgia'; ctx.fillText('OIL', 446, 436);
  // crank socket
  ctx.save(); ctx.translate(826, 372);
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141c2e'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  if (f.crankFitted) {
    const a = f.lampLit ? t * 1.4 : 0.6;
    ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); ctx.stroke();
    ctx.fillStyle = '#5a3d26'; ctx.beginPath(); ctx.arc(Math.cos(a) * 55, Math.sin(a) * 55, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // checklist brass plate
  rr(ctx, 88, 88, 258, 150, 12, '#1c1508');
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(88, 88, 258, 150, 12); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  for (const [rx, ry] of [[100, 100], [334, 100], [100, 226], [334, 226]]) { ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('THE LAMP WANTS', 108, 118);
  ctx.font = '15.5px Georgia';
  const needs = [['Oil poured', f.lampOiled], ['Wick trimmed', f.wickTrimmed], ['Lens fitted', f.lensFitted], ['Crank fitted', f.crankFitted]];
  needs.forEach(([label, done], i) => {
    ctx.fillStyle = done ? '#9fe8a8' : '#d7e2f2';
    ctx.fillText((done ? '✓ ' : '· ') + label, 108, 146 + i * 23);
  });
  rain(ctx, t, 36, 1);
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
    ctx.fillStyle = ['#77879f', '#c2d2e8', '#77879f'][i];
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
      ctx.fillStyle = '#93a5bc'; ctx.beginPath(); ctx.ellipse(0, 4, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(30, -10); ctx.lineTo(20, 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#93a5bc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -8, 12, Math.PI, 0); ctx.stroke();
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
    case 'manual':
      rect(ctx, -15, -20, 30, 40, '#2e5a7a'); rect(ctx, -15, -20, 7, 40, '#1d3d56');
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; ctx.strokeRect(-15, -20, 30, 40);
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(3, -4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 7px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('LAMP', 3, 10); ctx.fillText('MANUAL', 3, 18); ctx.textAlign = 'left';
      break;
    case 'flare':
      ctx.save(); ctx.rotate(0.5);
      rect(ctx, -5, -6, 10, 26, '#b03a2e'); rect(ctx, -5, -6, 10, 6, '#e8dcc0');
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(0, -12, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,179,71,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -28); ctx.moveTo(-7, -17); ctx.lineTo(-12, -24); ctx.moveTo(7, -17); ctx.lineTo(12, -24); ctx.stroke();
      ctx.restore();
      break;
    case 'cloth':
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath(); ctx.moveTo(-16, -14); ctx.quadraticCurveTo(0, -20, 16, -14); ctx.lineTo(13, 16); ctx.quadraticCurveTo(0, 10, -13, 16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, 8); ctx.quadraticCurveTo(0, 3, 14, 8); ctx.stroke();
      break;
  }
  ctx.restore();
}

export const ROOM_PAINTERS = {
  kitchen: drawKitchen, stairs: drawStairs, study: drawStudy, lamp: drawLampRoom, shore: drawShore,
};
