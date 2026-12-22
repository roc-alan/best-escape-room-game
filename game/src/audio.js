// Small WebAudio sounds, made on the spot. No audio files.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, when = 0) {
  const a = ac(), t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur);
}
export const sfx = {
  click() { tone(620, 0.07, "triangle", 0.08); },
  key() { tone(1180, 0.12, "triangle", 0.1); tone(1760, 0.16, "sine", 0.07, 0.07); },
  beep(ok) { tone(ok ? 880 : 196, ok ? 0.18 : 0.25, "square", 0.05); },
  dial() { tone(340, 0.05, "square", 0.04); },
  unlock() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, i * 0.11)); },
  creak() { tone(98, 0.7, "sawtooth", 0.05); tone(73, 0.9, "sawtooth", 0.04, 0.15); },
  dawn() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "sine", 0.09, i * 0.16)); },
};
