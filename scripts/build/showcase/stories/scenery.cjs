"use strict";
/* Showcase builder: the "scenery" story. MIT. */
const F = require("../../../../src/flair.js");
const { circle, track, svgPath, stage, object, D, FPS, flair, scene, particles, rails, id, text, card } = require("../kit.cjs");
const { story } = require("../story.cjs");

module.exports = () => {
  const theme = F.tokens("dusk"), spectrum = F.PALETTES.dusk.spectrum;
  function landscape(sunset = false) {
    const sun = sunset ? "#ff9e40" : "#ffd740";
    return [
      F.glow(circle(1120, 170, 230, sun, { opacity: 0.95, enter: "fade", tracks: [track("y", [[0, 205], [6, 165]])] }), sun, 90),
      svgPath("M 0 510 L 200 330 L 360 475 L 580 280 L 810 470 L 1020 300 L 1320 490 L 1600 320 L 1600 900 L 0 900 Z", "#7e57c2",
        { tracks: [track("x", [[0, -20], [6, 0]], "linear")] }),
      svgPath("M 0 620 L 210 470 L 420 590 L 690 390 L 960 600 L 1280 430 L 1600 590 L 1600 900 L 0 900 Z", "#4527a0",
        { tracks: [track("x", [[0, 15], [6, -15]], "linear")] }),
      svgPath("M 0 780 Q 220 640 440 760 T 900 750 T 1600 740 L 1600 900 L 0 900 Z", "#1a1060"),
      ...Array.from({ length: 10 }, (_, i) => svgPath(`M ${80 + i * 150} ${520 + i % 3 * 20} l 14 -8 l 14 8`, "none",
        { stroke: "#fff8f0", strokeWidth: 2.5, opacity: 0.7, tracks: [track("x", [[0, -20], [6, 40]], "linear")] })),
    ];
  }
  const water = stage([object("plane", "#3d5afe", { material: "water", scaleX: 20, scaleY: 10, rotationX: -90, amplitude: 0.08, frequency: 6 })],
    { x: 0, y: 520, width: 1600, height: 270, cameraDistance: 5.3, cameraAzimuth: 0, cameraElevation: 50, tracks: [], enterDuration: 1.2 });
  const observatory = [
    object("cylinder", "#fff3e0", { y: -0.8, scaleX: 1.6, scaleY: 0.18, scaleZ: 1.6, roughness: 0.35 }),
    object("sphere", "$secondary", { y: -0.1, scaleX: 1.1, scaleY: 0.75, scaleZ: 1.1, material: "glass", transmission: 0.9, ior: 1.4 }),
    object("torus", "$accent", { rotationX: 90, y: -0.6, scaleX: 1.8, scaleY: 1.8, scaleZ: 1.8, metalness: 0.8 }),
    object("cone", "#ff4081", { y: 0.65, scaleX: 0.3, scaleY: 0.6, scaleZ: 0.3, metalness: 0.4 }),
  ];
  // Petals drift down on a gentle gravity with air drag (physics), spinning as they fall.
  const petals = (seed, t0 = 0.2) => F.burst({ x: 800, y: -30, t0, d: D, fps: FPS, count: 26, colors: ["#ff80ab", "#ffd740", "#ffab40", "#b388ff"],
    speed: [120, 420], angle: [15, 165], gravity: 140, drag: 0.6, shape: "confetti", size: [9, 15], seed, prefix: `petal-${seed}`, fade: 1 });
  story("scenery", "AER / The valley that remembers", "A paper bird follows the first light across a quiet valley and discovers an observatory floating above a luminous lake.", theme, [
    flair(scene("scenery-dawn", "01 / A valley of light", [
      ...landscape(), ...particles(22, "$accent", 180, 600),
      ...rails("Scenery / an imaginary expedition", "Where silence\nlearns to glow.", "AER VALLEY / A fictional landscape drawn from light, layered silhouettes and motion.", "01 / 03"),
    ], { type: "linear", color: "#311b92", color2: "#ff7043", angle: 90 }), {
      back: [...F.sparkles({ d: D, count: 14, box: { x: 40, y: 20, width: 1520, height: 260 }, colors: ["#ffffff", "#ffd740", "#b388ff"], size: 12, seed: 51 }),
        ...F.aurora({ d: D, colors: ["#ff4081", "#ffab40"], count: 2, opacity: 0.14, seed: 52 })],
      front: [...F.fireflies({ d: D, fps: FPS, count: 12, box: { x: 120, y: 560, width: 1360, height: 180 }, colors: ["#ffd740", "#64ffda"], seed: 53 })],
    }),
    flair(scene("scenery-crossing", "02 / Across the mirror lake", [
      ...landscape(true), water,
      svgPath("M 160 480 C 450 250 760 640 1330 400", "none", { stroke: "$accent", strokeWidth: 3, enter: "draw", enterDuration: 3, shadowBlur: 16, shadowX: 0, shadowY: 0, shadowColor: "$accent" }),
      svgPath("M 0 15 L 60 0 L 35 35 L 24 20 Z", "$text", { x: 300, y: 450, width: 60, height: 40, shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "#ffd740",
        tracks: [track("x", [[0, 180], [4.8, 1260], [6, 1260]]), track("y", [[0, 490], [2.4, 380], [4.8, 440], [6, 440]])] }),
      { id: id("mist"), type: "effect", effect: "gas", x: 580, y: 330, width: 900, height: 340, intensity: 0.2, speed: 0.18, seed: 7, fill: "#ffccbc", opacity: 0.24 },
      ...rails("Scenery / the crossing", "Follow the quiet current.", "A paper bird, procedural mist, drifting petals and a stylized water surface. No fluid solver is used.", "02 / 03"),
    ], { type: "linear", color: "#4a148c", color2: "#ff8a65", angle: 90 }), {
      front: [...petals(61), ...F.sparkles({ d: D, count: 10, box: { x: 60, y: 560, width: 1480, height: 180 }, colors: ["#ffffff", "#40c4ff", "#ffd740"], size: 14, seed: 62 })],
    }),
    flair(scene("scenery-observatory", "03 / The sky keeper", [
      ...particles(35, "$accent"), stage(observatory, { x: 600, y: 210, width: 950, height: 560, mirror: true, cameraDistance: 5.5,
        tracks: [track("cameraAzimuth", [[0, -25], [4.5, 30], [6, 30]]), track("cameraDistance", [[0, 6.5], [4.5, 5.5], [6, 5.5]])] }),
      text("A place to watch.\nA reason to protect.", 80, 350, 45, { width: 600, height: 150 }),
      ...card(80, 570, "THE SKY KEEPER", "An imagined floating observatory", "telescope", 0.9),
      ...rails("Scenery / arrival", "The valley remembers.", "A fictional place. Shared light, refractive glass and one planar reflection.", "03 / 03"),
    ], { type: "radial", color: "#0c0f38", color2: "#3a1d8a" }), {
      back: [...F.aurora({ d: D, colors: ["#69f0ae", "#7c4dff", "#18ffff"], count: 4, opacity: 0.11, seed: 71 }),
        ...F.sparkles({ d: D, count: 22, box: { x: 30, y: 20, width: 1540, height: 700 }, colors: ["#ffffff", "#ffd740", "#64ffda"], size: 13, seed: 72 })],
      front: F.burst({ x: 1075, y: 300, t0: 1.6, d: D, fps: FPS, count: 18, shape: "spark", size: [4, 7], speed: [160, 420], angle: [-170, -10], gravity: 260, life: 2.6, glowBlur: 14, colors: ["#ffd740", "#ff4081", "#64ffda"], seed: 73 }),
    }),
  ], ["Establish three layered violet mountain silhouettes under a purple-to-coral sunrise sky, a glowing gold sun, white bird marks and twinkling stars fading in the upper sky. The far ridge shifts 20px while the closer ridge shifts 30px oppositely: depth comes from measured parallax. Gold and mint fireflies wander on soft springs above the valley floor. The title glows softly in the sky, not over the mountains.",
    "A warmer orange sun glows above a sky-blue lake. A glowing paper bird travels a curved route while a gold trail writes behind it. Pink, gold and lavender petals drift down under light gravity and air drag, spinning as they fall; low-opacity peach mist and a separate water viewport ripple across the lower composition with sparkles glinting on the water.",
    "Night: green, violet and cyan aurora pools breathe behind 22 twinkling stars. The camera reveals a cream platform, teal glass dome, gold orbital ring and a pink beacon that releases a slow fountain of glowing embers which arc and fall back under gravity. A left-aligned two-line statement and a spring-loaded card resolve beside the artifact."],
  "Vivid illustrated travel film. Deep indigo-violet ridges, purple-to-coral sunrise, gold sun, sky-blue lake, aurora greens and violets at night, with petal pinks and ambers. Prioritize a layered graphic landscape over photorealism. Keep mountain silhouettes clean; do not put text over busy wave detail.",
  "Lake waves are deterministic vertex deformation on a horizontal water plane. Mist is a low-opacity seeded shader proxy, not volumetric simulation. The observatory uses cylinder/sphere/torus/cone geometry, glass transmission and one mirror pass; the bird follows authored keyframes. Petals use real gravity (120 px/s²) with air drag and spin; beacon embers are a ballistic burst; fireflies wander on damped springs nudged by seeded impulses.",
  ["Original landscape SVG paths with near/far parallax in a vivid violet range.", "Glowing sun, spring-driven fireflies, twinkling sparkles, authored paper-bird path and glowing trail.", "Physics petals (gravity, drag, spin) and a beacon ember fountain.", "Standalone gas atmosphere, shared-scene water material and aurora light pools.", "Multi-part procedural observatory, glass dome, camera approach and mirror."]);
};
