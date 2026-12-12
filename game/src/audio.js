// audio.js — all sound is synthesized with WebAudio: soft bells, paper, fire.
// No audio files. Starts on first user gesture; M mutes.

let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card()  { noise(0.12, 0.05, 2400); tone(660, 0.1, 'triangle', 0.05); },
  draw()  { noise(0.09, 0.035, 3000); },
  hit()   { noise(0.16, 0.14, 500); tone(140, 0.18, 'sawtooth', 0.07, 70); },
  block() { tone(320, 0.14, 'triangle', 0.1, 240); noise(0.08, 0.05, 1600); },
  burn()  { noise(0.4, 0.09, 1100); tone(880, 0.35, 'sine', 0.05, 1320); },
  hurt()  { tone(220, 0.25, 'sawtooth', 0.09, 110); },
  heal()  { tone(523, 0.3, 'sine', 0.07); tone(784, 0.4, 'sine', 0.07, null, 0.12); },
  gold()  { tone(1180, 0.12, 'triangle', 0.08); tone(1560, 0.18, 'triangle', 0.08, null, 0.08); },
  turn()  { tone(392, 0.22, 'sine', 0.07); tone(587, 0.3, 'sine', 0.06, null, 0.1); },
  burst() { noise(0.6, 0.16, 700); tone(196, 0.7, 'sine', 0.14, 392); tone(1046, 0.6, 'sine', 0.07, null, 0.1); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.45, 'triangle', 0.09, null, i * 0.16)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'sine', 0.09, null, i * 0.22)); },
  click() { tone(740, 0.06, 'triangle', 0.05); },
};
