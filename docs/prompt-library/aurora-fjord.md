# AURORA FJORD / One day in sixty-four seconds

> A procedural scenery time-lapse: a fjord turns from star-lit night through mist, high summer and golden hour into a moving aurora. Sky colour, sun and moon arcs, parallax ridges, water, mist, birds, a sailing boat, chimney smoke and fireflies all run continuously across five scenes.

**64 s · 5 scenes · 1920×1080 · 30 fps · 1005 animated layers · music: Ambient calm** · demo: open **▶ Demos → AURORA FJORD / One day in sixty-four seconds** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

- Swap the place: rename the chapters and title, recolour the four colour-stop lists (sky top, horizon, ridges, sun) for a desert, a city skyline (replace ridge paths with skyline paths) or a tropical bay.
- Change the time span: keep five acts but re-time the stops (for example a single sunset in 30 s).
- Add your brand only in the end card; keep the landscape original.
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: `node scripts/build-prompt-demos.cjs --only aurora-fjord`, then `node scripts/compose.cjs examples/specs/aurora-fjord.spec.json --format 16:9 --stills` and `--video`.
- Re-fit the music after any timing change: `node scripts/music.cjs apply examples/specs/aurora-fjord.spec.json --style ambient-calm --write`.

## Copyable master prompt

Create **AURORA FJORD**, an original 64-second scenery time-lapse of a fictional Nordic fjord seen from one fixed vantage point, compressing one summer day into five continuous acts: night, blue hour and sunrise, high summer, golden hour and an aurora night. The camera never cuts away from the landscape; the passage of time is told entirely by light, colour and living details. Build the world as functions of global time (sky colours, sun and moon arcs, ridge drift, mist density) and sample them into every scene so nothing jumps at the cuts.

### Deliverable

- 64 seconds, 1920×1080 (16:9), 30 fps, 5 scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with `compose.cjs --video`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- Five scenes: 12 s + 13 s + 13 s + 13 s + 13 s. Each opens with a chapter label + local-hour counter and closes its title 0.4 s before the cut.
- The final 5 s carry the end card (brand, tagline, credit line) over the aurora with a still 1.5 s hold.
- No real place names, brands or people; this is an original landscape.

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
| `$background` | `#050b1a` | base under the sky bands |
| `$surface` | `#102038` | cards and shading |
| `$accent` | `#ffc46b` | progress rail, sun-warm highlights, end-card accent |
| `$secondary` | `#1de9b6` | aurora teal accents |
| `$text` | `#f5f7fb` | titles and counter |
| `$muted` | `#b0bec5` | chapter labels, subtitles |
| `$line` | `#37474f` | dividers |
| `$glow` | `#64ffda` | aurora glow |
| `$highlight` | `#ffab40` | golden-hour highlights |

### Typography and layout

- Chapter label: 24 px monospace, muted, top-left at (96, 70); scene title 64 px extra-bold at (96, 112) with a soft dark shadow; subtitle 28 px medium at (96, 200).
- Local hour counter: 52 px extra-bold, right-aligned at (1600, 66) counting through each act; 18 px mono caption “LOCAL HOUR”.
- Wordmark “AURORA FJORD” 22 px mono bottom-left; a 3 px progress rail across the bottom (96 → 1824 px) fills with the film.
- Keep text in the upper-left third over the darkest sky; a 0.18-opacity black vignette panel guarantees contrast at noon.

### Layer stack (back to front)

1. **Sky bands ×14** — full-width 54 px bands forming a vertical gradient between the global sky-top and horizon colours; every band's fill is keyframed every ~0.5 s
2. **Stars ×90 + shooting stars** — white dots twinkling on individual sine phases, faded by a night factor; two meteors per night act draw across the sky
3. **Aurora curtains ×3** — green / cyan / violet wavy ribbons that breathe (opacity, x sway, scale) only in the last act
4. **Moon + halo** — follows a setting arc in the first act and a rising arc in the last
5. **Sun rays, glow, disc, light shafts ×5** — the sun rises at 14 s, arcs over the fjord and sets at 50 s; its colour runs orange → cream → amber → red; light shafts appear at sunrise and golden hour
6. **Clouds ×6** — drift right at individual speeds and take the horizon colour
7. **Far ridge, middle ridge, near cliffs** — procedural ridgelines drifting at 2.4 / 4.8 / 7.2 px per second (parallax) and recoloured by the hour
8. **Cabin (walls, roof, lit window, chimney smoke ×6)** — on the near cliff; the window glows at night, smoke puffs rise and spread on a loop
9. **Fjord water (effect: water)** — procedural ripples across the lower third, tinted per act
10. **Light reflection on water** — a soft column under the sun or moon that shimmers
11. **Mist bank (effect: gas)** — thickest at blue hour, thin at noon
12. **Sailing boat (sail, hull, lantern) + wake rings ×3** — crosses the fjord over the whole film, bobbing and rolling; the lantern lights at night; wake rings expand and fade
13. **Sea birds ×7** — by day only; cross the frame with wing-beat rotation and bobbing
14. **Fireflies ×24** — golden hour and aurora; wander on Lissajous paths and pulse
15. **Typography + rails** — chapter label, title, subtitle, hour counter, wordmark, progress rail, end card

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
| 1 | Night watch | 00:00–00:12 (12 s) | 179 | Stars twinkle, a meteor at 2.2 s and 7.4 s, the moon sets, the cabin window glows, the boat's lantern starts its crossing. |
| 2 | Blue hour to sunrise | 00:12–00:25 (13 s) | 194 | Blue hour: sky warms band by band, mist peaks, the sun breaks the ridge at ~16 s with light shafts and a two-note chime. |
| 3 | High summer day | 00:25–00:38 (13 s) | 124 | High noon: deep blue sky, crisp ridges, sea birds cross, the boat reaches mid-fjord, reflection column directly under the sun. |
| 4 | Golden hour | 00:38–00:51 (13 s) | 249 | Golden hour: sun slides west, ridges turn mauve, shafts return, fireflies wake, the sky reddens towards dusk. |
| 5 | Aurora night | 00:51–01:04 (13 s) | 259 | Aurora: stars return, the moon rises, three aurora curtains ripple with a low hum; end card at 59 s. |

### Camera, motion and easing

- No camera moves: the vantage point is locked so the time-lapse reads. Depth comes from parallax drift (far 2.4, middle 4.8, near 7.2 px/s).
- Every continuous property (sky, sun, moon, ridges, mist) is sampled from the same global function at ~0.5 s steps, so values are identical across scene cuts.
- Text enters with rise 0.9 s easeOut, exits with a 0.5 s fade 0.4 s before each cut; nothing else hard-cuts.
- Use loops only for cyclic micro-motion (smoke, wake rings); everything else is time-driven.

### Sound and music

- Music: **Ambient calm** (Slow evolving pads, soft bells and a warm sub. Wellness, skincare, travel moods, meditation.) arranged to the edit: intro 0.05–12 s @ 60 bpm · main 12–32 s @ 60 bpm · build 32–38 s @ 60 bpm · drop 38–51 s @ 60 bpm · outro 51–64 s @ 60 bpm.
- A whoosh (gain 0.35) on each cut, star chimes on the meteors, a rising two-note chime at sunrise (16 s) and a low hum under the aurora (53 s).
- Keep music calm and spacious; no drums until (and unless) the user asks for more energy.
- Sound-effect cues (absolute seconds): chime 2.2, chime 7.4, whoosh 12, chime 16, chime 16.6, whoosh 25, whoosh 38, whoosh 51, hum 53, chime 55, logoHit 58.98, chime 59.25, chime 59.26, chime 59.33, whoosh 59.45, chime 59.47, chime 59.56, chime 59.63, chime 59.71, chime 59.72, chime 59.85, chime 59.89, whoosh 60.15.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.


## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

#### 00:00–00:01 · scene 1 “Night watch” (local 0–1 s) · 155 layers animating in 19 families

1. **Scene title** · text “The fjord sleeps.” — y 144 px → 117 px; opacity 0 → 0.83
2. **Chimney smoke** ×2 · circle — x 86 px → 82.45 px; y 6 px → -8.16 px; scale 0.6 → 0.82; opacity 0 → 0.44
3. **Chapter label** · text “00:40 · NIGHT WATCH” — opacity 0 → 1
4. **Glitter path** ×10 · rect — x 1352 px → 1338 px; opacity 0.4 → 0.77
5. **Cloud** ×6 · path — x 666 px → 684 px; fill #7a8495 → #7a8496
6. **Wake ring** ×3 (1 moving) · circle — scale 0.3 → 0.85; opacity 0.6 → 0.43
7. **Moon** · circle — x 1357 px → 1343 px; y 167 px → 174 px
8. **Moon halo** · circle — x 1285 px → 1271 px; y 95 px → 102 px
9. **Star** ×90 · circle — opacity 0.45 → 0.98
10. **Near cliffs** · path — x -300 px → -293 px; fill #060d1d → #060d1d
11. **Middle ridge** · path — x -300 px → -295 px; fill #0a142a → #0a152b
12. **Water glint** ×16 · rect — x 1497 px → 1505 px; opacity 0.03 → 0.08
13. **Far ridge** · path — x -300 px → -298 px; fill #0e1a33 → #0f1b34
14. **Mist bank** ×5 · circle — x 1066 px → 1074 px
15. **Cabin** · group — x 1100 px → 1107 px
16. **Sailing boat** · group — y 800 px → 805 px; rotation 0° → 2.09°
17. **Fjord water** · rect — fill #0a1831 → #0a1831
18. **Sky band** ×14 · rect — fill #050b1a → #050b1b
19. **Lit window** · rect — opacity 0.93 → 0.98
20. **Music** — Ambient calm, intro section at 60 bpm, beats 0–0 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:01–00:02 · scene 1 “Night watch” (local 1–2 s) · 159 layers animating in 19 families

1. **Chimney smoke** ×4 · circle — x 82.45 px → 63.08 px; y -8.16 px → -85.53 px; scale 0.82 → 2.02; opacity 0.44 → 0.18
2. **Scene subtitle** · text “Stars wheel over still water; one lantern is sti” — y 232 px → 200 px; opacity 0 → 1
3. **Wake ring** ×3 · circle — scale 0.85 → 2.16; opacity 0.43 → 0.01
4. **Moon** · circle — x 1343 px → 1329 px; y 174 px → 193 px
5. **Moon halo** · circle — x 1271 px → 1257 px; y 102 px → 121 px
6. **Glitter path** ×10 · rect — x 1341 px → 1327 px; opacity 0.43 → 0.77
7. **Cloud** ×6 · path — x 684 px → 701 px; fill #7a8496 → #7b8597
8. **Star** ×90 · circle — opacity 0.47 → 0.96
9. **Near cliffs** · path — x -293 px → -286 px; fill #060d1d → #070e1f
10. **Water glint** ×16 · rect — x 1067 px → 1076 px; opacity 0.07 → 0.15
11. **Middle ridge** · path — x -295 px → -290 px; fill #0a152b → #0c162e
12. **Scene title** · text “The fjord sleeps.” — y 117 px → 112 px; opacity 0.83 → 1
13. **Far ridge** · path — x -298 px → -295 px; fill #0f1b34 → #121e38
14. **Mist bank** ×5 · circle — x 1074 px → 1081 px
15. **Cabin** · group — x 1107 px → 1114 px
16. **Sailing boat** · group — y 805 px → 800 px; rotation 2.09° → 1.09°
17. **Fjord water** · rect — fill #0a1831 → #0b1932
18. **Sky band** ×14 · rect — fill #050b1b → #060c1c
19. **Lit window** · rect — opacity oscillates around 0.87
20. **Music** — Ambient calm, intro section at 60 bpm, beats 1–1 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:02–00:03 · scene 1 “Night watch” (local 2–3 s) · 161 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 90.46 px → 123 px; y -4.32 px → -78.89 px; scale 0.76 → 1.92; opacity 0.45 → 0.22
2. **Wake ring** ×3 · circle — scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Shooting star** · line — opacity oscillates around 0.97; draw progress 0 → 1
4. **Moon** · circle — x 1329 px → 1316 px; y 193 px → 224 px
5. **Moon halo** · circle — x 1257 px → 1244 px; y 121 px → 152 px
6. **Cloud** ×6 · path — x 701 px → 718 px; fill #7b8597 → #7c8598
7. **Glitter path** ×10 · rect — x 1327 px → 1313 px; opacity 0.77 → 0.49
8. **Star** ×90 · circle — opacity 0.97 → 0.51
9. **Near cliffs** · path — x -286 px → -278 px; fill #070e1f → #091022
10. **Water glint** ×16 · rect — x 769 px → 778 px; opacity 0.11 → 0.03
11. **Middle ridge** · path — x -290 px → -286 px; fill #0c162e → #0f1931
12. **Far ridge** · path — x -295 px → -293 px; fill #121e38 → #15213d
13. **Mist bank** ×5 · circle — x 1081 px → 1089 px
14. **Cabin** · group — x 1114 px → 1122 px
15. **Sailing boat** · group — y 800 px → 795 px; rotation 1.09° → -1.46°
16. **Fjord water** · rect — fill #0b1932 → #0c1a34
17. **Sky band** ×14 · rect — fill #060c1c → #060d1f
18. **Lit window** · rect — opacity 0.97 → 0.92
19. **Local hour counter** · counter — draw progress 0.02 → 0.06
20. **Music** — Ambient calm, intro section at 60 bpm, beats 2–2 of the section
21. **Sound effects** — chime @2.2s

#### 00:03–00:04 · scene 1 “Night watch” (local 3–4 s) · 160 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 56.98 px → 84.18 px; y -110 px → -1.25 px; scale 2.4 → 0.71; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — scale 2.2 → 0.58; opacity 0 → 0.51
3. **Moon** · circle — x 1316 px → 1302 px; y 224 px → 263 px
4. **Moon halo** · circle — x 1244 px → 1230 px; y 152 px → 191 px
5. **Cloud** ×6 · path — x 718 px → 735 px; fill #7c8598 → #7d869a
6. **Glitter path** ×10 · rect — x 1310 px → 1297 px; opacity 0.44 → 0.73
7. **Near cliffs** · path — x -278 px → -271 px; fill #091022 → #0b1224
8. **Star** ×90 · circle — opacity 0.51 → 0.94
9. **Water glint** ×16 · rect — x 898 px → 907 px; opacity 0.14 → 0.05
10. **Middle ridge** · path — x -286 px → -281 px; fill #0f1931 → #121c37
11. **Far ridge** · path — x -293 px → -290 px; fill #15213d → #1a2743
12. **Mist bank** ×5 · circle — x 1089 px → 1096 px
13. **Cabin** · group — x 1122 px → 1129 px
14. **Fjord water** · rect — fill #0c1a34 → #0d1b36
15. **Sky band** ×14 · rect — fill #060d1f → #070e22
16. **Sailing boat** · group — y 795 px → 801 px
17. **Local hour counter** · counter — draw progress 0.06 → 0.15
18. **Lit window** · rect — opacity 0.92 → 0.89
19. **Music** — Ambient calm, intro section at 60 bpm, beats 3–3 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:04–00:05 · scene 1 “Night watch” (local 4–5 s) · 160 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 136 px → 88.1 px; y -110 px → 1.14 px; scale 2.39 → 0.68; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Moon** · circle — x 1302 px → 1288 px; y 263 px → 309 px
4. **Moon halo** · circle — x 1230 px → 1216 px; y 191 px → 237 px
5. **Cloud** ×6 · path — x 735 px → 753 px; fill #7d869a → #7e889d
6. **Glitter path** ×10 · rect — x 1297 px → 1283 px; opacity 0.73 → 0.54
7. **Near cliffs** · path — x -271 px → -264 px; fill #0b1224 → #0d1428
8. **Star** ×90 · circle — opacity 0.94 → 0.52
9. **Water glint** ×16 (15 moving) · rect — x 579 px → 571 px; opacity 0.12 → 0.03
10. **Middle ridge** · path — x -281 px → -276 px; fill #121c37 → #16213d
11. **Far ridge** · path — x -290 px → -288 px; fill #1a2743 → #202d4b
12. **Mist bank** ×5 · circle — x 1096 px → 1104 px
13. **Cabin** · group — x 1129 px → 1136 px
14. **Sailing boat** · group — y 801 px → 805 px; rotation -1.84° → 0.45°
15. **Fjord water** · rect — fill #0d1b36 → #0e1c38
16. **Sky band** ×14 · rect — fill #070e22 → #081025
17. **Local hour counter** · counter — draw progress 0.15 → 0.29
18. **Progress rail** · line — draw progress 0.03 → 0.05
19. **Lit window** · rect — opacity 0.89 → 0.92
20. **Music** — Ambient calm, intro section at 60 bpm, beats 4–4 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:05–00:06 · scene 1 “Night watch” (local 5–6 s) · 161 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 124 px → 87 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Moon** · circle — x 1288 px → 1275 px; y 309 px → 360 px
4. **Moon halo** · circle — x 1216 px → 1203 px; y 237 px → 288 px
5. **Cloud** ×6 · path — x 753 px → 770 px; fill #7e889d → #7f899f
6. **Glitter path** ×10 · rect — x 1303 px → 1289 px; opacity 0.68 → 0.54
7. **Near cliffs** · path — x -264 px → -257 px; fill #0d1428 → #0f172c
8. **Star** ×90 · circle — opacity 0.94 → 0.53
9. **Water glint** ×16 · rect — x 82.06 px → 73.29 px; opacity 0.13 → 0.03
10. **Middle ridge** · path — x -276 px → -271 px; fill #16213d → #1a2543
11. **Far ridge** · path — x -288 px → -286 px; fill #202d4b → #273454
12. **Mist bank** ×5 · circle — x 1104 px → 1111 px
13. **Cabin** · group — x 1136 px → 1143 px
14. **Sailing boat** · group — y 805 px → 799 px; rotation 0.45° → 2.07°
15. **Local hour counter** · counter — draw progress 0.29 → 0.5
16. **Fjord water** · rect — fill #0e1c38 → #0f1d3a
17. **Sky band** ×14 · rect — fill #081025 → #081128
18. **Progress rail** · line — draw progress 0.05 → 0.09
19. **Lit window** · rect — opacity 0.92 → 0.94
20. **Music** — Ambient calm, intro section at 60 bpm, beats 5–5 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:06–00:07 · scene 1 “Night watch” (local 6–7 s) · 161 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 57.17 px → 85.23 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Moon** · circle — x 1275 px → 1261 px; y 360 px → 415 px
4. **Moon halo** · circle — x 1203 px → 1189 px; y 288 px → 343 px
5. **Cloud** ×6 · path — x 770 px → 787 px; fill #7f899f → #8089a1
6. **Glitter path** ×10 · rect — x 1286 px → 1272 px; opacity 0.5 → 0.72
7. **Near cliffs** · path — x -257 px → -250 px; fill #0f172c → #111a30
8. **Star** ×90 · circle — opacity 0.53 → 0.94
9. **Water glint** ×16 · rect — x 1609 px → 1618 px; opacity 0.03 → 0.12
10. **Middle ridge** · path — x -271 px → -266 px; fill #1a2543 → #1e2a4a
11. **Far ridge** · path — x -286 px → -283 px; fill #273454 → #2d3a5d
12. **Mist bank** ×5 · circle — x 1111 px → 1119 px
13. **Cabin** · group — x 1143 px → 1150 px
14. **Local hour counter** · counter — draw progress 0.5 → 0.71
15. **Fjord water** · rect — fill #0f1d3a → #101e3c
16. **Sky band** ×14 · rect — fill #081128 → #09122b
17. **Sailing boat** · group — y 799 px → 796 px; rotation 2.07° → 0.67°
18. **Progress rail** · line — draw progress 0.09 → 0.13
19. **Lit window** · rect — opacity oscillates around 0.91
20. **Music** — Ambient calm, intro section at 60 bpm, beats 6–6 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:07–00:08 · scene 1 “Night watch” (local 7–8 s) · 162 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 135 px → 86.76 px; y -108 px → 4.23 px; scale 2.37 → 0.63; opacity 0.01 → 0.44
2. **Moon** · circle — x 1261 px → 1247 px; y 415 px → 472 px
3. **Moon halo** · circle — x 1189 px → 1175 px; y 343 px → 400 px
4. **Wake ring** ×3 · circle — scale 2.2 → 0.58; opacity 0 → 0.51
5. **Shooting star** · line — opacity 0 → 0.26; draw progress 0 → 1
6. **Cloud** ×6 · path — x 787 px → 805 px; fill #8089a1 → #818aa3
7. **Glitter path** ×10 · rect — x 1255 px → 1242 px; opacity 0.72 → 0.43
8. **Near cliffs** · path — x -250 px → -242 px; fill #111a30 → #141c35
9. **Star** ×90 · circle — opacity 0.93 → 0.51
10. **Middle ridge** · path — x -266 px → -262 px; fill #1e2a4a → #232f51
11. **Water glint** ×16 · rect — x 1514 px → 1506 px; opacity 0.1 → 0.15
12. **Far ridge** · path — x -283 px → -281 px; fill #2d3a5d → #354266
13. **Sailing boat** · group — y 796 px → 801 px; rotation 0.67° → -1.72°
14. **Mist bank** ×5 · circle — x 1119 px → 1126 px
15. **Cabin** · group — x 1150 px → 1158 px
16. **Fjord water** · rect — fill #101e3c → #101e3e
17. **Sky band** ×14 · rect — fill #09122b → #09132d
18. **Local hour counter** · counter — draw progress 0.71 → 0.85
19. **Lit window** · rect — opacity 0.93 → 0.9
20. **Progress rail** · line — draw progress 0.13 → 0.16
21. **Music** — Ambient calm, intro section at 60 bpm, beats 7–7 of the section
22. **Sound effects** — chime @7.4s

