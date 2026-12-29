"use strict";
// Builds examples/projects/image-logo.motion.json: a vivid 10-second logo sting for the embedded demo mark.
// The logo drops under gravity and bounces onto its card, then a shock ring, confetti and sparkles celebrate it.
// Run: node scripts/build/image-logo.cjs
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../src/engine.js");
const F = require("../../src/flair.js");

const root = path.resolve(__dirname, "../..");
const out = path.join(root, "examples", "projects", "image-logo.motion.json");
const D = 10, FPS = 30, SPECTRUM = F.PALETTES.candy.spectrum;
const LOGO = { x: 380, y: 350, width: 360, height: 300 }, CX = LOGO.x + LOGO.width / 2, CY = LOGO.y + LOGO.height / 2;
// Reuse the existing embedded asset bytes (an original MIT demo mark).
const previous = JSON.parse(fs.readFileSync(out, "utf8"));
const asset = previous.assets.forgeLogo;
if (!asset) throw new Error("examples/projects/image-logo.motion.json is missing the forgeLogo asset");

const k = (pairs, easing = "easeInOut") => pairs.map(([time, value], i) => ({ time, value, ...(i ? { easing } : {}) }));
const text = (id, value, x, y, size, o = {}) => ({ id, type: "text", name: id.replace(/-/g, " "), x, y, width: o.width ?? 1300,
  height: Math.round(size * 1.3 * value.split("\n").length), enter: "rise", enterDuration: 0.75, text: value, fontSize: size, fill: "$text", ...o });

// The logo is a drop: it falls from above the frame, lands on the card floor and bounces to rest.
const [logo] = F.drops({ items: [{ id: "brand-mark", type: "image", name: "Original logo asset", asset: "forgeLogo", ...LOGO, radius: 0, fit: "contain",
  shadowBlur: 40, shadowX: 0, shadowY: 0, shadowColor: "$accent" }], floorY: LOGO.y + LOGO.height, t0: 0.4, d: D, fps: FPS, gravity: 2400, restitution: 0.45, height: 620, spin: 90, upright: true });
// First impact, read from the baked physics track: the ring, confetti and sparks fire exactly on it.
const LAND = logo.tracks.find((t) => t.property === "y").keyframes.find((key) => key.value >= LOGO.y - 3).time;
// The glow "breathes" once the logo has settled.
logo.tracks.push({ property: "shadowBlur", loop: false, keyframes: k([[0, 20], [LAND, 70], [2.2, 34], [6, 54], [D, 34]]) });

// A ring of orbiting dots around the logo: a group that spins about the logo centre.
const orbit = { id: "orbit", type: "group", name: "Orbit ring", x: CX - 230, y: CY - 230, width: 460, height: 460, enter: "scale", start: LAND, enterDuration: 0.6,
  tracks: [{ property: "rotation", loop: false, keyframes: k([[LAND, 0], [D, 220]], "linear") }] };
const orbitDots = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2, s = i % 3 ? 10 : 16, c = SPECTRUM[i % SPECTRUM.length];
  return F.glow({ id: `orbit-dot-${i + 1}`, type: "circle", parentId: "orbit", x: Math.round(230 + Math.cos(a) * 215 - s / 2), y: Math.round(230 + Math.sin(a) * 215 - s / 2),
    width: s, height: s, fill: c, enter: "none" }, c, 12);
});

