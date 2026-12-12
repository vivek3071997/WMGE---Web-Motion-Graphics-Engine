"use strict";
// NEON LEAGUE — a 62-second esports tournament opening: countdown, arena reveal, team cards, versus clash, explosion, block title.

const meta = {
  key: "neon-league", title: "NEON LEAGUE / Esports tournament intro", category: "Master prompts", format: "16:9",
  summary: "A 62-second broadcast opening for a fictional esports final: a glitching countdown, a neon arena with a rotating 3D trophy and spotlights, four team cards, a versus clash with lightning and camera shake, an explosion into pixel blocks that build the title, and a schedule lower-third.",
  tags: ["Intro", "Esports", "3D", "Explosion", "Block title", "Synthwave", "62 s"],
  music: { style: "synthwave" },
};

const W = 1920, H = 1080;
const SCENES = [
  { id: "count", name: "Countdown", duration: 8 },
  { id: "arena", name: "Arena reveal", duration: 12 },
  { id: "teams", name: "The contenders", duration: 14 },
  { id: "clash", name: "Versus", duration: 10 },
  { id: "boom", name: "Title drop", duration: 10 },
  { id: "card", name: "Broadcast card", duration: 8 },
];
const TEAMS = [
  { name: "VOLT WOLVES", tag: "VLT", icon: "bolt", col: "#00e5ff", seed: "#1 SEED" },
  { name: "ORBIT KINGS", tag: "ORB", icon: "public", col: "#ff4081", seed: "#2 SEED" },
  { name: "IRON MINDS", tag: "IRN", icon: "psychology", col: "#ffd740", seed: "#3 SEED" },
  { name: "PIXEL STORM", tag: "PXS", icon: "videogame_asset", col: "#b388ff", seed: "#4 SEED" },
];

