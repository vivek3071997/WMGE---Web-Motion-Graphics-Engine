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
npx playwright install chromium
```

Run these examples from the package folder. Paths with spaces must be quoted.

### PNG frames (no FFmpeg required)

```powershell
node scripts\render.cjs --project examples\pipeline.motion.json --scene pipeline --out "C:\Motion exports\pipeline frames" --fps 30 --width 1920 --height 1080
```

Without `--format`, `--out` is a new or empty directory. Existing files are never overwritten, and the renderer never deletes your frame folder. Files are named `frame-000000.png`, `frame-000001.png`, etc. `render-manifest.json` records dimensions, fps, scene boundaries, requested durations and rendered durations.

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

WebM uses `libvpx-vp9` with constant-quality encoding. `--crf` is an integer 0–63 (default 30). `--preset` is MP4-only. Both video formats use 4:2:0 color and do not preserve alpha. Use even dimensions for maximum codec/player compatibility.

`--out` must end in the selected container extension and must not already exist. Video export first samples all frames into a private, uniquely named `.motion-render-*` working directory beside the output. FFmpeg is launched directly with argument arrays, without a shell. Only a completed encode is published, using exclusive creation. The exact working directory is removed on success or error; user frame directories are never deleted. No video-side manifest is generated.

### Sampling and browser selection

**Speed:** `--workers N` (1–16, default 1) renders interleaved frames in N independent browsers, and `--gpu on` uses hardware WebGL. Playwright's headless shell otherwise renders WebGL on the CPU, so 3D and effect scenes can be about 10× slower. Chromium falls back to software rendering when no GPU is usable. `compose.cjs` takes both settings from `motion.config.json` (`render.workers: "auto"`, `render.gpu: true`). Measured on a laptop with an Intel GPU, an 8 s 1080×1080 clip with 3D took 313 s on the CPU with 4 workers, and 49 s on the GPU with 4 workers. GPU pixels can differ slightly between machines.

`--scene all` (also the default) concatenates scenes in project order. A single ID renders only that scene. Each scene gets `ceil(duration × fps)` frames at `0, 1/fps, 2/fps, …`; its endpoint is not an extra frame. Non-frame-aligned durations round up by less than one frame. Async video seeking and compositing are awaited before each screenshot. The output viewport has no editor UI. Sampling is independent of render speed; visual repeatability still depends on the same browser, fonts, media decoders and graphics environment.

Integer fps must be 1–60; each dimension must be 256–4096, including 3840 × 2160 4K. Unspecified fps/dimensions use project values. Unknown/duplicate options and invalid numeric values are errors.

Use a locally installed browser instead of Playwright's downloaded Chromium:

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
  "music": [{ "from": 0.5, "to": 2.85, "bpm": 120, "drums": true, "lead": 1, "bass": 1, "transpose": 0 }],
  "duck":  [{ "time": 3.5, "depth": 0.5, "length": 0.3 }],
  "cues":  [{ "time": 0.8, "sound": "jump" }, { "time": 3.5, "sound": "explosion", "gain": 1.2, "pan": 0 }]
}
```

| Field | Meaning |
| --- | --- |
| `music[]` | 8-bit chiptune sections (C–G–Am–F groove on a 16th-note grid). `to` is a hard musical cut with a 12 ms fade. `bpm` 60–220, `transpose` −24..24 semitones, `lead`/`bass` 0–2, `drums` boolean. |
| `cues[]` | `time` in absolute video seconds, `sound` preset, optional `gain` 0–4, `pan` −1..1, `duration` (for sweeps), `note` (MIDI, for `chime`), `bus` `sfx`/`music` (music is ducked). |
| `duck[]` | Temporarily lowers the music under big hits. |
| `volume`, `fadeOut`, `seed`, `sampleRate` | Master level 0–1 (peak −1 dBFS at 1), end fade in seconds, random seed for noise, and 22050/44100/48000 Hz. |

Sound presets: `whoosh`, `whooshUp`, `powerOn`, `gameStart`, `pop`, `click`, `jump`, `land`, `coin`, `bonk`, `failNotes`, `fall`, `glitch`, `explosion`, `tick`, `logoHit`, `chime`, `hum`, `arpRiser`, `drumFill`, `kick`, `snare`, `hat`. Unknown fields and sounds are rejected.

Cue times are absolute across the whole storyboard: add earlier scenes' durations to a scene-relative keyframe time. Derive cues from the same timing values as your keyframes so retiming stays synchronised.

```powershell
node scripts\render.cjs --project intro.motion.json --format mp4 --out intro.mp4 --ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"   # soundtrack included
node scripts\soundtrack.cjs intro.motion.json intro.wav                                                                       # WAV only
node scripts\render.cjs --project intro.motion.json --format mp4 --out intro.mp4 --audio music.mp3                           # your own audio instead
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
