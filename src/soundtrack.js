/* Motion Forge soundtrack synthesiser - MIT. Dependency-free, deterministic 8-bit music and SFX.
   Works in Node and the browser. A soundtrack is data only: timed cues naming built-in presets
   plus optional chiptune music sections (validated by MotionForge.validateSoundtrack). */
(function (root, factory) {
  const api = factory(typeof module === "object" && module.exports ? require("./engine.js") : root.MotionForge);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MotionSoundtrack = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
"use strict";
const SOUNDS = M.SOUNDS;
const validateSheet = (s) => M.validateSoundtrack(s);
const totalDuration = (p) => p.scenes.reduce((sum, s) => sum + s.duration, 0);
// Accepts a standalone sheet or a project with a `soundtrack`; returns the sheet to synthesise.
function resolveSheet(input) {
  if (input && Array.isArray(input.scenes)) {
    if (!input.soundtrack) return null;
    const errors = M.validateSoundtrack(input.soundtrack, totalDuration(input));
    if (errors.length) throw new Error(errors.slice(0, 15).join("\n"));
    return { ...input.soundtrack, duration: totalDuration(input) };
  }
  const errors = validateSheet(input);
  if (errors.length) throw new Error(errors.slice(0, 15).join("\n"));
  return input;
}
// Accepts a sheet or a project; returns null for a project without a soundtrack.
function synthesize(input) {
  const sheet = resolveSheet(input);
  if (!sheet) return null;
  const SR = sheet.sampleRate || 48000, N = Math.round(sheet.duration * SR);
  let seed = (sheet.seed ?? 1) >>> 0;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const uni = (a, b) => a + (b - a) * rand();

  // ---- DSP primitives (mono Float64Array) ----
  const len = (d) => Math.max(1, Math.round(d * SR));
  const freqs = (f, n) => (typeof f === "number" ? new Float64Array(n).fill(f) : f);
  const osc = (shape) => (f, n, duty = 0.5) => {
    const fr = freqs(f, n ?? f.length), out = new Float64Array(fr.length);
    let p = 0;
    for (let i = 0; i < fr.length; i++) {
      p += fr[i] / SR;
      const ph = p % 1;
      out[i] = shape === "sine" ? Math.sin(2 * Math.PI * p) : shape === "tri" ? 4 * Math.abs(ph - 0.5) - 1 : ph < duty ? 1 : -1;
    }
    return out;
  };
  const sine = osc("sine"), tri = osc("tri"), square = osc("square");
  const noise = (n) => Float64Array.from({ length: n }, () => rand() * 2 - 1);
  const nesNoise = (n, rate) => {
    const r = freqs(rate, n), out = new Float64Array(n);
    let acc = 0, idx = -1, v = 0;
    for (let i = 0; i < n; i++) {
      acc += r[i] / SR;
      if (Math.floor(acc) !== idx) { idx = Math.floor(acc); v = rand() * 2 - 1; }
      out[i] = v;
    }
    return out;
  };
  const lp = (x, cutoff) => {
    const c = freqs(cutoff, x.length), y = new Float64Array(x.length);
    let acc = 0;
    for (let i = 0; i < x.length; i++) { acc += (1 - Math.exp(-2 * Math.PI * c[i] / SR)) * (x[i] - acc); y[i] = acc; }
    return y;
  };
  const hp = (x, cutoff) => { const l = lp(x, cutoff); return x.map((v, i) => v - l[i]); };
  const sweep = (f0, f1, n) => Float64Array.from({ length: n }, (_, i) => f0 * (f1 / f0) ** (n > 1 ? i / (n - 1) : 0));
  const ramp = (n, a = 0, b = 1, pow = 1) => Float64Array.from({ length: n }, (_, i) => (a + (b - a) * (n > 1 ? i / (n - 1) : 0)) ** pow);
  const env = (n, a = 0.002, d = 0.1, s = 0, r = 0.02) => {
    const e = new Float64Array(n), rn = Math.round(r * SR);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      e[i] = t < a ? t / Math.max(a, 1e-6) : s + (1 - s) * Math.exp(-(t - a) / Math.max(d, 1e-6));
      if (rn && rn < n && i >= n - rn) e[i] *= (n - i) / rn;
    }
    return e;
  };
  const mul = (...xs) => { const n = Math.min(...xs.map((x) => x.length)), o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = xs.reduce((p, x) => p * x[i], 1); return o; };
  const scale = (x, g) => x.map((v) => v * g);
  const sum = (...xs) => { const n = Math.max(...xs.map((x) => x.length)), o = new Float64Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) o[i] += x[i]; return o; };
  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  const tAxis = (n) => Float64Array.from({ length: n }, (_, i) => i / SR);

  // ---- instruments ----
  const kick = () => { const n = len(0.22), t = tAxis(n); return mul(sine(t.map((v) => 50 + 130 * Math.exp(-v / 0.03))), env(n, 0.001, 0.09, 0, 0.02)).map((v) => Math.tanh(2.2 * v)); };
  const snare = () => { const n = len(0.16); return sum(scale(mul(sine(190, n), env(n, 0.001, 0.04, 0, 0.01)), 0.5), scale(mul(hp(nesNoise(n, 9000), 1200), env(n, 0.001, 0.07, 0, 0.02)), 0.8)); };
  const hat = (open) => { const n = len(open ? 0.09 : 0.035); return mul(hp(noise(n), 6000), env(n, 0.0005, open ? 0.03 : 0.012, 0, 0.005)); };
  const pluck = (f, d, duty = 0.25, decay = 0.12) => { const n = len(d); return mul(square(f, n, duty), env(n, 0.002, decay, 0.25, 0.01)); };
  const click = () => { const n = len(0.008); return mul(hp(noise(n), 3000), env(n, 0.0003, 0.002)); };
  const chimeSig = (m) => { const n = len(0.25); return mul(sum(sine(midi(m), n), scale(tri(midi(m) * 2, n), 0.3)), env(n, 0.001, 0.09)); };

  // Each preset returns parts: [{at, sig, gain, pan}] relative to the cue time.
  const P = (sig, gain = 1, at = 0, pan = 0) => ({ sig, gain, at, pan });
  const PRESETS = {
    whoosh: ({ duration = 0.8 }) => {
      const n = len(duration), w = noise(n), cf = sweep(300, 6000, n), a = lp(w, cf), b = lp(w, cf.map((v) => v * 0.35));
      return [P(a.map((v, i) => (v - b[i]) * Math.sin(Math.PI * i / n) ** 1.5), 1.6)];
    },
    whooshUp: ({ duration = 0.6 }) => {
      const n = len(duration), w = noise(n), cf = sweep(250, 9000, n), a = lp(w, cf), b = lp(w, cf.map((v) => v * 0.3)), r = ramp(n, 0.2, 1, 2);
      return [P(a.map((v, i) => (v - b[i]) * r[i]), 1.4), P(mul(square(sweep(110, 880, n), n), ramp(n, 0, 1, 2)), 0.09)];
    },
    powerOn: () => [
      P(mul(sine(sweep(90, 1400, len(0.22))), env(len(0.22), 0.003, 0.15, 0, 0.03)), 0.45),
      P(mul(hp(noise(len(0.01)), 2000), env(len(0.01), 0.0005, 0.003)), 0.6),
      P(mul(sine(15600, len(0.12)), env(len(0.12), 0.005, 0.1)), 0.03, 0.01),
    ],
    gameStart: () => [72, 76, 79, 84].map((m, i) => P(pluck(midi(m), i < 3 ? 0.05 : 0.16, 0.5, i < 3 ? 0.08 : 0.12), 0.28, i * 0.05)),
    pop: () => [P(mul(square(sweep(400, 1600, len(0.06)), undefined, 0.25), env(len(0.06), 0.001, 0.04)), 0.16)],
    click: () => [P(click(), 0.35)],
    jump: () => [P(click(), 0.35, 0, 0.35), P(mul(square(sweep(260, 1050, len(0.15))), env(len(0.15), 0.002, 0.1, 0.1, 0.03)), 0.22, 0.005)],
    land: () => [P(mul(sine(sweep(200, 55, len(0.1))), env(len(0.1), 0.001, 0.05)), 0.75), P(mul(hp(noise(len(0.012)), 2500), env(len(0.012), 0.0005, 0.004)), 0.4)],
    coin: () => [P(pluck(midi(83), 0.06, 0.5, 0.2), 0.22), P(pluck(midi(88), 0.3, 0.5, 0.12), 0.22, 0.06)],
    bonk: () => {
      const n = len(0.22), t = tAxis(n);
      return [
        P(mul(square(sweep(330, 90, len(0.12))), env(len(0.12), 0.001, 0.06)), 0.35),
        P(mul(nesNoise(len(0.08), 4000), env(len(0.08), 0.001, 0.03)), 0.35),
        P(mul(sine(t.map((v) => 380 + 140 * Math.sin(2 * Math.PI * 26 * v) * Math.exp(-v / 0.12))), env(n, 0.002, 0.15)), 0.3, 0.02),
      ];
    },
    failNotes: () => [67, 66, 65].map((m, i) => {
      const n = len(0.07), t = tAxis(n);
      return P(mul(square(t.map((v) => midi(m) * (1 + 0.02 * Math.sin(2 * Math.PI * 18 * v)))), env(n, 0.003, 0.05, 0.4, 0.01)), 0.18, i * 0.045);
    }),
    fall: ({ duration = 0.41 }) => {
      const n = len(duration), t = tAxis(n), s = sweep(1500, 170, n), f = s.map((v, i) => v * (1 + 0.035 * Math.sin(2 * Math.PI * 9 * t[i])));
      return [P(mul(sum(scale(sine(f), 0.7), scale(tri(f), 0.3)), env(n, 0.01, 2, 1, 0.04)), 0.32)];
    },
    glitch: ({ duration = 0.14 }) => {
      const parts = [], rates = [3000, 12000, 1500, 8000, 5000], tones = [880, 220, 1760, 440, 660];
      for (let i = 0; i * 0.03 < duration - 1e-9; i++) {
        const n = len(0.025);
        parts.push(P(mul(nesNoise(n, rates[i % 5]), env(n, 0.0005, 0.02, 0.6, 0.002)), 0.22, i * 0.03, i % 2 ? 0.5 : -0.5));
        parts.push(P(mul(square(tones[i % 5], n, 0.125), env(n, 0.0005, 0.02, 0.5, 0.002)), 0.08, i * 0.03));
      }
      return parts;
    },
    explosion: () => {
      const n = len(1.4), t = tAxis(n);
      const boom = mul(sine(t.map((v) => 28 + 80 * Math.exp(-v / 0.12))), t.map((v) => Math.exp(-v / 0.45))).map((v) => Math.tanh(3 * v));
      const crunch = (r0, d0, d1) => lp(mul(nesNoise(n, t.map((v) => r0 * Math.exp(-v / d0) + 300)), t.map((v) => Math.exp(-v / d1))), 8000);
      const parts = [P(boom, 0.95), P(crunch(9000, 0.35, 0.32), 0.75, 0, -0.15), P(crunch(7000, 0.4, 0.3), 0.75, 0.004, 0.15),
        P(mul(hp(noise(len(0.04)), 1500), env(len(0.04), 0.0003, 0.012)), 0.9)];
      for (let i = 0; i < 26; i++) {
        const at = 0.06 + uni(0, 0.75), f0 = uni(900, 3500), m = len(0.04);
        parts.push(P(mul(square(sweep(f0, f0 * uni(0.4, 1.6), m), undefined, 0.25), env(m, 0.001, 0.02)), 0.07, at, uni(-0.9, 0.9)));
      }
      return parts;
    },
    tick: () => { const n = len(0.018); return [P(sum(mul(hp(noise(n), 3500), env(n, 0.0003, 0.004)), scale(mul(square(2400, n), env(n, 0.0003, 0.006)), 0.4)), 0.06)]; },
    logoHit: () => {
      const n = len(0.9), sn = len(0.7), notes = [84, 88, 91, 96, 91, 96, 100, 103];
      return [P(kick(), 1), P(mul(hp(noise(n), 4000), env(n, 0.001, 0.35)), 0.35),
        ...[48, 60, 64, 67, 72, 76].map((m, i) => P(mul(square(midi(m), sn, i < 2 ? 0.5 : 0.25), env(sn, 0.002, 0.25, 0.25, 0.25)), 0.09, 0, (i - 2.5) / 4)),
        ...notes.map((m, j) => P(chimeSig(m), 0.08, 0.05 + j * 0.045, Math.sin(j * 1.7) * 0.7))];
    },
    chime: ({ note = 96 }) => [P(chimeSig(note), 0.08)],
    hum: ({ duration = 0.9 }) => {
      const n = len(duration), r = ramp(n, 0, 1, 0.5);
      return [P(scale(lp(mul(sum(sine(110, n), scale(square(220, n), 0.4)), r), 900), 0.6), 0.06)];
    },
    arpRiser: ({ duration = 0.6 }) => {
      const parts = [];
      for (let i = 0; i < 40 && i * 0.033 <= duration - 0.02; i++)
        parts.push(P(pluck(midi(60 + [0, 4, 7, 12][i % 4] + 12 * Math.floor(i / 8)), 0.05, 0.25, 0.03), 0.1 + 0.012 * i, i * 0.033, Math.sin(i)));
      return parts;
    },
    drumFill: ({ duration = 0.4 }) => {
      const parts = [], count = Math.max(2, Math.round(duration / 0.05));
      for (let i = 0; i < count; i++) parts.push(P(snare(), 0.12 + 0.05 * i * (8 / count), i * duration / count));
      return parts;
    },
    kick: () => [P(kick(), 0.9)],
    snare: () => [P(snare(), 0.55)],
    hat: () => [P(hat(false), 0.22, 0, 0.3)],
  };

  // ---- buses ----
  const bus = () => [new Float64Array(N), new Float64Array(N)];
  const music = bus(), sfx = bus();
  const add = (b, t0, sig, gain = 1, pan = 0) => {
    let i0 = Math.round(t0 * SR), s0 = 0;
    if (i0 < 0) { s0 = -i0; i0 = 0; }
    const a = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4, gl = gain * Math.cos(a), gr = gain * Math.sin(a);
    for (let i = s0; i < sig.length && i0 + i - s0 < N; i++) { b[0][i0 + i - s0] += sig[i] * gl; b[1][i0 + i - s0] += sig[i] * gr; }
  };

  // ---- music sections: a C-G-Am-F chiptune groove on a 16th-note grid ----
  const CHORDS = [[48, [60, 64, 67]], [55, [59, 62, 67]], [57, [60, 64, 69]], [53, [57, 60, 65]]];
  for (const m of sheet.music || []) {
    const sec = bus(), s16 = 60 / (m.bpm || 120) / 4, tr = m.transpose || 0, lead = m.lead ?? 1, bass = m.bass ?? 1;
    for (let k = Math.round(m.from / s16); k * s16 < m.to - 1e-9; k++) {
      const t = k * s16, step = k % 16, chord = CHORDS[Math.floor(k / 8) % 4];
      if (m.drums !== false) {
        if (step % 4 === 0) add(sec, t, kick(), 0.9);
        if (step === 4 || step === 12) add(sec, t, snare(), 0.55);
        add(sec, t, hat(step % 4 === 2), step % 2 === 0 ? 0.22 : 0.12, 0.3);
      }
      if (step % 2 === 0 && bass > 0) {
        const root = chord[0] + tr + (step % 4 === 2 ? 12 : 0), n = len(0.12);
        add(sec, t, mul(tri(midi(root - 12), n), env(n, 0.002, 0.2, 0.7, 0.02)), 0.55 * bass);
        add(sec, t, pluck(midi(root), 0.1, 0.5, 0.05), 0.12 * bass);
      }
      if (lead > 0) {
        const note = chord[1][step % 3] + tr + 12 * (1 + Math.floor(step / 3) % 2);
        add(sec, t, pluck(midi(note), s16 * 0.9, 0.125, 0.06), 0.16 * lead, step % 2 ? -0.25 : 0.25);
      }
    }
    // Hard musical cut at `to` (12 ms fade) - an arcade "game over" stop.
    const cut = Math.round(m.to * SR), fade = len(0.012);
    for (let i = cut; i < N; i++) {
      const g = i < cut + fade ? 1 - (i - cut) / fade : 0;
      sec[0][i] *= g; sec[1][i] *= g;
    }
    for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) music[c][i] += sec[c][i];
  }

  for (const cue of [...(sheet.cues || [])].sort((a, b) => a.time - b.time)) {
    const target = cue.bus === "music" ? music : sfx;
    for (const part of PRESETS[cue.sound](cue))
      add(target, cue.time + part.at, part.sig, part.gain * (cue.gain ?? 1), part.pan + (cue.pan ?? 0));
  }

  // ---- mix: ducking, short stereo room, soft limiter, fades, -1 dBFS peak ----
  const duck = new Float64Array(N).fill(1);
  for (const d of sheet.duck || []) {
    const i0 = Math.round(d.time * SR), n = Math.min(len(d.length), N - i0);
    for (let i = 0; i < n; i++) duck[i0 + i] *= 1 - d.depth * (1 - i / n);
  }
  const mix = [0, 1].map((c) => Float64Array.from({ length: N }, (_, i) => music[c][i] * 0.55 * duck[i] + sfx[c][i] * 0.85));
  const k1 = len(0.031), k2 = len(0.047);
  const out = [0, 1].map((c) => Float64Array.from({ length: N }, (_, i) =>
    mix[c][i] + (i >= k1 ? mix[1 - c][i - k1] * 0.18 : 0) + (i >= k2 ? mix[c][i - k2] * 0.12 : 0)));
  const fadeOut = len(sheet.fadeOut ?? 0.08), fadeIn = len(0.003), norm = Math.tanh(1.15);
  let peak = 1e-9;
  for (const ch of out) for (let i = 0; i < N; i++) {
    let v = Math.tanh(ch[i] * 1.15) / norm;
    if (i >= N - fadeOut) v *= (N - i) / fadeOut;
    if (i < fadeIn) v *= i / fadeIn;
    ch[i] = v;
    peak = Math.max(peak, Math.abs(v));
  }
  const level = 0.89 * (sheet.volume ?? 1) / peak;
  for (const ch of out) for (let i = 0; i < N; i++) ch[i] *= level;
  return { sampleRate: SR, channels: out };
}

// 16-bit stereo PCM WAV. Returns a Buffer in Node and a Uint8Array in the browser.
function toWav({ sampleRate, channels }) {
  const n = channels[0].length, bytes = new Uint8Array(44 + n * 4), v = new DataView(bytes.buffer);
  const text = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  text(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); text(8, "WAVE");
  text(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
  text(36, "data"); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++)
    v.setInt16(44 + i * 4 + c * 2, Math.max(-32768, Math.min(32767, Math.round(channels[c][i] * 32767))), true);
  return typeof Buffer !== "undefined" ? Buffer.from(bytes.buffer) : bytes;
}
return { SOUNDS, validateSheet, resolveSheet, totalDuration, synthesize, toWav };
});
