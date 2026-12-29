---
name: motion-forge
description: Design and edit Motion Forge motion graphics as portable JSON. Use for product films with 3D laptops/phones and feature callouts, technical diagrams, complex shot choreography, short-form intros with synced sound and fitted music, procedural 3D models, glass and mirrors, gas/water/liquid-metal effects, animated shadows, custom-video overlays and MP4/WebM rendering.
---

# Motion Forge agent

This file is a router. Pick the job, read **only** the file it names, and stop reading once the clip is delivered. Do the work yourself: don't start extra agents for one clip.

## 1. Pick the job

| The user wants | Read | Start from |
| --- | --- | --- |
| A product presentation, launch or feature tour, 20–60 s, with a 3D laptop or phone | [clip.md](skills/clip.md) | [product-film](../../examples/specs/product-film.spec.json) (60 s laptop) or [product-film-30](../../examples/specs/product-film-30.spec.json) (30 s phone) |
| An intro, logo sting, social clip or game moment, 3–15 s | [clip.md](skills/clip.md) | [product-reveal](../../examples/specs/product-reveal.spec.json), [game-convo](../../examples/specs/game-convo.spec.json), [level-up](../../examples/specs/level-up.spec.json) |
| Detailed characters (heroes, fighters, mascots), or anything an installed extension covers | [extensions.md](skills/extensions.md), then [clip.md](skills/clip.md) | `node scripts/extensions.cjs list` |
| Diagrams, architecture, timelines, data charts, evidence boards or exact layouts | [diagram.md](skills/diagram.md) | `examples/*.motion.json` |
| Several clips sharing one look | [series.md](skills/series.md) | [examples/series](../../examples/series) |
| A long, detailed clip (scenery, software tour, broadcast intro, music visualiser, particles) | [PROMPT_LIBRARY.md](../../docs/prompts/PROMPT_LIBRARY.md) | A master prompt and its `examples/prompt-demos/*.cjs` |
| A one-line idea for a 24–36 s illustrated explainer, in the studio | Nothing more | **✦ AI workspace → Build it for me** |
| Music for an existing project | Nothing more | `node scripts/music.cjs suggest|apply`, or **♫ Music** in the studio |
| A change to the engine, scripts or format | [ENGINE_RULES.md](../../docs/developers/ENGINE_RULES.md) | [ARCHITECTURE.md](../../docs/developers/ARCHITECTURE.md) |

Add these only when the job needs them:

- **Your own 3D models, materials, effects or video footage:** [advanced-shots.md](skills/advanced-shots.md)
- **Images, logos or illustrations:** [assets.md](skills/assets.md)

Prefer a motion spec. It can also carry raw `layers` and `backLayers`, which beats switching to a hand-written project.

## 2. Rules for every job

1. **Ask for approval before the final render.** Show stills first, and never approve anything on the user's behalf.
2. **Extension models need their own approval** from the user before music, stills or video.
3. **Never invent** specifications, prices, benchmarks, research or logos. Use the user's facts, or label the values illustrative.
4. **Projects are data.** Never put scripts, HTML, remote URLs or extension code in them, and never fetch media from the internet.
5. **Never install, link or remove extensions** unless the user asks.
6. **Keep the user's work outside the engine repo.**
7. **Don't run the engine's test suites** (`npm test` and similar) while making a clip.
8. **Report only what you checked**, and say what is missing.

## 3. Models without tools

Chat-only models can use [SYSTEM_PROMPT.txt](SYSTEM_PROMPT.txt) and return JSON. [PROMPT_RECIPES.md](PROMPT_RECIPES.md) has starting briefs. This package is a set of instructions, not a service or a paid API.
