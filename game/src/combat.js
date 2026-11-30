import { ARENA_LEFT, ARENA_RIGHT, FLOOR_Y, GRAVITY, METER_GAIN_BLOCK, METER_GAIN_HIT, METER_GAIN_TAKEN, METER_MAX } from './config.js';
import { FIGHTERS, moveFor } from './fighters.js';
import { spawnDust, spawnHit, floatDamage } from './particles.js';
import { soundBlock, soundFireball, soundHeavy, soundJump, soundKO, soundPunch } from './audio.js';

export function createFighter(definition, x, facing) {
  return { definition, id: definition.id, name: definition.name, x, y: FLOOR_Y, vx: 0, vy: 0, facing, health: 100, meter: 0, action: 'idle', actionFrame: 0, move: null, hitTargets: new Set(), stun: 0, knockdown: 0, invulnerable: 0, dashCooldown: 0, airUsed: false, flash: 0, chipHealth: 100, wins: 0, pose: 'ready' };
}

export function createWorld(random) {
  return { random, fighters: [createFighter(FIGHTERS.ember, 410, 1), createFighter(FIGHTERS.tide, 870, -1)], particles: [], projectiles: [], time: 60, round: 1, mode: 'local', screen: 'title', banner: '', bannerTimer: 0, hitStop: 0, shake: 0, flash: 0, slowMo: 0, roundWinner: null, matchWinner: null, roundStart: 0, cpu: null, frame: 0 };
}

function directionAction(actions) {
  if (actions.left?.held) return -1;
  if (actions.right?.held) return 1;
  return 0;
}

function startMove(world, fighter, name, target) {
  const superMove = name === 'special' && fighter.meter >= 100;
  const actual = superMove ? 'super' : name;
  if (actual === 'special' && fighter.meter < 25) return false;
  if (actual === 'super' && fighter.meter < 100) return false;
  const move = moveFor(fighter.definition, actual);
  if (!move) return false;
  fighter.meter = Math.max(0, fighter.meter - (actual === 'super' ? 100 : actual === 'special' ? 25 : 0));
  fighter.move = move; fighter.action = actual; fighter.actionFrame = 0; fighter.hitTargets.clear(); fighter.superHitIndex = -1; fighter.pose = actual;
  if (actual === 'heavy' || actual === 'super') world.flash = Math.max(world.flash, 0.12);
  if (actual === 'special' || (actual === 'super' && fighter.id === 'tide')) {
    soundFireball();
    const total = actual === 'super' ? 25 : move.damage;
    world.projectiles.push({ owner: fighter, x: fighter.x + fighter.facing * (fighter.definition.width * 0.58), y: fighter.y - fighter.definition.height * 0.55, vx: fighter.facing * (actual === 'super' ? 15 : fighter.id === 'ember' ? 10 : 12), life: 70, damage: total, kind: actual === 'super' ? 'superWave' : fighter.id === 'ember' ? 'fire' : 'wave', radius: actual === 'super' ? 54 : 30, hit: false, color: fighter.id === 'ember' ? '#ff7a38' : '#62efe4' });
  } else if (actual === 'super') {
    world.flash = 0.34; world.slowMo = 0.48; world.shake = 16;
  }
  if (actual === 'heavy') soundHeavy();
  if (actual === 'jab' || actual === 'airJab') soundPunch();
  if (actual === 'sweep') soundPunch();
  void target;
  return true;
}

function canBlock(defender, move) { return defender.action === 'block' && defender.stun <= 0 && move.height !== 'low' && defender.knockdown <= 0; }

