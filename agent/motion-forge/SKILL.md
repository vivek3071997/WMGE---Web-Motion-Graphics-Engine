---
name: motion-forge
description: Design and edit Motion Forge motion graphics as portable JSON. Use for technical diagrams, complex shot choreography, short-form intros with synced sound, procedural 3D models, glass and mirrors, gas/water/liquid-metal effects, animated shadows, custom-video overlays and MP4/WebM rendering.
---

# Motion Forge agent

## Default: consumer fast path (motion.config.json `"mode": "consumer"`)

Goal: one good clip with the fewest tokens and the least waiting. Follow these steps in order and stop reading this file once the clip is delivered.

1. **Ask once, using options instead of free text.** Show one form with two single-choice fields. Default to what the brief implies.
   - **Format:** `9:16` Vertical 1080×1920 (Reels/Shorts/TikTok) · `16:9` Landscape 1920×1080 (YouTube/web) · `1:1` Square 1080×1080 (feed) · `4:5` Portrait 1080×1350 (Instagram feed).
   - **Colours:** `royal-blue` Royal blue (premium, clean) · `arcade-pink` Arcade pink (playful, bold) · `midnight-neon` Midnight neon (tech) · `sunset-warm` Sunset warm (friendly) · `fresh-mint` Fresh mint (natural) · `mono-luxe` Mono luxe (black and gold).
   Don't ask anything else unless the brief lacks the essential copy (brand, title or tagline).
2. **Write the spec from the nearest starter.** Copy it into a working folder *outside* the engine repo:
   - [product-reveal.spec.json](../../examples/specs/product-reveal.spec.json) – 8 s product or brand reveal with a 3D jar.
   - [game-convo.spec.json](../../examples/specs/game-convo.spec.json) – 6 s arcade game intro.
   - [level-up.spec.json](../../examples/specs/level-up.spec.json) – 4 s logo sting.
   Change only the copy, timing and components the brief needs. Keep colours as `$tokens`, and keep the existing `"@format"` overrides. Read [COMPOSER.md](COMPOSER.md) only if you need a component the starter doesn't use. Don't read engine source, schemas or other docs.
3. **Stills for approval:** `node scripts/compose.cjs my.spec.json --format <F> --palette <P> --stills`. This writes one small PNG with the opening and final frames, in about 5 s. Show it to the user and ask with options: **Approve and render** · **Change text** · **Change colours** · **Change format** · **Other**. Apply changes and re-run `--stills` until approved.
4. **Render once:** run the same command with `--video` instead of `--stills`. The render uses the GPU and parallel workers; an 8 s clip takes about a minute. It finishes with one `verified: … s, WxH, audio` line, which is the only verification you need. Deliver the MP4 path and the spec path.

**Token and time rules:**
- Render **one clip** in **one format**. Never use `--format all`, `--preview`, `npm test`, `validate.cjs` or browser tests while generating; `compose` already validates.
- Never open or print `*.motion.json`.
- Look at images only at the stills step.
- Keep messages to the user short.
- On a compose error, fix the named field and rerun. The error lists the allowed values.
- Machine paths (ffmpeg, browser) live in `motion.config.local.json`. If ffmpeg is missing, ask the user for its path once and write it there.

Switch to the full workflow below only when the user asks for diagrams, explainers or engine work.

## Full workflow

Turn a creative brief into an editable, validated scene project. Use the user's language, factual content, dimensions, palette and timing. When unspecified, start with 1600×900, 30 fps and a short scene; explain assumptions briefly. Do not invent research evidence or numerical claims. Demo values must be labelled illustrative.

## Learn only what this scene needs

- **Intros, logo stings, social clips, game-style moments, anything "with sound":** use the consumer fast path above (motion spec + stills + one render).
- Read [scene format](../../references/scene-format.md) for coordinates, layer types, keyframes and limitations.
- Use [project.schema.json](../../references/project.schema.json) for exact field names; run the semantic validator as well when tools are available.
- Inspect [the icon catalog](../../assets/material-icons/catalog.json) to choose actual icon names. Do not invent icon IDs.
- Start with an appropriate file from [examples](../../examples/). Pipeline, architecture, data, signal, timeline and evidence projects are independent starting points.
- See [export instructions](../../docs/EXPORT.md) only when rendering is requested or useful for previewing your result.
- For advanced shots, start from the compositions in `src/presets.js` or `examples/advanced.motion.json`. Lucide symbol names and paths are bundled in `src/elements.js`; do not invent IDs.

## Plan complex shots before authoring

Break the brief into an establishing shot, subject reveal, detail/emphasis and final hold. Assign a visual purpose, camera/framing, duration and foreground/midground/background role to each component. Keep text as SVG overlay layers above 3D or video so it stays readable. Use layered atmosphere sparingly; a dense scene is not automatically a better explanation.

