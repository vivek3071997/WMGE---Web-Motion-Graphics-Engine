"use strict";
// PULSE — a 64-second beat-locked music visualiser at 120 bpm (one beat = 0.5 s, one bar = 2 s).
// Music sections are written to the bar grid, and every pulse in the picture is keyed to the same beat times.

const BPM = 120, BEAT = 60 / BPM;
const meta = {
  key: "pulse-visualizer", title: "PULSE / Beat-synced music visualiser", category: "Master prompts", format: "16:9",
  summary: "A 64-second EDM visualiser locked to 120 bpm: 32-band equaliser, a 48-spoke spectrum ring, a 3D speaker whose cone pumps on every kick, a waveform ribbon, kinetic lyric words on the bar, strobes and particle bursts on two drops, a beat counter and a breakdown with a filter sweep.",
  tags: ["Music", "Visualiser", "Beat-synced", "3D", "Particles", "EDM", "64 s"],
  music: { style: "edm-drop" },
};
const SCENES = [
  { id: "intro", name: "Intro", duration: 8, role: "intro", energy: 0.35, words: ["FEEL", "THE", "PULSE", "·"] },
  { id: "build1", name: "Build", duration: 8, role: "build", energy: 0.6, words: ["RISE", "RISE", "HIGHER", "NOW"] },
  { id: "drop1", name: "Drop", duration: 16, role: "drop", energy: 1, words: ["DROP", "MOVE", "JUMP", "LOUD", "DROP", "MOVE", "JUMP", "LOUD"] },
  { id: "break", name: "Breakdown", duration: 8, role: "break", energy: 0.3, words: ["BREATHE", "IN", "BREATHE", "OUT"] },
  { id: "build2", name: "Build again", duration: 6, role: "build", energy: 0.7, words: ["ONE", "MORE", "TIME"] },
  { id: "drop2", name: "Final drop", duration: 14, role: "drop", energy: 1, words: ["PULSE", "PULSE", "ALL", "NIGHT", "LONG", "PULSE", "PULSE"] },
  { id: "outro", name: "Outro", duration: 4, role: "outro", energy: 0.3, words: [] },
];

