let context = null;
let master = null;

export function startAudio() {
  if (context) { if (context.state === 'suspended') context.resume(); return; }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  context = new AudioContextClass(); master = context.createGain(); master.gain.value = 0.2; master.connect(context.destination);
}

function tone(frequency, duration, type = 'sine', gain = 0.3, slide = 0) {
  if (!context) return;
  const osc = context.createOscillator(), amp = context.createGain(), now = context.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(frequency, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, frequency + slide), now + duration);
  amp.gain.setValueAtTime(gain, now); amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(amp); amp.connect(master); osc.start(now); osc.stop(now + duration);
}

function noise(duration = 0.12, gain = 0.25, cutoff = 1500) {
  if (!context) return;
  const size = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, size, context.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), amp = context.createGain();
  source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = cutoff; amp.gain.value = gain;
  source.connect(filter); filter.connect(amp); amp.connect(master); source.start();
}

export const soundPunch = () => { noise(0.07, 0.34, 1000); tone(115, 0.09, 'sine', 0.38, -60); };
export const soundHeavy = () => { noise(0.22, 0.5, 680); tone(68, 0.28, 'triangle', 0.5, -42); };
export const soundBlock = () => { tone(980, 0.11, 'square', 0.12, -500); noise(0.035, 0.15, 4000); };
export const soundJump = () => { tone(240, 0.16, 'sawtooth', 0.12, 250); };
export const soundFireball = () => { noise(0.26, 0.16, 1900); tone(190, 0.25, 'sawtooth', 0.1, -100); };
export const soundKO = () => { noise(0.5, 0.5, 390); tone(55, 0.55, 'sine', 0.55, -24); };
export const soundBell = () => { tone(880, 0.45, 'sine', 0.22); tone(1320, 0.55, 'sine', 0.11); };
export const soundClick = () => { tone(620, 0.055, 'square', 0.12, 120); };
