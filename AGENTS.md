# Motion Forge authoring and maintenance

**Making a clip (consumer mode, the default in `motion.config.json`):** first pick a path with the routing table at the top of `agent/motion-forge/SKILL.md`, then follow its "consumer fast path". In order:
1. One options form (format + colours, including Material and custom brand palettes).
2. A spec from a starter. Product films start from `examples/specs/product-film.spec.json` (60 s laptop) or `product-film-30.spec.json` (30 s phone).
3. Music from `node scripts/music.cjs suggest|apply`.
4. `compose.cjs --stills` for approval: one frame per scene for clips over 15 s.
5. `compose.cjs --video`, which verifies itself.

Do **not** run tests, validators, contact sheets or extra formats during generation. Verification happens once, on the final video. The skill's "Engine limits" section lists the constraints that otherwise cause failed runs.

For other motion graphics (diagrams, explainers), read the full workflow in `agent/motion-forge/SKILL.md`, then the relevant parts of `references/scene-format.md`. Chat-only models should produce complete JSON or a motion spec that the user can import.

**Engine development only** (changing `src/`, `scripts/` or the format): read `docs/ARCHITECTURE.md` first; the checks below apply. For engine development, keep `src/engine.js` deterministic and independent of the browser DOM. Scene files are data; never execute JavaScript, HTML, remote fetches or arbitrary expressions from a project. Extend validation, JSON Schema, documentation and meaningful tests together when changing the scene format. Maintain version-1 compatibility or introduce an explicit migration.

The editor must remain usable offline by opening `index.html`. Do not introduce CDN fonts, trackers, API keys, model-service dependencies or a required bundler. Studio UI colours come from the vivid-dark Material tokens (`--md-*`, including the `--md-pink`/`--md-cyan`/… spectrum and `--md-gradient*`) in the `:root` block of `src/styles.css`. Use those tokens; never add hard-coded hex colours to UI rules. Preserve Material icon licensing and provenance. Keep user projects, research, personal media, exported renders and machine-specific paths out of distributable source.

Useful checks: `npm test`, `npm run test:browser`, `node scripts/validate.cjs project.json`. Browser testing needs Playwright; `BROWSER_PATH` may point to a locally installed Chrome. Test output belongs in `test-output/`; do not commit changes to it. Publication to a repository or a hosted service requires an explicit request; creating local files is sufficient for authoring tasks.

Advanced scenes use the separate `src/three-renderer.js` and ordered
`src/compositor.js`; keep absolute-time seeking deterministic, resource
disposal explicit and SVG projects independent of WebGL.
Use `npm run test:advanced` for 3D/video integration and
`node --test tests/export.test.cjs tests/three-renderer.test.cjs` for contracts. Vendored libraries are reproduced with `npm run build:vendor`;
retain upstream licenses. Never replace local bundles with CDN requests.

Sound is project data: the optional `soundtrack` field is validated by `src/engine.js`
(`validateSoundtrack`), synthesised by `src/soundtrack.js` (Node and browser),
played/recorded by the studio and muxed automatically by `render.cjs`.
Music styles live in `src/soundtrack.js` (`STYLES`, `ROLES`); `src/music.js` analyses clips,
ranks styles and the user's tracks, and arranges music (`tests/music.test.cjs`). Keep
`MUSIC_STYLES` in `src/engine.js` in sync with `STYLES`, and never fetch audio from the network.
`src/composer.js` compiles data-only motion specs (components → layers + sound cues);
add new components there with a `doc`, `params` and `build`, then run
`node scripts/compose.cjs --docs` to regenerate `agent/motion-forge/COMPOSER.md`.
Keep `MotionComposer.EXAMPLE` identical to `examples/specs/game-convo.spec.json`
(`node --test tests/composer.test.cjs tests/soundtrack.test.cjs tests/game-intro.test.cjs`).

Extensions add composer components without growing the core (`docs/EXTENSIONS.md`), following
`docs/EXTENSION_GUIDELINES.md`: each extension builds exactly one subject (character, tree, water,
fire...) in more detail than the core, never a general model builder; and every extension model is
drawn as a PNG model sheet (`extensions.cjs preview`) and approved by the user (`extensions.cjs
approve`, only after the user says so) before full development. `compose.cjs` enforces the gate.
`src/extensions.js` is the registry (Node and browser, no DOM); `scripts/extensions.cjs`
installs, links, checks and scaffolds them; `extensions/registry.js` loads them in the studio.
Specs and projects only *name* extensions (`"extensions": ["cbe"]`, components `cbe.character`);
never accept extension code, paths or URLs from project data, and install extensions only when
the user asks. Large domains (the Character Builder Engine, `docs/CHARACTER_BUILDER_ENGINE.md`)
belong in their own repository as extensions, not in `src/`. Extension API changes need
`tests/extensions.test.cjs` and `npm run test:extensions`.
