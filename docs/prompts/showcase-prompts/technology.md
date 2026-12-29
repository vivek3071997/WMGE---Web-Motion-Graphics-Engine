# LUMEN / The city wakes

## Copyable creative brief

You are an original motion designer and procedural 3D art director working in
Motion Forge. Create the following fictional short as a complete editable
version-1 project JSON. This is an invented story, not a claim about a real
product, landscape, meal, meeting or social campaign.

**Premise:** At dawn, a sleeping processor hears the first signal of a city and transforms isolated sensors into a living network.

**Delivery:** 1600x900, 24fps, three six-second shots (18 seconds total).
Keep shot order exactly as below. Preserve all embedded media markers and IDs.
Use original vector art, actual bundled symbols and editable procedural objects.
Output complete JSON, never scripts, pseudo-code or imaginary capabilities.
For final video render at 1280x720 or 1920x1080 with the deterministic exporter.

## Art direction

Electric neon editorial: deep violet-black space, magenta (Purple A200) and cyan (A400) signal light, with pink, violet and amber spectrum accents for particles. Spacious Swiss-style typography with neon glow on titles, thin glowing schematic lines and reflected hero geometry; colourful but never cluttered.

Palette: {"background":"#0a0520","surface":"#1e1452","accent":"#e040fb","secondary":"#00e5ff","text":"#ffffff","muted":"#bdb4ec","line":"#3d2f8a"}.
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

### Shot 1 / technology-awakening / global 0-6s

Five chip layers fall one after another under gravity and land with a small physical bounce (restitution .38) onto the stack; fine cyan pins and a transparent glass top catch reflected light. As the last layer lands, a ring of glowing sparks and a cyan shock ring release from the core while violet/cyan aurora pools and five sweeping light beams wake behind it.

Local timing: 0-.8s establish atmosphere and settle the subject; .5-1.6s introduce the title; 1.2-3.8s reveal supporting details in staggered groups; 3.8-4.8s complete the camera/material/metric change; 4.8-6s hold the final readable composition. Every animation resets at the next scene. Use a motivated storyboard cut between shots, not an unsupported cross-scene transition.

### Shot 2 / technology-routing / global 6-12s

Cut to three neon-edged cards, SENSE, DECIDE, RESPOND, each springing up from 55% scale with a slight overshoot. Glowing connectors draw left to right with eight travelling particles; each card it reaches throws a spark burst and a double shock ring, and an original ECG-like path writes beneath in glowing magenta.

Local timing: 0-.8s establish atmosphere and settle the subject; .5-1.6s introduce the title; 1.2-3.8s reveal supporting details in staggered groups; 3.8-4.8s complete the camera/material/metric change; 4.8-6s hold the final readable composition. Every animation resets at the next scene. Use a motivated storyboard cut between shots, not an unsupported cross-scene transition.

### Shot 3 / technology-launch / global 12-18s

The concept network comes online over a subtle synthetic moving plate, aurora pools and six coloured beams. A reflective knot sits inside a glass orbital ring. A glowing 0-100% illustrative counter and a four-colour bar progression resolve; at 100% a 46-piece confetti burst falls under gravity and bounces to rest on the floor line while a shock ring pulses from the knot.

Local timing: 0-.8s establish atmosphere and settle the subject; .5-1.6s introduce the title; 1.2-3.8s reveal supporting details in staggered groups; 3.8-4.8s complete the camera/material/metric change; 4.8-6s hold the final readable composition. Every animation resets at the next scene. Use a motivated storyboard cut between shots, not an unsupported cross-scene transition.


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

