"use strict";
// Shared helpers for the master-prompt demo builders (examples/prompt-demos/*.cjs).
// Everything is deterministic: the same code always produces the same spec.

const r3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// Keyframe track from [[t, value, easing?], ...]; times are clamped to [0, dur] and de-duplicated.
function K(property, keys, { loop = false, dur = Infinity } = {}) {
  const kf = [];
  let last = -1;
  for (const [time, value, easing] of keys) {
    const t = Math.round(Math.min(Math.max(0, time), dur) * 1000) / 1000;
    if (t <= last) continue;
    last = t;
    kf.push({ time: t, value: typeof value === "number" ? r3(value) : value, ...(easing ? { easing } : {}) });
  }
  if (kf.length < 2) return null;
  return { property, keyframes: kf, ...(loop ? { loop: true } : {}) };
}
// Samples fn(localTime) into a linear track with n keys over [t0, t1].
function S(property, fn, t0, t1, n = 40) {
  const keys = [];
  n = Math.max(2, Math.min(100, n));
  for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * i) / (n - 1); keys.push([t, fn(t), "linear"]); }
  return K(property, keys);
}
const tracks = (...list) => list.flat().filter(Boolean);

function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(a + (b - a + 1) * next());
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  return next;
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixHex = (a, b, u) => toHex(hex(a).map((v, i) => lerp(v, hex(b)[i], clamp(u))));
// Colour at global time T from stops [[T, "#hex"], ...].
function gradientAt(stops, T) {
  if (T <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (T <= stops[i][0]) return mixHex(stops[i - 1][1], stops[i][1], smooth((T - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])));
  return stops[stops.length - 1][1];
}
// Value at global time T from stops [[T, v], ...] with smooth easing.
function curveAt(stops, T) {
  if (T <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (T <= stops[i][0]) return lerp(stops[i - 1][1], stops[i][1], smooth((T - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])));
  return stops[stops.length - 1][1];
}
// Colour track sampled from a function of local time.
function C(property, fn, t0, t1, n = 24) {
  const keys = [];
  for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * i) / (n - 1); keys.push([t, fn(t), "linear"]); }
  return K(property, keys);
}

// Scene timeline: [{id, name, duration}] -> starts, so builders can write functions of global time.
function timeline(list) {
  let t = 0;
  return list.map((s) => { const o = { ...s, start: t, end: t + s.duration }; t += s.duration; return o; });
}

// Raw layer helpers (stage/design px). `name` feeds the shot sheet.
const layer = (type, id, name, props = {}) => ({ id, name, type, enter: "none", ...props, tracks: tracks(props.tracks || []) });
const rect = (id, name, p) => layer("rect", id, name, p);
const circle = (id, name, p) => layer("circle", id, name, p);
const text = (id, name, p) => layer("text", id, name, { fontWeight: 700, ...p });
const path = (id, name, p) => layer("path", id, name, p);
const icon = (id, name, p) => layer("icon", id, name, p);
const line = (id, name, p) => layer("line", id, name, p);
const group = (id, name, p) => layer("group", id, name, p);

// Simple 5x7 block font for particle targets and pixel words.
const FONT5 = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"], E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"], R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."], W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
};
function wordCells(word, cell, cx, cy) {
  const cells = [], w = word.length * 6 - 1;
  [...word].forEach((ch, i) => FONT5[ch].forEach((row, r) => [...row].forEach((c, k) => {
    if (c === "#") cells.push([cx + (i * 6 + k - w / 2 + 0.5) * cell, cy + (r - 3) * cell]);
  })));
  return cells;
}

