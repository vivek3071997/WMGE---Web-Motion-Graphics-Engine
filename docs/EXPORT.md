# Export and recording

## In the editor

**Project JSON** is the editable master: all scenes and embedded assets, including uploaded video. Keep it with your video project.

**SVG frame** preserves the vector scene content; raster images remain raster. WebGL effects and video layers require a composited PNG/video export. Text may depend on fonts installed on the receiving machine.

**PNG frame** exports the composited scene at the project's dimensions, without selection outlines or safe-area guides.

**Record scene** records the composited canvas in real time. Available formats are detected using `MediaRecorder.isTypeSupported`: WebM and, only when supported by the browser, genuine MP4. An unsupported MP4 is never a renamed WebM. Chrome/Edge are recommended. The recording bitrate is 1–100 Mbps (editor default 24 Mbps), with integer fps 1–60 and dimensions up to 4096 pixels per side. MP4 dimensions must be even.

Keep the tab visible: hiding it cancels recording. Cancelled or failed recordings are discarded, not downloaded as incomplete successes. Frame pacing uses an absolute clock, but browser encoding and frame delivery remain best effort; very slow painting fails explicitly. Use the CLI for deterministic frame sampling. Video codecs do not preserve scene transparency reliably; use an opaque scene background for normal video delivery.

**Sound in the editor:** when a project has a `soundtrack`, the **♪ Sound** toggle next to Loop plays it in sync with the preview, and **Record scene** includes it (WebM/Opus, or MP4/AAC where the browser supports it) from the matching point in the film. Audio embedded in uploaded video is not recorded.

## Deterministic CLI: frames, MP4 or WebM

Use Node 20 or newer. Install the optional render dependencies once:

```powershell
npm install
```

Chrome and FFmpeg are found automatically, so a fresh checkout renders with no flags. The browser comes from `--browser`, `BROWSER_PATH`, `motion.config.local.json`, Playwright's own Chromium (`npx playwright install chromium`, optional), then an installed Chrome, Edge or Chromium at the standard locations for macOS, Windows and Linux. FFmpeg comes from `--ffmpeg`, `FFMPEG_PATH`, `motion.config.local.json`, `PATH`, then Homebrew (`/opt/homebrew/bin`, `/usr/local/bin`), WinGet, Scoop, Chocolatey and `/usr/bin`. A config path can be per OS, so one git-ignored file works on every machine:

```json
{ "ffmpeg": { "darwin": "/opt/homebrew/bin/ffmpeg", "win32": "C:\\Tools\\ffmpeg\\bin\\ffmpeg.exe" },
  "browser": { "linux": "/usr/bin/chromium" } }
```

A configured path written for another OS (a `C:\\…` path on a Mac, for example) is skipped with a one-line warning. If nothing usable is found, the error is one line that names the problem and the fix.

Run these examples from the package folder. Paths with spaces must be quoted.

### PNG frames (no FFmpeg required)

```powershell
node scripts\render.cjs --project examples\pipeline.motion.json --scene pipeline --out "C:\Motion exports\pipeline frames" --fps 30 --width 1920 --height 1080
```

Without `--format`, `--out` is a new or empty directory. Existing files are never overwritten, and the renderer never deletes your frame folder. `--force` replaces a folder that holds only a previous render (`frame-*.png` and `render-manifest.json`); any other file stops the render. Files are named `frame-000000.png`, `frame-000001.png`, etc. `render-manifest.json` records dimensions, fps, scene boundaries, requested durations and rendered durations.

### MP4 / H.264

Install FFmpeg separately, including the `libx264` encoder, and put `ffmpeg.exe` on PATH or specify `--ffmpeg`:

```powershell
node scripts\render.cjs --project examples\pipeline.motion.json --scene pipeline --format mp4 --out "C:\Motion exports\pipeline.mp4" --fps 30 --width 3840 --height 2160 --crf 18 --preset slow --ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"
```

MP4 uses `libx264`, `yuv420p` and `+faststart`. Width and height must be even. `--crf` is an integer 0–51 (default 18; lower means higher quality/larger output). Allowed presets: `ultrafast`, `superfast`, `veryfast`, `faster`, `fast`, `medium` (default), `slow`, `slower`, `veryslow`.

### WebM / VP9, whole storyboard

```powershell
node scripts\render.cjs --project examples\systems-in-motion.motion.json --scene all --format webm --out "C:\Motion exports\storyboard.webm" --fps 30 --width 1920 --height 1080 --crf 30
```

