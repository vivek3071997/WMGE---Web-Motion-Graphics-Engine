# Motion Forge extensions (extension API v1)

Extensions add composer components without growing the core engine. An extension is installed on purpose by the user. At compile time its components expand into ordinary engine layers, assets and sound cues, so the compiled project validates, renders and exports **without** the extension.

Example: [examples/extensions/comic-burst](../../examples/extensions/comic-burst) (also the template for `extensions.cjs new`). The first large extension is the [Character Builder Engine](https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension); see [how it plugs in](CHARACTER_BUILDER_ENGINE.md).

**Read [EXTENSION_GUIDELINES.md](EXTENSION_GUIDELINES.md) first.** Every extension builds **one subject** (characters, trees, water, fire…) in more detail than the core can, and every model it builds is **shown to the user as a PNG model sheet and approved before full development**. The engine enforces both.

## Using extensions

```sh
node scripts/extensions.cjs list                                  # what is installed
node scripts/extensions.cjs install path/to/extension             # copy a release into extensions/<id>
node scripts/extensions.cjs install ../my-extension --link        # develop in place (junction/symlink)
node scripts/extensions.cjs check [id]                            # load and compile each extension's example spec
node scripts/extensions.cjs uninstall <id>                        # removes the copy, or only the link
node scripts/extensions.cjs new <id> --subject <noun> [--out dir]  # scaffold a single-subject extension (default ../motion-forge-<id>)

node scripts/extensions.cjs preview my.spec.json                  # PNG model sheet per extension model: my.<id>.model.png
node scripts/extensions.cjs approve my.spec.json                  # only after the user approves the PNGs: writes my.models.json
node scripts/extensions.cjs approvals my.spec.json                # which models are approved
```

`compose.cjs` refuses a spec whose extension models are not approved, and prints these steps. Changing a model's look-defining params, or a new minor/major version of the extension, needs a new preview and approval; timing and placement changes do not.

In a spec, declare what you need and use components by their full name:

```json
{ "spec": 1, "format": "16:9", "extensions": ["comic-burst@^1"],
  "scenes": [{ "id": "pow", "duration": 2.5, "components": [{ "use": "comic-burst.burst", "text": "WOW!" }] }] }
```

- `extensions` entries are `"id"`, `"id@^1"`, `"id@~1.2"`, `"id@>=1.2.0"` or an exact version.
- A missing or too-old extension fails with an install hint.
- `compose.cjs`, `music.cjs` and the connector load installed extensions automatically. `compose.cjs --reference` prints their components; `COMPOSER.md` documents only the core.
- The studio loads them when `index.html` opens (offline, including `file://`), shows a toast listing them, and accepts specs that use them in the AI workspace.

## Writing an extension

An extension folder contains:

```
motion-extension.json   {"id", "name", "subject", "version", "api": 1, "main", "license", "description"?, "example"?}
index.js                one UMD script (the "main" file)
example.spec.json       optional, compiled by `extensions.cjs check`
```

`main` is a UMD script. In the browser it calls `MotionForgeExtensions.register(ext)`; in Node it exports `ext`:

```js
(function (root, factory) {
  const ext = factory();
  if (typeof module === "object" && module.exports) module.exports = ext;
  else if (root.MotionForgeExtensions) root.MotionForgeExtensions.register(ext);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return {
    id: "my-trees", name: "Trees", subject: "tree", version: "0.1.0", api: 1, license: "MIT",
    guide: "One or two lines telling agents when to use these components.",
    components: {
      tree: {
        doc: "What it draws and when it fires sounds (shown to agents).",
        params: { id: "tree", at: 0.2, species: "oak", leaf: "#3f8f3a", season: "summer", lod: "hero", x: 960 },  // defaults; unknown keys are rejected
        required: [],                                          // optional: params that must be given
        model: ["species", "leaf", "season", "lod"],           // required: the params that define the look (hashed for approval)
        sheet: (p) => [{ label: "summer" }, { label: "autumn", params: { season: "autumn" } }],  // 1–6 views in the PNG model sheet
        build(ctx, p, children, parent, box) { /* add layers with ctx.add(...) */ },
      },
    },
  };
});
```

The registry checks the id, the subject (one lowercase noun; catch-alls such as `objects` or `misc` are refused), the semver version, the API version, at most 12 components, that every component has `doc`, `params`, `model` and `build`, and that names do not collide. Components are addressed as `<id>.<name>`.

