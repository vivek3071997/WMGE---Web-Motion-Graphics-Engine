# Contributing

1. Read [the engine rules](docs/developers/ENGINE_RULES.md) and [the architecture guide](docs/developers/ARCHITECTURE.md). The guide's last table shows which files to change and what to run.
2. Run `npm install`, make your change, and add a test for behaviour that could break.
3. Run the suites that match your change ([testing guide](docs/developers/VERIFICATION.md)).
4. Open a pull request that says what changed and which checks you ran.

## Rules

- **Keep frames repeatable.** A frame depends only on the project and the time.
- **Keep files small.** One job per file, at most 500 lines in `src/`. [Architecture: inside `src/`](docs/developers/ARCHITECTURE.md#inside-src) shows how to add a part.
- **Keep it offline.** No CDN, tracker, API key or model service. The editor must still open directly from `index.html`.
- **Change the scene format in one go:** `src/engine/`, `scripts/build/schema.cjs`, [scene-format.md](references/scene-format.md), examples and tests. Then run `node scripts/build/schema.cjs`.
- **Don't edit generated files.** Change the source and rebuild:

| Generated file | Rebuild with |
| --- | --- |
| `agent/motion-forge/COMPOSER.md` | `node scripts/compose.cjs --docs` |
| `references/project.schema.json` | `node scripts/build/schema.cjs` |
| `docs/prompts/EXAMPLE_COOKBOOK.md`, `examples/projects/catalog.motion.json` | `node scripts/build/catalog.cjs` |
| `examples/showcase/*.json`, `docs/prompts/showcase-prompts/` | `npm run build:showcase` |
| `docs/prompts/prompt-library/*.md` | `npm run prompt-demos` |
| `docs/images/*.jpg` | `npm run build:screenshots`, after a change to how the studio looks |
| `src/generated/icons.js` | `node scripts/build/icons.cjs` |
| `src/generated/elements.js`, `assets/vendor/` | `npm run build:vendor` |

- **Large subjects belong in extensions**, not in `src/`. See the [extension guidelines](docs/extensions/EXTENSION_GUIDELINES.md).
- **Check licences before adding assets.** For a new Material icon, use Google's official repository at a pinned commit, keep the original SVG and record it in `assets/material-icons/catalog.json`.
- **Leave out private material:** personal projects, footage, keys, exported videos and paths from your own computer.