WebM uses `libvpx-vp9` with constant-quality encoding. `--crf` is an integer 0–63 (default 30). `--preset` is MP4-only. Both formats use 4:2:0 color and do not preserve alpha; see the alpha formats below. Use even dimensions for maximum codec/player compatibility.

`--out` must end in the selected container extension and must not already exist, unless you pass `--force`: then the finished file replaces the old one in a single rename, only after a successful encode. Video export first samples all frames into a private, uniquely named `.motion-render-*` working directory beside the output. FFmpeg is launched directly with argument arrays, without a shell. Only a completed encode is published, using exclusive creation. The exact working directory is removed on success or error; user frame directories are never deleted. No video-side manifest is generated.

### Transparent overlays: ProRes 4444 or WebM with alpha

```powershell
node scripts\render.cjs --project lower-third.motion.json --format prores4444 --out lower-third.mov
node scripts\render.cjs --project lower-third.motion.json --format webm-alpha --out lower-third.webm
```

Both leave every scene background out (whatever its `background.type`), keep the alpha channel of each frame and encode in one step. `prores4444` writes a `.mov` (ProRes 4444, `yuva444p10le`, 16-bit alpha, PCM audio) that drops onto a Premiere, Resolve or Final Cut track with working transparency; `--crf` does not apply. `webm-alpha` writes VP9 `yuva420p` with alt-ref frames off (`--crf` 0–63), for browsers and OBS. Soft shadows and partly transparent layers keep their partial alpha.

### Approval stills (contact sheet)

```powershell
node scripts\render.cjs --project explainer.motion.json --stills
node scripts\render.cjs --project explainer.motion.json --stills --times 2.5,8 --out review\sheet.png
```

Writes one labelled PNG (`explainer.stills.png` next to the project by default): the mid-point and final hold of every scene, or the absolute times given with `--times`. Each frame is captioned with its time and scene name. Works for any `.motion.json`, including series projects; `compose.cjs --stills` does the same for motion specs.

### Batch: a whole folder or series

```powershell
node scripts\render.cjs --batch "C:\RAGE graphics" --jobs 2
node scripts\render.cjs --batch series --format prores4444 --out renders --force
```

Validates every `*.motion.json` in the folder (with its series style inlined), skips videos that are newer than both their project and its `style` file, renders the rest as parallel child processes (`--jobs`, default about a quarter of the CPU cores; `--workers` per clip) and prints a table:

```text
project          length  status       render  note
---------------  ------  -----------  ------  -------------------
mg01-intro       12.0s   up to date   -       mg01-intro.mp4
mg02-timeline    18.0s   re-rendered  41s     mg02-timeline.mp4
mg03-broken      -       invalid      -       scenes[0].layers[2].clipTo: must reference a rect, circle or path layer in this scene
```

Videos go next to each project, or into `--out`. `--force` re-renders everything. Invalid or failed projects don't stop the others; the command exits with status 1 if any had errors. Editing a shared `series.style.json` marks every clip that uses it as changed, so one batch run recolours a whole series.

### Sampling and browser selection

**Speed:** `--workers N` (1–16, default 1) renders interleaved frames in N independent browsers, and `--gpu on` uses hardware WebGL. Playwright's headless shell otherwise renders WebGL on the CPU, so 3D and effect scenes can be about 10× slower. Chromium falls back to software rendering when no GPU is usable. `compose.cjs` takes both settings from `motion.config.json` (`render.workers: "auto"`, `render.gpu: true`). Measured on a laptop with an Intel GPU, an 8 s 1080×1080 clip with 3D took 313 s on the CPU with 4 workers, and 49 s on the GPU with 4 workers. GPU pixels can differ slightly between machines.

`--scene all` (also the default) concatenates scenes in project order. A single ID renders only that scene. Each scene gets `ceil(duration × fps)` frames at `0, 1/fps, 2/fps, …`; its endpoint is not an extra frame. Non-frame-aligned durations round up by less than one frame. Async video seeking and compositing are awaited before each screenshot. The output viewport has no editor UI. Sampling is independent of render speed; visual repeatability still depends on the same browser, fonts, media decoders and graphics environment.

Integer fps must be 1–60; each dimension must be 256–4096, including 3840 × 2160 4K. Unspecified fps/dimensions use project values. Unknown/duplicate options and invalid numeric values are errors.

To force a particular browser:

```powershell
$env:BROWSER_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node scripts\render.cjs --project examples\pipeline.motion.json --out "C:\Motion exports\frames"
```

