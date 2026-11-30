export function addParticle(world, particle) { world.particles.push({ life: 32, maxLife: 32, ...particle }); }

export function spawnHit(world, x, y, color = '#fff0aa', strength = 1) {
  const count = Math.round(12 + strength * 8);
  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * i / count + world.random() * 0.22;
    const speed = (2.2 + world.random() * 5.2) * strength;
    addParticle(world, { type: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color: i % 3 ? color : '#fff9e7', size: 2 + world.random() * 4, life: 20 + world.random() * 13, maxLife: 33 });
  }
  for (let i = 0; i < 4; i++) addParticle(world, { type: 'ring', x, y, vx: (world.random() - 0.5) * 3, vy: (world.random() - 0.5) * 3, color, size: 8 + i * 4, life: 15, maxLife: 15 });
}

export function spawnDust(world, x, y, color = '#e7a879') {
  for (let i = 0; i < 8; i++) addParticle(world, { type: 'dust', x, y, vx: (world.random() - 0.5) * 4, vy: -world.random() * 2.5, color, size: 5 + world.random() * 9, life: 22, maxLife: 22 });
}

export function floatDamage(world, x, y, amount, blocked = false) {
  addParticle(world, { type: 'number', x, y, vx: 0.1, vy: -1.35, text: blocked ? '1' : String(amount), color: blocked ? '#b8f5ec' : '#fff1cf', size: 22, life: 52, maxLife: 52 });
}

export function spawnEmbers(world) {
  if (world.random() < 0.38) addParticle(world, { type: 'ember', x: 60 + world.random() * 1160, y: 250 + world.random() * 380, vx: (world.random() - 0.5) * 0.8, vy: -0.6 - world.random() * 1.2, color: world.random() < 0.65 ? '#ff9b58' : '#ffe1a0', size: 1.5 + world.random() * 2.5, life: 75 + world.random() * 90, maxLife: 165 });
}

export function updateParticles(world, dt = 1) {
  spawnEmbers(world);
  for (const p of world.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= p.type === 'spark' ? 0.94 : 0.985; p.vy += p.type === 'spark' ? 0.16 * dt : -0.005 * dt; }
  world.particles = world.particles.filter(p => p.life > 0);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    if (p.type === 'number') {
      ctx.font = `900 ${p.size}px system-ui`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3b2033'; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
    } else if (p.type === 'ring') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 3 * alpha; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.8 - alpha), 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = p.type === 'ember' ? 12 : 7; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    }
  }
  ctx.globalAlpha = 1;
}
