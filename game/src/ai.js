export function createCpuBrain() { return { think: 0, guard: 0, retreat: 0, jump: 0, choice: null }; }

export function chooseCpuAction(cpu, tide, ember, random) {
  const out = Object.fromEntries(['left', 'right', 'jump', 'block', 'jab', 'heavy', 'special'].map(key => [key, { held: false, pressed: false }]));
  const gap = Math.abs(ember.x - tide.x), towardLeft = ember.x < tide.x;
  cpu.think--; cpu.guard--; cpu.retreat--; cpu.jump--;
  if (cpu.think <= 0) { cpu.think = 8 + random() * 13; cpu.choice = random(); if (random() < 0.14) cpu.guard = 12 + random() * 20; if (random() < 0.08) cpu.jump = 1; }
  if (cpu.retreat > 0) out[towardLeft ? 'right' : 'left'].held = true;
  else if (gap > 175) out[towardLeft ? 'left' : 'right'].held = true;
  else if (gap > 126 && cpu.choice > 0.55) out[towardLeft ? 'left' : 'right'].held = true;
  if (cpu.jump === 1) out.jump.pressed = true;
  if (cpu.guard > 0 && gap < 180 && tide.action === 'idle') out.block.held = true;
  if (tide.meter >= 25 && gap < 540 && random() < 0.09) out.special.pressed = true;
  else if (gap < 128 && tide.action === 'idle' && cpu.guard <= 0) {
    if (random() < 0.36) out.jab.pressed = true; else if (random() < 0.11) out.heavy.pressed = true;
  }
  if (tide.stun > 0) cpu.retreat = Math.max(cpu.retreat, 22);
  return out;
}
