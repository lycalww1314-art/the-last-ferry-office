// Procedural sound: every noise is synthesised with WebAudio — no files,
// no network. A soft rain-and-harbour bed under clicks, clunks and bells.

let ctx = null;
let master = null;
let muted = false;
let ambientStarted = false;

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

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.18, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.12, freq = 1200, q = 0.8, delay = 0, type = 'bandpass' } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// Rain on the office roof and harbour water against the piles, very low.
export function startAmbience() {
  const ac = ensureContext();
  if (!ac || ambientStarted) return;
  ambientStarted = true;
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;      // brown-ish rumble
    data[i] = last * 3.2 + white * 0.012;   // plus a whisper of rain hiss
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const g = ac.createGain();
  g.gain.value = 0.16;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.05;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  click() { noise(0.05, { gain: 0.1, freq: 2400 }); tone(620, 0.06, { type: 'triangle', gain: 0.05 }); },
  paper() { noise(0.22, { gain: 0.09, freq: 3200, q: 0.5 }); },
  pickup() { tone(880, 0.14, { type: 'triangle', gain: 0.12 }); tone(1320, 0.2, { type: 'triangle', gain: 0.09, delay: 0.07 }); },
  match() { noise(0.3, { gain: 0.16, freq: 4200, q: 0.4 }); tone(190, 0.4, { gain: 0.05, slideTo: 90, delay: 0.1 }); },
  lamp() { tone(523, 0.5, { type: 'sine', gain: 0.08 }); tone(784, 0.7, { type: 'sine', gain: 0.06, delay: 0.12 }); },
  keyTurn() { noise(0.09, { gain: 0.14, freq: 1800 }); tone(240, 0.16, { type: 'square', gain: 0.05, delay: 0.08 }); noise(0.12, { gain: 0.16, freq: 900, delay: 0.18 }); },
  drawer() { noise(0.35, { gain: 0.12, freq: 420, q: 1.4 }); tone(120, 0.3, { gain: 0.07, slideTo: 80 }); },
  keypadBeep(n) { tone(660 + n * 40, 0.09, { type: 'square', gain: 0.045 }); },
  keypadWrong() { tone(196, 0.22, { type: 'square', gain: 0.07 }); tone(185, 0.3, { type: 'square', gain: 0.07, delay: 0.16 }); },
  dialTick() { noise(0.04, { gain: 0.13, freq: 2800 }); tone(440, 0.05, { type: 'triangle', gain: 0.05 }); },
  clunk() { tone(98, 0.4, { gain: 0.22, slideTo: 55 }); noise(0.18, { gain: 0.18, freq: 500 }); },
  unlock() {
    tone(392, 0.18, { type: 'triangle', gain: 0.12 });
    tone(587, 0.22, { type: 'triangle', gain: 0.12, delay: 0.1 });
    tone(880, 0.4, { type: 'triangle', gain: 0.12, delay: 0.2 });
    noise(0.14, { gain: 0.14, freq: 1100, delay: 0.05 });
  },
  rattle() { noise(0.08, { gain: 0.16, freq: 700 }); noise(0.08, { gain: 0.14, freq: 620, delay: 0.11 }); noise(0.1, { gain: 0.12, freq: 760, delay: 0.22 }); },
  meow() { tone(620, 0.42, { type: 'sawtooth', gain: 0.035, slideTo: 380 }); tone(1240, 0.42, { gain: 0.02, slideTo: 760 }); },
  bell() {
    for (const [f, g] of [[659, 0.16], [988, 0.07], [1318, 0.045], [1975, 0.02]]) {
      tone(f, 2.6, { gain: g });
    }
  },
  escape() {
    sfx.bell();
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, { type: 'triangle', gain: 0.1, delay: 0.25 + i * 0.18 }));
    noise(1.4, { gain: 0.05, freq: 900, q: 0.4, delay: 0.2 });
  },
};
