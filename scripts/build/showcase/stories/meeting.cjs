"use strict";
/* Showcase builder: the "meeting" story. MIT. */
const F = require("../../../../src/flair.js");
const { object, dropIn, id, rect, D, FPS, flair, scene, particles, stage, card, rails, symbol, text } = require("../kit.cjs");
const { story } = require("../story.cjs");

module.exports = () => {
  const theme = F.tokens("ultraviolet"), spectrum = F.PALETTES.ultraviolet.spectrum;
  // Bodies stand first; each head then drops onto its body and bounces (physics), one teammate at a time.
  const heads = Array.from({ length: 4 }, (_, i) => object("sphere", ["#ff4081", "#18ffff", "#ffd740", "#69f0ae"][i], { x: (i - 1.5) * 0.85, y: 0.3, scaleX: 0.35, scaleY: 0.35, scaleZ: 0.35, roughness: 0.2 }));
  const avatars = [...Array.from({ length: 4 }, (_, i) => object("cylinder", ["#7c4dff", "#00b8d4", "#ff6e40", "#00c853"][i], { x: (i - 1.5) * 0.85, y: -0.2, scaleX: 0.4, scaleY: 0.45, scaleZ: 0.4 })),
    ...dropIn(heads, { t0: 0.4, gap: 0.3, height: 1.8, restitution: 0.55 })];
  avatars.push(object("box", "#b388ff", { y: -0.8, scaleX: 4.5, scaleY: 0.15, scaleZ: 1.6, material: "glass", transmission: 0.7 }));
  const decisions = [["question", "constraint"], ["constraint", "decision"]].map(([from, to], i) => ({
    id: id("connector"), type: "line", from, to, fromAnchor: "right", toAnchor: "left", curve: "step", particles: 3,
    stroke: "$secondary", fill: "$text", strokeWidth: 4, arrow: true, enter: "draw", enterDuration: 1.5, start: i * 0.5,
    shadowBlur: 14, shadowX: 0, shadowY: 0, shadowColor: "$secondary",
  }));
  const decisionCard = (cid, x, c, t0) => F.glow(F.spring(rect(x, 385, 360, 220, "$surface", { id: cid, stroke: c, strokeWidth: 2.5 }),
    { property: "scale", from: 0.6, to: 1, t0, d: D, fps: FPS, k: 170, c: 10 }), c, 24);
  story("meeting", "ROOM 04 / One clear decision", "Four fictional teammates enter a meeting with separate ideas and leave with one visible decision, an owner and a next step.", theme, [
    flair(scene("meeting-arrival", "01 / Many perspectives", [
      ...particles(20), stage(avatars, { ground: true, cameraDistance: 6.4, cameraElevation: 25 }),
      ...card(80, 320, "NOVA / PRODUCT", "What problem are we solving?", "lightbulb", 0.4),
      ...card(80, 450, "ELI / ENGINEERING", "What can we build responsibly?", "code", 0.9),
      ...card(80, 580, "JUNE + SOL / DESIGN + OPS", "How will it feel and work?", "users", 1.4),
      ...rails("Meeting / a fictional team", "Four minds. One room.", "Stylized figures represent invented characters, not real attendees or recorded meeting data.", "01 / 03"),
    ]), {
      back: [...F.aurora({ d: D, colors: ["#ff4081", "#7c4dff", "#18ffff"], opacity: 0.15, seed: 111 }), ...F.beams({ d: D, x: 1080, y: -60, count: 4, colors: ["#ff4081", "#18ffff"], seed: 112 })],
      front: [0, 1, 2, 3].flatMap((i) => F.burst({ x: 1080 + (i - 1.5) * 150, y: 390, t0: 0.4 + i * 0.3 + 0.5, d: D, fps: FPS, count: 7, shape: "spark", size: [4, 7], speed: [180, 380], angle: [-160, -20],
        gravity: 900, life: 0.9, glowBlur: 10, colors: [spectrum[i], "#ffffff"], seed: 113 + i, prefix: `pop-${i}` })),
    }),
    flair(scene("meeting-decision", "02 / Align the question", [
      ...decisions,
      decisionCard("question", 120, "$accent", 0.1), decisionCard("constraint", 620, "#7c4dff", 0.6), decisionCard("decision", 1120, "$secondary", 1.1),
      symbol("circle-help", 155, 415, 44), symbol("sliders-horizontal", 655, 415, 44), symbol("check-check", 1155, 415, 44),
      text("QUESTION", 150, 490, 23, { fill: "$accent", width: 300 }),
      text("Can the first step\nbe simpler?", 150, 530, 27, { width: 300, height: 80 }),
      text("CONSTRAINT", 650, 490, 23, { fill: "$accent", width: 300 }),
      text("One week.\nOne small experiment.", 650, 530, 27, { width: 300, height: 80 }),
      text("DECISION", 1150, 490, 23, { fill: "$secondary", width: 300 }),
      text("Prototype the\nwelcome flow.", 1150, 530, 27, { width: 300, height: 80 }),
      ...rails("Meeting / visual facilitation", "Clarity is a sequence.", "A fictional decision map. Draw the reasoning before revealing the chosen next step.", "02 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#7c4dff", "#ff4081", "#18ffff"], opacity: 0.13, seed: 121 }),
      front: [...F.burst({ x: 1300, y: 495, t0: 2.0, d: D, fps: FPS, count: 20, shape: "spark", size: [4, 8], speed: [260, 640], angle: [-180, 0], gravity: 1000, life: 1.4, glowBlur: 12, colors: ["#ffffff", "#18ffff", "#69f0ae"], seed: 122 }),
        ...F.shockwave({ x: 1300, y: 495, t0: 2.0, d: D, size: 640, color: "$secondary" }), ...F.sparkles({ d: D, count: 8, seed: 123 })],
    }),
    flair(scene("meeting-action", "03 / Leave with momentum", [
      stage([object("box", "$secondary", { rotationY: 25, scaleX: 1.4, scaleY: 1.4, scaleZ: 0.2, material: "glass", transmission: 0.8 }),
        object("torus", "$accent", { rotationY: 30, scaleX: 2.3, scaleY: 2.3, scaleZ: 2.3, material: "liquidMetal", amplitude: 0.06, speed: 0.2 })], { mirror: true, cameraDistance: 5.3 }),
      ...card(80, 320, "DECISION", "Prototype one welcome screen", "check", 0.4),
      ...card(80, 450, "OWNER / NOVA", "Bring the first draft tomorrow", "user-check", 0.9),
      ...card(80, 580, "SUCCESS SIGNAL", "Learn what the next test needs", "target", 1.4),
      ...rails("Meeting / the hand-off", "No more invisible next steps.", "ROOM 04 / invented team, fictional plan / decisions remain editable and traceable.", "03 / 03"),
    ]), {
      back: [...F.aurora({ d: D, colors: ["#ff4081", "#18ffff", "#ffd740"], opacity: 0.15, seed: 131 }), ...F.beams({ d: D, x: 1080, y: -60, count: 5, colors: ["#ff4081", "#18ffff", "#ffd740"], seed: 132 })],
      front: [...F.burst({ x: 800, y: -20, t0: 1.8, d: D, fps: FPS, count: 50, colors: spectrum, speed: [200, 700], angle: [25, 155], gravity: 1300, floorY: 782, restitution: 0.35, seed: 133 }),
        ...F.shockwave({ x: 1080, y: 490, t0: 1.8, d: D, size: 820, color: "$accent" })],
    }),
  ], ["Four colourful bodies (violet, cyan, orange, green) stand around a lavender glass table; one by one their pink, cyan, gold and mint heads drop in under gravity and bounce into place (restitution .55), each landing popping a small spark burst. Aurora pools and four sweeping beams light the room; three spring-loaded cards give each discipline a concrete question.",
    "Replace the meeting room with a three-part decision map: question, constraint, decision. Each card springs up from 60% scale with neon edges; glowing step connectors draw with travelling dots, and when the line reaches DECISION at 2s a cyan shock ring and a spark burst confirm the choice. Preserve legible long-form labels in 80px-safe framing.",
    "A glass decision tile and a reflective ring become an emblem of alignment under five coloured beams. At 1.8s a 50-piece confetti shower falls from the top, tumbling under gravity and bouncing to rest on the floor line, while a shock ring pulses from the emblem. Three spring-loaded cards state the decision, owner and learning goal; hold through 6s."],
    "Vivid strategy presentation, not a busy SaaS dashboard. Ultraviolet space, hot-pink and electric-cyan emphasis, gold and mint highlights. Consistent card sizes with neon edges, large readable glowing titles and a thin glowing progress rail.",
    "Abstract people use sphere/cylinder primitives; heads are physics drops with floor bounce. The table and final decision tile use transmission glass; the closing ring uses restrained liquidMetal reflection and a single mirror. Cards spring in (damped springs); sparks and confetti are ballistic bursts with gravity and floor restitution. No emotion recognition, real attendee analysis or real meeting recording is implied.",
    ["Eight-part procedural team with physics-dropped heads, plus glass table with shared 3D lighting.", "Spring-loaded groups, text and decision cards; glowing root step connectors and travelling particles.", "Real Lucide team/question/controls/check/owner/target symbols.", "Spark pops, shock rings, confetti shower with floor bounce, aurora light and beams.", "Glass tile, reflective ring, camera orbit, cast shadows and mirror."]);
};