// Motion-design accent kit: subtle, distinct animated details for frame edges and focal points.
// Each item is its own layer family (unique name), so a scene gains real variety without clutter.
// opts: {a, b} colours, focus [x,y], W, H, T0 (global start), only: [...keys] or skip: [...keys].
// Ring of `segs` arc dashes inside a (2r)×(2r) box (paths can rotate about their box centre).
function dashedRing(r, segs, fill = 0.45) {
  let dd = "";
  for (let k = 0; k < segs; k++) {
    const a0 = (k / segs) * Math.PI * 2, a1 = a0 + (fill * Math.PI * 2) / segs, p = (a) => `${Math.round((r + Math.cos(a) * r) * 10) / 10} ${Math.round((r + Math.sin(a) * r) * 10) / 10}`;
    dd += `M ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} `;
  }
  return dd.trim();
}
function accents(d, opts = {}) {
  const { a = "#ffffff", b = "#888888", focus = [960, 540], W = 1920, H = 1080, T0 = 0, op = 1 } = opts, out = [], n = Math.max(8, Math.round(d * 3));
  const want = (k) => (opts.only ? opts.only.includes(k) : !(opts.skip || []).includes(k));
  const sin = (t, f, p = 0) => Math.sin((T0 + t) * f + p);
  if (want("brackets")) [[60, 50, 0], [W - 110, 50, 90], [W - 110, H - 110, 180], [60, H - 110, 270]].forEach(([x, y, r], i) =>
    out.push(path(`acBracket${i}`, `Frame bracket ${["top-left", "top-right", "bottom-right", "bottom-left"][i]}`, { x, y, width: 50, height: 50, rotation: r, d: "M 0 50 L 0 0 L 50 0", fill: "none", stroke: a, strokeWidth: 3,
      tracks: [S("scale", (t) => 1 + 0.08 * sin(t, 2.2, i), 0, d, n), S("opacity", (t) => op * (0.35 + 0.25 * sin(t, 2.2, i)), 0, d, n)] })));
  if (want("reticle")) {
    out.push(path("acReticle", "Focus reticle ring", { x: focus[0] - 70, y: focus[1] - 70, width: 140, height: 140, d: dashedRing(70, 12, 0.45), fill: "none", stroke: a, strokeWidth: 2,
      tracks: [S("rotation", (t) => (T0 + t) * 40, 0, d, n), S("opacity", (t) => op * (0.25 + 0.15 * sin(t, 1.6)), 0, d, n)] }));
    out.push(circle("acReticleDot", "Focus reticle pulse", { x: focus[0] - 6, y: focus[1] - 6, width: 12, height: 12, fill: a, tracks: [S("scale", (t) => 1 + 0.8 * Math.abs(sin(t, 3)), 0, d, n), S("opacity", (t) => op * 0.5, 0, d, 2)] }));
  }
  if (want("orbit")) out.push(path("acOrbit", "Dashed orbit ring", { x: focus[0] - 330, y: focus[1] - 330, width: 660, height: 660, d: dashedRing(330, 60, 0.15), fill: "none", stroke: b, strokeWidth: 1.5,
    tracks: [S("rotation", (t) => -(T0 + t) * 12, 0, d, n), S("opacity", (t) => op * (0.22 + 0.1 * sin(t, 0.9)), 0, d, n)] }));
  if (want("scan")) out.push(rect("acScan", "Scan line", { x: 0, y: 0, width: W, height: 3, radius: 0, fill: a, tracks: [S("y", (t) => (((T0 + t) * 140) % H), 0, d, Math.min(100, Math.round(d * 12))), S("opacity", () => op * 0.12, 0, d, 2)] }));
  if (want("sweep")) out.push(rect("acSweep", "Diagonal light sweep", { x: -600, y: -200, width: 260, height: 1500, radius: 0, rotation: 20, fill: "#ffffff",
    tracks: [S("x", (t) => -600 + (((T0 + t) * 260) % (W + 1200)), 0, d, Math.min(100, Math.round(d * 6))), S("opacity", () => op * 0.035, 0, d, 2)] }));
  if (want("ruler")) {
    const ticks = Array.from({ length: Math.ceil(W / 40) + 2 }, (_, k) => `M ${k * 40} 0 L ${k * 40} ${k % 5 ? 8 : 16}`).join(" ");
    for (let i = 0; i < 2; i++) out.push(path(`acRuler${i}`, `Edge ruler ${i ? "bottom" : "top"}`, { x: -40, y: i ? H - 30 : 14, width: W + 80, height: 16, d: ticks, fill: "none", stroke: b, strokeWidth: 2,
      tracks: [i ? K("x", [[0, 0], [4 / 3, -40]], { loop: true }) : K("x", [[0, -40], [4 / 3, 0]], { loop: true }), S("opacity", () => op * 0.3, 0, d, 2)] }));
  }
  if (want("timecode")) out.push({ id: "acTimecode", name: "Timecode readout", type: "counter", enter: "none", x: W - 340, y: H - 82, width: 250, height: 26, fontSize: 18, fontWeight: 600, fill: b, align: "right",
    prefix: "TC ", suffix: " s", decimals: 1, valueFrom: T0, valueTo: T0 + d, opacity: op * 0.7, tracks: [K("progress", [[0, 0], [d, 1, "linear"]])] });
  if (want("signal")) for (let i = 0; i < 5; i++) out.push(rect(`acSignal${i}`, `Signal meter bar ${i + 1}`, { x: 96 + i * 12, y: H - 60, width: 8, height: 30, radius: 2, fill: a,
    tracks: [S("height", (t) => 8 + 22 * Math.abs(sin(t, 4 + i, i * 1.3)), 0, d, Math.min(100, n * 2)), S("y", (t) => H - 30 - (8 + 22 * Math.abs(sin(t, 4 + i, i * 1.3))), 0, d, Math.min(100, n * 2)), S("opacity", () => op * 0.5, 0, d, 2)] }));
  if (want("flare")) [0, 1, 2].forEach((k) => out.push(circle(`acFlare${k}`, `Lens flare ${k + 1}`, { x: 0, y: 0, width: 40 + k * 50, height: 40 + k * 50, fill: k === 1 ? b : a,
    tracks: [S("x", (t) => focus[0] + (W / 2 - focus[0]) * (0.6 + k * 0.5) + 80 * sin(t, 0.4) - (20 + k * 25), 0, d, n), S("y", (t) => focus[1] + (H / 2 - focus[1]) * (0.6 + k * 0.5) + 40 * sin(t, 0.3) - (20 + k * 25), 0, d, n),
      S("opacity", (t) => op * (0.05 + 0.04 * sin(t, 1.2, k)), 0, d, n)] })));
  if (want("chevrons")) for (let i = 0; i < 3; i++) out.push(path(`acChevron${i}`, `Flow chevron ${i + 1}`, { x: W - 200 + i * 28, y: H / 2 - 20, width: 20, height: 40, d: "M 0 0 L 20 20 L 0 40", fill: "none", stroke: a, strokeWidth: 3,
    tracks: [S("opacity", (t) => op * Math.max(0.08, Math.sin((T0 + t) * 4 - i * 0.9)) * 0.6, 0, d, Math.min(100, n * 2))] }));
  return out;
}

module.exports = { r3, clamp, lerp, smooth, K, S, C, tracks, rng, mixHex, gradientAt, curveAt, timeline, layer, rect, circle, text, path, icon, line, group, wordCells, accents, dashedRing };
