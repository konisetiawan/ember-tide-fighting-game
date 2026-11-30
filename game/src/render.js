import { COLORS, FLOOR_Y, HEIGHT, WIDTH } from './config.js';
import { drawParticles } from './particles.js';

function rounded(ctx, x, y, w, h, r, fill, stroke = null, line = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}

function drawPagoda(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillStyle = color;
  ctx.fillRect(-8, -75, 16, 75); ctx.fillRect(-72, -82, 144, 11);
  ctx.beginPath(); ctx.moveTo(-91, -82); ctx.lineTo(-64, -101); ctx.lineTo(64, -101); ctx.lineTo(91, -82); ctx.closePath(); ctx.fill();
  ctx.fillRect(-58, -126, 116, 9); ctx.beginPath(); ctx.moveTo(-72, -126); ctx.lineTo(-49, -143); ctx.lineTo(49, -143); ctx.lineTo(72, -126); ctx.closePath(); ctx.fill();
  ctx.fillRect(-44, -164, 88, 8); ctx.beginPath(); ctx.moveTo(-55, -164); ctx.lineTo(-36, -179); ctx.lineTo(36, -179); ctx.lineTo(55, -164); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -192, 8, 29); ctx.restore();
}

function drawTorii(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillStyle = color;
  ctx.fillRect(-48, -124, 13, 124); ctx.fillRect(35, -124, 13, 124); ctx.fillRect(-63, -127, 126, 12); ctx.fillRect(-52, -142, 104, 12); ctx.restore();
}

function drawLantern(ctx, x, y, swing = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(swing) * 0.035);
  ctx.strokeStyle = '#523248'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -23); ctx.stroke();
  ctx.shadowColor = '#ffb958'; ctx.shadowBlur = 28; rounded(ctx, -19, -25, 38, 47, 12, '#f4a153', '#5d3546', 2); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffe0a1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -17); ctx.lineTo(-10, 14); ctx.moveTo(0, -20); ctx.lineTo(0, 19); ctx.moveTo(10, -17); ctx.lineTo(10, 14); ctx.stroke();
  ctx.fillStyle = '#734052'; ctx.fillRect(-13, -29, 26, 5); ctx.fillRect(-10, 23, 20, 5); ctx.restore();
}

