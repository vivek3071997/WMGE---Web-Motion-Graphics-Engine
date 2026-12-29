"use strict";
const fs = require("node:fs");
const path = require("node:path");
const M = require("../src/engine.js");
const P = require("../src/physics.js");
const F = require("../src/flair.js");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "examples", "showcase");
const prompts = path.join(root, "docs", "showcase-prompts");
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(prompts, { recursive: true });
const FPS = 24, D = 6;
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
const assets = {
  seal: { name: "Original Forge mark", src: "data:image/png;base64," +
    fs.readFileSync(path.join(root, "examples", "assets", "forge-mark.png")).toString("base64"), credit: "Original project asset, MIT" },
  city: { name: "Synthetic motion plate", src: "data:video/webm;base64," +
    fs.readFileSync(path.join(root, "examples", "assets", "catalog-source.webm")).toString("base64"), credit: "Original generated abstract footage, MIT, silent" },
};
const stories = [];
const RAILS_LAYERS = 7; // rails() layer count; checked below via the 42px accent rule that starts the rails.
// Optional illustration depth plan. Filenames only: the artwork is the user's own local unDraw download in
// assets/undraw-local/ (git-ignored) and is never embedded in committed examples. Boxes are fitted, bottom-centred.
// layer "front" sits just below the chapter/title rails; "back" sits behind the scene at the given index.
const ILLUSTRATIONS = {
  technology: [
    { scene: "technology-awakening", file: "undraw_starry-window_yiga.svg", role: "a figure at a night window, ghosted behind the waking core", x: 600, y: 240, width: 300, height: 530, opacity: 0.12, layer: "back", index: 0 },
    { scene: "technology-awakening", file: "undraw_morning-work_v5jo.svg", role: "a person starting the day at a desk: the human beside the waking city", x: 1080, y: 60, width: 370, height: 143, start: 0.9 },
    { scene: "technology-awakening", file: "undraw_notify_drs8.svg", role: "the first signal arrives as a giant notification beside the core", x: 1300, y: 470, width: 220, height: 290, start: 2.2, motion: "sway", enter: "scale" },
    { scene: "technology-routing", file: "undraw_agentic-network_02v5.svg", role: "a faint network schematic that deepens the SENSE / DECIDE / RESPOND map", x: 330, y: 240, width: 940, height: 540, opacity: 0.13, layer: "back", index: 0 },
    { scene: "technology-routing", file: "undraw_connect-the-dots_4p4i.svg", role: "a person joining points of light, echoing the routed signal", x: 1230, y: 60, width: 220, height: 152, start: 1.2 },
    { scene: "technology-launch", file: "undraw_deploy-globally_2k9s.svg", role: "a global rollout scene ghosted behind the reflective knot", x: 760, y: 220, width: 780, height: 540, opacity: 0.22, layer: "back", index: 2 },
    { scene: "technology-launch", file: "undraw_around-the-world_1p8h.svg", role: "someone sending the signal around the globe: the shared future", x: 570, y: 520, width: 300, height: 250, start: 1.8 },
  ],
  scenery: [
    { scene: "scenery-dawn", file: "undraw_wind-turbines_sq2c.svg", role: "turbines turning on a far ridge, half hidden by the mountains for atmospheric depth", x: 820, y: 290, width: 230, height: 190, opacity: 0.45, layer: "mid", index: 1, distant: true, start: 0.6 },
    { scene: "scenery-dawn", file: "undraw_autumn-walk_x17u.svg", role: "a walker on the near ridge giving the valley human scale", x: 1150, y: 440, width: 370, height: 330, start: 1 },
    { scene: "scenery-crossing", file: "undraw_travel-destination_d2a9.svg", role: "the far shore: a village and pin across the water", x: 90, y: 400, width: 360, height: 140, opacity: 0.55, layer: "mid", index: 14, distant: true, start: 1.2 },
    { scene: "scenery-crossing", file: "undraw_exploring_d1vd.svg", role: "an explorer on the far shore where the paper bird lands", x: 1200, y: 470, width: 330, height: 300, start: 2.4 },
    { scene: "scenery-observatory", file: "undraw_finding-the-way_qp1z.svg", role: "a traveller looking up at the floating observatory", x: 540, y: 470, width: 170, height: 300, start: 1.2 },
    { scene: "scenery-observatory", file: "undraw_travel-mode_103y.svg", role: "a newcomer arriving with a suitcase, staying to protect the valley", x: 1350, y: 520, width: 180, height: 250, start: 2.2, enter: "slide" },
  ],
  food: [
    { scene: "food-market", file: "undraw_garden-harvest_r6yu.svg", role: "the harvest behind the basket, ghosted into the warm background", x: 640, y: 230, width: 880, height: 500, opacity: 0.16, layer: "back", index: 0 },
    { scene: "food-market", file: "undraw_food-truck_my6o.svg", role: "a market stall pulling up with the day's produce", x: 1260, y: 610, width: 270, height: 160, start: 1.8, enter: "slide" },
    { scene: "food-skillet", file: "undraw_plants_md5c.svg", role: "fresh herbs waiting on the windowsill", x: 545, y: 610, width: 260, height: 150, start: 1.2, motion: "sway" },
    { scene: "food-skillet", file: "undraw_hot-cocoa_64a7.svg", role: "the cook leaning in, warmed by the steam", x: 1330, y: 520, width: 200, height: 250, start: 2.2 },
    { scene: "food-table", file: "undraw_breakfast-together_vev0.svg", role: "two friends sharing the finished meal", x: 600, y: 560, width: 330, height: 210, start: 1.4 },
    { scene: "food-table", file: "undraw_special-occasion_ffh6.svg", role: "a dinner under string lights: the table keeps filling", x: 1350, y: 560, width: 180, height: 210, start: 2.4 },
  ],
  meeting: [
    { scene: "meeting-arrival", file: "undraw_meet-the-team_fau8.svg", role: "the team portrait that introduces the four voices", x: 1120, y: 60, width: 330, height: 157, start: 0.8 },
    { scene: "meeting-arrival", file: "undraw_sharing-ideas_toje.svg", role: "someone pinning the first idea to the wall", x: 540, y: 540, width: 270, height: 230, start: 1.9 },
    { scene: "meeting-decision", file: "undraw_decision-point_yhu3.svg", role: "a person choosing a path above the decision map", x: 1200, y: 70, width: 250, height: 240, start: 1.6 },
    { scene: "meeting-decision", file: "undraw_sorting-thoughts_b0kt.svg", role: "a facilitator sorting notes beneath the constraint", x: 600, y: 625, width: 400, height: 150, start: 2.4 },
    { scene: "meeting-action", file: "undraw_handshake-deal_nwk6.svg", role: "the hand-off sealed: a handshake above the plan", x: 1250, y: 60, width: 200, height: 148, start: 1, enter: "scale", motion: "none" },
    { scene: "meeting-action", file: "undraw_next-task_jtbr.svg", role: "the owner reaching for the next task", x: 540, y: 560, width: 300, height: 210, start: 2 },
    { scene: "meeting-action", file: "undraw_shared-goals_ijlg.svg", role: "the team leaving with a shared goal", x: 1150, y: 560, width: 380, height: 210, start: 1.2 },
  ],
  social: [
    { scene: "social-invitation", file: "undraw_message-sent_iyz6.svg", role: "a paper plane carrying the note across the skyline", x: 1190, y: 60, width: 200, height: 170, start: 2.4, motion: "drift", drift: 60, enter: "slide" },
    { scene: "social-invitation", file: "undraw_walking-the-dog_cjob.svg", role: "a neighbour passing by just as the note arrives", x: 470, y: 580, width: 220, height: 190, start: 1.6 },
    { scene: "social-invitation", file: "undraw_mail-sent_dagx.svg", role: "the invitation being sent beside the paper note", x: 1320, y: 500, width: 210, height: 230, start: 1.5 },
    { scene: "social-ripple", file: "undraw_group-chat_nze2.svg", role: "neighbours talking as the kindness spreads", x: 1200, y: 60, width: 250, height: 164, start: 1.8 },
    { scene: "social-ripple", file: "undraw_love-note_c4fs.svg", role: "A NOTE: the handwritten card", x: 160, y: 640, width: 170, height: 135, start: 1.0, motion: "sway" },
    { scene: "social-ripple", file: "undraw_casual-chat_4byz.svg", role: "A CONVERSATION: two people on a bench", x: 500, y: 640, width: 170, height: 135, start: 1.6, motion: "sway" },
    { scene: "social-ripple", file: "undraw_order-delivered_gy61.svg", role: "A LITTLE HELP: a delivery to a neighbour's door", x: 840, y: 640, width: 170, height: 135, start: 2.2, motion: "sway" },
    { scene: "social-ripple", file: "undraw_sweet-home_b054.svg", role: "A PLACE TO MEET: the house with the light on", x: 1180, y: 640, width: 170, height: 135, start: 2.8, motion: "sway" },
    { scene: "social-table", file: "undraw_together_gsr6.svg", role: "people gathered at the shared evening table", x: 1250, y: 60, width: 200, height: 156, start: 1.4 },
    { scene: "social-table", file: "undraw_dancing_lvv0.svg", role: "someone dancing as the evening warms up", x: 590, y: 540, width: 220, height: 230, start: 2.4, motion: "sway" },
    { scene: "social-table", file: "undraw_group-selfie_uih0.svg", role: "friends taking a group photo at the end of the table", x: 1370, y: 480, width: 160, height: 290, start: 1.8 },
  ],
};
function illustrationPlan(key, scenes) {
  return (ILLUSTRATIONS[key] || []).map(({ role, ...p }) => {
    const s = scenes.find((x) => x.id === p.scene);
    if (!s) throw new Error(`Illustration plan references unknown scene ${p.scene}`);
    const layer = p.layer || "front";
    if (!["front", "mid", "back"].includes(layer)) throw new Error(`Bad illustration layer in ${p.scene}`);
    const index = layer === "front" ? s.layers.length - RAILS_LAYERS : p.index + (BACK_OFFSET.get(s.id) || 0);
    if (layer === "front" && s.layers[index]?.width !== 42) throw new Error(`Could not find the rails in ${p.scene}`);
    if (!Number.isInteger(index) || index < 0 || index > s.layers.length) throw new Error(`Bad illustration index in ${p.scene}`);
    if (p.end !== undefined && !(p.end > (p.start ?? 0) && p.end <= s.duration)) throw new Error(`Bad illustration end in ${p.scene}`);
    if (p.library !== undefined && p.library !== "undraw") throw new Error(`Bad illustration library in ${p.scene}`);
    return { ...p, layer, index, role };
  });
}
function placementBrief(p) {
  const motion = p.motion || (p.layer === "back" || p.distant ? "drift" : "float");
  const drift = p.drift ?? (p.layer === "back" ? 36 : p.distant ? 22 : 18);
  const move = {
    float: "a 3.5% height float on y (0 → mid-scene → 6s, easeInOut)",
    sway: "a gentle sway, rotation -1.6° → 1.6° → -1.6° (easeInOut)",
    drift: `a slow linear parallax drift of ${drift}px on x across the scene`,
    none: "no idle motion",
  }[motion];
  const timing = `enters at ${p.start ?? 0}s with a ${p.enter || (p.layer === "back" || p.distant ? "fade" : "rise")}` +
    (p.end ? `, exits at ${p.end}s (.6s)` : "");
  const where = p.layer === "back" ? `background plate at layer index ${p.index}` : p.layer === "mid" ? `mid-ground at layer index ${p.index}` : "foreground just beneath the chapter/title rails";
  const look = p.layer === "back" || p.distant
    ? `opacity ${p.opacity ?? 1}, no shadow`
    : "soft drop shadow (blur 28, Y 18, #00000040)" + (motion === "float" ? " and a breathing ellipse ground shadow (#0000002e, scale 1 → .86 → 1)" : " and a still ellipse ground shadow (#0000002e)");
  return `- **${p.scene}** / \`${p.file}\` / ${p.role}. Box x${p.x} y${p.y} ${p.width}x${p.height}; ${where}, ${timing}; ${look}; ${move}.`;
}
function illustrationBrief(plan) {
  if (!plan.length) return "";
  return `
## Illustration depth layer (optional, your local unDraw files)

These shots gain a hand-drawn human layer from flat unDraw illustrations that
**you download yourself** from https://undraw.co and place in
\`assets/undraw-local/\` (your own downloads; never commit, bundle or redistribute them,
and never fetch them automatically). If a file is missing, skip that placement
and keep the rest of the shot unchanged.

For each placement: import the SVG through the editor (Image source → unDraw),
recolour unDraw's \`#6C63FF\` accent to the palette accent, keep the asset credit
"Illustration from unDraw (https://undraw.co), used under the unDraw License",
and fit it inside the box, bottom-centred, without stretching. Rasterise each
file at 2.4x its largest box so 4K exports stay crisp, and reuse one asset when
a file appears twice.

${plan.map(placementBrief).join("\n")}

Depth order, back to front: background illustration plates, atmosphere and 3D,
distant shadowless figures that drift slowly (parallax), cards and diagrams,
foreground illustrations with ground shadows, then the chapter rail, title and
progress bar. Stagger entrances so each shot reads in order: headline, hero,
supporting copy, then the human vignettes. Illustrations never cover headlines,
card copy or the 3D hero. Open \`?demo=<story>\` with \`npm start\` to see the
plan applied automatically; add \`&illustrations=0\` to compare without it.
`;
}
function story(key, title, logline, theme, scenes, beats, direction, physics, checklist) {
  const project = { version: 1, name: title, width: 1600, height: 900, fps: 24, theme, assets: M.clone(assets), scenes };
  M.assertValid(project);
  fs.writeFileSync(path.join(out, key + ".motion.json"), JSON.stringify(project, null, 2) + "\n");
  const illustrations = illustrationPlan(key, scenes);
  const entry = { key, title, logline, beats, direction, physics, checklist, sceneIds: scenes.map((s) => s.id),
    illustrations: illustrations.map(({ role, ...p }) => p) };
  stories.push(entry);
  const prompt = `# ${title}

## Copyable creative brief

You are an original motion designer and procedural 3D art director working in
Motion Forge. Create the following fictional short as a complete editable
version-1 project JSON. This is an invented story, not a claim about a real
product, landscape, meal, meeting or social campaign.

**Premise:** ${logline}

**Delivery:** 1600x900, 24fps, three six-second shots (18 seconds total).
Keep shot order exactly as below. Preserve all embedded media markers and IDs.
Use original vector art, actual bundled symbols and editable procedural objects.
Output complete JSON, never scripts, pseudo-code or imaginary capabilities.
For final video render at 1280x720 or 1920x1080 with the deterministic exporter.

## Art direction

${direction}

Palette: ${JSON.stringify(theme)}.
Use the seven palette tokens for type, cards and rails; reserve the vivid
Material spectrum (pink A200, violet A200, cyan A400, amber A200, light-green
A200) for particles, glows and celebration bursts. Glow = shadowBlur 14-34
with shadowX/Y 0 and shadowColor $accent. Headlines:
72-82px, bold; hero metric: 120-150px; supporting copy: 24-30px; micro labels:
18-22px. Keep live text within 80px safe margins. Limit body copy to two lines.
Use explicit line breaks. Frame a left narrative column and right hero in the
technical/meeting/recipe scenes; scenery/social may use full-frame composition.
Use contrasting negative space, a consistent top chapter rail and a thin
bottom progress rail. No selection outlines in renders. Do not copy a brand.

## Storyboard, animation and timing

${beats.map((beat, i) => `### Shot ${i + 1} / ${scenes[i].id} / global ${i * 6}-${(i + 1) * 6}s\n\n${beat}\n\nLocal timing: 0-.8s establish atmosphere and settle the subject; .5-1.6s introduce the title; 1.2-3.8s reveal supporting details in staggered groups; 3.8-4.8s complete the camera/material/metric change; 4.8-6s hold the final readable composition. Every animation resets at the next scene. Use a motivated storyboard cut between shots, not an unsupported cross-scene transition.\n`).join("\n")}

## Choreography rules

1. Recompute every frame from absolute scene time. All layer/object keyframes
   are local to the six-second scene, including their first and last holds.
2. Put atmosphere and root connectors behind cards. Cards are parent groups
   with local child positions; 3D/video/effect/line layers stay at root level.
3. Use slow camera arcs (approximately -18 to 24 degrees over 4.5s) and a final hold,
   not a spinning camera competing with typography. Object turns are degrees;
   automatic object Y speed is radians/second.
4. EaseOut for reveals, easeInOut for camera/shape changes, linear for particles
   and progress. Matching loop endpoints prevent a jump; no random per-frame state.
5. Avoid entering the whole scene at once: stage at 0, title at .2, card 1 at .6,
   card 2 at 1.1, card 3 at 1.6. Maintain final visible details through 6s.
6. Layer shadows: use blur 16-32px, offsetY 8-16px and restrained alpha. Keep
   glass behind labels rather than lowering their contrast. 3D cast shadows
   require ground:true; planar mirror is one optional reflected-camera pass.
7. Respect exact schema fields. Use no external URLs, CSS, executable
   expressions, arbitrary mesh imports, sound/music tracks or live (unbaked) physics.

## Materials, optics and physics

${physics}

Physics is real but baked: drops, bounces, bursts, springs, pendulums and
wandering motes are integrated by the deterministic solver (src/physics.js,
fixed-step, gravity, floor restitution and friction, damped springs, impulses)
through src/flair.js and stored as ordinary keyframes, so every frame is
editable and identical on every render. There is no fluid dynamics, real
volumetric smoke or recursive ray tracing: water, gas and glass are shader
treatments.
Glass transmission/IOR refracts other objects in its own 3D viewport, not an
arbitrary video layer beneath it. Default geometry sizes are about 1 world unit.
The mirror is a horizontal plane at Y=-1.6; frame subjects above it.
Do not promise audio: the engine does not mix source-video sound.

## Required editable details

${checklist.map((item) => `- ${item}`).join("\n")}

## Assets and references

- Working source: [${key}.motion.json](../../examples/showcase/${key}.motion.json).
- Current format: [scene-format.md](../../references/scene-format.md).
- Exact schema: [project.schema.json](../../references/project.schema.json).
- Agent workflow: [SKILL.md](../../agent/motion-forge/SKILL.md).
- \`seal\` is the original supplied PNG mark; keep its embedded bytes/marker.
- \`city\` is an original silent synthetic moving plate, not real location footage.
  Keep its embedded bytes/marker. Use only if this shot calls for video.
- Choose real Material icon IDs or Lucide names from the editor-generated prompt.
${illustrationBrief(illustrations)}
## Quality and acceptance checks

Validate the complete JSON, then render all shots at 0/.8/2/4/5.9 seconds.
Revisit 4 seconds after seeking backwards; the image must be stable on the same
renderer. Check titles at actual delivery size, ensure cards are not clipped,
objects are not hidden by their own viewport, shadows do not crush detail,
connectors follow the intended nodes and label ordering matches the story.
Keep narrative claims explicitly fictional or illustrative. No unsupported
effect may be silently substituted. Deliver editable JSON plus a silent
MP4/WebM reel, and accurately report the checks actually performed.

## Reproduce the supplied implementation

\`\`\`powershell
node scripts\\validate.cjs examples\\showcase\\${key}.motion.json
node scripts\\render.cjs --project examples\\showcase\\${key}.motion.json --scene all --out renders\\${key}.mp4 --format mp4 --width 1280 --height 720 --fps 24 --crf 18
\`\`\`

FFmpeg must be installed locally. This file is a detailed human/LLM brief;
the accompanying JSON is a deterministic implementation authored with the
current engine. No external model service was called to generate it.
`;
  fs.writeFileSync(path.join(prompts, key + ".md"), prompt);
}
// TECHNOLOGY: a shared-depth exploded assembly, routing diagram and launch plate.
{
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
}
// SCENERY: original layered vector landscape, water and floating observatory.
{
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
}
// FOOD: a fictional illustrated recipe, safe high-level instructions.
{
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
}
// MEETING: a fictional team decision represented as spatial diagrams.
{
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
}
// SOCIAL: fictional community narrative with original vector city and social graph.
{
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
}
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(stories, null, 2) + "\n");
const layers = stories.flatMap((story) => {
  const p = JSON.parse(fs.readFileSync(path.join(out, story.key + ".motion.json")));
  return p.scenes.flatMap((s) => s.layers);
});
const objects = layers.flatMap((layer) => layer.objects || []);
for (const [label, expected, actual] of [
  ["element types", M.TYPES, layers.map((layer) => layer.type)],
  ["geometries", M.GEOMETRIES, objects.map((object) => object.geometry)],
  ["material/effect families", M.MATERIALS,
    [...objects.map((object) => object.material), ...layers.filter((layer) => layer.type === "effect").map((layer) => layer.effect)]],
]) {
  const covered = new Set(actual);
  const missing = expected.filter((value) => !covered.has(value));
  if (missing.length) throw new Error(`Missing showcase ${label}: ${missing.join(", ")}`);
}
console.log(`Built ${stories.length} original story projects, 15 shots, five separate detailed prompts; all ${M.TYPES.length} layer types, ${M.GEOMETRIES.length} geometries and five material/effect families covered.`);