function build(L) {
  const { K, S, rng, rect, circle, text, path, icon, line, group, timeline, accents } = L;
  const tl = timeline(SCENES), R = rng(2077);
  const lasers = Array.from({ length: 10 }, (_, i) => ({ x: 100 + i * 190, col: ["#00e5ff", "#ff4081", "#b388ff"][i % 3], ph: R.range(0, 6), sp: R.range(0.6, 1.4) }));
  const sparks = Array.from({ length: 40 }, () => ({ x: R.range(0, W), y: R.range(0, H), s: R.range(3, 8), v: R.range(30, 90), ph: R.range(0, 6) }));
  const gridLines = (d, speed = 60) => {
    const out = [];
    for (let i = 0; i < 12; i++) {
      const y0 = 700 + i * 34;
      out.push(rect(`gridH${i}`, `Floor grid line ${i}`, { x: 0, y: y0, width: W, height: 2, radius: 0, fill: "#ff4081", opacity: 0.18 + i * 0.03,
        tracks: [K("y", [[0, y0], [d, y0 + ((speed * d) % 34)]])] }));
    }
    for (let i = 0; i < 15; i++) { const x = (i / 14) * W; out.push(line(`gridV${i}`, `Floor perspective line ${i}`, { x: W / 2 + (x - W / 2) * 0.15, y: 700, x2: x * 1.6 - W * 0.3, y2: H, stroke: "#ff4081", strokeWidth: 2, opacity: 0.25 })); }
    out.push(rect("horizonGlow", "Horizon glow", { x: 0, y: 690, width: W, height: 18, radius: 9, fill: "#ff4081", tracks: [S("opacity", (t) => 0.3 + 0.15 * Math.sin(t * 2), 0, d, Math.round(d * 4))] }));
    return out;
  };
  const ambient = (d, G) => [
    ...lasers.map((l, i) => rect(`laser${i}`, `Laser beam ${i}`, { x: l.x, y: -200, width: 10, height: 1100, radius: 5, fill: l.col,
      tracks: [S("rotation", (t) => 22 * Math.sin(G(t) * l.sp + l.ph), 0, d, Math.round(d * 4)), S("opacity", (t) => 0.1 + 0.12 * Math.abs(Math.sin(G(t) * 1.7 + l.ph)), 0, d, Math.round(d * 4))] })),
    ...sparks.map((p, i) => circle(`spark${i}`, `Floating spark ${i}`, { x: p.x, y: p.y, width: p.s, height: p.s, fill: i % 2 ? "#00e5ff" : "#ff4081",
      tracks: [K("y", [[0, p.y], [d, p.y - p.v * d]]), S("opacity", (t) => 0.3 + 0.5 * Math.abs(Math.sin(G(t) * 2 + p.ph)), 0, d, Math.round(d * 3))] })),
  ];
  const lowerRail = (sc) => [
    ...accents(sc.duration, { a: "#00e5ff", b: "#ff4081", focus: [960, 500], T0: sc.start, skip: ["chevrons", "sweep"] }),
    rect("bug", "Broadcast bug", { x: 1600, y: 56, width: 230, height: 44, radius: 8, fill: "#ff4081", enter: "slide", start: 0.2 }),
    text("bugTx", "Broadcast bug text", { text: "● LIVE · GRAND FINAL", x: 1614, y: 66, width: 220, height: 26, fontSize: 18, fill: "#ffffff", fontFamily: "mono", enter: "fade", start: 0.3,
      tracks: [S("opacity", (t) => 0.7 + 0.3 * Math.abs(Math.sin(t * 3)), 0, sc.duration, Math.round(sc.duration * 4))] }),
    line("railBase", "Progress rail track", { x: 96, y: 1040, x2: W - 96, y2: 1040, stroke: "#ffffff22", strokeWidth: 3 }),
    line("rail", "Progress rail", { x: 96, y: 1040, x2: W - 96, y2: 1040, stroke: "#00e5ff", strokeWidth: 3, tracks: [K("progress", [[0, sc.start / 62], [sc.duration, sc.end / 62]])] }),
  ];
  const trophy = (id, area, cam, extra = {}) => ({ id, type: "scene3d", x: area[0], y: area[1], width: area[2], height: area[3], mirror: true, ground: true, fov: 38, lightIntensity: 4, lightColor: "#f7fbff",
    cameraDistance: cam.d[0][1], cameraAzimuth: cam.az[0][1], cameraElevation: cam.el[0][1],
    tracks: [K("cameraDistance", cam.d), K("cameraAzimuth", cam.az), K("cameraElevation", cam.el), ...(cam.light ? [K("lightIntensity", cam.light)] : [])],
    objects: [
      { id: "plinth", geometry: "cylinder", material: "standard", color: "#1a1030", roughness: 0.4, y: -1.35, scaleX: 2.2, scaleY: 0.5, scaleZ: 2.2 },
      { id: "plinthRing", geometry: "torus", material: "standard", color: "#ff4081", roughness: 0.2, y: -1.08, rotationX: 90, scaleX: 1.15, scaleY: 1.15, scaleZ: 0.4 },
      { id: "base", geometry: "cylinder", material: "liquidMetal", color: "#ffd740", y: -0.85, scaleX: 0.9, scaleY: 0.3, scaleZ: 0.9, speed: 0.6 },
      { id: "stem", geometry: "cylinder", material: "liquidMetal", color: "#ffd740", y: -0.35, scaleX: 0.25, scaleY: 0.8, scaleZ: 0.25, speed: 0.6 },
      { id: "cup", geometry: "cone", material: "liquidMetal", color: "#ffd740", y: 0.45, rotationX: 180, scaleX: 1.1, scaleY: 1.1, scaleZ: 1.1, speed: 0.6 },
      { id: "handleL", geometry: "torus", material: "liquidMetal", color: "#ffd740", x: -0.6, y: 0.5, rotationY: 90, scaleX: 0.35, scaleY: 0.35, scaleZ: 0.35, speed: 0.6 },
      { id: "handleR", geometry: "torus", material: "liquidMetal", color: "#ffd740", x: 0.6, y: 0.5, rotationY: 90, scaleX: 0.35, scaleY: 0.35, scaleZ: 0.35, speed: 0.6 },
      { id: "gem", geometry: "sphere", material: "glass", color: "#00e5ff", y: 1.2, scaleX: 0.32, scaleY: 0.32, scaleZ: 0.32, tracks: [K("y", [[0, 1.15], [1.5, 1.3], [3, 1.15]], { loop: true })] },
      { id: "halo", geometry: "torus", material: "gas", color: "#00e5ff", y: 1.2, rotationX: 90, scaleX: 0.9, scaleY: 0.9, scaleZ: 0.2, speed: 1.2, opacity: 0.6 },
      ...extra.objects || [],
    ] });
  const scenes = [];

  // 1. Countdown: 3-2-1 numbers punch in on the beat with glitch slices, rings and a scan line.
  {
    const sc = tl[0], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d)];
    [3, 2, 1].forEach((n, i) => {
      const t0 = 0.6 + i * 2.2;
      Ls.push(text(`num${n}`, `Countdown ${n}`, { text: String(n), x: 660, y: 300, width: 600, height: 420, fontSize: 380, fontWeight: 900, fill: "#ffffff", align: "center", start: t0, end: t0 + 2.1,
        shadowBlur: 50, shadowY: 0, shadowColor: "#00e5ff", tracks: [K("scale", [[t0, 1.8], [t0 + 0.22, 0.92, "easeIn"], [t0 + 0.36, 1, "easeOut"], [t0 + 2.1, 1.08]]), K("opacity", [[t0, 0], [t0 + 0.1, 1], [t0 + 1.8, 1], [t0 + 2.1, 0]])] }));
      for (let k = 0; k < 4; k++) Ls.push(rect(`slice${n}${k}`, `Glitch slice ${n}`, { x: 620, y: 380 + k * 70, width: 680, height: 18, radius: 0, fill: k % 2 ? "#ff4081" : "#00e5ff", start: t0 + 0.3, end: t0 + 0.7,
        tracks: [K("x", [[t0 + 0.3, 620 + (k % 2 ? 40 : -40)], [t0 + 0.4, 620 - (k % 2 ? 60 : -60)], [t0 + 0.5, 620], [t0 + 0.7, 620 + (k % 2 ? 30 : -30)]]), K("opacity", [[t0 + 0.3, 0.7], [t0 + 0.7, 0]])] }));
      for (let k = 0; k < 2; k++) Ls.push(circle(`ring${n}${k}`, `Shock ring ${n}`, { x: 760, y: 340, width: 400, height: 400, fill: "none", stroke: k ? "#ff4081" : "#00e5ff", strokeWidth: 6, start: t0, end: t0 + 1.2,
        tracks: [K("scale", [[t0 + k * 0.12, 0.4], [t0 + 1.2, 2.4, "easeOut"]]), K("opacity", [[t0, 0.9], [t0 + 1.2, 0]])] }));
    });
    Ls.push(rect("scan", "Scan line", { x: 0, y: 0, width: W, height: 6, radius: 0, fill: "#00e5ff", opacity: 0.25, tracks: [K("y", [[0, 0], [1.4, H]], { loop: true })] }));
    Ls.push(text("ready", "Get ready label", { text: "GRAND FINAL STARTS IN", x: 560, y: 210, width: 800, height: 50, fontSize: 36, fill: "#ff4081", align: "center", fontFamily: "mono", enter: "fade", start: 0.2,
      tracks: [S("opacity", (t) => 0.6 + 0.4 * Math.abs(Math.sin(t * 2.4)), 0, d, 32)] }));
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05010f", color2: "#1a0638" }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1.05 }, { t: d, zoom: 1, ease: "linear" }], shakes: [0.6, 2.8, 5].map((t) => ({ t, dur: 0.3, amp: 12 })) },
      components: [{ use: "flash", id: "f1", at: 7.6, dur: 0.4, color: "#ffffff", opacity: 0.85 }] });
  }

  // 2. Arena reveal: the trophy on a glowing plinth, camera dolly + orbit, spotlights sweeping, crowd bokeh, title.
  {
    const sc = tl[1], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d)];
    for (let i = 0; i < 4; i++) Ls.push(path(`spot${i}`, `Spotlight cone ${i}`, { x: 200 + i * 420, y: -40, width: 400, height: 900, d: "M 180 0 L 220 0 L 400 900 L 0 900 Z", fill: i % 2 ? "#00e5ff" : "#ff4081",
      tracks: [S("rotation", (t) => 18 * Math.sin(t * 0.7 + i * 1.3), 0, d, 40), S("opacity", (t) => 0.08 + 0.05 * Math.sin(t * 1.9 + i), 0, d, 40)] }));
    for (let i = 0; i < 30; i++) { const x = (i / 29) * W, y = 900 + (i % 3) * 40; Ls.push(circle(`crowd${i}`, `Crowd light ${i}`, { x, y, width: 26, height: 26, fill: ["#00e5ff", "#ff4081", "#ffd740"][i % 3],
      tracks: [S("opacity", (t) => 0.2 + 0.5 * Math.abs(Math.sin(t * 3 + i * 0.7)), 0, d, 48), S("y", (t) => y + 8 * Math.sin(t * 4 + i), 0, d, 48)] })); }
    Ls.push(text("eyebrow", "Eyebrow", { text: "SEASON 07 · WORLD STAGE", x: 96, y: 120, width: 800, height: 36, fontSize: 26, fill: "#00e5ff", fontFamily: "mono", enter: "slide", start: 3.4 }));
    Ls.push(text("arenaTitle", "Arena title", { text: "One trophy.\nFour teams.", x: 96, y: 168, width: 800, height: 200, fontSize: 84, fontWeight: 900, fill: "#ffffff", lineHeight: 1.05, enter: "rise", enterDuration: 0.9, start: 3.8,
      shadowBlur: 30, shadowY: 0, shadowColor: "#ff408188" }));
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05010f", color2: "#24074a" },
      backLayers: [trophy("trophy", [520, -60, 1400, 1100], { d: [[0, 14], [3, 7.5, "easeOut"], [d, 6.6, "linear"]], az: [[0, -70], [d, 40, "easeInOut"]], el: [[0, 4], [3, 16], [d, 10]], light: [[0, 0.5], [2.5, 4.5, "easeOut"], [d, 4]] })],
      layers: Ls, components: [{ use: "sparkles", id: "gemSpark", area: [1050, 200, 380, 300], at: 3, count: 14, colors: ["#ffffff", "#00e5ff", "#ffd740"], size: 28 }] });
  }

  // 3. Teams: four cards slide in one after another with logo badge, name, seed and an animated power bar; the trophy idles behind.
  {
    const sc = tl[2], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d)];
    Ls.push(text("teamsH", "Section heading", { text: "THE CONTENDERS", x: 96, y: 110, width: 900, height: 60, fontSize: 52, fontWeight: 900, fill: "#ffffff", enter: "rise", start: 0.2 }));
    TEAMS.forEach((tm, i) => {
      const t0 = 0.8 + i * 2.6, x = 96 + i * 440, y = 300, id = `team${i}`;
      Ls.push(group(id, `Team card ${tm.name}`, { x, y, width: 400, height: 560, start: t0, tracks: [K("y", [[t0, 1100], [t0 + 0.6, y, "backOut"]]), K("rotation", [[t0, 8], [t0 + 0.6, 0, "easeOut"]]),
        S("scale", (t) => (t > t0 + 0.6 ? 1 + 0.012 * Math.sin((t - t0) * 2) : 1), 0, d, 40)] }));
      const P = (l) => ({ ...l, parentId: id });
      Ls.push(P(rect(`${id}Bg`, "Card body", { x: 0, y: 0, width: 400, height: 560, radius: 24, fill: "#120a24", stroke: tm.col, strokeWidth: 3, shadowBlur: 40, shadowY: 0, shadowColor: tm.col + "66" })));
      Ls.push(P(rect(`${id}Hdr`, "Card header", { x: 0, y: 0, width: 400, height: 150, radius: 24, fill: tm.col, opacity: 0.18 })));
      Ls.push(P(circle(`${id}Badge`, "Logo badge", { x: 140, y: 40, width: 120, height: 120, fill: "#05010f", stroke: tm.col, strokeWidth: 5, tracks: [S("rotation", (t) => t * 30, 0, d, 20)] })));
      Ls.push(P(icon(`${id}Ic`, "Team icon", { icon: tm.icon, x: 168, y: 68, width: 64, height: 64, fill: tm.col, start: t0 + 0.3, enter: "scale" })));
      Ls.push(P(text(`${id}Seed`, "Seed label", { text: tm.seed, x: 0, y: 186, width: 400, height: 28, fontSize: 22, fill: tm.col, align: "center", fontFamily: "mono", start: t0 + 0.4, enter: "fade" })));
      Ls.push(P(text(`${id}Name`, "Team name", { text: tm.name, x: 0, y: 222, width: 400, height: 52, fontSize: 40, fontWeight: 900, fill: "#ffffff", align: "center", start: t0 + 0.5, enter: "rise" })));
      ["ATTACK", "DEFENCE", "TEAMPLAY"].forEach((stat, k) => {
        const v = [0.92, 0.78, 0.85, 0.7][(i + k) % 4];
        Ls.push(P(text(`${id}St${k}`, "Stat label", { text: stat, x: 36, y: 320 + k * 70, width: 300, height: 24, fontSize: 18, fill: "#b0bec5", fontFamily: "mono", start: t0 + 0.7 })));
        Ls.push(P(rect(`${id}StBg${k}`, "Stat track", { x: 36, y: 350 + k * 70, width: 328, height: 12, radius: 6, fill: "#ffffff14" })));
        Ls.push(P(rect(`${id}StBar${k}`, "Stat bar", { x: 36, y: 350 + k * 70, width: 2, height: 12, radius: 6, fill: tm.col, start: t0 + 0.8, tracks: [K("width", [[t0 + 0.8 + k * 0.15, 2], [t0 + 1.6 + k * 0.15, 328 * v, "easeOut"]])] })));
      });
      Ls.push(P(text(`${id}Note`, "Stat note", { text: "fictional team · illustrative stats", x: 0, y: 520, width: 400, height: 20, fontSize: 14, fill: "#78909c", align: "center", fontFamily: "mono", start: t0 + 1 })));
    });
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05010f", color2: "#1a0638" },
      backLayers: [{ ...trophy("trophy", [400, -100, 1400, 1200], { d: [[0, 9], [d, 8.2]], az: [[0, 40], [d, 140]], el: [[0, 8], [d, 12]] }), opacity: 0.35 }],
      layers: Ls, camera: { keys: [{ t: 0, zoom: 1 }, { t: d, zoom: 1.03, ease: "linear" }] }, components: [] });
  }

  // 4. Versus: two finalists slam in from the sides, VS with lightning bolts, energy beams collide, camera shakes on the beat.
  {
    const sc = tl[3], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d, 140)];
    [TEAMS[0], TEAMS[1]].forEach((tm, i) => {
      const L0 = i === 0, x = L0 ? 120 : 1180, t0 = 0.3 + i * 0.5, id = `fin${i}`;
      Ls.push(rect(`${id}Beam`, "Energy beam", { x: L0 ? 0 : W / 2, y: 470, width: W / 2, height: 40, radius: 20, fill: tm.col, start: 2.4,
        tracks: [K("width", [[2.4, 0], [3.2, W / 2, "easeIn"]]), K("x", L0 ? [[2.4, 0], [3.2, 0]] : [[2.4, W], [3.2, W / 2, "easeIn"]]), S("opacity", (t) => 0.5 + 0.4 * Math.abs(Math.sin(t * 9)), 2.4, d, 60)] }));
      Ls.push(group(id, `Finalist ${tm.name}`, { x, y: 250, width: 620, height: 520, start: t0, tracks: [K("x", [[t0, L0 ? -700 : W + 100], [t0 + 0.4, x, "easeIn"], [t0 + 0.55, x + (L0 ? -20 : 20)], [t0 + 0.7, x, "easeOut"]]),
        S("y", (t) => 250 + 10 * Math.sin(t * 2 + i), 0, d, 40)] }));
      const P = (l) => ({ ...l, parentId: id });
      Ls.push(P(circle(`${id}Aura`, "Aura", { x: 110, y: 20, width: 400, height: 400, fill: tm.col, tracks: [S("opacity", (t) => 0.12 + 0.08 * Math.sin(t * 4), 0, d, 40), S("scale", (t) => 1 + 0.06 * Math.sin(t * 4), 0, d, 40)] })));
      Ls.push(P(icon(`${id}Ic`, "Finalist emblem", { icon: tm.icon, x: 200, y: 100, width: 220, height: 220, fill: tm.col, shadowBlur: 40, shadowY: 0, shadowColor: tm.col })));
      Ls.push(P(text(`${id}Name`, "Finalist name", { text: tm.name, x: 0, y: 360, width: 620, height: 80, fontSize: 64, fontWeight: 900, fill: "#ffffff", align: "center" })));
      Ls.push(P(text(`${id}Tag`, "Finalist tag", { text: `[ ${tm.tag} ]`, x: 0, y: 440, width: 620, height: 40, fontSize: 30, fill: tm.col, align: "center", fontFamily: "mono" })));
    });
    Ls.push(text("vs", "VS mark", { text: "VS", x: 760, y: 380, width: 400, height: 240, fontSize: 220, fontWeight: 900, fill: "#ffffff", align: "center", start: 1.4, shadowBlur: 60, shadowY: 0, shadowColor: "#ffd740",
      tracks: [K("scale", [[1.4, 3], [1.62, 0.9, "easeIn"], [1.8, 1, "easeOut"]]), K("opacity", [[1.4, 0], [1.5, 1]]), S("rotation", (t) => (t > 3.2 ? 3 * Math.sin(t * 22) * Math.exp(-(t - 3.2) * 2) : 0), 1.4, d, 60)] }));
    for (let k = 0; k < 3; k++) { const x = 820 + k * 90, t0 = 1.6 + k * 0.9; Ls.push(path(`bolt${k}`, `Lightning bolt ${k}`, { x, y: 140, width: 120, height: 300, d: "M 70 0 L 20 130 L 60 130 L 30 300 L 110 110 L 66 110 L 100 0 Z", fill: "#ffd740",
      start: t0, end: t0 + 0.5, tracks: [K("opacity", [[t0, 1], [t0 + 0.1, 0.2], [t0 + 0.2, 1], [t0 + 0.5, 0]]), K("scale", [[t0, 0.7], [t0 + 0.2, 1.1]])] })); }
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, t0 = 3.2; Ls.push(circle(`clash${k}`, `Clash spark ${k}`, { x: 950, y: 480, width: 14, height: 14, fill: k % 2 ? "#00e5ff" : "#ff4081", start: t0,
      tracks: [K("x", [[t0, 950], [t0 + 1, 950 + Math.cos(a) * 520, "easeOut"]]), K("y", [[t0, 480], [t0 + 1, 480 + Math.sin(a) * 320, "easeOut"]]), K("opacity", [[t0, 1], [t0 + 1.2, 0]])] })); }
    Ls.push(text("finalTx", "Final caption", { text: "BEST OF FIVE · WINNER TAKES THE CUP", x: 0, y: 860, width: W, height: 50, fontSize: 34, fill: "#ffd740", align: "center", fontFamily: "mono", start: 4.4, enter: "rise" }));
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05010f", color2: "#330a2e" }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1.1 }, { t: 1.8, zoom: 1, ease: "easeOut" }, { t: 3.2, zoom: 1.06, ease: "easeIn" }, { t: 3.4, zoom: 1 }, { t: d, zoom: 1.04, ease: "linear" }],
        shakes: [{ t: 0.75, dur: 0.25, amp: 10 }, { t: 1.6, dur: 0.3, amp: 16 }, { t: 3.2, dur: 0.6, amp: 26 }, { t: 7.4, dur: 0.3, amp: 8 }] },
      components: [{ use: "flash", id: "clashFlash", at: 3.2, dur: 0.4, color: "#ffffff", opacity: 0.8 }, { use: "flash", id: "endFlash", at: 9.7, dur: 0.3, color: "#ffd740", opacity: 0.5 }] });
  }

  // 5. Title drop: the console-style device explodes into pixel blocks that assemble NEON LEAGUE.
  {
    const sc = tl[4], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d, 90)];
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "burst", color: "#16052e", rays: 18, spin: 10, confetti: 0 }, layers: Ls,
      camera: { keys: [{ t: 0, zoom: 1.3 }, { t: 1, zoom: 1, ease: "easeOut" }, { t: d, zoom: 1.04, ease: "linear" }], shakes: [{ t: 1.4, dur: 0.6, amp: 22 }] },
      components: [
        { use: "device", id: "console", color: "#ff4081", bezel: "#120a24", buttonA: "#00e5ff", buttonB: "#ffd740", screen: "#05010f", explodeAt: 1.4, shadow: "#00000066", x: 620, y: 0 },
        { use: "explosion", id: "boom", at: 1.4, source: "console", fragments: 26, sparks: 16, rings: ["#00e5ff", "#ffd740", "#ff4081"] },
        { use: "blockTitle", id: "title", text: "NEON LEAGUE", at: 2.4, from: "explosion", maxCell: 38, palettes: [["#00e5ff", "#ff4081", "#ffd740", "#b388ff"], ["#ff4081", "#ffd740", "#00e5ff", "#b388ff"]], glow: "#ff4081" },
        { use: "textTitle", id: "season", text: "SEASON 07 · GRAND FINAL", at: 6.2, entrance: "rise", fontSize: 44, weight: 800, color: "#ffd740", glow: "none", outline: "none", extrude: "#00000080", center: [960, 860] },
      ] });
  }

  // 6. Broadcast card: schedule lower-third, platforms, sponsor-safe end slate.
  {
    const sc = tl[5], d = sc.duration, G = (t) => sc.start + t, Ls = [...ambient(d, G), ...gridLines(d)];
    Ls.push(group("lt", "Lower third", { x: 96, y: 700, width: 1100, height: 220, start: 0.4, tracks: [K("x", [[0.4, -1200], [1.1, 96, "easeOut"]])] }));
    const P = (l) => ({ ...l, parentId: "lt" });
    Ls.push(P(rect("ltBg", "Lower third panel", { x: 0, y: 0, width: 1100, height: 220, radius: 18, fill: "#120a24", stroke: "#00e5ff", strokeWidth: 2, shadowBlur: 40, shadowY: 0, shadowColor: "#00e5ff44" })));
    Ls.push(P(rect("ltBar", "Accent bar", { x: 0, y: 0, width: 14, height: 220, radius: 7, fill: "#ff4081" })));
    Ls.push(P(text("ltH", "Schedule heading", { text: "GRAND FINAL · SATURDAY 20:00", x: 40, y: 30, width: 1000, height: 54, fontSize: 46, fontWeight: 900, fill: "#ffffff", start: 0.9, enter: "rise" })));
    Ls.push(P(text("ltS", "Schedule details", { text: "Live on the arena stream · all times local · fictional event", x: 40, y: 100, width: 1000, height: 32, fontSize: 26, fill: "#b0bec5", start: 1.2, enter: "rise" })));
    ["videogame_asset", "headset", "live_tv"].filter((x) => x !== "live_tv").concat(["cast"]).forEach((ic, i) => Ls.push(P(icon(`ltIc${i}`, "Platform icon", { icon: ic, x: 40 + i * 70, y: 150, width: 44, height: 44, fill: "#00e5ff", start: 1.5 + i * 0.2, enter: "scale" }))));
    Ls.push(text("watch", "Call to action", { text: "WATCH LIVE ▸", x: 1300, y: 770, width: 520, height: 70, fontSize: 56, fontWeight: 900, fill: "#ffd740", align: "right", start: 2, enter: "slide",
      tracks: [S("scale", (t) => 1 + 0.04 * Math.sin(t * 5), 2, d, 40)] }));
    Ls.push(...lowerRail(sc));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "radial", color: "#05010f", color2: "#24074a" },
      backLayers: [trophy("trophy", [700, -120, 1300, 1000], { d: [[0, 8], [d, 7.2]], az: [[0, -20], [d, 60]], el: [[0, 12], [d, 10]] })],
      layers: Ls, components: [{ use: "textTitle", id: "brand", text: "NEON LEAGUE", at: 0.2, entrance: "slam", fontSize: 120, weight: 900, color: "#ffffff", glow: "#ff4081", outline: "#05010f", extrude: "#3a0d40", center: [560, 260] },
        { use: "sparkles", id: "endSpark", area: [100, 160, 900, 220], at: 0.5, count: 12, colors: ["#ffffff", "#00e5ff", "#ffd740"], size: 28 }] });
  }

  return {
    name: meta.title, format: "16:9", seed: 707, volume: 0.9,
    palette: { label: "Neon arena (Material Pink A200, Cyan A400, Amber A200, Deep Purple A100)", background: "#05010f", surface: "#120a24", accent: "#ff4081", secondary: "#00e5ff", text: "#ffffff", muted: "#b0bec5", line: "#311b92", glow: "#00e5ff", highlight: "#ffd740" },
    sounds: [
      { time: 0.2, sound: "hum", duration: 0.6 }, ...[0.6, 2.8, 5].map((t) => ({ time: t, sound: "kick" })), ...[0.6, 2.8, 5].map((t) => ({ time: t + 0.3, sound: "glitch" })), { time: 7.2, sound: "whooshUp", duration: 0.5 },
      { time: tl[1].start, sound: "logoHit" }, { time: tl[1].start + 0.2, sound: "whoosh", duration: 2.4 }, { time: tl[1].start + 3.4, sound: "arpRiser" },
      ...TEAMS.map((_, i) => ({ time: tl[2].start + 0.8 + i * 2.6, sound: "whoosh", duration: 0.5 })), ...TEAMS.map((_, i) => ({ time: tl[2].start + 1.3 + i * 2.6, sound: "land" })),
      { time: tl[3].start + 0.6, sound: "land" }, { time: tl[3].start + 1.1, sound: "land" }, { time: tl[3].start + 1.6, sound: "logoHit" }, ...[1.6, 2.5, 3.4].map((t) => ({ time: tl[3].start + t, sound: "glitch" })),
      { time: tl[3].start + 3.2, sound: "explosion", gain: 0.8 }, { time: tl[3].start + 9.6, sound: "whooshUp", duration: 0.4 },
      { time: tl[5].start + 0.4, sound: "whoosh", duration: 0.7 }, { time: tl[5].start + 2, sound: "coin" },
    ],
    duck: [{ time: tl[3].start + 3.2, depth: 0.5, length: 0.6 }],
    scenes,
  };
}

