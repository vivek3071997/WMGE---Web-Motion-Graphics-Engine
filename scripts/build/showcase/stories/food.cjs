"use strict";
/* Showcase builder: the "food" story. MIT. */
const F = require("../../../../src/flair.js");
const { object, id, dropIn, flair, scene, particles, stage, card, rails, D, FPS, circle, track, text } = require("../kit.cjs");
const { story } = require("../story.cjs");

module.exports = () => {
  const theme = F.tokens("paprika"), spectrum = F.PALETTES.paprika.spectrum;
  const bowlBase = [
    object("sphere", "#fff3e0", { y: -0.55, scaleX: 2.5, scaleY: 0.45, scaleZ: 2.5, roughness: 0.22 }),
    object("torus", "#ffe0b2", { y: -0.3, rotationX: 90, scaleX: 2.5, scaleY: 2.5, scaleZ: 2.5 }),
    object("sphere", "#ff6d00", { y: -0.25, scaleX: 2.1, scaleY: 0.12, scaleZ: 2.1, roughness: 0.3 }),
  ];
  const pieces = Array.from({ length: 9 }, (_, i) => object("sphere", i % 2 ? "#ff1744" : "#ffc400", {
    x: Math.cos(i * 2.4) * 0.9, z: Math.sin(i * 2.4) * 0.7, y: -0.08, scaleX: 0.13, scaleY: 0.08, scaleZ: 0.15,
  }));
  const herbs = Array.from({ length: 4 }, (_, i) => object("sphere", "#76ff03", { x: (i - 1.5) * 0.35, z: 0.1 + (i % 2) * 0.25, y: 0.05, scaleX: 0.3, scaleY: 0.025, scaleZ: 0.12, rotationY: i * 30 }));
  const bowlRest = [...bowlBase, ...pieces, ...herbs].map((o) => ({ ...o, id: id("object") }));
  const bowl = [...bowlBase, ...dropIn(pieces, { t0: 0.6, gap: 0.14, height: 1.5, restitution: 0.42 }), ...dropIn(herbs, { t0: 2.2, gap: 0.12, height: 1.1, restitution: 0.25 })];
  const scenes = [
    flair(scene("food-market", "01 / The last market basket", [
      ...particles(18, "$accent"), stage(dropIn([
        object("sphere", "#ff3d00", { x: -0.9, y: 0.1, scaleX: 1, scaleY: 0.85, scaleZ: 1, roughness: 0.3 }),
        object("sphere", "#ffc400", { x: 0.9, y: -0.45, scaleX: 0.9, scaleY: 0.7, scaleZ: 0.9, roughness: 0.3 }),
        object("cone", "$secondary", { x: -0.9, y: 0.85, scaleX: 0.23, scaleY: 0.25, scaleZ: 0.23 }),
        object("cylinder", "#d7a86e", { x: 0.3, y: -0.7, scaleX: 0.25, scaleY: 1.5, scaleZ: 0.25, rotationZ: 65 }),
      ], { t0: 0.2, gap: 0.3, height: 2.6, restitution: 0.5 }), { ground: true, cameraDistance: 5.6 }),
      ...card(80, 320, "TOMATO + CHICKPEA", "A bright, comforting skillet", "salad", 0.5),
      ...card(80, 450, "PANTRY / 2 SERVINGS", "Tomato 400g / cooked chickpeas 240g", "cooking-pot", 1),
      ...card(80, 580, "FINISH", "Olive oil / garlic / lemon / herbs", "leaf", 1.5),
      ...rails("Food / an imagined kitchen story", "One basket. One good meal.", "Fictional illustrated recipe / use cooked chickpeas and wash produce before preparing.", "01 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff4081", "#ffab40", "#ff6e40"], opacity: 0.15, seed: 81 }),
      front: [...F.burst({ x: 1080, y: 470, t0: 1.6, d: D, fps: FPS, count: 30, colors: spectrum, speed: [420, 900], angle: [-160, -20], gravity: 1600, floorY: 770, restitution: 0.4, seed: 82 }),
        ...F.sparkles({ d: D, count: 8, box: { x: 660, y: 230, width: 840, height: 480 }, colors: ["#ffffff", "#ffd740"], seed: 83, start: 1.2 })],
    }),
    flair(scene("food-skillet", "02 / Build the warm centre", [
      stage(bowl, { cameraDistance: 5.6, cameraElevation: 40, ground: true, x: 600, y: 230, width: 960, height: 530 }),
      { id: id("steam"), type: "effect", effect: "gas", x: 865, y: 190, width: 420, height: 360, intensity: 0.15, seed: 31, speed: 0.25, fill: "#fff2df", opacity: 0.25 },
      ...card(80, 310, "01 / SOFTEN", "Garlic in oil, gently, about 30 sec", "flame", 0.4),
      ...card(80, 440, "02 / SIMMER", "Add tomatoes; stir until softened", "cooking-pot", 1),
      ...card(80, 570, "03 / WARM THROUGH", "Add cooked chickpeas; season", "timer", 1.6),
      ...rails("Food / the skillet", "Colour becomes comfort.", "Illustrative animation, not a cooking timer. Cook gently; avoid burning garlic.", "02 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff6e40", "#ffd740"], count: 2, opacity: 0.13, seed: 91 }),
      // Steam bubbles rise on buoyancy (negative gravity) with air drag, released in three waves.
      front: [0.8, 2, 3.2].flatMap((t, i) => F.burst({ x: 1080, y: 430, t0: t, d: D, fps: FPS, count: 10, shape: "dot", size: [6, 14], speed: [30, 120], angle: [-125, -55],
        gravity: -240, drag: 0.5, life: 2.4, glowBlur: 12, colors: ["#fff3e0", "#ffd740", "#ffab40"], seed: 92 + i, prefix: `steam-${i}`, fade: 1.2 })),
    }),
    flair(scene("food-table", "03 / Set another place", [
      stage(bowlRest, { cameraDistance: 5.2, cameraElevation: 45, ground: true }),
      F.glow(circle(1090, 285, 340, "#ffab4030", { enter: "fade", tracks: [track("scale", [[0, 0.9], [3, 1.06], [6, 0.94]])] }), "#ffab40", 60),
      text("Finish with lemon.\nScatter the herbs.\nShare while warm.", 80, 335, 46, { width: 650, height: 220 }),
      { id: id("image"), type: "image", asset: "seal", x: 85, y: 643, width: 60, height: 60, radius: 0, fit: "contain" },
      text("THE LITTLE TABLE / ORIGINAL STORY", 165, 664, 19, { fill: "$accent", width: 700 }),
      ...rails("Food / the shared table", "The best ingredient is company.", "2 illustrative servings. Adjust seasoning and check individual dietary needs.", "03 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff4081", "#ffab40", "#b2ff59"], opacity: 0.14, seed: 101 }),
      front: [...F.burst({ x: 140, y: 780, t0: 1.2, d: D, fps: FPS, count: 34, colors: spectrum, speed: [900, 1350], angle: [-82, -48], gravity: 1500, floorY: 782, restitution: 0.35, seed: 102, prefix: "cannon-l" }),
        ...F.burst({ x: 1460, y: 780, t0: 1.35, d: D, fps: FPS, count: 34, colors: spectrum, speed: [900, 1350], angle: [-132, -98], gravity: 1500, floorY: 782, restitution: 0.35, seed: 103, prefix: "cannon-r" }),
        ...F.sparkles({ d: D, count: 10, seed: 104, start: 1.5 })],
    }),
  ];
  story("food", "THE LITTLE TABLE / Golden-hour skillet", "Mira returns from an imagined evening market with one small basket and turns it into a warm tomato-chickpea skillet for a friend.", theme, scenes,
    ["Glossy procedural produce (vivid red tomato, sunflower squash, green stem, wooden spoon) falls into frame one piece at a time under gravity and bounces to rest on the ground. At 1.6s a spice-coloured confetti burst pops from the basket and settles on the floor line. Three spring-loaded recipe cards swing in from the left with a slight overshoot.",
      "A stylized cream bowl/pan assembles from flattened sphere and torus geometry. Nine tomato/chickpea pieces drop in under gravity with a small bounce in the sauce (restitution .42); herb slivers settle on top. Glowing steam bubbles rise in three waves on buoyancy with air drag, above the warm seeded gas, without obscuring recipe steps.",
      "Present the completed dish with a slower overhead camera angle and a breathing amber halo. Two confetti cannons fire from the bottom corners at 1.2s and 1.35s; pieces arc, tumble and bounce to rest on the floor line. The left column reveals finish instructions: lemon, herbs, share while warm. An original supplied image mark closes the editorial recipe."],
    "Vivid cookbook pop. Deep paprika-burgundy background, tomato red, saffron amber, chilli pink and lime-green herbs, pale ceramic. Macro-inspired framing with tactile shadows, neon-warm glows and one readable action per recipe card; never render fake food photography.",
    "Food geometry is a deliberately stylized composition of spheres, a torus rim, cone stem and cylinder tool. Produce and ingredients are physics drops (gravity 14 world units/s², floor restitution) baked into keyframes. Steam bubbles use negative gravity (buoyancy) with drag; confetti cannons are ballistic bursts with floor bounce. Steam also uses the gas shader. No real heat transfer or cooking simulation is implied.",
    ["Spring-loaded ingredient and process cards with real Lucide salad/cooking-pot/leaf/flame/timer glyphs.", "Physics-dropped produce and ingredients, shallow bowl, rim and garnish.", "Buoyant steam bubbles, gas steam with fixed seed, cast shadows and warm environment reflections.", "Confetti cannons with floor bounce, aurora light, breathing halo, editable recipe typography and the original supplied PNG seal."]);
};
