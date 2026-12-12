"use strict";
// AURORA FJORD — a 64-second scenery time-lapse: night → blue hour → high summer → golden hour → aurora.
// The world (sky, sun, moon, ridges, light) is a function of global time, sampled into each scene, so the day flows across cuts.

const meta = {
  key: "aurora-fjord", title: "AURORA FJORD / One day in sixty-four seconds", category: "Master prompts", format: "16:9",
  summary: "A procedural scenery time-lapse: a fjord turns from star-lit night through mist, high summer and golden hour into a moving aurora. Sky colour, sun and moon arcs, parallax ridges, water, mist, birds, a sailing boat, chimney smoke and fireflies all run continuously across five scenes.",
  tags: ["Scenery", "Time-lapse", "Parallax", "Water", "Gas", "Particles", "Ambient music", "64 s"],
  music: { style: "ambient-calm" },
};

const W = 1920, H = 1080, HORIZON = 760;
const SCENES = [
  { id: "night", name: "Night watch", duration: 12, hour: [0.7, 4.8], label: "00:40 · NIGHT WATCH", title: "The fjord sleeps.", sub: "Stars wheel over still water; one lantern is still lit." },
  { id: "dawn", name: "Blue hour to sunrise", duration: 13, hour: [5, 9], label: "05:10 · BLUE HOUR", title: "Light arrives first on the water.", sub: "Mist lifts off the fjord as the sun clears the ridge." },
  { id: "day", name: "High summer day", duration: 13, hour: [10, 17], label: "12:00 · HIGH SUMMER", title: "Midday, in every direction.", sub: "Sea birds ride the thermals while the boat crosses the bay." },
  { id: "golden", name: "Golden hour", duration: 13, hour: [18, 22], label: "20:30 · GOLDEN HOUR", title: "Everything turns to amber.", sub: "Ridges flatten into silhouettes and the fireflies wake." },
  { id: "aurora", name: "Aurora night", duration: 13, hour: [22, 24], label: "23:55 · AURORA", title: "Then the sky begins to move.", sub: "Green curtains ripple above the water until dawn." },
];

