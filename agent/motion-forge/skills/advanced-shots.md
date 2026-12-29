# 3D, effects and video footage

Read this with [clip.md](clip.md) or [diagram.md](diagram.md) when a shot needs your own 3D models, materials, video overlays or particle effects. Starting points: the compositions in `src/studio/presets.js` and `examples/projects/advanced.motion.json`.

## Limits that cause failed runs

- 3D object `scaleX/Y/Z` ≥ 0.01. Use a 0.01–0.02 thickness for thin parts such as screens and stripes. At most 40 objects per `scene3d`. `cameraDistance` is 2–30.
- The 3D camera always looks at the world origin; `device3D` compensates by shifting its viewport. The mirror floor sits at y = −1.6, so raw models should rest on it.
- Object material and colour cannot be animated; animate `opacity`, scale and position instead.

## Plan and build the shot

Break the brief into an establishing shot, subject reveal, detail/emphasis and final hold. Assign a visual purpose, camera/framing, duration and foreground/midground/background role to each component. Keep text as SVG overlay layers above 3D or video so it stays readable. Use layered atmosphere sparingly; a dense scene is not automatically a better explanation.

Choose the least expensive appropriate renderer: SVG for diagrams and typography, `scene3d` for compositions with shared 3D lighting/depth/shadows, and `effect` for a standalone gas, water, liquid-metal or glass preset. Keep each 3D scene within 40 objects. Use multiple primitives with world-space placement, independent axis scales and rotations to construct original procedural models. There is no vertex/face editor or external mesh importer.

Set a deliberate camera distance/azimuth/elevation and field of view. Animate these on the **scene3d layer**, not its objects. Object tracks use world units and axis rotations in degrees; object `speed` adds Y rotation in radians/second. All keyframes use scene-relative seconds, including objects. Keep object IDs unique within their 3D layer. Use a fixed `seed` for procedural effects and revisit timestamps to detect hidden accumulated state.

Use physical `glass` transmission/IOR, reflective `liquidMetal`, rippling `water`, or translucent procedural `gas` materials where appropriate. `mirror:true` adds one horizontal planar reflection pass; it is not recursive ray tracing. The default ground receives shadows; `ground:false` hides it unless the mirror is enabled. These effects are stylized shaders, not fluid dynamics or physically correct volumetric gas. Do not promise photorealistic multi-bounce optics.

For video overlays, embed the supplied MP4/WebM as an asset and place a root `video` layer **before** its graphics. Set `fit`, source `trim`, `playbackRate` and `loop` deliberately. Non-looped clips hold their final frame; source audio is not mixed. Never fabricate video bytes or remote asset links. Preserve existing media markers and IDs in editor prompts.

Layer `shadowBlur`, `shadowX`, `shadowY` and `shadowColor` provide editable drop shadows; the first three can be keyframed. Avoid excessive blur and low-contrast glass behind body text. Prefer readable holds over continuous camera movement.

For colour and life in hand-authored projects, use `src/flair.js` (`MotionFlair` in the browser) instead of hand-writing particle keyframes. It has vivid Material palettes (`F.tokens("electric" | "dusk" | "paprika" | "ultraviolet" | "blockparty" | "cyberteal" | "candy")`, each with a `spectrum` for particles); neon glow (`F.glow(layer, "$accent", 24)`, which sets shadowX/Y 0); and deterministic finish layers: `aurora`, `beams`, `sparkles`, `fireflies` (spring wander), `burst` (ballistic confetti or sparks with gravity, drag and floor bounce; negative gravity for buoyant bubbles), `drops` (fall and bounce to rest; `upright:true` levels them), `spring` (overshoot then settle on any numeric property), `pendulum` (damped swing on a group pivot) and `shockwave`. All motion is integrated by `src/physics.js` and baked into ordinary keyframes; simulations are capped at about 3 s so every frame is keyed. For `scene3d` objects, bake drops with `MotionPhysics.bakeObjects` (gravity plus a `floor` at the rest height), and hang swinging parts from a `geometry:"group"` pivot. Rebuilt references: `scripts/build/showcase.cjs`, `scripts/build/arm-architecture.cjs`, `scripts/build/image-logo.cjs`.