`--browser "C:\Program Files\Microsoft\Edge\Application\msedge.exe"` overrides `BROWSER_PATH`. Missing FFmpeg produces an actionable error before rendering; a missing encoder or failed encode reports FFmpeg's diagnostics. FFmpeg is not bundled.

## Soundtracks: music and sound effects

Sound is data. A project's optional `soundtrack` field (see [scene format](../references/scene-format.md#soundtrack)) is synthesised by `src/soundtrack.js`, which needs no dependencies and no network access. The output is deterministic: the same data always gives the same samples. **`render.cjs` muxes a project soundtrack automatically** whenever `--format` is set. When you render a single `--scene`, the audio starts at that scene's point in the film. Motion specs ([COMPOSER.md](../agent/motion-forge/COMPOSER.md)) fill in the soundtrack for you.

```json
"soundtrack": {
  "version": 1, "seed": 1212, "volume": 1, "fadeOut": 0.08,
  "music": [{ "from": 0.05, "to": 4, "style": "cinematic-tech", "role": "intro", "bpm": 106 },
            { "from": 4, "to": 9, "style": "cinematic-tech", "role": "drop", "bpm": 106, "energy": 1 }],
  "duck":  [{ "time": 3.5, "depth": 0.5, "length": 0.3 }],
  "cues":  [{ "time": 0.8, "sound": "jump" }, { "time": 3.5, "sound": "explosion", "gain": 1.2, "pan": 0 }]
}
```

| Field | Meaning |
| --- | --- |
| `music[]` | Music sections. `style` picks the music (below); without it a section is the original 8-bit chiptune groove. `role` shapes the arrangement: `intro` (pads, no drums), `build` (drums enter, filter opens, snare roll and riser into the next section), `main`, `drop` (full energy, boom and crash), `break` (drums out) or `outro` (held tonic chord, final hit, reverb tail). `to` is a musical cut; the reverb keeps ringing naturally. `bpm` 60–220, `transpose` −24..24 semitones, `energy` 0–1, `lead`/`bass`/`pad` level 0–2, `drums` boolean. |
| `bed` | Your own music file: `{ "name": "song.mp3", "gain": 0.9, "offset": 12.5, "from": 0, "fadeIn": 0.3, "fadeOut": 1.5 }`. `name` is a plain file name (no folders); the audio is never embedded. `render.cjs` looks for it in `--music-dir`, next to the project, then `assets/music-local/`; the studio asks you to load it in **♫ Music**. It joins the music bus, so `duck` applies to it. |
| `cues[]` | `time` in absolute video seconds, `sound` preset, optional `gain` 0–4, `pan` −1..1, `duration` (for sweeps), `note` (MIDI, for `chime`), `bus` `sfx`/`music` (music is ducked). |
| `duck[]` | Temporarily lowers the music under big hits. |
| `volume`, `fadeOut`, `seed`, `sampleRate` | Master level 0–1 (peak −1 dBFS at 1), end fade in seconds, random seed for noise, and 22050/44100/48000 Hz. |

Music styles (`node scripts/music.cjs styles`): `chiptune` (8-bit arcade), `cinematic-tech` (pulsing arps, pads, sub hits: product and tech launches), `synthwave` (gated drums, octave bass, supersaws: gaming, neon), `epic-trailer` (string ostinatos, braams, taiko: reveals, trailers), `corporate-uplift` (piano, marimba, claps: business, explainers), `lofi-chill` (swung drums, electric piano, vinyl: food, lifestyle), `ambient-calm` (pads, bells: wellness, beauty, travel), `edm-drop` (four-on-the-floor, pumping stabs: hype, celebrations), `hiphop-trap` (hat rolls, 808s: fashion, sport), `acoustic-warm` (strummed guitar, shaker: food, family, travel) and `data-minimal` (clean plucks and ticks under narration and numbers). All are synthesised locally and are royalty-free.

Sound presets: `whoosh`, `whooshUp`, `powerOn`, `gameStart`, `pop`, `click`, `jump`, `land`, `coin`, `bonk`, `failNotes`, `fall`, `glitch`, `explosion`, `tick`, `logoHit`, `chime`, `hum`, `arpRiser`, `drumFill`, `kick`, `snare`, `hat`. Unknown fields and sounds are rejected.

Cue times are absolute across the whole storyboard: add earlier scenes' durations to a scene-relative keyframe time. Derive cues from the same timing values as your keyframes so retiming stays synchronised.

### Music creator: suggestions that fit the clip

