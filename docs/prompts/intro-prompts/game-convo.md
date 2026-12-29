# GAME CONVO — 6-second arcade game intro (with sound)

Gallery demos: `game-convo` (16:9) and `game-convo-vertical` (9:16) in [examples/demos](../../../examples/demos/).
Both compile from one 1.3 KB **motion spec**, [examples/specs/game-convo.spec.json](../../../examples/specs/game-convo.spec.json)
([language reference](../../../agent/motion-forge/COMPOSER.md)), into roughly 380 KB projects with the synced soundtrack embedded.

## Reproduce or adapt it

```powershell
# Both formats + a 12-frame contact sheet each (no FFmpeg needed)
node scripts\compose.cjs examples\specs\game-convo.spec.json --format all --out "C:\Motion exports\intro" --preview

# Final MP4 with sound
node scripts\compose.cjs examples\specs\game-convo.spec.json --format 16:9 --out "C:\Motion exports\intro" --video --ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"

# Same intro with your own title and colours (also writes the editable spec)
node scripts\game-intro.cjs --title "PIXEL PARTY" --aspect 16:9 --background "#3b1fff" --console "#ff7a1a" --out "C:\Motion exports\party" --spec --video
```

In the studio, paste the spec into **AI workspace** and click Validate/Apply. The studio compiles it and plays it with
sound (the **♪ Sound** toggle), and **Record scene** includes the audio.

## The spec

The spec below is the whole clip. Every layer, keyframe and sound cue is derived from it.

```json
{
  "spec": 1, "name": "GAME CONVO – arcade game intro", "format": "9:16", "seed": 20261212,
  "@16:9": { "fit": 0.8 },
  "music": [{ "from": 0.5, "to": 2.85, "bpm": 120 }, { "from": 5.125, "to": 6, "bpm": 120 }],
  "scenes": [
    { "id": "console-game", "duration": 3.5, "background": { "type": "burst", "color": "#ff1f8e" },
      "camera": { "keys": [
          { "t": 0, "zoom": 1, "rotate": -4 },
          { "t": 0.75, "zoom": 1.75, "rotate": 0, "focus": [540, 730], "at": [540, 820], "@16:9": { "at": [960, 560] } },
          { "t": 3.5, "zoom": 1.85, "ease": "linear" }],
        "shakes": [{ "t": 2.85, "dur": 0.22, "amp": 9 }, { "t": 3.36, "dur": 0.2, "amp": 7 }] },
      "components": [{ "use": "device", "id": "console" }, { "use": "platformer", "in": "console" }] },
    { "id": "explode-title", "duration": 2.5, "background": { "type": "burst", "color": "#ff1f8e" },
      "camera": { "keys": [
          { "t": 0, "zoom": 1.85, "focus": [540, 730], "at": [540, 820], "@16:9": { "at": [960, 560] } },
          { "t": 0.08, "zoom": 2.1, "ease": "easeOut" },
          { "t": 0.9, "zoom": 1, "focus": [540, 960], "at": [540, 960], "@16:9": { "at": [960, 540] } },
          { "t": 2.5, "zoom": 1.05 }],
        "shakes": [{ "t": 0, "dur": 0.55, "amp": 42 }, { "t": 1.56, "dur": 0.18, "amp": 9 }] },
      "components": [
        { "use": "device", "id": "console", "powerOn": null, "explodeAt": 0 },
        { "use": "explosion", "at": 0, "source": "console" },
        { "use": "blockTitle", "text": "GAME CONVO", "at": 0.95, "@16:9": { "maxCell": 44, "maxWidth": 1500, "center": [540, 960] } }] }
  ]
}
```

## Original prompt