function build(L) {
  const { K, S, C, rng, gradientAt, curveAt, mixHex, smooth, clamp, lerp, rect, circle, text, path, line, group, timeline } = L;
  const tl = timeline(SCENES), total = tl[tl.length - 1].end;
  const R = rng(1977);
  // ---- world as functions of global time T ----
  const SKY_TOP = [[0, "#050b1a"], [10, "#0a1430"], [16, "#2a3f7a"], [22, "#4f86cf"], [30, "#3b8ee0"], [40, "#3a6fb8"], [46, "#5a4b9a"], [50, "#2b1f55"], [55, "#071026"], [64, "#040a1a"]];
  const SKY_LOW = [[0, "#0d1f3f"], [10, "#1b2c5a"], [15, "#f08a5d"], [19, "#ffd29a"], [26, "#cfeaff"], [36, "#bfe4ff"], [42, "#ffbf73"], [48, "#ff7b5a"], [52, "#6a3f7a"], [56, "#0b2244"], [64, "#0a1d3c"]];
  const RIDGE = [
    [[0, "#0e1a33"], [16, "#5b6a9a"], [26, "#7da2c9"], [40, "#a07a8f"], [50, "#3a2a55"], [56, "#0b1730"], [64, "#0b1730"]],
    [[0, "#0a142a"], [16, "#3b4a78"], [26, "#4f7c8f"], [40, "#6b4a63"], [50, "#24193d"], [56, "#081226"], [64, "#081226"]],
    [[0, "#060d1d"], [16, "#222c4d"], [26, "#2f5546"], [40, "#3b2638"], [50, "#140d24"], [56, "#050b19"], [64, "#050b19"]],
  ];
  const night = (T) => curveAt([[0, 1], [12, 1], [17, 0], [49, 0], [55, 1], [64, 1]], T);
  const golden = (T) => curveAt([[36, 0], [42, 1], [50, 1], [54, 0]], T);
  const mistAt = (T) => curveAt([[0, 0.25], [12, 0.35], [17, 0.6], [24, 0.45], [30, 0.12], [44, 0.18], [52, 0.3], [64, 0.25]], T);
  const sunU = (T) => (T - 14) / 36;
  const sunPos = (T) => { const u = sunU(T); return [lerp(1500, 420, u), HORIZON - 590 * Math.sin(Math.PI * clamp(u))]; };
  const SUN_COLOUR = [[14, "#ff7a3d"], [20, "#ffd27a"], [30, "#fff6d8"], [44, "#ffc46b"], [50, "#ff5e3a"]];
  const moonPos = (T) => (T < 32 ? [lerp(1400, 1180, T / 16), lerp(210, HORIZON + 60, smooth(T / 16))] : [lerp(560, 760, (T - 52) / 12), lerp(HORIZON + 60, 230, smooth((T - 50) / 8))]);
  const aurora = (T) => curveAt([[48, 0], [53, 0.2], [56, 1], [64, 1]], T);
  const boatX = (T) => lerp(260, 1640, smooth((T - 10) / 52));

  // Precomputed procedural geometry. Ridges keep their points so props can sit exactly on a ridgeline.
  const ridge = (seed, base, amp, step) => {
    const r = rng(seed), pts = [];
    for (let x = 0; x <= 2600; x += step) pts.push([x, Math.round(base - amp * (0.35 + 0.65 * r()) - amp * 0.5 * Math.sin(x / 310 + seed))]);
    return { pts, d: `M 0 ${base} ${pts.map(([x, y]) => `L ${x} ${y}`).join(" ")} L 2600 600 L 0 600 Z` };
  };
  const RIDGE_GEO = [ridge(3, 420, 230, 70), ridge(7, 470, 190, 55), ridge(11, 520, 150, 45)], RIDGES = RIDGE_GEO.map((g) => g.d), RIDGE_Y = [300, 320, 340];
  const ridgeTop = (j, lx) => { const p = RIDGE_GEO[j].pts, i = Math.max(0, p.findIndex(([x]) => x >= lx)); return Math.min(p[i][1], p[Math.max(0, i - 1)][1]); };
  const CABIN_LOCAL = 1400, CABIN_Y = RIDGE_Y[2] + ridgeTop(2, CABIN_LOCAL + 60) - 96;
  const stars = Array.from({ length: 90 }, () => ({ x: R.range(30, W - 30), y: R.range(30, 560), s: R.range(2, 5.5), ph: R.range(0, 6.28), sp: R.range(1.2, 3.4) }));
  const clouds = Array.from({ length: 6 }, (_, i) => ({ x: R.range(-500, W - 900), y: R.range(110, 360), s: R.range(0.8, 1.7), v: R.range(9, 18) * (i % 2 ? 1 : 0.7) }));
  const birds = Array.from({ length: 7 }, (_, i) => ({ x0: -120 - i * 70, y: 300 + (i % 3) * 40 + R.range(-20, 20), v: R.range(55, 80), ph: R.range(0, 6) }));
  const flies = Array.from({ length: 24 }, () => ({ x: R.range(200, W - 200), y: R.range(640, 900), ph: R.range(0, 6), r: R.range(20, 60) }));
  const smokeR = Array.from({ length: 6 }, (_, i) => ({ dt: i * 0.55, dx: R.range(-14, 14) }));
  const waterGlints = Array.from({ length: 16 }, () => ({ x: R.range(0, W - 200), y: R.range(HORIZON + 14, H - 30), w: R.range(60, 220), ph: R.range(0, 6), sp: R.range(0.8, 2.2) }));
  const glitter = Array.from({ length: 10 }, (_, i) => ({ dy: i * 26 + R.range(0, 10), w: 30 + i * 9 + R.range(0, 30), dx: R.range(-24, 24), ph: R.range(0, 6), sp: R.range(1.5, 3.5) }));
  const mists = Array.from({ length: 5 }, (_, i) => ({ x: R.range(-600, W - 600), y: HORIZON - 90 + (i % 3) * 30, w: R.range(700, 1100), v: R.range(3, 8) }));
  const rays = Array.from({ length: 28 }, (_, i) => ({ x: 120 + i * 62 + R.range(-20, 20), h: R.range(160, 320), ph: R.range(0, 6), sp: R.range(0.8, 2), col: ["#3dffb0", "#2fd5ff", "#b06bff"][i % 3] }));

  const scenes = tl.map((sc, si) => {
    const d = sc.duration, G = (t) => sc.start + t, layers = [], back = [];
    const n = Math.max(12, Math.round(d * 2));
    // Sky: 14 stacked bands sampled from the global sky gradient (a smooth vertical gradient that changes all day).
    for (let b = 0; b < 14; b++) {
      const k = (b / 13) ** 1.6;
      layers.push(rect(`sky${b}`, `Sky band ${b}`, { x: 0, y: b * 54, width: W, height: 56, radius: 0,
        fill: mixHex(gradientAt(SKY_TOP, G(0)), gradientAt(SKY_LOW, G(0)), k),
        tracks: [C("fill", (t) => mixHex(gradientAt(SKY_TOP, G(t)), gradientAt(SKY_LOW, G(t)), k), 0, d, n)] }));
    }
    // Stars and shooting stars only when it is dark somewhere in the scene.
    const dark = Math.max(night(sc.start), night(sc.end), night(sc.start + d / 2));
    if (dark > 0.05) {
      stars.forEach((s, i) => layers.push(circle(`star${i}`, `Star ${i}`, { x: s.x, y: s.y, width: s.s, height: s.s, fill: "#ffffff",
        tracks: [S("opacity", (t) => night(G(t)) * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s.ph + G(t) * s.sp))), 0, d, n)] })));
      [[0.3, 2.2], [0.62, 7.4]].forEach(([u, at], j) => {
        if (at + 0.9 > d) return;
        const x = W * u, y = 120 + j * 60;
        layers.push(line(`meteor${j}`, `Shooting star ${j}`, { x, y, x2: x + 260, y2: y + 110, stroke: "#e8f4ff", strokeWidth: 2, start: at, end: at + 0.9,
          tracks: [K("progress", [[at, 0], [at + 0.6, 1, "easeOut"]]), K("opacity", [[at, 0], [at + 0.15, night(G(at))], [at + 0.9, 0]])] }));
      });
    }
    // Aurora: three translucent wavy ribbons plus 28 flickering vertical rays, breathing in the last act.
    if (aurora(sc.end) > 0.01) {
      ["#3dffb0", "#2fd5ff", "#b06bff"].forEach((col, j) => {
        const dd = `M 0 220 C 300 ${120 + j * 40} 600 ${280 - j * 30} 900 ${170 + j * 30} C 1200 ${90 + j * 50} 1500 ${250 - j * 40} 1800 ${150 + j * 20} L 1800 ${230 + j * 20} C 1500 ${330 - j * 30} 1200 ${180 + j * 40} 900 ${250 + j * 20} C 600 ${360 - j * 30} 300 ${210 + j * 30} 0 300 Z`;
        layers.push(path(`aurora${j}`, `Aurora ribbon ${j}`, { x: 60 + j * 40, y: 30 + j * 40, width: 1800, height: 420, d: dd, fill: col,
          tracks: [S("opacity", (t) => aurora(G(t)) * (0.16 + 0.1 * Math.sin(G(t) * (0.9 + j * 0.3) + j)), 0, d, n),
            S("x", (t) => 60 + j * 40 + 60 * Math.sin(G(t) * 0.35 + j * 2), 0, d, n), S("y", (t) => 30 + j * 40 + 14 * Math.sin(G(t) * 0.5 + j), 0, d, n)] }));
      });
      rays.forEach((r, i) => layers.push(rect(`auroraRay${i}`, `Aurora ray ${i}`, { x: r.x, y: 140, width: 10, height: r.h, radius: 5, fill: r.col,
        tracks: [S("opacity", (t) => aurora(G(t)) * Math.max(0, 0.05 + 0.22 * Math.sin(G(t) * r.sp + r.ph)), 0, d, n),
          S("y", (t) => 140 + 30 * Math.sin(G(t) * 0.35 + r.x / 300), 0, d, n), S("x", (t) => r.x + 60 * Math.sin(G(t) * 0.35 + 1), 0, d, n)] })));
    }
    // Moon (with halo) and sun (glow, disc, rotating rays).
    const moonVisible = [0, 0.5, 1].some((u) => night(G(d * u)) > 0.05);
    if (moonVisible) {
      layers.push(circle("moonHalo", "Moon halo", { x: 0, y: 0, width: 230, height: 230, fill: "#cfe2ff", tracks: [S("x", (t) => moonPos(G(t))[0] - 115, 0, d, n), S("y", (t) => moonPos(G(t))[1] - 115, 0, d, n), S("opacity", (t) => 0.12 * night(G(t)), 0, d, n)] }));
      layers.push(circle("moon", "Moon", { x: 0, y: 0, width: 86, height: 86, fill: "#f2f6ff", shadowBlur: 40, shadowY: 0, shadowColor: "#cfe2ffaa",
        tracks: [S("x", (t) => moonPos(G(t))[0] - 43, 0, d, n), S("y", (t) => moonPos(G(t))[1] - 43, 0, d, n), S("opacity", (t) => night(G(t)), 0, d, n)] }));
    }
    const sunVisible = [0, 0.5, 1].some((u) => { const v = sunU(G(d * u)); return v > -0.02 && v < 1.02; });
    if (sunVisible) {
      const vis = (t) => clamp((sunPos(G(t))[1] < HORIZON + 40 ? 1 : 0) * (1 - night(G(t))));
      layers.push(path("sunRays", "Sun rays", { x: 0, y: 0, width: 520, height: 520, fill: "#fff3c4", d: Array.from({ length: 12 }, (_, i) => {
        const a0 = (i / 12) * Math.PI * 2, a1 = a0 + 0.12; return `M 260 260 L ${Math.round(260 + Math.cos(a0) * 260)} ${Math.round(260 + Math.sin(a0) * 260)} L ${Math.round(260 + Math.cos(a1) * 260)} ${Math.round(260 + Math.sin(a1) * 260)} Z`; }).join(" "),
        tracks: [S("x", (t) => sunPos(G(t))[0] - 260, 0, d, n), S("y", (t) => sunPos(G(t))[1] - 260, 0, d, n), S("rotation", (t) => G(t) * 6, 0, d, n), S("opacity", (t) => 0.16 * vis(t), 0, d, n)] }));
      layers.push(circle("sunGlow", "Sun glow", { x: 0, y: 0, width: 380, height: 380, fill: gradientAt(SUN_COLOUR, G(0)),
        tracks: [S("x", (t) => sunPos(G(t))[0] - 190, 0, d, n), S("y", (t) => sunPos(G(t))[1] - 190, 0, d, n), S("opacity", (t) => 0.22 * vis(t), 0, d, n), C("fill", (t) => gradientAt(SUN_COLOUR, G(t)), 0, d, 12)] }));
      layers.push(circle("sun", "Sun", { x: 0, y: 0, width: 120, height: 120, fill: gradientAt(SUN_COLOUR, G(0)), shadowBlur: 60, shadowY: 0, shadowColor: "#ffd27a99",
        tracks: [S("x", (t) => sunPos(G(t))[0] - 60, 0, d, n), S("y", (t) => sunPos(G(t))[1] - 60, 0, d, n), S("opacity", vis, 0, d, n), C("fill", (t) => gradientAt(SUN_COLOUR, G(t)), 0, d, 12)] }));
      // God rays from the sun at dawn and golden hour.
      for (let k = 0; k < 5; k++) layers.push(rect(`ray${k}`, `Light shaft ${k}`, { x: 0, y: 0, width: 70 + k * 18, height: 900, radius: 30, fill: "#fff1c9",
        tracks: [S("x", (t) => sunPos(G(t))[0] - 35 - k * 9, 0, d, n), S("y", (t) => sunPos(G(t))[1], 0, d, n), K("rotation", [[0, -40 + k * 20], [d, -36 + k * 20 + 6]]),
          S("opacity", (t) => vis(t) * 0.07 * Math.max(golden(G(t)), curveAt([[14, 0], [18, 1], [24, 0]], G(t))) * (0.7 + 0.3 * Math.sin(G(t) * 1.3 + k)), 0, d, n)] }));
    }
    // Clouds drifting at different speeds, tinted by the horizon colour.
    clouds.forEach((c, i) => layers.push(path(`cloud${i}`, `Cloud ${i}`, { x: c.x, y: c.y, width: 220, height: 80, scale: c.s, d: "M 0 60 Q 20 20 60 30 Q 90 0 130 25 Q 170 8 192 44 Q 224 50 210 72 L 0 72 Z",
      fill: "#ffffff", tracks: [S("x", (t) => c.x + c.v * G(t), 0, d, n), C("fill", (t) => mixHex("#ffffff", gradientAt(SKY_LOW, G(t)), 0.55), 0, d, 12),
        S("opacity", (t) => 0.35 + 0.45 * (1 - night(G(t))), 0, d, n)] })));
    // Three parallax ridges, each drifting at its own speed and recoloured by the time of day.
    RIDGES.forEach((dd, j) => layers.push(path(`ridge${j}`, ["Far ridge", "Middle ridge", "Near cliffs"][j], { x: -300, y: RIDGE_Y[j], width: 2600, height: 600, d: dd, fill: gradientAt(RIDGE[j], G(0)),
      tracks: [S("x", (t) => -300 + (j + 1) * 2.4 * G(t), 0, d, n), C("fill", (t) => gradientAt(RIDGE[j], G(t)), 0, d, 14)] })));
    // Cabin on the near cliff (rides the near ridge's drift): lit window at night, chimney smoke all day.
    layers.push(group("cabin", "Cabin", { x: -300 + CABIN_LOCAL, y: CABIN_Y, width: 120, height: 100, tracks: [S("x", (t) => -300 + CABIN_LOCAL + 7.2 * G(t), 0, d, n)] }));
    layers.push(rect("cabinBody", "Cabin walls", { parentId: "cabin", x: 10, y: 40, width: 100, height: 56, radius: 2, fill: "#3b2228" }));
    layers.push(path("cabinRoof", "Cabin roof", { parentId: "cabin", x: 0, y: 0, width: 120, height: 44, d: "M 0 44 L 60 0 L 120 44 Z", fill: "#2a171c" }));
    layers.push(rect("cabinWindow", "Lit window", { parentId: "cabin", x: 44, y: 56, width: 26, height: 22, radius: 2, fill: "#ffd27a", shadowBlur: 24, shadowY: 0, shadowColor: "#ffd27acc",
      tracks: [S("opacity", (t) => 0.25 + 0.75 * night(G(t)) * (0.9 + 0.1 * Math.sin(G(t) * 7)), 0, d, n)] }));
    smokeR.forEach((s, i) => layers.push(circle(`smoke${i}`, `Chimney smoke ${i}`, { parentId: "cabin", x: 86 + s.dx, y: 0, width: 18, height: 18, fill: "#d9dde6",
      tracks: [K("y", [[s.dt, 6], [s.dt + 3.2, -110]], { loop: true }), K("x", [[s.dt, 86], [s.dt + 3.2, 86 + s.dx * 4]], { loop: true }),
        K("scale", [[s.dt, 0.6], [s.dt + 3.2, 2.4]], { loop: true }), K("opacity", [[s.dt, 0], [s.dt + 0.6, 0.45], [s.dt + 3.2, 0]], { loop: true })] })));
    // Water: a body tinted from the horizon colour, darker depth bands, shimmering glints, a glitter path under the sun or moon, and drifting mist banks.
    const WATER = (T) => mixHex(gradientAt(SKY_LOW, T), "#06101f", 0.45);
    layers.push(rect("water", "Fjord water", { x: 0, y: HORIZON, width: W, height: H - HORIZON, radius: 0, fill: WATER(G(0)), tracks: [C("fill", (t) => WATER(G(t)), 0, d, n)] }));
    for (let b = 0; b < 4; b++) layers.push(rect(`depth${b}`, `Water depth band ${b}`, { x: 0, y: HORIZON + 40 + b * 70, width: W, height: 80, radius: 0, fill: "#020814", opacity: 0.12 + b * 0.08 }));
    waterGlints.forEach((g, i) => layers.push(rect(`glint${i}`, `Water glint ${i}`, { x: g.x, y: g.y, width: g.w, height: 2, radius: 1, fill: "#e8f4ff",
      tracks: [S("x", (t) => g.x + 18 * Math.sin(G(t) * 0.5 + g.ph), 0, d, n), S("opacity", (t) => (0.08 + 0.3 * Math.max(0, Math.sin(G(t) * g.sp + g.ph))) * (0.4 + 0.6 * (1 - night(G(t)))), 0, d, n)] })));
    glitter.forEach((g, i) => layers.push(rect(`glitter${i}`, `Glitter path ${i}`, { x: 0, y: HORIZON + 8 + g.dy, width: g.w, height: 3, radius: 2, fill: "#ffe9b8",
      tracks: [S("x", (t) => (sunVisible && night(G(t)) < 0.5 ? sunPos(G(t))[0] : moonPos(G(t))[0]) - g.w / 2 + g.dx, 0, d, n),
        S("opacity", (t) => (0.25 + 0.55 * Math.abs(Math.sin(G(t) * g.sp + g.ph))) * (sunVisible ? 1 : night(G(t))), 0, d, n)] })));
    mists.forEach((m, i) => layers.push(circle(`mist${i}`, `Mist bank ${i}`, { x: m.x, y: m.y, width: m.w, height: 110, fill: "#dfe8f5",
      tracks: [S("x", (t) => m.x + m.v * G(t), 0, d, n), S("opacity", (t) => mistAt(G(t)) * 0.3, 0, d, n)] })));
    // Boat with sail and lantern, bobbing; wake rings expand behind it.
    layers.push(group("boat", "Sailing boat", { x: 0, y: HORIZON + 40, width: 140, height: 120,
      tracks: [S("x", (t) => boatX(G(t)), 0, d, n), S("y", (t) => HORIZON + 40 + 5 * Math.sin(G(t) * 1.6), 0, d, n), S("rotation", (t) => 2.2 * Math.sin(G(t) * 1.3), 0, d, n)] }));
    layers.push(path("boatSail", "Sail", { parentId: "boat", x: 0, y: 0, width: 140, height: 120, d: "M 62 12 L 62 88 L 116 86 Z", fill: "#f3efe6" }));
    layers.push(path("boatHull", "Hull", { parentId: "boat", x: 0, y: 0, width: 140, height: 120, d: "M 10 92 L 130 92 L 110 112 L 28 112 Z", fill: "#1c1a22" }));
    layers.push(circle("lantern", "Boat lantern", { parentId: "boat", x: 112, y: 70, width: 12, height: 12, fill: "#ffd27a", shadowBlur: 20, shadowY: 0, shadowColor: "#ffd27a",
      tracks: [S("opacity", (t) => 0.2 + 0.8 * night(G(t)), 0, d, n)] }));
    for (let w = 0; w < 3; w++) layers.push(circle(`wake${w}`, `Wake ring ${w}`, { x: 0, y: HORIZON + 140, width: 120, height: 22, fill: "none", stroke: "#e6f2ff", strokeWidth: 2,
      tracks: [S("x", (t) => boatX(G(t)) - 30, 0, d, n), K("scale", [[w * 0.8, 0.3], [w * 0.8 + 2.4, 2.2]], { loop: true }), K("opacity", [[w * 0.8, 0.6], [w * 0.8 + 2.4, 0]], { loop: true })] }));
    // Sea birds by day (flapping, bobbing), fireflies at dusk and in the aurora night.
    if (night(sc.start + d / 2) < 0.6) birds.forEach((b, i) => layers.push(path(`bird${i}`, `Sea bird ${i}`, { x: b.x0, y: b.y, width: 40, height: 14, d: "M 0 12 Q 10 0 20 10 Q 30 0 40 12",
      fill: "none", stroke: "#1b2233", strokeWidth: 3, tracks: [S("x", (t) => b.x0 + ((b.v * t) % (W + 300)), 0, d, n), S("y", (t) => b.y + 18 * Math.sin(t * 0.8 + b.ph), 0, d, n),
        S("rotation", (t) => 8 * Math.sin(t * 9 + b.ph), 0, d, Math.min(100, n * 3))] })));
    if (Math.max(golden(sc.end), aurora(sc.end)) > 0.2) flies.forEach((f, i) => layers.push(circle(`fly${i}`, `Firefly ${i}`, { x: f.x, y: f.y, width: 7, height: 7, fill: "#e8ff8a",
      shadowBlur: 14, shadowY: 0, shadowColor: "#e8ff8a", tracks: [S("x", (t) => f.x + f.r * Math.sin(t * 0.7 + f.ph), 0, d, n), S("y", (t) => f.y + f.r * 0.6 * Math.cos(t * 0.9 + f.ph * 1.3), 0, d, n),
        S("opacity", (t) => Math.max(golden(G(t)), aurora(G(t))) * (0.4 + 0.6 * Math.abs(Math.sin(t * 2.1 + f.ph))), 0, d, n)] })));
    // Typography: chapter rail, hour counter, title, subtitle, wordmark and a progress rail across the whole film.
    layers.push(text("chapter", "Chapter label", { text: sc.label, x: 96, y: 70, width: 900, height: 34, fontSize: 24, fill: "$muted", fontFamily: "mono", enter: "fade", start: 0.3 }));
    layers.push(text("title", "Scene title", { text: sc.title, x: 96, y: 112, width: 1100, height: 80, fontSize: 64, fontWeight: 800, fill: "$text", enter: "rise", enterDuration: 0.9, start: 0.6,
      end: d - 0.4, exitDuration: 0.5, shadowBlur: 24, shadowY: 4, shadowColor: "#00000088" }));
    layers.push(text("sub", "Scene subtitle", { text: sc.sub, x: 96, y: 200, width: 1100, height: 40, fontSize: 28, fontWeight: 500, fill: "$text", enter: "rise", enterDuration: 0.9, start: 1.2, shadowBlur: 22, shadowY: 2, shadowColor: "#000000cc",
      end: d - 0.4, exitDuration: 0.5 }));
    layers.push(layer3("counter", "hourCounter", "Local hour counter", { x: 1600, y: 66, width: 230, height: 70, fontSize: 52, fontWeight: 800, fill: "$text", align: "right", prefix: "", suffix: " h",
      valueFrom: sc.hour[0], valueTo: sc.hour[1], decimals: 0, tracks: [K("progress", [[0, 0], [d, 1]])] }));
    layers.push(text("hourLabel", "Hour label", { text: "LOCAL HOUR", x: 1600, y: 140, width: 230, height: 26, fontSize: 18, fill: "$muted", align: "right", fontFamily: "mono" }));
    layers.push(line("railBase", "Progress rail track", { x: 96, y: 1010, x2: W - 96, y2: 1010, stroke: "#ffffff33", strokeWidth: 3 }));
    layers.push(line("rail", "Progress rail", { x: 96, y: 1010, x2: W - 96, y2: 1010, stroke: "$accent", strokeWidth: 3, tracks: [K("progress", [[0, sc.start / total], [d, sc.end / total], [d, sc.end / total]].slice(0, 2))] }));
    layers.push(text("mark", "Wordmark", { text: "AURORA FJORD", x: 96, y: 960, width: 600, height: 34, fontSize: 22, fill: "$text", fontFamily: "mono", opacity: 0.8 }));
    const components = [];
    if (si === SCENES.length - 1) components.push({ use: "ctaFinale", id: "end", brand: "AURORA FJORD", tagline: "One day in sixty-four seconds.", cta: "An original procedural scenery study", at: d - 5.2, color: "$text", accent: "$accent",
      brandAt: [960, 470], taglineAt: [960, 570], ctaAt: [960, 640] });
    return { id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "#050b1a" }, backLayers: back, components, layers };
  });
  function layerEffect(id, name, effect, fill, p) { return { id, name, type: "effect", effect, fill, enter: "none", ...p, tracks: (p.tracks || []).filter(Boolean) }; }
  function layer3(type, id, name, p) { return { id, name, type, enter: "none", ...p, tracks: (p.tracks || []).filter(Boolean) }; }

  const at = (si, t) => tl[si].start + t;
  return {
    name: meta.title, format: "16:9", seed: 64, volume: 0.9,
    palette: { label: "Fjord night (Material Blue Grey + Amber + Teal A400)", background: "#050b1a", surface: "#102038", accent: "#ffc46b", secondary: "#1de9b6", text: "#f5f7fb", muted: "#b0bec5", line: "#37474f", glow: "#64ffda", highlight: "#ffab40" },
    sounds: [
      ...SCENES.slice(1).map((_, i) => ({ time: at(i + 1, 0), sound: "whoosh", duration: 1.4, gain: 0.35 })),
      { time: at(0, 2.2), sound: "chime", note: 96, gain: 0.5 }, { time: at(0, 7.4), sound: "chime", note: 100, gain: 0.5 },
      { time: 16, sound: "chime", note: 84, gain: 0.6 }, { time: 16.6, sound: "chime", note: 91, gain: 0.5 },
      { time: 53, sound: "hum", duration: 6, gain: 0.6 }, { time: 55, sound: "chime", note: 88, gain: 0.5 },
    ],
    scenes,
  };
}