`src/music.js` reads a clip: its words (titles, labels, icons, names), visuals (3D, charts, connectors), pacing (cuts per minute), big hits (explosions, logo slams), palette and per-scene energy. It ranks the styles with reasons, and **arranges** the chosen one to the edit. Scenes become intro/build/main/drop/break/outro sections, the bpm is picked so cuts and hits land on beats, and the music stops dead on a late explosion and re-enters on the next cut. It also ranks your own licensed tracks. It measures each track's tempo, energy, brightness and drop, and starts the track so its drop lands on the clip's biggest moment.

```powershell
node scripts\music.cjs suggest clip.spec.json                          # ranked styles + reasons, and your library tracks
node scripts\music.cjs audition clip.spec.json --top 3                 # one WAV per suggestion (music + the clip's sound effects)
node scripts\music.cjs apply clip.spec.json --style auto --write       # or --style synthwave, --bpm 110, --transpose -2
node scripts\music.cjs apply clip.spec.json --track "my song.mp3" --write  # use your own track as the bed
node scripts\music.cjs index                                           # analyse assets\music-local (or a folder you name)
node scripts\compose.cjs clip.spec.json --format 16:9 --music auto --video          # choose and arrange music while rendering
node scripts\compose.cjs clip.spec.json --format 16:9 --music-file song.mp3 --video # or render with your track
```

In the studio, **♫ Music** shows the same analysis, the ranked styles with **▶ Preview** (the whole soundtrack from the playhead) and **Use this**, and an **Add audio files…** button that ranks your own tracks. Each suggestion also gives search terms for finding a similar licensed track. Only use music you have the rights to; the tool never downloads audio.

```powershell
node scripts\render.cjs --project intro.motion.json --format mp4 --out intro.mp4 --ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"   # soundtrack included
node scripts\soundtrack.cjs intro.motion.json intro.wav                                                                       # WAV only
node scripts\render.cjs --project intro.motion.json --format mp4 --out intro.mp4 --music-dir "C:\Music"                      # soundtrack with a bed file from C:\Music
node scripts\render.cjs --project intro.motion.json --format mp4 --out intro.mp4 --audio music.mp3                           # your own audio instead of the whole soundtrack
```

`--audio` (MP4 or WebM only) accepts `none` (silent), `.wav`, `.mp3`, `.m4a`, `.aac`, `.flac`, `.ogg` or `.opus`. Audio is encoded as AAC 256 kb/s (MP4) or Opus 192 kb/s (WebM) at 48 kHz. It is padded with silence or cut at the last frame, so the video length always defines the clip length. `scripts/soundtrack.cjs` also accepts a standalone sheet, which is the same object plus a `duration` in seconds.

### Motion specs and the game-intro generator

`node scripts/compose.cjs spec.json --format all --preview [--video]` compiles a motion spec to a project for each format. It also writes a 12-frame contact sheet and, with `--video`, an MP4 with sound. `scripts/build-game-intro.cjs` fills the [GAME CONVO spec](../examples/specs/game-convo.spec.json) with your title and colours. See [docs/intro-prompts/game-convo.md](intro-prompts/game-convo.md).

```powershell
node scripts\build-game-intro.cjs --title "GAME CONVO" --aspect 16:9 --out "C:\Motion exports\intro" --spec --video --ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"
```

Options: `--title` (1–24 characters: A–Z, 0–9 and `! ? - . & '`), `--aspect 9:16|16:9`, `--background`/`--console` `#RRGGBB`, `--seed`, `--name`, `--spec` (also write the editable spec) and `--video`. Existing files are never overwritten.

## Other encoding workflows

For transparent overlays, render PNG frames with a transparent scene background and encode using an alpha-capable codec supported by your editor, for example:

```powershell
ffmpeg -nostdin -n -framerate 30 -i "C:\Motion exports\overlay frames\frame-%06d.png" -an -c:v prores_ks -profile:v 4 -pix_fmt yuva444p10le "C:\Motion exports\overlay.mov"
```

Match `-framerate` to the frame manifest. `-n` refuses to overwrite an existing output. Check codec support in your video editor.

## Host shoot + graphics workflow

Agree on narration beats first. Author one scene per explanation, with lead-in, reveal and final hold. Export scenes under stable shot IDs. Keep timing, credits and asset rights beside the project. After the voice-over edit, adjust durations/keyframes and render exact frames. Add transitions, music, sound effects and final compositing in the main editor.

The renderer does not time-stretch narration or automatically synchronize speech. A longer `duration` extends the hold; it does not proportionally retime every animation. Changing aspect ratio does not redesign the layout.
