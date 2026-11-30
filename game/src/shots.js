import { createFighter } from './combat.js';
import { FIGHTERS } from './fighters.js';
import { spawnHit } from './particles.js';

export function stageShot(name, world) {
  const ember = createFighter(FIGHTERS.ember, 505, 1);
  const tide = createFighter(FIGHTERS.tide, 775, -1);

  world.fighters = [ember, tide];
  world.time = 42;
  world.round = 2;
  world.frame = 138;
  world.particles.length = 0;
  world.projectiles.length = 0;
  world.roundWinner = null;
  world.matchWinner = null;
  world.shake = 0;
  world.flash = 0;

  if (name === 'title') {
    world.screen = 'title';
    world.time = 60;
    return world;
  }

  if (name === 'special') {
    world.screen = 'fight';
    ember.meter = 100;
    tide.meter = 100;
    tide.action = 'dash';
    tide.actionFrame = 4;
    tide.vx = -8;
    tide.x = 840;
    ember.action = 'special';
    ember.actionFrame = 14;
    world.projectiles.push({
      owner: ember,
      x: 660,
      y: 510,
      vx: 10,
      life: 40,
      damage: 10,
      kind: 'fire',
      radius: 30,
      hit: false,
      color: '#ff7a38',
    });
    for (let i = 0; i <= 3; i += 1) {
      spawnHit(world, 680 + i * 12, 516 - i * 9, '#ff9b4b', 0.5);
    }
    return world;
  }

  if (name === 'ko') {
    world.screen = 'roundEnd';
    world.banner = 'K.O.!';
    world.bannerTimer = 120;
    world.roundWinner = ember;
    ember.wins = 1;
    tide.wins = 0;
    ember.x = 555;
    ember.action = 'victory';
    tide.x = 806;
    tide.health = 0;
    tide.action = 'down';
    tide.knockdown = 80;
    spawnHit(world, 684, 470, '#ffd16f', 1.8);
    world.fightIntro = 0;
    return world;
  }

  world.screen = 'fight';
  ember.health = 72;
  tide.health = 81;
  ember.chipHealth = 88;
  tide.chipHealth = 91;
  ember.action = 'heavy';
  ember.move = { startup: 0, active: 8, recovery: 20, range: 130, damage: 12 };
  ember.actionFrame = 4;
  tide.action = 'jab';
  tide.move = { startup: 0, active: 8, recovery: 15, range: 132, damage: 6 };
  tide.actionFrame = 4;
  world.shake = 5;
  spawnHit(world, 638, 470, '#fff3b9', 1.3);
  return world;
}