Choose the least expensive appropriate renderer: SVG for diagrams and typography, `scene3d` for compositions with shared 3D lighting/depth/shadows, and `effect` for a standalone gas, water, liquid-metal or glass preset. Keep each 3D scene within 40 objects. Use multiple primitives with world-space placement, independent axis scales and rotations to construct original procedural models. There is no vertex/face editor or external mesh importer.

Set a deliberate camera distance/azimuth/elevation and field of view. Animate these on the **scene3d layer**, not its objects. Object tracks use world units and axis rotations in degrees; object `speed` adds Y rotation in radians/second. All keyframes use scene-relative seconds, including objects. Keep object IDs unique within their 3D layer. Use a fixed `seed` for procedural effects and revisit timestamps to detect hidden accumulated state.

Use physical `glass` transmission/IOR, reflective `liquidMetal`, rippling `water`, or translucent procedural `gas` materials where appropriate. `mirror:true` adds one horizontal planar reflection pass; it is not recursive ray tracing. The default ground receives shadows; `ground:false` hides it unless the mirror is enabled. These effects are stylized shaders, not fluid dynamics or physically correct volumetric gas. Do not promise photorealistic multi-bounce optics.

For video overlays, embed the supplied MP4/WebM as an asset and place a root `video` layer **before** its graphics. Set `fit`, source `trim`, `playbackRate` and `loop` deliberately. Non-looped clips hold their final frame; source audio is not mixed. Never fabricate video bytes or remote asset links. Preserve existing media markers and IDs in editor prompts.

Layer `shadowBlur`, `shadowX`, `shadowY` and `shadowColor` provide editable drop shadows; the first three can be keyframed. Avoid excessive blur and low-contrast glass behind body text. Prefer readable holds over continuous camera movement.

## Short-form clips with sound: the motion composer

For punchy 3–15 s intros, logo stings and social clips, write a motion spec ([COMPOSER.md](COMPOSER.md)); the worked example is [docs/intro-prompts/game-convo.md](../../docs/intro-prompts/game-convo.md).

1. **Plan beats as scenes:** a hook (a fast camera push or burst), the story beat, the payoff hit on a hard cut (explosion, slam or flash), then the title and a hold of at least 0.8 s. Put a new scene at each hard cut, and redeclare persistent elements in it (for example `device` with `explodeAt`).
2. **Pick components:** `device`, `platformer`, `explosion`, `blockTitle` (exact pixel text), `textTitle` (any text), `sparkles` and `flash`, over a `burst` background. Use raw `layers` (with `parentId: "cam"`) for anything else.
3. **Camera:** use 2–4 keys per scene. `focus` is the design point that `at` holds on stage while zooming. Use short decaying `shakes` on impacts.
4. **Formats:** author one primary format and add `"@16:9": {...}` overrides only where the layout must change (camera `at`, `fit`, title `maxCell`/`center`).
5. **Sound:** the components emit their own cues. Add `music` sections in absolute seconds, and cut them on the failure or impact beat. Use extra `sounds` only for hits the components don't cover.
6. **Approve, then render once:** use `--stills` (opening and final frames) for approval, then `--video`, which verifies the result automatically. `--format all --preview` (a 12-frame sheet per format) is for engine development only.

