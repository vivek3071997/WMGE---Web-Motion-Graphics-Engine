# Character Builder Engine (CBE): development plan

Status: CBE 0.1.0 is built (2026-12-29) in [motion-forge-cbe](https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension). It uses extension API v1. Section 0 says what was built and where it differs from the original design below.
Owner: a separate repository ([CBE---Character-Building-Engine-Extension](https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension), cloned as `motion-forge-cbe`), installed into Motion Forge as the extension `cbe`, with `"subject": "character"`.
Follows [EXTENSION_GUIDELINES.md](EXTENSION_GUIDELINES.md): characters only, and every character is approved by the user from a PNG model sheet before full development.

## 0. What was built, and how it differs from this design

CBE 0.1.0 renders characters from a real 3D body instead of assembling them from vector limbs. The rest of this document is the original design. Where the two disagree, this section wins.

| Topic | Original design | Built |
| --- | --- | --- |
| Body and views | Vector limbs, muscle masses and drawn turnarounds (§4.1–4.3) | A MakeHuman-based body posed in headless Blender with the MPFB add-on. One body gives every view and action. |
| Render mode | Vector first, sprite mode in P5, 3D in P6 | Sprite mode only: each action is rendered to transparent WebP frames, placed as `image` layers. Compiled projects need neither CBE nor Blender. |
| Ink, shading, texture | Path booleans, offsets and OKLCH ramps (§4.4–4.6) | Done in the 3D material and an inflated outline mesh: weighted contours, spotted blacks, halftone, gloss. |
| Costume | Layered 2D drawings | Flexible rubber suits: limbs stretch, joints keep volume, and folds appear where the suit is compressed. |
| Capes | Verlet chains (§4.8) | Blender cloth simulation; a seamless looping wave in flight |
| Libraries (§6) | About 15 npm packages | None. Blender and MPFB are separate GPL programs that only character authors install; MPFB's body assets are CC0. |
| Budgets (§5) | 120–180 layers per hero | One layer per different frame, 7–12 per action, at most 96 images per project |
| Approval | Preview in Motion Forge | The same gate, plus a draft step in CBE. The `look` value in a spec ties it to the approved design. |

Components: `cbe.character`, `cbe.duel`, `cbe.portrait`. Actions: idle, guard, run, hover, fly, punch, kick, block, hit, leap, land. Characters: Ace, Juno and Rook. Next: more actions, hand shapes, mouth shapes and body types. The full comparison, including the outside "Character Studio" proposal, is in CBE's `docs/PLAN.md`.

Core changes that would help (none is needed): short transparent videos as assets, skipping hidden image layers when drawing a frame, and mirrored image layers.

## 1. Why CBE exists

Motion Forge builds characters from a handful of rigid shapes. That is enough for icons and simple mascots, but a comic action film exposed the limits (see the gap list made for that clip):

- **Boxy bodies.** Every limb is a symmetric trapezoid and every joint shows a seam, so silhouettes have no muscle curves.
- **Flat rendering.** One shadow strip per limb, uniform 7 px outlines, straight hatching that ignores form, and no solid-black shadow areas.
- **No acting.** One hand shape, one face, no turnarounds, no secondary motion on capes and hair, and the same body for hero and villain.
- **No identity.** Nothing records who a character is (build, posture, temperament, costume), so every new clip redraws characters from scratch.

These problems take thousands of lines of geometry, shading and rig code to solve. Putting that code in the core would make the engine heavier for every user, including the many who never animate characters. CBE therefore ships as an **extension**: users install it only if they need characters, it is versioned and tested on its own schedule, and it can use larger libraries than the core is allowed to.

### Goals

1. **Studio-quality 2D characters** from a short, data-only description: curved anatomy, tapered ink, per-muscle shading, textures and a distinct persona.
2. **Reusable characters.** Define a character once (a *character pack*) and use it in any clip, any pose and any format.
3. **Acting, not posing.** An action library (run, leap, punch, kick, block, land, fly, idle, react) with anticipation, overshoot, secondary motion and expression changes, all driven by simple timed cues in a spec.
4. **Stay inside the engine contract.** Everything CBE produces compiles to ordinary version-1 layers, so projects render, validate and export without CBE installed.
5. **Deterministic, offline and licence-clean.** The same spec gives the same frames. CBE makes no network calls, needs no API keys or model services, and uses only permissively licensed dependencies.

