# Architecture

How WMGE (Motion Forge) works, for developers who want to change it. To make clips instead, start with the [README](../../README.md).

**The whole engine in one sentence:** every clip is a JSON *project*, and a frame is a pure function of that project and a time in seconds. The studio, the command line and AI agents all produce or consume the same project file.

Contents: [System overview](#1-system-overview) · [Modules](#2-modules) · [From idea to video](#3-from-idea-to-video) · [Compiling a spec](#4-compiling-a-motion-spec) · [Drawing a frame](#5-drawing-one-frame) · [Rendering a video](#6-rendering-a-video) · [Sound](#7-sound) · [Studio](#8-the-studio) · [Extensions](#9-extensions) · [Connector](#10-remote-connector) · [Rules](#11-rules-that-must-stay-true) · [Where to change things](#12-where-to-change-things)

## 1. System overview

```mermaid
flowchart TB
  subgraph authors["Who makes clips"]
    person["Person in the studio"]
    agent["AI agent or chat model"]
    remote["Remote Claude Code"]
  end

  subgraph wmge["WMGE, on your computer"]
    studio["Studio<br/>index.html + src/studio/"]
    cli["Command line<br/>scripts/*.cjs"]
    connector["MCP connector (optional)<br/>scripts/connector.cjs"]
    core["Engine core<br/>src/*.js"]
    ext["Installed extensions<br/>extensions/&lt;id&gt;/"]
  end

  chrome["Chrome or Edge<br/>through Playwright"]
  ffmpeg["FFmpeg"]
  out["MP4, WebM, MOV,<br/>PNG, SVG, JSON"]

  person --> studio
  agent -->|"spec or project JSON"| studio
  agent -->|"runs commands"| cli
  remote -->|"MCP over HTTP"| connector
  connector -->|"starts compose.cjs"| cli
  studio --> core
  cli --> core
  ext -->|"adds components"| core
  cli -->|"draws frames in"| chrome
  chrome -->|"opens index.html?export=1"| studio
  cli -->|"encodes with"| ffmpeg
  ffmpeg --> out
  studio -->|"export or record"| out
```

- **No bundler, server or account is needed.** `index.html` opens straight from disk.
- **The CLI does not have its own renderer.** It opens the same studio page in a headless browser, so preview and final video share the drawing code.
- **Chrome and FFmpeg are the only external programs**, and only the CLI needs them.

## 2. Modules

An arrow means "uses". The files in `src/` are UMD scripts: they work with `require()` in Node and as globals in the browser. The exceptions are the files in the "Browser only" group.

```mermaid
flowchart LR
  subgraph data["Data and rules"]
    engine["engine.js<br/>validate, sample, SVG"]
    icons["icons.js, elements.js<br/>bundled vector icons"]
    series["series.js<br/>shared series style"]
  end
  subgraph authoring["Authoring"]
    composer["composer.js<br/>spec to project"]
    director["director.js<br/>one line to project"]
    flair["flair.js<br/>finishing effects"]
    physics["physics.js<br/>baked simulation"]
    registry["extensions.js<br/>component registry"]
  end
  subgraph audio["Sound"]
    music["music.js<br/>rank and arrange"]
    soundtrack["soundtrack.js<br/>synthesiser"]
  end
  subgraph browser["Browser only"]
    app["app.js<br/>studio"]
    compositor["compositor.js<br/>layer stacking"]
    three["three-renderer.js<br/>3D and effects"]
    video["video-export.js<br/>live recording"]
  end

  engine --> icons
  series --> engine
  composer --> engine
  composer --> physics
  composer --> registry
  director --> engine
  director --> flair
  flair --> physics
  music --> engine
  music --> soundtrack
  soundtrack --> engine
  app --> composer
  app --> director
  app --> music
  app --> soundtrack
  app --> compositor
  app --> video
  compositor --> engine
  compositor --> three
```

| File | Job |
| --- | --- |
| [`src/engine.js`](../../src/engine.js) | The core. Validates projects, interpolates keyframes, draws a 2D frame as SVG. No DOM, no dependencies. |
| [`src/composer.js`](../../src/composer.js) | Compiles a short motion spec into a full project with matching sound cues. |
| [`src/director.js`](../../src/director.js) | Turns a one-line brief into a project, using rules and no AI model. |
| [`src/physics.js`](../../src/physics.js), [`src/flair.js`](../../src/flair.js) | Simulate motion (drops, springs, bursts) and bake it into ordinary keyframes. |
| [`src/soundtrack.js`](../../src/soundtrack.js), [`src/music.js`](../../src/music.js) | Synthesise music and effects; suggest and arrange music to fit a clip. |
| [`src/compositor.js`](../../src/compositor.js), [`src/three-renderer.js`](../../src/three-renderer.js) | Stack SVG, video and WebGL layers on one canvas; draw 3D scenes and effects with Three.js. |
| [`src/extensions.js`](../../src/extensions.js) | Registry of components added by extensions. |
| [`src/series.js`](../../src/series.js) | Merges a shared `*.style.json` into a project. Used by the CLI only. |
| [`src/studio/`](../../src/studio) (starts in [`app.js`](../../src/studio/app.js)), [`video-export.js`](../../src/studio/video-export.js) | The studio interface and its real-time recorder. |
| [`src/studio/presets.js`](../../src/studio/presets.js), [`src/studio/examples.js`](../../src/studio/examples.js) | Starter scenes shown in the studio. |
| [`scripts/lib/tools.cjs`](../../scripts/lib/tools.cjs) | Shared by the CLI: finds Chrome and FFmpeg, loads projects, draws contact sheets. |

### Inside `src/`

Large modules are split into parts. The file in `src/` is the public API, and the folder with the same name holds its parts, so `require("../src/engine.js")` and `window.MotionForge` are all that other code needs.

```mermaid
flowchart LR
  user["Scripts, tests, studio,<br/>extensions"] --> api["src/engine.js<br/>public API"]
  api --> validate["validate.js"]
  api --> render["render-svg.js"]
  subgraph parts["src/engine/"]
    validate --> layer["validate-layer.js"]
    layer --> scene3d["validate-scene3d.js"]
    layer --> tracks["validate-tracks.js"]
    validate --> sound["validate-soundtrack.js"]
    render --> sample["sample.js"]
    render --> text["text.js"]
    render --> geometry["geometry.js"]
    layer --> shared["constants.js, values.js,<br/>checks.js"]
    render --> shared
  end
```

| Folder | Parts |
| --- | --- |
| [`src/engine/`](../../src/engine) | Names and limits, validators, keyframe sampling, text measuring, matrices, SVG drawing |
| [`src/composer/`](../../src/composer) | Formats and palettes, block font, build context and camera, 3D device models, spec compiler, reference text. Components are in [`components/`](../../src/composer/components), grouped by subject |
| [`src/director/`](../../src/director) | Vocabulary, brief analysis, scene builders, illustration matching |
| [`src/soundtrack/`](../../src/soundtrack) | Styles, signal tools, sound effects, instruments, arranger, chiptune, reverb, WAV output |
| [`src/three/`](../../src/three) | 3D geometries, materials and shaders |
| [`src/studio/`](../../src/studio) | One file per studio area: preview, panels, inspector, editing, imports, music, exports. Also the starter scenes and the recorder |
| [`src/generated/`](../../src/generated) | Icon data built by scripts |
| [`src/styles/`](../../src/styles) | Studio stylesheets, loaded in order: base, layout, stage, inspector, dialogs, presentation, theme, responsive |
| [`scripts/build/showcase/`](../../scripts/build/showcase) | The showcase builder's helpers and its five stories |

[scripts/README.md](../../scripts/README.md) lists every script by purpose.

**To add a part:** copy a small one such as [`src/engine/geometry.js`](../../src/engine/geometry.js). Each part names what it needs twice, once for Node (`require`) and once for the browser (`parts["engine/values"]`). Then add its `<script>` tag to `index.html`, after the parts it needs. `npm test` fails if a file is missing, out of order or longer than 500 lines.

**Studio files** work a little differently. They run only in the browser and share one object, `window.MotionStudio`: changing values are in `MotionStudio.state`, and each file adds its functions with `Object.assign`. A name from a file that loads later is called as `Studio.name()`.

## 3. From idea to video

There are three ways to author, and they all meet at the same validated project.

```mermaid
flowchart TD
  idea(["Idea"]) --> choice{"What kind of clip?"}
  choice -->|"Intro, product film,<br/>social clip"| spec["Motion spec<br/>short JSON"]
  choice -->|"One-line idea,<br/>in the studio"| brief["Smart director<br/>director.js"]
  choice -->|"Diagram or<br/>exact layout"| hand["Project JSON,<br/>by hand or in the studio"]

  spec --> compose["composer.js"]
  compose --> project
  brief --> project
  hand --> project

  project["Project<br/>*.motion.json"] --> valid{"engine.js<br/>validate"}
  valid -->|"errors name the field"| fix["Fix and retry"]
  fix --> project
  valid -->|"valid"| stills["Approval stills<br/>--stills"]
  stills --> ok{"User approves?"}
  ok -->|"no: change the<br/>spec or project"| idea
  ok -->|"yes"| render["render.cjs"]
  render --> done(["Video with sound"])
```

The two file types are easy to confuse:

| | Motion spec | Project |
| --- | --- | --- |
| Marker | `"spec": 1` | `"version": 1` |
| Contains | Components, camera moves, scene timing | Every layer, keyframe, asset and sound cue |
| Typical size | 1–13 KB | Hundreds of KB, more with embedded media |
| Written by | People and AI agents | The composer, the director or the studio |
| Reference | [COMPOSER.md](../../agent/motion-forge/COMPOSER.md) | [scene-format.md](../../references/scene-format.md) |

## 4. Compiling a motion spec

`compose(spec, {format, palette})` in `src/composer/compile.js`:

```mermaid
flowchart TB
  a["1. Apply format overrides such as @16:9"] --> b["2. Replace $tokens with palette colours"]
  b --> c["3. Check fields and required extensions"]
  c --> d["4. Build each scene: background, camera, components, layers"]
  d --> e["5. Bake 3D physics into keyframes"]
  e --> f["6. Collect sound cues and music"]
  f --> g["7. Validate with engine.js"]
  g --> h(["Project and report"])
```

A component is a function that adds layers and sound cues through a build context (`ctx`), so picture and sound share one source of timing. The report lists any extension models the clip used, which the [approval gate](#9-extensions) checks.

## 5. Drawing one frame

`MotionForgeApp.renderFrame(sceneId, seconds)` paints one exact moment:

```mermaid
flowchart TD
  start(["Project, scene, time"]) --> media{"Any 3D, effect<br/>or video layer?"}
  media -->|"no"| svg["engine.js renderSVG<br/>whole scene as SVG"]
  svg --> canvas
  media -->|"yes"| bg["Draw the background"]
  bg --> loop["Take root layers<br/>back to front"]
  loop --> kind{"Layer type"}
  kind -->|"2D: batched"| batch["renderSVG"]
  kind -->|"scene3d or effect"| gl["three-renderer.js<br/>WebGL"]
  kind -->|"video"| seek["Seek the source and<br/>wait for the frame"]
  batch --> canvas["Canvas"]
  gl --> canvas
  seek --> canvas
  canvas --> done(["Finished frame"])
```

Nothing accumulates between frames. Keyframes, shaders and particles are all calculated from the time, so jumping backwards gives the same picture as playing forwards. Physics is simulated while authoring and saved as keyframes.

## 6. Rendering a video

`compose.cjs --video` writes the project, then starts `render.cjs`:

```mermaid
sequenceDiagram
  participant U as User or agent
  participant C as compose.cjs
  participant R as render.cjs
  participant B as Headless browsers
  participant F as FFmpeg

  U->>C: spec.json --video
  C->>C: compile and check model approvals
  C->>R: project.motion.json
  R->>R: validate, then synthesise soundtrack.wav
  par each worker takes every Nth frame
    R->>B: open index.html?export=1 and load the project
    loop its share of the frames
      R->>B: renderFrame(scene, frame / fps)
      B-->>R: PNG screenshot
    end
  end
  R->>F: frames + audio
  F-->>R: encoded file
  R-->>C: move the finished file into place
  C->>F: read duration, size and audio track
  C-->>U: verified: clip.mp4
```

- Frames are independent, which is why several browsers can share the work.
- Work happens in a private temporary folder, so a failed render never leaves a half-written video.
- `render.cjs` also makes PNG sequences, transparent video, contact sheets (`--stills`) and whole folders (`--batch`). See [EXPORT.md](../guides/EXPORT.md).
- **Record scene** in the studio takes a different path: it records the canvas in real time, so it can drop frames. Use the CLI for final videos.

## 7. Sound

Sound is data in the project's `soundtrack` field: music sections, timed effects (`cues`) and dips in the music (`duck`).

```mermaid
flowchart LR
  comp["Components<br/>emit cues"] --> st
  mus["music.js<br/>analyses the clip,<br/>arranges a style"] --> st
  own["Your own track<br/>(bed)"] --> st
  st["project.soundtrack"] --> syn["soundtrack.js<br/>synthesize"]
  syn --> play["Studio playback"]
  syn --> rec["Studio recording"]
  syn --> wav["WAV for FFmpeg"]
```

The same data always gives the same audio, and nothing is downloaded. A bed is stored by file name only; the audio itself is not embedded in the project.

## 8. The studio

The studio holds one project in memory (`MotionStudio.state` in `src/studio/core.js`). Every edit goes through the same loop:

```mermaid
flowchart LR
  edit["Edit, import<br/>or AI result"] --> check{"Valid?"}
  check -->|"no"| msg["Show the error,<br/>keep the old project"]
  check -->|"yes"| snap["Save an undo step"]
  snap --> store["Autosave in<br/>this browser"]
  store --> paint["Repaint the<br/>current time"]
```

Pasting into **AI workspace** accepts a project, a motion spec, or a project with an illustration plan. Scripts and tests drive the studio through `window.MotionForgeApp`.

Useful URLs: `?demo=<key>` opens a demo, `&play=1` plays it, `?brief=<text>` runs the smart director, and `?export=1` hides the interface for rendering.

## 9. Extensions

An extension adds components for one subject, such as characters, without growing the core. The compiled project contains ordinary layers and renders without the extension.

```mermaid
flowchart TD
  install["User installs it<br/>extensions.cjs install"] --> load["Loaded by the CLI<br/>and the studio"]
  load --> reg["extensions.js registry<br/>checks subject, version, components"]
  reg --> use["Spec names it<br/>extensions: cbe<br/>use: cbe.character"]
  use --> prev["extensions.cjs preview<br/>one PNG sheet per model"]
  prev --> ask{"User approves<br/>the model?"}
  ask -->|"no"| change["Change the model"]
  change --> prev
  ask -->|"yes"| appr["extensions.cjs approve<br/>writes *.models.json"]
  appr --> comp["compose.cjs<br/>builds the clip"]
  comp -.->|"look changed:<br/>refused"| prev
```

Extensions are code, so only the user installs them. A spec or project can name an extension but can never carry its code, a path or a URL. See [EXTENSIONS.md](../extensions/EXTENSIONS.md) for the API, [EXTENSION_GUIDELINES.md](../extensions/EXTENSION_GUIDELINES.md) for the rules, and [CHARACTER_BUILDER_ENGINE.md](../extensions/CHARACTER_BUILDER_ENGINE.md) for a full example.

## 10. Remote connector

The optional connector lets Claude Code on another machine submit specs. It listens on `127.0.0.1` only, so remote use needs your own secure proxy.

```mermaid
sequenceDiagram
  participant A as Claude Code
  participant N as connector.cjs
  participant C as compose.cjs

  A->>N: motion_reference
  N-->>A: spec language, formats, palettes
  A->>N: motion_submit (spec, mode)
  N->>C: start one job
  N-->>A: job id
  A->>N: motion_job (id)
  N-->>A: status and download paths
  A->>N: GET /artifacts/id/file with the token
  N-->>A: PNG, MP4 or JSON
```

See [CLAUDE_CONNECTOR.md](../guides/CLAUDE_CONNECTOR.md) for setup and security.

## 11. Rules that must stay true

1. **Deterministic.** The same project and time give the same frame. Don't use `Math.random`, `Date` or state left over from earlier frames in rendering or composing.
2. **Data only.** Projects and specs never carry scripts, HTML, file paths to run or remote URLs. Unknown fields are rejected.
3. **Offline.** No CDN, tracker, API key or model service. Libraries are bundled in `assets/vendor/`.
4. **`engine.js` stays free of the DOM**, so it can be tested in plain Node.
5. **Version 1 projects keep working.** A breaking format change needs a migration.

Limits enforced by the validator:

| Limit | Value |
| --- | --- |
| Canvas | 256–4096 px per side, 1–60 fps |
| Scenes | 1–60, each 0.1–600 s |
| Layers per scene | 400 |
| Keyframes | 2–100 per track, 20 tracks per layer |
| Group depth | 8 |
| 3D objects per `scene3d` layer | 40 |
| Path data | 30,000 characters |
| Assets | 100 per project, 160 million encoded characters in total |

## 12. Where to change things

| To change | Edit | Then run |
| --- | --- | --- |
| A layer type, field or limit | `src/engine/constants.js`, `validate-layer.js`, `render-svg.js`; `scripts/build/schema.cjs`; `references/scene-format.md` | `node scripts/build/schema.cjs`, `npm test` |
| A composer component | A file in `src/composer/components/` (`doc`, `params`, `build`) | `node scripts/compose.cjs --docs`, `npm test` |
| 3D, materials or layer stacking | `src/three/materials.js`, `src/three-renderer.js`, `src/compositor.js` | `npm run test:advanced` |
| A music style or sound effect | `src/soundtrack/styles.js` or `effects.js`, and the matching name list in `src/engine/constants.js` | `npm test` |
| The studio interface | `index.html`, `src/studio/`, `src/styles/` | `npm run test:browser` |
| The showcase stories | `scripts/build/showcase/stories/` | `npm run build:showcase`, `npm run test:showcase` |
| Video export | `scripts/render.cjs`, `scripts/lib/tools.cjs` | `npm test`, then render a short clip |
| The extension API | `src/extensions.js`, `scripts/extensions.cjs`, `docs/extensions/EXTENSIONS.md` | `npm test`, `npm run test:extensions` |
| Agent instructions | `agent/motion-forge/SKILL.md` (router), one file per job in `agent/motion-forge/skills/` | `npm test` |
| Bundled Three.js or Lucide | `package.json`, `scripts/build/vendor.cjs` | `npm run build:vendor`, `npm run test:advanced` |

[VERIFICATION.md](VERIFICATION.md) explains each test suite, and [CONTRIBUTING.md](../../CONTRIBUTING.md) covers how to submit a change.
