/* Motion Forge soundtrack: arranges one styled section (harmony, bass, drums, lead and effects). MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./styles.js"), require("./instruments.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/arranger"] = factory(parts["soundtrack/styles"], parts["soundtrack/instruments"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ STYLES, ROLES, QUALITIES }, { createInstruments }) {
  // music and send are stereo buses of N samples; firstFrom is where the first section starts.
  function createArranger({ sheet, dsp, N, music, send, firstFrom }) {
    const { SR, len, midi } = dsp;
    const { INST, BASS, DR, arr, random, reseed } = createInstruments(dsp);
    const STYLED_GAIN = 1.35;
    // Renders one arranged section into music/send: harmony, bass, drums, lead and FX shaped by its role.
    function styledSection(m, idx) {
      const st = STYLES[m.style], R = ROLES[m.role || "main"], bpm = m.bpm || st.bpm[2];
      reseed(((sheet.seed ?? 1) * 7919 + idx * 104729 + 17) >>> 0);
      const s16 = 60 / bpm / 4, barLen = s16 * 16, span = m.to - m.from, steps = Math.max(1, Math.round(span / s16));
      const energy = m.energy ?? R.energy, key = st.key + (m.transpose || 0), barOffset = Math.round((m.from - firstFrom) / barLen);
      const lv = { drums: (m.drums === false ? 0 : 1) * R.drums, bass: (m.bass ?? 1) * R.bass, harm: (m.pad ?? 1) * R.harm, lead: (m.lead ?? 1) * R.lead };
      const base = Math.round(m.from * SR), L = Math.max(1, Math.min(N - base, len(span + 3.5)));
      const sb = () => [new Float64Array(L), new Float64Array(L)];
      const dr = sb(), mel = sb(), snd = sb(), kicks = [], wet = st.reverb, g = 0.55 + 0.45 * energy;
      const put = (b, t, sig, gain, pan = 0, w = 0) => {
        if (t >= m.to - 1e-6 || !(gain > 0)) return;
        const go = (bb, gg) => {
          let i0 = Math.round(t * SR) - base, s0 = 0;
          if (i0 < 0) { s0 = -i0; i0 = 0; }
          const a = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4, gl = gg * Math.cos(a), gr = gg * Math.sin(a);
          for (let i = s0; i < sig.length && i0 + i - s0 < L; i++) { bb[0][i0 + i - s0] += sig[i] * gl; bb[1][i0 + i - s0] += sig[i] * gr; }
        };
        go(b, gain);
        if (w > 0) go(snd, gain * w);
      };
      const T = (k) => m.from + k * s16 + (k % 2 ? (st.swing || 0) * s16 : 0);
      const chordAt = (k) => (R.outro ? st.prog[0] : st.prog[Math.floor((barOffset + Math.floor(k / 16)) / st.bars) % st.prog.length]);
      const voice = ([deg, q], lo) => { let r = key + deg; while (r < lo) r += 12; while (r >= lo + 12) r -= 12; return QUALITIES[q].map((i) => r + i); };
      const bright = st.bright * (0.45 + 0.55 * R.cutoff) * (0.7 + 0.3 * energy);
      // Chord segments: st.bars bars each on the shared bar grid; an outro holds the tonic.
      const segs = [];
      for (let k0 = 0; k0 < steps;) {
        const k1 = R.outro ? steps : Math.min(steps, ((Math.floor((barOffset + Math.floor(k0 / 16)) / st.bars) + 1) * st.bars - barOffset) * 16);
        segs.push([k0, Math.max(k1, k0 + 1), chordAt(k0)]);
        k0 = Math.max(k1, k0 + 1);
      }
      const soft = R === ROLES.intro || R === ROLES.break || R.build || R.outro;

      if (lv.harm > 0 && st.harm !== "none") for (const [k0, k1, ch] of segs) {
        const notes = voice(ch, 55), d = (k1 - k0) * s16, t0 = T(k0);
        const harm = soft && st.harm === "stabs" ? "pad" : st.harm;
        if (harm === "pad" || harm === "strings") {
          const cA = 300 + 4200 * bright * (R.build ? 0.3 + 0.7 * k0 / steps : 1), cB = 300 + 4200 * bright * (R.build ? 0.3 + 0.7 * k1 / steps : 1);
          notes.forEach((nn, j) => {
            const cut = R.build ? arr(len(d + 0.6), (t) => cA + (cB - cA) * Math.min(1, t / d)) : cA;
            put(mel, t0, harm === "pad" ? INST.pad(midi(nn), d, cut, R.outro ? 0.05 : 0.3) : INST.strings(midi(nn), d, cut), 0.16 * lv.harm * g, (j - 1) * 0.35, wet);
          });
        } else {
          const comp = R.outro ? [0] : st.comp || [0], gain = { ep: 0.15, piano: 0.2, stabs: 0.12, guitar: 0.2 }[harm] ?? 0.15;
          const voices = harm === "guitar" ? [...notes, notes[0] + 12] : harm === "stabs" ? [...notes, notes[0] + 12] : notes;
          for (let k = k0; k < k1; k += 16) comp.forEach((c, ci) => {
            const kk = k + c;
            if (kk >= k1) return;
            const dd = R.outro ? span : ((comp[ci + 1] ?? 16) - c) * s16, up = harm === "guitar" && ci % 2 === 1;
            voices.forEach((nn, j) => {
              const f = midi(nn), t = T(kk) + (harm === "guitar" ? (up ? voices.length - 1 - j : j) * 0.011 : 0);
              const sig = harm === "ep" ? INST.ep(f, dd) : harm === "piano" ? INST.piano(f, dd) : harm === "guitar" ? INST.guitar(f, dd) : INST.supersaw(f, Math.min(dd, s16 * 2));
              put(mel, t, sig, gain * lv.harm * g * (up ? 0.7 : 1), (j / Math.max(1, voices.length - 1) - 0.5) * 0.6, wet);
            });
          });
        }
      }

      if (lv.bass > 0 && st.bass !== "none") for (const [k0, k1, ch] of segs) {
        const root = voice(ch, 33)[0], type = st.bass;
        if (type === "braam" || R.outro) {
          put(mel, T(k0), type === "braam" ? BASS.braam(midi(root), (k1 - k0) * s16) : BASS.sub(midi(root), (k1 - k0) * s16), (type === "braam" ? 0.3 : 0.38) * lv.bass, 0, wet * 0.3);
          continue;
        }
        const pat = type === "pulse" ? [0, 2, 4, 6, 8, 10, 12, 14] : type === "octave16" ? [...Array(16).keys()] : type === "offbeat" ? [2, 6, 10, 14] : type === "808" ? st.kick : st.bassPat || [0, 8];
        for (let k = k0; k < k1; k += 16) pat.forEach((p, pi) => {
          const kk = k + p;
          if (kk >= k1 || (R.build && kk / steps < 0.25 && type !== "sub")) return;
          let dd = (Math.min(k1 - k, pat[pi + 1] ?? 16) - p) * s16, note = root;
          if (type === "octave16") { dd = s16 * 0.9; if (p % 2) note += 12; }
          if (type === "pulse") { dd = s16 * 1.7; if (p % 8 === 6 && energy > 0.6) note += 12; }
          if (type === "offbeat") dd = s16 * 1.8;
          const inst = type === "808" ? BASS["808"] : type === "octave16" || type === "pulse" ? BASS.pulse : type === "offbeat" ? BASS.reese : type === "pluck" ? BASS.pluck : BASS.sub;
          const gain = { pulse: 0.3, octave16: 0.26, offbeat: 0.3, "808": 0.5, pluck: 0.34, sub: 0.42 }[type] ?? 0.35;
          put(type === "808" ? dr : mel, T(kk), inst(midi(note), dd), gain * lv.bass, 0);
        });
      }

      if (lv.drums > 0 && st.kit !== "none") {
        const kg = lv.drums * (0.7 + 0.3 * energy), kd = DR.kick(st.kit), sn = st.snare.length ? DR.snare(st.kit) : null, cl = st.clap ? DR.clap() : null;
        const hc = DR.hat(false, st.kit), ho = st.hatOpen ? DR.hat(true, st.kit) : null, sh = st.shaker ? DR.shaker() : null, rim = st.rim ? DR.rim() : null;
        const toms = st.toms ? [DR.tom(95), DR.tom(130), DR.tom(70)] : null, taiko = st.toms ? DR.tom(52, 0.45) : null, roll = sn || cl || rim || hc;
        const on = (list, step) => !!list && list.includes(step);
        for (let k = 0; k < steps; k++) {
          const step = k % 16, u = k / steps, t = T(k);
          if (R.build && k >= steps - 16 && steps >= 24) {
            const p = (k - (steps - 16)) / 16;
            for (let h = 0; h < (p >= 0.75 ? 2 : 1); h++) put(dr, t + (h * s16) / 2, roll, (0.12 + 0.4 * p) * kg, 0, wet * 0.6);
            continue;
          }
          if (on(st.kick, step) && (!R.build || u >= 0.25)) { put(dr, t, kd, (st.kit === "trap" ? 0.6 : 0.95) * kg, 0, 0.04); kicks.push(t); }
          if (on(st.snare, step) && (!R.build || u >= 0.5)) {
            if (sn) put(dr, t, sn, 0.5 * kg, 0, wet * (st.kit === "gated" ? 1.3 : 0.5));
            if (cl) put(dr, t, cl, 0.42 * kg, 0.05, wet * 0.6);
          }
          if (on(st.hat, step)) {
            put(dr, t, hc, (step % 4 === 2 ? 0.2 : 0.13) * kg, 0.25);
            if (st.trapHats && Math.floor(k / 16) % 2 === 1 && step >= 12) put(dr, t + s16 / 2, hc, 0.1 * kg, 0.3);
          } else if (st.hat16 && energy >= 0.8) put(dr, t, hc, 0.07 * kg, 0.25);
          if (ho && step % 4 === 2 && energy >= 0.7) put(dr, t, ho, 0.11 * kg, -0.2);
          if (sh) put(dr, t, sh, (step % 2 ? 0.1 : 0.06) * kg, -0.3);
          if (rim && on(st.rim, step)) put(dr, t, rim, 0.18 * kg, 0.2, wet * 0.5);
          if (toms && on(st.toms, step) && energy >= 0.55) put(dr, t, step % 8 === 0 ? taiko : toms[step % 3], (step % 8 === 0 ? 0.8 : 0.4) * kg, ((step % 5) - 2) * 0.2, wet * 0.5);
        }
      }

      if (lv.lead > 0 && st.lead !== "none") {
        const inst = INST[st.leadInst] || INST.pluck, rate = st.leadRate || 1, lo = st.lead === "ostinato" ? 50 : 67;
        const gain = { pluck: 0.13, square: 0.1, supersaw: 0.1, stacc: 0.16, sine: 0.16, bell: 0.09, marimba: 0.15 }[st.leadInst] ?? 0.12;
        for (let k = 0; k < steps; k++) {
          const step = k % 16, tones = voice(chordAt(k), lo), t = T(k);
          if (R.outro) { if (k === 0) put(mel, t, INST.bell(midi(tones[0] + 12)), 0.1 * lv.lead, 0, wet * 1.5); continue; }
          let id = -1, dur = s16 * rate * 0.9;
          if (st.lead === "arp" || st.lead === "ostinato") {
            if (step % rate || ((R === ROLES.intro || R === ROLES.break) && step % (rate * 2))) continue;
            id = st.leadPat[(k / rate) % st.leadPat.length];
          } else if (st.lead === "motif") {
            if (step % 2) continue;
            id = st.leadPat[(step / 2) % st.leadPat.length]; dur = s16 * 3;
          } else if (st.lead === "sparse") {
            if (step % 2 || random() > st.density * (0.6 + energy)) continue;
            id = Math.floor(random() * 4); dur = s16 * 6;
          }
          if (id < 0) continue;
          const note = tones[id % tones.length] + 12 * Math.floor(id / tones.length);
          put(mel, t, inst(midi(note), dur), gain * lv.lead * g, ((k % 4) - 1.5) * 0.25, wet * (st.leadInst === "bell" ? 1.4 : 0.8));
        }
      }

      // FX: booms on drops, crashes on arrivals, a riser into the next section, a final hit on the outro, vinyl dust.
      const drums = st.kit !== "none" && m.drums !== false;
      if (R.impact && st.impact) put(dr, m.from, DR.boom(), 0.55, 0, wet * 0.4);
      if (drums && (R.impact || m.role === "main" || m.role === undefined)) put(dr, m.from, DR.crash(), 0.16 * (R.impact ? 1.2 : 0.8), 0.15, wet * 0.5);
      if (R.outro && drums) { put(dr, m.from, DR.crash(2.4), 0.12, 0.1, wet); put(dr, m.from, DR.kick(st.kit), 0.8, 0); }
      if (R.build) { const d = Math.min(span, barLen * 2); put(dr, m.to - d, DR.riser(d), 0.2, 0, wet); }
      if (st.crackle) put(dr, m.from, DR.crackle(span), 0.6, 0);

      // Sidechain pump on everything but the drums.
      if (st.pump > 0 && kicks.length) {
        const depth = st.pump * Math.min(1, lv.drums), rel = (60 / bpm) * 0.18;
        let ki = 0;
        for (let i = 0; i < L; i++) {
          const t = (base + i) / SR;
          while (ki + 1 < kicks.length && kicks[ki + 1] <= t) ki++;
          if (kicks[ki] > t) continue;
          const dt = t - kicks[ki], gg = 1 - depth * Math.min(1, dt / 0.004) * Math.exp(-dt / rel);
          mel[0][i] *= gg; mel[1][i] *= gg;
        }
      }
      // Musical cut at `to` (25 ms); the reverb send keeps ringing naturally afterwards.
      const cut = Math.round(m.to * SR) - base, fade = len(0.025);
      for (const b of [dr, mel, snd]) for (let c = 0; c < 2; c++) for (let i = Math.max(0, cut); i < L; i++) b[c][i] *= i < cut + fade ? 1 - (i - cut) / fade : 0;
      for (let c = 0; c < 2; c++) for (let i = 0; i < L; i++) {
        music[c][base + i] += (dr[c][i] + mel[c][i]) * STYLED_GAIN;
        send[c][base + i] += snd[c][i] * STYLED_GAIN;
      }
    }

    return styledSection;
  }

  return { createArranger };
});