#### 00:08–00:09 · scene 1 “Night watch” (local 8–9 s) · 161 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 123 px → 86.3 px; y -107 px → 5.09 px; scale 2.35 → 0.61; opacity 0.02 → 0.38
2. **Moon** · circle — x 1247 px → 1233 px; y 472 px → 529 px
3. **Moon halo** · circle — x 1175 px → 1161 px; y 400 px → 457 px
4. **Wake ring** ×3 · circle — scale 1.92 → 0.3; opacity 0.09 → 0.6
5. **Cloud** ×6 · path — x 805 px → 822 px; fill #818aa3 → #818aa4
6. **Glitter path** ×10 · rect — x 1245 px → 1231 px; opacity 0.49 → 0.75
7. **Near cliffs** · path — x -242 px → -235 px; fill #141c35 → #161f39
8. **Star** ×90 · circle — opacity 0.51 → 0.94
9. **Water glint** ×16 · rect — x 773 px → 765 px; opacity 0.05 → 0.14
10. **Middle ridge** · path — x -262 px → -257 px; fill #232f51 → #273458
11. **Far ridge** · path — x -281 px → -278 px; fill #354266 → #3b4970
12. **Shooting star** · line — opacity 0.26 → 0
13. **Mist bank** ×5 · circle — x 1126 px → 1134 px
14. **Cabin** · group — x 1158 px → 1165 px
15. **Fjord water** · rect — fill #101e3e → #121f3f
16. **Sky band** ×14 · rect — fill #09132d → #0a142f
17. **Sailing boat** · group — y 801 px → 805 px
18. **Local hour counter** · counter — draw progress 0.85 → 0.94
19. **Lit window** · rect — opacity oscillates around 0.96
20. **Music** — Ambient calm, intro section at 60 bpm, beats 8–8 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:09–00:10 · scene 1 “Night watch” (local 9–10 s) · 157 layers animating in 17 families

1. **Chimney smoke** ×6 · circle — x 31.89 px → 81.94 px; y -110 px → -2.7 px; scale 2.4 → 0.73; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Moon halo** · circle — x 1161 px → 1148 px; y 457 px → 512 px
4. **Moon** · circle — x 1233 px → 1220 px; y 529 px → 584 px
5. **Cloud** ×6 · path — x 822 px → 839 px; fill #818aa4 → #848ca4
6. **Glitter path** ×10 · rect — x 1231 px → 1217 px; opacity 0.75 → 0.48
7. **Star** ×90 · circle — opacity 0.94 → 0.49
8. **Near cliffs** · path — x -235 px → -228 px; fill #161f39 → #19223d
9. **Water glint** ×16 (14 moving) · rect — x 425 px → 416 px; opacity 0.04 → 0.13
10. **Middle ridge** · path — x -257 px → -252 px; fill #273458 → #2b395f
11. **Far ridge** · path — x -278 px → -276 px; fill #3b4970 → #435179
12. **Sailing boat** · group — y 805 px → 799 px; rotation -1.61° → 0.89°
13. **Mist bank** ×5 · circle — x 1134 px → 1141 px
14. **Cabin** · group — x 1165 px → 1172 px
15. **Sky band** ×14 · rect — fill #0a142f → #0a1430
16. **Local hour counter** · counter — draw progress 0.94 → 0.98
17. **Lit window** · rect — opacity 0.89 → 0.93
18. **Music** — Ambient calm, intro section at 60 bpm, beats 9–9 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:10–00:11 · scene 1 “Night watch” (local 10–11 s) · 159 layers animating in 17 families

1. **Chimney smoke** ×6 · circle — x 134 px → 86.17 px; y -105 px → 5.62 px; scale 2.32 → 0.61; opacity 0.04 → 0.23
2. **Wake ring** ×3 · circle — x 230 px → 232 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Moon** · circle — x 1220 px → 1206 px; y 584 px → 635 px
4. **Moon halo** · circle — x 1148 px → 1134 px; y 512 px → 563 px
5. **Glitter path** ×10 · rect — x 1214 px → 1200 px; opacity 0.74 → 0.38
6. **Cloud** ×6 · path — x 839 px → 857 px; fill #848ca4 → #8f90a4
7. **Star** ×90 · circle — opacity 0.49 → 0.98
8. **Near cliffs** · path — x -228 px → -221 px; fill #19223d → #1c2542
9. **Water glint** ×16 · rect — x 581 px → 590 px; opacity 0.06 → 0.14
10. **Middle ridge** · path — x -252 px → -247 px; fill #2b395f → #303e65
11. **Far ridge** · path — x -276 px → -274 px; fill #435179 → #495782
12. **Mist bank** ×5 · circle — x 1141 px → 1149 px
13. **Cabin** · group — x 1172 px → 1179 px
14. **Sailing boat** · group — x 260 px → 262 px; y 799 px → 795 px; rotation 0.89° → 2.14°
15. **Fjord water** · rect — fill #121f3f → #1e243f
16. **Sky band** ×14 · rect — fill #0a1430 → #0c1735
17. **Lit window** · rect — opacity 0.93 → 0.99
18. **Music** — Ambient calm, intro section at 60 bpm, beats 10–10 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:11–00:12 · scene 1 “Night watch” (local 11–12 s) · 161 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 128 px → 88.15 px; y -110 px → 0.05 px; scale 2.4 → 0.69; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 232 px → 236 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Moon** · circle — x 1206 px → 1192 px; y 635 px → 682 px
4. **Moon halo** · circle — x 1134 px → 1120 px; y 563 px → 610 px
5. **Scene subtitle** · text “Stars wheel over still water; one lantern is sti” — opacity 1 → 0
6. **Scene title** · text “The fjord sleeps.” — opacity 1 → 0
7. **Cloud** ×6 · path — x 857 px → 874 px; fill #8f90a4 → #ab9da5
8. **Glitter path** ×10 · rect — x 1200 px → 1187 px; opacity 0.38 → 0.66
9. **Star** ×90 · circle — opacity 0.98 → 0.45
10. **Near cliffs** · path — x -221 px → -214 px; fill #1c2542 → #1e2746
11. **Sailing boat** · group — x 262 px → 266 px; y 795 px → 802 px; rotation 2.14° → 0.24°
12. **Water glint** ×16 · rect — x 907 px → 916 px; opacity 0.03 → 0.14
13. **Middle ridge** · path — x -247 px → -242 px; fill #303e65 → #33426c
14. **Far ridge** · path — x -274 px → -271 px; fill #495782 → #4f5e8a
15. **Mist bank** ×5 · circle — x 1149 px → 1156 px
16. **Cabin** · group — x 1179 px → 1186 px
17. **Fjord water** · rect — fill #1e243f → #3b3240
18. **Sky band** ×14 · rect — fill #0c1735 → #121f43
19. **Lit window** · rect — opacity oscillates around 0.86
20. **Music** — Ambient calm, intro section at 60 bpm, beats 11–11 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:12–00:13 · scene 2 “Blue hour to sunrise” (local 0–1 s) · 167 layers animating in 23 families

1. **Sea bird** ×7 · path — x -190 px → -115 px; y 305 px → 311 px; rotation -7.99° → 7°
2. **Moon** · circle — x 1192 px → 1178 px; y 682 px → 721 px; opacity 1 → 0.89
3. **Moon halo** · circle — x 1120 px → 1106 px; y 610 px → 649 px
4. **Scene title** · text “Light arrives first on the water.” — y 144 px → 117 px; opacity 0 → 0.83
5. **Sun** · circle — x 1500 px → 1470 px; opacity 0 → 0.11; fill #ff7a3d → #ff7a3d
6. **Chimney smoke** ×2 · circle — x 86 px → 82.45 px; y 6 px → -8.16 px; scale 0.6 → 0.82; opacity 0 → 0.44
7. **Sun glow** · circle — x 1370 px → 1340 px; opacity 0 → 0.02; fill #ff7a3d → #ff7a3d
8. **Chapter label** · text “05:10 · BLUE HOUR” — opacity 0 → 1
9. **Wake ring** ×3 · circle — x 236 px → 243 px; scale 0.3 → 0.85; opacity 0.6 → 0.43
10. **Cloud** ×6 · path — x 874 px → 891 px; opacity 0.35 → 0.4; fill #ab9da5 → #ceaca5
11. **Glitter path** ×10 · rect — x 1178 px → 1164 px; opacity 0.39 → 0.7
12. **Star** ×90 · circle — opacity 1 → 0.42
13. **Near cliffs** · path — x -214 px → -206 px; fill #1e2746 → #1f2949
14. **Sailing boat** · group — x 266 px → 273 px; y 802 px → 805 px; rotation 0.24° → -2.01°
15. **Water glint** ×16 · rect — x 1618 px → 1610 px; opacity 0.14 → 0.04
16. **Middle ridge** · path — x -242 px → -238 px; fill #33426c → #364571
17. **Far ridge** · path — x -271 px → -269 px; fill #4f5e8a → #546390
18. **Mist bank** ×5 · circle — x 1156 px → 1164 px
19. **Cabin** · group — x 1186 px → 1194 px
20. **Fjord water** · rect — fill #3b3240 → #5e4141
21. **Sky band** ×14 · rect — fill #121f43 → #1a2a55
22. **Lit window** · rect — opacity 0.98 → 0.84
23. **Boat lantern** · circle — opacity 1 → 0.92
24. **Music** — Ambient calm, main section at 60 bpm, beats 1–1 of the section
25. **Sound effects** — whoosh @12s

#### 00:13–00:14 · scene 2 “Blue hour to sunrise” (local 1–2 s) · 170 layers animating in 24 families

1. **Chimney smoke** ×4 · circle — x 82.45 px → 63.08 px; y -8.16 px → -85.53 px; scale 0.82 → 2.02; opacity 0.44 → 0.18
2. **Sea bird** ×7 · path — x -115 px → -39.86 px; y 311 px → 324 px; rotation 7° → -5.07°
3. **Wake ring** ×3 · circle — x 243 px → 253 px; scale 0.85 → 2.16; opacity 0.43 → 0.01
4. **Scene subtitle** · text “Mist lifts off the fjord as the sun clears the r” — y 232 px → 200 px; opacity 0 → 1
5. **Moon** · circle — x 1178 px → 1165 px; y 721 px → 751 px; opacity 0.89 → 0.65
6. **Sun** · circle — x 1470 px → 1440 px; y 700 px → 697 px; opacity 0.11 → 0.35; fill #ff7a3d → #ff7b3e
7. **Moon halo** · circle — x 1106 px → 1093 px; y 649 px → 679 px; opacity 0.11 → 0.08
8. **Sun glow** · circle — x 1340 px → 1310 px; y 570 px → 567 px; opacity 0.02 → 0.08; fill #ff7a3d → #ff7b3e
9. **Sun rays** · path — x 1270 px → 1240 px; y 500 px → 497 px; rotation 78° → 84°; opacity 0.02 → 0.06
10. **Cloud** ×6 · path — x 891 px → 909 px; opacity 0.4 → 0.51; fill #ceaca5 → #e9b8a6
11. **Glitter path** ×10 · rect — x 1176 px → 1162 px; opacity 0.41 → 0.77
12. **Sailing boat** · group — x 273 px → 283 px; y 805 px → 798 px; rotation -2.01° → -1.28°
13. **Star** ×90 · circle — opacity 0.87 → 0.32
14. **Near cliffs** · path — x -206 px → -199 px; fill #1f2949 → #212b4b
15. **Water glint** ×16 · rect — x 1137 px → 1129 px; opacity 0.04 → 0.19
16. **Middle ridge** · path — x -238 px → -233 px; fill #364571 → #394875
17. **Scene title** · text “Light arrives first on the water.” — y 117 px → 112 px; opacity 0.83 → 1
18. **Far ridge** · path — x -269 px → -266 px; fill #546390 → #586796
19. **Mist bank** ×5 · circle — x 1164 px → 1171 px
20. **Cabin** · group — x 1194 px → 1201 px
21. **Fjord water** · rect — fill #5e4141 → #7a4e41
22. **Sky band** ×14 · rect — fill #1a2a55 → #213467
23. **Boat lantern** · circle — opacity 0.92 → 0.72
24. **Lit window** · rect — opacity 0.84 → 0.66
25. **Music** — Ambient calm, main section at 60 bpm, beats 2–2 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:14–00:15 · scene 2 “Blue hour to sunrise” (local 2–3 s) · 169 layers animating in 24 families

1. **Glitter path** ×10 · rect — x 1162 px → 1425 px; opacity 0.77 → 0.49
2. **Chimney smoke** ×6 · circle — x 90.46 px → 123 px; y -4.32 px → -78.89 px; scale 0.76 → 1.92; opacity 0.45 → 0.22
3. **Sea bird** ×7 · path — x 27.9 px → 102 px; y 272 px → 285 px; rotation oscillates around 6.73°
4. **Sun** · circle — x 1440 px → 1410 px; y 697 px → 649 px; opacity 0.35 → 0.65; fill #ff7b3e → #ff8343
5. **Sun glow** · circle — x 1310 px → 1280 px; y 567 px → 519 px; opacity 0.08 → 0.14; fill #ff7b3e → #ff8343
6. **Sun rays** · path — x 1240 px → 1210 px; y 497 px → 449 px; rotation 84° → 90°; opacity 0.06 → 0.1
7. **Wake ring** ×3 · circle — x 253 px → 266 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
8. **Shooting star** · line — opacity oscillates around 0.57; draw progress 0 → 1
9. **Moon** · circle — x 1165 px → 1151 px; y 751 px → 770 px; opacity 0.65 → 0.35
10. **Moon halo** · circle — x 1093 px → 1079 px; y 679 px → 698 px; opacity 0.08 → 0.04
11. **Cloud** ×6 · path — x 909 px → 926 px; opacity 0.51 → 0.64; fill #e9b8a6 → #f5bfa7
12. **Sailing boat** · group — x 283 px → 296 px; y 798 px → 796 px; rotation -1.28° → 1.29°
13. **Near cliffs** · path — x -199 px → -192 px; fill #212b4b → #222c4c
14. **Star** ×90 (88 moving) · circle — opacity 0.62 → 0.19
15. **Water glint** ×16 (15 moving) · rect — x 1508 px → 1517 px; opacity 0.21 → 0.09
16. **Middle ridge** · path — x -233 px → -228 px; fill #394875 → #3a4977
17. **Far ridge** · path — x -266 px → -264 px; fill #586796 → #5a6999
18. **Mist bank** ×5 · circle — x 1171 px → 1179 px; opacity 0.13 → 0.15
19. **Cabin** · group — x 1201 px → 1208 px
20. **Boat lantern** · circle — opacity 0.72 → 0.48
21. **Fjord water** · rect — fill #7a4e41 → #875341
22. **Sky band** ×14 · rect — fill #213467 → #283b75
23. **Lit window** · rect — opacity 0.66 → 0.48
24. **Local hour counter** · counter — draw progress 0.01 → 0.05
25. **Music** — Ambient calm, main section at 60 bpm, beats 3–3 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:15–00:16 · scene 2 “Blue hour to sunrise” (local 3–4 s) · 173 layers animating in 24 families

