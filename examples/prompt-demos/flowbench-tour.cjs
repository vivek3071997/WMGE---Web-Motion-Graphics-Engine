"use strict";
// FLOWBENCH — a 66-second product tour of a fictional visual data-pipeline tool.
// Problem → reveal → build a graph → run it live → collaborate → deploy → end card. Every number shown is labelled demo data.

const meta = {
  key: "flowbench-tour", title: "FLOWBENCH / Software product tour", category: "Master prompts", format: "16:9",
  summary: "A 66-second SaaS product tour for a fictional visual pipeline tool: chaotic scripts and failing logs give way to a clean app window where a cursor builds a node graph, runs it live (status lights, progress bars, counters, chart, logs), collaborates with three teammates and deploys to three regions.",
  tags: ["Software / UI", "Product tour", "Cursor", "Connectors", "Counters", "Charts", "66 s"],
  music: { style: "corporate-uplift" },
};

const W = 1920, H = 1080;
const SCENES = [
  { id: "mess", name: "The mess", duration: 10 },
  { id: "reveal", name: "Meet Flowbench", duration: 12 },
  { id: "run", name: "Run it live", duration: 14 },
  { id: "team", name: "Build together", duration: 12 },
  { id: "ship", name: "Ship it", duration: 10 },
  { id: "cta", name: "End card", duration: 8 },
];
// App geometry (stage px): window and node positions inside it.
const APP = { x: 260, y: 228, w: 1400, h: 780 };
const NODES = [
  { id: "src", icon: "dns", label: "Orders DB", kind: "Source", x: 330, y: 300 },
  { id: "clean", icon: "functions", label: "Clean & join", kind: "Transform", x: 610, y: 180 },
  { id: "check", icon: "verified", label: "Validate", kind: "Quality", x: 610, y: 430 },
  { id: "model", icon: "psychology", label: "Forecast", kind: "Model", x: 900, y: 300 },
  { id: "dash", icon: "dashboard", label: "Sales board", kind: "Output", x: 1160, y: 300 },
];
const EDGES = [["src", "clean"], ["src", "check"], ["clean", "model"], ["check", "model"], ["model", "dash"]];
const CURSOR_D = "M 0 0 L 0 30 L 8 23 L 14 36 L 20 33 L 14 21 L 25 21 Z";