function build(L) {
  const { K, S, rng, rect, circle, text, path, line, group, timeline, clamp, accents } = L;
  const tl = timeline(SCENES), R = rng(120);
  const W = 1920, H = 1080, CX = 960, CY = 470;
  const COLS = ["#00e5ff", "#7c4dff", "#ff4081", "#ffd740"];
  const beats = (d) => Array.from({ length: Math.round(d / BEAT) }, (_, i) => i * BEAT);
  // Beat envelope: v at each beat time decaying to base in `decay` s.
  const pulse = (prop, d, base, peak, decay = 0.25, every = 1, offset = 0) => {
    const keys = [[0, base]];
    beats(d).forEach((t, i) => { if (i % every === offset % every && t + decay < d) keys.push([t, base], [t + 0.02, peak, "easeOut"], [t + decay, base, "easeOut"]); });
    return K(prop, keys.slice(0, 100));
  };
  const scenes = tl.map((sc, si) => {
    const d = sc.duration, E = sc.energy, drop = sc.role === "drop", calm = sc.role === "break" || sc.role === "outro" || sc.role === "intro", Ls = [];
    const build = sc.role === "build";
    // Background: deep gradient panels pulsing on the kick (stronger in drops), a strobe on every other beat in drops.
    Ls.push(rect("bgPulse", "Background pulse", { x: 0, y: 0, width: W, height: H, radius: 0, fill: COLS[si % 4], opacity: 0, tracks: [pulse("opacity", d, 0, drop ? 0.16 : 0.06, 0.3)] }));
    if (drop) Ls.push(rect("strobe", "Strobe", { x: 0, y: 0, width: W, height: H, radius: 0, fill: "#ffffff", opacity: 0, tracks: [pulse("opacity", d, 0, 0.14, 0.08, 4, 0)] }));
    // Light beams sweeping on half-time.
    for (let i = 0; i < 8; i++) Ls.push(rect(`beam${i}`, `Light beam ${i}`, { x: 120 + i * 240, y: -300, width: 26, height: 1400, radius: 13, fill: COLS[i % 4],
      tracks: [S("rotation", (t) => (drop ? 28 : 12) * Math.sin((t / BEAT) * Math.PI / 4 + i), 0, d, Math.min(100, Math.round(d * 6))), S("opacity", (t) => (0.05 + 0.08 * E) * (0.6 + 0.4 * Math.abs(Math.sin(t * 2 + i))), 0, d, 40)] }));
    // 32-band equaliser along the bottom: each bar re-targets on every beat; height follows energy, builds ramp up.
    for (let b = 0; b < 32; b++) {
      const x = 96 + b * 54.5, keys = [];
      beats(d).forEach((t, i) => {
        const ramp = build ? 0.35 + 0.65 * (t / d) : 1, shape = 0.45 + 0.55 * Math.abs(Math.sin(b * 0.37 + i * 0.9)) * (b < 6 && i % 2 === 0 ? 1.3 : 1);
        const h = 18 + 240 * E * ramp * clamp(shape + R.range(-0.15, 0.15), 0.1, 1.2);
        keys.push([t, h, "easeOut"], [t + BEAT * 0.8, h * 0.45, "easeIn"]);
      });
      Ls.push(rect(`eq${b}`, `Equaliser band ${b}`, { x, y: 1000, width: 38, height: 20, radius: 6, fill: COLS[Math.floor(b / 8)], tracks: [K("height", keys.slice(0, 100)), K("y", keys.slice(0, 100).map(([t, h, e]) => [t, 1000 - h, e]))] }));
    }
    // Spectrum ring: 48 spokes inside a group that rotates; spokes stretch on the beat.
    Ls.push(group("ring", "Spectrum ring", { x: CX - 300, y: CY - 300, width: 600, height: 600, tracks: [S("rotation", (t) => (sc.start + t) * (drop ? 24 : 9), 0, d, 30), pulse("scale", d, 1, 1 + 0.08 * E, 0.3)] }));
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * 360, rad = (a * Math.PI) / 180, len = 40 + 120 * E * (0.4 + 0.6 * Math.abs(Math.sin(k * 0.5))), r = 230 + len / 2;
      // Each spoke is centred on the ring at radius r and rotated about its own centre, so it points outward.
      Ls.push({ ...rect(`spoke${k}`, `Spectrum spoke ${k}`, { x: 300 + Math.sin(rad) * r - 4, y: 300 - Math.cos(rad) * r - len / 2, width: 8, height: len, radius: 4, fill: COLS[k % 4], rotation: a,
        tracks: [pulse("opacity", d, 0.35, 1, 0.3, k % 2 ? 2 : 1, k % 2)] }), parentId: "ring" });
    }
    // Waveform ribbon: 64 dots whose y follows a travelling sine scaled by energy.
    for (let i = 0; i < 64; i++) Ls.push(circle(`wave${i}`, `Waveform dot ${i}`, { x: 96 + i * 27.5, y: 880, width: 8, height: 8, fill: "#ffffff",
      tracks: [S("y", (t) => 880 + 40 * E * Math.sin(i * 0.35 - t * 6) * Math.sin(i * 0.05 + 0.4), 0, d, Math.min(100, Math.round(d * 8))), S("opacity", (t) => 0.3 + 0.5 * E, 0, d, 2)] }));
    // Kinetic lyrics: one word per bar (2 s), slamming in on the downbeat.
    const words = sc.words, per = d / Math.max(1, words.length);
    words.forEach((wd, i) => {
      const t0 = i * per, t1 = Math.min(d, t0 + per - 0.05);
      Ls.push(text(`word${i}`, "Lyric word", { text: wd, x: 0, y: CY - 90, width: W, height: 180, fontSize: wd.length > 6 ? 130 : 170, fontWeight: 900, fill: "#ffffff", align: "center", start: t0, end: t1,
        shadowBlur: 40, shadowY: 0, shadowColor: COLS[i % 4], tracks: [K("scale", [[t0, drop ? 1.6 : 1.25], [t0 + 0.12, 0.95, "easeIn"], [t0 + 0.25, 1, "easeOut"], [t1, drop ? 1.08 : 1.03]]), K("opacity", [[t0, 0], [t0 + 0.05, 1], [t1 - 0.15, 1], [t1, 0]])] }));
    });
    // Drop particle bursts on every bar downbeat; floating motes otherwise.
    if (drop) for (let bar = 0; bar < d / 2; bar++) for (let k = 0; k < 6; k++) {
      const t0 = bar * 2, a = ((k + bar * 0.5) / 6) * Math.PI * 2, id = `burst${bar}x${k}`;
      Ls.push(circle(id, `Burst particle ${k}`, { x: CX, y: CY, width: 16, height: 16, fill: COLS[(k + bar) % 4], start: t0, end: Math.min(d, t0 + 1.2),
        tracks: [K("x", [[t0, CX], [t0 + 1.1, CX + Math.cos(a) * 760, "easeOut"]]), K("y", [[t0, CY], [t0 + 1.1, CY + Math.sin(a) * 420, "easeOut"]]), K("opacity", [[t0, 1], [t0 + 1.1, 0]])] }));
    }
    else for (let k = 0; k < 30; k++) { const x = R.range(0, W), y = R.range(100, 900), v = R.range(20, 60); Ls.push(circle(`mote${k}`, `Floating mote ${k}`, { x, y, width: 6, height: 6, fill: COLS[k % 4],
      tracks: [K("y", [[0, y], [d, y - v * d]]), S("opacity", (t) => 0.25 + 0.4 * Math.abs(Math.sin(t * 1.5 + k)), 0, d, 30)] })); }
    // Breakdown: filter-sweep arc; builds: a riser bar and snare-roll dots accelerating.
    if (sc.role === "break") Ls.push(path("sweep", "Filter sweep arc", { x: CX - 400, y: CY - 400, width: 800, height: 800, d: "M 400 20 A 380 380 0 1 1 399.9 20", fill: "none", stroke: "#7c4dff", strokeWidth: 6, enter: "draw", enterDuration: d - 0.5, start: 0.2 }));
    if (build) {
      Ls.push(rect("riser", "Riser meter", { x: 96, y: 160, width: 4, height: 18, radius: 9, fill: "#ffd740", tracks: [K("width", [[0, 4], [d, W - 192, "easeIn"]])] }));
      for (let k = 0; k < 16; k++) { const t = d * (1 - 0.5 ** ((k + 1) / 3)); Ls.push(circle(`roll${k}`, "Snare roll dot", { x: 96 + (t / d) * (W - 192), y: 200, width: 14, height: 14, fill: "#ff4081", start: t, enter: "scale", enterDuration: 0.1 })); }
    }
    Ls.push(...accents(d, { a: "#00e5ff", b: "#ff4081", focus: [CX, CY], T0: sc.start, only: ["brackets", "ruler", "timecode", "flare", "sweep", "chevrons", "scan"] }));
    // HUD: track title, BPM, bar/beat counters, section name, progress rail.
    Ls.push(text("track", "Track title", { text: "PULSE — original synthesised track", x: 96, y: 70, width: 900, height: 34, fontSize: 26, fill: "#ffffff", fontFamily: "mono" }));
    Ls.push(text("section", "Section name", { text: sc.name.toUpperCase(), x: 96, y: 108, width: 600, height: 30, fontSize: 22, fill: COLS[si % 4], fontFamily: "mono", enter: "slide", start: 0 }));
    Ls.push(text("bpm", "BPM readout", { text: `${BPM} BPM`, x: 1500, y: 70, width: 324, height: 34, fontSize: 26, fill: "#ffffff", fontFamily: "mono", align: "right", tracks: [pulse("scale", d, 1, 1.12, 0.2)] }));
    Ls.push({ id: "barCount", name: "Bar counter", type: "counter", enter: "none", x: 1500, y: 108, width: 324, height: 30, fontSize: 22, fill: "#b0bec5", align: "right", prefix: "BAR ", decimals: 0,
      valueFrom: sc.start / 2 + 1, valueTo: sc.end / 2, tracks: [K("progress", [[0, 0], [d - 2, 1, "linear"]])] });
    for (let k = 0; k < 4; k++) Ls.push(circle(`beatDot${k}`, `Beat light ${k + 1}`, { x: 1720 + k * 28, y: 150, width: 18, height: 18, fill: k ? "#7c4dff" : "#ff4081", opacity: 0.25, tracks: [pulse("opacity", d, 0.25, 1, 0.4, 4, k)] }));
    Ls.push(line("rail", "Progress rail", { x: 96, y: 1050, x2: W - 96, y2: 1050, stroke: "#ffffff", strokeWidth: 3, tracks: [K("progress", [[0, sc.start / 64], [d, sc.end / 64]])] }));
    const back = [{ id: "speaker", name: "3D speaker", type: "scene3d", x: CX - 330, y: CY - 330, width: 660, height: 660, ground: false, fov: 35, lightIntensity: 4, lightColor: "#ffffff",
      cameraDistance: 6.5, cameraAzimuth: 0, cameraElevation: 6, tracks: [S("cameraAzimuth", (t) => 20 * Math.sin((sc.start + t) * 0.3), 0, d, 30)],
      objects: [
        { id: "cab", geometry: "box", color: "#14111f", roughness: 0.5, z: -0.6, scaleX: 2.6, scaleY: 2.6, scaleZ: 0.8 },
        { id: "rim", geometry: "torus", material: "liquidMetal", color: "#b0bec5", z: 0, scaleX: 1, scaleY: 1, scaleZ: 0.6 },
        { id: "cone", geometry: "cone", color: "#262234", roughness: 0.6, rotationX: -90, z: -0.15, scaleX: 1.7, scaleY: 0.5, scaleZ: 1.7, tracks: [pulse("scaleY", d, 0.5, 0.5 + 0.35 * E, 0.22)].filter(Boolean) },
        { id: "cap", geometry: "sphere", material: "liquidMetal", color: "#7c4dff", z: 0.15, scaleX: 0.45, scaleY: 0.45, scaleZ: 0.3, tracks: [pulse("z", d, 0.15, 0.15 + 0.25 * E, 0.22)].filter(Boolean) },
        { id: "glowRing", geometry: "torus", material: "gas", color: COLS[si % 4], z: 0.1, scaleX: 1.25, scaleY: 1.25, scaleZ: 0.3, opacity: 0.5, speed: 1 },
      ] }];
    return { id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05030c", color2: ["#120a2a", "#1a0d3a", "#2a0b3d", "#0b1a2a", "#1a0d3a", "#2a0b3d", "#0b0a18"][si] }, backLayers: back, layers: Ls,
      camera: drop ? { keys: [{ t: 0, zoom: 1.08 }, { t: 0.4, zoom: 1, ease: "easeOut" }, { t: d, zoom: 1.03, ease: "linear" }], shakes: [{ t: 0, dur: 0.5, amp: 18 }] } : undefined,
      components: si === SCENES.length - 1 ? [{ use: "ctaFinale", id: "end", brand: "PULSE", tagline: "Feel every beat.", cta: "Original track and visuals · made with Motion Forge", at: 0.1, color: "#ffffff", accent: "#00e5ff", brandAt: [960, 230], taglineAt: [960, 340], ctaAt: [960, 790], sparkles: false }]
        : drop ? [{ use: "flash", id: "dropFlash", at: 0, dur: 0.35, color: "#ffffff", opacity: 0.8 }] : [] };
  });
  return {
    name: meta.title, format: "16:9", seed: 120, volume: 0.95,
    palette: { label: "Club night (Material Cyan A400, Deep Purple A200, Pink A200, Amber A200)", background: "#05030c", surface: "#14111f", accent: "#7c4dff", secondary: "#00e5ff", text: "#ffffff", muted: "#b0bec5", line: "#311b92", glow: "#00e5ff", highlight: "#ffd740" },
    sounds: [
      { time: tl[1].start, sound: "whooshUp", duration: 1 }, { time: tl[2].start - 0.6, sound: "drumFill", duration: 0.6 }, { time: tl[2].start, sound: "logoHit" },
      { time: tl[3].start, sound: "whoosh", duration: 2 }, { time: tl[5].start - 0.6, sound: "drumFill", duration: 0.6 }, { time: tl[5].start, sound: "explosion", gain: 0.7 }, { time: tl[6].start + 0.1, sound: "logoHit" },
    ],
    duck: [{ time: tl[5].start, depth: 0.4, length: 0.4 }],
    scenes,
  };
}
// Bar-locked arrangement: one section per scene with the scene's role.
function music() {
  let t = 0;
  return SCENES.map((s) => { const m = { from: Math.max(0.05, t), to: t + s.duration, style: "edm-drop", role: s.role, bpm: BPM, energy: s.energy }; t += s.duration; return m; });
}