1. **Chimney smoke** ×6 · circle — x 56.98 px → 84.18 px; y -110 px → -1.25 px; scale 2.4 → 0.71; opacity 0 → 0.45
2. **Sea bird** ×7 · path — x -98.01 px → -20.67 px; y 293 px → 281 px; rotation 2.09° → -4.24°
3. **Sun** · circle — x 1410 px → 1380 px; y 649 px → 598 px; opacity 0.65 → 0.89; fill #ff8343 → #ff924d
4. **Sun glow** · circle — x 1280 px → 1250 px; y 519 px → 468 px; opacity 0.14 → 0.2; fill #ff8343 → #ff924d
5. **Sun rays** · path — x 1210 px → 1180 px; y 449 px → 398 px; rotation 90° → 96°; opacity 0.1 → 0.14
6. **Light shaft** ×2 · rect — x 1435 px → 1405 px; y 709 px → 658 px; rotation -39.51° → -38.83°; opacity 0.01 → 0.03
7. **Wake ring** ×3 · circle — x 266 px → 281 px; scale 2.2 → 0.58; opacity 0 → 0.51
8. **Glitter path** ×10 · rect — x 1439 px → 1409 px; opacity 0.47 → 0.73
9. **Moon** · circle — x 1151 px → 1137 px; y 770 px → 777 px; opacity 0.35 → 0.11
10. **Cloud** ×6 · path — x 926 px → 943 px; opacity 0.64 → 0.75; fill #f5bfa7 → #f8c6ac
11. **Sailing boat** · group — x 296 px → 311 px; y 796 px → 802 px; rotation 1.29° → 1.94°
12. **Moon halo** · circle — x 1079 px → 1065 px; y 698 px → 705 px; opacity 0.04 → 0.01
13. **Water glint** ×16 · rect — x 773 px → 781 px; opacity 0.06 → 0.28
14. **Near cliffs** · path — x -192 px → -185 px; fill #222c4c → #222c4d
15. **Middle ridge** · path — x -228 px → -223 px; fill #3a4977 → #3b4a78
16. **Far ridge** · path — x -264 px → -262 px; fill #5a6999 → #5b6a9a
17. **Star** ×90 · circle — opacity 0.33 → 0.06
18. **Mist bank** ×5 · circle — x 1179 px → 1186 px
19. **Cabin** · group — x 1208 px → 1215 px
20. **Fjord water** · rect — fill #875341 → #885946
21. **Sky band** ×14 · rect — fill #283b75 → #2a3f7a
22. **Boat lantern** · circle — opacity 0.48 → 0.29
23. **Lit window** · rect — opacity 0.48 → 0.33
24. **Local hour counter** · counter — draw progress 0.05 → 0.12
25. **Music** — Ambient calm, main section at 60 bpm, beats 4–4 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:16–00:17 · scene 2 “Blue hour to sunrise” (local 4–5 s) · 176 layers animating in 24 families

1. **Chimney smoke** ×6 · circle — x 136 px → 88.1 px; y -110 px → 1.14 px; scale 2.39 → 0.68; opacity 0 → 0.45
2. **Sea bird** ×7 · path — x -20.67 px → 56.66 px; y 281 px → 278 px; rotation -4.24° → 5.53°
3. **Sun** · circle — x 1380 px → 1350 px; y 598 px → 547 px; opacity 0.89 → 1; fill #ff924d → #ffa65b
4. **Sun glow** · circle — x 1250 px → 1220 px; y 468 px → 417 px; opacity 0.2 → 0.22; fill #ff924d → #ffa65b
5. **Sun rays** · path — x 1180 px → 1150 px; y 398 px → 347 px; rotation 96° → 102°
6. **Light shaft** ×5 · rect — x 1369 px → 1339 px; y 658 px → 607 px; rotation 41.17° → 42.28°; opacity 0.02 → 0.06
7. **Wake ring** ×3 · circle — x 281 px → 298 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
8. **Glitter path** ×10 · rect — x 1383 px → 1353 px; opacity 0.43 → 0.65
9. **Cloud** ×6 · path — x 943 px → 961 px; opacity 0.75 → 0.8; fill #f8c6ac → #fbd3b6
10. **Sailing boat** · group — x 311 px → 328 px; y 802 px → 804 px; rotation 1.94° → -0.23°
11. **Moon** · circle — x 1137 px → 1123 px; opacity 0.11 → 0
12. **Water glint** ×16 · rect — x 424 px → 432 px; opacity 0.09 → 0.3
13. **Near cliffs** · path — x -185 px → -178 px; fill #222c4d → #222d4d
14. **Middle ridge** · path — x -223 px → -218 px; fill #3b4a78 → #3c4b79
15. **Far ridge** · path — x -262 px → -259 px; fill #5b6a9a → #5c6c9b
16. **Mist bank** ×5 · circle — x 1186 px → 1194 px
17. **Cabin** · group — x 1215 px → 1222 px
18. **Fjord water** · rect — fill #885946 → #8b6752
19. **Sky band** ×14 · rect — fill #2a3f7a → #2d4481
20. **Local hour counter** · counter — draw progress 0.12 → 0.23
21. **Star** ×90 · circle — opacity 0.11 → 0
22. **Boat lantern** · circle — opacity 0.29 → 0.2
23. **Lit window** · rect — opacity 0.33 → 0.25
24. **Progress rail** · line — draw progress 0.21 → 0.23
25. **Music** — Ambient calm, main section at 60 bpm, beats 5–5 of the section
26. **Sound effects** — chime @16s, chime @16.6s

#### 00:17–00:18 · scene 2 “Blue hour to sunrise” (local 5–6 s) · 83 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 124 px → 87 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Sea bird** ×7 · path — x 56.66 px → 134 px; y 278 px → 286 px; rotation 5.53° → -5.8°
3. **Wake ring** ×3 · circle — x 298 px → 318 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
4. **Sun** · circle — x 1350 px → 1320 px; y 547 px → 498 px; fill #ffa65b → #ffbb6a
5. **Sun glow** · circle — x 1220 px → 1190 px; y 417 px → 368 px; fill #ffa65b → #ffbb6a
6. **Sun rays** · path — x 1150 px → 1120 px; y 347 px → 298 px; rotation 102° → 108°
7. **Light shaft** ×5 · rect — x 1348 px → 1318 px; y 607 px → 558 px; rotation 22.28° → 23.93°; opacity 0.04 → 0.07
8. **Glitter path** ×10 · rect — x 1362 px → 1332 px; opacity 0.51 → 0.68
9. **Sailing boat** · group — x 328 px → 348 px; y 804 px → 798 px; rotation -0.23° → -2.05°
10. **Cloud** ×6 · path — x 961 px → 978 px; fill #fbd3b6 → #fde0c1
11. **Water glint** ×16 · rect — x 921 px → 913 px; opacity 0.08 → 0.33
12. **Near cliffs** · path — x -178 px → -170 px; fill #222d4d → #23304c
13. **Middle ridge** · path — x -218 px → -214 px; fill #3c4b79 → #3d4f7a
14. **Far ridge** · path — x -259 px → -257 px; fill #5c6c9b → #5f709f
15. **Mist bank** ×5 · circle — x 1194 px → 1201 px
16. **Cabin** · group — x 1222 px → 1230 px
17. **Fjord water** · rect — fill #8b6752 → #8e745d
18. **Sky band** ×14 · rect — fill #2d4481 → #345190
19. **Local hour counter** · counter — draw progress 0.23 → 0.39
20. **Progress rail** · line — draw progress 0.23 → 0.27
21. **Music** — Ambient calm, main section at 60 bpm, beats 6–6 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:18–00:19 · scene 2 “Blue hour to sunrise” (local 6–7 s) · 83 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 57.17 px → 85.23 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Sea bird** ×7 · path — x 134 px → 211 px; y 286 px → 299 px; rotation -5.8° → 5.01°
3. **Wake ring** ×3 · circle — x 318 px → 340 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
4. **Sun** · circle — x 1320 px → 1290 px; y 498 px → 451 px; fill #ffbb6a → #ffcb75
5. **Sun glow** · circle — x 1190 px → 1160 px; y 368 px → 321 px; fill #ffbb6a → #ffcb75
6. **Sun rays** · path — x 1120 px → 1090 px; y 298 px → 251 px; rotation 108° → 114°
7. **Light shaft** ×5 · rect — x 1309 px → 1279 px; y 558 px → 511 px; rotation 43.93° → 46.07°; opacity 0.06 → 0.04
8. **Glitter path** ×10 · rect — x 1349 px → 1319 px; opacity 0.48 → 0.72
9. **Sailing boat** · group — x 348 px → 370 px; y 798 px → 796 px; rotation -2.05° → -0.87°
10. **Cloud** ×6 · path — x 978 px → 995 px; fill #fde0c1 → #ffe5c7
11. **Water glint** ×16 · rect — x 913 px → 904 px; opacity 0.33 → 0.09
12. **Near cliffs** · path — x -170 px → -163 px; fill #23304c → #25354b
13. **Middle ridge** · path — x -214 px → -209 px; fill #3d4f7a → #3f557d
14. **Far ridge** · path — x -257 px → -254 px; fill #5f709f → #6276a4
15. **Mist bank** ×5 · circle — x 1201 px → 1209 px
16. **Cabin** · group — x 1230 px → 1237 px
17. **Local hour counter** · counter — draw progress 0.39 → 0.61
18. **Fjord water** · rect — fill #8e745d → #8f7a62
19. **Sky band** ×14 · rect — fill #345190 → #3c62a4
20. **Progress rail** · line — draw progress 0.27 → 0.31
21. **Music** — Ambient calm, main section at 60 bpm, beats 7–7 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:19–00:20 · scene 2 “Blue hour to sunrise” (local 7–8 s) · 82 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 135 px → 86.76 px; y -108 px → 4.23 px; scale 2.37 → 0.63; opacity 0.01 → 0.44
2. **Sea bird** ×7 · path — x 211 px → 289 px; y 299 px → 311 px; rotation 5.01° → -3.29°
3. **Wake ring** ×3 · circle — x 340 px → 364 px; scale 2.2 → 0.58; opacity 0 → 0.51
4. **Sun** · circle — x 1290 px → 1260 px; y 451 px → 405 px; fill #ffcb75 → #ffd179
5. **Sun glow** · circle — x 1160 px → 1130 px; y 321 px → 275 px; fill #ffcb75 → #ffd179
6. **Sun rays** · path — x 1090 px → 1060 px; y 251 px → 205 px; rotation 114° → 120°
7. **Light shaft** ×5 · rect — x 1288 px → 1258 px; y 511 px → 465 px; rotation 26.07° → 27.72°; opacity 0.06 → 0.03
8. **Glitter path** ×10 · rect — x 1305 px → 1275 px; opacity 0.72 → 0.49
9. **Sailing boat** · group — x 370 px → 394 px; y 796 px → 803 px; rotation -0.87° → 1.58°
10. **Cloud** ×6 · path — x 995 px → 1013 px; fill #ffe5c7 → #fde7cb
11. **Water glint** ×16 (15 moving) · rect — x 1613 px → 1621 px; opacity 0.13 → 0.36
12. **Near cliffs** · path — x -163 px → -156 px; fill #25354b → #273a4b
13. **Middle ridge** · path — x -209 px → -204 px; fill #3f557d → #425c80
14. **Far ridge** · path — x -254 px → -252 px; fill #6276a4 → #677eab
15. **Mist bank** ×5 · circle — x 1209 px → 1216 px
16. **Cabin** · group — x 1237 px → 1244 px
17. **Fjord water** · rect — fill #8f7a62 → #8e7b66
18. **Sky band** ×14 · rect — fill #3c62a4 → #4673b9
19. **Local hour counter** · counter — draw progress 0.61 → 0.77
20. **Progress rail** · line — draw progress 0.31 → 0.34
21. **Music** — Ambient calm, main section at 60 bpm, beats 8–8 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:20–00:21 · scene 2 “Blue hour to sunrise” (local 8–9 s) · 83 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 123 px → 86.3 px; y -107 px → 5.09 px; scale 2.35 → 0.61; opacity 0.02 → 0.38
2. **Sea bird** ×7 · path — x 411 px → 486 px; y 305 px → 312 px; rotation 5.75° → -4.73°
3. **Wake ring** ×3 · circle — x 364 px → 389 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
4. **Sun** · circle — x 1260 px → 1230 px; y 405 px → 362 px; fill #ffd179 → #ffd37d
5. **Sun glow** · circle — x 1130 px → 1100 px; y 275 px → 232 px; fill #ffd179 → #ffd37d
6. **Sun rays** · path — x 1060 px → 1030 px; y 205 px → 162 px; rotation 120° → 126°
7. **Light shaft** ×5 · rect — x 1276 px → 1246 px; y 465 px → 422 px; rotation -12.28° → -11.17°; opacity 0.05 → 0.02
8. **Glitter path** ×10 · rect — x 1275 px → 1245 px; opacity 0.49 → 0.73
9. **Sailing boat** · group — x 394 px → 419 px; y 803 px → 804 px
10. **Cloud** ×6 · path — x 1013 px → 1030 px; fill #fde7cb → #f9e9d3
11. **Water glint** ×16 · rect — x 1511 px → 1502 px; opacity 0.31 → 0.08
12. **Near cliffs** · path — x -156 px → -149 px; fill #273a4b → #29414a
13. **Middle ridge** · path — x -204 px → -199 px; fill #425c80 → #456384
14. **Far ridge** · path — x -252 px → -250 px; fill #677eab → #6c86b2
15. **Mist bank** ×5 · circle — x 1216 px → 1224 px
16. **Cabin** · group — x 1244 px → 1251 px
17. **Fjord water** · rect — fill #8e7b66 → #8a7d6e
18. **Sky band** ×14 · rect — fill #4673b9 → #4c81c9
19. **Local hour counter** · counter — draw progress 0.77 → 0.88
20. **Progress rail** · line — draw progress 0.34 → 0.37
21. **Music** — Ambient calm, main section at 60 bpm, beats 9–9 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:21–00:22 · scene 2 “Blue hour to sunrise” (local 9–10 s) · 80 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 31.89 px → 81.94 px; y -110 px → -2.7 px; scale 2.4 → 0.73; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 389 px → 417 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Sea bird** ×7 · path — x 486 px → 561 px; y 312 px → 326 px; rotation -4.73° → 2.79°
4. **Sun** · circle — x 1230 px → 1200 px; y 362 px → 321 px; fill #ffd37d → #ffd684
5. **Sun glow** · circle — x 1100 px → 1070 px; y 232 px → 191 px; fill #ffd37d → #ffd684
6. **Sun rays** · path — x 1030 px → 1000 px; y 162 px → 121 px; rotation 126° → 132°
7. **Light shaft** ×3 · rect — x 1255 px → 1225 px; y 422 px → 381 px; rotation -31.17° → -30.49°; opacity 0.03 → 0.01
8. **Glitter path** ×10 · rect — x 1262 px → 1232 px; opacity 0.64 → 0.39
9. **Sailing boat** · group — x 419 px → 447 px; y 804 px → 797 px; rotation 1.74° → -0.67°
10. **Cloud** ×6 · path — x 1030 px → 1047 px; fill #f9e9d3 → #f4ebdd
11. **Water glint** ×16 · rect — x 701 px → 710 px; opacity 0.36 → 0.18
12. **Near cliffs** · path — x -149 px → -142 px; fill #29414a → #2a4748
13. **Middle ridge** · path — x -199 px → -194 px; fill #456384 → #486a87
14. **Far ridge** · path — x -250 px → -247 px; fill #6c86b2 → #718eb8
15. **Mist bank** ×5 · circle — x 1224 px → 1232 px
16. **Cabin** · group — x 1251 px → 1258 px
17. **Fjord water** · rect — fill #8a7d6e → #848078
18. **Sky band** ×14 · rect — fill #4c81c9 → #4f86cf
19. **Local hour counter** · counter — draw progress 0.88 → 0.95
20. **Music** — Ambient calm, main section at 60 bpm, beats 10–10 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:22–00:23 · scene 2 “Blue hour to sunrise” (local 10–11 s) · 77 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 134 px → 86.17 px; y -105 px → 5.62 px; scale 2.32 → 0.61; opacity 0.04 → 0.23
2. **Wake ring** ×3 · circle — x 417 px → 446 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 443 px → 521 px; y 305 px → 291 px; rotation 1.84° → -4.49°
4. **Sun** · circle — x 1200 px → 1170 px; y 321 px → 283 px; fill #ffd684 → #ffda8f
5. **Sun glow** · circle — x 1070 px → 1040 px; y 191 px → 153 px; fill #ffd684 → #ffda8f
6. **Sun rays** · path — x 1000 px → 970 px; y 121 px → 82.86 px; rotation 132° → 138°
7. **Glitter path** ×10 · rect — x 1203 px → 1173 px; opacity 0.69 → 0.43
8. **Sailing boat** · group — x 447 px → 476 px; y 797 px → 796 px; rotation -0.67° → -2.13°
9. **Cloud** ×6 · path — x 1047 px → 1065 px; fill #f4ebdd → #efeee9
10. **Near cliffs** · path — x -142 px → -134 px; fill #2a4748 → #2c4c48
11. **Water glint** ×16 · rect — x 905 px → 896 px; opacity 0.08 → 0.22
12. **Middle ridge** · path — x -194 px → -190 px; fill #486a87 → #4b718a
13. **Far ridge** · path — x -247 px → -245 px; fill #718eb8 → #7696bf
14. **Mist bank** ×5 · circle — x 1232 px → 1239 px
15. **Cabin** · group — x 1258 px → 1266 px
16. **Fjord water** · rect — fill #848078 → #808285
17. **Sky band** ×14 · rect — fill #4f86cf → #4e86d0
18. **Local hour counter** · counter — draw progress 0.95 → 0.99
19. **Music** — Ambient calm, main section at 60 bpm, beats 11–11 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:23–00:24 · scene 2 “Blue hour to sunrise” (local 11–12 s) · 76 layers animating in 17 families

