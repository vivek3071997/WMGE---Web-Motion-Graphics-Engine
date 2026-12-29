# Changelog

Notable changes to WMGE. Versions follow [semantic versioning](https://semver.org).

## 1.1.0 (29 December 2026)

The first public release. Changes are listed against the first version of the code, from November 2026.

### New

- **Smart director:** type one sentence and get an editable, illustrated film. It runs on your computer with no AI model.
- **Motion specs:** a short JSON file of ready-made components that compiles to a full project in 9:16, 16:9, 1:1 or 4:5.
- **3D and materials:** models built from simple solids, with lights, shadows, a mirror floor, glass, water, liquid metal and gas.
- **Physics:** drops, bounces and springs worked out in advance and saved as keyframes.
- **Music creator:** 11 synthesised styles arranged around your scenes, 23 sound effects, or your own track.
- **Video from the command line:** MP4, WebM and transparent MOV/WebM, with whole-folder rendering and contact sheets. Chrome and FFmpeg are found automatically.
- **Drawing tools:** masks, animated dashed lines, text wrapping and animated letter spacing.
- **1,544 Lucide symbols** beside the 131 Material icons.
- **Series styles:** one shared look for many clips.
- **Extensions:** add-on components for one subject. The first is the [Character Builder Engine](https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension).
- **AI agents:** a short router with one instruction file per job, and an optional MCP connector.
- **24 editable demos** with a gallery, and a redesigned editor.

### Changed

- Source files are split into small parts, and scripts, tests, docs and examples are grouped into folders.
- Line dashes are now measured in pixels.
- Some direct script paths moved, for example `scripts/build-schema.cjs` is now `scripts/build/schema.cjs`. The `npm run` commands are the same. See [scripts/README.md](scripts/README.md).

### Fixed

- Gas effects draw exactly the same frame when you go back to the same moment.
- The studio no longer tries to read the local illustrations folder when opened straight from `index.html`.
