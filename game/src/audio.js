// Tiny synthesized soundscape: no audio files, everything is WebAudio.
// Rain and sea are filtered noise; locks, keys and chimes are short tones.

let ctx = null;
let master = null;
let ambienceStarted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensureContext();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  if (!ambienceStarted) {
    ambienceStarted = true;
    startAmbience(c);
  }
}

function noiseBuffer(c, seconds) {
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish, soft like distant surf
    data[i] = last * 3.2;
  }
  return buffer;
}

function startAmbience(c) {
  const sea = c.createBufferSource();
  sea.buffer = noiseBuffer(c, 4);
  sea.loop = true;
  const seaFilter = c.createBiquadFilter();
  seaFilter.type = 'lowpass';
  seaFilter.frequency.value = 420;
  const seaGain = c.createGain();
  seaGain.gain.value = 0.16;
  const swell = c.createOscillator();
  swell.frequency.value = 0.09;
  const swellDepth = c.createGain();
  swellDepth.gain.value = 0.07;
  swell.connect(swellDepth).connect(seaGain.gain);
  sea.connect(seaFilter).connect(seaGain).connect(master);
  sea.start();
  swell.start();

  const rain = c.createBufferSource();
  rain.buffer = noiseBuffer(c, 3);
  rain.loop = true;
  const rainFilter = c.createBiquadFilter();
  rainFilter.type = 'highpass';
  rainFilter.frequency.value = 2600;
  const rainGain = c.createGain();
  rainGain.gain.value = 0.028;
  rain.connect(rainFilter).connect(rainGain).connect(master);
  rain.start();
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const c = ensureContext();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  const start = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function clunk(at = 0, freq = 140) {
  tone(freq, at, 0.16, 'triangle', 0.22);
  tone(freq * 2.7, at, 0.07, 'square', 0.05);
}

export const sfx = {
  click() { tone(880, 0, 0.06, 'triangle', 0.07); },
  hover() { tone(1320, 0, 0.03, 'sine', 0.02); },
  pickup() { tone(660, 0, 0.1, 'triangle', 0.12); tone(990, 0.07, 0.14, 'triangle', 0.12); },
  keyTurn() { clunk(0, 220); tone(1560, 0.09, 0.08, 'square', 0.05); clunk(0.16, 180); },
  dialTick() { tone(520, 0, 0.05, 'square', 0.06); },
  keypadBeep() { tone(1180, 0, 0.07, 'sine', 0.09); },
  denied() { tone(196, 0, 0.18, 'sawtooth', 0.08); tone(185, 0.16, 0.24, 'sawtooth', 0.08); },
  unlock() {
    clunk(0, 160);
    tone(784, 0.1, 0.16, 'triangle', 0.14);
    tone(1046, 0.2, 0.22, 'triangle', 0.14);
    tone(1568, 0.32, 0.3, 'sine', 0.1);
  },
  creak() { tone(98, 0, 0.5, 'sawtooth', 0.05); tone(87, 0.3, 0.6, 'sawtooth', 0.045); },
  thunder() {
    const c = ensureContext();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 2.5);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(900, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(70, c.currentTime + 2.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.4, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2.4);
    src.connect(f).connect(g).connect(master);
    src.start();
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.14));
    tone(261, 0, 1.4, 'sine', 0.08);
  },
  lose() {
    [392, 349, 311, 261].forEach((f, i) => tone(f, i * 0.22, 0.5, 'triangle', 0.12));
  },
};