1. **Chimney smoke** ×6 · circle — x 128 px → 88.16 px; y -110 px → 0.03 px; scale 2.4 → 0.69; opacity 0 → 0.45
2. **Sea bird** ×7 · path — x 521 px → 598 px; y 291 px → 280 px; rotation -4.49° → 6.65°
3. **Wake ring** ×3 · circle — x 446 px → 476 px; scale 2.2 → 0.58; opacity 0 → 0.51
4. **Sun** · circle — x 1170 px → 1140 px; y 283 px → 248 px; fill #ffda8f → #ffdf9b
5. **Sun rays** · path — x 970 px → 940 px; y 82.86 px → 48.07 px; rotation 138° → 144°
6. **Sun glow** · circle — x 1040 px → 1010 px; y 153 px → 118 px; fill #ffda8f → #ffdf9b
7. **Sailing boat** · group — x 476 px → 506 px; y 796 px → 803 px; rotation -2.13° → -0.47°
8. **Glitter path** ×10 · rect — x 1182 px → 1152 px; opacity 0.51 → 0.77
9. **Cloud** ×6 · path — x 1065 px → 1082 px; fill #efeee9 → #eaf0f4
10. **Water glint** ×16 · rect — x 903 px → 911 px; opacity 0.1 → 0.36
11. **Near cliffs** · path — x -134 px → -127 px; fill #2c4c48 → #2e5147
12. **Middle ridge** · path — x -190 px → -185 px; fill #4b718a → #4d778d
13. **Far ridge** · path — x -245 px → -242 px; fill #7696bf → #799cc4
14. **Mist bank** ×5 · circle — x 1239 px → 1247 px
15. **Cabin** · group — x 1266 px → 1273 px
16. **Fjord water** · rect — fill #808285 → #7a858f
17. **Sky band** ×14 · rect — fill #4e86d0 → #4c87d2
18. **Music** — Ambient calm, main section at 60 bpm, beats 12–12 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:24–00:25 · scene 2 “Blue hour to sunrise” (local 12–13 s) · 77 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 32.15 px → 84.19 px; y -109 px → 2.13 px; scale 2.39 → 0.66; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 476 px → 508 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x 598 px → 675 px; y 280 px → 278 px; rotation 6.65° → -7.94°
4. **Sun glow** · circle — x 1010 px → 980 px; y 118 px → 86.73 px; fill #ffdf9b → #ffe4a9
5. **Sun** · circle — x 1140 px → 1110 px; y 248 px → 217 px; fill #ffdf9b → #ffe4a9
6. **Sun rays** · path — x 940 px → 910 px; y 48.07 px → 16.73 px; rotation 144° → 150°
7. **Glitter path** ×10 · rect — x 1163 px → 1133 px; opacity oscillates around 0.41
8. **Sailing boat** · group — x 506 px → 538 px; y 803 px → 804 px; rotation -0.47° → 1.94°
9. **Scene subtitle** · text “Mist lifts off the fjord as the sun clears the r” — opacity 1 → 0
10. **Scene title** · text “Light arrives first on the water.” — opacity 1 → 0
11. **Cloud** ×6 · path — x 1082 px → 1099 px; fill #eaf0f4 → #e6f3fc
12. **Water glint** ×16 (15 moving) · rect — x 911 px → 920 px; opacity 0.36 → 0.08
13. **Near cliffs** · path — x -127 px → -120 px; fill #2e5147 → #2f5446
14. **Middle ridge** · path — x -185 px → -180 px; fill #4d778d → #4e7b8e
15. **Far ridge** · path — x -242 px → -240 px; fill #799cc4 → #7ca0c8
16. **Mist bank** ×5 · circle — x 1247 px → 1254 px
17. **Cabin** · group — x 1273 px → 1280 px
18. **Fjord water** · rect — fill #7a858f → #768797
19. **Sky band** ×14 · rect — fill #4c87d2 → #4989d4
20. **Music** — Ambient calm, main section at 60 bpm, beats 13–13 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:25–00:26 · scene 3 “High summer day” (local 0–1 s) · 74 layers animating in 19 families

1. **Sea bird** ×7 · path — x -190 px → -115 px; y 305 px → 311 px; rotation -7.99° → 7°
2. **Sun** · circle — x 1110 px → 1080 px; y 217 px → 189 px; fill #ffe4a9 → #ffe9b7
3. **Sun glow** · circle — x 980 px → 950 px; y 86.7 px → 59.08 px; fill #ffe4a9 → #ffe9b7
4. **Sun rays** · path — x 910 px → 880 px; y 16.7 px → -10.92 px; rotation 150° → 156°
5. **Wake ring** ×3 · circle — x 508 px → 542 px; scale 0.3 → 0.85; opacity 0.6 → 0.43
6. **Scene title** · text “Midday, in every direction.” — y 144 px → 117 px; opacity 0 → 0.83
7. **Glitter path** ×10 · rect — x 1104 px → 1074 px; opacity oscillates around 0.34
8. **Sailing boat** · group — x 538 px → 572 px; y 804 px → 797 px
9. **Chimney smoke** ×2 · circle — x 86 px → 82.45 px; y 6 px → -8.16 px; scale 0.6 → 0.82; opacity 0 → 0.44
10. **Chapter label** · text “12:00 · HIGH SUMMER” — opacity 0 → 1
11. **Cloud** ×6 · path — x 1099 px → 1117 px; fill #e6f3fc → #e5f3ff
12. **Water glint** ×16 · rect — x 1407 px → 1399 px; opacity 0.35 → 0.1
13. **Near cliffs** · path — x -120 px → -113 px; fill #2f5446 → #2f5546
14. **Middle ridge** · path — x -180 px → -175 px; fill #4e7b8e → #4f7c8f
15. **Far ridge** · path — x -240 px → -238 px; fill #7ca0c8 → #7da2c9
16. **Mist bank** ×5 · circle — x 1254 px → 1262 px
17. **Cabin** · group — x 1280 px → 1287 px
18. **Fjord water** · rect — fill #768797 → #75889a
19. **Sky band** ×14 · rect — fill #4989d4 → #458ad8
20. **Music** — Ambient calm, main section at 60 bpm, beats 14–14 of the section
21. **Sound effects** — whoosh @25s

#### 00:26–00:27 · scene 3 “High summer day” (local 1–2 s) · 76 layers animating in 19 families

1. **Chimney smoke** ×4 · circle — x 82.45 px → 63.08 px; y -8.16 px → -85.53 px; scale 0.82 → 2.02; opacity 0.44 → 0.18
2. **Sea bird** ×7 · path — x -115 px → -39.86 px; y 311 px → 324 px; rotation 7° → -5.07°
3. **Wake ring** ×3 · circle — x 542 px → 576 px; scale 0.85 → 2.16; opacity 0.43 → 0.01
4. **Scene subtitle** · text “Sea birds ride the thermals while the boat cross” — y 232 px → 200 px; opacity 0 → 1
5. **Sun** · circle — x 1080 px → 1050 px; y 189 px → 165 px; fill #ffe9b7 → #ffeec3
6. **Sun glow** · circle — x 950 px → 920 px; y 59.08 px → 35.35 px; fill #ffe9b7 → #ffeec3
7. **Sun rays** · path — x 880 px → 850 px; y -10.92 px → -34.65 px; rotation 156° → 162°
8. **Glitter path** ×10 · rect — x 1095 px → 1065 px; opacity 0.78 → 0.48
9. **Sailing boat** · group — x 572 px → 606 px; y oscillates around 795 px; rotation 1.48° → -1.11°
10. **Cloud** ×6 · path — x 1117 px → 1134 px; fill #e5f3ff → #e4f3ff
11. **Water glint** ×16 · rect — x 814 px → 806 px; opacity 0.08 → 0.3
12. **Near cliffs** · path — x -113 px → -106 px; fill #2f5546 → #2f5446
13. **Middle ridge** · path — x -175 px → -170 px; fill #4f7c8f → #4f7b8e
14. **Scene title** · text “Midday, in every direction.” — y 117 px → 112 px; opacity 0.83 → 1
15. **Far ridge** · path — x -238 px → -235 px; fill #7da2c9 → #7ea1c8
16. **Mist bank** ×5 · circle — x 1262 px → 1269 px; opacity 0.11 → 0.09
17. **Cabin** · group — x 1287 px → 1294 px
18. **Fjord water** · rect — fill #75889a → #74889a
19. **Sky band** ×14 · rect — fill #458ad8 → #418cdb
20. **Music** — Ambient calm, main section at 60 bpm, beats 15–15 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:27–00:28 · scene 3 “High summer day” (local 2–3 s) · 77 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 90.46 px → 123 px; y -4.32 px → -78.89 px; scale 0.76 → 1.92; opacity 0.45 → 0.22
2. **Wake ring** ×3 · circle — x 576 px → 612 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 27.9 px → 102 px; y 272 px → 285 px; rotation oscillates around 6.73°
4. **Sun glow** · circle — x 920 px → 890 px; y 35.35 px → 15.68 px; fill #ffeec3 → #fff2ce
5. **Sun** · circle — x 1050 px → 1020 px; y 165 px → 146 px; fill #ffeec3 → #fff2ce
6. **Sun rays** · path — x 850 px → 820 px; y -34.65 px → -54.32 px; rotation 162° → 168°
7. **Sailing boat** · group — x 606 px → 642 px; y 797 px → 803 px; rotation -1.11° → -2.03°
8. **Glitter path** ×10 · rect — x 1079 px → 1049 px; opacity 0.44 → 0.74
9. **Cloud** ×6 · path — x 1134 px → 1151 px; fill #e4f3ff → #e3f3ff
10. **Water glint** ×16 · rect — x 1074 px → 1083 px; opacity 0.1 → 0.35
11. **Near cliffs** · path — x -106 px → -98.4 px; fill #2f5446 → #305245
12. **Middle ridge** · path — x -170 px → -166 px; fill #4f7b8e → #51798d
13. **Far ridge** · path — x -235 px → -233 px; fill #7ea1c8 → #7fa0c6
14. **Mist bank** ×5 · circle — x 1269 px → 1277 px; opacity 0.09 → 0.06
15. **Cabin** · group — x 1294 px → 1302 px
16. **Fjord water** · rect — fill #74889a → #73879a
17. **Sky band** ×14 · rect — fill #418cdb → #3e8dde
18. **Local hour counter** · counter — draw progress 0.01 → 0.05
19. **Music** — Ambient calm, main section at 60 bpm, beats 16–16 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:28–00:29 · scene 3 “High summer day” (local 3–4 s) · 77 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 56.98 px → 84.18 px; y -110 px → -1.25 px; scale 2.4 → 0.71; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 612 px → 648 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Sea bird** ×7 · path — x -98.01 px → -20.67 px; y 293 px → 281 px; rotation 2.09° → -4.24°
4. **Sun glow** · circle — x 890 px → 860 px; y 15.68 px → 0.23 px; fill #fff2ce → #fff5d5
5. **Sun rays** · path — x 820 px → 790 px; y -54.32 px → -69.77 px; rotation 168° → 174°
6. **Sun** · circle — x 1020 px → 990 px; y 146 px → 130 px; fill #fff2ce → #fff5d5
7. **Sailing boat** · group — x 642 px → 678 px; y oscillates around 805 px; rotation -2.03° → 0.01°
8. **Glitter path** ×10 · rect — x 1023 px → 993 px; opacity 0.45 → 0.69
9. **Cloud** ×6 · path — x 1151 px → 1169 px
10. **Water glint** ×16 · rect — x 897 px → 905 px; opacity 0.15 → 0.36
11. **Near cliffs** · path — x -98.4 px → -91.2 px; fill #305245 → #304f44
12. **Middle ridge** · path — x -166 px → -161 px; fill #51798d → #52768a
13. **Far ridge** · path — x -233 px → -230 px; fill #7fa0c6 → #819dc2
14. **Mist bank** ×5 · circle — x 1277 px → 1284 px
15. **Cabin** · group — x 1302 px → 1309 px
16. **Fjord water** · rect — fill #73879a → #72879a
17. **Sky band** ×14 · rect — fill #3e8dde → #3c8edf
18. **Local hour counter** · counter — draw progress 0.05 → 0.12
19. **Music** — Ambient calm, main section at 60 bpm, beats 17–17 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:29–00:30 · scene 3 “High summer day” (local 4–5 s) · 78 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 136 px → 88.1 px; y -110 px → 1.14 px; scale 2.39 → 0.68; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 648 px → 685 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x -20.67 px → 56.66 px; y 281 px → 278 px; rotation -4.24° → 5.53°
4. **Sun** · circle — x 990 px → 960 px; y 130 px → 119 px; fill #fff5d5 → #fff6d8
5. **Sun rays** · path — x 790 px → 760 px; y -69.77 px → -80.89 px; rotation 174° → 180°
6. **Sun glow** · circle — x 860 px → 830 px; y 0.23 px → -10.89 px; fill #fff5d5 → #fff6d8
7. **Sailing boat** · group — x 678 px → 715 px; y 803 px → 796 px; rotation 0.01° → 2.01°
8. **Glitter path** ×10 · rect — x 1002 px → 972 px; opacity 0.51 → 0.73
9. **Cloud** ×6 · path — x 1169 px → 1186 px; fill #e3f3ff → #e2f2ff
10. **Water glint** ×16 · rect — x 941 px → 949 px; opacity 0.09 → 0.34
11. **Near cliffs** · path — x -91.2 px → -84 px; fill #304f44 → #314c43
12. **Middle ridge** · path — x -161 px → -156 px; fill #52768a → #557286
13. **Far ridge** · path — x -230 px → -228 px; fill #819dc2 → #849abe
14. **Mist bank** ×5 · circle — x 1284 px → 1292 px
15. **Cabin** · group — x 1309 px → 1316 px
16. **Fjord water** · rect — fill #72879a → #71879a
17. **Sky band** ×14 · rect — fill #3c8edf → #3b8ee0
18. **Local hour counter** · counter — draw progress 0.12 → 0.23
19. **Progress rail** · line — draw progress 0.41 → 0.44
20. **Music** — Ambient calm, main section at 60 bpm, beats 18–18 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:30–00:31 · scene 3 “High summer day” (local 5–6 s) · 78 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 124 px → 87 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 685 px → 723 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Sea bird** ×7 · path — x 56.66 px → 134 px; y 278 px → 286 px; rotation 5.53° → -5.8°
4. **Sun glow** · circle — x 830 px → 800 px; y -10.89 px → -17.6 px; fill #fff6d8 → #fff5d7
5. **Sun** · circle — x 960 px → 930 px; y 119 px → 112 px; fill #fff6d8 → #fff5d7
6. **Sun rays** · path — x 760 px → 730 px; y -80.89 px → -87.6 px; rotation 180° → 186°
7. **Sailing boat** · group — x 715 px → 753 px; y 796 px → 797 px; rotation 2.01° → 1.07°
8. **Glitter path** ×10 · rect — x 989 px → 959 px; opacity 0.45 → 0.72
9. **Cloud** ×6 · path — x 1186 px → 1203 px; fill #e2f2ff → #e0f2ff
10. **Water glint** ×16 · rect — x 918 px → 909 px; opacity 0.3 → 0.08
11. **Near cliffs** · path — x -84 px → -76.8 px; fill #314c43 → #324742
12. **Middle ridge** · path — x -156 px → -151 px; fill #557286 → #576d82
13. **Far ridge** · path — x -228 px → -226 px; fill #849abe → #8796b8
14. **Mist bank** ×5 · circle — x 1292 px → 1299 px
15. **Cabin** · group — x 1316 px → 1323 px
16. **Fjord water** · rect — fill #71879a → #70869a
17. **Sky band** ×14 · rect — fill #3b8ee0 → #3b8dde
18. **Local hour counter** · counter — draw progress 0.23 → 0.39
19. **Progress rail** · line — draw progress 0.44 → 0.47
20. **Music** — Ambient calm, main section at 60 bpm, beats 19–19 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:31–00:32 · scene 3 “High summer day” (local 6–7 s) · 78 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 57.17 px → 85.23 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 723 px → 762 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 134 px → 211 px; y 286 px → 299 px; rotation -5.8° → 5.01°
4. **Sailing boat** · group — x 753 px → 792 px; y 797 px → 804 px; rotation 1.07° → -1.43°
5. **Sun** · circle — x 930 px → 900 px; y 112 px → 110 px; fill #fff5d7 → #fff3d1
6. **Sun glow** · circle — x 800 px → 770 px; y -17.6 px → -19.85 px; fill #fff5d7 → #fff3d1
7. **Sun rays** · path — x 730 px → 700 px; y -87.6 px → -89.85 px; rotation 186° → 192°
8. **Glitter path** ×10 · rect — x 945 px → 915 px; opacity 0.73 → 0.5
9. **Cloud** ×6 · path — x 1203 px → 1221 px; fill #e0f2ff → #dff1ff
10. **Water glint** ×16 · rect — x 1402 px → 1411 px; opacity 0.33 → 0.08
11. **Near cliffs** · path — x -76.8 px → -69.6 px; fill #324742 → #344340
12. **Middle ridge** · path — x -151 px → -146 px; fill #576d82 → #5a687e
13. **Far ridge** · path — x -226 px → -223 px; fill #8796b8 → #8b92b2
14. **Mist bank** ×5 · circle — x 1299 px → 1307 px
15. **Cabin** · group — x 1323 px → 1330 px
16. **Local hour counter** · counter — draw progress 0.39 → 0.61
17. **Fjord water** · rect — fill #70869a → #6f869a
18. **Sky band** ×14 · rect — fill #3b8dde → #3b8bdc
19. **Progress rail** · line — draw progress 0.47 → 0.51
20. **Music** — Ambient calm, main section at 60 bpm, beats 20–20 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:32–00:33 · scene 3 “High summer day” (local 7–8 s) · 77 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 135 px → 86.76 px; y -108 px → 4.23 px; scale 2.37 → 0.63; opacity 0.01 → 0.44
2. **Wake ring** ×3 · circle — x 762 px → 801 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Sea bird** ×7 · path — x 211 px → 289 px; y 299 px → 311 px; rotation 5.01° → -3.29°
4. **Sailing boat** · group — x 792 px → 831 px; y 804 px → 803 px
5. **Sun glow** · circle — x 770 px → 740 px; y -19.85 px → -17.61 px; fill #fff3d1 → #fff0cb
6. **Sun** · circle — x 900 px → 870 px; y 110 px → 112 px; fill #fff3d1 → #fff0cb
7. **Sun rays** · path — x 700 px → 670 px; y -89.85 px → -87.61 px; rotation 192° → 198°
8. **Glitter path** ×10 · rect — x 915 px → 885 px; opacity 0.5 → 0.72
9. **Cloud** ×6 · path — x 1221 px → 1238 px; fill #dff1ff → #ddf1ff
10. **Water glint** ×16 (15 moving) · rect — x 1084 px → 1076 px; opacity 0.08 → 0.3
11. **Near cliffs** · path — x -69.6 px → -62.4 px; fill #344340 → #353e3f
12. **Middle ridge** · path — x -146 px → -142 px; fill #5a687e → #5d6379
13. **Far ridge** · path — x -223 px → -221 px; fill #8b92b2 → #8f8eac
14. **Mist bank** ×5 · circle — x 1307 px → 1314 px
15. **Cabin** · group — x 1330 px → 1338 px
16. **Fjord water** · rect — fill #6f869a → #6e859a
17. **Sky band** ×14 · rect — fill #3b8bdc → #3b87d7
18. **Local hour counter** · counter — draw progress 0.61 → 0.77
19. **Progress rail** · line — draw progress 0.51 → 0.55
20. **Music** — Ambient calm, build section at 60 bpm, beats 1–1 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:33–00:34 · scene 3 “High summer day” (local 8–9 s) · 78 layers animating in 19 families

