// Main: the game loop, the bottom bar (objective, dialogue, inventory), title and ending.
// v2 adds: the toolbox code panel, pulsing sparkle affordances, room fades, a NEXT
// objective chip with lamp progress pips, three-tier hints, and item combination.
import { VIEW, PALETTE, ITEMS, ROOM_NAMES } from './config.js';
import { freshState, saveGame, loadGame, clearSave, setCodeDigit, lampNeeds } from './state.js';
import { ROOMS } from './world.js';
import { interact, objectiveLine, nextStep, hintLine, combineItems, examineItem, submitCode } from './puzzles.js';
import { ROOM_PAINTERS, drawItemIcon } from './art.js';
import { createWalker, walkTo, stepWalker, drawWren } from './character.js';
import { createInput, updateHover, cursorFor, drawHoverLabel } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = freshState();
let mode = 'title'; // title | play | ending
let dialogue = [];
let dialogueIndex = 0;
let toast = '';
let toastUntil = 0;
let walker = createWalker(640, ROOMS.kitchen.floorY);
let lastTime = performance.now();
let elapsed = 0;
let fade = 0; // 0..1 black overlay for room transitions
let fadeDir = 0;
let pendingRoom = null;
let pendingWin = false; // lamp lit: ending screen waits until the win dialogue is read

function beginGame(fromSave) {
  const saved = fromSave ? loadGame() : null;
  state = saved || freshState();
  state.startedAt = Date.now();
  walker = createWalker(640, ROOMS[state.room].floorY);
  mode = 'play';
  if (!saved) {
    dialogue = [
      { who: 'Wren', text: 'Gull Rock. Three nights since Elias vanished, and the lamp is dark.' },
      { who: 'Wren', text: 'The Petrel comes past the rocks at midnight, storm or no storm. I keep his light — that’s the job. His logbook first — it’s glowing on the table.' },
    ];
    dialogueIndex = 0;
  }
}

if (shot) {
  const staged = applyShot(state, shot);
  if (staged) {
    mode = shot === 'ending' ? 'ending' : 'play';
    walker = createWalker(staged.walkerX, ROOMS[state.room].floorY);
    dialogue = staged.lines; dialogueIndex = 0;
    if (staged.selected) state.selected = staged.selected;
    if (staged.facing) walker.facing = staged.facing;
  }
}

const input = createInput(canvas, VIEW);

function showLines(lines, effect) {
  if (lines && lines.length) { dialogue = lines; dialogueIndex = 0; }
  if (effect === 'pickup') flashToast('Taken.');
  if (effect === 'progress') flashToast('The lamp is closer to ready.');
  if (effect === 'unlock') flashToast('Unlocked.');
  if (effect === 'flare') flashToast('The bay answers in red.');
  if (effect === 'code') flashToast('Three brass wheels…');
  if (effect === 'win') { state.finishedAt = Date.now(); pendingWin = true; clearSave(); }
  else saveGame(state);
}
function flashToast(text) { toast = text; toastUntil = elapsed + 2.2; }

function doInteract(hotspot) {
  const result = interact(state, hotspot);
  if (result.effect) state.selected = null; // a successful use puts the item away
  showLines(result.lines, result.effect);
}

function goRoom(to) {
  pendingRoom = to;
  fadeDir = 1;
}

// Code panel geometry (shared by draw + click)
const CODE_PANEL = { x: 440, y: 150, w: 400, h: 240 };
function codeClick(p) {
  const { x, y, w } = CODE_PANEL;
  for (let i = 0; i < 3; i++) {
    const cx = x + 92 + i * 92;
    if (p.x > cx - 30 && p.x < cx + 30 && p.y > y + 66 && p.y < y + 96) { setCodeDigit(state, i, 1); return; }
    if (p.x > cx - 30 && p.x < cx + 30 && p.y > y + 140 && p.y < y + 170) { setCodeDigit(state, i, -1); return; }
  }
  if (p.x > x + w / 2 - 90 && p.x < x + w / 2 + 90 && p.y > y + 186 && p.y < y + 226) {
    const result = submitCode(state);
    showLines(result.lines, result.effect);
    return;
  }
  if (p.x > x + w - 44 && p.x < x + w - 8 && p.y > y + 8 && p.y < y + 40) state.codeOpen = false;
}