### Non-goals

- Photorealistic humans. The target is high-end illustrated animation (comic, cartoon, graphic-novel, anime-adjacent). Photographic realism needs footage or 3D rendering, and Motion Forge already accepts video layers for that.
- Recreating existing characters. CBE must make it easy to build *original* characters; packs that copy protected characters, costumes or logos are out of scope, and CBE ships no such presets.
- Machine-learning generation inside the engine. Artists or agents author packs; CBE compiles them.

## 2. How it fits into Motion Forge

```
 motion-forge-cbe (separate repo)                          WMGE (this repo)
 ┌───────────────────────────────────┐                      ┌───────────────────────────────────────┐
 │ authoring CLI (Node, heavy libs)   │  build              │ scripts/extensions.cjs install/link   │
 │  character source → character pack ├──────────┐         │ extensions/cbe/ (copy or dev link)     │
 │ runtime (one UMD file, small libs) │  dist/   │ install │                                       │
 │  pack + spec params → layers       ├──────────┴────────▶ │ src/extensions.js registry             │
 └───────────────────────────────────┘                      │ src/composer.js: "cbe.character" ...  │
                                                             │  → plain layers, assets, sound cues    │
                                                             │ studio, render.cjs, validators (core)  │
                                                             └───────────────────────────────────────┘
```

- **Install.** `node scripts/extensions.cjs install ../motion-forge-cbe/dist --link` while developing; `install <folder>` for a release. The studio loads it through `extensions/registry.js`; the CLIs load it through `scripts/extensions.cjs`.
- **Use.** A spec declares `"extensions": ["cbe@^1"]` and uses components such as `{"use": "cbe.character", ...}`. The spec names characters and actions; it never contains code, paths or URLs.
- **Output.** At compile time CBE adds groups, paths, images and keyframe tracks with the composer's `ctx` API, plus sound cues for hits and footsteps. The compiled `*.motion.json` has no dependency on CBE.
- **Two halves, two budgets.**
  - The **authoring toolchain** runs in Node when a pack is built. It may use large libraries (path booleans, curve fitting, SVG optimisation, rasterisation) because users never load it in the browser.
  - The **runtime** is the one script the studio loads. It only poses and animates prepared geometry, so it stays small (target ≤ 150 KB minified including its vendored libraries).

The extension contract (manifest, `register`, `ctx`, determinism and safety rules) is specified in [EXTENSIONS.md](EXTENSIONS.md).

## 3. Data model

All CBE inputs are JSON data, validated by CBE with clear errors (the same style as the composer).

### 3.1 Character pack (built once, shipped inside the extension or a user pack folder)

```jsonc
{
  "cbe": 1,
  "id": "ace",                               // referenced from specs as "character": "ace"
  "name": "Ace",
  "persona": { ... },                         // §3.2
  "skeleton": { "bones": [ ... ] },          // §4.1
  "body": { "regions": [ ... ] },            // §4.2 width profiles and muscle masses per region
  "drawings": { "hand.R": ["fist", "open", "point", "grip"], "face": ["neutral", "grit", "shout", "smirk"], "torso": ["front", "threeQuarter", "side", "back"] },
  "costume": { "layers": [ ... ], "cape": { "segments": 8, "length": 1.1, "stiffness": 0.35 } },
  "style": { "ink": { ... }, "shading": { ... }, "texture": { ... } },   // §4.4–4.6
  "palette": { "skin": "#e8b48a", "suit": "#f4c430", "trim": "#1f4fbf", "cape": "#c81d25", "ink": "#151515" },
  "lod": { "hero": { ... }, "mid": { ... }, "far": { ... } },             // §5.2
  "licence": { "author": "…", "licence": "CC-BY-4.0", "originality": "original design" }
}
```

A pack is produced by the authoring CLI from a **character source** (the human-editable form: proportions, curve control points, drawing variants, persona). The pack adds precomputed, optimised geometry, so the runtime never runs expensive boolean or curve-fitting work in the browser.

### 3.2 Persona

The persona turns "who the character is" into numbers that drive proportions, posture and acting.

