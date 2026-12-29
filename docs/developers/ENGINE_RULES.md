# Engine development rules

Read this before changing `src/`, `scripts/`, the studio, the scene format or the docs. [ARCHITECTURE.md](ARCHITECTURE.md) explains how the parts fit together and lists which files to edit for each kind of change.

## Engine and scene format

- Keep `src/engine.js` and `src/engine/` deterministic and independent of the browser DOM.
- Scene files are data. Never execute JavaScript, HTML, remote fetches or arbitrary expressions from a project.
- Change validation, JSON Schema, documentation and tests together.
- Keep version 1 projects working, or add an explicit migration.

## Code structure

- One job per file, at most 500 lines in `src/` (generated files excepted). `tests/unit/structure.test.cjs` checks this, and that `index.html` loads every file after the parts it needs.
- `src/<module>.js` is the public API; its parts live in `src/<module>/`. Scripts, tests and extensions use the public file, never a part.
- `scripts/` holds the everyday commands. Generators go in `scripts/build/`, shared code in `scripts/lib/`. List every new script in [scripts/README.md](../../scripts/README.md) and every new page in [docs/README.md](../README.md).
- Keep the paths `scripts/compose.cjs`, `scripts/extensions.cjs`, `src/composer.js` and `src/extensions.js`: extensions in other repositories rely on them.
- Parts are plain scripts, not ES modules, because browsers block ES modules on pages opened from disk.
- Copy an existing part to start a new one, and add it to `index.html`. Parts must not depend on each other in a circle.

## Studio

- It must work offline by opening `index.html`. No CDN fonts, trackers, API keys, model services or required bundler.
- Studio files in `src/studio/` share `window.MotionStudio`. Values that change live in its `state`.
- UI colours come from the Material tokens (`--md-*`, including the `--md-pink`/`--md-cyan`/… spectrum and `--md-gradient*`) in the `:root` block of `src/styles/base.css`. Never hard-code hex colours in UI rules.
- Preserve Material icon licensing and provenance.

## 3D and video

- Advanced scenes use the separate `src/three-renderer.js` and the ordered `src/compositor.js`. Keep absolute-time seeking deterministic, dispose of resources explicitly, and keep SVG projects independent of WebGL.
- Rebuild vendored libraries with `npm run build:vendor` and keep their upstream licences. Never replace local bundles with CDN requests.

## Sound

- The optional `soundtrack` field is validated by `src/engine/validate-soundtrack.js`, synthesised by `src/soundtrack.js` (Node and browser), played and recorded by the studio, and muxed by `render.cjs`.
- Styles and roles live in `src/soundtrack/styles.js` (`STYLES`, `ROLES`). Keep `MUSIC_STYLES` in `src/engine/constants.js` in sync with `STYLES`.
- The order of random calls is part of the sound: reordering them changes every existing soundtrack.
- `src/music.js` analyses clips, ranks styles and the user's tracks, and arranges music.
- Never fetch audio from the network.

## Composer

- `src/composer.js` compiles data-only motion specs into layers and sound cues. Add a component to a file in `src/composer/components/` with a `doc`, `params` and `build`, then run `node scripts/compose.cjs --docs` to regenerate `agent/motion-forge/COMPOSER.md`.
- Keep `MotionComposer.EXAMPLE` identical to `examples/specs/game-convo.spec.json`.

## Extensions

- Extensions add composer components without growing the core. Follow [EXTENSION_GUIDELINES.md](../extensions/EXTENSION_GUIDELINES.md): each one builds exactly one subject in more detail than the core, never a general model builder.
- Every extension model is drawn as a PNG model sheet (`extensions.cjs preview`) and approved by the user (`extensions.cjs approve`, only after they say so) before full development. `compose.cjs` enforces this.
- `src/extensions.js` is the registry (Node and browser, no DOM). `scripts/extensions.cjs` installs, links, checks and scaffolds. `extensions/registry.js` loads them in the studio.
- Specs and projects only *name* extensions (`"extensions": ["cbe"]`, `cbe.character`). Never accept extension code, paths or URLs from project data.
- Large domains, such as the [Character Builder Engine](../extensions/CHARACTER_BUILDER_ENGINE.md), belong in their own repository, not in `src/`.

## Agent instructions

- `agent/motion-forge/SKILL.md` is a router. Put job details in one file under `agent/motion-forge/skills/`, and only rules that apply to every job in the router.
- State each rule in one place and link to it. To add a job, create its file and add a row to the router's table.
- `tests/unit/agent-docs.test.cjs` checks links and size limits. If a file reaches its limit, split it or cut it; don't raise the limit.

## Checks

Run the suites that match your change ([VERIFICATION.md](VERIFICATION.md)):

| Change | Run |
| --- | --- |
| Anything | `npm test` |
| Studio | `npm run test:browser` |
| 3D, video or compositor | `npm run test:advanced` |
| Extension API | `npm run test:extensions` and `tests/unit/extensions.test.cjs` |

Test output belongs in `test-output/`; do not commit changes to it. Keep user projects, research, personal media, exported renders and machine-specific paths out of the source.