function resolveHit(world, attacker, defender, move, x, y, amount = move.damage, perHit = false) {
  if (attacker.hitTargets.has(defender) || defender.invulnerable > 0 || defender.knockdown > 0) return false;
  const blocked = canBlock(defender, move);
  const damage = blocked ? 1 : amount;
  defender.health = Math.max(0, defender.health - damage); defender.chipHealth = Math.max(defender.health, defender.chipHealth);
  attacker.meter = Math.min(METER_MAX, attacker.meter + METER_GAIN_HIT);
  defender.meter = Math.min(METER_MAX, defender.meter + (blocked ? METER_GAIN_BLOCK : METER_GAIN_TAKEN));
  attacker.hitTargets.add(defender);
  const impactX = (x + defender.x) / 2, impactY = y;
  spawnHit(world, impactX, impactY, blocked ? '#9af5e7' : attacker.id === 'ember' ? '#ffb348' : '#87f4ec', blocked ? 0.65 : move.damage >= 12 ? 1.4 : 1);
  floatDamage(world, defender.x, defender.y - defender.definition.height * 0.78, damage, blocked);
  world.shake = Math.max(world.shake, blocked ? 3 : move.damage >= 12 ? 11 : 6);
  world.hitStop = Math.max(world.hitStop, blocked ? 35 : move.hitStop ?? (move.damage >= 12 ? 75 : 42));
  defender.flash = 9;
  if (blocked) { soundBlock(); defender.vx = attacker.facing * 1.2; }
  else {
    soundPunch(); defender.vx = attacker.facing * move.knockback * 0.48; defender.stun = move.damage >= 12 ? 24 : 14; defender.action = 'hit'; defender.actionFrame = 0; defender.pose = 'hit';
    if (move.knockdown) { defender.knockdown = move.knockdown; defender.vy = -3.5; defender.action = 'down'; }
    if (move.damage >= 12) world.slowMo = Math.max(world.slowMo, 0.12);
  }
  if (defender.health <= 0 && !world.roundWinner) {
    world.roundWinner = attacker; attacker.action = 'victory'; attacker.actionFrame = 0; attacker.pose = 'victory';
    defender.action = 'down'; defender.knockdown = 120; defender.vx = 0;
    world.banner = 'K.O.!'; world.bannerTimer = 150; world.koPending = 18; world.slowMo = 0.44; world.shake = 20; soundKO();
  }
  if (perHit) attacker.hitTargets.delete(defender);
  return true;
}

function updateFighter(world, fighter, target, actions, dt) {
  fighter.facing = target.x >= fighter.x ? 1 : -1;
  fighter.invulnerable = Math.max(0, fighter.invulnerable - dt); fighter.dashCooldown = Math.max(0, fighter.dashCooldown - dt); fighter.flash = Math.max(0, fighter.flash - dt);
  if (fighter.stun > 0) fighter.stun = Math.max(0, fighter.stun - dt);
  if (fighter.knockdown > 0) fighter.knockdown = Math.max(0, fighter.knockdown - dt);
  const grounded = fighter.y >= FLOOR_Y - 0.01;
  if (grounded) { fighter.y = FLOOR_Y; if (fighter.vy > 0) fighter.vy = 0; fighter.airUsed = false; }
  if (!grounded) { fighter.vy += GRAVITY * dt; fighter.y += fighter.vy * dt; if (fighter.y >= FLOOR_Y) { fighter.y = FLOOR_Y; fighter.vy = 0; fighter.airUsed = false; spawnDust(world, fighter.x, FLOOR_Y - 4, fighter.id === 'ember' ? '#f5a05b' : '#77d7cd'); } }
  if (fighter.stun > 0 || fighter.knockdown > 0) { fighter.x += fighter.vx * dt; fighter.vx *= Math.pow(0.82, dt); return; }

  if (fighter.action === 'jab' || fighter.action === 'heavy' || fighter.action === 'sweep' || fighter.action === 'airJab' || fighter.action === 'special' || fighter.action === 'super') {
    fighter.actionFrame += dt;
    const move = fighter.move;
    if (fighter.action === 'super' && fighter.id === 'ember') { fighter.x += fighter.facing * 13 * dt; fighter.invulnerable = Math.max(fighter.invulnerable, 2); }
    const activeStart = move.startup, activeEnd = activeStart + move.active;
    if (fighter.actionFrame >= activeStart && fighter.actionFrame <= activeEnd) {
      const gap = Math.abs(target.x - fighter.x), airborne = fighter.y < FLOOR_Y - 30;
      if (gap <= move.range + (fighter.definition.reach || 0) && (move.height === 'low' ? !airborne : true)) {
        if (fighter.action === 'super' && fighter.id === 'ember') {
          const hitIndex = Math.floor((fighter.actionFrame - activeStart) / 10);
          if (hitIndex < 3 && hitIndex > fighter.superHitIndex) {
            const damage = [9, 8, 8][hitIndex];
            if (resolveHit(world, fighter, target, move, fighter.x, fighter.y - 75, damage, true)) fighter.superHitIndex = hitIndex;
          }
        } else resolveHit(world, fighter, target, move, fighter.x, fighter.y - fighter.definition.height * (airborne ? 0.4 : 0.57));
      }
    }
    if (fighter.actionFrame >= activeEnd + move.recovery) { fighter.action = 'idle'; fighter.move = null; fighter.actionFrame = 0; fighter.pose = 'ready'; fighter.hitTargets.clear(); }
  } else if (fighter.action === 'dash') {
    fighter.actionFrame += dt; fighter.x += fighter.vx * dt; fighter.vx *= Math.pow(0.73, dt);
    if (fighter.actionFrame > 9) { fighter.action = 'idle'; fighter.actionFrame = 0; fighter.vx = 0; }
  } else if (fighter.action === 'hit') {
    fighter.actionFrame += dt; if (fighter.actionFrame > 14 && fighter.stun <= 0) { fighter.action = 'idle'; fighter.actionFrame = 0; fighter.pose = 'ready'; }
  } else if (actions.block?.held && grounded) {
    if (actions.heavy?.pressed) startMove(world, fighter, 'sweep', target);
    else { fighter.action = 'block'; fighter.pose = 'block'; fighter.vx *= 0.72; }
  }
  else {
    if (fighter.action === 'block') { fighter.action = 'idle'; fighter.pose = 'ready'; }
    const direction = directionAction(actions);
    if (actions.jump?.pressed && (grounded || (!fighter.airUsed && fighter.id === 'ember'))) { fighter.vy = fighter.definition.jump; fighter.airUsed = !grounded; fighter.action = 'idle'; soundJump(); }
    if (direction) {
      if ((actions.left?.pressed || actions.right?.pressed) && fighter.dashCooldown <= 0) { fighter.action = 'dash'; fighter.actionFrame = 0; fighter.vx = direction * 11; fighter.invulnerable = 6; fighter.dashCooldown = 24; spawnDust(world, fighter.x, FLOOR_Y - 5); }
      else { fighter.x += direction * fighter.definition.speed * dt; fighter.action = 'walk'; }
    } else fighter.action = grounded ? 'idle' : 'jump';
    const attack = actions.special?.pressed ? 'special' : actions.heavy?.pressed ? 'heavy' : actions.jab?.pressed ? (grounded ? 'jab' : 'airJab') : null;
    if (attack && fighter.action !== 'dash') startMove(world, fighter, attack, target);
  }
  fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x));
}