function build(L) {
  const { K, S, rng, rect, circle, text, path, icon, line, group, timeline, clamp, accents } = L;
  const tl = timeline(SCENES), R = rng(42);
  const blobs = Array.from({ length: 8 }, (_, i) => ({ x: R.range(-100, W - 300), y: R.range(-100, H - 300), s: R.range(260, 520), v: R.range(8, 20), ph: R.range(0, 6), col: ["$accent", "$secondary", "$glow", "$highlight"][i % 4] }));
  const dust = Array.from({ length: 26 }, () => ({ x: R.range(0, W), y: R.range(0, H), s: R.range(3, 7), v: R.range(6, 18), ph: R.range(0, 6) }));

  // Ambient layers present in every scene: soft colour blobs, drifting dust, scene chip, progress rail.
  const ambient = (sc) => {
    const d = sc.duration, G = (t) => sc.start + t, n = Math.round(d * 2), out = [];
    blobs.forEach((b, i) => out.push(circle(`blob${i}`, `Ambient blob ${i}`, { x: b.x, y: b.y, width: b.s, height: b.s, fill: b.col, opacity: 0.07,
      tracks: [S("x", (t) => b.x + 60 * Math.sin(G(t) * 0.12 * (1 + i * 0.1) + b.ph), 0, d, n), S("y", (t) => b.y + 40 * Math.cos(G(t) * 0.1 + b.ph), 0, d, n)] })));
    dust.forEach((p, i) => out.push(circle(`dust${i}`, `Dust particle ${i}`, { x: p.x, y: p.y, width: p.s, height: p.s, fill: "$muted",
      tracks: [K("y", [[0, (((p.y - p.v * sc.start) % H) + H) % H], [d, (((p.y - p.v * sc.start) % H) + H) % H - p.v * d]]), S("opacity", (t) => 0.12 + 0.18 * Math.abs(Math.sin(G(t) * 0.8 + p.ph)), 0, d, n)] })));
    out.push(rect("chip", "Scene chip", { x: 96, y: 60, width: 250, height: 40, radius: 20, fill: "$surface", stroke: "$line", strokeWidth: 1, enter: "slide", start: 0.1 }));
    out.push(text("chipText", "Scene chip label", { text: `${String(SCENES.indexOf(SCENES.find((s) => s.id === sc.id)) + 1).padStart(2, "0")} · ${sc.name.toUpperCase()}`, x: 116, y: 68, width: 230, height: 26, fontSize: 18, fill: "$accent", fontFamily: "mono", enter: "slide", start: 0.15 }));
    out.push(...accents(d, { a: "$accent", b: "$muted", focus: [960, 600], T0: sc.start, op: 0.8, only: ["brackets", "sweep", "ruler", "timecode", "signal", "chevrons"] }));
    out.push(line("railBase", "Progress rail track", { x: 96, y: 1040, x2: W - 96, y2: 1040, stroke: "$line", strokeWidth: 4 }));
    out.push(line("rail", "Progress rail", { x: 96, y: 1040, x2: W - 96, y2: 1040, stroke: "$accent", strokeWidth: 4, tracks: [K("progress", [[0, sc.start / 66], [d, sc.end / 66]])] }));
    return out;
  };
  // Cursor with click ripples: path = [[t, x, y]], clicks = [t].
  const cursor = (id, name, pts, clicks = [], colour = "#1f2933", tag = null) => {
    const out = [group(id, name, { x: pts[0][1], y: pts[0][2], width: 30, height: 40, tracks: [K("x", pts.map(([t, x]) => [t, x, "easeInOut"])), K("y", pts.map(([t, , y]) => [t, y, "easeInOut"])),
      K("scale", clicks.flatMap((c) => [[c - 0.08, 1], [c, 0.82], [c + 0.14, 1]]).length ? [[0, 1], ...clicks.flatMap((c) => [[c - 0.08, 1], [c, 0.82, "easeIn"], [c + 0.14, 1, "easeOut"]])] : [[0, 1], [1, 1]])] })];
    out.push(path(`${id}Arrow`, `${name} arrow`, { parentId: id, x: 0, y: 0, width: 30, height: 40, d: CURSOR_D, fill: colour, stroke: "#ffffff", strokeWidth: 2, shadowBlur: 8, shadowY: 3, shadowColor: "#00000055" }));
    if (tag) {
      out.push(rect(`${id}Tag`, `${name} name tag`, { parentId: id, x: 22, y: 30, width: tag.length * 11 + 20, height: 26, radius: 13, fill: colour }));
      out.push(text(`${id}TagText`, `${name} name`, { parentId: id, text: tag, x: 32, y: 34, width: tag.length * 11 + 10, height: 20, fontSize: 15, fill: "#ffffff" }));
    }
    clicks.forEach((c, i) => {
      const at = (() => { let p = pts[0]; for (const q of pts) if (q[0] <= c) p = q; return p; })();
      out.push(circle(`${id}Click${i}`, `${name} click ripple`, { x: at[1] - 20, y: at[2] - 20, width: 40, height: 40, fill: "none", stroke: colour, strokeWidth: 3, start: c, end: c + 0.6,
        tracks: [K("scale", [[c, 0.3], [c + 0.6, 1.8, "easeOut"]]), K("opacity", [[c, 0.9], [c + 0.6, 0]])] }));
    });
    return out;
  };
  // App window: chrome, sidebar, toolbar and a dotted canvas; floats gently.
  const appWindow = (d, { enterAt = null, scaleTo = null } = {}) => {
    const out = [group("app", "App window", { x: APP.x, y: APP.y, width: APP.w, height: APP.h,
      tracks: [enterAt !== null ? K("scale", [[enterAt, 0.86], [enterAt + 0.9, 1, "backOut"]]) : scaleTo ? K("scale", [[0, 1], [scaleTo[0], scaleTo[1], "easeInOut"]]) : S("scale", () => 1, 0, d, 2),
        enterAt !== null ? K("opacity", [[enterAt, 0], [enterAt + 0.4, 1]]) : null, scaleTo ? K("y", [[0, APP.y], [scaleTo[0], scaleTo[2], "easeInOut"]]) : S("y", (t) => APP.y + 4 * Math.sin(t * 0.9), 0, d, Math.round(d * 2))] })];
    const A = (l) => ({ ...l, parentId: "app" });
    out.push(A(rect("appFrame", "Window frame", { x: 0, y: 0, width: APP.w, height: APP.h, radius: 18, fill: "$surface", stroke: "$line", strokeWidth: 1, shadowBlur: 60, shadowY: 24, shadowColor: "#1a237e33" })));
    out.push(A(rect("titleBar", "Title bar", { x: 0, y: 0, width: APP.w, height: 52, radius: 18, fill: "#eef1f6" })));
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => out.push(A(circle(`light${i}`, `Window light ${i}`, { x: 22 + i * 24, y: 19, width: 14, height: 14, fill: c }))));
    out.push(A(text("appTitle", "Window title", { text: "flowbench — orders-forecast.flow", x: 560, y: 15, width: 400, height: 24, fontSize: 17, fontWeight: 600, fill: "$muted", align: "center" })));
    out.push(A(rect("sidebar", "Sidebar", { x: 0, y: 52, width: 84, height: APP.h - 52, radius: 0, fill: "#f3f5f9" })));
    ["schema", "storage", "query_stats", "history", "groups", "settings"].forEach((ic, i) => out.push(A(icon(`side${i}`, `Sidebar icon ${ic}`, { icon: ic, x: 26, y: 84 + i * 70, width: 32, height: 32, fill: i === 0 ? "$accent" : "$muted",
      tracks: [S("opacity", (t) => 0.55 + 0.45 * (Math.floor(t / 1.2) % 6 === i ? 1 : 0), 0, d, Math.round(d * 4))] }))));
    out.push(A(rect("sideSel", "Sidebar selection", { x: 10, y: 74, width: 64, height: 52, radius: 12, fill: "$accent", opacity: 0.12 })));
    out.push(A(rect("toolbar", "Toolbar", { x: 84, y: 52, width: APP.w - 84, height: 60, radius: 0, fill: "#ffffff", stroke: "$line", strokeWidth: 1 })));
    [["add", "Add node", 110], ["play_arrow", "Run", 260], ["rocket_launch", "Deploy", 380]].forEach(([ic, label, x], i) => {
      out.push(A(rect(`btn${i}`, `Toolbar button ${label}`, { x, y: 64, width: label.length * 11 + 56, height: 36, radius: 10, fill: i === 1 ? "$accent" : "#f3f5f9" })));
      out.push(A(icon(`btnIc${i}`, `Toolbar icon ${label}`, { icon: ic, x: x + 10, y: 70, width: 24, height: 24, fill: i === 1 ? "#ffffff" : "$text" })));
      out.push(A(text(`btnTx${i}`, `Toolbar label ${label}`, { text: label, x: x + 40, y: 72, width: label.length * 11 + 10, height: 22, fontSize: 16, fontWeight: 700, fill: i === 1 ? "#ffffff" : "$text" })));
    });
    for (let gx = 0; gx < 13; gx++) for (let gy = 0; gy < 3; gy++) out.push(A(circle(`dot${gx}x${gy}`, "Canvas grid dot", { x: 130 + gx * 100, y: 170 + gy * 200 + (gx % 2) * 100, width: 5, height: 5, fill: "$line" })));
    return out;
  };
  // A pipeline node: card + icon + label + kind + status light + progress bar. Children of the app window.
  const node = (n, { at = null, status = null, progress = null, d = 12 } = {}) => {
    const id = `n${n.id}`, out = [group(id, `Node ${n.label}`, { parentId: "app", x: n.x, y: n.y, width: 220, height: 96, start: at ?? 0,
      tracks: at === null ? [] : [K("scale", [[at, 0.6], [at + 0.45, 1, "backOut"]]), K("opacity", [[at, 0], [at + 0.25, 1]])] })];
    const C = (l) => ({ ...l, parentId: id });
    out.push(C(rect(`${id}Card`, "Node card", { x: 0, y: 0, width: 220, height: 96, radius: 16, fill: "#ffffff", stroke: "$line", strokeWidth: 2, shadowBlur: 22, shadowY: 8, shadowColor: "#1a237e22" })));
    out.push(C(rect(`${id}IcBg`, "Node icon tile", { x: 14, y: 18, width: 56, height: 56, radius: 14, fill: "$accent", opacity: 0.12 })));
    out.push(C(icon(`${id}Ic`, "Node icon", { icon: n.icon, x: 26, y: 30, width: 32, height: 32, fill: "$accent" })));
    out.push(C(text(`${id}Kind`, "Node kind", { text: n.kind.toUpperCase(), x: 84, y: 20, width: 130, height: 18, fontSize: 13, fill: "$muted", fontFamily: "mono" })));
    out.push(C(text(`${id}Label`, "Node label", { text: n.label, x: 84, y: 42, width: 134, height: 26, fontSize: 20, fill: "$text" })));
    out.push(C(circle(`${id}Status`, "Node status light", { x: 196, y: 12, width: 14, height: 14, fill: status ? status[0][1] : "#b0bec5",
      tracks: status ? [K("fill", status), S("scale", (t) => 1 + 0.18 * Math.max(0, Math.sin(t * 5)), 0, d, Math.min(100, Math.round(d * 6)))] : [] })));
    if (progress) {
      out.push(C(rect(`${id}BarBg`, "Node progress track", { x: 84, y: 76, width: 120, height: 6, radius: 3, fill: "$line" })));
      out.push(C(rect(`${id}Bar`, "Node progress bar", { x: 84, y: 76, width: 2, height: 6, radius: 3, fill: "$secondary", tracks: [K("width", progress)] })));
    }
    return out;
  };
  const edges = (at, particles = 2, stagger = 0.35) => EDGES.map(([a, b], i) => line(`e${a}${b}`, `Connector ${a}→${b}`, { from: `n${a}`, to: `n${b}`, fromAnchor: "right", toAnchor: "left",
    curve: "bezier", stroke: "$accent", strokeWidth: 3, particles, start: at + i * stagger, tracks: [K("progress", [[at + i * stagger, 0], [at + i * stagger + 0.6, 1, "easeOut"]])] }));
  const heading = (title, sub, at = 0.3) => [
    text("h1", "Headline", { text: title, x: 96, y: 112, width: 1400, height: 60, fontSize: 50, fontWeight: 800, fill: "$text", enter: "rise", enterDuration: 0.8, start: at }),
    text("h2", "Sub-headline", { text: sub, x: 98, y: 172, width: 1400, height: 30, fontSize: 24, fontWeight: 500, fill: "$muted", enter: "rise", enterDuration: 0.8, start: at + 0.35 }),
  ];
  const scenes = [];

  // 1. The mess: drifting script snippets, failing terminal, red warnings, a frantic cursor.
  {
    const sc = tl[0], d = sc.duration, L1 = [...ambient(sc), ...heading("Your pipeline lives in twelve scripts.", "Cron jobs, hand-edited SQL and a ticket queue — and it still fails at 2 a.m.")];
    const snippets = ["import pandas as pd", "SELECT * FROM orders", "cron: 0 2 * * *", "df.dropna(inplace=True)", "retry(times=3)", "# TODO fix join", "exit 1", "scp dump.csv prod:/tmp", "UPDATE sales SET", "chmod +x run.sh"];
    snippets.forEach((s, i) => {
      const x = 120 + (i % 5) * 340 + R.range(-30, 30), y = 300 + Math.floor(i / 5) * 300 + R.range(-40, 40), rot = R.range(-8, 8);
      L1.push(group(`snip${i}`, `Script snippet ${i}`, { x, y, width: 300, height: 70, rotation: rot, start: 0.2 + i * 0.15,
        tracks: [S("y", (t) => y + 20 * Math.sin(t * 0.9 + i), 0, d, 20), S("rotation", (t) => rot + 3 * Math.sin(t * 0.6 + i), 0, d, 20), K("opacity", [[0.2 + i * 0.15, 0], [0.5 + i * 0.15, 1]])] }));
      L1.push({ ...rect(`snipBg${i}`, "Snippet card", { x: 0, y: 0, width: 300, height: 70, radius: 12, fill: "#263238", shadowBlur: 20, shadowY: 8, shadowColor: "#00000033" }), parentId: `snip${i}` });
      L1.push({ ...text(`snipTx${i}`, "Snippet code", { text: s, x: 18, y: 22, width: 270, height: 26, fontSize: 18, fontWeight: 500, fill: i % 3 ? "#b2dfdb" : "#ffcc80", fontFamily: "mono" }), parentId: `snip${i}` });
    });
    // Terminal window with log lines appearing, failures in red, a blinking caret.
    L1.push(group("term", "Terminal window", { x: 1180, y: 560, width: 620, height: 380, start: 1, tracks: [K("y", [[1, 620], [1.6, 560, "easeOut"]]), K("opacity", [[1, 0], [1.4, 1]])] }));
    L1.push({ ...rect("termBg", "Terminal body", { x: 0, y: 0, width: 620, height: 380, radius: 16, fill: "#102027", shadowBlur: 40, shadowY: 16, shadowColor: "#00000044" }), parentId: "term" });
    L1.push({ ...icon("termIc", "Terminal icon", { icon: "terminal", x: 20, y: 16, width: 26, height: 26, fill: "#80cbc4" }), parentId: "term" });
    const logs = [["$ ./run_pipeline.sh", "#cfd8dc"], ["[02:00:01] extracting orders…", "#cfd8dc"], ["[02:00:47] join: 18,204 rows dropped", "#ffcc80"], ["[02:01:12] ERROR schema mismatch: sales.amount", "#ff8a80"],
      ["[02:01:12] retry 1/3…", "#cfd8dc"], ["[02:02:30] ERROR timeout", "#ff8a80"], ["[02:02:31] FAILED — paging on-call", "#ff5252"]];
    logs.forEach(([s, c], i) => L1.push({ ...text(`log${i}`, "Terminal log line", { text: s, x: 24, y: 56 + i * 42, width: 580, height: 26, fontSize: 18, fontWeight: 500, fill: c, fontFamily: "mono", start: 1.6 + i * 0.85, enter: "fade", enterDuration: 0.2 }), parentId: "term" }));
    L1.push({ ...rect("caret", "Terminal caret", { x: 24, y: 58, width: 12, height: 24, radius: 2, fill: "#80cbc4", start: 1.6,
      tracks: [K("y", logs.map((_, i) => [1.6 + i * 0.85, 58 + Math.min(i + 1, logs.length - 1) * 42, "step"])), K("opacity", [[1.6, 1], [1.9, 0, "step"], [2.2, 1, "step"]], { loop: true })] }), parentId: "term" });
    // Warning badges popping around the snippets.
    for (let i = 0; i < 6; i++) {
      const x = 180 + i * 260, y = 260 + (i % 2) * 330, t0 = 2.5 + i * 0.9;
      L1.push(icon(`warn${i}`, `Warning badge ${i}`, { icon: "warning", x, y, width: 46, height: 46, fill: "#e53935", start: t0,
        tracks: [K("scale", [[t0, 0.2], [t0 + 0.35, 1.2, "backOut"], [t0 + 0.6, 1]]), S("rotation", (t) => 8 * Math.sin(t * 6 + i), 0, d, 40)] }));
    }
    L1.push(icon("clockIc", "Spinning clock", { icon: "schedule", x: 1700, y: 120, width: 80, height: 80, fill: "$highlight", tracks: [S("rotation", (t) => t * 90, 0, d, 20)] }));
    L1.push(layerOf("counter", "lostCounter", "Manual steps counter", { x: 1380, y: 120, width: 300, height: 80, fontSize: 64, fontWeight: 800, fill: "$highlight", align: "right", valueFrom: 0, valueTo: 14, prefix: "", suffix: " steps",
      tracks: [K("progress", [[0.5, 0], [8, 1, "easeOut"]])] }));
    L1.push(text("lostNote", "Counter note", { text: "illustrative · manual steps per run", x: 1380, y: 200, width: 400, height: 22, fontSize: 16, fill: "$muted", fontFamily: "mono" }));
    L1.push(...cursor("cur", "Cursor", [[0, 900, 700], [1.2, 400, 360], [2.4, 1300, 420], [3.4, 700, 800], [4.6, 1500, 760], [5.8, 300, 600], [7, 1250, 700], [8.4, 960, 540], [10, 980, 560]], [2.4, 4.6, 7]));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background", grid: true, gridSize: 60, gridOpacity: 0.05 }, layers: L1,
      components: [{ use: "flash", id: "cutFlash", at: 9.75, dur: 0.25, color: "#ffffff", opacity: 0.6 }] });
  }

  // 2. Reveal: the window springs in, the cursor adds five nodes and wires them.
  {
    const sc = tl[1], d = sc.duration, L2 = [...ambient(sc), ...heading("Meet Flowbench.", "Draw the pipeline. Flowbench writes, schedules and watches it.", 0.2), ...appWindow(d, { enterAt: 0.3 })];
    NODES.forEach((n, i) => L2.push(...node(n, { at: 2.2 + i * 0.9, d })));
    L2.push(...edges(7, 2, 0.45));
    // Cursor: clicks "Add node" five times, drops each node, then drags the Forecast node slightly.
    const toStage = (x, y) => [APP.x + x, APP.y + y];
    const pts = [[0, 1500, 900]];
    NODES.forEach((n, i) => { const [bx, by] = toStage(140, 82), [nx, ny] = toStage(n.x + 110, n.y + 48); pts.push([1.6 + i * 0.9, bx, by], [2.1 + i * 0.9, nx, ny]); });
    pts.push([7.2, ...toStage(1010, 350)], [8.4, ...toStage(1020, 360)], [10, ...toStage(1200, 600)], [12, ...toStage(1230, 620)]);
    L2.push(...cursor("cur", "Cursor", pts, NODES.map((_, i) => 1.6 + i * 0.9)));
    L2.push(rect("tip", "Tooltip", { x: APP.x + 950, y: APP.y + 470, width: 300, height: 50, radius: 12, fill: "$text", start: 8.6, end: 11.6, enter: "rise", exitDuration: 0.3 }));
    L2.push(text("tipText", "Tooltip text", { text: "Drag to connect · auto-typed", x: APP.x + 966, y: APP.y + 484, width: 280, height: 24, fontSize: 17, fill: "#ffffff", start: 8.7, end: 11.6, enter: "fade", exitDuration: 0.3 }));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background" }, layers: L2, components: [] });
  }

  // 3. Run: press Run; statuses go grey → amber → green in pipeline order; bars fill; counters, chart and logs update.
  {
    const sc = tl[2], d = sc.duration, L3 = [...ambient(sc), ...heading("Run it — and watch every step.", "Live status, row counts and logs on the same canvas. (Demo data.)"), ...appWindow(d)];
    const order = { src: 1.2, clean: 2.6, check: 2.9, model: 4.6, dash: 6.4 };
    NODES.forEach((n) => { const s = order[n.id]; L3.push(...node(n, { d, status: [[0, "#b0bec5"], [s, "#ffb300"], [s + 1.6, "#00c853"]], progress: [[s, 2], [s + 1.6, 120, "easeOut"]] })); });
    L3.push(...edges(0, 5, 0).map((e) => ({ ...e, start: 0, tracks: [] })));
    L3.push(...cursor("cur", "Cursor", [[0, ...[APP.x + 600, APP.y + 300]], [0.9, APP.x + 300, APP.y + 82], [2, APP.x + 330, APP.y + 90], [6, APP.x + 1100, APP.y + 640], [14, APP.x + 1120, APP.y + 650]], [0.9]));
    // Right-hand live panel inside the window: counters, chart, log feed.
    const P = (l) => ({ ...l, parentId: "app" });
    L3.push(P(rect("panel", "Live panel", { x: 1080, y: 470, width: 300, height: 290, radius: 16, fill: "#f7f9fc", stroke: "$line", strokeWidth: 1, enter: "fade", start: 1 })));
    L3.push(P(layerOf("counter", "rows", "Rows processed counter", { x: 1100, y: 486, width: 260, height: 44, fontSize: 36, fontWeight: 800, fill: "$text", valueFrom: 0, valueTo: 1.24, decimals: 2, suffix: " M", start: 1,
      tracks: [K("progress", [[1.2, 0], [8, 1, "easeOut"]])] })));
    L3.push(P(text("rowsLabel", "Rows label", { text: "rows processed (demo data)", x: 1100, y: 530, width: 260, height: 20, fontSize: 14, fill: "$muted", fontFamily: "mono", start: 1 })));
    L3.push(P(layerOf("chart", "chart", "Throughput chart", { x: 1100, y: 560, width: 260, height: 120, values: [12, 18, 26, 31, 44, 52, 61, 70], colors: ["$accent"], maxValue: 80, barGap: 0.3, fontSize: 12,
      labels: ["", "", "", "", "", "", "", ""], start: 1.5, tracks: [K("progress", [[1.5, 0], [9, 1, "easeOut"]])] })));
    ["extract ✓", "clean ✓", "validate ✓", "forecast ✓", "publish ✓"].forEach((s, i) => L3.push(P(text(`feed${i}`, "Log feed line", { text: s, x: 1100, y: 694 + (i % 3) * 20, width: 260, height: 18, fontSize: 14, fill: "$secondary", fontFamily: "mono",
      start: 2 + i * 1.6, end: i < 3 ? 2 + (i + 3) * 1.6 : d, enter: "fade" }))));
    L3.push(rect("toast", "Success toast", { x: 1340, y: 110, width: 420, height: 64, radius: 16, fill: "$text", start: 8.6, enter: "slide", shadowBlur: 30, shadowY: 10, shadowColor: "#00000033" }));
    L3.push(icon("toastIc", "Toast icon", { icon: "check_circle", x: 1358, y: 124, width: 36, height: 36, fill: "#69f0ae", start: 8.7, enter: "scale" }));
    L3.push(text("toastTx", "Toast text", { text: "Run complete · 42 s (demo)", x: 1404, y: 128, width: 350, height: 28, fontSize: 21, fill: "#ffffff", start: 8.7, enter: "fade" }));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background" }, layers: L3, components: [] });
  }

  // 4. Team: three teammates' cursors, avatars, a comment thread, a selection box and version history.
  {
    const sc = tl[3], d = sc.duration, L4 = [...ambient(sc), ...heading("Build it together, in real time.", "Teammates see the same graph, comments and history — no hand-offs."), ...appWindow(d)];
    NODES.forEach((n) => L4.push(...node(n, { d, status: [[0, "#00c853"], [d, "#00c853"]] })));
    L4.push(...edges(0, 3, 0).map((e) => ({ ...e, start: 0, tracks: [] })));
    const st = (x, y) => [APP.x + x, APP.y + y];
    L4.push(...cursor("curA", "Teammate Ana", [[0, ...st(400, 600)], [2, ...st(660, 230)], [4.5, ...st(700, 250)], [7, ...st(380, 340)], [12, ...st(420, 380)]], [2, 7], "#d81b60", "Ana"));
    L4.push(...cursor("curB", "Teammate Ben", [[0, ...st(1200, 200)], [3, ...st(960, 340)], [6, ...st(980, 360)], [9, ...st(1180, 330)], [12, ...st(1150, 360)]], [3, 9], "#00897b", "Ben"));
    L4.push(...cursor("curC", "Teammate Chen", [[0, ...st(700, 700)], [2.5, ...st(650, 470)], [5.5, ...st(900, 600)], [8.5, ...st(640, 480)], [12, ...st(660, 500)]], [2.5, 8.5], "#5e35b1", "Chen"));
    ["#d81b60", "#00897b", "#5e35b1", "#3f51b5"].forEach((c, i) => {
      L4.push(circle(`av${i}`, `Avatar ${i}`, { x: 1520 + i * 52, y: 112, width: 56, height: 56, fill: c, stroke: "#ffffff", strokeWidth: 4, start: 0.3 + i * 0.25, enter: "scale" }));
      L4.push(text(`avTx${i}`, "Avatar initial", { text: ["A", "B", "C", "+"][i], x: 1520 + i * 52, y: 126, width: 56, height: 28, fontSize: 22, fill: "#ffffff", align: "center", start: 0.3 + i * 0.25, enter: "fade" }));
    });
    L4.push(rect("sel", "Selection box", { x: APP.x + 590, y: APP.y + 160, width: 260, height: 390, radius: 14, fill: "$accent", opacity: 0.08, stroke: "$accent", strokeWidth: 2, start: 2.2,
      tracks: [K("width", [[2.2, 10], [3.2, 260, "easeOut"]]), K("height", [[2.2, 10], [3.2, 390, "easeOut"]])] }));
    L4.push(group("comment", "Comment bubble", { x: APP.x + 880, y: APP.y + 120, width: 360, height: 120, start: 4.4, tracks: [K("scale", [[4.4, 0.6], [4.8, 1, "backOut"]]), K("opacity", [[4.4, 0], [4.6, 1]])] }));
    L4.push({ ...rect("commentBg", "Comment card", { x: 0, y: 0, width: 360, height: 120, radius: 18, fill: "#fff8e1", stroke: "#ffca28", strokeWidth: 2 }), parentId: "comment" });
    L4.push({ ...text("commentTx", "Comment text", { text: "Ana: can Validate run before Clean?\nBen: done — re-wired ✓", x: 18, y: 18, width: 330, height: 70, fontSize: 18, fontWeight: 600, fill: "$text", lineHeight: 1.4 }), parentId: "comment" });
    [0, 1, 2].forEach((i) => L4.push({ ...circle(`typing${i}`, "Typing dot", { x: 22 + i * 18, y: 94, width: 10, height: 10, fill: "#ffb300", tracks: [K("y", [[4.8 + i * 0.12, 94], [5.05 + i * 0.12, 86], [5.3 + i * 0.12, 94], [5.8 + i * 0.12, 94]], { loop: true })] }), parentId: "comment" }));
    L4.push(group("history", "Version history panel", { x: W, y: 300, width: 330, height: 420, start: 6.2, tracks: [K("x", [[6.2, W], [7, W - 360, "easeOut"]])] }));
    L4.push({ ...rect("historyBg", "History card", { x: 0, y: 0, width: 330, height: 420, radius: 18, fill: "#ffffff", stroke: "$line", strokeWidth: 1, shadowBlur: 30, shadowY: 10, shadowColor: "#1a237e22" }), parentId: "history" });
    L4.push({ ...text("historyH", "History heading", { text: "Version history", x: 22, y: 20, width: 290, height: 28, fontSize: 22, fill: "$text" }), parentId: "history" });
    ["v14 · Ben re-wired Validate", "v13 · Ana added Forecast", "v12 · Chen tuned schedule", "v11 · First run"].forEach((s, i) => {
      L4.push({ ...circle(`hDot${i}`, "History dot", { x: 24, y: 76 + i * 80, width: 14, height: 14, fill: i ? "$line" : "$accent", start: 7 + i * 0.3, enter: "scale" }), parentId: "history" });
      L4.push({ ...text(`hTx${i}`, "History entry", { text: s, x: 50, y: 70 + i * 80, width: 270, height: 24, fontSize: 17, fontWeight: 600, fill: i ? "$muted" : "$text", start: 7 + i * 0.3, enter: "slide" }), parentId: "history" });
    });
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background" }, layers: L4, components: [] });
  }

  // 5. Ship: deploy modal, environment toggles, checks ticking, a progress ring, three regions lighting up.
  {
    const sc = tl[4], d = sc.duration, L5 = [...ambient(sc), ...heading("Ship to production in one click.", "Checks, approvals and rollout — tracked on the same graph."), ...appWindow(d)];
    NODES.forEach((n) => L5.push(...node(n, { d, status: [[0, "#00c853"], [d, "#00c853"]] })));
    L5.push(...edges(0, 3, 0).map((e) => ({ ...e, start: 0, tracks: [] })));
    L5.push(rect("scrim", "Modal scrim", { x: APP.x, y: APP.y, width: APP.w, height: APP.h, radius: 18, fill: "#0d1b2a", start: 0.4, tracks: [K("opacity", [[0.4, 0], [0.8, 0.35]])] }));
    L5.push(group("modal", "Deploy modal", { x: 560, y: 300, width: 800, height: 520, start: 0.6, tracks: [K("scale", [[0.6, 0.9], [1.1, 1, "backOut"]]), K("opacity", [[0.6, 0], [0.9, 1]])] }));
    const Md = (l) => ({ ...l, parentId: "modal" });
    L5.push(Md(rect("modalBg", "Modal card", { x: 0, y: 0, width: 800, height: 520, radius: 24, fill: "#ffffff", shadowBlur: 60, shadowY: 20, shadowColor: "#00000040" })));
    L5.push(Md(text("modalH", "Modal heading", { text: "Deploy orders-forecast", x: 40, y: 34, width: 600, height: 40, fontSize: 32, fill: "$text" })));
    ["Staging", "Production", "Auto-rollback"].forEach((s, i) => {
      const at = 1.4 + i * 0.6;
      L5.push(Md(text(`envTx${i}`, "Environment label", { text: s, x: 40, y: 110 + i * 64, width: 300, height: 30, fontSize: 22, fontWeight: 600, fill: "$text" })));
      L5.push(Md(rect(`sw${i}`, "Toggle track", { x: 320, y: 110 + i * 64, width: 64, height: 32, radius: 16, fill: "#cfd8dc", tracks: [K("fill", [[at, "#cfd8dc"], [at + 0.3, "#3f51b5"]])] })));
      L5.push(Md(circle(`knob${i}`, "Toggle knob", { x: 324, y: 114 + i * 64, width: 24, height: 24, fill: "#ffffff", tracks: [K("x", [[at, 324], [at + 0.3, 356, "easeOut"]])] })));
    });
    ["Schema checks", "Data tests", "Approval: Ana"].forEach((s, i) => {
      const at = 3.4 + i * 0.7;
      L5.push(Md(icon(`chk${i}`, "Check icon", { icon: "check_circle", x: 440, y: 110 + i * 64, width: 30, height: 30, fill: "#00c853", start: at, enter: "scale" })));
      L5.push(Md(text(`chkTx${i}`, "Check label", { text: s, x: 482, y: 112 + i * 64, width: 280, height: 28, fontSize: 21, fontWeight: 600, fill: "$text", start: at, enter: "slide" })));
    });
    L5.push(Md(circle("ringBg", "Progress ring track", { x: 40, y: 330, width: 140, height: 140, fill: "none", stroke: "#e8eaf6", strokeWidth: 14 })));
    L5.push(Md(path("ring", "Progress ring", { x: 40, y: 330, width: 140, height: 140, d: "M 70 0 A 70 70 0 1 1 69.9 0", fill: "none", stroke: "$accent", strokeWidth: 14, enter: "draw", start: 5.4, enterDuration: 2.4 })));
    L5.push(Md(layerOf("counter", "pct", "Rollout percent", { x: 40, y: 378, width: 140, height: 44, fontSize: 34, fontWeight: 800, fill: "$text", align: "center", valueFrom: 0, valueTo: 100, suffix: "%", start: 5.4, tracks: [K("progress", [[5.4, 0], [7.8, 1, "easeOut"]])] })));
    ["eu-west", "us-east", "ap-south"].forEach((s, i) => {
      const at = 6 + i * 0.6;
      L5.push(Md(rect(`reg${i}`, "Region card", { x: 230 + i * 180, y: 360, width: 160, height: 90, radius: 16, fill: "#f3f5f9", stroke: "$line", strokeWidth: 1, tracks: [K("fill", [[at, "#f3f5f9"], [at + 0.4, "#e8f5e9"]])] })));
      L5.push(Md(icon(`regIc${i}`, "Region icon", { icon: "public", x: 246 + i * 180, y: 376, width: 30, height: 30, fill: "$accent", tracks: [S("rotation", (t) => t * 40, 0, d, 20)] })));
      L5.push(Md(text(`regTx${i}`, "Region label", { text: s, x: 246 + i * 180, y: 414, width: 140, height: 24, fontSize: 18, fontWeight: 700, fill: "$text" })));
    });
    L5.push(...cursor("cur", "Cursor", [[0, 1300, 900], [1.4, 920, 425], [2, 920, 489], [2.6, 920, 553], [4.4, 1250, 760], [10, 1300, 800]], [1.4, 2, 2.6]));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background" }, layers: L5,
      components: [{ use: "sparkles", id: "spark", area: [560, 300, 800, 300], at: 7.9, count: 12, colors: ["$accent", "$secondary", "$highlight"], size: 26 }] });
  }

  // 6. End card: the window shrinks away; brand, tagline, CTA.
  {
    const sc = tl[5], d = sc.duration, L6 = [...ambient(sc), ...appWindow(d, { scaleTo: [1.4, 0.5, 200] })];
    NODES.forEach((n) => L6.push(...node(n, { d, status: [[0, "#00c853"], [d, "#00c853"]] })));
    L6.push(...edges(0, 3, 0).map((e) => ({ ...e, start: 0, tracks: [] })));
    scenes.push({ id: sc.id, name: sc.name, duration: d, background: { type: "solid", color: "$background" }, layers: L6,
      components: [{ use: "ctaFinale", id: "end", brand: "FLOWBENCH", tagline: "Pipelines you can see.", cta: "Fictional product · try the idea at example.com", at: 1.2, color: "$text", accent: "$accent", shadow: "#1a237e1f",
        brandAt: [960, 190], taglineAt: [960, 300], ctaAt: [960, 1000] }] });
  }
  function layerOf(type, id, name, p) { return { id, name, type, enter: "none", ...p, tracks: (p.tracks || []).filter(Boolean) }; }

  return {
    name: meta.title, format: "16:9", seed: 66, volume: 0.9,
    palette: { label: "Material light (Indigo 500, Teal A700, Blue A400, Orange A700)", background: "#f5f7fa", surface: "#ffffff", accent: "#3f51b5", secondary: "#00bfa5", text: "#1f2933", muted: "#607d8b", line: "#cfd8dc", glow: "#2979ff", highlight: "#ff6d00" },
    sounds: [
      ...[2.4, 4.6, 7].map((t) => ({ time: t, sound: "click" })), ...[2.5, 3.4, 4.3, 5.2, 6.1].map((t, i) => ({ time: t, sound: "bonk", gain: 0.25 + i * 0.03 })),
      { time: 9.75, sound: "whoosh", duration: 0.6 },
      ...NODES.map((_, i) => ({ time: tl[1].start + 1.6 + i * 0.9, sound: "click" })), ...NODES.map((_, i) => ({ time: tl[1].start + 2.2 + i * 0.9, sound: "pop" })),
      ...[0, 1, 2, 3, 4].map((i) => ({ time: tl[1].start + 7 + i * 0.45, sound: "tick", gain: 0.6 })),
      { time: tl[2].start + 0.9, sound: "click" }, { time: tl[2].start + 1, sound: "powerOn" }, ...[1.2, 2.6, 2.9, 4.6, 6.4].map((t) => ({ time: tl[2].start + t + 1.6, sound: "chime", note: 88 })),
      { time: tl[2].start + 8.6, sound: "coin" },
      ...[2, 7].map((t) => ({ time: tl[3].start + t, sound: "click", pan: -0.4 })), ...[3, 9].map((t) => ({ time: tl[3].start + t, sound: "click", pan: 0.4 })), { time: tl[3].start + 4.4, sound: "pop" }, { time: tl[3].start + 6.2, sound: "whoosh", duration: 0.5 },
      ...[1.4, 2, 2.6].map((t) => ({ time: tl[4].start + t, sound: "click" })), ...[3.4, 4.1, 4.8].map((t) => ({ time: tl[4].start + t, sound: "tick" })), { time: tl[4].start + 7.9, sound: "arpRiser" },
      { time: tl[5].start + 0.2, sound: "whoosh", duration: 0.8 },
    ],
    scenes,
  };
}