const brief = {
  concept: `Create **PULSE**, an original 64-second music visualiser for a synthesised EDM track at exactly ${BPM} bpm (beat = 0.5 s, bar = 2 s). Picture and sound share one clock: every flash, bar, spoke, cone pump and word lands on a beat. The structure is a classic club arrangement: intro, build, drop, breakdown, second build, final drop, outro, with visual intensity following the music's energy.`,
  deliverable: [
    "Seven scenes on the bar grid: Intro 8 s · Build 8 s · Drop 16 s · Breakdown 8 s · Build again 6 s · Final drop 14 s · Outro 4 s (all multiples of 2 s).",
    "Music sections are written to the same grid (edm-drop style, roles intro/build/drop/break/build/drop/outro, energy 0.35 → 1 → 0.3 → 1 → 0.3); do not re-arrange them automatically.",
    "Beat envelopes: value jumps to its peak 0.02 s after the beat (easeOut) and decays over 0.2–0.4 s; strobes every 4th beat only in drops.",
  ],
  paletteUse: { background: "club black", surface: "speaker cabinet", accent: "violet", secondary: "cyan", text: "white type", muted: "HUD details", line: "dividers", glow: "glow", highlight: "amber riser" },
  typography: [
    "Kinetic lyric words 130–170 px black weight, centred at y ≈ 380, one word per bar; slam 1.25–1.6× → 0.95× → 1× in 0.25 s, coloured glow per word.",
    "HUD in monospace: track title 26 px top-left, section name 22 px under it, ‘120 BPM’ top-right pulsing on beats, bar counter and four beat lights (1-2-3-4) below.",
  ],
  layers: [
    ["Background pulse + strobe", "full-frame colour wash 6 % (16 % in drops) on every beat; white strobe on beat 1 of each bar in drops"],
    ["Light beams ×8", "sweeping ±12° (±28° in drops) on a 4-beat sine"],
    ["3D speaker", "cabinet, liquid-metal rim, cone that pumps (scaleY) and a dust cap that pushes out (z) on every beat, gas glow ring; camera sways ±20°"],
    ["Spectrum ring", "48 spokes in a group rotating 9°/s (24°/s in drops) and scaling 1 → 1.08 on beats; alternate spokes flash on alternate beats"],
    ["Equaliser ×32", "bottom bands, four colour groups; each band re-targets its height on every beat from the section energy and decays within the beat; builds ramp up"],
    ["Waveform ribbon ×64", "white dots following a travelling sine scaled by energy"],
    ["Kinetic lyrics", "one word per bar"],
    ["Particles", "6-particle radial bursts on every bar downbeat in drops; 30 floating motes elsewhere"],
    ["Build devices", "an amber riser meter filling across the build and a snare-roll of 16 dots accelerating toward the drop; a filter-sweep arc drawing through the breakdown"],
    ["HUD", "track title, section name, BPM, bar counter, beat lights, progress rail"],
  ],
  beats: SCENES.map((s) => `${s.role}: ${s.words.length ? s.words.join(" / ") : "end card (PULSE · Feel every beat.)"} · energy ${s.energy}`),
  motion: [
    "Lock everything to beats: compute beat times as i × 0.5 s inside each scene (scenes start on bar lines, so local beats are global beats).",
    "Drops add a 0.4 s zoom punch (1.08 → 1) and an 18 px shake on the first beat plus a white flash; breakdowns remove all shake.",
    "Never let the visual peak and the beat drift: generate both from the same BPM constant.",
  ],
  sound: [
    "Whoosh-up into the build, drum fills into each drop, a logo hit on drop 1, an explosion (music ducked 40 %) on the final drop, a whoosh into the breakdown and a logo hit on the outro.",
  ],
  customise: [
    "For your own track, set BPM to the track's tempo (the music creator measures it), keep scene lengths as whole bars, and render with --music-file so the audio is your song.",
    "Swap lyric words for your song's hook; keep one word per bar for readability.",
    "Recolour the four-colour cycle to your artwork; replace the speaker with an album cover image asset in the centre.",
  ],
};

module.exports = { meta, build, brief, music };
