// Wren, the apprentice: a lantern-carrying silhouette who walks to what you click.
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
  const speed = 330;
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
  const stride = moving ? Math.sin(t * 11) * 7 : 0;
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 2.4 : Math.sin(t * 1.7) * 0.8;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing, 1);
  // soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4 + bob, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  // coat silhouette (reads by shape: hood, long coat, scarf)
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.lineTo(-13, -86); ctx.quadraticCurveTo(-14, -112, 0, -114);
  ctx.quadraticCurveTo(15, -112, 14, -86); ctx.lineTo(19, 0); ctx.closePath(); ctx.fill();
  // head + hood
  ctx.beginPath(); ctx.arc(2, -122, 14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -126, 15, Math.PI * 0.55, Math.PI * 1.75); ctx.fill();
  // face hint
  ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.arc(8, -120, 6.5, 0, Math.PI * 2); ctx.fill();
  // scarf (the one bright note)
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-9, -110, 24, 7);
  ctx.beginPath(); ctx.moveTo(-9, -104); ctx.lineTo(-22 - (moving ? 4 : 0), -84); ctx.lineTo(-8, -86); ctx.closePath(); ctx.fill();
  // legs mid-stride
  ctx.strokeStyle = '#0d1526'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-6 + stride, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(8 - stride, 0); ctx.stroke();
  // arm holding lantern forward
  ctx.strokeStyle = '#0d1526'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8, -92); ctx.lineTo(28, -64); ctx.stroke();
  const lx = 32, ly = -52 + Math.sin(t * 2.4) * 2;
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 90);
  g.addColorStop(0, 'rgba(255,217,122,0.55)'); g.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = g; ctx.fillRect(lx - 90, ly - 90, 180, 180);
  ctx.fillStyle = '#1a1208'; ctx.fillRect(lx - 7, ly - 12, 14, 20);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(lx - 4, ly - 8, 8, 12);
  ctx.restore();
}
