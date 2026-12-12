"use strict";
// SWARM — a 64-second study of particle systems: galaxy spiral, flow field, constellation network, word formation, 3D swarm, burst and reform.

const meta = {
  key: "swarm-particles", title: "SWARM / Particle systems in motion", category: "Master prompts", format: "16:9",
  summary: "A 64-second particle showcase: one seed light becomes a 140-particle spiral galaxy, streams through a flow field with comet trails, links into a drifting constellation network with live connectors, converges into the word SWARM, orbits as a 3D glass-and-gas swarm, then bursts and reforms into a ring for the end card.",
  tags: ["Particles", "Generative", "Connectors", "3D", "Glass", "Gas", "64 s"],
  music: { style: "cinematic-tech" },
};
const SCENES = [
  { id: "seed", name: "Seed to galaxy", duration: 10, label: "01 · SEED", title: "One point of light." },
  { id: "flow", name: "Flow field", duration: 12, label: "02 · FLOW", title: "It learns to move together." },
  { id: "net", name: "Constellation network", duration: 12, label: "03 · CONNECT", title: "Every particle knows its neighbours." },
  { id: "word", name: "Formation", duration: 12, label: "04 · FORM", title: "" },
  { id: "orbit", name: "3D swarm", duration: 10, label: "05 · DEPTH", title: "Then it takes up space." },
  { id: "burst", name: "Burst and reform", duration: 8, label: "06 · REFORM", title: "" },
];

