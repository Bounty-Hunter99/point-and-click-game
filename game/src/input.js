// Input: mouse tracking, hover labels, and a cursor that says what answers back.
import { hotspotAt } from './world.js';

export const VERB_ICONS = { look: '\u{1F441}', use: '\u270B', talk: '\u{1F4AC}', go: '\u279C' };

export function createInput(canvas, view) {
  const input = { x: 0, y: 0, hover: null, down: false };
  const toScene = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (view.width / r.width),
      y: (ev.clientY - r.top) * (view.height / r.height),
    };
  };
  canvas.addEventListener('mousemove', (ev) => {
    const p = toScene(ev); input.x = p.x; input.y = p.y;
  });
  canvas.addEventListener('mousedown', (ev) => { input.down = true; input.click = toScene(ev); });
  canvas.addEventListener('mouseup', () => { input.down = false; });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  return input;
}

export function updateHover(input, roomId, sceneHeight) {
  input.hover = input.y < sceneHeight ? hotspotAt(roomId, input.x, input.y) : null;
  return input.hover;
}

export function cursorFor(input, selectedItem) {
  if (selectedItem) return 'copy';
  if (!input.hover) return 'default';
  return input.hover.verb === 'go' ? 'e-resize' : 'pointer';
}

export function drawHoverLabel(ctx, input, selectedItemName) {
  if (!input.hover) return;
  const h = input.hover;
  const verbWord = { look: 'Look at', use: 'Use', talk: 'Talk to', go: 'Go to' }[h.verb];
  const text = selectedItemName ? `Use ${selectedItemName} on ${h.label}` : `${verbWord}: ${h.label}`;
  ctx.save();
  ctx.font = 'bold 16px Georgia';
  const w = ctx.measureText(text).width + 26;
  const x = Math.max(8, Math.min(1280 - w - 8, input.x - w / 2));
  const y = Math.max(8, input.y - 52);
  ctx.fillStyle = 'rgba(10,16,30,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#f3e9d2'; ctx.fillText(text, x + 13, y + 21);
  // hotspot outline so usable things read as usable
  ctx.strokeStyle = 'rgba(255,217,122,0.75)'; ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 8); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
