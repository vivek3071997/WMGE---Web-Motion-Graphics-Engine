"use strict";
/* Showcase builder: the "social" story. MIT. */
const F = require("../../../../src/flair.js");
const {
  rect, track, D, id, circle, svgPath, FPS, flair, scene, particles, text, rails, symbol, stage, object,
  dropIn, card,
} = require("../kit.cjs");
const { story } = require("../story.cjs");

module.exports = () => {
  const theme = F.tokens("blockparty"), spectrum = F.PALETTES.blockparty.spectrum;
  // Purple skyline with lit windows that twinkle on and off at seeded times.
  function city(seed = 1) {
    const rand = F.rng(seed), out = [];
    for (let i = 0; i < 12; i++) {
      const height = 100 + (i * 41) % 190, x = i * 140 - 20, top = 700 - height;
      out.push(rect(x, top, 120, height + 80, i % 2 ? "#4a148c" : "#6a1b9a", { radius: 4, enter: "none" }));
      for (let w = 0; w < 3; w++) {
        const wx = x + 18 + (w % 2) * 52, wy = top + 22 + Math.floor(w / 2) * 46 + (i % 3) * 8, c = ["#ffd740", "#ff80ab", "#84ffff"][(i + w) % 3];
        const on = rand() * 4, off = on + 0.6 + rand() * 1.4;
        out.push(F.glow(rect(wx, wy, 26, 22, c, { radius: 3, enter: "none", opacity: 0.85,
          tracks: [track("opacity", [[0, 0.35], [on, 0.35], [on + 0.15, 1], [Math.min(D, off), 1], [Math.min(D, off + 0.15), 0.5], [D, 0.5]], "linear")] }), c, 12));
      }
    }
    return out;
  }
  // Festoon lights: each bulb hangs from the wire on a damped pendulum (the group pivots at the wire).
  function festoon(x0, x1, y, count, t0 = 0) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1), wx = Math.round(x0 + (x1 - x0) * u), wy = Math.round(y + 38 * 4 * u * (1 - u)), c = spectrum[i % spectrum.length], gid = id("bulb");
      out.push(F.pendulum({ id: gid, type: "group", x: wx - 10, y: wy - 10, width: 20, height: 20, enter: "fade", start: t0 + i * 0.05, rotation: 0 },
        { amp: 16 - (i % 3) * 4, period: 1.3 + (i % 4) * 0.12, damping: 0.35, t0: t0 + i * 0.05, d: D }),
        rect(9, 10, 2, 16, "#fff8e1", { parentId: gid, radius: 1, enter: "none", opacity: 0.7 }),
        F.glow(circle(2, 24, 16, c, { parentId: gid, enter: "none" }), c, 16));
    }
    out.unshift(svgPath(`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 76} ${x1} ${y}`, "none", { stroke: "#fff8e1", strokeWidth: 1.5, opacity: 0.5, enter: "fade" }));
    return out;
  }
  const people = [["a", 185, 420, "#ff4081"], ["b", 525, 335, "#69f0ae"], ["c", 865, 420, "#ffd740"], ["d", 1205, 335, "#40c4ff"]].map(([pid, x, y, c], i) =>
    F.glow(F.spring(circle(x, y, 120, c, { id: pid, enter: "fade", enterDuration: 0.3, start: i * 0.5 }), { property: "scale", from: 0.3, to: 1, t0: i * 0.5, d: D, fps: FPS, k: 200, c: 9 }), c, 28));
  story("social", "THE LONG TABLE / A small kindness travels", "A handwritten invitation in an imaginary neighborhood travels from one doorway to the next until strangers build a shared evening table.", theme, [
    flair(scene("social-invitation", "01 / One open door", [
      ...city(1), ...particles(20, "$accent"),
      // The note is one group that swings to rest on a damped pendulum.
      F.pendulum({ id: "invite", type: "group", x: 760, y: 270, width: 550, height: 385, enter: "fade", enterDuration: 0.5, rotation: -4 }, { rest: -4, amp: -12, period: 1.9, damping: 0.6, d: D }),
      rect(0, 0, 550, 385, "#fff8e1", { parentId: "invite", rotation: -2, shadowBlur: 40, shadowY: 0, shadowX: 0, shadowColor: "#ffd740", enter: "none" }),
      rect(0, 0, 550, 14, "#ff4081", { parentId: "invite", rotation: -2, radius: 0, enter: "none" }),
      text("COME AS\nYOU ARE.", 60, 60, 76, { parentId: "invite", fill: "#4a148c", width: 500, height: 190, enter: "none" }),
      text("SATURDAY / THE COURTYARD", 57, 290, 20, { parentId: "invite", fill: "#ad1457", width: 500, enter: "none" }),
      text("An invitation is small.\nWhat it opens is not.", 80, 355, 45, { width: 620, height: 160 }),
      ...rails("Social / a fictional neighborhood", "It started with a note.", "Original imagined community story / no real campaign or participation statistics.", "01 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff4081", "#ffd740", "#7c4dff"], opacity: 0.15, seed: 141 }),
      front: [...F.burst({ x: 1035, y: 460, t0: 2.4, d: D, fps: FPS, count: 30, colors: spectrum, speed: [420, 900], angle: [-160, -20], gravity: 1500, floorY: 782, restitution: 0.38, seed: 142 }),
        ...F.sparkles({ d: D, count: 8, box: { x: 760, y: 240, width: 600, height: 440 }, colors: ["#ffffff", "#ffd740"], seed: 143, start: 2.4 })],
    }),
    flair(scene("social-ripple", "02 / From person to person", [
      ...particles(25),
      ...[["a", "b"], ["b", "c"], ["c", "d"]].map(([from, to], i) => ({
        id: id("connection"), type: "line", from, to, fromAnchor: "right", toAnchor: "left", curve: "bezier",
        arrow: false, particles: 6, stroke: "$secondary", strokeWidth: 3, fill: "$text", enter: "draw", enterDuration: 1.5, start: i * 0.5,
        shadowBlur: 12, shadowX: 0, shadowY: 0, shadowColor: "$secondary",
      })), ...people,
      symbol("heart-handshake", 220, 455, 48, { fill: "$background" }),
      symbol("message-circle", 560, 370, 48, { fill: "$background" }),
      symbol("sprout", 900, 455, 48, { fill: "$background" }),
      symbol("house", 1240, 370, 48, { fill: "$background" }),
      text("A NOTE", 185, 600, 22, { width: 230 }), text("A CONVERSATION", 500, 600, 22, { width: 300 }),
      text("A LITTLE HELP", 850, 600, 22, { width: 280 }), text("A PLACE TO MEET", 1170, 600, 22, { width: 330 }),
      ...rails("Social / connection choreography", "Kindness has a direction.", "Connected nodes and travelling particles are narrative devices, not measured social impact.", "02 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff4081", "#69f0ae", "#40c4ff"], opacity: 0.13, seed: 151 }),
      front: [[525, 395], [865, 480], [1265, 395]].flatMap(([x, y], i) => F.burst({ x, y, t0: 1.5 + i * 0.5, d: D, fps: FPS, count: 12, shape: "dot", size: [5, 10], speed: [200, 480], angle: [-170, -10],
        gravity: 900, life: 1.3, glowBlur: 10, colors: [spectrum[(i + 1) % 5], "#ffffff"], seed: 152 + i, prefix: `hop-${i}` })),
    }),
    flair(scene("social-table", "03 / A place for everyone", [
      ...city(2), ...particles(30, "$accent"),
      stage([
        object("box", "#ffb74d", { y: -0.65, scaleX: 3.5, scaleY: 0.16, scaleZ: 1.3, roughness: 0.45 }),
        ...dropIn(Array.from({ length: 6 }, (_, i) => object("sphere", spectrum[i % 5], {
          x: (i % 3 - 1) * 0.95, z: i < 3 ? -0.85 : 0.85, y: -0.25, scaleX: 0.28, scaleY: 0.35, scaleZ: 0.28,
        })), { t0: 0.5, gap: 0.28, height: 1.6, restitution: 0.5 }),
        // The lantern is a rigid assembly hanging from a pivot group that swings on a damped pendulum.
        { id: "lantern-pivot", geometry: "group", y: 1.5, tracks: [F.pendulum({}, { amp: 14, period: 1.7, damping: 0.4, t0: 0.3, d: D }).tracks[0]].map((t) => ({ ...t, property: "rotationZ" })) },
        object("cylinder", "#fff8e1", { parent: "lantern-pivot", y: -0.45, scaleX: 0.02, scaleY: 0.9, scaleZ: 0.02 }),
        object("sphere", "$accent", { parent: "lantern-pivot", y: -1.0, scaleX: 0.25, scaleY: 0.45, scaleZ: 0.25, material: "glass", transmission: 0.75 }),
      ], { x: 660, y: 240, width: 900, height: 520, cameraDistance: 5.8, cameraElevation: 30, ground: true }),
      ...festoon(700, 1560, 236, 12, 0.2),
      text("Bring a story.\nMake some room.\nStay a little longer.", 80, 330, 45, { width: 650, height: 240 }),
      ...card(80, 615, "THE LONG TABLE", "An invitation, not a campaign", "heart", 1.3),
      ...rails("Social / the shared ending", "There is room for one more.", "An imagined evening / original visual story / no real-world outcome is claimed.", "03 / 03"),
    ]), {
      back: F.aurora({ d: D, colors: ["#ff4081", "#ffd740", "#69f0ae"], opacity: 0.14, seed: 161 }),
      front: [...F.burst({ x: 140, y: 780, t0: 2.4, d: D, fps: FPS, count: 30, colors: spectrum, speed: [900, 1350], angle: [-82, -48], gravity: 1500, floorY: 782, restitution: 0.35, seed: 162, prefix: "party-l" }),
        ...F.burst({ x: 1460, y: 780, t0: 2.55, d: D, fps: FPS, count: 30, colors: spectrum, speed: [900, 1350], angle: [-132, -98], gravity: 1500, floorY: 782, restitution: 0.35, seed: 163, prefix: "party-r" }),
        ...F.sparkles({ d: D, count: 8, seed: 164, start: 2.4 })],
    }),
  ], ["A cream invitation with a hot-pink header hangs over a purple skyline whose windows twinkle gold, pink and cyan. The note swings in on a damped pendulum (start -16?, period 1.9 s) and settles at -4?; at 2.4s a confetti burst pops from it, arcs and bounces to rest on the floor line.",
    "The invitation becomes a social graph of four vivid circular nodes (pink, mint, gold, sky blue), each springing up from 30% scale with overshoot. Glowing Bezier connections draw in three phases with travelling dots; as each connection arrives, the next node releases a small glowing dot burst. Each node carries a real local symbol for care, conversation, growth or home.",
    "Six colourful neighbours drop into their seats around a shared table and bounce to rest; a glass lantern hangs from a rigid pivot group and swings on a damped pendulum, while twelve festoon bulbs sway on their own pendulums along a glowing wire. Confetti cannons fire from both bottom corners at 2.4s; the final line holds: There is room for one more."],
    "Vivid block-party editorial. Deep plum night, purple skyline with twinkling windows, cream paper, sunshine-gold, hot-pink, mint and sky-blue lights. Human-scale objects, playful physics and generous breathing room; no fake platform metrics, notification spam or political advocacy.",
    "The invitation and every festoon bulb swing on damped pendulums; neighbours are physics drops with floor bounce; the 3D lantern is a rigid assembly parented to a geometry:\"group\" pivot whose rotationZ follows a damped pendulum. A shared 3D scene supplies physical light, a glass lantern and cast shadows. Connection dots and motes are deterministic visual metaphors, not a real social-network simulation.",
    ["Original vector skyline with twinkling glow windows, pendulum invitation group and oversized editable text.", "Spring-loaded glowing circle nodes, Lucide heart-handshake/message-circle/sprout/house glyphs and glowing linked Bezier paths.", "Multi-part 3D table with physics-dropped neighbours and a rigid pendulum lantern group.", "Festoon bulbs on pendulums, confetti cannons with floor bounce, aurora light and sparkles.", "Fiction labels and a final hold preserve narrative clarity without fabricated impact claims."]);
};