const brief = {
  concept: `Create **NEON LEAGUE**, an original 62-second broadcast opening for a fictional esports grand final, in a synthwave arena style: near-black purple space, hot-pink and cyan neon, gold for victory. It must feel like a live broadcast: a punchy countdown, a hero 3D trophy, four team reveals, a versus clash and a title drop, ending on a schedule card. All teams, stats and the event are fictional.`,
  deliverable: [
    "Six scenes: Countdown 8 s · Arena reveal 12 s · The contenders 14 s · Versus 10 s · Title drop 10 s · Broadcast card 8 s.",
    "Persistent broadcast language in every scene: neon floor grid scrolling to the horizon, 10 sweeping laser beams, 40 rising sparks, a ‘● LIVE · GRAND FINAL’ bug and a progress rail.",
    "One hero object (the procedural trophy: plinth, neon ring, liquid-metal base/stem/cup/handles, glass gem, gas halo) reused in three scenes with different camera moves.",
  ],
  paletteUse: { background: "space", surface: "cards and panels", accent: "neon pink: grid, bug, accent bars", secondary: "neon cyan: rings, lasers, glows", text: "titles", muted: "stat labels, details", line: "dividers", glow: "glow colour", highlight: "gold: trophy, VS, call to action" },
  typography: [
    "Countdown numerals 380 px black weight with a cyan glow; section headings 52–84 px black; team names 40–64 px black; mono captions 18–34 px for seeds, stats and schedule details.",
    "The block-letter title uses the pixel font (blockTitle) so it can be built from the explosion fragments.",
    "Everything sits inside 96 px safe margins; the LIVE bug is top-right, the rail is bottom.",
  ],
  layers: [
    ["Background", "radial purple gradient; a spinning burst in the title scene"],
    ["Laser beams ×10", "thin neon bars sweeping ±22° on individual phases with flickering opacity"],
    ["Floating sparks ×40", "rise continuously and twinkle"],
    ["Floor grid", "12 horizontal lines scrolling toward camera (faster in the versus scene), 15 perspective lines, a pulsing horizon glow"],
    ["Countdown (scene 1)", "3-2-1 numerals slam on kicks with glitch slices, two shock rings each, a scan line and a pulsing label"],
    ["Trophy (3D)", "dolly from 14 to 6.6 units with a 110° orbit and the lights coming up; idles at 35 % opacity behind the team cards; returns for the end card"],
    ["Spotlight cones ×4 + crowd lights ×30 (scene 2)", "swinging cones and a bobbing, blinking audience"],
    ["Team cards ×4 (scene 3)", "rise in with backOut and tilt, spinning badge, icon pop, seed, name, three animated stat bars, ‘illustrative’ note"],
    ["Versus (scene 4)", "finalists slam in from both sides with auras, the VS mark slams with a gold glow, three lightning bolts strobe, energy beams collide, 24 clash sparks burst, camera shakes"],
    ["Title drop (scene 5)", "a neon handheld device swells and explodes; fragments and 3D cubes scatter; pixel blocks assemble NEON LEAGUE; season line rises"],
    ["Broadcast card (scene 6)", "lower third with schedule, platform icons, a pulsing WATCH LIVE call to action, the brand slam and sparkles over the trophy"],
  ],
  beats: [
    "Hum, then 3-2-1 on kick drums with glitch, shake and rings; white flash into the arena.",
    "The trophy rises out of darkness as the lights come up; spotlights swing; eyebrow and title at 3.4 s.",
    "Four team cards land every 2.6 s; stat bars fill; the trophy turns behind them.",
    "Finalists slam in, VS hits with lightning, beams collide at 3.2 s with a flash, sparks and the biggest shake.",
    "The device explodes at 1.4 s; blocks assemble the title by ~4.5 s; season line at 6.2 s.",
    "Brand slam, lower third slides in, WATCH LIVE pulses; hold.",
  ],
  motion: [
    "Hits are short and hard: 0.22 s easeIn scale-downs, 0.14 s easeOut settles; camera shakes 0.25–0.6 s with amplitude 8–26 px on impacts only.",
    "Ambient motion (lasers, sparks, grid) never stops so cuts feel like a live feed.",
    "The 3D trophy only moves its camera; the object itself spins via speed and bobbing gem.",
  ],
  sound: [
    "Kick + glitch on each countdown number, a logo hit on the arena reveal, whoosh/land pairs for each team card, glitches on the lightning, an explosion with music ducking on the clash, the device explosion and block-title sounds from the components, a coin on WATCH LIVE.",
  ],
  customise: [
    "Rename the league, teams, icons and colours; keep four teams (or two for a single match: drop scene 3 to 6 s).",
    "Replace the trophy with device3D (a console or laptop) for a hardware launch, or productJar for a cosmetics drop.",
    "For a real event, use real team names only with permission and keep stats labelled.",
  ],
  honesty: ["Teams, stats and schedule are fictional; label them as such on screen when the user does not supply real data."],
};

module.exports = { meta, build, brief };
