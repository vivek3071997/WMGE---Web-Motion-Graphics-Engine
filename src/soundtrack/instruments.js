/* Motion Forge soundtrack: instruments, basses and drum kits for the arranged styles. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./dsp.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/instruments"] = factory(parts["soundtrack/dsp"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ makeRng }) {
  // Music has its own seeded generator, so switching style never changes the sound effects.
  function createInstruments(dsp) {
    const { SR, freqs, len, mul, env, sine, sum, scale, square, tri } = dsp;
    let mr = makeRng(1);
    const arr = (n, fn) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i); return o; };
    const wn = (n) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = mr() * 2 - 1; return o; };
    const cents = (c) => 2 ** (c / 1200);
    // Band-limited (polyBLEP) sawtooth with a random start phase.
    const saw = (f, n) => {
      const fr = freqs(f, n), out = new Float64Array(n);
      let p = mr();
      for (let i = 0; i < n; i++) {
        const dt = Math.min(0.49, fr[i] / SR);
        p += dt; if (p >= 1) p -= 1;
        let v = 2 * p - 1;
        if (p < dt) { const u = p / dt; v -= u + u - u * u - 1; } else if (p > 1 - dt) { const u = (p - 1) / dt; v -= u * u + u + u + 1; }
        out[i] = v;
      }
      return out;
    };
    // Zero-delay state-variable filter; mode 0 low-pass, 1 band-pass, 2 high-pass. Cutoff may be an array.
    const svf = (x, cutoff, q = 0.707, mode = 0) => {
      const n = x.length, y = new Float64Array(n), k = 1 / q, fixed = typeof cutoff === "number";
      let a1 = 0, a2 = 0, a3 = 0, ic1 = 0, ic2 = 0;
      const coef = (c) => { const g = Math.tan(Math.PI * Math.min(Math.max(c, 20), SR * 0.45) / SR); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; };
      if (fixed) coef(cutoff);
      for (let i = 0; i < n; i++) {
        if (!fixed && (i & 15) === 0) coef(cutoff[i]);
        const v3 = x[i] - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
        y[i] = mode === 0 ? v2 : mode === 1 ? v1 : x[i] - k * v1 - v2;
      }
      return y;
    };
    const supersaw = (f, n, voices, det) => {
      const o = new Float64Array(n), g = 1 / Math.sqrt(voices);
      for (let v = 0; v < voices; v++) { const s = saw(f * cents(voices === 1 ? 0 : ((v / (voices - 1)) * 2 - 1) * det), n); for (let i = 0; i < n; i++) o[i] += s[i] * g; }
      return o;
    };
    const ks = (f, d, bright) => {
      const n = len(d), P = Math.max(2, Math.round(SR / f)), buf = svf(wn(P), 1500 + 6000 * bright), out = new Float64Array(n), w = 0.5 + bright * 0.3;
      let j = 0;
      for (let i = 0; i < n; i++) { const a = buf[j], b = buf[(j + 1) % P]; out[i] = a; buf[j] = 0.996 * (a * w + b * (1 - w)); j = (j + 1) % P; }
      return mul(out, env(n, 0.001, 10, 1, 0.08));
    };
    const TAU = 2 * Math.PI;
    const INST = {
      pad: (f, d, cut, att = 0.3) => {
        const n = len(d + 0.6), s = supersaw(f, n, 4, 14), w = sine(f, n);
        for (let i = 0; i < n; i++) s[i] = s[i] * 0.55 + w[i] * 0.35;
        return mul(svf(s, cut, 0.8), env(n, att, 0.8, 0.8, 0.6));
      },
      strings: (f, d, cut) => {
        const n = len(d + 0.5), vib = arr(n, (t) => f * (1 + 0.0035 * Math.sin(TAU * 5.2 * t) * Math.min(1, t / 0.4)));
        const s = sum(saw(vib, n), saw(vib.map((v) => v * cents(9)), n), saw(vib.map((v) => v * cents(-9)), n));
        return mul(svf(scale(s, 0.4), cut, 0.7), env(n, 0.28, 0.6, 0.85, 0.5));
      },
      stacc: (f, d) => {
        const n = len(Math.min(d, 0.2) + 0.05), s = sum(saw(f, n), saw(f * cents(8), n));
        return mul(svf(scale(s, 0.5), arr(n, (t) => 500 + 3200 * Math.exp(-t / 0.07)), 0.9), env(n, 0.003, 0.08, 0.05, 0.03));
      },
      ep: (f, d) => {
        const n = len(d + 0.25);
        return mul(arr(n, (t) => (Math.sin(TAU * f * t + 2 * Math.exp(-t / 0.45) * Math.sin(TAU * f * t)) + 0.12 * Math.exp(-t / 0.03) * Math.sin(TAU * f * 14 * t))
          * (1 + 0.07 * Math.sin(TAU * 4.5 * t))), env(n, 0.002, 1.3, 0.15, 0.2));
      },
      piano: (f, d) => {
        const n = len(Math.min(d, 2.5) + 0.3), o = new Float64Array(n);
        for (let k = 1; k <= 7; k++) {
          const fk = f * k * Math.sqrt(1 + 0.0004 * k * k);
          if (fk > SR * 0.45) break;
          const a = 1 / k ** 1.15, tau = 1.8 / k ** 0.7;
          for (let i = 0; i < n; i++) { const t = i / SR; o[i] += a * Math.exp(-t / tau) * Math.sin(TAU * fk * t); }
        }
        const h = svf(wn(len(0.02)), 3000);
        for (let i = 0; i < h.length; i++) o[i] += h[i] * 0.15 * (1 - i / h.length);
        return scale(mul(o, env(n, 0.002, 4, 1, 0.25)), 0.5);
      },
      pluck: (f, d, bright = 0.7) => {
        const n = len(Math.min(d, 0.6) + 0.1), s = sum(saw(f, n), scale(saw(f * cents(7), n), 0.6));
        return mul(svf(scale(s, 0.6), arr(n, (t) => f * 1.5 + 6000 * bright * Math.exp(-t / 0.06)), 1.1), env(n, 0.002, 0.2, 0.05, 0.05));
      },
      square: (f, d) => {
        const n = len(d + 0.1), vib = arr(n, (t) => f * (1 + 0.004 * Math.sin(TAU * 5.5 * t) * Math.min(1, Math.max(0, t - 0.15) / 0.2)));
        return mul(svf(sum(scale(square(vib, n, 0.5), 0.5), scale(saw(vib, n), 0.4)), 3200, 0.8), env(n, 0.008, 0.25, 0.6, 0.08));
      },
      supersaw: (f, d) => {
        const n = len(Math.min(d, 0.5) + 0.1);
        return mul(svf(scale(supersaw(f, n, 7, 22), 0.6), arr(n, (t) => 900 + 6000 * Math.exp(-t / 0.12)), 0.7), env(n, 0.003, 0.18, 0.25, 0.06));
      },
      sine: (f, d) => { const n = len(Math.min(d, 0.5) + 0.1); return mul(sum(sine(f, n), scale(sine(f * 2, n), 0.18)), env(n, 0.002, 0.16, 0, 0.04)); },
      bell: (f) => { const n = len(1.8); return mul(arr(n, (t) => Math.sin(TAU * f * t + 2.6 * Math.exp(-t / 0.7) * Math.sin(TAU * f * 3.5 * t))), env(n, 0.001, 1.2, 0, 0.3)); },
      marimba: (f) => {
        const n = len(0.6);
        return mul(arr(n, (t) => Math.sin(TAU * f * t + 1.4 * Math.exp(-t / 0.04) * Math.sin(TAU * f * 4 * t)) + 0.25 * Math.exp(-t / 0.05) * Math.sin(TAU * f * 10 * t)),
          env(n, 0.001, 0.28, 0, 0.05));
      },
      guitar: (f, d) => ks(f, Math.min(d, 1.4) + 0.2, 0.55),
    };
    const BASS = {
      pulse: (f, d) => { const n = len(d + 0.03); return mul(sum(svf(scale(saw(f, n), 0.5), arr(n, (t) => 180 + 1300 * Math.exp(-t / 0.07)), 1.2), scale(sine(f, n), 0.6)), env(n, 0.003, 0.18, 0.55, 0.03)); },
      sub: (f, d) => { const n = len(d + 0.06); return mul(sum(sine(f, n), scale(tri(f * 2, n), 0.08)), env(n, 0.006, 0.5, 0.8, 0.06)).map((v) => Math.tanh(1.4 * v) * 0.85); },
      reese: (f, d) => {
        const n = len(d + 0.04);
        return mul(sum(svf(scale(sum(saw(f * cents(12), n), saw(f * cents(-12), n)), 0.4), 520, 0.9), scale(sine(f, n), 0.7)), env(n, 0.004, 0.2, 0.8, 0.04)).map((v) => Math.tanh(1.6 * v));
      },
      "808": (f, d) => {
        const n = len(Math.max(0.35, d) + 0.05), tau = Math.max(0.3, d * 0.75), s = sine(arr(n, (t) => f * (1 + 1.5 * Math.exp(-t / 0.018))), n), rel = len(0.03);
        return arr(n, (t, i) => Math.tanh(2.4 * s[i] * Math.exp(-t / tau)) * 0.8 * Math.min(1, (n - i) / rel));
      },
      braam: (f, d) => {
        const n = len(d + 0.6), s = sum(saw(f, n), saw(f * cents(8), n), saw(f * cents(-8), n), scale(square(f / 2, n, 0.5), 0.6));
        return mul(svf(scale(s, 0.35), arr(n, (t) => 160 + 1500 * (1 - Math.exp(-t / 0.2)) * Math.exp(-t / 1.4) + 250), 1.6), env(n, 0.09, 1.2, 0.55, 0.5)).map((v) => Math.tanh(1.8 * v));
      },
      pluck: (f, d) => { const n = len(Math.min(d, 0.4) + 0.05); return mul(sum(svf(scale(saw(f, n), 0.5), arr(n, (t) => 200 + 1800 * Math.exp(-t / 0.05)), 1), scale(sine(f, n), 0.6)), env(n, 0.002, 0.16, 0.2, 0.04)); },
    };
    const metal = (n) => {
      const o = new Float64Array(n);
      for (const fr of [205.3, 304.4, 369.6, 522.7, 540, 800]) { const s = square(fr * 1.7, n); for (let i = 0; i < n; i++) o[i] += s[i] / 6; }
      return o;
    };
    const DR = {
      kick: (kit) => {
        const tau = { punchy: 0.2, house: 0.24, gated: 0.22, clean: 0.16, lofi: 0.13, soft: 0.12, minimal: 0.1, trap: 0.2, orch: 0.3 }[kit] ?? 0.18, n = len(tau * 2.5);
        const s = sine(arr(n, (t) => (kit === "orch" ? 38 : 46) + 120 * Math.exp(-t / 0.032) + 500 * Math.exp(-t / 0.003)), n);
        const o = arr(n, (t, i) => Math.tanh(2 * s[i] * Math.exp(-t / tau)));
        return kit === "lofi" || kit === "soft" ? svf(o, 1800) : o;
      },
      snare: (kit) => {
        const n = len(kit === "gated" ? 0.32 : 0.2), nz = svf(svf(wn(n), 1500, 0.7, 2), kit === "lofi" ? 5000 : 9000);
        return arr(n, (t, i) => (Math.sin(TAU * 185 * t) + 0.6 * Math.sin(TAU * 330 * t)) * Math.exp(-t / 0.05) * 0.5
          + nz[i] * 0.8 * (kit === "gated" ? (t < 0.26 ? 0.75 * Math.exp(-t / 0.5) : 0) : Math.exp(-t / (kit === "lofi" ? 0.08 : 0.11))));
      },
      clap: () => {
        const n = len(0.3), nz = svf(svf(wn(n), 900, 0.7, 2), 3800);
        return arr(n, (t, i) => nz[i] * (t < 0.033 ? Math.exp(-(t % 0.011) / 0.004) : 0.8 * Math.exp(-(t - 0.033) / 0.1)));
      },
      hat: (open, kit) => {
        const n = len(open ? 0.35 : 0.06), m = svf(sum(scale(metal(n), 0.7), scale(wn(n), 0.4)), kit === "lofi" ? 6000 : 7500, 0.7, 2);
        return arr(n, (t, i) => m[i] * Math.exp(-t / (open ? 0.12 : 0.018)));
      },
      shaker: () => { const n = len(0.08), s = svf(svf(wn(n), 4500, 0.7, 2), 10000); return arr(n, (t, i) => s[i] * Math.min(1, t / 0.012) * Math.exp(-t / 0.03)); },
      rim: () => arr(len(0.05), (t) => (Math.sin(TAU * 1700 * t) * 0.6 + Math.sin(TAU * 820 * t) * 0.4) * Math.exp(-t / 0.012)),
      tom: (f, tau = 0.22) => {
        const n = len(tau * 2), s = sine(arr(n, (t) => f * (1 + 0.6 * Math.exp(-t / 0.04))), n), nz = svf(wn(n), 1200);
        return arr(n, (t, i) => Math.tanh(1.5 * (s[i] * Math.exp(-t / tau) + nz[i] * 0.3 * Math.exp(-t / 0.02))));
      },
      crash: (dur = 1.6) => { const n = len(dur), m = svf(sum(scale(metal(n), 0.5), wn(n)), 4200, 0.7, 2); return arr(n, (t, i) => m[i] * Math.exp(-t / (dur * 0.35)) * Math.min(1, t / 0.003)); },
      boom: () => {
        const n = len(2.4), s = sine(arr(n, (t) => 32 + 60 * Math.exp(-t / 0.09)), n), nz = svf(wn(n), 260);
        return arr(n, (t, i) => Math.tanh(2.2 * (s[i] * Math.exp(-t / 0.9) + nz[i] * 1.2 * Math.exp(-t / 0.25))));
      },
      riser: (dur) => {
        const n = len(dur), nz = svf(wn(n), arr(n, (t) => 300 * 30 ** (t / dur)), 2.2, 1), tone = saw(arr(n, (t) => 110 * 8 ** (t / dur)), n);
        return arr(n, (t, i) => (nz[i] * 0.9 + tone[i] * 0.08) * (t / dur) ** 2);
      },
      crackle: (dur) => {
        const n = len(dur), o = svf(wn(n), 2500);
        for (let i = 0; i < n; i++) o[i] *= 0.06;
        for (let i = 0; i < n; i += 1 + Math.floor(mr() * SR * 0.12)) { const a = (mr() * 2 - 1) * 0.7; for (let j = 0; j < 30 && i + j < n; j++) o[i + j] += a * Math.exp(-j / 6); }
        return o;
      },
    };
    return { INST, BASS, DR, arr, random: () => mr(), reseed: (seed) => { mr = makeRng(seed); } };
  }

  return { createInstruments };
});