const brief = {
  concept: `Create **AURORA FJORD**, an original 64-second scenery time-lapse of a fictional Nordic fjord seen from one fixed vantage point, compressing one summer day into five continuous acts: night, blue hour and sunrise, high summer, golden hour and an aurora night. The camera never cuts away from the landscape; the passage of time is told entirely by light, colour and living details. Build the world as functions of global time (sky colours, sun and moon arcs, ridge drift, mist density) and sample them into every scene so nothing jumps at the cuts.`,
  deliverable: [
    "Five scenes: 12 s + 13 s + 13 s + 13 s + 13 s. Each opens with a chapter label + local-hour counter and closes its title 0.4 s before the cut.",
    "The final 5 s carry the end card (brand, tagline, credit line) over the aurora with a still 1.5 s hold.",
    "No real place names, brands or people; this is an original landscape.",
  ],
  paletteUse: { background: "base under the sky bands", surface: "cards and shading", accent: "progress rail, sun-warm highlights, end-card accent", secondary: "aurora teal accents", text: "titles and counter", muted: "chapter labels, subtitles", line: "dividers", glow: "aurora glow", highlight: "golden-hour highlights" },
  typography: [
    "Chapter label: 24 px monospace, muted, top-left at (96, 70); scene title 64 px extra-bold at (96, 112) with a soft dark shadow; subtitle 28 px medium at (96, 200).",
    "Local hour counter: 52 px extra-bold, right-aligned at (1600, 66) counting through each act; 18 px mono caption “LOCAL HOUR”.",
    "Wordmark “AURORA FJORD” 22 px mono bottom-left; a 3 px progress rail across the bottom (96 → 1824 px) fills with the film.",
    "Keep text in the upper-left third over the darkest sky; a 0.18-opacity black vignette panel guarantees contrast at noon.",
  ],
  layers: [
    ["Sky bands ×14", "full-width 54 px bands forming a vertical gradient between the global sky-top and horizon colours; every band's fill is keyframed every ~0.5 s"],
    ["Stars ×90 + shooting stars", "white dots twinkling on individual sine phases, faded by a night factor; two meteors per night act draw across the sky"],
    ["Aurora curtains ×3", "green / cyan / violet wavy ribbons that breathe (opacity, x sway, scale) only in the last act"],
    ["Moon + halo", "follows a setting arc in the first act and a rising arc in the last"],
    ["Sun rays, glow, disc, light shafts ×5", "the sun rises at 14 s, arcs over the fjord and sets at 50 s; its colour runs orange → cream → amber → red; light shafts appear at sunrise and golden hour"],
    ["Clouds ×6", "drift right at individual speeds and take the horizon colour"],
    ["Far ridge, middle ridge, near cliffs", "procedural ridgelines drifting at 2.4 / 4.8 / 7.2 px per second (parallax) and recoloured by the hour"],
    ["Cabin (walls, roof, lit window, chimney smoke ×6)", "on the near cliff; the window glows at night, smoke puffs rise and spread on a loop"],
    ["Fjord water (effect: water)", "procedural ripples across the lower third, tinted per act"],
    ["Light reflection on water", "a soft column under the sun or moon that shimmers"],
    ["Mist bank (effect: gas)", "thickest at blue hour, thin at noon"],
    ["Sailing boat (sail, hull, lantern) + wake rings ×3", "crosses the fjord over the whole film, bobbing and rolling; the lantern lights at night; wake rings expand and fade"],
    ["Sea birds ×7", "by day only; cross the frame with wing-beat rotation and bobbing"],
    ["Fireflies ×24", "golden hour and aurora; wander on Lissajous paths and pulse"],
    ["Typography + rails", "chapter label, title, subtitle, hour counter, wordmark, progress rail, end card"],
  ],
  beats: [
    "Stars twinkle, a meteor at 2.2 s and 7.4 s, the moon sets, the cabin window glows, the boat's lantern starts its crossing.",
    "Blue hour: sky warms band by band, mist peaks, the sun breaks the ridge at ~16 s with light shafts and a two-note chime.",
    "High noon: deep blue sky, crisp ridges, sea birds cross, the boat reaches mid-fjord, reflection column directly under the sun.",
    "Golden hour: sun slides west, ridges turn mauve, shafts return, fireflies wake, the sky reddens towards dusk.",
    "Aurora: stars return, the moon rises, three aurora curtains ripple with a low hum; end card at 59 s.",
  ],
  motion: [
    "No camera moves: the vantage point is locked so the time-lapse reads. Depth comes from parallax drift (far 2.4, middle 4.8, near 7.2 px/s).",
    "Every continuous property (sky, sun, moon, ridges, mist) is sampled from the same global function at ~0.5 s steps, so values are identical across scene cuts.",
    "Text enters with rise 0.9 s easeOut, exits with a 0.5 s fade 0.4 s before each cut; nothing else hard-cuts.",
    "Use loops only for cyclic micro-motion (smoke, wake rings); everything else is time-driven.",
  ],
  sound: [
    "A whoosh (gain 0.35) on each cut, star chimes on the meteors, a rising two-note chime at sunrise (16 s) and a low hum under the aurora (53 s).",
    "Keep music calm and spacious; no drums until (and unless) the user asks for more energy.",
  ],
  customise: [
    "Swap the place: rename the chapters and title, recolour the four colour-stop lists (sky top, horizon, ridges, sun) for a desert, a city skyline (replace ridge paths with skyline paths) or a tropical bay.",
    "Change the time span: keep five acts but re-time the stops (for example a single sunset in 30 s).",
    "Add your brand only in the end card; keep the landscape original.",
  ],
};

module.exports = { meta, build, brief };
