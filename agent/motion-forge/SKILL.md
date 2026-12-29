---
name: motion-forge
description: Design and edit Motion Forge motion graphics as portable JSON. Use for product films with 3D laptops/phones and feature callouts, technical diagrams, complex shot choreography, short-form intros with synced sound and fitted music, procedural 3D models, glass and mirrors, gas/water/liquid-metal effects, animated shadows, custom-video overlays and MP4/WebM rendering.
---

# Motion Forge agent

## Pick the right path first

| The user wants | Use | Starting point |
| --- | --- | --- |
| A product presentation, launch or feature tour, 20–60 s, with a 3D laptop or phone | **Consumer fast path** with a motion spec | [product-film.spec.json](../../examples/specs/product-film.spec.json) (60 s laptop) or [product-film-30.spec.json](../../examples/specs/product-film-30.spec.json) (30 s phone) |
| An intro, logo sting, social clip or game moment, 3–15 s | **Consumer fast path** with a motion spec | [product-reveal](../../examples/specs/product-reveal.spec.json), [game-convo](../../examples/specs/game-convo.spec.json), [level-up](../../examples/specs/level-up.spec.json) |
| A one-line idea for a 24–36 s illustrated explainer (recipe, lesson, data story, travel) in the studio | The studio's **✦ AI workspace → Build it for me** (`src/director.js`) | The user's sentence |
| Diagrams, architecture, timelines, data charts, evidence boards or exact layouts | **Full workflow**: hand-written project JSON | `examples/*.motion.json` |
| A **series** of clips sharing one look (documentary graphics, an episode package) | **Full workflow** + a shared [series style](#series-of-clips) and `render.cjs --batch` | [examples/series](../../examples/series) |
| An existing project that needs music | `node scripts/music.cjs suggest|apply`, or **♫ Music** in the studio | The project or spec |
| A long, detailed clip (scenery, software tour, broadcast intro, music visualiser, particles) | Adapt a **master prompt**: a per-second template with a matching demo | [docs/PROMPT_LIBRARY.md](../../docs/PROMPT_LIBRARY.md) and `examples/prompt-demos/*.cjs` |
| Detailed characters (heroes, fighters, mascots with acting), or anything an installed extension covers | **Extension components** in a motion spec: run `node scripts/extensions.cjs list` first | [Extensions](#extensions-characters-and-other-add-ons) below |

Specs can also carry raw `layers` and `backLayers` (including your own `scene3d` models). Mixing components with raw layers beats switching to the full workflow.

## Default: consumer fast path (motion.config.json `"mode": "consumer"`)

Goal: one good clip with the fewest tokens and the least waiting. Follow these steps in order and stop reading this file once the clip is delivered.

1. **Ask once, using options instead of free text.** Show one form with two single-choice fields. Default to what the brief implies.
   - **Format:** `9:16` Vertical 1080×1920 (Reels/Shorts/TikTok) · `16:9` Landscape 1920×1080 (YouTube/web) · `1:1` Square 1080×1080 (feed) · `4:5` Portrait 1080×1350 (Instagram feed).
   - **Colours:** `material-dark` Material dark (product, tech) · `material-light` Material light (business, education) · `royal-blue` Royal blue (premium, clean) · `arcade-pink` Arcade pink (playful, bold) · `midnight-neon` Midnight neon (neon tech) · `sunset-warm` Sunset warm (friendly) · `fresh-mint` Fresh mint (natural) · `mono-luxe` Mono luxe (black and gold) · **Custom** (brand colours).
   For **Custom**, write a palette object in the spec, for example `"palette": {"background": "#121212", "surface": "#37474f", "accent": "#7c4dff", "secondary": "#1de9b6", "text": "#eceff1", "muted": "#90a4ae", "line": "#263238", "glow": "#00e5ff", "highlight": "#ff3d00"}`, and then **omit `--palette`** from every command, because the flag overrides the spec.
   Don't ask anything else unless the brief lacks the essential copy (brand, product name, title or tagline). Never invent product specifications, benchmarks, prices or logos. Use the user's copy, or keep starter placeholders and say so.
2. **Write the spec from the nearest starter** (see the table above). Copy it into a working folder *outside* the engine repo. Change only the copy, timing and components the brief needs. Keep colours as `$tokens`, and keep the existing `"@format"` overrides. Read [COMPOSER.md](COMPOSER.md) for component parameters; don't read engine source, schemas or other docs.
   **Music:** run `node scripts/music.cjs suggest my.spec.json`. Offer the top three styles as options, each with its label and first reason, plus **My own track**, and default to the first. Apply the choice with `node scripts/music.cjs apply my.spec.json --style <id> --write`, or `--track <file>` for the user's own licensed file. Re-run `apply` whenever scene timing changes. Never write `music` sections by hand, and never use the 8-bit default for non-game clips.
3. **Stills for approval:** `node scripts/compose.cjs my.spec.json --format <F> --palette <P> --stills`. Clips up to 15 s give the opening and final frames. Longer clips give one frame per scene plus the final hold, so you can check every scene's framing. Look at the sheet yourself first: fix cropped devices, overlapping text and labels pointing at hidden parts before showing it. Then ask with options: **Approve and render** · **Change text** · **Change colours** · **Change music** · **Change format** · **Other**. For **Change music**, `node scripts/music.cjs audition my.spec.json --top 3` writes one WAV per suggestion. If the spec defines more than one format, check the other format once with `--format <other> --stills` before approval.
4. **Render once:** run the same command with `--video` instead of `--stills`. The render uses the GPU and parallel workers; expect about a minute per 8–15 s of video. It finishes with one `verified: … s, WxH, audio` line, which is the only verification you need. Deliver the MP4 path and the spec path.

**Token and time rules:**
- Render **one clip** in **one format**. Never use `--format all`, `--preview`, `npm test`, `validate.cjs` or browser tests while generating; `compose` already validates.
- Never open or print `*.motion.json`. Use `--times 12.5,30` stills to inspect a specific moment.
- Look at images only at the stills step.
- Keep messages to the user short.
- On a compose error, fix the named field and rerun. The error lists the allowed values.
- Edit spec files as JSON (parse, change, write). `music.cjs apply --write` reformats them, so text search-and-replace on a spec is unreliable.
- Chrome/Edge and FFmpeg are found automatically (PATH, Homebrew and standard install folders). Only if a command reports one missing, ask the user for its path once and write it to `motion.config.local.json`, per OS: `{"ffmpeg": {"darwin": "/opt/homebrew/bin/ffmpeg"}}`.

### Product films with components

- `device3D` (`kind` laptop or phone) is the hero. Place it with `center` (stage px) and frame it with `distance`, `azimuth` (0 front, 90 right side, 180 back) and `elevation`, each a number or keys `[[t, v, ease?], ...]`. Laptop-only options are `lid: "opening"` + `openAt`, `screenOn: <time>`, `rgbAt`, `exhaust: true` and `shakeAt` on a hit. A device is scene-local: redeclare it in every scene and give each scene its own camera.
- `specCard` (icon + one line) with `device` + `part` draws a live connector to the part. Give each card its own camera pose and at least 3 s on screen.
- `leaderLabels` with `device` + parts gives callouts for anatomy or exploded views. They become numbered markers with a legend in portrait. Hold the camera still while labels show, and only label parts that are visible from that angle.
- `barCompare` must have a `note`: a real source, or "Illustrative – not measured data". It never shows numbers.
- `ctaFinale` is the end card: brand, tagline and CTA in flat type. Keep at least 1.5 s of still hold after its last entrance. Use the user's logo only as a real image asset (embed-assets); never imitate a logo with shapes or text styling.
- For your own 3D models (exploded internals, accessories), add a raw `scene3d` backLayer and point `leaderLabels`/`specCard` at it with `device: "<layer id>"` and `point: [x, y, z]` world coordinates.

### Engine limits that cause failed runs

- 3D object `scaleX/Y/Z` ≥ 0.01. Use a 0.01–0.02 thickness for thin parts such as screens and stripes. At most 40 objects per `scene3d`. `cameraDistance` is 2–30.
- The 3D camera always looks at the world origin; `device3D` compensates by shifting its viewport. The mirror floor sits at y = −1.6, so raw models should rest on it.
- Object material and colour cannot be animated; animate `opacity`, scale and position instead.
- Tracks need at least 2 strictly increasing keys inside the scene. A `"@9:16"` override **replaces** whole arrays such as `tracks` and `distance`; it doesn't merge them.
- `textTitle` glow/outline/extrude accept `"none"` for clean flat type. `burst` backgrounds add confetti unless `"confetti": 0`.
- `--palette` overrides the spec's `palette`.
- In composer components, text never wraps: use `\n`. Long card text widens the card; keep feature lines under about 28 characters. (Hand-written `text` layers can use `wrap: true`.)
- Material icon names must exist in `assets/material-icons/catalog.json` (for example `photo`, not `camera`). For anything Material lacks (sun, weather, trophy, flame…) use a Lucide `symbol` from `assets/lucide/catalog.json` (1,544 names with search tags). The validator suggests close names.

Switch to the full workflow below only when the routing table says so.

## Extensions: characters and other add-ons

Some capabilities ship as installable **detail extensions** instead of core components, so the engine stays small. Each extension builds one subject (characters, trees, water, fire…) in more detail than the core can ([guidelines](../../docs/EXTENSION_GUIDELINES.md)). The main one is the **Character Builder Engine** (`cbe`, subject `character`): comic-book characters in flexible suits with an action library ([how to use it](../../docs/CHARACTER_BUILDER_ENGINE.md)).

1. **Check what is installed:** `node scripts/extensions.cjs list`. Extension components are named `<extension>.<component>`, for example `cbe.character`. For their parameters, run `node scripts/compose.cjs --reference` (which includes installed extensions) instead of reading extension source.
2. **Use them in the spec:** add `"extensions": ["<id>"]` (or `"<id>@^1"`) and use the full component name. Pick the extension whose subject matches each element (`list` shows `[subject]`). Mix them with core components and raw layers as usual. The compiled project needs no extension to render.
3. **Model approval comes first, before music, stills or video:**
   1. `node scripts/extensions.cjs preview my.spec.json --format <F> --palette <P>` draws one PNG model sheet per extension model (`my.<id>.model.png`).
   2. Show **every** sheet to the user and ask with options: **Approve model** · **Change the model** · **Other**. On changes, edit the model params, preview again and ask again.
   3. Only after the user approves in the conversation: `node scripts/extensions.cjs approve my.spec.json --format <F> --palette <P>`. Never approve on the user's behalf or edit `*.models.json`.
   4. Then continue the normal fast path (music, `--stills`, `--video`). `compose.cjs` refuses unapproved models and prints these steps. Re-timing or moving a model needs no new approval; changing its look does.
4. **When the brief needs detailed characters and `cbe` is not installed:** say so in one line and offer the choices: install CBE (the user runs `node scripts/extensions.cjs install <folder>`), or continue with simple shape characters built from raw layers. Never hand-build a large character rig inside a clip's working folder as a substitute without the user agreeing.
5. **Never** put extension code, file paths or URLs in a spec or project, and never install, link or uninstall extensions unless the user asks. Installing runs third-party code.
6. **Building a new extension** (a subject that needs more detail than the core gives): one subject per extension, never a general model builder. `node scripts/extensions.cjs new <id> --subject <noun>` scaffolds one outside the repo. Follow [EXTENSION_GUIDELINES.md](../../docs/EXTENSION_GUIDELINES.md) (subject, model params, sheet views, detail ladder, review checklist) and [EXTENSIONS.md](../../docs/EXTENSIONS.md) (API). Check it with `node scripts/extensions.cjs check <id>`.

## Full workflow

Turn a creative brief into an editable, validated scene project. Use the user's language, factual content, dimensions, palette and timing. When unspecified, start with 1600×900, 30 fps and a short scene; explain assumptions briefly. Do not invent research evidence or numerical claims. Demo values must be labelled illustrative.

## Learn only what this scene needs

- **Intros, logo stings, social clips, product films, anything "with sound":** use the consumer fast path above (motion spec + stills + one render).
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

For colour and life in hand-authored projects, use `src/flair.js` (`MotionFlair` in the browser) instead of hand-writing particle keyframes. It has vivid Material palettes (`F.tokens("electric" | "dusk" | "paprika" | "ultraviolet" | "blockparty" | "cyberteal" | "candy")`, each with a `spectrum` for particles); neon glow (`F.glow(layer, "$accent", 24)`, which sets shadowX/Y 0); and deterministic finish layers: `aurora`, `beams`, `sparkles`, `fireflies` (spring wander), `burst` (ballistic confetti or sparks with gravity, drag and floor bounce; negative gravity for buoyant bubbles), `drops` (fall and bounce to rest; `upright:true` levels them), `spring` (overshoot then settle on any numeric property), `pendulum` (damped swing on a group pivot) and `shockwave`. All motion is integrated by `src/physics.js` and baked into ordinary keyframes; simulations are capped at about 3 s so every frame is keyed. For `scene3d` objects, bake drops with `MotionPhysics.bakeObjects` (gravity plus a `floor` at the rest height), and hang swinging parts from a `geometry:"group"` pivot. Rebuilt references: `scripts/build-showcase.cjs`, `scripts/build-arm-architecture.cjs`, `scripts/build-image-logo.cjs`.

## Short-form clips with sound: the motion composer

For punchy 3–15 s intros, logo stings and social clips, write a motion spec ([COMPOSER.md](COMPOSER.md)); the worked example is [docs/intro-prompts/game-convo.md](../../docs/intro-prompts/game-convo.md).

1. **Plan beats as scenes:** a hook (a fast camera push or burst), the story beat, the payoff hit on a hard cut (explosion, slam or flash), then the title and a hold of at least 0.8 s. Put a new scene at each hard cut, and redeclare persistent elements in it (for example `device` with `explodeAt`).
2. **Pick components:** `device`, `platformer`, `explosion`, `blockTitle` (exact pixel text), `textTitle` (any text), `sparkles` and `flash`, over a `burst` background. For products, use `device3D`, `specCard`, `leaderLabels`, `barCompare`, `ctaFinale` and `productJar`. Use raw `layers` (with `parentId: "cam"`) for anything else, or an installed extension's components (see [Extensions](#extensions-characters-and-other-add-ons)).
3. **Camera:** use 2–4 keys per scene. `focus` is the design point that `at` holds on stage while zooming. Use short decaying `shakes` on impacts.
4. **Formats:** author one primary format and add `"@16:9": {...}` overrides only where the layout must change (camera `at`, `fit`, title `maxCell`/`center`).
5. **Sound:** the components emit their own cues. Choose music with `node scripts/music.cjs suggest|apply` (it analyses the clip, ranks styles and arranges the chosen one: intro/build/drop/outro, bpm fitted to cuts, hard stops on hits), or add `music` sections in absolute seconds yourself. Use extra `sounds` only for hits the components don't cover.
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

At 1600×900, a practical starting point is 56–76 px titles, 26–36 px primary labels, 18–24 px secondary labels and 80 px safe margins. Treat these as defaults, not fixed requirements. Keep units, source labels and diagram legends visible. Test dense text at the actual delivery size. Use explicit `\n` line breaks, or `wrap: true` to wrap at the layer `width`.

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

## Series of clips

For several clips with one look, write the shared parts once in a `series.style.json` next to the projects and reference it from each project with `"style": "series.style.json"`. A style holds `width/height/fps`, `theme` (palette or theme name), the default scene `background`, `assets`, a `typeScale` (named text presets used as `"textStyle": "caption"`) and `components`. A component is either one `layer` (instance fields override it) or a group of `layers` (the instance becomes a group at its `x/y`; child ids are prefixed with the instance id). Use a component with `{"use": "chapterTag", "id": "tag", "x": 120, "y": 80, "with": {"label": "CHAPTER 3"}}`; `{{label}}` placeholders take `with` values (a bare `"{{x}}"` keeps the value's type). Projects override only what differs. See [examples/series](../../examples/series).

- `node scripts/validate.cjs clip.motion.json` checks a project with its style inlined; `--inline out.json` writes the self-contained project (the studio only imports self-contained projects).
- `node scripts/render.cjs --project clip.motion.json --stills` writes `clip.stills.png`: the mid-point and final hold of every scene, labelled. Add `--times 2.5,8` for exact moments.
- `node scripts/render.cjs --batch folder` validates every `*.motion.json`, skips MP4s newer than their project and style, renders the rest in parallel and prints a table of what changed. Changing the style re-renders the whole series.
- `--force` replaces an existing output; without it renders never overwrite. `--format prores4444` (`.mov`) or `webm-alpha` (`.webm`) export transparent overlays (the scene background is left out).

## Validate the deliverable

1. Validate the project. Fix errors; do not silently delete important content just to pass validation.
2. When browser tools are available, inspect the beginning, each reveal, the middle and the final hold. Check clipping, overlapping text, contrast, image proportions, pointer paths and graph connectivity.
3. Seek backwards and revisit a timestamp to check deterministic output. Use a fixed timestamp for stills.
4. Export a short preview or representative frames when asked. Use exact frame rendering and FFmpeg for production MP4/WebM; browser recording is best effort and MP4 support varies. Mixed 3D/video scenes require PNG/video, not editable SVG. State which checks were actually performed.
5. Deliver editable JSON (and the spec when you used the composer), needed original assets/credits and requested render files. Describe any missing assets or renderer limitations. Claim sound only when the project has a `soundtrack`, or a user file was muxed with `--audio`, and check the audio stream exists in the output. Never claim fluid simulation, or claim a full video exists when only frames or a diagram were built.

## Model-independent hand-off

The agent is an instruction package, not an autonomous service or a paid API connection. Give any LLM this file and the references it needs. Chat-only models can use [SYSTEM_PROMPT.txt](SYSTEM_PROMPT.txt) and return JSON. Coding models can use the validator, asset embedder and frame renderer. [PROMPT_RECIPES.md](PROMPT_RECIPES.md) contains starting briefs.
