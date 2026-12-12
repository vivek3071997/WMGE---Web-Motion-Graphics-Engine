/* Motion Forge soundtrack synthesiser - MIT. Dependency-free, deterministic music and SFX.
   Works in Node and the browser. A soundtrack is data only: timed cues naming built-in presets
   plus music sections - the original 8-bit chiptune groove or arranged styles (cinematic tech,
   synthwave, trailer, lo-fi, ...) with intro/build/drop/outro roles - and an optional user music
   bed whose audio is supplied at synthesis time (validated by MotionForge.validateSoundtrack). */
(function (root, factory) {
  const api = factory(typeof module === "object" && module.exports ? require("./engine.js") : root.MotionForge);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MotionSoundtrack = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
"use strict";
const SOUNDS = M.SOUNDS;
const validateSheet = (s) => M.validateSoundtrack(s);
const totalDuration = (p) => p.scenes.reduce((sum, s) => sum + s.duration, 0);

// ---- Music styles. Steps are 16ths in a 4/4 bar (0-15); chord degrees are semitones from the key. ----
// genres/mood/search feed the music director (src/music.js); the rest drives the arranger below.
const QUALITIES = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d7: [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14] };
const STYLES = {
  chiptune: { label: "Chiptune arcade", bpm: [110, 170, 132], energy: 0.85, brightness: 0.9,
    mood: ["playful", "retro", "bouncy"], genres: { gaming: 1, kids: 0.9, retro: 1, celebration: 0.4 },
    description: "8-bit square-wave groove with a hard arcade stop. Game intros, playful stings, pixel art.", search: "8-bit chiptune, retro arcade game" },
  "cinematic-tech": { label: "Cinematic tech", key: 57, prog: [[0, "m"], [-4, "M"], [3, "M"], [-2, "M"]], bars: 1, bpm: [100, 124, 112], swing: 0,
    kit: "punchy", kick: [0, 8, 10], snare: [4, 12], hat: [2, 6, 10, 14], hat16: true, bass: "pulse", harm: "pad", lead: "arp", leadInst: "pluck",
    leadPat: [0, 1, 2, 1, 3, 1, 2, 1], pump: 0.35, reverb: 0.32, bright: 0.65, impact: true, energy: 0.75, brightness: 0.55,
    mood: ["premium", "modern", "driving", "confident"], genres: { tech: 1, product: 1, gaming: 0.55, data: 0.45, corporate: 0.45, cinematic: 0.6, beauty: 0.3 },
    description: "Pulsing synth arps, wide pads, deep sub hits and risers. Product launches, tech reveals, feature tours.", search: "cinematic electronic, tech product launch, pulsing synth" },
  synthwave: { label: "Synthwave neon", key: 50, prog: [[0, "m"], [-2, "M"], [-4, "M"], [-2, "M"]], bars: 1, bpm: [92, 118, 104], swing: 0,
    kit: "gated", kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], bass: "octave16", harm: "pad", lead: "arp", leadInst: "square",
    leadPat: [0, 2, 1, 2, 0, 2, 3, 2], leadRate: 2, pump: 0.3, reverb: 0.42, bright: 0.75, impact: true, energy: 0.7, brightness: 0.6,
    mood: ["retro", "neon", "nostalgic", "night"], genres: { gaming: 1, retro: 1, tech: 0.6, fashion: 0.5, product: 0.4 },
    description: "80s gated drums, rolling octave bass and lush supersaw pads. Gaming hardware, neon looks, night city.", search: "synthwave, retrowave, 80s neon" },
  "epic-trailer": { label: "Epic trailer", key: 50, prog: [[0, "m"], [-4, "M"], [5, "m"], [7, "M"]], bars: 2, bpm: [76, 100, 88], swing: 0,
    kit: "orch", kick: [0, 10], snare: [], hat: [], toms: [0, 3, 6, 8, 11, 14], bass: "braam", harm: "strings", lead: "ostinato", leadInst: "stacc",
    leadPat: [0, 0, 2, 0, 1, 0, 2, 0], pump: 0, reverb: 0.5, bright: 0.55, impact: true, energy: 0.9, brightness: 0.35,
    mood: ["epic", "dramatic", "powerful", "dark"], genres: { cinematic: 1, gaming: 0.7, sport: 0.5, product: 0.35, tech: 0.3 },
    description: "Staccato string ostinatos, braams, taiko toms and booms. Trailers, big reveals, dramatic countdowns.", search: "epic trailer, hybrid orchestral, cinematic percussion" },
  "corporate-uplift": { label: "Corporate uplift", key: 60, prog: [[0, "M"], [7, "M"], [9, "m"], [5, "M"]], bars: 1, bpm: [104, 124, 116], swing: 0,
    kit: "clean", kick: [0, 8], snare: [4, 12], clap: true, hat: [2, 6, 10, 14], shaker: true, bass: "pluck", bassPat: [0, 3, 6, 8, 11, 14],
    harm: "piano", comp: [0, 6, 12], lead: "motif", leadInst: "marimba", leadPat: [0, -1, 2, -1, 1, -1, 2, 3], pump: 0.1, reverb: 0.25, bright: 0.8,
    impact: false, energy: 0.6, brightness: 0.85,
    mood: ["bright", "optimistic", "clean", "friendly"], genres: { corporate: 1, education: 0.8, data: 0.7, product: 0.5, celebration: 0.5, tech: 0.4 },
    description: "Bright piano, marimba plucks, claps and a light four-chord lift. Business results, explainers, onboarding.", search: "upbeat corporate, inspiring piano, positive business" },
  "lofi-chill": { label: "Lo-fi chill", key: 60, prog: [[2, "m7"], [7, "d7"], [0, "M7"], [9, "m7"]], bars: 1, bpm: [70, 90, 82], swing: 0.18,
    kit: "lofi", kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], bass: "sub", bassPat: [0, 7, 10], harm: "ep", comp: [0, 10],
    lead: "sparse", leadInst: "bell", density: 0.22, pump: 0, reverb: 0.3, bright: 0.4, crackle: true, impact: false, energy: 0.35, brightness: 0.3,
    mood: ["relaxed", "warm", "cosy", "laid-back"], genres: { food: 0.9, lifestyle: 1, education: 0.5, wellness: 0.5, travel: 0.4 },
    description: "Dusty swung drums, warm electric piano jazz chords and vinyl crackle. Recipes, vlogs, study, lifestyle.", search: "lofi hip hop, chill beats, jazzy" },
  "ambient-calm": { label: "Ambient calm", key: 53, prog: [[0, "M7"], [5, "add9"], [9, "m7"], [7, "sus4"]], bars: 2, bpm: [60, 80, 70], swing: 0,
    kit: "none", kick: [], snare: [], hat: [], bass: "sub", bassPat: [0], harm: "pad", lead: "sparse", leadInst: "bell", density: 0.12,
    pump: 0, reverb: 0.65, bright: 0.35, impact: false, energy: 0.2, brightness: 0.45,
    mood: ["calm", "airy", "gentle", "spacious"], genres: { wellness: 1, travel: 0.8, beauty: 0.7, education: 0.3, lifestyle: 0.5 },
    description: "Slow evolving pads, soft bells and a warm sub. Wellness, skincare, travel moods, meditation.", search: "ambient, calm piano pads, relaxing" },
  "edm-drop": { label: "EDM drop", key: 57, prog: [[-4, "M"], [-2, "M"], [0, "m"], [3, "M"]], bars: 1, bpm: [120, 128, 126], swing: 0,
    kit: "house", kick: [0, 4, 8, 12], snare: [4, 12], clap: true, hat: [2, 6, 10, 14], hatOpen: true, hat16: true, bass: "offbeat", harm: "stabs", comp: [0, 3, 6, 10, 12],
    lead: "arp", leadInst: "supersaw", leadPat: [0, 1, 2, 3, 2, 1, 2, 3], pump: 0.75, reverb: 0.3, bright: 0.85, impact: true, energy: 1, brightness: 0.8,
    mood: ["hype", "euphoric", "energetic", "party"], genres: { celebration: 1, sport: 0.7, gaming: 0.6, fashion: 0.5, product: 0.3 },
    description: "Four-on-the-floor, pumping supersaw stabs, risers and a big drop. Hype reels, celebrations, events.", search: "edm, future house, festival drop" },
  "hiphop-trap": { label: "Hip-hop trap", key: 53, prog: [[0, "m"], [-4, "M"], [-2, "M"], [-4, "M"]], bars: 2, bpm: [66, 80, 72], swing: 0,
    kit: "trap", kick: [0, 7, 10], snare: [4, 12], clap: true, hat: [0, 2, 4, 6, 8, 10, 12, 14], trapHats: true, bass: "808",
    harm: "pad", lead: "motif", leadInst: "bell", leadPat: [0, -1, -1, 2, -1, -1, 1, -1], pump: 0, reverb: 0.22, bright: 0.45, impact: true, energy: 0.7, brightness: 0.4,
    mood: ["urban", "bold", "dark", "swagger"], genres: { fashion: 1, sport: 0.8, urban: 1, gaming: 0.5, product: 0.35 },
    description: "Rolling hi-hats, gliding 808s and dark bells. Fashion, sneakers, sport, street culture.", search: "trap beat, hip hop instrumental, 808" },
  "acoustic-warm": { label: "Acoustic warm", key: 55, prog: [[0, "M"], [7, "M"], [9, "m"], [5, "M"]], bars: 1, bpm: [88, 112, 100], swing: 0.08,
    kit: "soft", kick: [0, 8], snare: [4, 12], hat: [], shaker: true, bass: "sub", bassPat: [0, 6, 8, 14], harm: "guitar", comp: [0, 3, 6, 8, 10, 12, 14],
    lead: "sparse", leadInst: "marimba", density: 0.15, pump: 0, reverb: 0.25, bright: 0.6, impact: false, energy: 0.5, brightness: 0.7,
    mood: ["warm", "natural", "honest", "homely"], genres: { food: 1, travel: 0.8, lifestyle: 0.9, kids: 0.5, celebration: 0.4, wellness: 0.4 },
    description: "Strummed guitar, claps and shaker with a gentle groove. Food, family, travel, handmade products.", search: "acoustic upbeat, folk guitar, happy ukulele" },
  "data-minimal": { label: "Minimal data pulse", key: 62, prog: [[0, "sus2"], [-4, "M7"], [5, "m7"], [-2, "sus4"]], bars: 1, bpm: [100, 120, 110], swing: 0,
    kit: "minimal", kick: [0, 8], snare: [], rim: [4, 12, 14], hat: [1, 3, 5, 7, 9, 11, 13, 15], bass: "pulse", harm: "pad", lead: "motif", leadInst: "sine",
    leadPat: [0, -1, -1, 2, -1, -1, 1, -1], pump: 0.2, reverb: 0.3, bright: 0.45, impact: false, energy: 0.45, brightness: 0.55,
    mood: ["focused", "clean", "analytical", "neutral"], genres: { data: 1, education: 0.8, tech: 0.6, corporate: 0.6 },
    description: "Clean sine plucks, ticking percussion and a soft pulse that stays out of the way of narration and numbers.", search: "minimal technology, data background, clean pulse" },
};
// Arrangement roles: level multipliers and behaviour for a section.
const ROLES = {
  intro: { drums: 0, bass: 0.7, harm: 1.3, lead: 0.7, energy: 0.4, cutoff: 0.6 },
  build: { drums: 0.85, bass: 0.8, harm: 0.9, lead: 0.7, energy: 0.6, cutoff: 0.6, build: true },
  main: { drums: 1, bass: 1, harm: 0.85, lead: 0.8, energy: 0.75, cutoff: 0.85 },
  drop: { drums: 1.1, bass: 1.1, harm: 1, lead: 1, energy: 1, cutoff: 1, impact: true },
  break: { drums: 0, bass: 0.6, harm: 1.3, lead: 0.8, energy: 0.35, cutoff: 0.55 },
  outro: { drums: 0, bass: 0.6, harm: 1, lead: 0.4, energy: 0.3, cutoff: 0.7, outro: true },
};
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

  // ---- arranged music styles (any section with a non-chiptune `style`) ----
  // Music uses its own seeded generator so switching style never changes the SFX.
  const makeRng = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
  // Freeverb-style stereo reverb (8 damped combs + 4 all-passes per channel).
  const reverb = (x, spread, size = 0.84, damp = 0.25) => {
    const sc = SR / 44100, y = new Float64Array(x.length);
    for (const c of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
      const D = Math.round((c + spread) * sc), buf = new Float64Array(D);
      let j = 0, f = 0;
      for (let i = 0; i < x.length; i++) { const o = buf[j]; f = o * (1 - damp) + f * damp; buf[j] = x[i] * 0.015 + f * size; y[i] += o; if (++j >= D) j = 0; }
    }
    for (const a of [556, 441, 341, 225]) {
      const D = Math.round((a + spread) * sc), buf = new Float64Array(D);
      let j = 0;
      for (let i = 0; i < y.length; i++) { const b = buf[j], v = y[i]; buf[j] = v + b * 0.5; y[i] = b - v; if (++j >= D) j = 0; }
    }
    return y;
  };

  const sections = sheet.music || [];
  const firstFrom = sections.length ? Math.min(...sections.map((m) => m.from)) : 0;
  const send = sections.some((m) => m.style && m.style !== "chiptune") ? bus() : null;
  const STYLED_GAIN = 1.35;
  // Renders one arranged section into music/send: harmony, bass, drums, lead and FX shaped by its role.
  function styledSection(m, idx) {
    const st = STYLES[m.style], R = ROLES[m.role || "main"], bpm = m.bpm || st.bpm[2];
    mr = makeRng(((sheet.seed ?? 1) * 7919 + idx * 104729 + 17) >>> 0);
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
          if (step % 2 || mr() > st.density * (0.6 + energy)) continue;
          id = Math.floor(mr() * 4); dur = s16 * 6;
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

  // ---- music sections: a C-G-Am-F chiptune groove on a 16th-note grid ----
  const CHORDS = [[48, [60, 64, 67]], [55, [59, 62, 67]], [57, [60, 64, 69]], [53, [57, 60, 65]]];
  sections.forEach((m, idx) => {
    if (m.style && m.style !== "chiptune") { styledSection(m, idx); return; }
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
  });
  if (send) {
    const wl = reverb(send[0], 0), wr = reverb(send[1], 23);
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
return { SOUNDS, STYLES, ROLES, QUALITIES, validateSheet, resolveSheet, totalDuration, synthesize, toWav };
});