Hand-written projects can also carry sound. Add an optional `soundtrack` (cues in absolute video seconds; see [scene format](../../references/scene-format.md#soundtrack)), and derive its cue times from the same values as your keyframes. The studio plays it, browser recording includes it, and `render.cjs` muxes it automatically. `--audio file` replaces it with the user's own music. Never fetch audio from the internet.

## Expand short briefs before authoring

Users may write a single line. Infer the rest instead of asking, and state your assumptions in one sentence:

- **Genre** sets the palette, atmosphere and beats. Technology uses midnight with particles; data uses ocean with a grid; food uses ember with rising steam; travel uses ocean with mist.
- **Beats:** a hook with title and chips, cards or steps for the user's items, a flow, a 3D/material stage when it fits, counters only for figures the user supplied, and a call-to-action finale.
- **Timing:** about 24–36 s in 4–6 scenes of 5–7 s, each with a readable 1.5 s hold.

Every scene needs background atmosphere (light orbs, particles, optional gas mist), midground subjects (illustrations, 3D, cards) and foreground type, plus consistent chapter rails and one transition wipe.

The deterministic `src/director.js` (`MotionDirector.build(brief, {library})`, `expandBrief`, `depthPlan`) implements this in the editor and tests. Its readable expanded brief and draft project are a good starting point, not a constraint.

When the user has a local illustration library (filenames are listed in the editor prompt), add depth with it. Return `{"project": {...}, "illustrations": [placements]}`, where a placement is `{scene, file, x, y, width, height, index, layer:"back"|"mid"|"front", motion:"float"|"sway"|"none", start}`. Use only listed filenames, use each file once, and keep front/mid boxes clear of text and cards. Use faded `layer:"back"` plates where space is tight. The editor imports, recolours and shadows each file itself. Never embed illustration bytes.

## Author a readable explanation

Decide what the viewer should understand before choosing animation. Give each scene one main idea, a title, a clear visual hierarchy and a stable hold long enough to read. For technical diagrams, establish the nodes first, reveal connections second, then animate the data flow. Stagger related elements instead of moving everything at once.

At 1600×900, a practical starting point is 56–76 px titles, 26–36 px primary labels, 18–24 px secondary labels and 80 px safe margins. Treat these as defaults, not fixed requirements. Keep units, source labels and diagram legends visible. Test dense text at the actual delivery size. Use explicit `\n` line breaks; text does not auto-wrap.

Use theme tokens (`$accent`, `$text`, `$surface`, etc.) for coordinated recolouring. Reserve one accent for hierarchy and another for data flow. Use original compositions and supplied assets. Do not imply a screenshot or logo was generated or sourced when it was not.

Compose repeated components as `group` layers with local child coordinates. The renderer scales and rotates groups around their declared width/height centre. Connectors remain root layers; `from` and `to` reference layer IDs and follow their sampled transforms. Layer array order controls stacking among siblings; parent groups form stacking contexts. Keep connectors behind nodes when that suits the diagram.

Animation is sampled at explicit seconds within each scene. Use 2 or more strictly increasing keyframes for a track, one track per property. Easing belongs to the destination keyframe. Looping tracks wrap between first and last timestamps, so matching endpoint values avoid a visible jump. Entrances affect visibility and can add movement; choose `enter:"none"` when a track should control the whole motion. For explicit numeric trajectories, do not accidentally combine an entrance offset with the same position track.

## Images and logos

Prefer supplied transparent PNG/WebP logos or screenshots; use `asset` IDs in layers. Never invent a filesystem path or image URL. The editor embeds images, including SVG imports rasterised to PNG. unDraw illustrations must be supplied by the user (never fetched or bundled); assets with an unDraw `credit` should keep it. For layered depth, place an illustration over a soft dark ellipse ground shadow and give the image `shadowBlur` plus a slow `y` float track. In the browser workflow, existing payloads are represented by `KEEP_EXISTING_EMBEDDED_ASSET`; preserve their IDs and markers. Only the editor can resolve these markers against its current project.

For filesystem-capable LLMs, create an asset manifest next to the files:

```json
{
  "companyLogo": {
    "path": "images/logo.png",
    "name": "Company logo",
    "credit": "Asset supplied by the user"
  }
}
```

Reference `companyLogo` from the draft's image layer, then run from the package root:

```sh
node scripts/embed-assets.cjs draft.json assets.json final.motion.json
node scripts/validate.cjs final.motion.json
```

Manifest paths are relative to the manifest. Embedding accepts PNG/JPEG/WebP and MP4/WebM and refuses to overwrite an existing output file. It replaces/creates the requested asset entries and validates the final project. A draft may therefore have missing assets until this step. Other than this temporary draft, deliver valid self-contained project JSON. Store original source/credit strings when known. Credit metadata is not automatically drawn on the stage: add a visible text layer when needed.

## Validate the deliverable

1. Validate the project. Fix errors; do not silently delete important content just to pass validation.
2. When browser tools are available, inspect the beginning, each reveal, the middle and the final hold. Check clipping, overlapping text, contrast, image proportions, pointer paths and graph connectivity.
3. Seek backwards and revisit a timestamp to check deterministic output. Use a fixed timestamp for stills.
4. Export a short preview or representative frames when asked. Use exact frame rendering and FFmpeg for production MP4/WebM; browser recording is best effort and MP4 support varies. Mixed 3D/video scenes require PNG/video, not editable SVG. State which checks were actually performed.
5. Deliver editable JSON (and the spec when you used the composer), needed original assets/credits and requested render files. Describe any missing assets or renderer limitations. Claim sound only when the project has a `soundtrack`, or a user file was muxed with `--audio`, and check the audio stream exists in the output. Never claim fluid simulation, or claim a full video exists when only frames or a diagram were built.

## Model-independent hand-off

The agent is an instruction package, not an autonomous service or a paid API connection. Give any LLM this file and the references it needs. Chat-only models can use [SYSTEM_PROMPT.txt](SYSTEM_PROMPT.txt) and return JSON. Coding models can use the validator, asset embedder and frame renderer. [PROMPT_RECIPES.md](PROMPT_RECIPES.md) contains starting briefs.
