// Wren, the apprentice: a lantern-carrying silhouette who walks to what you click.
// v2 draws her larger, with hair, coat trim and boots, so she reads at small sizes.
export function createWalker(startX, floorY) {
  return { x: startX, y: floorY, targetX: startX, facing: 1, moving: false, pending: null };
}

export function walkTo(walker, x, pendingAction) {
  walker.targetX = Math.max(40, Math.min(1240, x));
  walker.pending = pendingAction || null;
  walker.moving = Math.abs(walker.targetX - walker.x) > 4;
  if (!walker.moving && walker.pending) {
    const act = walker.pending; walker.pending = null; return act;
  }
  return null;
}

// Returns the pending action once Wren arrives, else null.
export function stepWalker(walker, dt) {
  if (!walker.moving) return null;
  const speed = 340;
  const dx = walker.targetX - walker.x;
  const step = Math.sign(dx) * speed * dt;
  walker.facing = dx >= 0 ? 1 : -1;
  if (Math.abs(step) >= Math.abs(dx)) {
    walker.x = walker.targetX; walker.moving = false;
    const act = walker.pending; walker.pending = null;
    return act;
  }
  walker.x += step;
  return null;
}

export function drawWren(ctx, walker, t) {
  const { x, y, facing, moving } = walker;
  const stride = moving ? Math.sin(t * 11) * 9 : 0;
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 3 : Math.sin(t * 1.7) * 1;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing * 1.3, 1.3);
  // soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 4 + bob, 32, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  // lantern light pool on the ground
  const pool = ctx.createRadialGradient(14, 2, 0, 14, 2, 78);
  pool.addColorStop(0, 'rgba(255,217,122,0.28)'); pool.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(14, 3, 78, 15, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots mid-stride
  ctx.strokeStyle = '#0d1526'; ctx.lineWidth = 8.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -27); ctx.lineTo(-6 + stride, -3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -27); ctx.lineTo(8 - stride, -3); ctx.stroke();
  ctx.fillStyle = '#241608';
  ctx.fillRect(-12 + stride, -5, 13, 5); ctx.fillRect(2 - stride, -5, 13, 5);
  // coat silhouette with trim
  ctx.fillStyle = '#101c33';
  ctx.beginPath();
  ctx.moveTo(-18, 0); ctx.lineTo(-14, -88); ctx.quadraticCurveTo(-15, -114, 0, -116);
  ctx.quadraticCurveTo(16, -114, 15, -88); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,170,210,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -108); ctx.lineTo(-13, -6); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(6, -78 + i * 16, 2.2, 0, Math.PI * 2); ctx.fill(); }
  // head, hair, hood
  ctx.fillStyle = '#101c33';
  ctx.beginPath(); ctx.arc(2, -124, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.arc(8, -122, 7.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(4, -129, 9, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -128); ctx.quadraticCurveTo(-14, -110, -10, -98); ctx.lineTo(-4, -100); ctx.quadraticCurveTo(-7, -112, -2, -124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#101c33'; ctx.beginPath(); ctx.arc(11, -123, 1.5, 0, Math.PI * 2); ctx.fill();
  // scarf (the one bright note), fluttering
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-10, -112, 26, 7.4);
  const flutter = moving ? Math.sin(t * 9) * 3 : Math.sin(t * 2.4) * 1.6;
  ctx.beginPath(); ctx.moveTo(-10, -106); ctx.lineTo(-24 - (moving ? 5 : 0), -84 + flutter); ctx.lineTo(-9, -88); ctx.closePath(); ctx.fill();
  // arm holding lantern forward
  ctx.strokeStyle = '#101c33'; ctx.lineWidth = 7.4;
  ctx.beginPath(); ctx.moveTo(8, -94); ctx.lineTo(29, -66); ctx.stroke();
  const lx = 34, ly = -53 + Math.sin(t * 2.4) * 2.2;
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 96);
  g.addColorStop(0, 'rgba(255,217,122,0.6)'); g.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = g; ctx.fillRect(lx - 96, ly - 96, 192, 192);
  ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(29, -66); ctx.lineTo(lx, ly - 14); ctx.stroke();
  ctx.fillStyle = '#1a1208'; ctx.fillRect(lx - 8, ly - 13, 16, 22);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(lx - 4.6, ly - 9, 9.2, 13);
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(lx, ly - 2, 2.8, 4.6 + Math.sin(t * 9) * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