1. **Chimney smoke** ×6 · circle — x 123 px → 86.3 px; y -107 px → 5.09 px; scale 2.35 → 0.61; opacity 0.02 → 0.38
2. **Wake ring** ×3 · circle — x 801 px → 841 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x 411 px → 486 px; y 305 px → 312 px; rotation 5.75° → -4.73°
4. **Sailing boat** · group — x 831 px → 871 px; y 803 px → 796 px; rotation -1.84° → 0.44°
5. **Sun** · circle — x 870 px → 840 px; y 112 px → 119 px; fill #fff0cb → #ffecc2
6. **Sun rays** · path — x 670 px → 640 px; y -87.61 px → -80.91 px; rotation 198° → 204°
7. **Sun glow** · circle — x 740 px → 710 px; y -17.61 px → -10.91 px; fill #fff0cb → #ffecc2
8. **Glitter path** ×10 · rect — x 882 px → 852 px; opacity 0.71 → 0.43
9. **Cloud** ×6 · path — x 1238 px → 1255 px; fill #ddf1ff → #dcf0ff
10. **Water glint** ×16 · rect — x 696 px → 705 px; opacity 0.13 → 0.33
11. **Near cliffs** · path — x -62.4 px → -55.2 px; fill #353e3f → #36383e
12. **Middle ridge** · path — x -142 px → -137 px; fill #5d6379 → #605e74
13. **Far ridge** · path — x -221 px → -218 px; fill #8f8eac → #928aa6
14. **Mist bank** ×5 · circle — x 1314 px → 1322 px
15. **Cabin** · group — x 1338 px → 1345 px
16. **Fjord water** · rect — fill #6e859a → #6d859a
17. **Sky band** ×14 · rect — fill #3b87d7 → #3b83d2
18. **Local hour counter** · counter — draw progress 0.77 → 0.88
19. **Progress rail** · line — draw progress 0.55 → 0.57
20. **Music** — Ambient calm, build section at 60 bpm, beats 2–2 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:34–00:35 · scene 3 “High summer day” (local 9–10 s) · 77 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 31.89 px → 81.94 px; y -110 px → -2.7 px; scale 2.4 → 0.73; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 841 px → 880 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Sea bird** ×7 · path — x 486 px → 561 px; y 312 px → 326 px; rotation -4.73° → 2.79°
4. **Sun** · circle — x 840 px → 810 px; y 119 px → 130 px; fill #ffecc2 → #ffe7b8
5. **Sun rays** · path — x 640 px → 610 px; y -80.91 px → -69.79 px; rotation 204° → 210°
6. **Sun glow** · circle — x 710 px → 680 px; y -10.91 px → 0.21 px; fill #ffecc2 → #ffe7b8
7. **Sailing boat** · group — x 871 px → 910 px; y 796 px → 798 px; rotation 0.44° → 2.11°
8. **Glitter path** ×10 · rect — x 843 px → 813 px; opacity 0.64 → 0.39
9. **Cloud** ×6 · path — x 1255 px → 1273 px
10. **Water glint** ×16 · rect — x 571 px → 580 px; opacity 0.08 → 0.31
11. **Near cliffs** · path — x -55.2 px → -48 px; fill #36383e → #38343c
12. **Middle ridge** · path — x -137 px → -132 px; fill #605e74 → #635970
13. **Far ridge** · path — x -218 px → -216 px; fill #928aa6 → #9686a0
14. **Mist bank** ×5 · circle — x 1322 px → 1329 px
15. **Cabin** · group — x 1345 px → 1352 px
16. **Fjord water** · rect — fill #6d859a → #6c859a
17. **Sky band** ×14 · rect — fill #3b83d2 → #3b7fcc
18. **Local hour counter** · counter — draw progress 0.88 → 0.95
19. **Music** — Ambient calm, build section at 60 bpm, beats 3–3 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:35–00:36 · scene 3 “High summer day” (local 10–11 s) · 76 layers animating in 17 families

1. **Chimney smoke** ×6 · circle — x 134 px → 86.17 px; y -105 px → 5.62 px; scale 2.32 → 0.61; opacity 0.04 → 0.23
2. **Wake ring** ×3 · circle — x 880 px → 920 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 443 px → 521 px; y 305 px → 291 px; rotation 1.84° → -4.49°
4. **Sun** · circle — x 810 px → 780 px; y 130 px → 146 px; fill #ffe7b8 → #ffe2ad
5. **Sun glow** · circle — x 680 px → 650 px; y 0.21 px → 15.66 px; fill #ffe7b8 → #ffe2ad
6. **Sun rays** · path — x 610 px → 580 px; y -69.79 px → -54.34 px; rotation 210° → 216°
7. **Sailing boat** · group — x 910 px → 950 px; y 798 px → 804 px; rotation 2.11° → 0.69°
8. **Glitter path** ×10 · rect — x 813 px → 783 px; opacity 0.39 → 0.61
9. **Cloud** ×6 · path — x 1273 px → 1290 px; fill #dcf0ff → #dcf0fe
10. **Water glint** ×16 · rect — x 951 px → 942 px; opacity 0.36 → 0.12
11. **Near cliffs** · path — x -48 px → -40.8 px; fill #38343c → #392f3b
12. **Middle ridge** · path — x -132 px → -127 px; fill #635970 → #65546c
13. **Far ridge** · path — x -216 px → -214 px; fill #9686a0 → #99829a
14. **Mist bank** ×5 · circle — x 1329 px → 1337 px
15. **Cabin** · group — x 1352 px → 1359 px
16. **Sky band** ×14 · rect — fill #3b7fcc → #3a7ac7
17. **Local hour counter** · counter — draw progress 0.95 → 0.99
18. **Music** — Ambient calm, build section at 60 bpm, beats 4–4 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:36–00:37 · scene 3 “High summer day” (local 11–12 s) · 99 layers animating in 18 families

1. **Chimney smoke** ×6 · circle — x 128 px → 88.16 px; y -110 px → 0.03 px; scale 2.4 → 0.69; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 920 px → 960 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Sea bird** ×7 · path — x 521 px → 598 px; y 291 px → 280 px; rotation -4.49° → 6.65°
4. **Firefly** ×24 · circle — x 1407 px → 1374 px; y 883 px → 907 px; opacity 0 → 0.07
5. **Sun** · circle — x 780 px → 750 px; y 146 px → 165 px; fill #ffe2ad → #ffdda2
6. **Sun glow** · circle — x 650 px → 620 px; y 15.66 px → 35.32 px; fill #ffe2ad → #ffdda2
7. **Sun rays** · path — x 580 px → 550 px; y -54.34 px → -34.68 px; rotation 216° → 222°
8. **Sailing boat** · group — x 950 px → 990 px; y 804 px → 802 px; rotation 0.69° → -1.79°
9. **Glitter path** ×10 · rect — x 792 px → 762 px; opacity 0.72 → 0.29
10. **Cloud** ×6 · path — x 1290 px → 1307 px; fill #dcf0fe → #deeef9
11. **Water glint** ×16 (15 moving) · rect — x 1626 px → 1619 px; opacity 0.11 → 0.37
12. **Near cliffs** · path — x -40.8 px → -33.6 px; fill #392f3b → #3a2c3a
13. **Middle ridge** · path — x -127 px → -122 px; fill #65546c → #685068
14. **Far ridge** · path — x -214 px → -211 px; fill #99829a → #9c7f96
15. **Mist bank** ×5 · circle — x 1337 px → 1344 px
16. **Cabin** · group — x 1359 px → 1366 px
17. **Fjord water** · rect — fill #6c859a → #6e8395
18. **Sky band** ×14 · rect — fill #3a7ac7 → #3a76c1
19. **Music** — Ambient calm, build section at 60 bpm, beats 5–5 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:37–00:38 · scene 3 “High summer day” (local 12–13 s) · 102 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 32.15 px → 84.19 px; y -109 px → 2.13 px; scale 2.39 → 0.66; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 960 px → 999 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x 598 px → 675 px; y 280 px → 278 px; rotation 6.65° → -7.94°
4. **Sun** · circle — x 750 px → 720 px; y 165 px → 189 px; fill #ffdda2 → #ffd896
5. **Sun glow** · circle — x 620 px → 590 px; y 35.32 px → 59.02 px; fill #ffdda2 → #ffd896
6. **Sun rays** · path — x 550 px → 520 px; y -34.68 px → -10.98 px; rotation 222° → 228°
7. **Firefly** ×24 · circle — x 1149 px → 1171 px; y 804 px → 781 px; opacity 0.05 → 0.25
8. **Sailing boat** · group — x 990 px → 1029 px; y 802 px → 796 px
9. **Glitter path** ×10 · rect — x 762 px → 732 px; opacity 0.29 → 0.71
10. **Scene subtitle** · text “Sea birds ride the thermals while the boat cross” — opacity 1 → 0
11. **Scene title** · text “Midday, in every direction.” — opacity 1 → 0
12. **Cloud** ×6 · path — x 1307 px → 1325 px; fill #deeef9 → #e5ebeb
13. **Water glint** ×16 · rect — x 1619 px → 1611 px; opacity 0.37 → 0.11
14. **Near cliffs** · path — x -33.6 px → -26.41 px; fill #3a2c3a → #3a2939
15. **Middle ridge** · path — x -122 px → -118 px; fill #685068 → #694d65
16. **Far ridge** · path — x -211 px → -209 px; fill #9c7f96 → #9e7c92
17. **Mist bank** ×5 · circle — x 1344 px → 1352 px
18. **Cabin** · group — x 1366 px → 1374 px
19. **Fjord water** · rect — fill #6e8395 → #757f86
20. **Sky band** ×14 · rect — fill #3a76c1 → #3a72bc
21. **Music** — Ambient calm, build section at 60 bpm, beats 6–6 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:38–00:39 · scene 4 “Golden hour” (local 0–1 s) · 102 layers animating in 21 families

1. **Sea bird** ×7 · path — x -190 px → -115 px; y 305 px → 311 px; rotation -7.99° → 7°
2. **Firefly** ×24 · circle — x 1228 px → 1187 px; y 783 px → 808 px; opacity 0.16 → 0.48
3. **Sun glow** · circle — x 590 px → 560 px; y 59.05 px → 86.74 px; fill #ffd896 → #ffd38b
4. **Sun rays** · path — x 520 px → 490 px; y -10.95 px → 16.74 px; rotation 228° → 234°
5. **Sun** · circle — x 720 px → 690 px; y 189 px → 217 px; fill #ffd896 → #ffd38b
6. **Wake ring** ×3 · circle — x 999 px → 1039 px; scale 0.3 → 0.85; opacity 0.6 → 0.43
7. **Light shaft** ×4 · rect — x 736 px → 706 px; y 249 px → 277 px; opacity 0.01 → 0.04
8. **Scene title** · text “Everything turns to amber.” — y 144 px → 117 px; opacity 0 → 0.83
9. **Sailing boat** · group — x 1029 px → 1069 px; y 796 px → 798 px; rotation -1.67° → 0.92°
10. **Glitter path** ×10 · rect — x 732 px → 702 px; opacity oscillates around 0.3
11. **Chimney smoke** ×2 · circle — x 86 px → 82.45 px; y 6 px → -8.16 px; scale 0.6 → 0.82; opacity 0 → 0.44
12. **Chapter label** · text “20:30 · GOLDEN HOUR” — opacity 0 → 1
13. **Cloud** ×6 · path — x 1325 px → 1342 px; fill #e5ebeb → #ede6d8
14. **Water glint** ×16 · rect — x 819 px → 810 px; opacity 0.14 → 0.36
15. **Near cliffs** · path — x -26.4 px → -19.2 px; fill #3a2939 → #3b2738
16. **Middle ridge** · path — x -118 px → -113 px; fill #694d65 → #6b4b64
17. **Far ridge** · path — x -209 px → -206 px; fill #9e7c92 → #9f7b90
18. **Mist bank** ×5 · circle — x 1352 px → 1359 px
19. **Cabin** · group — x 1374 px → 1381 px
20. **Fjord water** · rect — fill #757f86 → #7e7a74
21. **Sky band** ×14 · rect — fill #3a72bc → #3a70b9
22. **Music** — Ambient calm, drop section at 60 bpm, beats 1–1 of the section
23. **Sound effects** — whoosh @38s

#### 00:39–00:40 · scene 4 “Golden hour” (local 1–2 s) · 104 layers animating in 21 families

