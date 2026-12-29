"use strict";
/* Showcase builder: the "technology" story. MIT. */
const F = require("../../../../src/flair.js");
const {
  dropIn, object, rect, D, FPS, flair, scene, particles, stage, text, card, id, rails, symbol, svgPath,
} = require("../kit.cjs");
const { story } = require("../story.cjs");

module.exports = () => {
  const theme = F.tokens("electric"), spectrum = F.PALETTES.electric.spectrum;
  const chip = dropIn(Array.from({ length: 5 }, (_, i) => object("box", i % 2 ? "$secondary" : "$accent", {
    scaleX: 2.3 - i * 0.2, scaleY: 0.14, scaleZ: 1.8 - i * 0.15, y: -0.8 + i * 0.26,
    material: i === 4 ? "glass" : "standard", transmission: i === 4 ? 0.9 : 0, metalness: i === 4 ? 0 : 0.35,
  })), { t0: 0.3, gap: 0.35, height: 2.1, restitution: 0.38 });
  for (let i = 0; i < 12; i++) chip.push(object("box", "$secondary", {
    x: (i % 6 - 2.5) * 0.42, y: -1.02, z: i < 6 ? -1.05 : 1.05,
    scaleX: 0.16, scaleY: 0.12, scaleZ: 0.32, metalness: 0.8,
  }));
  const nodes = [["sense", 155, "$secondary"], ["decide", 655, "$accent"], ["act", 1155, "$secondary"]].map(([nid, x, c], i) =>
    F.glow(F.spring(rect(x, 400, 290, 170, "$surface", { id: nid, stroke: c, strokeWidth: 2.5 }),
      { property: "scale", from: 0.55, to: 1, t0: 0.2 + i * 0.45, d: D, fps: FPS, k: 180, c: 10 }), c, 26));
  const scenes = [
    flair(scene("technology-awakening", "01 / The sleeping core", [
      ...particles(28), stage(chip, { cameraDistance: 6.7, cameraElevation: 30, mirror: true, x: 590, width: 950 }),
      text("One signal.\nA thousand possibilities.", 80, 320, 46, { width: 550, height: 130 }),
      ...card(80, 510, "LUMEN / NODE 01", "Fictional adaptive processor", "cpu", 0.6),
      { id: id("icon"), type: "icon", icon: "memory", x: 91, y: 675, width: 42, height: 42, fill: "$secondary", start: 1 },
      text("SENSE  /  CONNECT  /  RESPOND", 155, 680, 19, { fill: "$muted", width: 530, start: 1.2 }),
      ...rails("Technology / fictional product film", "The city wakes.", "An imagined machine that turns a quiet signal into collective action.", "01 / 03"),
    ]), {
      back: [...F.aurora({ d: D, colors: ["$accent", "$secondary", "#7c4dff"], seed: 21 }), ...F.beams({ d: D, x: 1065, y: -40, count: 5, colors: ["$accent", "$secondary"], seed: 22 })],
      front: [...F.burst({ x: 1065, y: 470, t0: 2.25, d: D, fps: FPS, count: 22, shape: "spark", size: [4, 8], speed: [380, 820], angle: [-175, -5], gravity: 1500, floorY: 770, life: 1.6, glowBlur: 12, colors: ["#ffffff", ...spectrum], seed: 23 }),
        ...F.shockwave({ x: 1065, y: 480, t0: 2.25, d: D, size: 760, color: "$secondary" }), ...F.sparkles({ d: D, count: 8, box: { x: 640, y: 230, width: 860, height: 500 }, seed: 24, start: 2.4 })],
    }),
    flair(scene("technology-routing", "02 / Signal becomes meaning", [
      ...particles(20), ...[["sense", "decide"], ["decide", "act"]].map(([from, to], i) => ({
        id: id("link"), type: "line", from, to, fromAnchor: "right", toAnchor: "left", curve: "bezier",
        arrow: true, particles: 8, stroke: "$secondary", fill: "$text", strokeWidth: 4, shadowBlur: 16, shadowX: 0, shadowY: 0, shadowColor: "$secondary",
        enter: "draw", enterDuration: 1.5, start: 0.6 + i * 0.3,
      })), ...nodes,
      symbol("radio", 265, 425, 58), symbol("brain-circuit", 765, 425, 58), symbol("zap", 1265, 425, 58),
      text("SENSE", 240, 505, 27, { width: 220 }), text("DECIDE", 730, 505, 27, { width: 220 }),
      text("RESPOND", 1225, 505, 27, { width: 220 }),
      svgPath("M 160 680 L 360 680 L 405 625 L 455 730 L 505 650 L 550 680 L 1440 680", "none",
        { stroke: "$accent", strokeWidth: 3, enter: "draw", enterDuration: 3, shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "$accent" }),
      text("A sensor notices. A network listens. A shared response begins.", 80, 270, 32, { width: 1440, fill: "$muted" }),
      ...rails("Technology / signal choreography", "Intelligence is a connection.", "Illustrative architecture only. Particles describe direction, not measured throughput.", "02 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#7c4dff", "$secondary", "$accent"], seed: 31, opacity: 0.14 }),
      front: [...[[800, 2.1, "$accent"], [1300, 2.4, "$secondary"]].flatMap(([x, t, c], i) => [
        ...F.burst({ x, y: 485, t0: t, d: D, fps: FPS, count: 16, shape: "spark", size: [4, 8], speed: [260, 620], angle: [-180, 0], gravity: 1100, life: 1.3, glowBlur: 12, colors: ["#ffffff", c], seed: 32 + i, prefix: `node-spark-${i}` }),
        ...F.shockwave({ x, y: 485, t0: t, d: D, count: 2, size: 520, color: c, prefix: `node-ring-${i}` })]),
        ...F.sparkles({ d: D, count: 8, seed: 34 })],
    }),
    flair(scene("technology-launch", "03 / The living network", [
      { id: id("video"), type: "video", asset: "city", x: 0, y: 0, width: 1600, height: 900, fit: "cover", loop: true, opacity: 0.22, enter: "none" },
      rect(0, 0, 1600, 900, "#0a0520bb", { radius: 0, enter: "none" }),
      ...F.aurora({ d: D, colors: ["$accent", "$secondary", "#7c4dff"], seed: 41, opacity: 0.18 }),
      ...F.beams({ d: D, x: 1180, y: -60, count: 6, colors: ["$accent", "$secondary", "#ffd740"], opacity: 0.08, seed: 42 }),
      stage([object("knot", "$accent", { material: "liquidMetal", amplitude: 0.08, scaleX: 1.5, scaleY: 1.5, scaleZ: 1.5, speed: 0.3 }),
        object("torus", "$secondary", { rotationX: 70, scaleX: 2.4, scaleY: 2.4, scaleZ: 2.4, material: "glass", transmission: 0.9 })],
      { x: 730, cameraDistance: 6, mirror: true }),
      F.glow({ id: id("counter"), type: "counter", x: 80, y: 300, width: 600, height: 180, fontSize: 140, valueFrom: 0, valueTo: 100, suffix: "%", fill: "$secondary", enterDuration: 3 }, "$secondary", 30),
      text("CONCEPT NETWORK ONLINE", 88, 485, 24, { fill: "$accent", width: 600, start: 1 }),
      { id: id("chart"), type: "chart", x: 90, y: 565, width: 460, height: 150, values: [30, 55, 75, 100], labels: ["01", "02", "03", "04"], maxValue: 100, fill: "$accent", colors: ["#7c4dff", "$secondary", "#ff4081", "$accent"], fontSize: 18, enterDuration: 2.5 },
      ...rails("Technology / imagined launch", "Small signals. Shared futures.", "LUMEN is fictional. Percentages and chart values are illustrative design devices.", "03 / 03"),
    ]), {
      front: [...F.burst({ x: 380, y: 380, t0: 3, d: D, fps: FPS, count: 46, colors: spectrum, speed: [520, 1150], angle: [-165, -15], gravity: 1700, floorY: 780, restitution: 0.35, seed: 43 }),
        ...F.shockwave({ x: 1180, y: 490, t0: 3, d: D, size: 900, color: "$accent" }), ...F.sparkles({ d: D, count: 10, seed: 44, start: 3 })],
    }),
  ];
  story("technology", "LUMEN / The city wakes", "At dawn, a sleeping processor hears the first signal of a city and transforms isolated sensors into a living network.", theme, scenes,
    ["Five chip layers fall one after another under gravity and land with a small physical bounce (restitution .38) onto the stack; fine cyan pins and a transparent glass top catch reflected light. As the last layer lands, a ring of glowing sparks and a cyan shock ring release from the core while violet/cyan aurora pools and five sweeping light beams wake behind it.",
      "Cut to three neon-edged cards, SENSE, DECIDE, RESPOND, each springing up from 55% scale with a slight overshoot. Glowing connectors draw left to right with eight travelling particles; each card it reaches throws a spark burst and a double shock ring, and an original ECG-like path writes beneath in glowing magenta.",
      "The concept network comes online over a subtle synthetic moving plate, aurora pools and six coloured beams. A reflective knot sits inside a glass orbital ring. A glowing 0-100% illustrative counter and a four-colour bar progression resolve; at 100% a 46-piece confetti burst falls under gravity and bounces to rest on the floor line while a shock ring pulses from the knot."],
    "Electric neon editorial: deep violet-black space, magenta (Purple A200) and cyan (A400) signal light, with pink, violet and amber spectrum accents for particles. Spacious Swiss-style typography with neon glow on titles, thin glowing schematic lines and reflected hero geometry; colourful but never cluttered.",
    "Use standard hard-surface boxes, a transparent glass top plate, reflective liquid-metal knot, torus glass refraction, soft procedural environment light and a single ground mirror. Chip layers are physics drops (gravity 14 world units/s², floor at each layer's rest height); sparks and confetti are ballistic bursts with gravity and floor bounce; nodes and cards enter on damped springs.",
    ["Actual Material memory icon and Lucide cpu/radio/brain-circuit/zap glyphs.", "Root linked connectors with eight travelling particles and neon glow, editable wave path.", "Spring-loaded grouped cards and nodes, text, rounded rectangles, wandering glow motes, embedded video, counter and multicolour chart.", "Physics-dropped chip layers, spark and confetti bursts with floor bounce, shock rings, aurora light, beams and sparkles.", "Physical glass/metal, procedural geometry, camera tracks and planar mirror."]);
};
