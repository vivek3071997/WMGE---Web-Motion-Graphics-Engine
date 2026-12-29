/* Motion Forge soundtrack: the sound effects that cues can name. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/effects"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function createEffects(dsp) {
    const {
      len, tAxis, mul, sine, env, sum, scale, hp, nesNoise, noise, square, midi, tri, sweep, lp, ramp, uni,
    } = dsp;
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

    return { PRESETS, kick, snare, hat, pluck };
  }

  return { createEffects };
});
