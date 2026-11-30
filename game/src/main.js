import { WIDTH, HEIGHT, ROUND_SECONDS } from './config.js';
import { createInput } from './input.js';
import { createCpuBrain, chooseCpuAction } from './ai.js';
import { createWorld, createFighter, stepCombat } from './combat.js';
import { FIGHTERS } from './fighters.js';
import { mulberry32, seededFromLocation } from './random.js';
import { updateParticles } from './particles.js';
import { startAudio, soundBell, soundClick } from './audio.js';
import { drawGame, rematchButtonAt, titleButtonAt } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d', { alpha: false });
const input = createInput(canvas);
const rng = mulberry32(seededFromLocation());
const world = createWorld(rng);
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let accumulator = 0, previous = 0, lastInput = { p1: {}, p2: {} };
let keysPressed = new Set();
let pausedFrom = 'fight';

function resizeCanvas() {
  const scale = Math.min(innerWidth / WIDTH, innerHeight / HEIGHT);
  canvas.style.width = `${WIDTH * scale}px`; canvas.style.height = `${HEIGHT * scale}px`;
}
window.addEventListener('resize', resizeCanvas); resizeCanvas();
window.addEventListener('pointerdown', startAudio, { once: true });
window.addEventListener('keydown', startAudio, { once: true });
window.addEventListener('keydown', event => { if (!event.repeat) keysPressed.add(event.code); });

function resetRound(keepWins = true) {
  const wins = keepWins ? world.fighters.map(f => f.wins) : [0, 0];
  world.fighters = [createFighter(FIGHTERS.ember, 405, 1), createFighter(FIGHTERS.tide, 875, -1)];
  world.fighters[0].wins = wins[0]; world.fighters[1].wins = wins[1];
  world.time = ROUND_SECONDS; world.roundWinner = null; world.banner = ''; world.bannerTimer = 0; world.roundCounted = false; world.projectiles.length = 0; world.particles.length = 0;
  world.screen = 'fight'; world.fightIntro = 105; world.hitStop = 0; world.shake = 0; world.flash = 0; world.slowMo = 0; world.koPending = 0;
  if (world.mode === 'cpu') world.cpu = createCpuBrain();
  soundBell();
}

function startMatch(mode = 'local') {
  world.mode = mode; world.round = 1; world.matchWinner = null; resetRound(false);
}

function inputsForTick() {
  const p1 = input.actions('p1'); let p2 = input.actions('p2');
  if (world.mode === 'cpu' && world.screen === 'fight') p2 = chooseCpuAction(world.cpu, world.fighters[1], world.fighters[0], world.random);
  return { p1, p2 };
}

function finishRound() {
  if (world.screen !== 'roundEnd') return;
  world.bannerTimer = Math.max(0, world.bannerTimer - 1);
  if (world.bannerTimer > 0) return;
  if (!world.roundCounted) { if (world.roundWinner) world.roundWinner.wins++; world.roundCounted = true; }
  const matchWinner = world.fighters.find(f => f.wins >= 2);
  if (matchWinner) { world.matchWinner = matchWinner; world.screen = 'matchEnd'; return; }
  world.round++; resetRound(true);
}

function handleMenuClicks() {
  for (const click of input.takeClicks()) {
    if (world.screen === 'title') {
      const action = titleButtonAt(click.x, click.y);
      if (action === 'local') { soundClick(); startMatch('local'); }
      if (action === 'cpu') { soundClick(); startMatch('cpu'); }
      if (action === 'help') { soundClick(); world.screen = 'help'; }
    } else if (world.screen === 'matchEnd' && rematchButtonAt(click.x, click.y)) { soundClick(); startMatch(world.mode); }
    else if (world.screen === 'help') { world.screen = 'title'; }
  }
}

function tick() {
  const pPressed = keysPressed.has('KeyP') || keysPressed.has('Escape');
  const confirm = keysPressed.has('Enter') || keysPressed.has('Space');
  const help = keysPressed.has('KeyH');
  handleMenuClicks();
  if (world.screen === 'title') {
    if (keysPressed.has('Enter')) startMatch('local');
    else if (keysPressed.has('Space')) startMatch('cpu');
    else if (keysPressed.has('KeyH')) world.screen = 'help';
    world.frame++; updateParticles(world);
  } else if (world.screen === 'help') { if (confirm || pPressed) world.screen = 'title'; }
  else if (world.screen === 'fight') {
    if (pPressed) { pausedFrom = 'fight'; world.screen = 'paused'; }
    else {
      lastInput = inputsForTick(); stepCombat(world, lastInput, world.slowMo > 0 ? 0.45 : 1); updateParticles(world);
      if (world.fightIntro > 0) world.fightIntro--;
      if (world.screen === 'roundEnd' && !world.roundCounted) { if (world.roundWinner) world.roundWinner.wins++; world.roundCounted = true; }
    }
  } else if (world.screen === 'paused') {
    if (pPressed || confirm) { if (world.helpOpen) world.helpOpen = false; else world.screen = pausedFrom; }
    if (help) world.helpOpen = !world.helpOpen;
  } else if (world.screen === 'roundEnd') finishRound();
  else if (world.screen === 'matchEnd' && (confirm || pPressed)) startMatch(world.mode);
  keysPressed.clear(); input.endFrame();
}

function paint() { drawGame(ctx, world); }

if (shotName) {
  stageShot(shotName, world); paint(); paint(); window.__shotReady = true;
} else {
  function loop(now) {
    if (!previous) previous = now; accumulator += Math.min(100, now - previous); previous = now;
    while (accumulator >= 1000 / 60) { tick(); accumulator -= 1000 / 60; }
    paint(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