function build(L) {
  const { K, S, rng, rect, circle, text, line, timeline, wordCells, lerp, smooth, clamp, accents } = L;
  const tl = timeline(SCENES), R = rng(4096);
  const W = 1920, H = 1080, CX = 960, CY = 540;
  const COLS = ["#64ffda", "#40c4ff", "#b388ff", "#ff80ab", "#ffe57f"];
  const NK = 26; // keys per particle track
  const hud = (sc, si, count) => [
    ...accents(sc.duration, { a: "$secondary", b: "$accent", focus: [CX, CY], T0: sc.start, op: 0.9, skip: ["scan", "chevrons"] }),
    text("label", "Chapter label", { text: sc.label, x: 96, y: 70, width: 600, height: 30, fontSize: 22, fill: "$secondary", fontFamily: "mono", enter: "fade", start: 0.2 }),
    ...(sc.title ? [text("title", "Chapter title", { text: sc.title, x: 96, y: 108, width: 1200, height: 60, fontSize: 48, fontWeight: 800, fill: "$text", enter: "rise", enterDuration: 0.9, start: 0.5, end: sc.duration - 0.4, exitDuration: 0.4,
      shadowBlur: 24, shadowY: 0, shadowColor: "#000000aa" })] : []),
    { id: "count", name: "Particle counter", type: "counter", enter: "none", x: 1480, y: 70, width: 344, height: 40, fontSize: 30, fontWeight: 800, fill: "$text", align: "right", suffix: " particles",
      valueFrom: si === 0 ? 1 : count, valueTo: count, decimals: 0, tracks: [K("progress", [[0, 0], [Math.min(sc.duration, si === 0 ? 4 : 1), 1, "easeOut"]])] },
    line("railBase", "Progress rail track", { x: 96, y: 1030, x2: W - 96, y2: 1030, stroke: "#ffffff1f", strokeWidth: 3 }),
    line("rail", "Progress rail", { x: 96, y: 1030, x2: W - 96, y2: 1030, stroke: "$secondary", strokeWidth: 3, tracks: [K("progress", [[0, sc.start / 64], [sc.duration, sc.end / 64]])] }),
  ];
  // Deep-space backdrop shared by all scenes: 70 faint stars + 4 nebula clouds drifting.
  const stars = Array.from({ length: 70 }, () => ({ x: R.range(0, W), y: R.range(0, H), s: R.range(1.5, 3.5), ph: R.range(0, 6) }));
  const nebula = Array.from({ length: 4 }, (_, i) => ({ x: R.range(-200, W - 600), y: R.range(-100, H - 500), s: R.range(600, 900), col: COLS[i + 1] }));
  const backdrop = (sc) => {
    const d = sc.duration, G = (t) => sc.start + t;
    return [...nebula.map((n, i) => circle(`neb${i}`, `Nebula ${i}`, { x: n.x, y: n.y, width: n.s, height: n.s, fill: n.col, tracks: [S("x", (t) => n.x + 12 * G(t), 0, d, 4), S("opacity", (t) => 0.022 + 0.012 * Math.sin(G(t) * 0.3 + i), 0, d, 12)] })),
      ...stars.map((s, i) => circle(`bgStar${i}`, `Background star ${i}`, { x: s.x, y: s.y, width: s.s, height: s.s, fill: "#ffffff", tracks: [S("opacity", (t) => 0.15 + 0.35 * Math.abs(Math.sin(G(t) * 0.9 + s.ph)), 0, d, 16)] }))];
  };
  const particle = (id, name, fx, fy, d, { size = 8, col, op = null, glow = true, start = 0 } = {}) => circle(id, name, { x: fx(0) - size / 2, y: fy(0) - size / 2, width: size, height: size, fill: col, start,
    ...(glow ? { shadowBlur: 12, shadowY: 0, shadowColor: col } : {}),
    tracks: [S("x", (t) => fx(t) - size / 2, 0, d, NK), S("y", (t) => fy(t) - size / 2, 0, d, NK), op ? S("opacity", op, 0, d, NK) : null] });
  const scenes = [];

  // 1. Seed → galaxy: a single seed pulses, then 140 particles unspool into a rotating two-armed spiral.
  {
    const sc = tl[0], d = sc.duration, Ls = [...backdrop(sc)];
    Ls.push(circle("seed", "Seed light", { x: CX - 20, y: CY - 20, width: 40, height: 40, fill: "#ffffff", shadowBlur: 50, shadowY: 0, shadowColor: "#64ffda",
      tracks: [K("scale", [[0, 0.2], [0.8, 1.4, "easeOut"], [1.2, 0.9], [1.6, 1.6, "easeOut"], [2, 1], [d, 1.2]])] }));
    for (let i = 0; i < 140; i++) {
      const arm = i % 2, k = i / 140, born = 1.6 + k * 2.4, r0 = 40 + k * 640, a0 = arm * Math.PI + k * 7;
      const grow = (t) => smooth((t - born) / 1.2), ang = (t) => a0 + t * (0.35 + 0.4 * (1 - k)), rad = (t) => r0 * grow(t);
      Ls.push(particle(`p${i}`, `Galaxy particle ${i}`, (t) => CX + Math.cos(ang(t)) * rad(t), (t) => CY + Math.sin(ang(t)) * rad(t) * 0.55, d,
        { size: 4 + (1 - k) * 8, col: COLS[i % 5], op: (t) => (t < born ? 0 : 0.35 + 0.65 * (1 - k)) }));
    }
    Ls.push(...hud(sc, 0, 140));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "$background", color2: "#0a1430" }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1.3 }, { t: 4, zoom: 1, ease: "easeOut" }, { t: d, zoom: 0.96, ease: "linear" }] } });
  }

  // 2. Flow field: 150 particles stream left→right along a curl-like field; each leads a 3-segment comet trail.
  {
    const sc = tl[1], d = sc.duration, Ls = [...backdrop(sc)];
    const field = (x, y, t) => Math.sin(x / 260 + t * 0.6) * 1.1 + Math.cos(y / 180 - t * 0.4) * 0.7;
    for (let i = 0; i < 150; i++) {
      const y0 = 150 + (i / 150) * 780 + R.range(-20, 20), v = R.range(180, 320), x0 = R.range(-400, W), col = COLS[i % 5];
      const fx = (t) => ((x0 + v * t + 400) % (W + 600)) - 300, fy = (t) => y0 + 90 * field(fx(t), y0, t);
      Ls.push(particle(`f${i}`, `Flow particle ${i}`, fx, fy, d, { size: 10, col, glow: i % 3 === 0 }));
      if (i % 3 === 0) Ls.push(particle(`ft${i}`, `Comet trail ${i}`, (t) => fx(t) - 22, (t) => fy(t - 0.08), d, { size: 5, col, glow: false, op: () => 0.45 }));
    }
    for (let k = 0; k < 6; k++) Ls.push(line(`stream${k}`, `Flow guide ${k}`, { x: 0, y: 200 + k * 140, x2: W, y2: 200 + k * 140, stroke: "#ffffff", strokeWidth: 1, dash: "4 18", opacity: 0.06 }));
    Ls.push(...hud(sc, 1, 200));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "linear", color: "$background", color2: "#071a2b", angle: 0 }, layers: Ls });
  }

  // 3. Constellation network: 36 drifting nodes; 48 connectors with travelling particles link near neighbours; pulses ripple out.
  {
    const sc = tl[2], d = sc.duration, Ls = [...backdrop(sc)];
    const nodes = Array.from({ length: 36 }, (_, i) => ({ x: 180 + (i % 9) * 195 + R.range(-60, 60), y: 260 + Math.floor(i / 9) * 190 + R.range(-50, 50), ax: R.range(20, 50), ph: R.range(0, 6) }));
    const pos = (n, t) => [n.x + n.ax * Math.sin(t * 0.5 + n.ph), n.y + n.ax * 0.6 * Math.cos(t * 0.4 + n.ph)];
    const pairs = [];
    nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 240 && pairs.length < 48) pairs.push([i, j]); }));
    pairs.forEach(([i, j], k) => Ls.push(line(`link${k}`, `Network link ${k}`, { from: `node${i}`, to: `node${j}`, fromAnchor: "center", toAnchor: "center", stroke: COLS[k % 5], strokeWidth: 1.5, opacity: 0.55,
      particles: k % 3 === 0 ? 2 : 0, start: 0.4 + k * 0.08, tracks: [K("progress", [[0.4 + k * 0.08, 0], [1 + k * 0.08, 1, "easeOut"]])] })));
    nodes.forEach((n, i) => {
      Ls.push(circle(`node${i}`, `Network node ${i}`, { x: n.x - 8, y: n.y - 8, width: 16, height: 16, fill: COLS[i % 5], shadowBlur: 16, shadowY: 0, shadowColor: COLS[i % 5],
        tracks: [S("x", (t) => pos(n, t)[0] - 8, 0, d, NK), S("y", (t) => pos(n, t)[1] - 8, 0, d, NK), S("scale", (t) => 1 + 0.4 * Math.max(0, Math.sin(t * 2.4 - Math.hypot(n.x - CX, n.y - CY) / 160)), 0, d, 48)] }));
    });
    for (let r = 0; r < 3; r++) { const t0 = 2 + r * 3; Ls.push(circle(`ripple${r}`, `Signal ripple ${r}`, { x: CX - 60, y: CY - 60, width: 120, height: 120, fill: "none", stroke: "$secondary", strokeWidth: 2, start: t0, end: t0 + 2.6,
      tracks: [K("scale", [[t0, 0.3], [t0 + 2.6, 9, "easeOut"]]), K("opacity", [[t0, 0.45], [t0 + 2.6, 0]])] })); }
    Ls.push(...hud(sc, 2, 36));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "$background", color2: "#0b1d33" }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1 }, { t: d, zoom: 1.08, ease: "linear" }] } });
  }

  // 4. Formation: 80 scattered particles converge (staggered, easeInOut) into the pixel word SWARM, hold, ripple as a wave, then scatter upward.
  {
    const sc = tl[3], d = sc.duration, Ls = [...backdrop(sc)];
    const targets = wordCells("SWARM", 44, CX, CY - 20);
    targets.forEach(([tx, ty], i) => {
      const sx = R.range(0, W), sy = R.range(0, H), t0 = 0.4 + (i / targets.length) * 1.6, t1 = t0 + 2.2, wave = (t) => (t > 5 && t < 9 ? 8 * Math.sin((t - 5) * 5 - tx / 120) : 0);
      const fx = (t) => (t < t0 ? sx : t < t1 ? lerp(sx, tx, smooth((t - t0) / 2.2)) : t < 9.5 ? tx : lerp(tx, tx + (tx - CX) * 0.4, smooth((t - 9.5) / 2)));
      const fy = (t) => (t < t0 ? sy : t < t1 ? lerp(sy, ty, smooth((t - t0) / 2.2)) : t < 9.5 ? ty + wave(t) : lerp(ty, ty - 900, smooth((t - 9.5) / 2.2)));
      Ls.push(particle(`w${i}`, `Formation particle ${i}`, fx, fy, d, { size: 30, col: COLS[i % 5], op: (t) => (t > 11 ? 1 - (t - 11) : 1) }));
    });
    Ls.push(text("formCaption", "Formation caption", { text: `${targets.length} particles · one shape`, x: 0, y: 840, width: W, height: 40, fontSize: 30, fill: "$muted", align: "center", fontFamily: "mono", start: 3.6, end: 9.6, enter: "rise", exitDuration: 0.4 }));
    Ls.push(...hud(sc, 3, targets.length));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "$background", color2: "#1a1238" }, layers: Ls,
      components: [{ use: "sparkles", id: "formSpark", area: [460, 330, 1000, 300], at: 3, count: 12, colors: ["#ffffff", "#64ffda", "#ffe57f"], size: 26 }] });
  }

  // 5. 3D swarm: 34 glass/gas/metal spheres orbit on tilted rings inside a scene3d; 2D sparks drift in front.
  {
    const sc = tl[4], d = sc.duration, Ls = [...backdrop(sc)];
    const objs = [{ id: "core", geometry: "sphere", material: "glass", color: "#b388ff", scaleX: 0.9, scaleY: 0.9, scaleZ: 0.9, tracks: [K("scaleX", [[0, 0.8], [1, 1], [2, 0.8]], { loop: true }), K("scaleY", [[0, 0.8], [1, 1], [2, 0.8]], { loop: true }), K("scaleZ", [[0, 0.8], [1, 1], [2, 0.8]], { loop: true })] },
      { id: "coreGas", geometry: "sphere", material: "gas", color: "#64ffda", scaleX: 1.6, scaleY: 1.6, scaleZ: 1.6, opacity: 0.5, speed: 0.4 }];
    for (let i = 0; i < 32; i++) {
      const ring = i % 3, r = 1.8 + ring * 0.8, tilt = [0.2, -0.5, 0.9][ring], ph = (i / 32) * Math.PI * 2 * 3, w = 0.8 - ring * 0.18, mat = ["glass", "liquidMetal", "gas"][i % 3];
      const P = (t) => { const a = ph + t * w; return [Math.cos(a) * r, Math.sin(a) * r * Math.sin(tilt), Math.sin(a) * r * Math.cos(tilt)]; };
      objs.push({ id: `orb${i}`, geometry: "sphere", material: mat, color: COLS[i % 5], scaleX: 0.22, scaleY: 0.22, scaleZ: 0.22, ...(mat === "gas" ? { opacity: 0.8 } : {}),
        tracks: [S("x", (t) => P(t)[0], 0, d, NK), S("y", (t) => P(t)[1], 0, d, NK), S("z", (t) => P(t)[2], 0, d, NK)] });
    }
    for (let k = 0; k < 40; k++) { const x = R.range(0, W), y = R.range(0, H), v = R.range(40, 120); Ls.push(circle(`spark${k}`, `Foreground spark ${k}`, { x, y, width: 5, height: 5, fill: COLS[k % 5],
      tracks: [K("x", [[0, x], [d, x - v * d]]), S("opacity", (t) => 0.3 + 0.6 * Math.abs(Math.sin(t * 2 + k)), 0, d, 20)] })); }
    Ls.push(...hud(sc, 4, 34 + 40));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "$background", color2: "#120d2b" },
      backLayers: [{ id: "swarm3d", name: "3D swarm", type: "scene3d", x: 160, y: 40, width: 1600, height: 1000, ground: false, mirror: false, fov: 40, lightIntensity: 4, lightColor: "#ffffff",
        cameraDistance: 9, cameraAzimuth: 0, cameraElevation: 14, tracks: [K("cameraAzimuth", [[0, -30], [d, 60, "easeInOut"]]), K("cameraDistance", [[0, 10], [d, 7.6, "easeInOut"]]), K("cameraElevation", [[0, 24], [d, 8]])], objects: objs }],
      layers: Ls });
  }

  // 6. Burst & reform: 120 particles explode from the centre, slow, then reform into a ring that frames the end card.
  {
    const sc = tl[5], d = sc.duration, Ls = [...backdrop(sc)];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2, far = R.range(500, 1100), ex = CX + Math.cos(a + R.range(-0.3, 0.3)) * far, ey = CY + Math.sin(a + R.range(-0.3, 0.3)) * far * 0.6;
      const rx = CX + Math.cos(a) * 420, ry = CY + Math.sin(a) * 420 * 0.62;
      const fx = (t) => (t < 1.6 ? lerp(CX, ex, 1 - (1 - t / 1.6) ** 3) : t < 3.6 ? lerp(ex, rx, smooth((t - 1.6) / 2)) : rx + 8 * Math.sin(t * 3 + i));
      const fy = (t) => (t < 1.6 ? lerp(CY, ey, 1 - (1 - t / 1.6) ** 3) : t < 3.6 ? lerp(ey, ry, smooth((t - 1.6) / 2)) : ry + 8 * Math.cos(t * 3 + i));
      Ls.push(particle(`b${i}`, `Burst particle ${i}`, fx, fy, d, { size: 10, col: COLS[i % 5], glow: i % 2 === 0 }));
    }
    Ls.push(...hud(sc, 5, 120));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "$background", color2: "#0a1a2e" }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1.1 }, { t: 0.5, zoom: 1, ease: "easeOut" }], shakes: [{ t: 0, dur: 0.5, amp: 18 }] },
      components: [{ use: "flash", id: "burstFlash", at: 0, dur: 0.4, color: "#ffffff", opacity: 0.8 },
        { use: "ctaFinale", id: "end", brand: "SWARM", tagline: "Particles, choreographed.", cta: "Original generative study · made with Motion Forge", at: 3.6, color: "$text", accent: "$secondary",
          brandAt: [960, 500], taglineAt: [960, 610], ctaAt: [960, 960], sparkles: false }] });
  }

  return {
    name: meta.title, format: "16:9", seed: 4096, volume: 0.9,
    palette: { label: "Deep space (Material Teal A200, Light Blue A200, Deep Purple A100, Pink A100, Amber A100)", background: "#05070f", surface: "#0e1424", accent: "#b388ff", secondary: "#64ffda", text: "#f5f7fb", muted: "#90a4ae", line: "#263238", glow: "#64ffda", highlight: "#ffe57f" },
    sounds: [
      { time: 0.2, sound: "hum", duration: 1.6 }, { time: 0.8, sound: "chime", note: 84 }, { time: 1.6, sound: "whooshUp", duration: 2.4 },
      { time: tl[1].start, sound: "whoosh", duration: 1.5 }, { time: tl[2].start, sound: "powerOn" }, ...[2, 5, 8].map((t) => ({ time: tl[2].start + t, sound: "chime", note: 91 })),
      { time: tl[3].start + 0.4, sound: "arpRiser", duration: 2 }, { time: tl[3].start + 2.8, sound: "logoHit" }, { time: tl[3].start + 9.5, sound: "whooshUp", duration: 1.5 },
      { time: tl[4].start, sound: "whoosh", duration: 2 }, { time: tl[5].start, sound: "explosion", gain: 0.8 }, { time: tl[5].start + 3.6, sound: "logoHit" },
    ],
    duck: [{ time: tl[5].start, depth: 0.5, length: 0.6 }],
    scenes,
  };
}

