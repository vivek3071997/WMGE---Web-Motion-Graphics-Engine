# Motion Forge authoring and maintenance

**Making a clip (consumer mode, the default in `motion.config.json`):** follow only the "consumer fast path" at the top of `agent/motion-forge/SKILL.md`. In order: one options form (format + colours) → a spec from a starter → `compose.cjs --stills` for approval → `compose.cjs --video`, which verifies itself. Do **not** run tests, validators, contact sheets or extra formats during generation. Verification happens once, on the final video.

For other motion graphics (diagrams, explainers), read the full workflow in `agent/motion-forge/SKILL.md`, then the relevant parts of `references/scene-format.md`. Chat-only models should produce complete JSON or a motion spec that the user can import.

**Engine development only** (changing `src/`, `scripts/` or the format): the checks below apply. For engine development, keep `src/engine.js` deterministic and independent of the browser DOM. Scene files are data; never execute JavaScript, HTML, remote fetches or arbitrary expressions from a project. Extend validation, JSON Schema, documentation and meaningful tests together when changing the scene format. Maintain version-1 compatibility or introduce an explicit migration.

The editor must remain usable offline by opening `index.html`. Do not introduce CDN fonts, trackers, API keys, model-service dependencies or a required bundler. Preserve Material icon licensing and provenance. Keep user projects, research, personal media, exported renders and machine-specific paths out of distributable source.

Useful checks: `npm test`, `npm run test:browser`, `node scripts/validate.cjs project.json`. Browser testing needs Playwright; `BROWSER_PATH` may point to a locally installed Chrome. Test output belongs in the ignored `test-output/` directory. Publication to a repository or a hosted service requires an explicit request; creating local files is sufficient for authoring tasks.

Advanced scenes use the separate `src/three-renderer.js` and ordered
`src/compositor.js`; keep absolute-time seeking deterministic, resource
disposal explicit and SVG projects independent of WebGL.
Use `npm run test:advanced` for 3D/video integration and
`node --test tests/export.test.cjs tests/three-renderer.test.cjs` for contracts. Vendored libraries are reproduced with `npm run build:vendor`;
retain upstream licenses. Never replace local bundles with CDN requests.

Sound is project data: the optional `soundtrack` field is validated by `src/engine.js`
(`validateSoundtrack`), synthesised by `src/soundtrack.js` (Node and browser),
played/recorded by the studio and muxed automatically by `render.cjs`.
`src/composer.js` compiles data-only motion specs (components → layers + sound cues);
add new components there with a `doc`, `params` and `build`, then run
`node scripts/compose.cjs --docs` to regenerate `agent/motion-forge/COMPOSER.md`.
Keep `MotionComposer.EXAMPLE` identical to `examples/specs/game-convo.spec.json`
(`node --test tests/composer.test.cjs tests/soundtrack.test.cjs tests/game-intro.test.cjs`).
