"use strict";
/* Showcase builder: writes one story: its project, prompt and manifest entry. MIT. */
const path = require("node:path");
const fs = require("node:fs");
const M = require("../../../src/engine.js");
const { illustrationPlan, illustrationBrief } = require("./illustrations.cjs");

const root = path.resolve(__dirname, "../../..");
const out = path.join(root, "examples", "showcase");
const prompts = path.join(root, "docs", "prompts", "showcase-prompts");
const assets = {
  seal: { name: "Original Forge mark", src: "data:image/png;base64," +
    fs.readFileSync(path.join(root, "examples", "assets", "forge-mark.png")).toString("base64"), credit: "Original project asset, MIT" },
  city: { name: "Synthetic motion plate", src: "data:video/webm;base64," +
    fs.readFileSync(path.join(root, "examples", "assets", "catalog-source.webm")).toString("base64"), credit: "Original generated abstract footage, MIT, silent" },
};
const stories = [];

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

- Working source: [${key}.motion.json](../../../examples/showcase/${key}.motion.json).
- Current format: [scene-format.md](../../../references/scene-format.md).
- Exact schema: [project.schema.json](../../../references/project.schema.json).
- Agent workflow: [SKILL.md](../../../agent/motion-forge/SKILL.md).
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

module.exports = { root, out, prompts, assets, stories, story };