function updateProjectiles(world, dt) {
  for (const shot of world.projectiles) {
    shot.x += shot.vx * dt; shot.life -= dt;
    const target = shot.owner === world.fighters[0] ? world.fighters[1] : world.fighters[0];
    const gap = Math.abs(target.x - shot.x), vertical = Math.abs((target.y - target.definition.height * 0.55) - shot.y);
    if (!shot.hit && gap < shot.radius + target.definition.width * 0.48 && vertical < shot.radius + 44) {
      const move = { name: shot.kind, height: 'mid', damage: shot.damage, knockback: shot.kind === 'superWave' ? 12 : 8, hitStop: shot.kind === 'superWave' ? 80 : 60 };
      resolveHit(world, shot.owner, target, move, shot.x, shot.y, shot.damage); shot.hit = true; shot.life = 0;
    }
  }
  world.projectiles = world.projectiles.filter(shot => shot.life > 0 && shot.x > -80 && shot.x < 1360);
}

export function stepCombat(world, inputs, dt = 1) {
  if (world.screen !== 'fight') return;
  if (world.koPending > 0) { world.koPending -= dt; if (world.koPending <= 0) world.screen = 'roundEnd'; return; }
  world.frame += dt; world.time = Math.max(0, world.time - dt / 60);
  if (world.time <= 0 && !world.roundWinner) {
    world.roundWinner = world.fighters[0].health >= world.fighters[1].health ? world.fighters[0] : world.fighters[1];
    world.banner = 'TIME!'; world.bannerTimer = 150; world.screen = 'roundEnd'; world.slowMo = 0.2;
  }
  if (world.hitStop > 0) { world.hitStop = Math.max(0, world.hitStop - dt * 1000 / 60); return; }
  const [one, two] = world.fighters; updateFighter(world, one, two, inputs.p1, dt); updateFighter(world, two, one, inputs.p2, dt); updateProjectiles(world, dt);
  for (const f of world.fighters) f.chipHealth += (f.health - f.chipHealth) * Math.min(1, 0.045 * dt);
  world.shake = Math.max(0, world.shake - 0.7 * dt); world.flash = Math.max(0, world.flash - 0.012 * dt); world.slowMo = Math.max(0, world.slowMo - 0.01 * dt);
}
