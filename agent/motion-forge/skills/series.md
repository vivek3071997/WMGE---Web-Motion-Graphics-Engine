# A series of clips with one look

For authoring each clip, read [diagram.md](diagram.md).

For several clips with one look, write the shared parts once in a `series.style.json` next to the projects and reference it from each project with `"style": "series.style.json"`. A style holds `width/height/fps`, `theme` (palette or theme name), the default scene `background`, `assets`, a `typeScale` (named text presets used as `"textStyle": "caption"`) and `components`. A component is either one `layer` (instance fields override it) or a group of `layers` (the instance becomes a group at its `x/y`; child ids are prefixed with the instance id). Use a component with `{"use": "chapterTag", "id": "tag", "x": 120, "y": 80, "with": {"label": "CHAPTER 3"}}`; `{{label}}` placeholders take `with` values (a bare `"{{x}}"` keeps the value's type). Projects override only what differs. See [examples/series](../../../examples/series).

- `node scripts/validate.cjs clip.motion.json` checks a project with its style inlined; `--inline out.json` writes the self-contained project (the studio only imports self-contained projects).
- `node scripts/render.cjs --project clip.motion.json --stills` writes `clip.stills.png`: the mid-point and final hold of every scene, labelled. Add `--times 2.5,8` for exact moments.
- `node scripts/render.cjs --batch folder` validates every `*.motion.json`, skips MP4s newer than their project and style, renders the rest in parallel and prints a table of what changed. Changing the style re-renders the whole series.
- `--force` replaces an existing output; without it renders never overwrite. `--format prores4444` (`.mov`) or `webm-alpha` (`.webm`) export transparent overlays (the scene background is left out).
