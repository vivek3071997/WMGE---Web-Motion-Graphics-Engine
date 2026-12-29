/* Motion Forge soundtrack synthesiser - MIT. Dependency-free, deterministic music and SFX.
   Works in Node and the browser. A soundtrack is data only: timed cues naming built-in presets
   plus music sections - the original 8-bit chiptune groove or arranged styles (cinematic tech,
   synthwave, trailer, lo-fi, ...) with intro/build/drop/outro roles - and an optional user music
   bed whose audio is supplied at synthesis time (validated by MotionForge.validateSoundtrack).
   This file is the public API; the parts live in src/soundtrack/. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./engine.js"),
      require("./soundtrack/styles.js"),
      require("./soundtrack/dsp.js"),
      require("./soundtrack/effects.js"),
      require("./soundtrack/reverb.js"),
      require("./soundtrack/arranger.js"),
      require("./soundtrack/chiptune.js"),
      require("./soundtrack/wav.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    root.MotionSoundtrack = factory(
      root.MotionForge,
      parts["soundtrack/styles"],
      parts["soundtrack/dsp"],
      parts["soundtrack/effects"],
      parts["soundtrack/reverb"],
      parts["soundtrack/arranger"],
      parts["soundtrack/chiptune"],
      parts["soundtrack/wav"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (M, { STYLES, ROLES, QUALITIES }, { createDsp }, { createEffects }, { reverb }, { createArranger }, { chiptuneSection }, { toWav }) {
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
  // options.bed = {sampleRate, channels:[L, R]} supplies the audio for `sheet.bed` (a user's music file).
  function synthesize(input, options = {}) {
    const sheet = resolveSheet(input);
    if (!sheet) return null;
    const SR = sheet.sampleRate || 48000, N = Math.round(sheet.duration * SR);
    const dsp = createDsp(SR, (sheet.seed ?? 1) >>> 0), effects = createEffects(dsp);
    const { len } = dsp;
    // ---- buses ----
    const bus = () => [new Float64Array(N), new Float64Array(N)];
    const music = bus(), sfx = bus();
    const add = (b, t0, sig, gain = 1, pan = 0) => {
      let i0 = Math.round(t0 * SR), s0 = 0;
      if (i0 < 0) { s0 = -i0; i0 = 0; }
      const a = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4, gl = gain * Math.cos(a), gr = gain * Math.sin(a);
      for (let i = s0; i < sig.length && i0 + i - s0 < N; i++) { b[0][i0 + i - s0] += sig[i] * gl; b[1][i0 + i - s0] += sig[i] * gr; }
    };

    const sections = sheet.music || [];
    const firstFrom = sections.length ? Math.min(...sections.map((m) => m.from)) : 0;
    const send = sections.some((m) => m.style && m.style !== "chiptune") ? bus() : null;
    const styledSection = createArranger({ sheet, dsp, N, music, send, firstFrom });
    sections.forEach((m, idx) => {
      if (m.style && m.style !== "chiptune") styledSection(m, idx);
      else chiptuneSection(m, { dsp, effects, N, bus, add, music });
    });
    if (send) {
      const wl = reverb(send[0], SR, 0), wr = reverb(send[1], SR, 23);
      for (let i = 0; i < N; i++) { music[0][i] += wl[i] * 2.2; music[1][i] += wr[i] * 2.2; }
    }
    // A user-supplied music bed (resampled, trimmed, faded) joins the music bus, so ducking applies to it too.
    if (sheet.bed && options.bed && options.bed.channels && options.bed.channels.length) {
      const bd = options.bed, ratio = bd.sampleRate / SR, gain = sheet.bed.gain ?? 1, off = (sheet.bed.offset || 0) * bd.sampleRate;
      const i0 = Math.round((sheet.bed.from || 0) * SR), fi = len(sheet.bed.fadeIn ?? 0.3), fo = len(sheet.bed.fadeOut ?? 1.5);
      for (let c = 0; c < 2; c++) {
        const src = bd.channels[Math.min(c, bd.channels.length - 1)];
        for (let i = i0; i < N; i++) {
          const pos = off + (i - i0) * ratio, j = Math.floor(pos);
          if (j + 1 >= src.length) break;
          let g = gain * Math.min(1, (i - i0) / fi);
          if (N - i < fo) g *= (N - i) / fo;
          music[c][i] += (src[j] + (src[j + 1] - src[j]) * (pos - j)) * g;
        }
      }
    }

    for (const cue of [...(sheet.cues || [])].sort((a, b) => a.time - b.time)) {
      const target = cue.bus === "music" ? music : sfx;
      for (const part of effects.PRESETS[cue.sound](cue))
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

  return { SOUNDS, STYLES, ROLES, QUALITIES, validateSheet, resolveSheet, totalDuration, synthesize, toWav };
});
