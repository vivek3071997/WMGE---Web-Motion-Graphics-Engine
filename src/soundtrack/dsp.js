/* Motion Forge soundtrack: seeded randomness, oscillators, filters and envelopes. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/dsp"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Seeded generator (mulberry32): the same seed always gives the same sound.
  const makeRng = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // SR: sample rate. Signals are mono Float64Arrays.
  function createDsp(SR, seed) {
    const rand = makeRng(seed);
    const uni = (a, b) => a + (b - a) * rand();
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

    return {
      len, freqs, osc, sine, tri, square, noise, nesNoise, lp, hp, sweep, ramp, env, mul, scale, sum, midi,
      tAxis, uni, SR,
    };
  }

  return { makeRng, createDsp };
});