| Field | Example | Drives |
| --- | --- | --- |
| `archetype` | `hero`, `brute`, `trickster`, `sage`, `kid` | default proportions and action set |
| `build` | `{ "heads": 8, "shoulders": 3.0, "waist": 1.4, "mass": 0.7 }` | heroic 8-head canon vs a hulking brute (shoulders 3.6, small head, `mass` 1.0) |
| `posture` | `{ "spine": -4, "chin": 6, "stance": 1.2 }` | idle pose, hunch, chin height, stance width |
| `temperament` | `{ "energy": 0.8, "weight": 0.4, "control": 0.9 }` | timing: anticipation length, overshoot, settle, how much secondary motion |
| `expressions` | `["grit", "shout", "smirk"]` | which face drawings an action may pick |
| `signature` | `{ "idle": "boxer-bounce", "landing": "three-point" }` | default variants of library actions |
| `voice` | `{ "hit": "punch", "step": "tick" }` | which built-in sound cues fire on contact and footsteps |

The same action ("punch at 1.2 s") therefore looks different on a quick, controlled hero and a heavy, sloppy brute without the spec author describing either.

### 3.3 Spec components (what agents and users write)

```jsonc
{ "use": "cbe.character", "id": "hero", "character": "ace", "at": [520, 760], "scale": 1, "facing": "right", "lod": "hero",
  "actions": [
    { "at": 0.0, "do": "run", "to": [900, 760] },
    { "at": 0.9, "do": "leap", "to": [1400, 610], "height": 260 },
    { "at": 1.6, "do": "land", "variant": "three-point" },
    { "at": 2.2, "do": "punch", "target": "villain", "face": "shout" }
  ] }

{ "use": "cbe.duel", "a": "ace", "b": "rook", "beats": ["jab", "block", "roundhouse", "knockback"], "at": 0.3, "tempo": 0.45 }
{ "use": "cbe.portrait", "character": "ace", "mood": "grit", "framing": "bust" }   // close-ups for comic panels
```

Rules that keep specs data-only: characters are names of installed packs, actions are names from the action library, `target` is another component id, and every number has a validated range.

### 3.4 Model params and the model sheet

- `model` for `cbe.character` and `cbe.portrait`: `character`, `persona`, `palette`, `costume`, `style`, `lod` and `render`. `actions`, `at`, `to`, `facing` and timing are not model params, so re-blocking a fight needs no new approval.
- `sheet()` returns the classic character model sheet: **front, three-quarter, side and back** turnaround in the neutral pose, plus **one action pose** and **an expression strip** (neutral, grit, shout) where the layer budget allows. `cbe.duel` shows both fighters side by side in their guard poses.
- Workflow: write the spec, run `extensions.cjs preview`, show the sheets, change the pack or persona until the user approves, run `approve`, then build the clip, stills and video as usual.

## 4. Rendering a high-detail character

### 4.1 Skeleton and posing

- A 2D skeleton of about 18 bones (pelvis, spine ×2, neck, head, and shoulder/upper/lower/hand, hip/thigh/shin/foot on each side) plus optional bones for cape, hair and tail.
- Two-bone limbs are solved analytically (law of cosines) for exact foot and fist placement; longer chains (spine, tail, cape) use FABRIK. Both are a few dozen lines; no library needed.
- Poses are stored as joint angles and blended with eased interpolation. Actions are pose sequences with timing derived from the persona (§3.2).
- The engine cannot animate a path's `d`, so posing is expressed as **group transforms per bone** (rotation, position and scale tracks), keyed at the frame rate only where motion needs it. A bone group contains that bone's drawings.

### 4.2 Bodies with real curves (fixes "boxy")

1. **Asymmetric width profiles.** Each limb has separate front and back width curves along its length: biceps bulge at the front, triceps at the back, calf at the back, a straight shin at the front. Curves are Catmull-Rom splines through 5–8 control widths, converted to cubic Béziers.
2. **Overlapping muscle masses.** The torso is built from masses (ribcage, pectorals, obliques, abdomen, pelvis, trapezius) and unioned into one silhouette with a boolean library, so the outline flows instead of showing a seam between parts.
3. **Joint caps.** Every joint gets a round mass shared by both bones, drawn under the limb above it, so bending never opens a gap.
4. **Replacement silhouettes at extreme angles.** When a joint bends past a threshold, CBE swaps to a prepared silhouette for that region (for example a flexed arm) instead of stretching the straight one.
5. **Proportion canons** from `build`: heroic 8 heads, shoulders ≈ 3 heads, waist ≈ 1.5; brutes, kids and lean characters get their own canons.