const brief = {
  concept: `Create **SWARM**, an original 64-second generative study that shows six distinct particle behaviours in one continuous story: a single seed of light becomes a galaxy, learns to flow, connects into a network, forms a word, takes on 3D depth, and finally bursts and reforms into a ring that frames the end card. Every particle path is a deterministic function of time (no randomness at render time); use a seeded random only to place them.`,
  deliverable: [
    "Six scenes: Seed to galaxy 10 s · Flow field 12 s · Constellation network 12 s · Formation 12 s · 3D swarm 10 s · Burst and reform 8 s.",
    "A shared deep-space backdrop in every scene (70 twinkling stars, 4 drifting nebula clouds), a chapter label, a live particle counter and a progress rail.",
    "Particles are small glowing circles (4–26 px) with a soft same-colour shadow glow; tracks sampled every ~0.4 s with linear easing so motion stays smooth.",
  ],
  paletteUse: { background: "space black", surface: "panels", accent: "violet core", secondary: "teal: labels, ripples, rail", text: "headlines", muted: "captions", line: "dividers", glow: "glow", highlight: "amber particles" },
  typography: [
    "Chapter label 22 px mono teal at (96, 70); chapter title 48 px extra-bold at (96, 108) rising in at 0.5 s and fading 0.4 s before the cut.",
    "Particle counter 30 px extra-bold, right-aligned top-right, counting the particles on screen.",
    "Formation scene uses the 5×7 pixel grid (36 px cells) as particle targets rather than a font.",
  ],
  layers: [
    ["Nebula ×4 + stars ×70", "slow drifting colour clouds at 5–7.5 % opacity and individually twinkling stars"],
    ["Seed light (scene 1)", "white core with teal glow pulsing on a heartbeat curve"],
    ["Galaxy particles ×140", "two arms; each particle is born 1.6–4 s in, grows to its radius (0 → 30–450 px) and orbits with differential speed (inner faster), flattened to 0.55 for perspective"],
    ["Flow particles ×150 + comet trails ×50", "advected left-to-right through a sine/cosine field, wrapping around; every third particle drags a fading trail"],
    ["Network nodes ×36 + links ×48", "nodes drift on Lissajous paths and pulse in a wave from the centre; links draw in one by one and every third streams particles; three signal ripples expand"],
    ["Formation particles (one per pixel cell)", "converge on staggered easeInOut paths into SWARM, hold, ripple as a travelling wave, then scatter upward"],
    ["3D swarm", "glass core breathing, a gas halo, 32 glass/liquid-metal/gas orbs on three tilted orbits; the camera orbits 90° and dollies in; 40 2D sparks drift across the front"],
    ["Burst particles ×120", "explode outward (easeOut cubic), slow, then reform on a 420 px ellipse that frames the end card and keeps shimmering"],
    ["HUD", "chapter label, title, particle counter, progress rail; end card with brand, tagline and credit"],
  ],
  beats: [
    "Seed pulses twice, then the galaxy unspools arm by arm while the camera eases out.",
    "Particles stream across the frame through the field; trails show direction.",
    "Links draw in, signal ripples pulse out three times, the camera pushes in slowly.",
    "Particles converge into SWARM by ~4.2 s, ripple 5–9 s, scatter up at 9.5 s.",
    "The 3D swarm orbits as the camera circles and approaches.",
    "Flash and burst at 0 s, reform by 3.6 s, end card slams in.",
  ],
  motion: [
    "Use deterministic path functions (polar spirals, flow fields, Lissajous, lerps) and sample them; never hand-key hundreds of particles.",
    "Stagger births and convergences (0.01–0.02 s per particle) so shapes build progressively.",
    "Keep each scene under 400 layers: about 150 particles + backdrop + HUD.",
  ],
  sound: [
    "A hum and chime as the seed wakes, a rising whoosh as the galaxy forms, a power-on and three chimes for the network ripples, an arp riser into the formation and a logo hit when it locks, an explosion on the burst and a final logo hit.",
  ],
  customise: [
    "Change the formation word: use any 5×7 block letters (extend the glyph table) or place targets on your logo's outline points.",
    "Recolour the five-colour cycle; keep at least one warm colour for contrast.",
    "Swap the 3D swarm's core for a device3D or productJar to turn it into a product reveal.",
  ],
};

module.exports = { meta, build, brief };