Use standard hard-surface boxes, a transparent glass top plate, reflective liquid-metal knot, torus glass refraction, soft procedural environment light and a single ground mirror. Chip layers are physics drops (gravity 14 world units/s², floor at each layer's rest height); sparks and confetti are ballistic bursts with gravity and floor bounce; nodes and cards enter on damped springs.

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

- Actual Material memory icon and Lucide cpu/radio/brain-circuit/zap glyphs.
- Root linked connectors with eight travelling particles and neon glow, editable wave path.
- Spring-loaded grouped cards and nodes, text, rounded rectangles, wandering glow motes, embedded video, counter and multicolour chart.
- Physics-dropped chip layers, spark and confetti bursts with floor bounce, shock rings, aurora light, beams and sparkles.
- Physical glass/metal, procedural geometry, camera tracks and planar mirror.

## Assets and references

- Working source: [technology.motion.json](../../../examples/showcase/technology.motion.json).
- Current format: [scene-format.md](../../../references/scene-format.md).
- Exact schema: [project.schema.json](../../../references/project.schema.json).
- Agent workflow: [SKILL.md](../../../agent/motion-forge/SKILL.md).
- `seal` is the original supplied PNG mark; keep its embedded bytes/marker.
- `city` is an original silent synthetic moving plate, not real location footage.
  Keep its embedded bytes/marker. Use only if this shot calls for video.
- Choose real Material icon IDs or Lucide names from the editor-generated prompt.

## Illustration depth layer (optional, your local unDraw files)

These shots gain a hand-drawn human layer from flat unDraw illustrations that
**you download yourself** from https://undraw.co and place in
`assets/undraw-local/` (your own downloads; never commit, bundle or redistribute them,
and never fetch them automatically). If a file is missing, skip that placement
and keep the rest of the shot unchanged.

For each placement: import the SVG through the editor (Image source → unDraw),
recolour unDraw's `#6C63FF` accent to the palette accent, keep the asset credit
"Illustration from unDraw (https://undraw.co), used under the unDraw License",
and fit it inside the box, bottom-centred, without stretching. Rasterise each
file at 2.4x its largest box so 4K exports stay crisp, and reuse one asset when
a file appears twice.

- **technology-awakening** / `undraw_starry-window_yiga.svg` / a figure at a night window, ghosted behind the waking core. Box x600 y240 300x530; background plate at layer index 8, enters at 0s with a fade; opacity 0.12, no shadow; a slow linear parallax drift of 36px on x across the scene.
- **technology-awakening** / `undraw_morning-work_v5jo.svg` / a person starting the day at a desk: the human beside the waking city. Box x1080 y60 370x143; foreground just beneath the chapter/title rails, enters at 0.9s with a rise; soft drop shadow (blur 28, Y 18, #00000040) and a breathing ellipse ground shadow (#0000002e, scale 1 → .86 → 1); a 3.5% height float on y (0 → mid-scene → 6s, easeInOut).
- **technology-awakening** / `undraw_notify_drs8.svg` / the first signal arrives as a giant notification beside the core. Box x1300 y470 220x290; foreground just beneath the chapter/title rails, enters at 2.2s with a scale; soft drop shadow (blur 28, Y 18, #00000040) and a still ellipse ground shadow (#0000002e); a gentle sway, rotation -1.6° → 1.6° → -1.6° (easeInOut).
- **technology-routing** / `undraw_agentic-network_02v5.svg` / a faint network schematic that deepens the SENSE / DECIDE / RESPOND map. Box x330 y240 940x540; background plate at layer index 3, enters at 0s with a fade; opacity 0.13, no shadow; a slow linear parallax drift of 36px on x across the scene.
- **technology-routing** / `undraw_connect-the-dots_4p4i.svg` / a person joining points of light, echoing the routed signal. Box x1230 y60 220x152; foreground just beneath the chapter/title rails, enters at 1.2s with a rise; soft drop shadow (blur 28, Y 18, #00000040) and a breathing ellipse ground shadow (#0000002e, scale 1 → .86 → 1); a 3.5% height float on y (0 → mid-scene → 6s, easeInOut).
- **technology-launch** / `undraw_deploy-globally_2k9s.svg` / a global rollout scene ghosted behind the reflective knot. Box x760 y220 780x540; background plate at layer index 2, enters at 0s with a fade; opacity 0.22, no shadow; a slow linear parallax drift of 36px on x across the scene.
- **technology-launch** / `undraw_around-the-world_1p8h.svg` / someone sending the signal around the globe: the shared future. Box x570 y520 300x250; foreground just beneath the chapter/title rails, enters at 1.8s with a rise; soft drop shadow (blur 28, Y 18, #00000040) and a breathing ellipse ground shadow (#0000002e, scale 1 → .86 → 1); a 3.5% height float on y (0 → mid-scene → 6s, easeInOut).

Depth order, back to front: background illustration plates, atmosphere and 3D,
distant shadowless figures that drift slowly (parallax), cards and diagrams,
foreground illustrations with ground shadows, then the chapter rail, title and
progress bar. Stagger entrances so each shot reads in order: headline, hero,
supporting copy, then the human vignettes. Illustrations never cover headlines,
card copy or the 3D hero. Open `?demo=<story>` with `npm start` to see the
plan applied automatically; add `&illustrations=0` to compare without it.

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

```powershell
node scripts\validate.cjs examples\showcase\technology.motion.json
node scripts\render.cjs --project examples\showcase\technology.motion.json --scene all --out renders\technology.mp4 --format mp4 --width 1280 --height 720 --fps 24 --crf 18
```

FFmpeg must be installed locally. This file is a detailed human/LLM brief;
the accompanying JSON is a deterministic implementation authored with the
current engine. No external model service was called to generate it.