const layers = [
  ...F.aurora({ d: D, colors: ["$accent", "$secondary", "#7c4dff", "#00e5ff"], count: 4, opacity: 0.14, seed: 7 }),
  ...F.beams({ d: D, x: CX, y: -60, count: 6, colors: ["$accent", "#00e5ff", "$secondary"], opacity: 0.07, seed: 8 }),
  ...F.fireflies({ d: D, fps: FPS, count: 18, box: { x: 60, y: 120, width: 1480, height: 700 }, colors: SPECTRUM, size: [3, 8], seed: 9 }),
  text("eyebrow", "06 / VISUAL EVIDENCE", 100, 65, 18, { fill: "$accent", fontFamily: "mono", enter: "fade", height: 23 }),
  text("title", "A place for your brand.", 96, 112, 68, { fontWeight: 700, start: 0.1, shadowBlur: 30, shadowX: 0, shadowY: 0, shadowColor: "$accent" }),
  text("subtitle", "Original demo logo, embedded in this portable project.", 100, 207, 25, { fill: "$muted", start: 0.2 }),
  F.spring({ id: "evidence-card", type: "rect", name: "evidence card", x: 100, y: 315, width: 920, height: 450, enter: "fade", enterDuration: 0.4, fill: "$surface",
    stroke: "$accent", strokeWidth: 2, radius: 24, start: 0.2, shadowBlur: 34, shadowX: 0, shadowY: 0, shadowColor: "$accent", opacity: 0.94 },
  { property: "scale", from: 0.85, to: 1, t0: 0.2, d: D, fps: FPS, k: 150, c: 12 }),
  // A soft spotlight pool on the card floor that brightens as the logo lands.
  { id: "floor-glow", type: "circle", name: "Floor glow", x: CX - 230, y: LOGO.y + LOGO.height - 34, width: 460, height: 70, fill: "$accent", opacity: 0.2, enter: "none",
    shadowBlur: 50, shadowX: 0, shadowY: 0, shadowColor: "$accent",
    tracks: [{ property: "opacity", loop: false, keyframes: k([[0, 0.05], [LAND, 0.3], [2.4, 0.16], [D, 0.16]]) },
      { property: "scale", loop: false, keyframes: k([[0, 0.5], [LAND, 1.15], [2.4, 1], [D, 1]], "easeOut") }] },
  orbit, ...orbitDots,
  logo,
  ...F.shockwave({ x: CX, y: CY, t0: LAND, d: D, count: 3, size: 860, color: "$accent" }),
  ...F.burst({ x: CX, y: LOGO.y + LOGO.height - 40, t0: LAND, d: D, fps: FPS, count: 44, colors: SPECTRUM, speed: [520, 1100], angle: [-170, -10], gravity: 1700,
    floorY: 760, restitution: 0.4, seed: 11 }),
  ...F.burst({ x: CX, y: CY, t0: LAND, d: D, fps: FPS, count: 18, shape: "spark", size: [4, 8], speed: [300, 700], angle: [-180, 180], gravity: 600, life: 1.2,
    glowBlur: 12, colors: ["#ffffff", "#ffd740", "#00e5ff"], seed: 12, prefix: "spark" }),
  ...F.sparkles({ d: D, count: 14, box: { x: 140, y: 340, width: 840, height: 400 }, colors: ["#ffffff", ...SPECTRUM], size: 16, seed: 13, start: LAND }),
  text("image-note", "ORIGINAL DEMO ASSET · MIT LICENSE", 195, 700, 18, { width: 800, fill: "$muted", fontFamily: "mono", start: 1.6, height: 23 }),
  F.spring(text("evidence-label", "YOUR IMAGE / YOUR STYLE", 1090, 360, 20, { width: 400, fill: "$secondary", start: 0.6, enter: "fade", fontWeight: 700 }),
    { property: "x", from: 1260, to: 1090, t0: 0.6, d: D, fps: FPS, k: 140, c: 11 }),
  F.spring(text("evidence-title", "Edit the scene.\nKeep your assets.", 1090, 415, 43, { width: 410, fontWeight: 700, start: 0.9, enter: "fade",
    shadowBlur: 22, shadowX: 0, shadowY: 0, shadowColor: "$accent" }), { property: "x", from: 1260, to: 1090, t0: 0.9, d: D, fps: FPS, k: 140, c: 11 }),
  F.spring(text("evidence-caption", "Transparent PNG / WebP\nEmbedded in the project\nReady for any LLM workflow", 1090, 585, 24, { width: 420, fill: "$muted", start: 1.2, enter: "fade" }),
    { property: "x", from: 1260, to: 1090, t0: 1.2, d: D, fps: FPS, k: 140, c: 11 }),
  ...["#ff4081", "#ffd740", "#00e5ff"].map((c, i) => F.glow({ id: `bullet-${i + 1}`, type: "circle", name: "Bullet", x: 1066, y: 594 + i * 31, width: 12, height: 12, fill: c,
    start: 1.3 + i * 0.15, enter: "scale" }, c, 10)),
  F.glow({ id: "rail-progress", type: "rect", name: "Progress", x: 100, y: 820, width: 0, height: 3, radius: 2, fill: "$accent", enter: "none",
    tracks: [{ property: "width", loop: false, keyframes: k([[0, 0], [D, 1400]], "linear") }] }, "$accent", 14),
];

const project = {
  version: 1, name: "Custom image demonstration", width: 1600, height: 900, fps: FPS, theme: F.tokens("candy"), assets: { forgeLogo: asset },
  scenes: [{ id: "brand", name: "Custom logo", duration: D, background: { type: "radial", color: "$background", color2: "$surface", grid: true, gridSize: 60, gridOpacity: 0.06 }, layers }],
};
M.assertValid(project);
fs.writeFileSync(out, JSON.stringify(project, null, 2) + "\n");
console.log(`Wrote ${path.relative(root, out)}: ${layers.length} layers, ${D}s.`);