function drawStage(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT); sky.addColorStop(0, '#3b2a52'); sky.addColorStop(0.42, '#a24c69'); sky.addColorStop(0.73, '#e47a58'); sky.addColorStop(1, '#bc625b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(650, 245, 15, 650, 245, 300); glow.addColorStop(0, 'rgba(255,211,136,.45)'); glow.addColorStop(1, 'rgba(255,180,130,0)'); ctx.fillStyle = glow; ctx.fillRect(300, 0, 700, 540);
  ctx.fillStyle = '#ffc987'; ctx.shadowColor = '#ffbd73'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(660, 252, 76, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,230,185,.18)'; ctx.fillRect(0, 370, WIDTH, 5);
  ctx.fillStyle = '#392c4d';
  for (let i = 0; i < 13; i++) { const x = i * 112 - 20, h = 55 + ((i * 31) % 77); ctx.fillRect(x, 433 - h, 80 + (i % 3) * 18, h); for (let yy = 440 - h; yy < 430; yy += 18) { ctx.fillStyle = 'rgba(238,170,140,.13)'; ctx.fillRect(x + 9, yy, 5, 7); ctx.fillRect(x + 28, yy, 5, 7); ctx.fillStyle = '#392c4d'; } }
  ctx.fillStyle = '#332941'; drawPagoda(ctx, 285, 437, 1.18, '#382b49'); drawPagoda(ctx, 1005, 434, 0.94, '#41304d'); drawTorii(ctx, 505, 448, 0.78, '#493044'); drawTorii(ctx, 810, 445, 0.68, '#493044');
  drawLantern(ctx, 102, 254, world.frame * 0.02); drawLantern(ctx, 1178, 270, world.frame * 0.02 + 1.8);
  const floor = ctx.createLinearGradient(0, FLOOR_Y - 10, 0, HEIGHT); floor.addColorStop(0, '#653c4b'); floor.addColorStop(0.25, '#59374a'); floor.addColorStop(1, '#302a40');
  ctx.fillStyle = floor; ctx.fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
  ctx.fillStyle = 'rgba(255,201,140,.28)'; ctx.fillRect(0, FLOOR_Y, WIDTH, 3);
  for (let y = FLOOR_Y + 27; y < HEIGHT; y += 35) { ctx.strokeStyle = `rgba(238,172,133,${0.1 - (y - FLOOR_Y) * 0.0001})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke(); }
  for (let x = 0; x < WIDTH; x += 190) { ctx.strokeStyle = 'rgba(31,28,43,.3)'; ctx.beginPath(); ctx.moveTo(x + 16, FLOOR_Y + 3); ctx.lineTo(x + 35, HEIGHT); ctx.stroke(); }
  const reflection = ctx.createLinearGradient(0, FLOOR_Y, 0, HEIGHT); reflection.addColorStop(0, 'rgba(255,163,115,.13)'); reflection.addColorStop(1, 'rgba(255,163,115,0)'); ctx.fillStyle = reflection; ctx.fillRect(480, FLOOR_Y, 320, 130);
}

function drawFighter(ctx, fighter, frame = 0, decorative = false) {
  const def = fighter.definition ?? fighter;
  const x = fighter.x, ground = fighter.y ?? FLOOR_Y, face = fighter.facing ?? 1;
  const action = fighter.action ?? 'idle', frameAnim = decorative ? frame : fighter.actionFrame ?? 0;
  const bob = action === 'idle' ? Math.sin(frame * 0.075 + (def.id === 'tide' ? 1 : 0)) * 2 : 0;
  ctx.save(); ctx.translate(x, ground + bob); if (action === 'down') ctx.rotate(-1.12); ctx.scale(face, 1);
  ctx.globalAlpha = 0.26; ctx.fillStyle = '#171629'; ctx.beginPath(); ctx.ellipse(0, 4, def.width * 0.82, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  const stride = action === 'walk' ? Math.sin(frame * 0.35) * 12 : action === 'dash' ? 10 : 0;
  const scarfWave = Math.sin(frame * 0.11) * 8;
  const attack = ['jab', 'heavy', 'sweep', 'airJab', 'special', 'super', 'victory'].includes(action);
  if (def.id === 'ember') {
    ctx.fillStyle = '#bd3d46'; ctx.beginPath(); ctx.moveTo(-8, -91); ctx.bezierCurveTo(-53, -87 + scarfWave, -63 - stride, -105 - scarfWave, -74 - stride, -82); ctx.quadraticCurveTo(-52 - stride, -81 + scarfWave, -34, -67); ctx.lineTo(-24, -72); ctx.fill();
    ctx.fillStyle = def.dark; ctx.beginPath(); ctx.moveTo(-18, -48); ctx.lineTo(-26 + stride * 0.2, -8); ctx.lineTo(-8 + stride * 0.2, -4); ctx.lineTo(1, -39); ctx.lineTo(10, -7); ctx.lineTo(31, -4); ctx.lineTo(21, -53); ctx.closePath(); ctx.fill();
    rounded(ctx, -28, -8, 27, 9, 4, '#342539'); rounded(ctx, 7, -8, 30, 9, 4, '#342539');
    ctx.fillStyle = def.body; ctx.beginPath(); ctx.moveTo(-27, -116); ctx.quadraticCurveTo(-10, -128, 15, -114); ctx.lineTo(28, -65); ctx.quadraticCurveTo(0, -52, -31, -68); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = def.bright; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, -106); ctx.lineTo(15, -78); ctx.stroke();
    ctx.fillStyle = def.skin; ctx.beginPath(); ctx.ellipse(0, -139, 21, 23, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.hair; ctx.beginPath(); ctx.moveTo(-18, -150); ctx.lineTo(-37, -164); ctx.lineTo(-21, -163); ctx.lineTo(-31, -180); ctx.lineTo(-10, -167); ctx.lineTo(-2, -188); ctx.lineTo(5, -166); ctx.lineTo(23, -179); ctx.lineTo(19, -157); ctx.lineTo(31, -164); ctx.lineTo(19, -143); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#341f32'; ctx.fillRect(4, -143, 7, 3); ctx.fillStyle = '#fff3d4'; ctx.fillRect(11, -144, 3, 2);
    ctx.strokeStyle = def.skin; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -105); ctx.lineTo(-31, -81); ctx.lineTo(-23, -66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, -105); ctx.lineTo(action === 'victory' ? 20 : attack ? 54 : 27, action === 'victory' ? -144 : attack ? -97 : -76); ctx.lineTo(action === 'victory' ? 28 : attack ? 70 + Math.min(10, frameAnim) : 40, action === 'victory' ? -164 : attack ? -92 : -69); ctx.stroke();
    ctx.fillStyle = def.bright; ctx.beginPath(); ctx.moveTo(-10, -105); ctx.lineTo(1, -100); ctx.lineTo(10, -79); ctx.lineTo(1, -73); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = '#142d4a'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, -52); ctx.lineTo(-14 - stride, -7); ctx.moveTo(9, -52); ctx.lineTo(21 + stride, -8); ctx.stroke();
    rounded(ctx, -27 - stride, -9, 27, 8, 3, '#112942'); rounded(ctx, 10 + stride, -9, 30, 8, 3, '#112942');
    ctx.fillStyle = def.dark; ctx.beginPath(); ctx.moveTo(-19, -118); ctx.lineTo(15, -117); ctx.lineTo(24, -64); ctx.lineTo(3, -48); ctx.lineTo(-25, -62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = def.body; ctx.beginPath(); ctx.moveTo(-16, -117); ctx.quadraticCurveTo(0, -126, 17, -116); ctx.lineTo(22, -73); ctx.lineTo(-19, -72); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = def.bright; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -108); ctx.lineTo(13, -85); ctx.stroke();
    ctx.fillStyle = def.skin; ctx.beginPath(); ctx.ellipse(0, -144, 17, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.hair; ctx.beginPath(); ctx.moveTo(-18, -154); ctx.quadraticCurveTo(-7, -180, 11, -163); ctx.lineTo(21, -147); ctx.lineTo(6, -150); ctx.lineTo(-8, -142); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#16243b'; ctx.fillRect(4, -147, 7, 3);
    ctx.strokeStyle = def.skin; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -105); ctx.lineTo(-29, -82); ctx.lineTo(-21, -71); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17, -107); ctx.lineTo(action === 'victory' ? 23 : attack ? 47 : 27, action === 'victory' ? -146 : attack ? -99 : -81); ctx.stroke();
    ctx.strokeStyle = '#d7c5a1'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(20, action === 'victory' ? -140 : -100); ctx.lineTo(138, action === 'victory' ? -151 : -111); ctx.stroke();
    ctx.fillStyle = '#e5e0c8'; ctx.beginPath(); ctx.moveTo(138, action === 'victory' ? -151 : -111); ctx.lineTo(160, action === 'victory' ? -153 : -113); ctx.lineTo(146, action === 'victory' ? -145 : -105); ctx.lineTo(160, action === 'victory' ? -137 : -97); ctx.lineTo(138, action === 'victory' ? -141 : -101); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#59bfb9'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-7, -88); ctx.quadraticCurveTo(-37, -63 + scarfWave * 0.35, -54 - stride, -83 + scarfWave); ctx.stroke();
  }
  if (action === 'block') { ctx.strokeStyle = '#fff0b1'; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(17, -91, 42, -1.1, 1.1); ctx.stroke(); }
  if (fighter.flash > 0) { ctx.globalAlpha = Math.min(0.55, fighter.flash / 18); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -90, def.width * 0.5, 72, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawProjectiles(ctx, projectiles, frame) {
  for (const shot of projectiles) {
  ctx.save(); ctx.translate(shot.x, shot.y); ctx.rotate(frame * 0.08 + (shot.vx < 0 ? Math.PI : 0)); ctx.shadowColor = shot.color; ctx.shadowBlur = 25;
    if (shot.kind === 'fire') { ctx.fillStyle = '#ff7136'; ctx.beginPath(); ctx.ellipse(0, 0, 33, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffe0a0'; ctx.beginPath(); ctx.ellipse(4, 0, 15, 11, 0, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.strokeStyle = shot.color; ctx.lineWidth = shot.kind === 'superWave' ? 22 : 12; ctx.beginPath(); ctx.arc(0, 0, shot.radius, -1.3, 1.3); ctx.stroke(); ctx.strokeStyle = '#e5ffef'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, shot.radius - 7, -1.3, 1.3); ctx.stroke(); }
    ctx.restore();
  }
}

function drawBar(ctx, x, y, width, height, fighter, reverse = false) {
  rounded(ctx, x - 4, y - 4, width + 8, height + 8, 9, '#1b1c31', '#f0d4a3', 2);
  const fraction = Math.max(0, fighter.health / 100), trail = Math.max(fraction, fighter.chipHealth / 100);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, width, height, 5); ctx.clip(); ctx.fillStyle = '#443043'; ctx.fillRect(x, y, width, height);
  const trailWidth = width * trail, healthWidth = width * fraction;
  ctx.fillStyle = '#fff0d6'; ctx.fillRect(reverse ? x + width - trailWidth : x, y, trailWidth, height);
  const grad = ctx.createLinearGradient(0, y, 0, y + height); grad.addColorStop(0, fighter.id === 'ember' ? '#ff8c4a' : '#6be8dd'); grad.addColorStop(1, fighter.id === 'ember' ? '#db3540' : '#1686a3'); ctx.fillStyle = grad; ctx.fillRect(reverse ? x + width - healthWidth : x, y, healthWidth, height); ctx.restore();
}

function drawHUD(ctx, world) {
  const [a, b] = world.fighters;
  ctx.textBaseline = 'middle'; ctx.font = '900 25px system-ui'; ctx.fillStyle = '#fff2d5'; ctx.textAlign = 'left'; ctx.fillText('EMBER', 70, 40); ctx.textAlign = 'right'; ctx.fillText('TIDE', 1210, 40);
  ctx.font = '700 13px system-ui'; ctx.fillStyle = '#edc49b'; ctx.textAlign = 'left'; ctx.fillText('CRIMSON COMET', 72, 59); ctx.textAlign = 'right'; ctx.fillText('AZURE CURRENT', 1208, 59);
  drawBar(ctx, 72, 72, 470, 28, a, false); drawBar(ctx, 738, 72, 470, 28, b, true);
  const meterWidth = 330, am = meterWidth * a.meter / 100, bm = meterWidth * b.meter / 100;
  rounded(ctx, 72, 111, meterWidth, 10, 4, '#27283d'); rounded(ctx, 72, 111, am, 10, 4, a.meter >= 100 ? '#ffe079' : '#f09b54');
  rounded(ctx, 878, 111, meterWidth, 10, 4, '#27283d'); rounded(ctx, 878 + meterWidth - bm, 111, bm, 10, 4, b.meter >= 100 ? '#ffe079' : '#57c9d0');
  ctx.fillStyle = '#ffe9ac'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(a.meter >= 100 ? 'SUPER READY' : 'METER', 73, 132); ctx.textAlign = 'right'; ctx.fillText(b.meter >= 100 ? 'SUPER READY' : 'METER', 1207, 132);
  for (let i = 0; i < 2; i++) { ctx.fillStyle = i < a.wins ? '#ffbd5f' : '#524458'; ctx.beginPath(); ctx.arc(86 + i * 22, 158, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = i < b.wins ? '#75e9dc' : '#524458'; ctx.beginPath(); ctx.arc(1194 - i * 22, 158, 7, 0, Math.PI * 2); ctx.fill(); }
  rounded(ctx, 587, 26, 106, 82, 15, 'rgba(25,23,42,.72)', 'rgba(255,224,171,.5)', 2);
  ctx.fillStyle = '#fff0ce'; ctx.textAlign = 'center'; ctx.font = '900 43px ui-monospace, monospace'; ctx.fillText(String(Math.ceil(world.time)).padStart(2, '0'), 640, 63);
  ctx.font = '800 11px system-ui'; ctx.fillStyle = '#ebba92'; ctx.fillText(`ROUND ${world.round}`, 640, 91);
}

function drawBanner(ctx, text, subtitle = '') {
  ctx.fillStyle = 'rgba(19,18,34,.54)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#f28a64'; ctx.shadowBlur = 28; ctx.font = '1000 82px system-ui'; ctx.fillStyle = '#fff0cd'; ctx.fillText(text, WIDTH / 2, 300); ctx.shadowBlur = 0;
  if (subtitle) { ctx.font = '700 21px system-ui'; ctx.fillStyle = '#f7c9a2'; ctx.fillText(subtitle, WIDTH / 2, 368); }
}

function drawFightIntro(ctx, world) {
  if (world.fightIntro <= 0) return;
  const alpha = Math.min(1, world.fightIntro / 18);
  ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ffd089'; ctx.shadowBlur = 18; ctx.fillStyle = '#fff0d3'; ctx.font = '1000 37px system-ui';
  ctx.fillText(`ROUND ${world.round} — FIGHT!`, WIDTH / 2, 206); ctx.restore();
}

function drawButton(ctx, x, y, w, h, label, accent = '#f07050', sub = '') {
  rounded(ctx, x, y, w, h, 12, 'rgba(33,29,48,.94)', accent, 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff1d0'; ctx.font = '900 20px system-ui'; ctx.fillText(label, x + w / 2, y + (sub ? 20 : h / 2));
  if (sub) { ctx.font = '600 11px system-ui'; ctx.fillStyle = '#dcb79f'; ctx.fillText(sub, x + w / 2, y + 43); }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(21,20,37,.37)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawFighter(ctx, { ...world.fighters[0], x: 317, y: 590, facing: 1, action: 'idle' }, world.frame, true);
  drawFighter(ctx, { ...world.fighters[1], x: 962, y: 590, facing: -1, action: 'idle' }, world.frame, true);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#ff774b'; ctx.shadowBlur = 26; ctx.font = '1000 56px system-ui'; ctx.fillStyle = '#fff0d1'; ctx.fillText('EMBER & TIDE', 640, 88); ctx.shadowBlur = 0;
  ctx.font = '900 27px system-ui'; ctx.fillStyle = '#ffd18f'; ctx.fillText('ROOFTOP RUMBLE', 640, 131);
  ctx.font = '600 16px system-ui'; ctx.fillStyle = '#ffe2bf'; ctx.fillText('Best of 3 — first to 2 rounds', 640, 168);
  drawButton(ctx, 483, 207, 314, 58, '2 PLAYERS', '#ef7752', 'LOCAL VERSUS');
  drawButton(ctx, 483, 278, 314, 58, 'VS CPU', '#59c9c3', 'PLAYER 1 VS TIDE');
  drawButton(ctx, 483, 349, 314, 49, 'HOW TO PLAY', '#bd91b6');
  rounded(ctx, 266, 427, 748, 164, 14, 'rgba(23,22,38,.88)', 'rgba(246,201,163,.4)', 1);
  ctx.textAlign = 'center'; ctx.font = '900 17px system-ui'; ctx.fillStyle = '#ffd696'; ctx.fillText('FIGHTER CONTROLS', 640, 451);
  ctx.textAlign = 'left'; ctx.font = '700 14px system-ui'; ctx.fillStyle = '#ffe9d0';
  ctx.fillText('PLAYER 1   A / D move · W jump · S block', 302, 484); ctx.fillText('F jab · G heavy · S+G sweep · H special / super', 302, 511);
  ctx.fillText('PLAYER 2   ← / → move · ↑ jump · ↓ block', 670, 484); ctx.fillText('J jab · K heavy · ↓+K sweep · L special / super', 670, 511);
  ctx.textAlign = 'center'; ctx.font = '600 12px system-ui'; ctx.fillStyle = '#d4b5ae'; ctx.fillText('P or ESC pauses during the match   ·   ENTER / SPACE confirms', 640, 557);
  ctx.fillStyle = '#ffd9a7'; ctx.fillText('Tap a direction to dash · specials cost 25 meter · at 100, special becomes super', 640, 578);
}

function drawPause(ctx) { drawBanner(ctx, 'PAUSED', 'P / ESC to resume  ·  H toggles controls'); }
function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20,19,35,.86)'; ctx.fillRect(175, 137, 930, 448); ctx.strokeStyle = '#dcae88'; ctx.lineWidth = 2; ctx.strokeRect(175, 137, 930, 448);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff0d1'; ctx.font = '900 39px system-ui'; ctx.fillText('HOW TO PLAY', 640, 196); ctx.font = '700 19px system-ui'; ctx.fillStyle = '#ffd18f'; ctx.fillText('First to two round wins takes the rooftop.', 640, 239);
  ctx.textAlign = 'left'; ctx.font = '600 17px system-ui'; ctx.fillStyle = '#f6dfc7';
  const lines = ['Move and jump to control space. Tap a direction to dash through danger.', 'Hold block to reduce most attacks to one chip damage. Sweeps break guard.', 'Jab is quick. Heavy hits hard and recovers slowly. Ember can air jab.', 'Spend 25 meter on a special. At 100 meter, special becomes your 25 damage super.', 'Ember throws a fast cinder bolt. Tide sends a crescent wave across the rooftop.', 'P or ESC pauses. ENTER / SPACE resumes the match.'];
  lines.forEach((line, i) => ctx.fillText(`•  ${line}`, 235, 298 + i * 37));
  ctx.textAlign = 'center'; ctx.fillStyle = '#e9b89b'; ctx.font = '700 14px system-ui'; ctx.fillText('PLAYER 1: A/D move, W jump, S block, F jab, G heavy, H special', 640, 538); ctx.fillText('PLAYER 2: arrows move, ↑ jump, ↓ block, J jab, K heavy, L special', 640, 563);
}

function drawWinner(ctx, world) {
  const winner = world.matchWinner;
  drawFighter(ctx, { ...winner, x: 640, y: FLOOR_Y, facing: winner.id === 'ember' ? 1 : -1, action: 'victory' }, world.frame, true);
  ctx.fillStyle = 'rgba(20,18,34,.58)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawFighter(ctx, { ...winner, x: 640, y: FLOOR_Y, facing: winner.id === 'ember' ? 1 : -1, action: 'idle' }, world.frame, true);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = winner.id === 'ember' ? '#f76646' : '#58ded2'; ctx.shadowBlur = 26; ctx.font = '1000 66px system-ui'; ctx.fillStyle = '#fff0d3'; ctx.fillText(`${winner.name} WINS`, 640, 175); ctx.shadowBlur = 0;
  ctx.font = '800 20px system-ui'; ctx.fillStyle = '#f4d2ab'; ctx.fillText('THE ROOFTOP IS YOURS', 640, 225); drawButton(ctx, 510, 545, 260, 62, 'REMATCH', '#ffd073', 'ENTER OR CLICK');
}

export function drawGame(ctx, world) {
  ctx.save();
  const shakeX = world.shake > 0 ? (world.random() - 0.5) * world.shake : 0, shakeY = world.shake > 0 ? (world.random() - 0.5) * world.shake : 0;
  ctx.translate(shakeX, shakeY); drawStage(ctx, world);
  if (world.screen !== 'title' && world.screen !== 'matchEnd') {
    drawProjectiles(ctx, world.projectiles, world.frame);
    for (const f of world.fighters) drawFighter(ctx, f, world.frame);
    drawParticles(ctx, world.particles); drawHUD(ctx, world);
    drawFightIntro(ctx, world);
  } else drawParticles(ctx, world.particles);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'paused') { drawPause(ctx); if (world.helpOpen) drawHelp(ctx); }
  if (world.screen === 'help') drawHelp(ctx);
  if (world.screen === 'roundEnd') { drawBanner(ctx, world.banner, world.roundWinner ? `${world.roundWinner.name} takes round ${world.round}` : 'ROUND DRAW'); }
  if (world.screen === 'matchEnd') drawWinner(ctx, world);
  if (world.flash > 0) { ctx.globalAlpha = Math.min(0.55, world.flash); ctx.fillStyle = '#fff1c2'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.globalAlpha = 1; }
  ctx.restore();
}

export function titleButtonAt(x, y) {
  if (x >= 483 && x <= 797 && y >= 207 && y <= 265) return 'local';
  if (x >= 483 && x <= 797 && y >= 278 && y <= 336) return 'cpu';
  if (x >= 483 && x <= 797 && y >= 349 && y <= 398) return 'help';
  return null;
}
export function rematchButtonAt(x, y) { return x >= 510 && x <= 770 && y >= 545 && y <= 607; }
