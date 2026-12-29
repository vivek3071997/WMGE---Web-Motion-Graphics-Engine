# Detail extension guidelines

Extensions are the engine's **extra powers**. Each one builds a single subject (characters, trees, tables, balls, water, fire and so on) with more detail than the core motion graphics engine can reach alone. This document is the standard every future extension follows. The API itself is in [EXTENSIONS.md](EXTENSIONS.md); the first full extension is the [Character Builder Engine](CHARACTER_BUILDER_ENGINE.md).

The three non-negotiable rules:

1. **One subject per extension.** An extension specialises in one kind of thing. It is never a general model builder.
2. **PNG first, approval second, full development third.** Before any clip uses a model from an extension, the model is drawn as a PNG model sheet and the user approves it.
3. **Detail beyond the core.** An extension exists because its subject needs more detail, realism or behaviour than core components and raw layers can give. If the core can already do it, it does not need an extension.

The engine enforces rules 1 and 2 in code; rule 3 is checked in review.

## 1. One subject per extension

### What a subject is

A subject is one kind of object or phenomenon, named by a lowercase noun in `motion-extension.json` (`"subject": "tree"`) and in the extension object.

| Good subjects | Why |
| --- | --- |
| `character`, `tree`, `table`, `ball`, `water`, `fire`, `smoke`, `cloud`, `hair`, `vehicle`, `building`, `flower`, `cloth`, `crowd`, `lightning`, `snow` | one recognisable thing whose detail can be studied, measured and improved |
| `impact-burst` (the example extension) | one specific effect |

| Refused subjects | Why |
| --- | --- |
| `object`, `objects`, `model`, `models`, `element`, `elements`, `asset`, `assets`, `thing`, `things`, `scene`, `stuff`, `misc`, `general`, `generic`, `any`, `all`, `everything`, `kit`, `toolkit`, `tools`, `utility`, `components`, `graphics`, `effects` | catch-alls: the registry rejects them |

Also by rule, not just by name:

- **Components are facets of the one subject.** A character extension may offer `character`, `duel` and `portrait`, all about characters. It may not also offer `tree` or `table`; those are separate extensions. The registry allows at most 12 components per extension.
- **Choose the narrowest subject that is still useful.** "Furniture" is too broad if what you will really perfect is tables; start with `table`, and add `chair` as its own extension when it deserves the same depth.
- **Two extensions may share a subject** (for example a realistic `water` and a cartoon `water`), but each must say in its `description` how its look differs, so agents can choose.
- **Combining subjects is the spec's job.** A forest scene uses the `tree` extension for trees, the `fire` extension for a campfire and core components for everything else. Extensions never depend on each other's code.

### Why one subject

- Depth beats breadth: one subject can reach studio quality only if all the effort goes into it.
- Approval is meaningful: the user judges one model, not a grab bag.
- Budgets are predictable: each subject documents its own layer and asset costs.
- The core stays small, and each extension can be installed, versioned, reviewed and removed on its own.

## 2. The approval gate: PNG first

Every model an extension builds goes through three stages:

```
 1. Model sheet (PNG)          2. User approval                 3. Full development
 extensions.cjs preview   ───▶  user sees the PNG and says   ───▶  compose.cjs --stills / --video,
 the model alone, in each       "approve" or asks for changes      music, scenes and final render
 view the extension defines     extensions.cjs approve
```

### How it works

1. **The model.** Each extension component declares `model`: the params that define how the model looks (body build, species, materials, colours, detail level, text), as opposed to timing and placement (`at`, positions, actions). The engine hashes the extension, its major.minor version, the component and these values into a **model key**.
2. **The sheet.** `node scripts/extensions.cjs preview my.spec.json` compiles the spec, finds every extension model in it, and draws one PNG per model: `my.<id>.model.png`. It shows the model alone on the clip's background, in each view the component's `sheet()` returns (up to 6: for example front, side, back and an action pose for a character; young, full and autumn for a tree; calm and stormy for water). It also writes `my.models.pending.json`.
3. **Approval.** The agent shows the PNGs to the user and asks for approval with options (**Approve** · **Change the model** · **Other**). Only after the user approves does the agent run `node scripts/extensions.cjs approve my.spec.json`, which records the approved model keys in `my.models.json` next to the spec. `approve` refuses any model that was not previewed in its current form.
4. **The gate.** `scripts/compose.cjs` refuses any spec whose extension models are not approved, and prints the three steps. Changing a model param, or upgrading the extension to a new minor or major version, changes the key, so the model needs a fresh PNG and a fresh approval. Placement, timing and action changes do not.
5. **Status.** `node scripts/extensions.cjs approvals my.spec.json` lists each model as approved or needing approval. Deleting an entry from `my.models.json` revokes it.

### What the gate covers