### 4.3 Drawings: hands, faces and turnarounds

Shapes that change topology are not animated; they are swapped, as in traditional 2D animation. Each variant is its own path set or image, shown with an `opacity` step track.

- **Hands:** fist, open, point, grip, claw, relaxed. Fists have knuckles and a thumb.
- **Faces:** neutral, grit, shout, smirk, hurt, focused; separate brow, eye and mouth parts so expressions combine.
- **Turnarounds:** torso and head in front, three-quarter, side and back views, selected by facing and action.

### 4.4 Ink

- **Variable-width outlines.** Each silhouette edge becomes a filled stroke polygon whose width follows rules: thick on the shadow side and at the bottom of forms, thin toward the light, tapered at line ends. A stroke-to-outline library generates these polygons.
- **Line hierarchy.** Outer silhouette heaviest, costume edges medium, anatomy and fold lines thinnest. Interior lines are tapered slivers, never uniform strokes.
- **Spotted blacks.** Large solid-black shadow shapes under the jaw, under the arms, between the legs and inside capes. This gives the strongest comic look per layer.

### 4.5 Shading and form

- Light direction comes from the scene (or the persona default). For each region CBE offsets the silhouette toward the light to get the core shadow, then clips it to the region with a boolean intersection. The result is a shadow shape that follows every muscle.
- Two or three cel tones per material, generated as perceptual (OKLCH) ramps from the base colour so shadows keep their hue instead of going grey.
- Rim light and specular shapes for glossy materials (boots, gloves, helmets).
- **Contour hatching.** Hatch lines follow the form (parallel to the width profile curves), denser near the terminator and cross-hatched in the core shadow.

### 4.6 Texture

- Seeded noise (simplex) drives stipple, ink wobble, paper grain and dry-brush breaks, so texture is detailed but deterministic.
- Halftone dots inside shadow areas, and slight colour offset from the ink layer (print misregistration), for the vintage-print look.
- Fabric details: seams, stitching, folds at the elbow, knee and waist that change with the bend angle (swapped drawings).
- Optional sketch style (rough, hand-drawn lines) for storyboard or pencil looks.

### 4.7 Two render modes

| Mode | How it works | Best for | Limits |
| --- | --- | --- | --- |
| **vector** (default) | Pack geometry → engine `path` layers inside bone groups. | Scales to any resolution and format, small files, all colours editable as palette tokens. | Bound by the 400-layer budget and 30 000-character paths; no gradients or blur in the format. |
| **sprite** (ultra) | The authoring CLI renders each drawing as full SVG (gradients, masks, filters, patterns) or painted art and rasterises it to PNG/WebP. The runtime places them as `image` layers inside bone groups (a cut-out puppet). | The highest detail: painted texture, soft gradients, glows, airbrush, artist-supplied artwork. | Resolution-bound (rasterise at the largest output size), larger projects (engine limits: 100 assets, 14 M characters each, 160 M combined). |

Both modes share the skeleton, actions and persona, so a spec can switch with `"render": "sprite"`. Sprite mode uses the composer's `ctx.asset(id, {src, name, credit, source})`, which embeds an image once per project.

### 4.8 Secondary motion

- Capes, hair, scarves and belts are point chains simulated with a small Verlet integrator (stiffness, damping, gravity, wind from the scene) at a fixed step, then baked to keyframes. A fixed step and seed keep it deterministic.
- Overlap and follow-through on limbs come from the action timing (§3.2), not physics.
- Motion smears: on fast swings, a stretched smear drawing or 2–3 fading ghost copies appear for one or two frames.

## 5. Budgets and performance

### 5.1 Hard engine limits CBE must respect

| Limit | Value | CBE strategy |
| --- | --- | --- |
| Layers per scene | 400 | LOD presets, merging regions that share a bone and colour, a budget report and a clear error before compose fails |
| Path `d` length | 30 000 characters | curve fitting and simplification, relative commands, rounding to 0.1 px, automatic chunking |
| Tracks per layer / keys per track | 20 / 100 | key reduction (remove keys whose interpolation error is below 0.3 px or 0.2°) |
| Group depth | 8 | a flattened bone hierarchy: pelvis → spine → chest → limb chain, with hands and feet as siblings |
| `d` is not animatable | – | bone transforms plus drawing swaps |
| Assets | 100 per project | shared atlases: drawings packed per character in sprite mode |

