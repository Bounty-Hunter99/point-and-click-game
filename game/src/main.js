// Main: the game loop, the bottom bar (objective, dialogue, inventory), title and ending.
// Wren walks to what you click; the verb is contextual; items are used by selecting them.
import { VIEW, PALETTE, ITEMS, ROOM_NAMES } from './config.js';
import { freshState, saveGame, loadGame, clearSave } from './state.js';
import { ROOMS } from './world.js';
import { interact, objectiveLine } from './puzzles.js';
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

function beginGame(fromSave) {
  const saved = fromSave ? loadGame() : null;
  state = saved || freshState();
  state.startedAt = Date.now();
  walker = createWalker(640, ROOMS[state.room].floorY);
  mode = 'play';
  if (!saved) {
    dialogue = [
      { who: 'Wren', text: 'Gull Rock. Three nights since Elias vanished, and the lamp is dark.' },
      { who: 'Wren', text: 'The Petrel comes past the rocks at midnight, storm or no storm. I keep his light — that\u2019s the job. His logbook first.' },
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
    if (shot === 'cover') state.selected = 'oilcan';
  }
}

const input = createInput(canvas, VIEW);

function showLines(lines, effect) {
  if (lines && lines.length) { dialogue = lines; dialogueIndex = 0; }
  if (effect === 'pickup') flashToast('Taken.');
  if (effect === 'progress') flashToast('The lamp is closer to ready.');
  if (effect === 'win') { state.finishedAt = Date.now(); mode = 'ending'; clearSave(); }
  else saveGame(state);
}
function flashToast(text) { toast = text; toastUntil = elapsed + 2.2; }

function doInteract(hotspot) {
  const result = interact(state, hotspot);
  showLines(result.lines, result.effect);
}

function handleClick(p) {
  if (mode === 'title') {
    if (p.x > 480 && p.x < 800 && p.y > 470 && p.y < 530) beginGame(false);
    else if (p.x > 480 && p.x < 800 && p.y > 545 && p.y < 600 && loadGame()) beginGame(true);
    return;
  }
  if (mode === 'ending') {
    if (p.x > 500 && p.x < 780 && p.y > 600 && p.y < 652) { clearSave(); mode = 'title'; }
    return;
  }
  // dialogue advance
  if (dialogue.length && p.y > VIEW.barY && p.y < VIEW.barY + 74) {
    dialogueIndex += 1;
    if (dialogueIndex >= dialogue.length) dialogue = [];
    return;
  }
  // inventory clicks
  if (p.y > VIEW.barY + 84) {
    const idx = Math.floor((p.x - 330) / 76);
    const itemId = state.inventory[idx];
    if (itemId) {
      if (state.selected === itemId) {
        showLines([{ who: 'Wren', text: ITEMS[itemId].blurb }]);
        state.selected = null;
      } else {
        state.selected = itemId;
        flashToast(ITEMS[itemId].name + ' in hand — click where to use it.');
      }
    } else if (p.x > 1140 && p.y > VIEW.barY + 90) {
      showLines([{ who: 'Wren', text: objectiveLine(state) }]);
    }
    return;
  }
  const hover = updateHover(input, state.room, VIEW.sceneHeight);
  if (hover) {
    if (hover.verb === 'go' && !state.selected) {
      const act = walkTo(walker, hover.walkX, () => {
        state.room = hover.to;
        walker = createWalker(hover.to === 'kitchen' ? 1100 : 200, ROOMS[state.room].floorY);
        saveGame(state);
      });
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

function drawBar() {
  const y = VIEW.barY;
  const g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, '#16213d'); g.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = g; ctx.fillRect(0, y, 1280, 720 - y);
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, y, 1280, 2);
  // objective
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('GOAL', 18, y + 24);
  ctx.fillStyle = '#e8eefc'; ctx.font = '15px Georgia';
  const goalLines = wrapText(objectiveLine(state), 1240, '15px Georgia');
  ctx.fillText(goalLines[0] || '', 74, y + 24);
  // dialogue
  if (dialogue.length && dialogueIndex < dialogue.length) {
    const line = dialogue[dialogueIndex];
    ctx.fillStyle = 'rgba(243,233,210,0.08)';
    ctx.beginPath(); ctx.roundRect(14, y + 36, 1252, 44, 8); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 16px Georgia';
    ctx.fillText(line.who, 28, y + 64);
    ctx.fillStyle = '#f3e9d2'; ctx.font = '16px Georgia';
    const wrapped = wrapText(line.text, 980, '16px Georgia');
    ctx.fillText(wrapped[0] || '', 28 + ctx.measureText(line.who).width + 24, y + 64);
    if (wrapped[1]) ctx.fillText(wrapped[1], 28, y + 80 - 4);
    ctx.fillStyle = '#9fb4d8'; ctx.font = '13px Georgia';
    ctx.fillText('click to continue \u25B8', 1130, y + 64);
  }
  // inventory strip
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 14px Georgia';
  ctx.fillText('INVENTORY', 18, y + 118);
  ctx.fillStyle = '#9fb4d8'; ctx.font = '13px Georgia';
  ctx.fillText(state.selected ? ITEMS[state.selected].name + ' selected — click a hotspot to use it' : 'click an item to hold it; click again to examine', 18, y + 140);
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
  // room name + toast
  ctx.fillStyle = '#9fb4d8'; ctx.font = 'italic 14px Georgia';
  ctx.fillText(ROOM_NAMES[state.room], 1120, y + 24);
  if (toast && elapsed < toastUntil) {
    ctx.fillStyle = 'rgba(10,16,30,0.9)';
    ctx.beginPath(); ctx.roundRect(440, 512, 400, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.font = '15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(toast, 640, 533); ctx.textAlign = 'left';
  }
}

function drawTitle() {
  ROOM_PAINTERS.lamp(ctx, { flags: { lampLit: true, lensFitted: true, wickTrimmed: true, lampOiled: true, crankFitted: true } }, elapsed);
  ctx.fillStyle = 'rgba(6,10,20,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e9d2'; ctx.font = 'bold 64px Georgia';
  ctx.fillText('THE LAST LIGHT', 640, 240);
  ctx.fillText('OF GULL ROCK', 640, 312);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'italic 21px Georgia';
  ctx.fillText('A point and click mystery in five rooms', 640, 356);
  ctx.fillStyle = '#c8d2e4'; ctx.font = '17px Georgia';
  ctx.fillText('The keeper has vanished. The lamp is dark. The mail ship comes at midnight.', 640, 402);
  ctx.fillText('Walk, look, talk, and use what the story gives you.', 640, 428);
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
    'At dawn, a small boat rows out of Smuggler\u2019s Cove. Elias, waving.',
    'Some lights are kept by one keeper. This one was kept by two.',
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

function drawBarDialogueOnly() {
  const y = VIEW.barY;
  const line = dialogue[dialogueIndex];
  ctx.fillStyle = 'rgba(10,16,30,0.88)';
  ctx.beginPath(); ctx.roundRect(14, y + 36, 1252, 44, 8); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 16px Georgia';
  ctx.fillText(line.who, 28, y + 64);
  ctx.fillStyle = '#f3e9d2'; ctx.font = '16px Georgia';
  ctx.fillText(wrapText(line.text, 1020, '16px Georgia')[0] || '', 28 + ctx.measureText(line.who).width + 24, y + 64);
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
  drawWren(ctx, walker, elapsed);
  const hover = updateHover(input, state.room, VIEW.sceneHeight);
  canvas.style.cursor = cursorFor(input, state.selected);
  drawHoverLabel(ctx, input, state.selected ? ITEMS[state.selected].name : null);
  drawBar();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets the maker's playtest drive the real game state.
window.__gull = { get state() { return state; }, get mode() { return mode; }, beginGame, handleClick, interact, walker: () => walker };