A `sheet(p)` view is `{label, params?, time?, duration?}`: the component is compiled alone in a scene of `duration` seconds (default 2) with `params` merged over the model, and drawn at `time` (default 90% of the duration). Without `sheet`, the model sheet has one view. `compose()` lists the extension models it built in `report.models` (`use`, `id`, `subject`, `params`, `key`, `scenes`).

### The build context (`ctx`)

| Member | Purpose |
| --- | --- |
| `ctx.add(layer)` | Add an engine layer (version-1 scene format). Ids must be unique in the scene. |
| `ctx.back(layer)` / `ctx.overlay(layer)` | Add behind the camera group / above everything. |
| `ctx.trk(prop, [[t, v, ease?], ...])` | Build a keyframe track. |
| `ctx.sampled(prop, fn, t0?, t1?, maxKeys?)` | Bake a function of time into up to `maxKeys` keys (default 100) for physics, noise or procedural motion. |
| `ctx.cue(t, sound, extra?)` / `ctx.duck(t, depth, length)` | Sound cues from the built-in soundtrack library, and music ducking. |
| `ctx.asset(id, {src, name?, credit?, source?})` | Embed a PNG/JPEG/WebP data-URI image once per project and return its id for `image` layers. |
| `ctx.rand(key)` | A seeded random generator (deterministic per spec seed, scene and key). |
| `ctx.anchors`, `ctx.toStage(t, x, y)`, `ctx.cam(t)` | Positions published by other components; design → stage coordinates at time `t`; the camera state (pan, zoom, shake) at time `t`. |
| `ctx.g` | `W`, `H` (stage), `DW`, `DH` (design size), `fps`, `seed`, `palette`, `autoSound`. |
| `ctx.dur`, `ctx.scene` | Scene duration and the scene spec. |

`p` holds the parameters, already merged with defaults and with `$tokens` resolved to palette colours. `parent` is the group id to attach to (the camera, or a parent component's group).

`require("./src/composer.js").helpers` offers `mix`, `rng`, `lerp`, `clamp`, `EASE`, `r2`, `r4`, `applyPalette` and `layoutTitle`. Extensions may also bundle their own.

### Rules

1. **Deterministic.** The same spec must give the same project. Use `ctx.rand` or your own seeded generators; never use `Math.random`, `Date`, the DOM, the network or environment variables inside `build`.
2. **Data out only.** Produce engine layers, assets and cues. Never put scripts, HTML or URLs into layers, and never fetch anything.
3. **Respect engine limits.** 400 layers per scene, 30 000-character paths, 2–100 keys per track, 20 tracks per layer, group depth 8, 100 assets per project. Report your own budget errors early and clearly.
4. **Licences.** Ship a `license`, keep upstream licence files for vendored libraries, and never load code from a CDN. The engine stays bundler-free, but an extension may use a bundler in its own repository as long as the installed `main` is a single pre-built file.
5. **Original content.** Extensions that draw characters, logos or artwork must not reproduce protected characters, costumes or trademarks.

## How it works

| Part | File |
| --- | --- |
| Registry (Node and browser, no DOM) | [src/extensions.js](../../src/extensions.js) |
| Composer integration (`<id>.<name>` lookup, `spec.extensions`, `ctx.asset`, guide) | [src/composer/compile.js](../../src/composer/compile.js), [context.js](../../src/composer/context.js), [guide.js](../../src/composer/guide.js) |
| CLI and Node loader | [scripts/extensions.cjs](../../scripts/extensions.cjs) |
| Studio loader (reads the generated `extensions/installed.js`, loads only local `extensions/<id>/…` scripts) | [extensions/registry.js](../../extensions/registry.js) |
| Local server support for linked extensions | [scripts/serve.cjs](../../scripts/serve.cjs) |
| Tests | [tests/unit/extensions.test.cjs](../../tests/unit/extensions.test.cjs), [tests/browser/extensions.cjs](../../tests/browser/extensions.cjs) (`npm run test:extensions`) |

Security model: extensions are code, so only the user installs them, through the CLI. Projects and specs can only *name* an extension; they can never supply its code, a path or a URL. The studio loader refuses any script outside `extensions/<id>/`, and installed extensions stay out of git (`extensions/.gitignore`).