> Create a 6-second 3D animated gaming intro video in 9:16 vertical format.
>
> **VISUAL STYLE:**
> Use the first reference image for the main composition. A blue handheld gaming console floating at the center, against a vibrant hot-pink background with radial burst rays. Colorful, playful retro arcade-game aesthetic with smooth 3D animation, bold colors and soft shadows.
>
> **SCENE 1 (0–1.5 SEC):**
> Camera quickly zooms towards the handheld gaming console. Its screen lights up and a retro arcade game starts. Show a small pixelated 3D human-like game character running and jumping from one vertical pole to another. Each pole has a different height and distance.
>
> **SCENE 2 (1.5–3.5 SEC):**
> The character successfully jumps across a few poles, then attempts one final jump, misses the next pole and falls down. Make the falling animation funny and clearly visible inside the console screen, like a classic arcade game failure.
>
> **SCENE 3 (3.5–4.5 SEC):**
> The moment the character falls, the entire handheld gaming console suddenly explodes into colourful pixel particles, glowing geometric blocks and digital fragments. Add a quick camera shake, energetic zoom and a playful arcade-style explosion. Keep the explosion visually exciting, not realistic.
>
> **SCENE 4 (4.5–6 SEC):**
> The explosion particles dynamically assemble into a large, bold 3D title: **GAME CONVO**
>
> Use chunky retro arcade-inspired typography with vibrant purple, cyan, magenta and yellow colours, dark outlines and subtle 3D extrusion. Keep the title perfectly spelled, sharp and clearly readable in the centre. Finish with a quick neon glow and digital particle effect.
>
> **AUDIO & SOUND DESIGN:**
> - Energetic retro arcade gaming background music.
> - 8-bit electronic gaming beats.
> - Console power-on and game-start sounds.
> - Satisfying jumping and landing sounds.
> - Funny falling/failure arcade sound.
> - Powerful digital explosion sound.
> - Electronic whoosh and satisfying logo-reveal sound.
>
> Synchronize every sound effect precisely with the animation. Keep the background music energetic but balanced with crisp, satisfying ASMR-style sound effects.
>
> **IMPORTANT:**
> - Total video duration: EXACTLY 6 seconds.
> - Vertical 9:16 format.
> - Maintain the hot-pink radial burst background.
> - Keep the console as the main visual focus.
> - Gameplay must happen inside the console screen.
> - Fast-paced transitions, smooth animation and cinematic camera movement.
> - No dialogue, no voiceover, no extra text, no watermark.
> - Final title must read exactly "GAME CONVO".

Follow-up: *"make a landscape build 16:9"*. The `"@16:9"` overrides in the spec produce it from the same timings.

No reference image was supplied, so the console and layout follow the written description.

## How the brief maps to the spec

| Time | Spec (scene → component) | What happens | Sound cues (automatic) |
| --- | --- | --- | --- |
| 0–0.75 s | `console-game` camera keys 0→0.75 | Camera rig zooms 1→1.75× and levels from −4°; the console bobs with a soft drop shadow over rotating burst rays, glow and confetti | `whoosh` |
| 0.35–0.6 s | `device` (`powerOn: 0.35`) | Power LED on; a CRT line expands into a lit screen | `powerOn`, `gameStart` |
| 0.58–2.5 s | `platformer` in `console` | Pixel runner jumps poles of different heights and gaps; the A button presses on each jump; landing dust; coin | `pop`, `jump`, `land`, `coin` + `music[0]` |
| 2.85–3.42 s | `platformer` (`fail: true`), camera `shakes` | Final jump falls short: bonk spark, X eyes, a hang, then a spinning fall into the spike pit; last heart blinks; screen glitch | `bonk`, `failNotes`, `fall`, `glitch`; music cut at 2.85 |
| 3.5–4.4 s | `explode-title` → `device` (`explodeAt: 0`) + `explosion` | Console swells and vanishes; flash, shockwave rings, 34 console-coloured fragments, sparks and 28 real 3D cubes; camera punch to 2.1× then pull-out with heavy shake | `explosion` (music ducks) |
| 4.45–5.1 s | `blockTitle` (`at: 0.95`, from the explosion) | 146 pixel blocks fly in left to right and snap into **GAME CONVO** (5×7 block font, four colours, dark outline, two-step extrusion) | `arpRiser`, `drumFill`, `whooshUp`, one panned `tick` per block |
| 5.08–6 s | `blockTitle` finale | Slam pulse, cyan neon glow, slam ring, sparkles and rising digital bits; final hold | `logoHit`, `chime`s, `hum` + `music[1]` |

## Techniques the composer applies for you

- **Camera rig:** every component sits in one `cam` group. Its tracks are sampled per frame from the
  camera keys (`focus` held at stage point `at`, plus zoom and decaying shakes). The background rays take
  a reduced shake and a parallax zoom.
- **Design space:** layouts use the primary format's size (1080×1920 here). Another format only changes
  what its `"@16:9"` overrides say (camera base `fit`, the `at` points, title size and centre).
- **Character animation:** the runner's path, arcs and limb poses are sampled into linear keyframes (up to 100 per track).
- **Exact typography:** `blockTitle` builds square `rect` blocks from a 5×7 font, so it can only spell the exact
  text. The outline and extrusion are nested groups with hard offset shadows (`shadowBlur: 0.1`).
- **Sound sync:** each component emits cues from the same timing values as its keyframes into the
  project's embedded `soundtrack`, so retiming a component retimes its sound.
