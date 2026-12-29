# WMGE — Web Motion Graphics Engine

**A local studio and command line for editable 2D/3D motion graphics, built for people and AI agents.** The editor inside WMGE is called Motion Forge.

![Motion Forge editor](docs/images/studio-preview.png)

Every clip is one JSON file. You can edit it in the browser, write it by hand, or let an AI agent write it, and it always renders the same way. There is no account, API key, CDN or build step, and the code is plain JavaScript in small files.

## Quick start

**Open the editor.** Open `index.html` in Chrome or Edge. Nothing needs installing. For the demo gallery and the other pages, run `npm start` (Node 20+) and open the address it prints.

**Render a video with sound.** You need Node 20+, Chrome (or Edge/Chromium) and FFmpeg. The browser and FFmpeg are found automatically.

```sh
npm install
npm run compose -- --options                                                                              # formats and palettes
npm run compose -- examples/specs/product-reveal.spec.json --format 9:16 --palette sunset-warm --stills   # frames to approve
npm run compose -- examples/specs/product-reveal.spec.json --format 9:16 --palette sunset-warm --video    # one checked MP4
```

If FFmpeg or Chrome isn't found, see [finding Chrome and FFmpeg](docs/guides/EXPORT.md#deterministic-cli-frames-mp4-or-webm).

**Use an AI agent.** Point a coding agent at this folder: [AGENTS.md](AGENTS.md) tells it what to do. With a chat-only model, use **AI workspace → Copy smart prompt** in the editor and paste the answer back.

## What it can do

| Area | Features |
| --- | --- |
| **Layers** | 14 types: text, shapes, paths, connectors, counters, charts, images, video, groups, 131 Material icons, 1,544 Lucide symbols, 3D scenes and effects |
| **Motion** | Keyframes with 6 easings, entrances and exits, looping tracks, masks, physics baked into keyframes |
| **3D** | Models built from simple solids; camera, lights, shadows and one mirror floor; glass, water, liquid metal and gas |
| **Motion specs** | A short JSON file of ready-made components (3D laptop and phone, titles, explosions, feature cards) that compiles to a full project in 9:16, 16:9, 1:1 or 4:5 |
| **Smart director** | One sentence in, a complete illustrated film out. Runs locally with no AI model |
| **Sound** | 11 synthesised music styles arranged to fit your clip, 23 sound effects, or your own track |
| **Export** | MP4, WebM, transparent MOV/WebM, PNG and SVG, up to 4096 px per side |
| **Series** | One shared style for many clips, and one command to render a whole folder |
| **Extensions** | Add-on components for one subject, such as the [Character Builder Engine](docs/extensions/CHARACTER_BUILDER_ENGINE.md) |

## How it works

```mermaid
flowchart LR
  spec["Motion spec"] --> composer["Composer"]
  brief["One-line brief"] --> director["Smart director"]
  edit["Studio edits"] --> project
  composer --> project["Project JSON"]
  director --> project
  project --> check["Validate"]
  check --> frame["Draw frames<br/>SVG + WebGL"]
  check --> sound["Synthesise sound"]
  frame --> video["Video"]
  sound --> video
```

[docs/developers/ARCHITECTURE.md](docs/developers/ARCHITECTURE.md) has the full set of architecture and flow diagrams.

## Documentation

| I want to | Read |
| --- | --- |
| Use the editor | [User guide](docs/guides/USER_GUIDE.md) |
| Export video, add music, batch-render | [Export and sound](docs/guides/EXPORT.md) |
| Write a motion spec | [Composer reference](agent/motion-forge/COMPOSER.md) |
| Write or check project JSON | [Scene format](references/scene-format.md) and [JSON Schema](references/project.schema.json) |
| Find a prompt to copy | [Prompt library](docs/prompts/PROMPT_LIBRARY.md) and [35-scene cookbook](docs/prompts/EXAMPLE_COOKBOOK.md) |
| See finished examples | [Story showcase](docs/prompts/SHOWCASE.md), [ARM architecture film](docs/prompts/ARM_ARCHITECTURE.md), [game intro](docs/prompts/intro-prompts/game-convo.md) |
| Set up an AI agent | [AGENTS.md](AGENTS.md) and the [agent skill](agent/motion-forge/SKILL.md) |
| Let remote Claude Code render clips | [MCP connector](docs/guides/CLAUDE_CONNECTOR.md) |
| Understand or change the code | [Architecture](docs/developers/ARCHITECTURE.md), [engine rules](docs/developers/ENGINE_RULES.md), [testing](docs/developers/VERIFICATION.md), [contributing](CONTRIBUTING.md) |
| Use or build an extension | [Extensions](docs/extensions/EXTENSIONS.md) and [guidelines](docs/extensions/EXTENSION_GUIDELINES.md) |

## Demos

Run `npm start` and click **▶ Demos**, or open `http://127.0.0.1:4173/examples/demos/`. **Watch** plays a demo and **Open in studio** lets you edit it. `index.html?demo=<key>&play=1` links straight to one.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | The studio page. It lists every source file in load order |
| `src/*.js` | The public modules: engine, composer, director, soundtrack, music, 3D and more |
| `src/engine/`, `composer/`, `director/`, `soundtrack/`, `three/` | The small parts each of those modules is built from |
| `src/studio/`, `src/styles/` | The studio's code and its stylesheets |
| `src/generated/` | Icon data. Rebuilt by scripts, not edited by hand |
| `scripts/` | Everyday commands, plus `build/`, `illustrations/` and `lib/`. [What each script does](scripts/README.md) |
| `agent/motion-forge/` | Instructions for AI agents |
| `references/` | Scene format and JSON Schema |
| `examples/` | `specs/`, `projects/`, `series/`, `demos/`, `showcase/` and an example extension |
| `extensions/` | Extensions installed on this computer |
| `assets/` | Icons and the bundled Three.js |
| `tests/` | `unit/` (fast, no browser) and `browser/` |
| `docs/` | `guides/`, `prompts/`, `extensions/` and `developers/`. [Full list](docs/README.md) |

## Limits

- **3D is built from simple solids.** You can't edit meshes or import 3D models. Water, gas and liquid metal are stylised effects, not fluid simulation.
- **Sound is synthesised.** For recorded music, add your own track. Audio inside an imported video is not used.
- **Recording in the browser is real time** and can drop frames. Use the command line for final videos.
- **Text uses system fonts**, so render the final video on one computer.
- **Chrome and Edge on desktop are the supported browsers.** Safari and Firefox are not fully tested.
- **Autosave is not a backup.** Use **Export → Project JSON** to keep your work.

## Licence

The code, templates and agent text are [MIT](LICENSE). Three.js is MIT, Material Icons are Apache-2.0 and Lucide is ISC; see [third-party notices](THIRD_PARTY_NOTICES.md). Files you import keep their own licences.