function handleClick(p) {
  if (mode === 'title') {
    if (p.x > 480 && p.x < 800 && p.y > 470 && p.y < 530) beginGame(false);
    else if (p.x > 480 && p.x < 800 && p.y > 545 && p.y < 600 && loadGame()) beginGame(true);
    return;
  }
  if (mode === 'ending') {
    if (p.x > 500 && p.x < 780 && p.y > 656 && p.y < 700) { clearSave(); mode = 'title'; }
    return;
  }
  if (state.codeOpen) { codeClick(p); return; }
  // dialogue advance
  if (dialogue.length && p.y > VIEW.barY && p.y < VIEW.barY + 74) {
    dialogueIndex += 1;
    if (dialogueIndex >= dialogue.length) {
      dialogue = [];
      if (pendingWin && state.flags.flareFired) { pendingWin = false; mode = 'ending'; }
      else if (pendingWin) flashToast('The light holds. Fire the flare from the gallery, or click the lamp to end the night.');
    }
    return;
  }
  // inventory clicks (select, examine, or combine)
  if (p.y > VIEW.barY + 84) {
    const idx = Math.floor((p.x - 330) / 76);
    const itemId = state.inventory[idx];
    if (itemId) {
      if (state.selected && state.selected !== itemId) {
        const combined = combineItems(state, state.selected, itemId);
        if (combined) { state.selected = null; showLines(combined.lines, combined.effect); }
        else { state.selected = itemId; flashToast(ITEMS[itemId].name + ' in hand — click where to use it.'); }
      } else if (state.selected === itemId) {
        const examined = examineItem(state, itemId);
        showLines(examined ? examined.lines : [{ who: 'Wren', text: ITEMS[itemId].blurb }], examined ? examined.effect : null);
        state.selected = null;
      } else {
        state.selected = itemId;
        flashToast(ITEMS[itemId].name + ' in hand — click where to use it.');
      }
    } else if (p.x > 1140 && p.y > VIEW.barY + 90) {
      showLines([{ who: 'Wren', text: hintLine(state) }]);
    }
    return;
  }
  const hover = updateHover(input, state.room, VIEW.sceneHeight);
  if (pendingWin && hover && hover.id === 'lamp' && !dialogue.length) { pendingWin = false; mode = 'ending'; return; }
  if (hover) {
    if (hover.verb === 'go' && !state.selected) {
      const act = walkTo(walker, hover.walkX, () => goRoom(hover.to));
      if (act) act();
    } else {
      const act = walkTo(walker, hover.walkX, () => doInteract(hover));
      if (act) act();
    }
  } else if (p.y < VIEW.sceneHeight) {
    walkTo(walker, p.x, null);
  }
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSparkles() {
  const room = ROOMS[state.room];
  for (const h of room.hotspots) {
    if (!h.spark || state.flags[h.spark]) continue;
    const cx = h.x + h.w / 2, cy = h.y + 14;
    const pulse = 0.55 + Math.sin(elapsed * 3.2 + cx * 0.02) * 0.3;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    const r = 7 + Math.sin(elapsed * 3.2 + cx * 0.02) * 1.6;
    ctx.moveTo(cx, cy - r); ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r); ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();
    ctx.restore();
  }
  // first-objective ring on the logbook
  if (state.room === 'kitchen' && !state.flags.readLog) {
    const h = room.hotspots.find((x) => x.id === 'logbook');
    ctx.save();
    ctx.strokeStyle = `rgba(255,217,122,${0.5 + Math.sin(elapsed * 3) * 0.3})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10); ctx.stroke();
    ctx.restore();
  }
}

function drawCodePanel() {
  const { x, y, w, h } = CODE_PANEL;
  ctx.fillStyle = 'rgba(6,10,20,0.72)'; ctx.fillRect(0, 0, 1280, 552);
  ctx.fillStyle = '#241a0e';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('ELIAS’S TOOLBOX', x + w / 2, y + 38);
  ctx.fillStyle = '#c8d2e4'; ctx.font = 'italic 14px Georgia';
  ctx.fillText('“the year she lit it, minus a thousand”', x + w / 2, y + 60);
  for (let i = 0; i < 3; i++) {
    const cx = x + 92 + i * 92;
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 22px Georgia';
    ctx.fillText('▲', cx, y + 92);
    ctx.fillText('▼', cx, y + 164);
    ctx.fillStyle = '#14100a';
    ctx.beginPath(); ctx.roundRect(cx - 30, y + 100, 60, 40, 6); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 30px Georgia';
    ctx.fillText(String(state.codeDigits[i]), cx, y + 131);
  }
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath(); ctx.roundRect(x + w / 2 - 90, y + 186, 180, 40, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Georgia';
  ctx.fillText('OPEN', x + w / 2, y + 212);
  ctx.fillStyle = '#9fb4d8'; ctx.font = 'bold 18px Georgia';
  ctx.fillText('✕', x + w - 26, y + 30);
  ctx.textAlign = 'left';
}

function drawBar() {
  const y = VIEW.barY;
  const g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, '#16213d'); g.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = g; ctx.fillRect(0, y, 1280, 720 - y);
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, y, 1280, 2);
  // NEXT chip + objective
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath(); ctx.roundRect(14, y + 8, 62, 24, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Georgia';
  ctx.fillText('NEXT', 26, y + 25);
  ctx.fillStyle = '#e8eefc'; ctx.font = '15px Georgia';
  const goalLines = wrapText(objectiveLine(state), 920, '15px Georgia');
  ctx.fillText(goalLines[0] || '', 88, y + 25);
  // lamp progress pips
  const needs = lampNeeds(state);
  needs.forEach((n, i) => {
    const px = 1020 + i * 26;
    ctx.beginPath(); ctx.arc(px, y + 20, 9, 0, Math.PI * 2);
    ctx.fillStyle = n.done ? '#ffd97a' : 'rgba(243,233,210,0.14)'; ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.4; ctx.stroke();
    if (n.done) { ctx.fillStyle = '#14100a'; ctx.font = 'bold 11px Georgia'; ctx.fillText('✓', px - 4, y + 24); }
  });
  ctx.fillStyle = '#9fb4d8'; ctx.font = 'italic 14px Georgia';
  ctx.fillText(ROOM_NAMES[state.room], 1136, y + 25);
  // dialogue with speaker avatar
  if (dialogue.length && dialogueIndex < dialogue.length) {
    const line = dialogue[dialogueIndex];
    ctx.fillStyle = 'rgba(243,233,210,0.08)';
    ctx.beginPath(); ctx.roundRect(14, y + 34, 1252, 50, 8); ctx.fill();
    ctx.fillStyle = '#2c3e63';
    ctx.beginPath(); ctx.arc(44, y + 59, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText((line.who || '?')[0], 44, y + 65); ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 16px Georgia';
    ctx.fillText(line.who, 68, y + 57);
    ctx.fillStyle = '#f3e9d2'; ctx.font = '16px Georgia';
    const wrapped = wrapText(line.text, 920, '16px Georgia');
    ctx.fillText(wrapped[0] || '', 68 + ctx.measureText(line.who).width + 20, y + 57);
    if (wrapped[1]) ctx.fillText(wrapped[1], 68, y + 76);
    ctx.fillStyle = '#9fb4d8'; ctx.font = '13px Georgia';
    ctx.fillText('click to continue ▸', 1130, y + 65);
  }
  // inventory strip
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 14px Georgia';
  ctx.fillText('INVENTORY', 18, y + 118);
  ctx.fillStyle = '#9fb4d8'; ctx.font = '12.5px Georgia';
  const invHint = state.selected
    ? ITEMS[state.selected].name + ' in hand — click a hotspot to use it, or another item to combine'
    : 'click an item to hold it; click it again to examine it';
  wrapText(invHint, 296, '12.5px Georgia').slice(0, 2).forEach((l, i) => ctx.fillText(l, 18, y + 138 + i * 16));
  state.inventory.forEach((itemId, i) => {
    const x = 330 + i * 76;
    ctx.fillStyle = state.selected === itemId ? 'rgba(255,217,122,0.22)' : 'rgba(243,233,210,0.07)';
    ctx.beginPath(); ctx.roundRect(x, y + 88, 66, 66, 8); ctx.fill();
    ctx.strokeStyle = state.selected === itemId ? '#ffd97a' : 'rgba(201,162,39,0.5)';
    ctx.lineWidth = state.selected === itemId ? 2.4 : 1.2; ctx.stroke();
    drawItemIcon(ctx, ITEMS[itemId].icon, x + 33, y + 118, 1);
    ctx.fillStyle = '#e8eefc'; ctx.font = '10.5px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, x + 33, y + 148);
    ctx.textAlign = 'left';
  });
  if (!state.inventory.length) {
    ctx.fillStyle = '#5f7196'; ctx.font = 'italic 14px Georgia';
    ctx.fillText('empty pockets — for now', 330, y + 128);
  }
  // hint button
  ctx.fillStyle = 'rgba(243,233,210,0.1)';
  ctx.beginPath(); ctx.roundRect(1140, y + 96, 124, 44, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.6)'; ctx.stroke();
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('?  HINT', 1172, y + 124);
  if (toast && elapsed < toastUntil) {
    ctx.fillStyle = 'rgba(10,16,30,0.9)';
    ctx.beginPath(); ctx.roundRect(440, 512, 400, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.font = '15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(toast, 640, 533); ctx.textAlign = 'left';
  }
}

function drawTitle() {
  ROOM_PAINTERS.lamp(ctx, { flags: { lampLit: true, lensFitted: true, wickTrimmed: true, lampOiled: true, crankFitted: true, lensPolished: true, flareFired: false } }, elapsed);
  ctx.fillStyle = 'rgba(6,10,20,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 64px Georgia';
  ctx.fillText('THE LAST LIGHT', 640, 240);
  ctx.fillText('OF GULL ROCK', 640, 312);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'italic 21px Georgia';
  ctx.fillText('A point and click mystery in five rooms', 640, 356);
  ctx.fillStyle = '#c8d2e4'; ctx.font = '17px Georgia';
  ctx.fillText('The keeper has vanished. The lamp is dark. The mail ship comes at midnight.', 640, 402);
  ctx.fillText('Walk, look, talk, crack the toolbox code, and use what the story gives you.', 640, 428);
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath(); ctx.roundRect(480, 470, 320, 58, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia';
  ctx.fillText('BEGIN THE NIGHT', 640, 508);
  if (loadGame()) {
    ctx.fillStyle = 'rgba(243,233,210,0.14)';
    ctx.beginPath(); ctx.roundRect(480, 545, 320, 52, 10); ctx.fill();
    ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 20px Georgia';
    ctx.fillText('CONTINUE', 640, 579);
  }
  ctx.textAlign = 'left';
}

function drawEnding() {
  ROOM_PAINTERS.lamp(ctx, state, elapsed);
  drawWren(ctx, walker, elapsed);
  ctx.fillStyle = 'rgba(6,10,20,0.62)'; ctx.fillRect(0, 440, 1280, 280);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 40px Georgia';
  ctx.fillText('THE LIGHT HOLDS', 640, 496);
  ctx.fillStyle = '#f3e9d2'; ctx.font = '18px Georgia';
  const lines = [
    'IT BURNS! The beam is sweeping — there she is, the Petrel, turning for safe water.',
    state.flags.lensPolished
      ? 'The polished lens throws the beam a mile further. Somewhere, Elias would approve of the shine.'
      : 'At dawn, a small boat rows out of Smuggler’s Cove. Elias, waving.',
    state.flags.flareFired
      ? 'Your flare still hangs red over the bay — a second, smaller promise, kept.'
      : 'Some lights are kept by one keeper. This one was kept by two.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 536 + i * 28));
  const mins = state.finishedAt ? Math.max(1, Math.round((state.finishedAt - state.startedAt) / 60000)) : 0;
  if (state.moves > 0) {
    ctx.fillStyle = '#9fb4d8'; ctx.font = '15px Georgia';
    ctx.fillText(`Solved in ${state.moves} actions${mins ? ` · about ${mins} minute${mins === 1 ? '' : 's'}` : ''}`, 640, 636);
  }
  ctx.fillStyle = 'rgba(243,233,210,0.14)';
  ctx.beginPath(); ctx.roundRect(500, 656, 280, 44, 10); ctx.fill();
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('PLAY AGAIN', 640, 684);
  ctx.textAlign = 'left';
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;
  if (input.click) { handleClick(input.click); input.click = null; }

  if (mode === 'title') { drawTitle(); requestAnimationFrame(frame); return; }
  if (mode === 'ending') { drawEnding(); requestAnimationFrame(frame); return; }

  const arrived = stepWalker(walker, dt);
  if (arrived) arrived();
  ROOM_PAINTERS[state.room](ctx, state, elapsed);
  drawSparkles();
  drawWren(ctx, walker, elapsed);
  updateHover(input, state.room, VIEW.sceneHeight);
  canvas.style.cursor = state.codeOpen ? 'default' : cursorFor(input, state.selected);
  if (!state.codeOpen) drawHoverLabel(ctx, input, state.selected ? ITEMS[state.selected].name : null);
  drawBar();
  if (state.codeOpen) drawCodePanel();
  // room fade
  if (fadeDir !== 0) {
    fade += fadeDir * dt * 3.4;
    if (fade >= 1 && pendingRoom) {
      state.room = pendingRoom; pendingRoom = null;
      walker = createWalker(state.room === 'kitchen' ? 1100 : 200, ROOMS[state.room].floorY);
      saveGame(state);
      fadeDir = -1;
    }
    if (fade <= 0) { fade = 0; fadeDir = 0; }
    fade = Math.max(0, Math.min(1, fade));
  }
  if (fade > 0) { ctx.fillStyle = `rgba(4,7,14,${fade})`; ctx.fillRect(0, 0, 1280, 720); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets the maker's playtest drive the real game state.
window.__gull = { get state() { return state; }, get mode() { return mode; }, beginGame, handleClick, interact, walker: () => walker };