const brief = {
  concept: `Create **FLOWBENCH**, an original 66-second software product tour for a fictional visual data-pipeline tool, in a clean Material light style. It follows one story: a team's pipeline is twelve fragile scripts that fail at 2 a.m.; Flowbench replaces them with a visual graph a cursor builds in seconds, runs live with visible status, shares with teammates and deploys to three regions. Show the product only through a stylised, original app window (no real UI, logos or screenshots), and label every number as demo data.`,
  deliverable: [
    "Six scenes: The mess 10 s · Meet Flowbench 12 s · Run it live 14 s · Build together 12 s · Ship it 10 s · End card 8 s.",
    "Every scene keeps the same ambient system (8 soft colour blobs, 26 drifting dust particles, a scene chip and a film progress rail) so the tour feels like one continuous product world.",
    "The cursor is the protagonist: every action is visibly caused by a click (scale-press + ripple) with a matching click sound.",
  ],
  paletteUse: { background: "canvas", surface: "cards, window", accent: "primary actions, connectors, selection", secondary: "success progress, log feed", text: "headings, labels", muted: "secondary copy, sidebar icons", line: "borders, grid dots", glow: "reserved", highlight: "problem-state counter and clock" },
  typography: [
    "Headline 50 px extra-bold at (96, 112), sub-headline 24 px medium muted at (98, 172); both rise 0.8 s easeOut, staggered 0.35 s.",
    "UI text: window title 17 px semibold centred; node kind 13 px monospace caps; node label 20 px bold; toolbar labels 16 px bold; log lines 18 px monospace.",
    "Numbers: counters 34–64 px extra-bold with a 14–16 px monospace caption that says “demo data” or “illustrative”.",
  ],
  layers: [
    ["Ambient blobs ×8 + dust ×26", "large 7 %-opacity colour circles drifting on slow sines; dust rises continuously and twinkles"],
    ["Scene chip + progress rail", "top-left pill naming the act; 4 px rail at the bottom filling across the whole film"],
    ["Headline + sub-headline", "the claim for each act"],
    ["Script snippets ×10 (scene 1)", "dark code cards with monospace snippets, bobbing and rotating"],
    ["Terminal window (scene 1)", "slides up; seven log lines type in at 0.85 s intervals; errors in red; a blinking caret steps down"],
    ["Warning badges ×6, spinning clock, manual-steps counter (scene 1)", "the cost of the mess"],
    ["App window", "frame, title bar with traffic lights, sidebar with 6 icons (highlight cycles every 1.2 s), toolbar (Add node / Run / Deploy), dotted canvas; floats ±4 px"],
    ["Pipeline nodes ×5", "cards with icon tile, kind, label, status light (grey → amber → green, pulsing), progress bar"],
    ["Connectors ×5", "bezier lines drawing in, then streaming 2–5 particles"],
    ["Cursors", "one presenter cursor; in scene 4 three coloured teammate cursors with name tags; every click scales the cursor and emits a ripple"],
    ["Live panel (scene 3)", "rows counter to 1.24 M (demo), throughput bar chart, scrolling log feed; success toast"],
    ["Collaboration layer (scene 4)", "avatar stack, selection box, comment bubble with typing dots, version-history drawer"],
    ["Deploy modal (scene 5)", "scrim, three toggles switching on, three checks ticking, progress ring + percent counter, three region cards turning green with spinning globes, sparkles"],
    ["End card (scene 6)", "window shrinks and lifts; brand, tagline and a fictional-product CTA"],
  ],
  beats: [
    "Code snippets float in, the terminal types its way to FAILED, warnings pop, the counter climbs, the cursor darts around; white flash cut.",
    "The window springs in (backOut), the cursor clicks “Add node” five times, nodes pop in, connectors draw left-to-right, a tooltip explains dragging.",
    "Run is clicked; statuses light in pipeline order, bars fill, rows counter and chart grow, log feed scrolls, success toast.",
    "Ana, Ben and Chen move around the graph; selection, comment with typing dots, version history slides in.",
    "Deploy modal: toggles, checks, ring to 100 %, regions light up, sparkles.",
    "The window shrinks into the end card; brand slam, tagline, CTA; 1.5 s hold.",
  ],
  motion: [
    "UI motion is short and physical: 0.35–0.55 s backOut pops for cards and nodes, 0.6 s easeOut draws for connectors, 0.8 s rise for headlines.",
    "Cursor paths are eased point-to-point moves (easeInOut) with 0.1–0.2 s dwell before each click; clicks shrink the cursor to 82 % for 0.08 s.",
    "Keep the app window still except a ±4 px float; let the content move. One focal action at a time, ambient motion everywhere else.",
  ],
  sound: [
    "A click on every cursor press, pops when nodes appear, ticks as connectors land, chimes when each node turns green, a coin on the success toast, a riser on 100 % rollout, whooshes on the cut and the end card.",
    "Music sits under the UI sounds: bright, light percussion, no heavy drops.",
  ],
  customise: [
    "Replace FLOWBENCH, node names and icons with your product's real objects (keep five nodes, it reads best).",
    "Swap the problem scene for your users' real pain, but keep it visual (snippets, logs, warnings) rather than text-heavy.",
    "Keep every number labelled “demo data” unless you supply real figures and a source.",
  ],
  honesty: ["The app window is a stylised mock-up, not a screenshot of a real product."],
};

module.exports = { meta, build, brief };
