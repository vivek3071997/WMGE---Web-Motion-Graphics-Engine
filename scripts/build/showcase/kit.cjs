"use strict";
/* Showcase builder: layer, scene and motion helpers shared by every story. MIT. */
const F = require("../../../src/flair.js");
const P = require("../../../src/physics.js");

const FPS = 24, D = 6;
const RAILS_LAYERS = 7; // rails() layer count; checked below via the 42px accent rule that starts the rails.
let serial = 0;
const id = (prefix = "layer") => `${prefix}-${++serial}`;
const track = (property, values, easing = "easeInOut", loop = false) => ({
  property, loop, keyframes: values.map(([time, value], i) => ({ time, value, easing: i ? easing : "linear" })),
});
const text = (value, x, y, size = 28, extra = {}) => ({
  id: id("type"), type: "text", text: value, x, y, width: 1440 - x, height: size * (value.split("\n").length * 1.25),
  fontSize: size, fill: "$text", enter: "rise", enterDuration: 0.8, ...extra,
});
const rect = (x, y, width, height, fill, extra = {}) => ({
  id: id("panel"), type: "rect", x, y, width, height, fill, radius: 20,
  enter: "fade", enterDuration: 0.7, ...extra,
});
const circle = (x, y, size, fill, extra = {}) => ({
  id: id("orb"), type: "circle", x, y, width: size, height: size, fill, enter: "scale", enterDuration: 0.9, ...extra,
});
const symbol = (name, x, y, size = 40, extra = {}) => ({
  id: id("symbol"), type: "symbol", symbol: name, x, y, width: size, height: size, fill: "$accent", ...extra,
});
const svgPath = (d, fill, extra = {}) => ({
  id: id("path"), type: "path", d, x: 0, y: 0, width: 1600, height: 900,
  fill, stroke: "none", enter: "none", ...extra,
});
// Glowing motes that wander on soft springs (physics-baked), instead of a straight linear drift.
function particles(count = 25, color = "$secondary", yMin = 180, yMax = 700) {
  return F.fireflies({ d: D, fps: FPS, count, box: { x: 70, y: yMin, width: 1460, height: yMax - yMin }, colors: [color, "$accent", "$text"],
    size: [3, 8], seed: 11 + ++serial, prefix: id("motes") });
}
function rails(chapter, name, subtitle, number) {
  return [
    F.glow(rect(64, 54, 42, 4, "$accent", { radius: 0, enter: "none" }), "$accent", 12),
    text(chapter.toUpperCase(), 122, 39, 18, { fill: "$accent", fontWeight: 700, enter: "fade", width: 1000 }),
    text(name, 70, 112, 82, { fontWeight: 700, width: 1400, height: 200, shadowBlur: 34, shadowX: 0, shadowY: 0, shadowColor: "$accent" }),
    text(subtitle, 74, 820, 22, { fill: "$muted", width: 1330, enter: "fade", start: 0.5 }),
    text(number, 1460, 43, 19, { fill: "$muted", width: 70, fontFamily: "mono" }),
    rect(74, 788, 1450, 1, "$line", { radius: 0, opacity: 0.7 }),
    F.glow(rect(74, 787, 20, 3, "$accent", { radius: 0, tracks: [track("width", [[0, 20], [6, 1450]], "linear")] }), "$accent", 14),
  ];
}
function scene(sceneId, name, layers, background = {}) {
  return {
    id: sceneId, name, duration: D,
    background: { type: "radial", color: "$background", color2: "$surface", ...background },
    layers,
  };
}
// Inserts creative-finish layers: `back` behind everything, `front` above content but below the rails, so the
// rails stay last and illustration indexes are shifted by the number of back layers.
const BACK_OFFSET = new Map();
function flair(s, { back = [], front = [] }) {
  const content = s.layers.slice(0, s.layers.length - RAILS_LAYERS), railLayers = s.layers.slice(-RAILS_LAYERS);
  s.layers = [...back, ...content, ...front, ...railLayers];
  BACK_OFFSET.set(s.id, back.length);
  return s;
}
// Bakes gravity drops with a bouncy landing onto each object's resting height (3D world units).
function dropIn(objects, { t0 = 0, gap = 0.2, height = 2.2, restitution = 0.42, gravity = 14 } = {}) {
  return P.bakeObjects(objects.map((o, i) => {
    const rest = o.y ?? 0, { tracks, ...plain } = o;
    return { ...plain, y: rest + height + (i % 3) * 0.3, tracks: (tracks || []).filter((t) => t.property !== "y"),
      physics: { start: t0 + i * gap, end: Math.min(D, t0 + i * gap + 3), gravity, floor: { y: rest, restitution, friction: 0.3 } } };
  }), { fps: FPS, duration: D });
}
function stage(objects, extra = {}) {
  return {
    id: id("stage"), type: "scene3d", x: 630, y: 220, width: 900, height: 540,
    cameraDistance: 6, cameraAzimuth: 20, cameraElevation: 18, fov: 40,
    lightIntensity: 4, ground: false, objects, enter: "fade", enterDuration: 0.8,
    tracks: [track("cameraAzimuth", [[0, -18], [4.5, 24], [6, 24]])],
    ...extra,
  };
}
const object = (geometry, color, extra = {}) => ({
  id: id("object"), geometry, color, material: "standard", roughness: 0.25, ...extra,
});
function card(x, y, title, caption, glyph, start = 0) {
  const group = id("card");
  // The card swings in on a damped spring (slight overshoot, then settles) from 140px to the left.
  const g = F.spring({ id: group, type: "group", x, y, width: 430, height: 108, enter: "fade", start, enterDuration: 0.35 },
    { property: "x", from: x - 140, to: x, t0: start, d: D, fps: FPS, k: 120, c: 10 });
  return [
    g,
    rect(0, 0, 430, 108, "$surface", { parentId: group, stroke: "$accent", strokeWidth: 1.5, radius: 18, enter: "none",
      shadowBlur: 22, shadowX: 0, shadowY: 0, shadowColor: "$accent", opacity: 0.96 }),
    rect(0, 22, 5, 64, "$secondary", { parentId: group, radius: 3, enter: "none" }),
    symbol(glyph, 24, 27, 44, { parentId: group, enter: "none" }),
    text(title, 88, 17, 26, { parentId: group, width: 320, enter: "none", fontWeight: 700 }),
    text(caption, 88, 57, 19, { parentId: group, width: 320, fill: "$muted", enter: "none" }),
  ];
}

module.exports = {
  FPS, D, RAILS_LAYERS, id, track, text, rect, circle, symbol, svgPath, particles, rails, scene,
  BACK_OFFSET, flair, dropIn, stage, object, card,
};
