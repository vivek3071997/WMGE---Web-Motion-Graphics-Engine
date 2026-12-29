/* Motion Forge soundtrack: the 8-bit groove, C-G-Am-F on a 16th-note grid. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/chiptune"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const CHORDS = [[48, [60, 64, 67]], [55, [59, 62, 67]], [57, [60, 64, 69]], [53, [57, 60, 65]]];
  // Adds one section to the music bus.
  function chiptuneSection(m, { dsp, effects, N, bus, add, music }) {
    const { len, mul, tri, midi, env, SR } = dsp;
    const { kick, snare, hat, pluck } = effects;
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

  return { chiptuneSection };
});