1. **Chimney smoke** ×4 · circle — x 82.45 px → 63.08 px; y -8.16 px → -85.53 px; scale 0.82 → 2.02; opacity 0.44 → 0.18
2. **Sea bird** ×7 · path — x -115 px → -39.86 px; y 311 px → 324 px; rotation 7° → -5.07°
3. **Wake ring** ×3 · circle — x 1039 px → 1078 px; scale 0.85 → 2.16; opacity 0.43 → 0.01
4. **Sun** · circle — x 690 px → 660 px; y 217 px → 248 px; fill #ffd38b → #ffce81
5. **Sun rays** · path — x 490 px → 460 px; y 16.74 px → 48.09 px; rotation 234° → 240°
6. **Sun glow** · circle — x 560 px → 530 px; y 86.74 px → 118 px; fill #ffd38b → #ffce81
7. **Firefly** ×24 · circle — x 1187 px → 1156 px; y 808 px → 838 px; opacity 0.48 → 0.61
8. **Light shaft** ×5 · rect — x 715 px → 685 px; y 277 px → 308 px; opacity 0.03 → 0.05
9. **Scene subtitle** · text “Ridges flatten into silhouettes and the fireflie” — y 232 px → 200 px; opacity 0 → 1
10. **Sailing boat** · group — x 1069 px → 1108 px; y 798 px → 804 px; rotation 0.92° → 2.11°
11. **Glitter path** ×10 · rect — x 702 px → 672 px; opacity 0.71 → 0.37
12. **Cloud** ×6 · path — x 1342 px → 1359 px; fill #ede6d8 → #f5e2c6
13. **Water glint** ×16 (15 moving) · rect — x 1069 px → 1078 px; opacity 0.37 → 0.13
14. **Near cliffs** · path — x -19.2 px → -12 px; fill #3b2738 → #3b2638
15. **Middle ridge** · path — x -113 px → -108 px; fill #6b4b64 → #6b4a63
16. **Scene title** · text “Everything turns to amber.” — y 117 px → 112 px; opacity 0.83 → 1
17. **Far ridge** · path — x -206 px → -204 px; fill #9f7b90 → #a07a8f
18. **Mist bank** ×5 · circle — x 1359 px → 1367 px
19. **Cabin** · group — x 1381 px → 1388 px
20. **Fjord water** · rect — fill #7e7a74 → #867561
21. **Sky band** ×14 · rect — fill #3a70b9 → #3a6fb8
22. **Music** — Ambient calm, drop section at 60 bpm, beats 2–2 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:40–00:41 · scene 4 “Golden hour” (local 2–3 s) · 106 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 90.46 px → 123 px; y -4.32 px → -78.89 px; scale 0.76 → 1.92; opacity 0.45 → 0.22
2. **Wake ring** ×3 · circle — x 1078 px → 1117 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 27.9 px → 102 px; y 272 px → 285 px; rotation oscillates around 6.73°
4. **Sun** · circle — x 660 px → 630 px; y 248 px → 283 px; fill #ffce81 → #ffca78
5. **Sun glow** · circle — x 530 px → 500 px; y 118 px → 153 px; fill #ffce81 → #ffca78
6. **Sun rays** · path — x 460 px → 430 px; y 48.09 px → 82.88 px; rotation 240° → 246°
7. **Firefly** ×24 · circle — x 887 px → 858 px; y 786 px → 811 px; opacity 0.35 → 0.83
8. **Light shaft** ×5 · rect — x 649 px → 619 px; y 308 px → 343 px; opacity 0.03 → 0.06
9. **Sailing boat** · group — x 1108 px → 1147 px; y 804 px → 802 px; rotation 2.11° → 0.21°
10. **Glitter path** ×10 · rect — x 672 px → 642 px; opacity 0.37 → 0.7
11. **Cloud** ×6 · path — x 1359 px → 1377 px; fill #f5e2c6 → #fbdeb9
12. **Water glint** ×16 · rect — x 892 px → 900 px; opacity 0.36 → 0.11
13. **Near cliffs** · path — x -12 px → -4.8 px; fill #3b2638 → #3a2537
14. **Middle ridge** · path — x -108 px → -103 px; fill #6b4a63 → #694962
15. **Far ridge** · path — x -204 px → -202 px; fill #a07a8f → #9d788d
16. **Mist bank** ×5 · circle — x 1367 px → 1374 px
17. **Cabin** · group — x 1388 px → 1395 px
18. **Fjord water** · rect — fill #867561 → #8c7153
19. **Sky band** ×14 · rect — fill #3a6fb8 → #3d6cb5
20. **Local hour counter** · counter — draw progress 0.01 → 0.05
21. **Music** — Ambient calm, drop section at 60 bpm, beats 3–3 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:41–00:42 · scene 4 “Golden hour” (local 3–4 s) · 106 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 56.98 px → 84.18 px; y -110 px → -1.25 px; scale 2.4 → 0.71; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 1117 px → 1155 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Sea bird** ×7 · path — x -98.01 px → -20.67 px; y 293 px → 281 px; rotation 2.09° → -4.24°
4. **Sun glow** · circle — x 500 px → 470 px; y 153 px → 191 px; fill #ffca78 → #ffc772
5. **Sun rays** · path — x 430 px → 400 px; y 82.88 px → 121 px; rotation 246° → 252°
6. **Sun** · circle — x 630 px → 600 px; y 283 px → 321 px; fill #ffca78 → #ffc772
7. **Light shaft** ×5 · rect — x 628 px → 598 px; y 343 px → 381 px; rotation 20.49° → 21.17°; opacity 0.04 → 0.07
8. **Firefly** ×24 · circle — x 808 px → 846 px; y 800 px → 770 px; opacity 0.71 → 0.65
9. **Sailing boat** · group — x 1147 px → 1185 px; y 802 px → 796 px; rotation 0.21° → -1.95°
10. **Glitter path** ×10 · rect — x 653 px → 623 px; opacity oscillates around 0.67
11. **Cloud** ×6 · path — x 1377 px → 1394 px; fill #fbdeb9 → #fedbb2
12. **Water glint** ×16 · rect — x 586 px → 577 px; opacity 0.08 → 0.3
13. **Near cliffs** · path — x -4.8 px → 2.4 px; fill #3a2537 → #372336
14. **Middle ridge** · path — x -103 px → -98.4 px; fill #694962 → #64455f
15. **Far ridge** · path — x -202 px → -199 px; fill #9d788d → #957289
16. **Mist bank** ×5 · circle — x 1374 px → 1382 px
17. **Cabin** · group — x 1395 px → 1402 px
18. **Fjord water** · rect — fill #8c7153 → #8f704d
19. **Sky band** ×14 · rect — fill #3d6cb5 → #4265b0
20. **Local hour counter** · counter — draw progress 0.05 → 0.12
21. **Music** — Ambient calm, drop section at 60 bpm, beats 4–4 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:42–00:43 · scene 4 “Golden hour” (local 4–5 s) · 107 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 136 px → 88.1 px; y -110 px → 1.14 px; scale 2.39 → 0.68; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 1155 px → 1192 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x -20.67 px → 56.66 px; y 281 px → 278 px; rotation -4.24° → 5.53°
4. **Sun** · circle — x 600 px → 570 px; y 321 px → 362 px; fill #ffc772 → #ffc56d
5. **Sun rays** · path — x 400 px → 370 px; y 121 px → 162 px; rotation 252° → 258°
6. **Sun glow** · circle — x 470 px → 440 px; y 191 px → 232 px; fill #ffc772 → #ffc56d
7. **Firefly** ×24 · circle — x 1170 px → 1208 px; y 834 px → 805 px; opacity 0.91 → 0.75
8. **Light shaft** ×5 · rect — x 616 px → 586 px; y 381 px → 422 px; rotation -18.83° → -17.72°; opacity 0.03 → 0.06
9. **Sailing boat** · group — x 1185 px → 1222 px; y 796 px → 799 px; rotation -1.95° → -1.25°
10. **Glitter path** ×10 · rect — x 629 px → 599 px; opacity 0.41 → 0.71
11. **Cloud** ×6 · path — x 1394 px → 1411 px; fill #fedbb2 → #ffd8b1
12. **Water glint** ×16 · rect — x 1392 px → 1401 px; opacity 0.16 → 0.35
13. **Near cliffs** · path — x 2.4 px → 9.6 px; fill #372336 → #332134
14. **Middle ridge** · path — x -98.4 px → -93.6 px; fill #64455f → #5c3f5b
15. **Far ridge** · path — x -199 px → -197 px; fill #957289 → #8a6982
16. **Mist bank** ×5 · circle — x 1382 px → 1390 px
17. **Cabin** · group — x 1402 px → 1410 px
18. **Fjord water** · rect — fill #8f704d → #8f6d4c
19. **Sky band** ×14 · rect — fill #4265b0 → #4a5da9
20. **Local hour counter** · counter — draw progress 0.12 → 0.23
21. **Progress rail** · line — draw progress 0.62 → 0.64
22. **Music** — Ambient calm, drop section at 60 bpm, beats 5–5 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:43–00:44 · scene 4 “Golden hour” (local 5–6 s) · 107 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 124 px → 87 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 1192 px → 1228 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Sea bird** ×7 · path — x 56.66 px → 134 px; y 278 px → 286 px; rotation 5.53° → -5.8°
4. **Sun rays** · path — x 370 px → 340 px; y 162 px → 205 px; rotation 258° → 264°
5. **Sun** · circle — x 570 px → 540 px; y 362 px → 405 px; fill #ffc56d → #ffc36b
6. **Sun glow** · circle — x 440 px → 410 px; y 232 px → 275 px; fill #ffc56d → #ffc36b
7. **Light shaft** ×5 · rect — x 568 px → 538 px; y 422 px → 465 px; rotation 22.28° → 23.93°; opacity 0.06 → 0.04
8. **Firefly** ×24 · circle — x 1208 px → 1246 px; y 805 px → 782 px; opacity 0.75 → 0.68
9. **Sailing boat** · group — x 1222 px → 1258 px; y 799 px → 804 px; rotation -1.25° → 1.26°
10. **Glitter path** ×10 · rect — x 585 px → 555 px; opacity 0.73 → 0.5
11. **Cloud** ×6 · path — x 1411 px → 1429 px; fill #ffd8b1 → #ffd2af
12. **Water glint** ×16 · rect — x 607 px → 614 px; opacity 0.11 → 0.35
13. **Near cliffs** · path — x 9.6 px → 16.8 px; fill #332134 → #2d1d31
14. **Middle ridge** · path — x -93.6 px → -88.8 px; fill #5c3f5b → #523956
15. **Far ridge** · path — x -197 px → -194 px; fill #8a6982 → #7c5e7b
16. **Mist bank** ×5 · circle — x 1390 px → 1397 px
17. **Cabin** · group — x 1410 px → 1417 px
18. **Fjord water** · rect — fill #8f6d4c → #8f6749
19. **Sky band** ×14 · rect — fill #4a5da9 → #5254a2
20. **Local hour counter** · counter — draw progress 0.23 → 0.39
21. **Progress rail** · line — draw progress 0.64 → 0.67
22. **Music** — Ambient calm, drop section at 60 bpm, beats 6–6 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:44–00:45 · scene 4 “Golden hour” (local 6–7 s) · 107 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 57.17 px → 85.23 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 1228 px → 1264 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 134 px → 211 px; y 286 px → 299 px; rotation -5.8° → 5.01°
4. **Sun glow** · circle — x 410 px → 380 px; y 275 px → 321 px; fill #ffc36b → #ffbc67
5. **Sun rays** · path — x 340 px → 310 px; y 205 px → 251 px; rotation 264° → 270°
6. **Sun** · circle — x 540 px → 510 px; y 405 px → 451 px; fill #ffc36b → #ffbc67
7. **Light shaft** ×5 · rect — x 547 px → 517 px; y 465 px → 511 px; rotation 3.93° → 6.07°; opacity 0.06 → 0.03
8. **Firefly** ×24 · circle — x 888 px → 920 px; y 796 px → 774 px; opacity 0.87 → 0.81
9. **Sailing boat** · group — x 1258 px → 1294 px; y 804 px → 801 px; rotation 1.26° → 1.93°
10. **Glitter path** ×10 · rect — x 555 px → 525 px; opacity 0.5 → 0.71
11. **Cloud** ×6 · path — x 1429 px → 1446 px; fill #ffd2af → #ffc9ab
12. **Water glint** ×16 · rect — x 1611 px → 1620 px; opacity 0.08 → 0.3
13. **Near cliffs** · path — x 16.8 px → 24 px; fill #2d1d31 → #281a2e
14. **Middle ridge** · path — x -88.8 px → -84 px; fill #523956 → #483250
15. **Far ridge** · path — x -194 px → -192 px; fill #7c5e7b → #6d5272
16. **Mist bank** ×5 · circle — x 1397 px → 1405 px
17. **Cabin** · group — x 1417 px → 1424 px
18. **Local hour counter** · counter — draw progress 0.39 → 0.61
19. **Fjord water** · rect — fill #8f6749 → #8f5e47
20. **Sky band** ×14 · rect — fill #5254a2 → #574e9c
21. **Progress rail** · line — draw progress 0.67 → 0.72
22. **Music** — Ambient calm, drop section at 60 bpm, beats 7–7 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:45–00:46 · scene 4 “Golden hour” (local 7–8 s) · 107 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 135 px → 86.76 px; y -108 px → 4.23 px; scale 2.37 → 0.63; opacity 0.01 → 0.44
2. **Wake ring** ×3 · circle — x 1264 px → 1298 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **Sea bird** ×7 · path — x 211 px → 289 px; y 299 px → 311 px; rotation 5.01° → -3.29°
4. **Sun** · circle — x 510 px → 480 px; y 451 px → 498 px; fill #ffbc67 → #ffa95e
5. **Sun glow** · circle — x 380 px → 350 px; y 321 px → 368 px; fill #ffbc67 → #ffa95e
6. **Sun rays** · path — x 310 px → 280 px; y 251 px → 298 px; rotation 270° → 276°
7. **Light shaft** ×5 · rect — x 499 px → 469 px; y 511 px → 558 px; rotation 46.07° → 47.72°; opacity 0.04 → 0.07
8. **Firefly** ×24 · circle — x 1345 px → 1382 px; y 890 px → 862 px; opacity 0.71 → 0.87
9. **Sailing boat** · group — x 1294 px → 1328 px; y 801 px → 796 px; rotation 1.93° → -0.22°
10. **Glitter path** ×10 · rect — x 525 px → 495 px; opacity 0.71 → 0.53
11. **Cloud** ×6 · path — x 1446 px → 1463 px; fill #ffc9ab → #ffc0a8
12. **Water glint** ×16 · rect — x 779 px → 771 px; opacity 0.12 → 0.35
13. **Near cliffs** · path — x 24 px → 31.2 px; fill #281a2e → #22162b
14. **Middle ridge** · path — x -84 px → -79.2 px; fill #483250 → #3d2a4a
15. **Far ridge** · path — x -192 px → -190 px; fill #6d5272 → #5e4669
16. **Mist bank** ×5 · circle — x 1405 px → 1412 px
17. **Cabin** · group — x 1424 px → 1431 px
18. **Fjord water** · rect — fill #8f5e47 → #8f5443
19. **Sky band** ×14 · rect — fill #574e9c → #5a4b9a
20. **Local hour counter** · counter — draw progress 0.61 → 0.77
21. **Progress rail** · line — draw progress 0.72 → 0.75
22. **Music** — Ambient calm, drop section at 60 bpm, beats 8–8 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:46–00:47 · scene 4 “Golden hour” (local 8–9 s) · 107 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 123 px → 86.3 px; y -107 px → 5.09 px; scale 2.35 → 0.61; opacity 0.02 → 0.38
2. **Wake ring** ×3 · circle — x 1298 px → 1332 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Sea bird** ×7 · path — x 411 px → 486 px; y 305 px → 312 px; rotation 5.75° → -4.73°
4. **Sun glow** · circle — x 350 px → 320 px; y 368 px → 417 px; fill #ffa95e → #ff9152
5. **Sun rays** · path — x 280 px → 250 px; y 298 px → 347 px; rotation 276° → 282°
6. **Sun** · circle — x 480 px → 450 px; y 498 px → 547 px; fill #ffa95e → #ff9152
7. **Light shaft** ×5 · rect — x 487 px → 457 px; y 558 px → 607 px; rotation 7.72° → 8.83°; opacity 0.03 → 0.05
8. **Firefly** ×24 · circle — x 863 px → 828 px; y 723 px → 744 px; opacity 0.85 → 0.66
9. **Sailing boat** · group — x 1328 px → 1362 px; y 796 px → 799 px; rotation -0.22° → -2.07°
10. **Glitter path** ×10 · rect — x 492 px → 462 px; opacity 0.55 → 0.73
11. **Cloud** ×6 · path — x 1463 px → 1481 px; fill #ffc0a8 → #ffbaa6
12. **Water glint** ×16 · rect — x 771 px → 762 px; opacity 0.35 → 0.13
13. **Near cliffs** · path — x 31.2 px → 38.4 px; fill #22162b → #1c1228
14. **Middle ridge** · path — x -79.2 px → -74.4 px; fill #3d2a4a → #332445
15. **Far ridge** · path — x -190 px → -187 px; fill #5e4669 → #503b62
16. **Mist bank** ×5 · circle — x 1412 px → 1420 px
17. **Cabin** · group — x 1431 px → 1438 px
18. **Fjord water** · rect — fill #8f5443 → #8f4e41
19. **Sky band** ×14 · rect — fill #5a4b9a → #53448f
20. **Local hour counter** · counter — draw progress 0.77 → 0.88
21. **Progress rail** · line — draw progress 0.75 → 0.77
22. **Music** — Ambient calm, drop section at 60 bpm, beats 9–9 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:47–00:48 · scene 4 “Golden hour” (local 9–10 s) · 105 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 31.89 px → 81.94 px; y -110 px → -2.7 px; scale 2.4 → 0.73; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — x 1332 px → 1364 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Sea bird** ×7 · path — x 486 px → 561 px; y 312 px → 326 px; rotation -4.73° → 2.79°
4. **Sun** · circle — x 450 px → 420 px; y 547 px → 598 px; fill #ff9152 → #ff7947
5. **Sun glow** · circle — x 320 px → 290 px; y 417 px → 468 px; fill #ff9152 → #ff7947
6. **Sun rays** · path — x 250 px → 220 px; y 347 px → 398 px; rotation 282° → 288°
7. **Light shaft** ×5 · rect — x 439 px → 409 px; y 607 px → 658 px; rotation 48.83° → 49.51°; opacity 0.06 → 0.04
8. **Firefly** ×24 · circle — x 1226 px → 1186 px; y 838 px → 849 px; opacity 0.73 → 0.93
9. **Sailing boat** · group — x 1362 px → 1394 px; y 799 px → 805 px; rotation -2.07° → -0.89°
10. **Glitter path** ×10 · rect — x 462 px → 432 px; opacity 0.73 → 0.53
11. **Cloud** ×6 · path — x 1481 px → 1498 px; fill #ffbaa6 → #fdb6a5
12. **Water glint** ×16 (15 moving) · rect — x 422 px → 414 px; opacity 0.33 → 0.13
13. **Near cliffs** · path — x 38.4 px → 45.6 px; fill #1c1228 → #181026
14. **Middle ridge** · path — x -74.4 px → -69.6 px; fill #332445 → #2b1e41
15. **Far ridge** · path — x -187 px → -185 px; fill #503b62 → #45325b
16. **Mist bank** ×5 · circle — x 1420 px → 1427 px
17. **Cabin** · group — x 1438 px → 1446 px
18. **Fjord water** · rect — fill #8f4e41 → #8f4b3f
19. **Sky band** ×14 · rect — fill #53448f → #433578
20. **Local hour counter** · counter — draw progress 0.88 → 0.95
21. **Music** — Ambient calm, drop section at 60 bpm, beats 10–10 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:48–00:49 · scene 4 “Golden hour” (local 10–11 s) · 106 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 134 px → 86.17 px; y -105 px → 5.62 px; scale 2.32 → 0.61; opacity 0.04 → 0.23
2. **Wake ring** ×3 · circle — x 1364 px → 1394 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Sea bird** ×7 · path — x 443 px → 521 px; y 305 px → 291 px; rotation 1.84° → -4.49°
4. **Sun rays** · path — x 220 px → 190 px; y 398 px → 449 px; rotation 288° → 294°
5. **Sun glow** · circle — x 290 px → 260 px; y 468 px → 519 px; fill #ff7947 → #ff673e
6. **Sun** · circle — x 420 px → 390 px; y 598 px → 649 px; fill #ff7947 → #ff673e
7. **Light shaft** ×5 · rect — x 445 px → 415 px; y 658 px → 709 px; opacity 0.04 → 0.06
8. **Firefly** ×24 · circle — x 1500 px → 1528 px; y 750 px → 769 px; opacity 0.94 → 0.63
9. **Glitter path** ×10 · rect — x 435 px → 405 px; opacity 0.71 → 0.44
10. **Sailing boat** · group — x 1394 px → 1424 px; y 805 px → 801 px; rotation -0.89° → 1.62°
11. **Cloud** ×6 · path — x 1498 px → 1515 px; fill #fdb6a5 → #f1b0a7
12. **Water glint** ×16 · rect — x 584 px → 592 px; opacity 0.08 → 0.29
13. **Near cliffs** · path — x 45.6 px → 52.8 px; fill #181026 → #150e25
14. **Middle ridge** · path — x -69.6 px → -64.8 px; fill #2b1e41 → #261a3e
15. **Far ridge** · path — x -185 px → -182 px; fill #45325b → #3d2c57
16. **Mist bank** ×5 · circle — x 1427 px → 1435 px
17. **Cabin** · group — x 1446 px → 1453 px
18. **Fjord water** · rect — fill #8f4b3f → #824542
19. **Sky band** ×14 · rect — fill #433578 → #322660
20. **Local hour counter** · counter — draw progress 0.95 → 0.99
21. **Music** — Ambient calm, drop section at 60 bpm, beats 11–11 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:49–00:50 · scene 4 “Golden hour” (local 11–12 s) · 198 layers animating in 23 families