### 5.2 Levels of detail

| LOD | Use | Approximate layers per character |
| --- | --- | --- |
| `hero` | close-ups, one or two characters in frame | 120–180 |
| `mid` | full figure, two or three characters | 50–80 |
| `far` | crowds, background action | 10–20 |

The runtime reports layers used per character, and `node scripts/extensions.cjs check cbe` fails if any example exceeds its budget.

## 6. Open-source libraries

The table lists libraries that remove the most code or add the most quality. Licences were checked on the npm registry on 2026-12-29; check again before vendoring, keep each upstream `LICENSE` file, and record the source and version in `THIRD_PARTY.md`. Nothing is loaded from a CDN.

Where each library runs: **A** = authoring toolchain (Node only, size does not matter), **R** = runtime (loaded in the studio, so size matters).

### 6.1 Geometry, curves and ink

| Library | Licence | Version | Where | What it replaces or adds |
| --- | --- | --- | --- | --- |
| [perfect-freehand](https://github.com/steveruizok/perfect-freehand) | MIT | 1.2.3 | A, R | Pressure-style tapered strokes from a point list: the variable-width ink outlines and tapered interior lines (§4.4). Tiny. |
| [bezier-js](https://github.com/Pomax/bezierjs) | MIT | 6.1.4 | A | Offset curves, arc length, normals, curve splitting and intersection: width-profile limbs, contour hatching along form, the light offset for shadows. |
| [d3-shape](https://github.com/d3/d3-shape) | ISC | 3.2.1 | A, R | Catmull-Rom and basis curve generators that turn control widths into smooth paths (§4.2). Import only the curve modules. |
| [paper.js](https://github.com/paperjs/paper.js) | MIT | 0.17.1 | A | Robust boolean union, intersection and subtraction, plus path smoothing and simplification: muscle masses into one silhouette, shadow clipping (§4.2, §4.5). Large, so authoring only. |
| [polybooljs](https://github.com/velipso/polybooljs) | MIT | 1.2.2 | R (optional) | A light polygon boolean library for the runtime if a pose needs a live union (for example a cape over a shoulder). |
| [clipper2-js](https://github.com/Countertype/clipper2-js) | BSL-1.0 | 1.2.4 | A | Fast polygon offsetting and booleans: ink-weight offsets and halftone masks. An alternative to paper.js for polygon work. |
| [simplify-js](https://github.com/mourner/simplify-js) | BSD-2-Clause | 1.2.4 | A, R | Point reduction before curve fitting, which shrinks paths under the 30 000-character limit. |
| [fit-curve](https://github.com/soswow/fit-curve) | MIT | 0.2.0 | A | Fits Bézier curves to point runs (Schneider's algorithm): smooth, compact outlines from sampled geometry. |
| [svgpath](https://github.com/fontello/svgpath) | MIT | 2.8.0 | A, R | Transforms, rounds, makes relative and abs-normalises `d` strings: mirrored drawings and compact paths. |
| [svgo](https://github.com/svg/svgo) | MIT | 4.1.0 | A | Optimises artist-supplied SVG parts before they become pack geometry. |

### 6.2 Colour, noise and texture

| Library | Licence | Version | Where | Use |
| --- | --- | --- | --- | --- |
| [culori](https://github.com/Evercoder/culori) | MIT | 4.0.2 | A, R | OKLCH colour ramps for cel tones, rim light and shadow colour that keeps its hue; palette-token aware. Tree-shakeable. |
| [simplex-noise](https://github.com/jwagner/simplex-noise.js) | MIT | 4.0.3 | A, R | Seeded 2D/3D noise for stipple, ink wobble, paper grain, dry-brush breaks and idle breathing. |
| [roughjs](https://github.com/rough-stuff/rough) | MIT | 4.6.6 | A | Optional hand-drawn and pencil styles (`style.ink.mode: "sketch"`). |

### 6.3 Raster (sprite mode) and lettering

| Library | Licence | Version | Where | Use |
| --- | --- | --- | --- | --- |
| Playwright + local Chrome | Apache-2.0 | already a dev dependency here | A | Rasterises full-feature SVG drawings (gradients, filters, masks, patterns) to PNG/WebP; the same pipeline `render.cjs` uses. |
| [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) | MIT | 1.2.1 | A (optional) | A Skia canvas in Node for painterly texture passes (brush stamps, blend modes) without a browser. |
| [opentype.js](https://github.com/opentypejs/opentype.js) | MIT | 2.0.2 | A | Converts an OFL-licensed comic display font (supplied locally) into path outlines, so titles and sound-effect lettering can use real comic fonts despite the engine's three font families. |

### 6.4 Interop and future 3D

| Library | Licence | Version | Use |
| --- | --- | --- | --- |
| [dragonbones-runtime](https://github.com/DragonBones/DragonBonesJS) | MIT | 5.6.200 | Reference for importing DragonBones JSON rigs (bones, slots, display swaps) made by artists. CBE would write its own small importer into pack format rather than embed the runtime. |
| [@rive-app/canvas](https://github.com/rive-app/rive-wasm) | MIT (runtime) | 2.61.0 | Not used: the runtime draws to canvas at play time, which the engine cannot record deterministically as layers. Listed so nobody adds it by mistake. |
| [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) | MIT | 3.7.0 | Phase 6 research: toon-shaded 3D characters (VRM avatars, MeshToonMaterial and outline pass) through the existing three.js renderer. This needs a core `scene3d` change, so it is a separate proposal. |

### 6.5 Testing and tooling (CBE repo only)

| Library | Licence | Version | Use |
| --- | --- | --- | --- |
| [pixelmatch](https://github.com/mapbox/pixelmatch) | ISC | 8.0.0 | Golden-image tests of rendered stills, so geometry changes are visible in review. |
| [esbuild](https://github.com/evanw/esbuild) | MIT | – | Bundles the runtime and its vendored libraries into the one UMD file installed in WMGE. The *engine* stays bundler-free; only the extension's own build uses one, and the built file is what users install. |

### 6.6 Deliberately not used

- **Spine runtimes** (Esoteric Software licence): need a paid Spine licence for each user. Use DragonBones-format import instead.
- **MakeHuman code** (AGPL) inside the engine or extension: incompatible with MIT distribution. Its CC0 body assets are used through MPFB, which authors install separately (section 0).
- **Mixamo** and other hosted services: not open source, and need accounts or the network.
- Any model service, CDN font or tracker, matching the engine's rules.

### 6.7 Estimated effect on code size

| Area | Hand-written estimate | With libraries |
| --- | --- | --- |
| Booleans, offsets, curve fitting, path cleanup | 3 000–4 000 lines | about 300 lines of glue (paper.js, clipper2-js, fit-curve, simplify-js, svgpath) |
| Tapered ink strokes | 600 lines | about 60 lines (perfect-freehand) |
| Colour ramps and noise | 500 lines | about 50 lines (culori, simplex-noise) |
| Rasterising full SVG | not feasible without a browser | reuse of the existing Playwright pipeline |

## 7. Repository layout (motion-forge-cbe)

```
motion-forge-cbe/
  motion-extension.json        id "cbe", api 1, main "dist/cbe.js", example "examples/duel.spec.json"
  src/runtime/                 registry entry, components (character, duel, portrait), posing, IK, actions, LOD, budget
  src/authoring/               pack builder: profiles, booleans, ink, shading, texture, raster, optimisation
  src/schema/                  JSON Schemas for character source, pack and component params
  packs/                       original example packs (hero "ace", brute "rook", kid "pip"), CC-BY-4.0 or CC0
  actions/                     action library: run, leap, land, punch, kick, block, fly, idle, react, knockback
  examples/                    specs that exercise every component, used by `extensions.cjs check`
  tests/                       unit, golden-still, budget, determinism and licence tests
  dist/cbe.js                  built UMD runtime + packs (the file installed into WMGE)
  THIRD_PARTY.md, LICENSE, CHANGELOG.md
```

Development loop:

```sh
cd motion-forge-cbe && npm run build -- --watch           # rebuild dist/cbe.js on change
cd ../WMGE---Web-Motion-Graphics-Engine
node scripts/extensions.cjs install ../motion-forge-cbe --link
node scripts/extensions.cjs check cbe                      # loads it and compiles its examples
node scripts/compose.cjs ../motion-forge-cbe/examples/duel.spec.json --stills
```

## 8. Phased plan and acceptance criteria

| Phase | Scope | Done when |
| --- | --- | --- |
| **P0: Extension API** (this repo, done) | Registry, namespaced components, spec `extensions`, `ctx.asset`, CLI install/link/check/new, studio loader, single-subject rule, PNG model sheets and approval gate, agent docs, tests | `npm test` and `npm run test:extensions` pass; the example extension installs, compiles, previews, needs approval and renders |
| **P1: Rig and curved bodies** | Skeleton, IK, width profiles, unioned torso, joint caps, tapered silhouette ink, vector mode, `cbe.character` with idle, run and punch, turnaround model sheet | Side-by-side stills against the current comic clip: no visible joint seams; silhouettes show muscle curves; a hero LOD uses ≤ 180 layers |
| **P2: Shading, texture, persona** | Light-aware per-muscle shadows, OKLCH ramps, contour hatching, spotted blacks, halftone, noise texture, persona-driven timing | The same action reads differently on `ace` (hero) and `rook` (brute); reviewers rate stills against the reference gap list (§9) |
| **P3: Drawings and acting** | Hands, faces, turnarounds, smears, the full action library, `cbe.duel`, `cbe.portrait`, sound cues on contact | A 10-second fight from a ≤ 1 KB spec, with no layer-budget errors in 16:9 or 9:16 |
| **P4: Secondary motion** | Verlet capes, hair and scarves baked to keys; follow-through | Cape motion is deterministic (byte-identical projects across runs) |
| **P5: Sprite mode and imports** | Full-SVG rasterisation, painted texture passes, atlases, SVG-part and DragonBones imports | An artist-supplied original character animates as a cut-out puppet within asset limits |
| **P6: 3D toon research** | Prototype through three-vrm, behind a separate core proposal | A written decision on whether to propose a core `scene3d` extension |

## 9. Quality bar: the gap list as tests

Each item from the reference gap list (anatomy, heads, hands and feet, costume, line work, colour and print, poses, staging) becomes either an automated check or a review checklist item:

- **Automated:**
  - no two adjacent region outlines leave a gap wider than 0.5 px in any library pose;
  - outline width varies by at least 3:1 between thick and thin sides;
  - every library action passes the budget at each LOD;
  - golden stills match within the pixelmatch tolerance.
- **Review checklist:** silhouette readable in solid black, distinct hero/villain shapes, expressions readable at mid LOD, cape and hair overlap visible, no protected characters, costumes or logos.

## 10. Testing and release

- **Determinism:** compiling the same spec twice gives byte-identical JSON. The runtime uses only the composer's seeded `ctx.rand` or its own seeded generators; no `Math.random`, `Date` or environment reads.
- **Contract tests in WMGE:** `tests/extensions.test.cjs` covers the API; CBE adds its examples to `extensions.cjs check`.
- **Licence check:** CI fails if a dependency's licence is not in the allowlist (MIT, ISC, BSD-2/3, Apache-2.0, BSL-1.0, CC0, CC-BY-4.0, OFL-1.1 for fonts).
- **Versioning:** semver; CBE declares `api: 1`. A breaking change to pack or component formats bumps CBE's major version, and specs pin with `"extensions": ["cbe@^1"]`.

## 11. Core engine proposals (optional, separate changes)

These would raise the ceiling for CBE but change the scene format, so each needs validation, schema, documentation and tests in this repo first (AGENTS.md):

1. **Path morph track:** keyframe `d` between paths with matching commands (smooth muscle flexing, mouth shapes).
2. **Clip groups:** a group that clips its children to a path (shadows and textures without boolean work).
3. **Pattern and gradient fills:** halftone and soft shading in vector mode with far fewer layers.
4. **A higher layer budget**, or per-group rasterisation caching, for scenes with several hero-LOD characters.

## 12. Risks

| Risk | Mitigation |
| --- | --- |
| Layer budget limits detail | LOD, region merging, sprite mode, and core proposals 2–4 |
| Large libraries slow the studio | Heavy work stays in authoring; runtime budget ≤ 150 KB; CI size check |
| Extension code is executable | Installed deliberately by the user, never named by URL; the studio loader only loads local `extensions/<id>/` files listed by the CLI; specs only name extensions |
| Copyright drift in packs | Original-design field in every pack, review checklist, no presets resembling existing characters |
| API churn | Extension API is versioned (`api: 1`); the engine rejects mismatches with a clear message |