| Path | Gate |
| --- | --- |
| `scripts/compose.cjs` (agents and the CLI: project, `--stills`, `--video`) | enforced |
| The connector (it runs `compose.cjs`) | enforced, and it cannot record approvals, so specs with extension models are refused; render them locally |
| `scripts/extensions.cjs check` (developer self-test of an extension's examples) | not gated: it develops the extension, not a clip |
| Studio AI workspace (the user pastes a spec and sees the result at once) | not gated: the user is looking at the model directly |
| `src/composer.js` in code (tests, scripts that call `compose()`) | not gated; `report.models` lists the models so callers can gate |

### Rules for agents

- Never run `approve` without the user's explicit approval in the conversation. Never edit `*.models.json` by hand.
- Show every model sheet the preview produced, not a selection.
- When the user asks for changes, edit the spec's model params, run `preview` again and ask again.
- One approval per model, not per clip: re-rendering, re-timing or changing music needs no new approval.

## 3. Detail beyond the core: what an extension must add

An extension earns its place by producing detail the core cannot reach. Every extension documents, in its README, how it goes beyond the core in at least three of these areas:

| Area | Examples |
| --- | --- |
| **Form** | curved anatomy, branching structure, bevelled edges, volumetric shapes, turnarounds |
| **Surface** | material shading (wood grain, bark, cloth weave, metal, glass), textures, wear, halftone or painterly finishes |
| **Light** | light-aware shadows, rim light, specular highlights, ambient occlusion, emissive glow |
| **Line** | variable-width ink, line hierarchy, hatching that follows form |
| **Behaviour** | subject-specific motion: gait and acting, sway in wind, flicker and spread, splash and ripple, bounce and squash |
| **Variety** | seeded variation, so ten trees or three fires never look copy-pasted |
| **Identity** | presets or personas that keep a model consistent across clips |

And a **detail ladder** (levels of detail) for its subject:

| LOD | Meaning | Typical use |
| --- | --- | --- |
| `hero` | the full detail the extension exists for | close-ups, the main subject |
| `mid` | readable detail at medium size | full-figure shots, two or three instances |
| `far` | silhouette and colour only | backgrounds, crowds, forests |

Each LOD has a documented layer budget, so specs stay inside the engine's 400 layers per scene.

### Subject sketches for future extensions

These are starting points, not commitments. Each needs its own design document before development.

| Subject | Detail beyond the core | Sheet views | Behaviour |
| --- | --- | --- | --- |
| `character` | see [CBE](CHARACTER_BUILDER_ENGINE.md) | front, 3/4, side, back, an action pose, expressions | acting library, persona timing, secondary motion |
| `tree` | species grammar (L-system branching), bark texture, leaf clusters with light and shade, seasonal palettes | young, full, autumn, winter | wind sway per branch level, falling leaves |
| `table` | joinery, wood grain or stone veining, bevels, contact shadows, perspective-correct top | front, 3/4, top | wobble, items sliding, breaking apart |
| `ball` | sport-specific panels and seams, material (leather, rubber, glass), spin-readable markings | still, spinning, squash on impact | bounce physics with squash and stretch, spin |
| `water` | layered waves, caustics, foam, refraction tint, depth gradient | calm, choppy, stormy, splash | ripples, splashes, flowing streams, droplets |
| `fire` | flame tongues from noise, colour by temperature, embers, smoke, heat glow | candle, campfire, blaze | flicker, spread, ignition, dying embers |

## 4. Required parts of every extension

| Part | Rule |
| --- | --- |
| `motion-extension.json` | `id`, `name`, **`subject`**, `version` (semver), `api: 1`, `main`, `license`, `description` (how it differs from others of the same subject), `example` |
| Extension object | the same `id`, `subject`, `version` and `api` as the manifest; 1–12 components |
| Each component | `doc`, `params` (defaults), **`model`** (the look-defining params), `build`; recommended **`sheet()`** returning 1–6 labelled views |
| Example spec | uses every component; `extensions.cjs check` compiles it |
| README | subject, what it adds beyond the core (§3), LOD budgets, sheet views, licences of vendored code and art |
| `THIRD_PARTY.md` | every vendored library and art source, with licence and version |
| Tests | determinism (the same spec gives byte-identical output), budgets per LOD, model keys stable across runs, golden model sheets where possible |

Scaffold one with:

```sh
node scripts/extensions.cjs new tree-kit --subject tree        # creates ../motion-forge-tree-kit
node scripts/extensions.cjs install ../motion-forge-tree-kit --link
node scripts/extensions.cjs check tree-kit
```

## 5. Engineering rules (from the engine contract)

1. **Data out only.** Extensions output engine layers, embedded images (`ctx.asset`) and sound cues. Compiled projects render without the extension.
2. **Deterministic.** No `Math.random`, `Date`, DOM, network or environment reads inside `build`; use `ctx.rand` or seeded generators.
3. **Offline and licence-clean.** No CDN, tracker, API key or model service. Permissive licences only (MIT, ISC, BSD, Apache-2.0, BSL-1.0; CC0, CC-BY or OFL for art and fonts). Keep upstream licence files.
4. **Heavy work at authoring time.** Large libraries (booleans, curve fitting, rasterising) run in the extension's own Node build. The runtime file the studio loads stays small (target ≤ 150 KB minified).
5. **Original designs only.** No protected characters, costumes, logos, product designs or trademarks, and no presets that imitate them.
6. **Clear errors.** Validate params with messages that name the field and the allowed range, like the core composer.
7. **Budget honesty.** Report layers and assets per model, and fail early with a clear message rather than letting compose hit the 400-layer limit.

## 6. Review checklist (before an extension is listed for use)

- [ ] The subject is one specific kind of thing, and every component serves it.
- [ ] The README shows, with model sheets, at least three areas where it beats the core (§3).
- [ ] `model` lists every param that changes the look, and none that only change timing or placement.
- [ ] `sheet()` views show the model from the angles and states a user needs to judge it.
- [ ] The example compiles; `extensions.cjs check` passes; determinism and budget tests pass.
- [ ] `preview` → `approve` → `compose` works on the example spec, and changing a model param asks for approval again.
- [ ] Licences recorded; no network use; no protected designs.
- [ ] Versioned with semver; breaking param changes bump the major version.