1. **Chimney smoke** ×6 · circle — x 128 px → 88.16 px; y -110 px → 0.03 px; scale 2.4 → 0.69; opacity 0 → 0.45
2. **Sea bird** ×7 · path — x 521 px → 598 px; y 291 px → 280 px; rotation -4.49° → 6.65°
3. **Wake ring** ×3 · circle — x 1394 px → 1423 px; scale 2.2 → 0.58; opacity 0 → 0.51
4. **Sun** · circle — x 390 px → 360 px; y 649 px → 698 px; opacity 1 → 0.92; fill #ff673e → #ff5e3a
5. **Sun glow** · circle — x 260 px → 230 px; y 519 px → 568 px; fill #ff673e → #ff5e3a
6. **Sun rays** · path — x 190 px → 160 px; y 449 px → 498 px; rotation 294° → 300°
7. **Light shaft** ×5 · rect — x 397 px → 367 px; y 709 px → 758 px; opacity 0.05 → 0.03
8. **Firefly** ×24 · circle — x 1407 px → 1374 px; y 883 px → 907 px; opacity 0.9 → 0.88
9. **Glitter path** ×10 · rect — x 405 px → 375 px; opacity 0.44 → 0.78
10. **Sailing boat** · group — x 1424 px → 1453 px; y 801 px → 795 px
11. **Cloud** ×6 · path — x 1515 px → 1533 px; opacity 0.8 → 0.77; fill #f1b0a7 → #d7a6ad
12. **Moon** · circle — x 467 px → 484 px; opacity 0 → 0.08
13. **Water glint** ×16 · rect — x 597 px → 589 px; opacity 0.36 → 0.08
14. **Near cliffs** · path — x 52.8 px → 60 px; fill #150e25 → #140d24
15. **Middle ridge** · path — x -64.8 px → -60 px; fill #261a3e → #24193d
16. **Far ridge** · path — x -182 px → -180 px; fill #3d2c57 → #3a2a55
17. **Mist bank** ×5 · circle — x 1435 px → 1442 px
18. **Cabin** · group — x 1453 px → 1460 px
19. **Fjord water** · rect — fill #824542 → #663a48
20. **Sky band** ×14 · rect — fill #322660 → #2b1f55
21. **Star** ×90 · circle — opacity 0 → 0.07
22. **Boat lantern** · circle — opacity 0.2 → 0.26
23. **Lit window** · rect — opacity 0.25 → 0.3
24. **Music** — Ambient calm, drop section at 60 bpm, beats 12–12 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:50–00:51 · scene 4 “Golden hour” (local 12–13 s) · 209 layers animating in 28 families

1. **Chimney smoke** ×6 · circle — x 32.15 px → 84.19 px; y -109 px → 2.13 px; scale 2.39 → 0.66; opacity 0 → 0.45
2. **Sea bird** ×7 · path — x 598 px → 675 px; y 280 px → 278 px; rotation 6.65° → -7.94°
3. **Wake ring** ×3 · circle — x 1423 px → 1451 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
4. **Firefly** ×24 · circle — x 1374 px → 1337 px; y 907 px → 910 px; opacity 0.88 → 0.36
5. **Moon** · circle — x 484 px → 500 px; y 777 px → 752 px; opacity 0.08 → 0.26
6. **Glitter path** ×10 · rect — x 336 px → 306 px; opacity oscillates around 0.33
7. **Moon halo** · circle — x 412 px → 428 px; y 705 px → 680 px; opacity 0.01 → 0.03
8. **Sun rays** · path — x 160 px → 130 px; y 498 px → 500 px; rotation 300° → 306°; opacity 0.15 → 0.12
9. **Sun** · circle — x 360 px → 330 px; y 698 px → 700 px; opacity 0.92 → 0.74
10. **Sailing boat** · group — x 1453 px → 1481 px; y 795 px → 800 px; rotation 1.79° → -0.7°
11. **Sun glow** · circle — x 230 px → 200 px; y 568 px → 570 px; opacity 0.2 → 0.16
12. **Light shaft** ×5 · rect — x 385 px → 355 px; y 758 px → 760 px; opacity 0.06 → 0.03
13. **Scene subtitle** · text “Ridges flatten into silhouettes and the fireflie” — opacity 1 → 0
14. **Scene title** · text “Everything turns to amber.” — opacity 1 → 0
15. **Aurora ray** ×6 · rect — x 1091 px → 1112 px; y 161 px → 153 px; opacity 0.01 → 0.03
16. **Cloud** ×6 · path — x 1533 px → 1550 px; opacity 0.77 → 0.68; fill #d7a6ad → #ba9ab3
17. **Aurora ribbon** ×2 · path — x 168 px → 148 px; y 123 px → 120 px
18. **Water glint** ×16 · rect — x 1616 px → 1607 px; opacity 0.33 → 0.07
19. **Near cliffs** · path — x 60 px → 67.19 px; fill #140d24 → #130d23
20. **Middle ridge** · path — x -60 px → -55.2 px; fill #24193d → #22183b
21. **Far ridge** · path — x -180 px → -178 px; fill #3a2a55 → #372952
22. **Mist bank** ×5 · circle — x 1442 px → 1450 px
23. **Cabin** · group — x 1460 px → 1467 px
24. **Star** ×90 · circle — opacity 0.04 → 0.26
25. **Music** — Ambient calm, drop section at 60 bpm, beats 13–13 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:51–00:52 · scene 5 “Aurora night” (local 0–1 s) · 195 layers animating in 23 families

1. **Moon** · circle — x 500 px → 517 px; y 752 px → 685 px; opacity 0.26 → 0.5
2. **Moon halo** · circle — x 428 px → 445 px; y 680 px → 613 px; opacity 0.03 → 0.06
3. **Firefly** ×24 · circle — x 829 px → 792 px; y 693 px → 722 px; opacity 0.35 → 0.45
4. **Scene title** · text “Then the sky begins to move.” — y 144 px → 117 px; opacity 0 → 0.83
5. **Wake ring** ×3 · circle — x 1451 px → 1477 px; scale 0.3 → 0.85; opacity 0.6 → 0.43
6. **Chimney smoke** ×2 · circle — x 86 px → 82.45 px; y 6 px → -8.16 px; scale 0.6 → 0.82; opacity 0 → 0.44
7. **Sailing boat** · group — x 1481 px → 1507 px; y 800 px → 805 px; rotation -0.71° → -2.16°
8. **Aurora ray** ×13 · rect — x 1293 px → 1313 px; y 135 px → 125 px; opacity 0.01 → 0.05
9. **Chapter label** · text “23:55 · AURORA” — opacity 0 → 1
10. **Aurora ribbon** ×3 · path — x 148 px → 128 px; y 120 px → 114 px
11. **Cloud** ×6 · path — x 1550 px → 1567 px; opacity 0.68 → 0.58; fill #ba9ab3 → #af96b6
12. **Glitter path** ×10 · rect — x 512 px → 529 px; opacity 0.1 → 0.38
13. **Water glint** ×16 (15 moving) · rect — x 1400 px → 1393 px; opacity 0.31 → 0.07
14. **Near cliffs** · path — x 67.2 px → 74.4 px; fill #130d23 → #100c21
15. **Star** ×90 (88 moving) · circle — opacity 0.12 → 0.49
16. **Middle ridge** · path — x -55.2 px → -50.4 px; fill #22183b → #1d1737
17. **Far ridge** · path — x -178 px → -175 px; fill #372952 → #2e254b
18. **Mist bank** ×5 · circle — x 1450 px → 1457 px
19. **Cabin** · group — x 1467 px → 1474 px
20. **Fjord water** · rect — fill #4a2f4e → #3d2a51
21. **Sky band** ×14 · rect — fill #271d50 → #1e1a45
22. **Boat lantern** · circle — opacity 0.41 → 0.6
23. **Lit window** · rect — opacity 0.41 → 0.58
24. **Music** — Ambient calm, outro section at 60 bpm, beats 1–1 of the section
25. **Sound effects** — whoosh @51s

#### 00:52–00:53 · scene 5 “Aurora night” (local 1–2 s) · 205 layers animating in 23 families

1. **Chimney smoke** ×4 · circle — x 82.45 px → 63.08 px; y -8.16 px → -85.53 px; scale 0.82 → 2.02; opacity 0.44 → 0.18
2. **Moon** · circle — x 517 px → 534 px; y 685 px → 590 px; opacity 0.5 → 0.74
3. **Moon halo** · circle — x 445 px → 462 px; y 613 px → 518 px; opacity 0.06 → 0.09
4. **Wake ring** ×3 · circle — x 1477 px → 1500 px; scale 0.85 → 2.16; opacity 0.43 → 0.01
5. **Firefly** ×24 · circle — x 1187 px → 1156 px; y 808 px → 838 px; opacity 0.48 → 0.17
6. **Scene subtitle** · text “Green curtains ripple above the water until dawn” — y 232 px → 200 px; opacity 0 → 1
7. **Sailing boat** · group — x 1507 px → 1530 px; y 805 px → 800 px; rotation -2.16° → -0.45°
8. **Aurora ray** ×18 · rect — x 1132 px → 1150 px; y 143 px → 132 px; opacity 0.03 → 0
9. **Cloud** ×6 · path — x 1567 px → 1585 px; opacity 0.58 → 0.47; fill #af96b6 → #a392b0
10. **Aurora ribbon** ×3 · path — x 128 px → 108 px; y 114 px → 107 px
11. **Glitter path** ×10 · rect — x 512 px → 528 px; opacity 0.27 → 0.57
12. **Star** ×90 · circle — opacity 0.23 → 0.72
13. **Near cliffs** · path — x 74.4 px → 81.6 px; fill #100c21 → #0d0c1f
14. **Water glint** ×16 · rect — x 767 px → 776 px; opacity 0.06 → 0.16
15. **Middle ridge** · path — x -50.4 px → -45.6 px; fill #1d1737 → #161632
16. **Scene title** · text “Then the sky begins to move.” — y 117 px → 112 px; opacity 0.83 → 1
17. **Far ridge** · path — x -175 px → -173 px; fill #2e254b → #232143
18. **Mist bank** ×5 · circle — x 1457 px → 1465 px
19. **Cabin** · group — x 1474 px → 1482 px
20. **Fjord water** · rect — fill #3d2a51 → #35274c
21. **Sky band** ×14 · rect — fill #1e1a45 → #141536
22. **Lit window** · rect — opacity 0.58 → 0.78
23. **Boat lantern** · circle — opacity 0.6 → 0.79
24. **Music** — Ambient calm, outro section at 60 bpm, beats 2–2 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:53–00:54 · scene 5 “Aurora night” (local 2–3 s) · 207 layers animating in 23 families

1. **Chimney smoke** ×6 · circle — x 90.46 px → 123 px; y -4.32 px → -78.89 px; scale 0.76 → 1.92; opacity 0.45 → 0.22
2. **Moon** · circle — x 534 px → 550 px; y 590 px → 482 px; opacity 0.74 → 0.92
3. **Moon halo** · circle — x 462 px → 478 px; y 518 px → 410 px; opacity 0.09 → 0.11
4. **Wake ring** ×3 · circle — x 1500 px → 1522 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
5. **Firefly** ×24 · circle — x 887 px → 858 px; y 786 px → 811 px; opacity 0.11 → 0.37
6. **Shooting star** · line — opacity oscillates around 0.76; draw progress 0 → 1
7. **Sailing boat** · group — x 1530 px → 1552 px; y 800 px → 795 px; rotation -0.45° → 1.87°
8. **Aurora ray** ×18 · rect — x 1079 px → 1092 px; y 139 px → 129 px; opacity 0.01 → 0.1
9. **Cloud** ×6 · path — x 1585 px → 1602 px; opacity 0.47 → 0.38; fill #a392b0 → #938da7
10. **Glitter path** ×10 · rect — x 493 px → 509 px; opacity 0.24 → 0.55
11. **Aurora ribbon** ×3 · path — x 108 px → 92.81 px; y 107 px → 101 px; opacity 0.03 → 0.1
12. **Star** ×90 · circle — opacity 0.36 → 0.88
13. **Near cliffs** · path — x 81.6 px → 88.8 px; fill #0d0c1f → #090c1c
14. **Water glint** ×16 · rect — x 590 px → 582 px; opacity 0.2 → 0.05
15. **Middle ridge** · path — x -45.6 px → -40.8 px; fill #161632 → #0f142c
16. **Far ridge** · path — x -173 px → -170 px; fill #232143 → #171c3a
17. **Mist bank** ×5 · circle — x 1465 px → 1472 px
18. **Cabin** · group — x 1482 px → 1489 px
19. **Fjord water** · rect — fill #35274c → #232242
20. **Sky band** ×14 · rect — fill #141536 → #0b112b
21. **Boat lantern** · circle — opacity 0.79 → 0.94
22. **Lit window** · rect — opacity 0.78 → 0.91
23. **Local hour counter** · counter — draw progress 0.01 → 0.05
24. **Music** — Ambient calm, outro section at 60 bpm, beats 3–3 of the section
25. **Sound effects** — hum @53s

#### 00:54–00:55 · scene 5 “Aurora night” (local 3–4 s) · 209 layers animating in 22 families

1. **Chimney smoke** ×6 · circle — x 56.98 px → 84.18 px; y -110 px → -1.25 px; scale 2.4 → 0.71; opacity 0 → 0.45
2. **Moon** · circle — x 550 px → 567 px; y 482 px → 374 px; opacity 0.92 → 1
3. **Moon halo** · circle — x 478 px → 495 px; y 410 px → 302 px
4. **Wake ring** ×3 · circle — x 1522 px → 1542 px; scale 2.2 → 0.58; opacity 0 → 0.51
5. **Firefly** ×24 · circle — x 808 px → 846 px; y 800 px → 770 px; opacity 0.32 → 0.5
6. **Glitter path** ×10 · rect — x 562 px → 579 px; opacity 0.34 → 0.71
7. **Aurora ribbon** ×3 · path — x 63.02 px → 83.31 px; y 43.31 px → 39.72 px; opacity 0.03 → 0.07
8. **Sailing boat** · group — x 1552 px → 1572 px; y 795 px → 800 px
9. **Cloud** ×6 · path — x 1602 px → 1619 px; opacity 0.38 → 0.35; fill #938da7 → #83889e
10. **Aurora ray** ×21 · rect — x 840 px → 847 px; y 153 px → 143 px; opacity 0.02 → 0.18
11. **Star** ×90 · circle — opacity 0.47 → 0.94
12. **Near cliffs** · path — x 88.8 px → 96 px; fill #090c1c → #060b1a
13. **Water glint** ×16 · rect — x 593 px → 602 px; opacity 0.13 → 0.03
14. **Middle ridge** · path — x -40.8 px → -36 px; fill #0f142c → #0a1328
15. **Far ridge** · path — x -170 px → -168 px; fill #171c3a → #0e1833
16. **Mist bank** ×5 · circle — x 1472 px → 1480 px
17. **Cabin** · group — x 1489 px → 1496 px
18. **Fjord water** · rect — fill #232242 → #111d38
19. **Sky band** ×14 · rect — fill #0b112b → #071026
20. **Local hour counter** · counter — draw progress 0.05 → 0.12
21. **Boat lantern** · circle — opacity 0.94 → 1
22. **Lit window** · rect — opacity oscillates around 0.89
23. **Music** — Ambient calm, outro section at 60 bpm, beats 4–4 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:55–00:56 · scene 5 “Aurora night” (local 4–5 s) · 210 layers animating in 22 families

1. **Chimney smoke** ×6 · circle — x 136 px → 88.1 px; y -110 px → 1.14 px; scale 2.39 → 0.68; opacity 0 → 0.45
2. **Moon halo** · circle — x 495 px → 512 px; y 302 px → 208 px
3. **Moon** · circle — x 567 px → 584 px; y 374 px → 280 px
4. **Wake ring** ×3 · circle — x 1542 px → 1559 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
5. **Firefly** ×24 · circle — x 808 px → 846 px; y 721 px → 693 px; opacity 0.66 → 0.85
6. **Aurora ribbon** ×3 · path — x 83.31 px → 101 px; y 39.72 px → 33.76 px; opacity 0.07 → 0.17
7. **Sailing boat** · group — x 1572 px → 1589 px; y 800 px → 805 px; rotation 1.43° → -1.08°
8. **Glitter path** ×10 · rect — x 565 px → 581 px; opacity 0.74 → 0.5
9. **Cloud** ×6 · path — x 1619 px → 1637 px; fill #83889e → #798599
10. **Aurora ray** ×23 · rect — x oscillates around 1859 px; y 143 px → 153 px; opacity 0 → 0.19
11. **Near cliffs** · path — x 96 px → 103 px; fill #060b1a → #050b19
12. **Star** ×90 · circle — opacity 0.5 → 0.92
13. **Water glint** ×16 (15 moving) · rect — x 919 px → 910 px; opacity 0.03 → 0.13
14. **Middle ridge** · path — x -36 px → -31.2 px; fill #0a1328 → #081226
15. **Far ridge** · path — x -168 px → -166 px; fill #0e1833 → #0b1730
16. **Mist bank** ×5 · circle — x 1480 px → 1487 px
17. **Cabin** · group — x 1496 px → 1503 px
18. **Fjord water** · rect — fill #111d38 → #091a33
19. **Sky band** ×14 · rect — fill #071026 → #071025
20. **Local hour counter** · counter — draw progress 0.12 → 0.23
21. **Progress rail** · line — draw progress 0.82 → 0.84
22. **Lit window** · rect — opacity 0.92 → 0.9
23. **Music** — Ambient calm, outro section at 60 bpm, beats 5–5 of the section
24. **Sound effects** — chime @55s

