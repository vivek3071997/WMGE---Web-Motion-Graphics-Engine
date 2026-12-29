# Hand-write a project

For diagrams, architecture, timelines, data charts, evidence boards, illustrated explainers and exact layouts.

Turn a creative brief into an editable, validated scene project. Use the user's language, factual content, dimensions, palette and timing. When unspecified, start with 1600×900, 30 fps and a short scene; explain assumptions briefly. Do not invent research evidence or numerical claims. Demo values must be labelled illustrative.

For 3D, effects or video footage, also read [advanced-shots.md](advanced-shots.md). For images and logos, read [assets.md](assets.md).

## References to use

- Read [scene format](../../../references/scene-format.md) for coordinates, layer types, keyframes and limitations.
- Use [project.schema.json](../../../references/project.schema.json) for exact field names; run the semantic validator as well when tools are available.
- Inspect [the icon catalog](../../../assets/material-icons/catalog.json) to choose actual icon names. Do not invent icon IDs. For shapes Material lacks, use a Lucide `symbol` name from `assets/lucide/catalog.json`.
- Start with an appropriate file from [examples](../../../examples/). Pipeline, architecture, data, signal, timeline and evidence projects are independent starting points.
- See [export instructions](../../../docs/guides/EXPORT.md) only when rendering is requested or useful for previewing your result.

## Expand a short brief

Users may write a single line. Infer the rest instead of asking, and state your assumptions in one sentence:

- **Genre** sets the palette, atmosphere and beats. Technology uses midnight with particles; data uses ocean with a grid; food uses ember with rising steam; travel uses ocean with mist.
- **Beats:** a hook with title and chips, cards or steps for the user's items, a flow, a 3D/material stage when it fits, counters only for figures the user supplied, and a call-to-action finale.
- **Timing:** about 24–36 s in 4–6 scenes of 5–7 s, each with a readable 1.5 s hold.

Every scene needs background atmosphere (light orbs, particles, optional gas mist), midground subjects (illustrations, 3D, cards) and foreground type, plus consistent chapter rails and one transition wipe.

The deterministic `src/director.js` (`MotionDirector.build(brief, {library})`, `expandBrief`, `depthPlan`) implements this in the editor and tests. Its readable expanded brief and draft project are a good starting point, not a constraint.

## Author a readable explanation

Decide what the viewer should understand before choosing animation. Give each scene one main idea, a title, a clear visual hierarchy and a stable hold long enough to read. For technical diagrams, establish the nodes first, reveal connections second, then animate the data flow. Stagger related elements instead of moving everything at once.

At 1600×900, a practical starting point is 56–76 px titles, 26–36 px primary labels, 18–24 px secondary labels and 80 px safe margins. Treat these as defaults, not fixed requirements. Keep units, source labels and diagram legends visible. Test dense text at the actual delivery size. Use explicit `\n` line breaks, or `wrap: true` to wrap at the layer `width`.

Use theme tokens (`$accent`, `$text`, `$surface`, etc.) for coordinated recolouring. Reserve one accent for hierarchy and another for data flow. Use original compositions and supplied assets. Do not imply a screenshot or logo was generated or sourced when it was not.

Compose repeated components as `group` layers with local child coordinates. The renderer scales and rotates groups around their declared width/height centre. Connectors remain root layers; `from` and `to` reference layer IDs and follow their sampled transforms. Layer array order controls stacking among siblings; parent groups form stacking contexts. Keep connectors behind nodes when that suits the diagram.

Animation is sampled at explicit seconds within each scene. Use 2 or more strictly increasing keyframes for a track, one track per property. Easing belongs to the destination keyframe. Looping tracks wrap between first and last timestamps, so matching endpoint values avoid a visible jump. Entrances affect visibility and can add movement; choose `enter:"none"` when a track should control the whole motion. For explicit numeric trajectories, do not accidentally combine an entrance offset with the same position track.

## Sound

Add an optional `soundtrack` (cues in absolute video seconds; see [scene format](../../../references/scene-format.md#soundtrack)), and derive its cue times from the same values as your keyframes. The studio plays it, browser recording includes it, and `render.cjs` muxes it automatically. `--audio file` replaces it with the user's own music. Never fetch audio from the internet.

## Validate the deliverable

1. Validate the project. Fix errors; do not silently delete important content just to pass validation.
2. When browser tools are available, inspect the beginning, each reveal, the middle and the final hold. Check clipping, overlapping text, contrast, image proportions, pointer paths and graph connectivity.
3. Seek backwards and revisit a timestamp to check deterministic output. Use a fixed timestamp for stills.
4. Export a short preview or representative frames when asked. Use exact frame rendering and FFmpeg for production MP4/WebM; browser recording is best effort and MP4 support varies. Mixed 3D/video scenes require PNG/video, not editable SVG. State which checks were actually performed.
5. Deliver editable JSON (and the spec when you used the composer), needed original assets/credits and requested render files. Describe any missing assets or renderer limitations. Claim sound only when the project has a `soundtrack`, or a user file was muxed with `--audio`, and check the audio stream exists in the output. Never claim fluid simulation, or claim a full video exists when only frames or a diagram were built.
