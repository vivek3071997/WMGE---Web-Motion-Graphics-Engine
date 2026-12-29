# Scripts

Everyday commands sit directly in this folder. Everything else is grouped by purpose. Run any of them from the repo root with `node scripts/<name>`; those with an `npm run` name are listed with it.

## Commands

| File | What it does | Shortcut |
| --- | --- | --- |
| [compose.cjs](compose.cjs) | Turns a motion spec into a project, stills or a finished video | `npm run compose` |
| [render.cjs](render.cjs) | Renders a project to frames, MP4, WebM or MOV; renders whole folders | `npm run render` |
| [validate.cjs](validate.cjs) | Checks a project and explains any errors | `npm run validate` |
| [music.cjs](music.cjs) | Suggests, previews and applies music | `npm run music` |
| [soundtrack.cjs](soundtrack.cjs) | Saves a project's soundtrack as a WAV file | `npm run soundtrack` |
| [game-intro.cjs](game-intro.cjs) | Makes an arcade-style intro from a title | `npm run intro` |
| [embed-assets.cjs](embed-assets.cjs) | Embeds the images listed in a manifest into a project | |
| [extensions.cjs](extensions.cjs) | Installs, checks, previews and approves extensions | `npm run extensions` |
| [serve.cjs](serve.cjs) | Runs the studio on a local address | `npm start` |
| [connector.cjs](connector.cjs) | Lets remote Claude Code render clips | `npm run connector` |

## `illustrations/`: your own artwork

| File | What it does | Shortcut |
| --- | --- | --- |
| [import.cjs](illustrations/import.cjs) | Copies illustrations you downloaded into the local library | `npm run import:illustrations` |
| [index.cjs](illustrations/index.cjs) | Rebuilds the library's index | `npm run index:illustrations` |

## `build/`: rebuild generated files

Only needed when you change what these files are made from.

| File | Rebuilds | Shortcut |
| --- | --- | --- |
| [schema.cjs](build/schema.cjs) | `references/project.schema.json` | |
| [icons.cjs](build/icons.cjs) | `src/generated/icons.js` | |
| [vendor.cjs](build/vendor.cjs) | `src/generated/elements.js` and the bundled Three.js | `npm run build:vendor` |
| [catalog.cjs](build/catalog.cjs) | The 35-scene cookbook and its project | |
| [prompt-demos.cjs](build/prompt-demos.cjs) | The long demos and their prompts | `npm run prompt-demos` |
| [demos.cjs](build/demos.cjs) | The demo gallery's list, posters and videos | |
| [demo-video.cjs](build/demo-video.cjs) | The sample clip used in the cookbook | |
| [arm-architecture.cjs](build/arm-architecture.cjs) | The ARM architecture film | `npm run build:arm` |
| [image-logo.cjs](build/image-logo.cjs) | The logo animation example | `npm run build:logo` |
| [showcase.cjs](build/showcase.cjs) | The five showcase stories; their sources are in `build/showcase/` | `npm run build:showcase` |
| [preview-showcase.cjs](build/preview-showcase.cjs) | Checks the stories and redraws their preview pictures | `npm run test:showcase` |
| [screenshots.cjs](build/screenshots.cjs) | The README pictures in `docs/images/` | `npm run build:screenshots` |
| [render-showcase.cjs](build/render-showcase.cjs) | The stories' videos | |

## `lib/`: shared code, not commands

| File | What it holds |
| --- | --- |
| [tools.cjs](lib/tools.cjs) | Finds Chrome and FFmpeg, loads projects, draws contact sheets |
| [audio-io.cjs](lib/audio-io.cjs) | Reads audio files and the local music library |