#### 00:56–00:57 · scene 5 “Aurora night” (local 5–6 s) · 211 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 124 px → 87 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 1559 px → 1574 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
3. **Moon** · circle — x 584 px → 600 px; y 280 px → 214 px
4. **Moon halo** · circle — x 512 px → 528 px; y 208 px → 142 px
5. **Firefly** ×24 · circle — x 1208 px → 1246 px; y 805 px → 782 px; opacity 0.75 → 0.68
6. **Aurora ribbon** ×3 · path — x 123 px → 102 px; y 60.78 px → 56.94 px; opacity 0.08 → 0.19
7. **Aurora ray** ×25 · rect — x 746 px → 739 px; y 143 px → 133 px; opacity 0.24 → 0.03
8. **Cloud** ×6 · path — x 1637 px → 1654 px; fill #798599 → #798598
9. **Glitter path** ×10 · rect — x 581 px → 598 px; opacity 0.5 → 0.7
10. **Sailing boat** · group — x 1589 px → 1604 px; y 805 px → 800 px; rotation -1.08° → -2°
11. **Star** ×90 · circle — opacity 0.94 → 0.52
12. **Water glint** ×16 (15 moving) · rect — x 1401 px → 1410 px; opacity 0.04 → 0.13
13. **Mist bank** ×5 · circle — x 1487 px → 1495 px
14. **Near cliffs** · path — x 103 px → 110 px
15. **Cabin** · group — x 1503 px → 1510 px
16. **Sky band** ×14 · rect — fill #071025 → #070f24
17. **Local hour counter** · counter — draw progress 0.23 → 0.39
18. **Middle ridge** · path — x -31.2 px → -26.4 px
19. **Far ridge** · path — x -166 px → -163 px
20. **Lit window** · rect — opacity oscillates around 0.95
21. **Progress rail** · line — draw progress 0.84 → 0.88
22. **Music** — Ambient calm, outro section at 60 bpm, beats 6–6 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:57–00:58 · scene 5 “Aurora night” (local 6–7 s) · 212 layers animating in 22 families

1. **Chimney smoke** ×6 · circle — x 57.17 px → 85.23 px; y -109 px → 2.94 px; scale 2.39 → 0.65; opacity 0.01 → 0.45
2. **Wake ring** ×3 · circle — x 1574 px → 1587 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Firefly** ×24 · circle — x 888 px → 920 px; y 796 px → 774 px; opacity 0.87 → 0.81
4. **Moon** · circle — x 600 px → 617 px; y 214 px → 188 px
5. **Moon halo** · circle — x 528 px → 545 px; y 142 px → 116 px
6. **Aurora ray** ×24 · rect — x 1470 px → 1456 px; y 127 px → 137 px; opacity 0.24 → 0.02
7. **Aurora ribbon** ×3 · path — x 102 px → 81.84 px; y 56.94 px → 56.28 px; opacity 0.19 → 0.25
8. **Glitter path** ×10 · rect — x 612 px → 629 px; opacity 0.52 → 0.7
9. **Sailing boat** · group — x 1604 px → 1617 px; y 800 px → 795 px; rotation -2° → 0°
10. **Cloud** ×6 · path — x 1654 px → 1671 px
11. **Star** ×90 · circle — opacity 0.94 → 0.52
12. **Water glint** ×16 · rect — x 821 px → 829 px; opacity 0.14 → 0.06
13. **Mist bank** ×5 · circle — x 1495 px → 1502 px
14. **Cabin** · group — x 1510 px → 1518 px
15. **Near cliffs** · path — x 110 px → 118 px
16. **Local hour counter** · counter — draw progress 0.39 → 0.61
17. **Fjord water** · rect — fill #091a33 → #091933
18. **Sky band** ×14 · rect — fill #070f24 → #060f23
19. **Middle ridge** · path — x -26.4 px → -21.6 px
20. **Far ridge** · path — x -163 px → -161 px
21. **Progress rail** · line — draw progress 0.88 → 0.92
22. **Lit window** · rect — opacity 0.92 → 0.94
23. **Music** — Ambient calm, outro section at 60 bpm, beats 7–7 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:58–00:59 · scene 5 “Aurora night” (local 7–8 s) · 214 layers animating in 25 families

1. **Chimney smoke** ×6 · circle — x 135 px → 86.76 px; y -108 px → 4.23 px; scale 2.37 → 0.63; opacity 0.01 → 0.44
2. **Wake ring** ×3 · circle — x 1587 px → 1597 px; scale 2.2 → 0.58; opacity 0 → 0.51
3. **end brand glow** · group — scale 2.4 → 0.96; opacity 0 → 1
4. **Firefly** ×24 · circle — x 1345 px → 1382 px; y 890 px → 862 px; opacity 0.71 → 0.87
5. **Shooting star** · line — opacity 0 → 0.26; draw progress 0 → 1
6. **Aurora ray** ×24 · rect — x 527 px → 509 px; y 142 px → 131 px; opacity 0.06 → 0.25
7. **end brand t** · text “AURORA FJORD” — opacity 0 → 1
8. **Aurora ribbon** ×3 · path — x 95.8 px → 112 px; y 104 px → 111 px; opacity 0.24 → 0.21
9. **Cloud** ×6 · path — x 1671 px → 1689 px; fill #798598 → #798497
10. **Glitter path** ×10 · rect — x 615 px → 631 px; opacity oscillates around 0.74
11. **Moon** · circle — x 617 px → 634 px; y 188 px → 187 px
12. **Moon halo** · circle — x 545 px → 562 px; y 116 px → 115 px
13. **Sailing boat** · group — x 1617 px → 1627 px; y 795 px → 801 px; rotation 0° → 2.01°
14. **Star** ×90 · circle — opacity 0.93 → 0.51
15. **Water glint** ×16 (15 moving) · rect — x 1508 px → 1499 px; opacity 0.03 → 0.11
16. **Mist bank** ×5 · circle — x 1502 px → 1510 px
17. **Near cliffs** · path — x 118 px → 125 px
18. **Cabin** · group — x 1518 px → 1525 px
19. **Fjord water** · rect — fill #091933 → #091932
20. **Sky band** ×14 · rect — fill #060f23 → #060e21
21. **Local hour counter** · counter — draw progress 0.61 → 0.77
22. **Middle ridge** · path — x -21.6 px → -16.8 px
23. **Far ridge** · path — x -161 px → -158 px
24. **Lit window** · rect — opacity oscillates around 0.9
25. **Music** — Ambient calm, outro section at 60 bpm, beats 8–8 of the section
26. **Sound effects** — logoHit @58.98s

#### 00:59–01:00 · scene 5 “Aurora night” (local 8–9 s) · 224 layers animating in 27 families

1. **Chimney smoke** ×6 · circle — x 123 px → 86.3 px; y -107 px → 5.09 px; scale 2.35 → 0.61; opacity 0.02 → 0.38
2. **end tag glow** · group — y 170 px → 30 px; opacity 0 → 1
3. **end spark** ×10 · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
4. **Wake ring** ×3 · circle — x 1597 px → 1604 px; scale 1.92 → 0.3; opacity 0.09 → 0.6
5. **Firefly** ×24 · circle — x 863 px → 828 px; y 723 px → 744 px; opacity 0.85 → 0.66
6. **Aurora ray** ×22 · rect — x 1438 px → 1418 px; y 147 px → 157 px; opacity 0 → 0.19
7. **Aurora ribbon** ×3 · path — x 112 px → 132 px; y 111 px → 118 px; opacity 0.21 → 0.09
8. **end tag t** · text “One day in sixty-four seconds.” — opacity 0 → 1
9. **Cloud** ×6 · path — x 1689 px → 1706 px; fill #798497 → #788496
10. **Glitter path** ×10 · rect — x 628 px → 645 px; opacity 0.69 → 0.47
11. **Moon** · circle — x 634 px → 650 px
12. **Moon halo** · circle — x 562 px → 578 px
13. **Star** ×90 · circle — opacity 0.94 → 0.52
14. **Sailing boat** · group — x 1627 px → 1634 px; y 801 px → 805 px; rotation 2.01° → 1.08°
15. **Water glint** ×16 · rect — x 427 px → 419 px; opacity 0.05 → 0.13
16. **Shooting star** · line — opacity 0.26 → 0
17. **Mist bank** ×5 · circle — x 1510 px → 1517 px
18. **Cabin** · group — x 1525 px → 1532 px
19. **Near cliffs** · path — x 125 px → 132 px
20. **Fjord water** · rect — fill #091932 → #091931
21. **Sky band** ×14 · rect — fill #060e21 → #050d1f
22. **Middle ridge** · path — x -16.8 px → -12 px
23. **Local hour counter** · counter — draw progress 0.77 → 0.88
24. **Far ridge** · path — x -158 px → -156 px
25. **Music** — Ambient calm, outro section at 60 bpm, beats 9–9 of the section
26. **Sound effects** — chime @59.25s, chime @59.26s, chime @59.33s, whoosh @59.45s, chime @59.47s, chime @59.56s, chime @59.63s, chime @59.71s, chime @59.72s, chime @59.85s, chime @59.89s

#### 01:00–01:01 · scene 5 “Aurora night” (local 9–10 s) · 218 layers animating in 24 families

1. **Chimney smoke** ×6 · circle — x 31.89 px → 81.94 px; y -110 px → -2.7 px; scale 2.4 → 0.73; opacity 0 → 0.45
2. **end cta glow** · group — y 240 px → 100 px; opacity 0 → 1
3. **end spark** ×10 (5 moving) · path — rotation 6.97° → 90°; scale 1.19 → 0
4. **Wake ring** ×3 · circle — x 1604 px → 1608 px; scale 2.08 → 0.34; opacity 0.04 → 0.59
5. **Firefly** ×24 · circle — x 1226 px → 1186 px; y 838 px → 849 px; opacity 0.73 → 0.93
6. **Aurora ray** ×24 · rect — x 1292 px → 1272 px; y 145 px → 155 px; opacity 0.04 → 0.25
7. **end cta t** · text “An original procedural scenery study” — opacity 0 → 1
8. **Aurora ribbon** ×3 · path — x 132 px → 153 px; y 118 px → 122 px; opacity oscillates around 0.07
9. **Glitter path** ×10 · rect — x 648 px → 665 px; opacity 0.71 → 0.46
10. **Cloud** ×6 · path — x 1706 px → 1723 px; fill #788496 → #788495
11. **Moon** · circle — x 650 px → 667 px
12. **Moon halo** · circle — x 578 px → 595 px
13. **Star** ×90 · circle — opacity 0.53 → 0.96
14. **Sailing boat** · group — x 1634 px → 1638 px; y 805 px → 799 px; rotation 1.08° → -1.45°
15. **Water glint** ×16 · rect — x 579 px → 587 px; opacity 0.14 → 0.03
16. **Mist bank** ×5 · circle — x 1517 px → 1525 px
17. **Cabin** · group — x 1532 px → 1539 px
18. **Near cliffs** · path — x 132 px → 139 px
19. **Fjord water** · rect — fill #091931 → #081831
20. **Sky band** ×14 · rect — fill #050d1f → #050c1d
21. **Middle ridge** · path — x -12 px → -7.2 px
22. **Far ridge** · path — x -156 px → -154 px
23. **Lit window** · rect — opacity oscillates around 0.96
24. **Local hour counter** · counter — draw progress 0.88 → 0.95
25. **Music** — Ambient calm, outro section at 60 bpm, beats 10–10 of the section
26. **Sound effects** — whoosh @60.15s

#### 01:01–01:02 · scene 5 “Aurora night” (local 10–11 s) · 210 layers animating in 21 families

1. **Chimney smoke** ×6 · circle — x 134 px → 86.17 px; y -105 px → 5.62 px; scale 2.32 → 0.61; opacity 0.04 → 0.23
2. **Wake ring** ×3 · circle — x 1608 px → 1610 px; scale 2.16 → 0.42; opacity 0.01 → 0.56
3. **Firefly** ×24 · circle — x 1500 px → 1528 px; y 750 px → 769 px; opacity 0.94 → 0.63
4. **Aurora ray** ×23 · rect — x 98.65 px → 80.69 px; y 147 px → 137 px; opacity 0.06 → 0.25
5. **Glitter path** ×10 · rect — x 665 px → 681 px; opacity 0.46 → 0.76
6. **Aurora ribbon** ×3 · path — x 95.79 px → 77.19 px; y 18.96 px → 24.37 px; opacity 0.06 → 0.09
7. **Cloud** ×6 · path — x 1723 px → 1741 px; fill #788495 → #788395
8. **Moon** · circle — x 667 px → 684 px
9. **Moon halo** · circle — x 595 px → 612 px
10. **Star** ×90 · circle — opacity 0.5 → 0.96
11. **Water glint** ×16 · rect — x 72.49 px → 81.23 px; opacity 0.13 → 0.03
12. **Mist bank** ×5 · circle — x 1525 px → 1532 px
13. **Cabin** · group — x 1539 px → 1546 px
14. **Near cliffs** · path — x 139 px → 146 px
15. **Fjord water** · rect — fill #081831 → #081830
16. **Sky band** ×14 · rect — fill #050c1d → #040b1c
17. **Sailing boat** · group — x 1638 px → 1640 px; y 799 px → 795 px
18. **Middle ridge** · path — x -7.2 px → -2.4 px
19. **Far ridge** · path — x -154 px → -151 px
20. **Local hour counter** · counter — draw progress 0.95 → 0.99
21. **Lit window** · rect — opacity 0.88 → 0.91
22. **Music** — Ambient calm, outro section at 60 bpm, beats 11–11 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 01:02–01:03 · scene 5 “Aurora night” (local 11–12 s) · 211 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 128 px → 88.16 px; y -110 px → 0.03 px; scale 2.4 → 0.69; opacity 0 → 0.45
2. **Firefly** ×24 · circle — x 1407 px → 1374 px; y 883 px → 907 px; opacity oscillates around 0.55
3. **Wake ring** ×3 · circle — scale 2.2 → 0.58; opacity 0 → 0.51
4. **Aurora ray** ×25 · rect — x 80.69 px → 67.41 px; y 137 px → 127 px; opacity 0.25 → 0
5. **Aurora ribbon** ×3 · path — x 77.19 px → 56.48 px; y 24.37 px → 31.17 px; opacity 0.09 → 0.18
6. **Glitter path** ×10 · rect — x 678 px → 695 px; opacity 0.68 → 0.36
7. **Cloud** ×6 · path — x 1741 px → 1758 px; fill #788395 → #788394
8. **Moon** · circle — x 684 px → 700 px
9. **Moon halo** · circle — x 612 px → 628 px
10. **Star** ×90 · circle — opacity 0.96 → 0.47
11. **Water glint** ×16 · rect — x 913 px → 922 px; opacity 0.14 → 0.03
12. **Sailing boat** · group — y 795 px → 801 px; rotation -1.89° → 0.46°
13. **Mist bank** ×5 · circle — x 1532 px → 1540 px
14. **Near cliffs** · path — x 146 px → 154 px
15. **Cabin** · group — x 1546 px → 1554 px
16. **Fjord water** · rect — fill #081830 → #08172f
17. **Sky band** ×14 · rect — fill #040b1c → #040a1a
18. **Middle ridge** · path — x -2.4 px → 2.4 px
19. **Far ridge** · path — x -151 px → -149 px
20. **Lit window** · rect — opacity 0.91 → 0.97
21. **Music** — Ambient calm, outro section at 60 bpm, beats 12–12 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 01:03–01:04 · scene 5 “Aurora night” (local 12–13 s) · 195 layers animating in 20 families

1. **Chimney smoke** ×6 · circle — x 32.15 px → 84.19 px; y -109 px → 2.13 px; scale 2.39 → 0.66; opacity 0 → 0.45
2. **Wake ring** ×3 · circle — scale 1.92 → 0.3; opacity 0.09 → 0.6
3. **Firefly** ×24 · circle — x 1149 px → 1171 px; y 804 px → 781 px; opacity 0.63 → 0.98
4. **Scene subtitle** · text “Green curtains ripple above the water until dawn” — opacity 1 → 0
5. **Scene title** · text “Then the sky begins to move.” — opacity 1 → 0
6. **Aurora ribbon** ×3 · path — x 56.48 px → 36.17 px; y 31.17 px → 37.71 px; opacity 0.18 → 0.25
7. **Glitter path** ×10 · rect — x 695 px → 711 px; opacity 0.36 → 0.76
8. **Aurora ray** ×22 · rect — x 822 px → 815 px; y 135 px → 145 px; opacity 0.23 → 0
9. **Cloud** ×6 · path — x 1758 px → 1775 px
10. **Moon** · circle — x 700 px → 717 px
11. **Moon halo** · circle — x 628 px → 645 px
12. **Star** ×90 · circle — opacity 0.98 → 0.45
13. **Water glint** ×16 · rect — x 820 px → 812 px; opacity 0.13 → 0.03
14. **Mist bank** ×5 · circle — x 1540 px → 1547 px
15. **Cabin** · group — x 1554 px → 1561 px
16. **Near cliffs** · path — x 154 px → 161 px
17. **Sailing boat** · group — y 801 px → 805 px; rotation 0.46° → 2.2°
18. **Middle ridge** · path — x 2.4 px → 7.2 px
19. **Far ridge** · path — x -149 px → -146 px
20. **Lit window** · rect — opacity 0.97 → 1
21. **Music** — Ambient calm, outro section at 60 bpm, beats 13–13 of the section
22. **Sound effects** — none this second (music and ambience carry it)

