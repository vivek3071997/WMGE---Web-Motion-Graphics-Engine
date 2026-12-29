"use strict";
/* Showcase builder: optional illustration placements, by file name only. MIT. */
const { RAILS_LAYERS, BACK_OFFSET } = require("./kit.cjs");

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

module.exports = { ILLUSTRATIONS, illustrationPlan, placementBrief, illustrationBrief };
