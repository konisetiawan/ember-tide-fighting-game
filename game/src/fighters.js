import { DAMAGE, WALK_SPEED, JUMP_SPEED } from './config.js';

export const MOVES = Object.freeze({
  jab: { name: 'Quick Jab', startup: 4, active: 3, recovery: 11, range: 78, damage: DAMAGE.jab, knockback: 5, height: 'mid' },
  heavy: { name: 'Rooftop Breaker', startup: 12, active: 5, recovery: 25, range: 112, damage: DAMAGE.heavy, knockback: 11, height: 'mid', hitStop: 85 },
  sweep: { name: 'Low Sweep', startup: 8, active: 4, recovery: 21, range: 92, damage: DAMAGE.sweep, knockback: 8, height: 'low', knockdown: 44 },
  airJab: { name: 'Falling Palm', startup: 3, active: 4, recovery: 14, range: 75, damage: DAMAGE.airJab, knockback: 6, height: 'mid' },
  special: { name: 'Elemental Art', startup: 10, active: 1, recovery: 24, range: 0, damage: DAMAGE.special, knockback: 8, height: 'mid', projectile: true },
  super: { name: 'Final Art', startup: 7, active: 36, recovery: 28, range: 150, damage: DAMAGE.super, knockback: 13, height: 'mid', multi: 3, hitStop: 80 }
});

export const FIGHTERS = Object.freeze({
  ember: { id: 'ember', name: 'EMBER', title: 'Crimson Comet', width: 68, height: 142, speed: WALK_SPEED + 0.5, jump: JUMP_SPEED, reach: 0, body: '#d94337', bright: '#ff9a46', dark: '#852b42', trim: '#ffd778', skin: '#f3b28a', hair: '#271c2d', type: 'brawler', scarf: true },
  tide: { id: 'tide', name: 'TIDE', title: 'Azure Current', width: 59, height: 162, speed: WALK_SPEED - 0.35, jump: JUMP_SPEED + 0.4, reach: 26, body: '#168b9a', bright: '#67ddd1', dark: '#173b67', trim: '#d5fff1', skin: '#d9a98d', hair: '#17243e', type: 'spear', spear: true }
});

export function moveFor(fighter, moveName) {
  const base = MOVES[moveName];
  if (!base) return null;
  if (moveName === 'jab' && fighter.id === 'tide') return { ...base, name: 'Spear Check', range: 122, damage: 6, startup: 7, recovery: 17, knockback: 7 };
  if (moveName === 'special' && fighter.id === 'tide') return { ...base, name: 'Crescent Wave', range: 610, startup: 13, recovery: 27 };
  if (moveName === 'special' && fighter.id === 'ember') return { ...base, name: 'Cinder Bolt', range: 560, startup: 9, recovery: 23 };
  return base;
}
