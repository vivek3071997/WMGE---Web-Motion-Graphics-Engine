# SWARM / Particle systems in motion

> A 64-second particle showcase: one seed light becomes a 140-particle spiral galaxy, streams through a flow field with comet trails, links into a drifting constellation network with live connectors, converges into the word SWARM, orbits as a 3D glass-and-gas swarm, then bursts and reforms into a ring for the end card.

**64 s · 6 scenes · 1920×1080 · 30 fps · 1303 animated layers · music: Cinematic tech** · demo: open **▶ Demos → SWARM / Particle systems in motion** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

- Change the formation word: use any 5×7 block letters (extend the glyph table) or place targets on your logo's outline points.
- Recolour the five-colour cycle; keep at least one warm colour for contrast.
- Swap the 3D swarm's core for a device3D or productJar to turn it into a product reveal.
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: `node scripts/build-prompt-demos.cjs --only swarm-particles`, then `node scripts/compose.cjs examples/specs/swarm-particles.spec.json --format 16:9 --stills` and `--video`.
- Re-fit the music after any timing change: `node scripts/music.cjs apply examples/specs/swarm-particles.spec.json --style cinematic-tech --write`.

## Copyable master prompt

Create **SWARM**, an original 64-second generative study that shows six distinct particle behaviours in one continuous story: a single seed of light becomes a galaxy, learns to flow, connects into a network, forms a word, takes on 3D depth, and finally bursts and reforms into a ring that frames the end card. Every particle path is a deterministic function of time (no randomness at render time); use a seeded random only to place them.

### Deliverable

- 64 seconds, 1920×1080 (16:9), 30 fps, 6 scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with `compose.cjs --video`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- Six scenes: Seed to galaxy 10 s · Flow field 12 s · Constellation network 12 s · Formation 12 s · 3D swarm 10 s · Burst and reform 8 s.
- A shared deep-space backdrop in every scene (70 twinkling stars, 4 drifting nebula clouds), a chapter label, a live particle counter and a progress rail.
- Particles are small glowing circles (4–26 px) with a soft same-colour shadow glow; tracks sampled every ~0.4 s with linear easing so motion stays smooth.

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
| `$background` | `#05070f` | space black |
| `$surface` | `#0e1424` | panels |
| `$accent` | `#b388ff` | violet core |
| `$secondary` | `#64ffda` | teal: labels, ripples, rail |
| `$text` | `#f5f7fb` | headlines |
| `$muted` | `#90a4ae` | captions |
| `$line` | `#263238` | dividers |
| `$glow` | `#64ffda` | glow |
| `$highlight` | `#ffe57f` | amber particles |

### Typography and layout

- Chapter label 22 px mono teal at (96, 70); chapter title 48 px extra-bold at (96, 108) rising in at 0.5 s and fading 0.4 s before the cut.
- Particle counter 30 px extra-bold, right-aligned top-right, counting the particles on screen.
- Formation scene uses the 5×7 pixel grid (36 px cells) as particle targets rather than a font.

### Layer stack (back to front)

1. **Nebula ×4 + stars ×70** — slow drifting colour clouds at 5–7.5 % opacity and individually twinkling stars
2. **Seed light (scene 1)** — white core with teal glow pulsing on a heartbeat curve
3. **Galaxy particles ×140** — two arms; each particle is born 1.6–4 s in, grows to its radius (0 → 30–450 px) and orbits with differential speed (inner faster), flattened to 0.55 for perspective
4. **Flow particles ×150 + comet trails ×50** — advected left-to-right through a sine/cosine field, wrapping around; every third particle drags a fading trail
5. **Network nodes ×36 + links ×48** — nodes drift on Lissajous paths and pulse in a wave from the centre; links draw in one by one and every third streams particles; three signal ripples expand
6. **Formation particles (one per pixel cell)** — converge on staggered easeInOut paths into SWARM, hold, ripple as a travelling wave, then scatter upward
7. **3D swarm** — glass core breathing, a gas halo, 32 glass/liquid-metal/gas orbs on three tilted orbits; the camera orbits 90° and dollies in; 40 2D sparks drift across the front
8. **Burst particles ×120** — explode outward (easeOut cubic), slow, then reform on a 420 px ellipse that frames the end card and keeps shimmering
9. **HUD** — chapter label, title, particle counter, progress rail; end card with brand, tagline and credit

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
| 1 | Seed to galaxy | 00:00–00:10 (10 s) | 240 | Seed pulses twice, then the galaxy unspools arm by arm while the camera eases out. |
| 2 | Flow field | 00:10–00:22 (12 s) | 305 | Particles stream across the frame through the field; trails show direction. |
| 3 | Constellation network | 00:22–00:34 (12 s) | 186 | Links draw in, signal ripples pulse out three times, the camera pushes in slowly. |
| 4 | Formation | 00:34–00:46 (12 s) | 198 | Particles converge into SWARM by ~4.2 s, ripple 5–9 s, scatter up at 9.5 s. |
| 5 | 3D swarm | 00:46–00:56 (10 s) | 140 | The 3D swarm orbits as the camera circles and approaches. |
| 6 | Burst and reform | 00:56–01:04 (8 s) | 234 | Flash and burst at 0 s, reform by 3.6 s, end card slams in. |

### Camera, motion and easing

- Use deterministic path functions (polar spirals, flow fields, Lissajous, lerps) and sample them; never hand-key hundreds of particles.
- Stagger births and convergences (0.01–0.02 s per particle) so shapes build progressively.
- Keep each scene under 400 layers: about 150 particles + backdrop + HUD.

### Sound and music

- Music: **Cinematic tech** (Pulsing synth arps, wide pads, deep sub hits and risers. Product launches, tech reveals, feature tours.) arranged to the edit: intro 0.05–10 s @ 100 bpm · main 10–50 s @ 100 bpm · build 50–56 s @ 100 bpm · outro 56–64 s @ 100 bpm.
- A hum and chime as the seed wakes, a rising whoosh as the galaxy forms, a power-on and three chimes for the network ripples, an arp riser into the formation and a logo hit when it locks, an explosion on the burst and a final logo hit.
- Sound-effect cues (absolute seconds): hum 0.2, chime 0.8, whooshUp 1.6, whoosh 10, powerOn 22, chime 24, chime 27, chime 30, arpRiser 34.4, logoHit 36.8, chime 37.07, chime 37.08, chime 37.14, chime 37.15, chime 37.25, chime 37.37, chime 37.66, chime 37.75, chime 37.85, chime 38.1, chime 38.16, chime 38.19, whooshUp 43.5, whoosh 46, explosion 56, logoHit 59.6, logoHit 59.78, whoosh 60.25, whoosh 60.95.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.


## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

#### 00:00–00:01 · scene 1 “Seed to galaxy” (local 0–1 s) · 98 layers animating in 20 families

1. **Diagonal light sweep** · rect — x -600 px → -340 px
2. **Chapter title** · text “One point of light.” — y 140 px → 111 px; opacity 0 → 0.91
3. **Lens flare** ×3 · circle — x 890 px → 921 px; y 470 px → 482 px; opacity 0.08 → 0.04
4. **Focus reticle ring** · path — rotation 0° → 40.02°; opacity 0.23 → 0.36
5. **Edge ruler bottom** · path — x 0 px → -37.51 px
6. **Edge ruler top** · path — x -40 px → -2.49 px
7. **Signal meter bar** ×5 · rect — y 1021 px → 1039 px; height 29.2 px → 11.5 px
8. **Chapter label** · text “01 · SEED” — opacity 0 → 1
9. **Seed light** · circle — scale 0.2 → 1.15
10. **Particle counter** · counter — draw progress 0 → 0.58
11. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.52 → 0.12
12. **Dashed orbit ring** · path — rotation 0° → -12.01°; opacity 0.2 → 0.27
13. **Nebula** ×4 · circle — x 1015 px → 1027 px
14. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.35 → 0.12
15. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.5 → 0.3
16. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.32 → 0.49
17. **Background star** ×70 · circle — opacity 0.22 → 0.45
18. **Camera rig** · group — scale 1.3 → 1.13
19. **Timecode readout** · counter — draw progress 0 → 0.1
20. **Focus reticle pulse** · circle — scale 1 → 1.1
21. **Music** — Cinematic tech, intro section at 100 bpm, beats 0–1 of the section
22. **Sound effects** — hum @0.2s, chime @0.8s

#### 00:01–00:02 · scene 1 “Seed to galaxy” (local 1–2 s) · 120 layers animating in 20 families

1. **Diagonal light sweep** · rect — x -340 px → -80 px
2. **Focus reticle ring** · path — rotation 40.02° → 80°; opacity 0.36 → 0.22
3. **Lens flare** ×3 · circle — x 946 px → 972 px; y 507 px → 518 px; opacity 0.07 → 0.04
4. **Galaxy particle** ×24 · circle — x 954 px → 952 px; y 534 px → 540 px; opacity 0 → 0.97
5. **Signal meter bar** ×5 · rect — y 1039 px → 1022 px; height 11.5 px → 27.76 px
6. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
7. **Edge ruler top** · path — x -2.49 px → -19.96 px
8. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.12 → 0.51
9. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.49 → 0.11
10. **Nebula** ×3 · circle — x 676 px → 688 px
11. **Dashed orbit ring** · path — rotation -12.01° → -24°
12. **Particle counter** · counter — draw progress 0.58 → 0.88
13. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.12 → 0.34
14. **Background star** ×70 · circle — opacity 0.42 → 0.16
15. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.3 → 0.15
16. **Chapter title** · text “One point of light.” — y 111 px → 108 px; opacity 0.91 → 1
17. **Seed light** · circle — scale 1.15 → 1
18. **Timecode readout** · counter — draw progress 0.1 → 0.2
19. **Focus reticle pulse** · circle — scale 1.1 → 1.19
20. **Camera rig** · group — scale 1.13 → 1.04
21. **Music** — Cinematic tech, intro section at 100 bpm, beats 2–3 of the section
22. **Sound effects** — whooshUp @1.6s

#### 00:02–00:03 · scene 1 “Seed to galaxy” (local 2–3 s) · 188 layers animating in 18 families

1. **Diagonal light sweep** · rect — x -80 px → 180 px
2. **Galaxy particle** ×94 · circle — x 955 px → 1078 px; y 535 px → 573 px; opacity 0 → 0.85
3. **Focus reticle ring** · path — rotation 80° → 120°; opacity 0.22 → 0.09
4. **Lens flare** ×3 · circle — x 997 px → 1014 px; y 543 px → 551 px; opacity 0.07 → 0.03
5. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.97 px → 19.16 px
6. **Edge ruler top** · path — x -19.96 px → -37.48 px
7. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
8. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.15 → 0.52
9. **Dashed orbit ring** · path — rotation -24° → -36°; opacity 0.28 → 0.24
10. **Nebula** ×3 · circle — x 1039 px → 1051 px
11. **Frame bracket top left** · path — scale 0.93 → 1.02; opacity 0.11 → 0.38
12. **Frame bracket bottom left** · path — scale 1.07 → 0.99; opacity 0.51 → 0.28
13. **Background star** ×70 · circle — opacity 0.16 → 0.41
14. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.34 → 0.47
15. **Particle counter** · counter — draw progress 0.88 → 0.98
16. **Timecode readout** · counter — draw progress 0.2 → 0.3
17. **Focus reticle pulse** · circle — scale 1.19 → 1.28
18. **Camera rig** · group — scale 1.04 → 1
19. **Music** — Cinematic tech, intro section at 100 bpm, beats 4–5 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:03–00:04 · scene 1 “Seed to galaxy” (local 3–4 s) · 232 layers animating in 17 families

1. **Galaxy particle** ×140 · circle — x 975 px → 1324 px; y 528 px → 479 px; opacity 0.32 → 0.64
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Focus reticle ring** · path — rotation 120° → 160°; opacity 0.09 → 0.24
4. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.47 → 0.11
5. **Dashed orbit ring** · path — rotation -36° → -48°; opacity 0.24 → 0.16
6. **Lens flare** ×3 · circle — x 964 px → 970 px; y 501 px → 507 px; opacity 0.02 → 0.06
7. **Signal meter bar** ×5 (4 moving) · rect — y 1027 px → 1033 px; height 23.12 px → 17.08 px
8. **Nebula** ×3 · circle — x 700 px → 712 px
9. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.52 → 0.24
10. **Background star** ×70 · circle — opacity 0.42 → 0.16
11. **Frame bracket bottom left** · path — scale 0.99 → 0.95; opacity 0.28 → 0.17
12. **Timecode readout** · counter — draw progress 0.3 → 0.4
13. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.38 → 0.44
14. **Focus reticle pulse** · circle — scale 1.28 → 1.37
15. **Edge ruler bottom** · path — x -2.52 px → 0 px
16. **Edge ruler top** · path — x -37.48 px → -40 px
17. **Progress rail** · line — draw progress 0.02 → 0.04
18. **Music** — Cinematic tech, intro section at 100 bpm, beats 5–6 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:04–00:05 · scene 1 “Seed to galaxy” (local 4–5 s) · 234 layers animating in 18 families

1. **Galaxy particle** ×140 · circle — x 958 px → 1411 px; y 538 px → 328 px
2. **Diagonal light sweep** · rect — x 440 px → 700 px
3. **Focus reticle ring** · path — rotation 160° → 200°; opacity 0.24 → 0.35
4. **Edge ruler bottom** · path — x 0 px → -37.53 px
5. **Edge ruler top** · path — x -40 px → -2.47 px
6. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 16.06 px → 26.94 px
7. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.17 → 0.52
8. **Frame bracket top left** · path — scale 1.04 → 0.93; opacity 0.44 → 0.11
9. **Dashed orbit ring** · path — rotation -48° → -60°; opacity 0.16 → 0.11
10. **Nebula** ×3 · circle — x 1063 px → 1075 px
11. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.11 → 0.4
12. **Lens flare** ×3 · circle — x 995 px → 988 px; y 532 px → 535 px; opacity 0.03 → 0.07
13. **Background star** ×70 · circle — opacity 0.17 → 0.42
14. **Timecode readout** · counter — draw progress 0.4 → 0.5
15. **Focus reticle pulse** · circle — scale 1.37 → 1.45
16. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.24 → 0.2
17. **Progress rail** · line — draw progress 0.04 → 0.08
18. **Seed light** · circle — scale 1.01 → 1.04
19. **Music** — Cinematic tech, intro section at 100 bpm, beats 7–8 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:05–00:06 · scene 1 “Seed to galaxy” (local 5–6 s) · 233 layers animating in 18 families

1. **Galaxy particle** ×140 · circle — x 1127 px → 1340 px; y 225 px → 281 px
2. **Diagonal light sweep** · rect — x 700 px → 960 px
3. **Focus reticle ring** · path — rotation 200° → 240°; opacity 0.35 → 0.2
4. **Signal meter bar** ×5 · rect — y oscillates around 1035 px; height oscillates around 15.22 px
5. **Lens flare** ×3 · circle — x 1013 px → 994 px; y 560 px → 559 px; opacity 0.04 → 0.07
6. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
7. **Edge ruler top** · path — x -2.47 px → -19.87 px
8. **Frame bracket top left** · path — scale 0.93 → 1.04; opacity 0.11 → 0.44
9. **Frame bracket top right** · path — scale 0.96 → 1.07; opacity 0.2 → 0.52
10. **Frame bracket bottom left** · path — scale 1.07 → 0.97; opacity 0.52 → 0.22
11. **Dashed orbit ring** · path — rotation -60° → -72°
12. **Nebula** ×2 · circle — x 1075 px → 1087 px
13. **Background star** ×70 · circle — opacity 0.42 → 0.17
14. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.54
15. **Timecode readout** · counter — draw progress 0.5 → 0.6
16. **Focus reticle pulse** · circle — scale 1.45 → 1.53
17. **Seed light** · circle — scale 1.04 → 1.1
18. **Progress rail** · line — draw progress 0.08 → 0.12
19. **Music** — Cinematic tech, intro section at 100 bpm, beats 9–10 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:06–00:07 · scene 1 “Seed to galaxy” (local 6–7 s) · 233 layers animating in 18 families

1. **Galaxy particle** ×140 · circle — x 780 px → 580 px; y 825 px → 757 px
2. **Diagonal light sweep** · rect — x 960 px → 1220 px
3. **Focus reticle ring** · path — rotation 240° → 280°; opacity 0.2 → 0.1
4. **Lens flare** ×3 · circle — x 944 px → 917 px; y 509 px → 504 px; opacity 0.05 → 0.02
5. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 17.17 px → 28.11 px
6. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
7. **Edge ruler top** · path — x -19.87 px → -37.46 px
8. **Dashed orbit ring** · path — rotation -72° → -84°; opacity 0.13 → 0.2
9. **Frame bracket top right** · path — scale 1.07 → 0.95; opacity 0.52 → 0.18
10. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.42 → 0.1
11. **Nebula** ×2 · circle — x 736 px → 748 px
12. **Background star** ×70 · circle — opacity 0.16 → 0.42
13. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.1
14. **Timecode readout** · counter — draw progress 0.6 → 0.7
15. **Frame bracket top left** · path — scale 1.04 → 1.02; opacity 0.44 → 0.38
16. **Focus reticle pulse** · circle — scale 1.53 → 1.6
17. **Seed light** · circle — scale 1.1 → 1.16
18. **Progress rail** · line — draw progress 0.12 → 0.14
19. **Music** — Cinematic tech, intro section at 100 bpm, beats 10–11 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:07–00:08 · scene 1 “Seed to galaxy” (local 7–8 s) · 231 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **Galaxy particle** ×140 · circle — x 766 px → 580 px; y 788 px → 715 px
3. **Focus reticle ring** · path — rotation 280° → 320°; opacity 0.1 → 0.26
4. **Lens flare** ×2 · circle — x 967 px → 935 px; y 554 px → 547 px; opacity 0.08 → 0.04
5. **Signal meter bar** ×5 · rect — y 1022 px → 1033 px; height 28.11 px → 17.02 px
6. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.1 → 0.46
7. **Dashed orbit ring** · path — rotation -84° → -96°; opacity 0.2 → 0.27
8. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.22 → 0.53
9. **Nebula** ×2 · circle — x 1099 px → 1111 px
10. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.38 → 0.11
11. **Background star** ×70 · circle — opacity 0.41 → 0.15
12. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.18 → 0.26
13. **Timecode readout** · counter — draw progress 0.7 → 0.8
14. **Edge ruler top** · path — x -37.46 px → -40 px
15. **Edge ruler bottom** · path — x -2.54 px → 0 px
16. **Focus reticle pulse** · circle — scale 1.6 → 1.67
17. **Seed light** · circle — scale 1.16 → 1.19
18. **Music** — Cinematic tech, intro section at 100 bpm, beats 12–13 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:08–00:09 · scene 1 “Seed to galaxy” (local 8–9 s) · 230 layers animating in 16 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Galaxy particle** ×140 · circle — x 1144 px → 1306 px; y 325 px → 402 px
3. **Focus reticle ring** · path — rotation 320° → 360°; opacity 0.26 → 0.35
4. **Lens flare** ×3 · circle — x 885 px → 855 px; y 497 px → 487 px; opacity 0.02 → 0.05
5. **Edge ruler bottom** · path — x 0 px → -37.55 px
6. **Edge ruler top** · path — x -40 px → -2.45 px
7. **Signal meter bar** ×5 · rect — y 1035 px → 1022 px; height 15.31 px → 27.97 px
8. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.11 → 0.49
9. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.53 → 0.16
10. **Nebula** · circle — x 1111 px → 1123 px
11. **Dashed orbit ring** · path — rotation -96° → -108°
12. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.26 → 0.52
13. **Background star** ×70 · circle — opacity 0.15 → 0.41
14. **Frame bracket bottom right** · path — scale 1.05 → 1.02; opacity 0.46 → 0.36
15. **Timecode readout** · counter — draw progress 0.8 → 0.9
16. **Focus reticle pulse** · circle — scale 1.67 → 1.73
17. **Music** — Cinematic tech, intro section at 100 bpm, beats 14–15 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:09–00:10 · scene 1 “Seed to galaxy” (local 9–10 s) · 231 layers animating in 17 families

1. **Galaxy particle** ×140 · circle — x 1473 px → 1292 px; y 777 px → 861 px
2. **Diagonal light sweep** · rect — x 1740 px → 2000 px
3. **Focus reticle ring** · path — rotation 360° → 400°; opacity 0.35 → 0.19
4. **Lens flare** ×3 · circle — x 880 px → 854 px; y 512 px → 501 px; opacity 0.02 → 0.06
5. **Chapter title** · text “One point of light.” — opacity 1 → 0
6. **Signal meter bar** ×5 · rect — y 1022 px → 1034 px; height 27.97 px → 16.16 px
7. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
8. **Edge ruler top** · path — x -2.45 px → -19.87 px
9. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.52 → 0.13
10. **Dashed orbit ring** · path — rotation -108° → -120°; opacity 0.29 → 0.24
11. **Nebula** · circle — x 1123 px → 1135 px
12. **Frame bracket bottom right** · path — scale 1.02 → 0.93; opacity 0.36 → 0.11
13. **Background star** ×70 · circle — opacity 0.41 → 0.15
14. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.49 → 0.31
15. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.16 → 0.28
16. **Timecode readout** · counter — draw progress 0.9 → 1
17. **Focus reticle pulse** · circle — scale 1.73 → 1.79
18. **Music** — Cinematic tech, intro section at 100 bpm, beats 15–16 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:10–00:11 · scene 2 “Flow field” (local 0–1 s) · 294 layers animating in 20 families

1. **Flow particle** ×150 · circle — x 2008 px → -291 px; y 320 px → 194 px
2. **Comet trail** ×50 · circle — x 1950 px → -268 px; y 840 px → 683 px
3. **Diagonal light sweep** · rect — x 2000 px → 2260 px
4. **Chapter title** · text “It learns to move together.” — y 140 px → 111 px; opacity 0 → 0.91
5. **Focus reticle ring** · path — rotation 400° → 440°; opacity 0.19 → 0.1
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Chapter label** · text “02 · FLOW” — opacity 0 → 1
9. **Particle counter** · counter — draw progress 0 → 1
10. **Lens flare** ×3 · circle — x 879 px → 864 px; y 526 px → 514 px; opacity 0.03 → 0.07
11. **Signal meter bar** ×5 · rect — y 1026 px → 1039 px; height 24.39 px → 10.52 px
12. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.11 → 0.51
13. **Dashed orbit ring** · path — rotation -120° → -132°; opacity 0.24 → 0.16
14. **Nebula** ×2 · circle — x 1135 px → 1147 px
15. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.28 → 0.51
16. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.13 → 0.33
17. **Background star** ×70 · circle — opacity 0.15 → 0.41
18. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.31 → 0.14
19. **Timecode readout** · counter — draw progress 0 → 0.08
20. **Focus reticle pulse** · circle — scale 1.79 → 1.77
21. **Music** — Cinematic tech, main section at 100 bpm, beats 1–2 of the section
22. **Sound effects** — whoosh @10s

#### 00:11–00:12 · scene 2 “Flow field” (local 1–2 s) · 292 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 2260 px → -83.03 px
2. **Flow particle** ×150 · circle — x 2082 px → -209 px; y 779 px → 736 px
3. **Comet trail** ×50 · circle — x 2002 px → -245 px; y 429 px → 384 px
4. **Focus reticle ring** · path — rotation 440° → 480°; opacity 0.1 → 0.27
5. **Signal meter bar** ×5 · rect — y 1037 px → 1021 px; height 13.13 px → 28.93 px
6. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
7. **Edge ruler top** · path — x -2.49 px → -19.96 px
8. **Lens flare** ×3 · circle — x 814 px → 810 px; y 464 px → 452 px; opacity 0.06 → 0.02
9. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.51 → 0.12
10. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.14 → 0.52
11. **Dashed orbit ring** · path — rotation -132° → -144°; opacity 0.16 → 0.11
12. **Nebula** ×2 · circle — x 1147 px → 1159 px
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.51 → 0.29
14. **Background star** ×70 · circle — opacity 0.21 → 0.44
15. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.33 → 0.48
16. **Chapter title** · text “It learns to move together.” — y 111 px → 108 px; opacity 0.91 → 1
17. **Timecode readout** · counter — draw progress 0.08 → 0.17
18. **Focus reticle pulse** · circle — scale 1.77 → 1.74
19. **Music** — Cinematic tech, main section at 100 bpm, beats 2–3 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:12–00:13 · scene 2 “Flow field” (local 2–3 s) · 290 layers animating in 17 families

1. **Flow particle** ×150 · circle — x 2084 px → -254 px; y 280 px → 336 px
2. **Comet trail** ×50 · circle — x 2064 px → -273 px; y 291 px → 331 px
3. **Diagonal light sweep** · rect — x -83.03 px → -340 px
4. **Focus reticle ring** · path — rotation 480° → 520°; opacity 0.27 → 0.35
5. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 28.93 px → 18.12 px
6. **Lens flare** ×3 · circle — x 835 px → 844 px; y 477 px → 468 px; opacity 0.06 → 0.02
7. **Edge ruler top** · path — x -19.96 px → -37.48 px
8. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
9. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.48 → 0.11
10. **Nebula** · circle — x 443 px → 455 px
11. **Dashed orbit ring** · path — rotation -144° → -156°
12. **Frame bracket top left** · path — scale 1.07 → 0.98; opacity 0.52 → 0.25
13. **Frame bracket bottom left** · path — scale 0.93 → 1.01; opacity 0.12 → 0.36
14. **Background star** ×70 · circle — opacity 0.44 → 0.21
15. **Frame bracket bottom right** · path — scale 0.99 → 0.94; opacity 0.29 → 0.16
16. **Timecode readout** · counter — draw progress 0.17 → 0.25
17. **Focus reticle pulse** · circle — scale 1.74 → 1.7
18. **Music** — Cinematic tech, main section at 100 bpm, beats 4–5 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:13–00:14 · scene 2 “Flow field” (local 3–4 s) · 290 layers animating in 17 families

1. **Flow particle** ×150 · circle — x 2117 px → -202 px; y 667 px → 814 px
2. **Comet trail** ×50 · circle — x 2060 px → -237 px; y 358 px → 489 px
3. **Diagonal light sweep** · rect — x -340 px → -79.91 px
4. **Focus reticle ring** · path — rotation 520° → 560°; opacity 0.35 → 0.17
5. **Lens flare** ×2 · circle — x 869 px → 890 px; y 493 px → 485 px; opacity 0.05 → 0.01
6. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.77 px → 18.81 px
7. **Frame bracket bottom right** · path — scale 0.94 → 1.07; opacity 0.16 → 0.52
8. **Dashed orbit ring** · path — rotation -156° → -168°; opacity 0.13 → 0.2
9. **Nebula** ×2 · circle — x 260 px → 272 px
10. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.11 → 0.4
11. **Background star** ×70 · circle — opacity 0.42 → 0.17
12. **Frame bracket bottom left** · path — scale 1.01 → 1.05; opacity 0.36 → 0.46
13. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.25 → 0.19
14. **Edge ruler bottom** · path — x -2.52 px → 0 px
15. **Edge ruler top** · path — x -37.48 px → -40 px
16. **Timecode readout** · counter — draw progress 0.25 → 0.33
17. **Focus reticle pulse** · circle — scale 1.7 → 1.65
18. **Music** — Cinematic tech, main section at 100 bpm, beats 6–7 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:14–00:15 · scene 2 “Flow field” (local 4–5 s) · 290 layers animating in 18 families

1. **Flow particle** ×150 · circle — x 2091 px → -237 px; y 378 px → 553 px
2. **Comet trail** ×50 · circle — x 2071 px → -257 px; y 385 px → 560 px
3. **Diagonal light sweep** · rect — x -79.91 px → 180 px
4. **Focus reticle ring** · path — rotation 560° → 600°; opacity 0.17 → 0.11
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Lens flare** ×2 · circle — x 865 px → 893 px; y 460 px → 456 px; opacity 0.01 → 0.05
8. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.46 → 0.11
9. **Dashed orbit ring** · path — rotation -168° → -180°; opacity 0.2 → 0.27
10. **Frame bracket top left** · path — scale 0.96 → 1.07; opacity 0.19 → 0.52
11. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.52 → 0.22
12. **Nebula** ×2 · circle — x 272 px → 284 px
13. **Signal meter bar** ×5 (4 moving) · rect — y 1027 px → 1032 px; height 22.96 px → 17.94 px
14. **Background star** ×70 · circle — opacity 0.17 → 0.4
15. **Timecode readout** · counter — draw progress 0.33 → 0.42
16. **Frame bracket top right** · path — scale oscillates around 1.08; opacity 0.4 → 0.43
17. **Focus reticle pulse** · circle — scale 1.65 → 1.6
18. **Progress rail** · line — draw progress 0.18 → 0.21
19. **Music** — Cinematic tech, main section at 100 bpm, beats 7–8 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:15–00:16 · scene 2 “Flow field” (local 5–6 s) · 292 layers animating in 18 families

1. **Comet trail** ×50 · circle — x 2072 px → -198 px; y 648 px → 790 px
2. **Flow particle** ×150 · circle — x 2091 px → -178 px; y 646 px → 778 px
3. **Diagonal light sweep** · rect — x 180 px → 440 px
4. **Focus reticle ring** · path — rotation 600° → 640°; opacity 0.11 → 0.28
5. **Lens flare** ×3 · circle — x 918 px → 949 px; y 481 px → 480 px; opacity 0.02 → 0.06
6. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 15.96 px → 27.1 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket top left** · path — scale 1.07 → 0.96; opacity 0.52 → 0.19
10. **Frame bracket top right** · path — scale 1.04 → 0.93; opacity 0.43 → 0.11
11. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.11 → 0.42
12. **Dashed orbit ring** · path — rotation -180° → -192°
13. **Nebula** ×2 · circle — x 284 px → 296 px
14. **Background star** ×70 · circle — opacity 0.22 → 0.45
15. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.09
16. **Timecode readout** · counter — draw progress 0.42 → 0.5
17. **Focus reticle pulse** · circle — scale 1.6 → 1.54
18. **Progress rail** · line — draw progress 0.21 → 0.25
19. **Music** — Cinematic tech, main section at 100 bpm, beats 9–10 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:16–00:17 · scene 2 “Flow field” (local 6–7 s) · 292 layers animating in 18 families

1. **Flow particle** ×150 · circle — x 2087 px → -218 px; y 242 px → 273 px
2. **Comet trail** ×50 · circle — x 2115 px → -112 px; y 373 px → 382 px
3. **Diagonal light sweep** · rect — x 440 px → 700 px
4. **Focus reticle ring** · path — rotation 640° → 680°; opacity 0.28 → 0.34
5. **Lens flare** ×3 · circle — x 899 px → 929 px; y 430 px → 433 px; opacity 0.07 → 0.03
6. **Signal meter bar** ×5 · rect — y oscillates around 1035 px; height oscillates around 15.18 px
7. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
8. **Edge ruler top** · path — x -19.87 px → -37.46 px
9. **Frame bracket top right** · path — scale 0.93 → 1.05; opacity 0.11 → 0.45
10. **Dashed orbit ring** · path — rotation -192° → -204°; opacity 0.28 → 0.23
11. **Frame bracket bottom right** · path — scale 0.96 → 1.07; opacity 0.21 → 0.52
12. **Nebula** ×2 · circle — x 296 px → 308 px
13. **Background star** ×70 · circle — opacity 0.44 → 0.21
14. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity oscillates around 0.54
15. **Frame bracket top left** · path — scale 0.96 → 0.98; opacity 0.19 → 0.25
16. **Timecode readout** · counter — draw progress 0.5 → 0.58
17. **Focus reticle pulse** · circle — scale 1.54 → 1.46
18. **Progress rail** · line — draw progress 0.25 → 0.29
19. **Music** — Cinematic tech, main section at 100 bpm, beats 11–12 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:17–00:18 · scene 2 “Flow field” (local 7–8 s) · 293 layers animating in 18 families

1. **Flow particle** ×150 · circle — x 2148 px → -113 px; y 148 px → 45.04 px
2. **Comet trail** ×50 · circle — x 1874 px → 482 px; y 435 px → 555 px
3. **Diagonal light sweep** · rect — x 700 px → 960 px
4. **Focus reticle ring** · path — rotation 680° → 720°; opacity 0.34 → 0.16
5. **Lens flare** ×3 · circle — x 954 px → 978 px; y 458 px → 464 px; opacity 0.06 → 0.03
6. **Signal meter bar** ×5 · rect — y 1022 px → 1036 px; height 28.02 px → 14.3 px
7. **Dashed orbit ring** · path — rotation -204° → -216°; opacity 0.23 → 0.16
8. **Frame bracket bottom right** · path — scale 1.07 → 0.95; opacity 0.52 → 0.17
9. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.4 → 0.11
10. **Nebula** ×3 · circle — x 868 px → 880 px
11. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.25 → 0.51
12. **Background star** ×70 · circle — opacity 0.41 → 0.15
13. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.45 → 0.37
14. **Edge ruler top** · path — x -37.46 px → -40 px
15. **Edge ruler bottom** · path — x -2.54 px → 0 px
16. **Timecode readout** · counter — draw progress 0.58 → 0.67
17. **Focus reticle pulse** · circle — scale 1.46 → 1.39
18. **Progress rail** · line — draw progress 0.29 → 0.32
19. **Music** — Cinematic tech, main section at 100 bpm, beats 12–13 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:18–00:19 · scene 2 “Flow field” (local 8–9 s) · 292 layers animating in 17 families

1. **Flow particle** ×150 · circle — x 2117 px → -209 px; y 605 px → 460 px
2. **Comet trail** ×50 · circle — x 2146 px → -120 px; y 594 px → 446 px
3. **Diagonal light sweep** · rect — x 960 px → 1220 px
4. **Focus reticle ring** · path — rotation 720° → 760°; opacity 0.16 → 0.11
5. **Edge ruler bottom** · path — x 0 px → -37.55 px
6. **Edge ruler top** · path — x -40 px → -2.45 px
7. **Signal meter bar** ×5 · rect — y 1036 px → 1024 px; height 14.3 px → 26.34 px
8. **Lens flare** ×3 · circle — x 1003 px → 1017 px; y 489 px → 498 px; opacity 0.06 → 0.02
9. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.51 → 0.14
10. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.11 → 0.47
11. **Dashed orbit ring** · path — rotation -216° → -228°; opacity 0.16 → 0.11
12. **Nebula** ×3 · circle — x 880 px → 892 px
13. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.37 → 0.12
14. **Background star** ×70 · circle — opacity 0.15 → 0.41
15. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.17 → 0.27
16. **Timecode readout** · counter — draw progress 0.67 → 0.75
17. **Focus reticle pulse** · circle — scale 1.39 → 1.3
18. **Music** — Cinematic tech, main section at 100 bpm, beats 14–15 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:19–00:20 · scene 2 “Flow field” (local 9–10 s) · 291 layers animating in 17 families

1. **Flow particle** ×150 · circle — x 2152 px → -164 px; y 852 px → 695 px
2. **Comet trail** ×50 · circle — x 2054 px → -219 px; y 675 px → 545 px
3. **Diagonal light sweep** · rect — x 1220 px → 1480 px
4. **Focus reticle ring** · path — rotation 760° → 800°; opacity 0.11 → 0.3
5. **Signal meter bar** ×5 · rect — y 1033 px → 1023 px; height 16.53 px → 26.98 px
6. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
7. **Edge ruler top** · path — x -2.45 px → -19.78 px
8. **Frame bracket top right** · path — scale 0.93 → 1.06; opacity 0.12 → 0.5
9. **Lens flare** ×2 · circle — x 967 px → 969 px; y 448 px → 459 px; opacity 0.03 → 0.07
10. **Dashed orbit ring** · path — rotation -228° → -240°; opacity 0.11 → 0.13
11. **Nebula** ×3 · circle — x 892 px → 904 px
12. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.27 → 0.51
13. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.14 → 0.32
14. **Background star** ×70 · circle — opacity 0.23 → 0.45
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.47 → 0.34
16. **Focus reticle pulse** · circle — scale 1.3 → 1.21
17. **Timecode readout** · counter — draw progress 0.75 → 0.83
18. **Music** — Cinematic tech, main section at 100 bpm, beats 16–17 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:20–00:21 · scene 2 “Flow field” (local 10–11 s) · 293 layers animating in 17 families

1. **Comet trail** ×50 · circle — x 2151 px → -164 px; y 571 px → 419 px
2. **Flow particle** ×150 · circle — x 2170 px → -144 px; y 564 px → 425 px
3. **Diagonal light sweep** · rect — x 1480 px → 1740 px
4. **Focus reticle ring** · path — rotation 800° → 840°; opacity 0.3 → 0.33
5. **Signal meter bar** ×5 · rect — y 1027 px → 1040 px; height 22.63 px → 9.79 px
6. **Lens flare** ×3 · circle — x 994 px → 983 px; y 484 px → 496 px; opacity 0.04 → 0.08
7. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
8. **Edge ruler top** · path — x -19.78 px → -37.44 px
9. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.51 → 0.12
10. **Dashed orbit ring** · path — rotation -240° → -252°; opacity 0.13 → 0.2
11. **Nebula** ×4 · circle — x 1255 px → 1267 px
12. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.34 → 0.12
13. **Frame bracket top right** · path — scale 1.06 → 0.99; opacity 0.5 → 0.3
14. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.32 → 0.49
15. **Background star** ×70 · circle — opacity 0.44 → 0.21
16. **Focus reticle pulse** · circle — scale 1.21 → 1.12
17. **Timecode readout** · counter — draw progress 0.83 → 0.92
18. **Music** — Cinematic tech, main section at 100 bpm, beats 17–18 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:21–00:22 · scene 2 “Flow field” (local 11–12 s) · 294 layers animating in 18 families

1. **Comet trail** ×50 · circle — x 2096 px → -229 px; y 297 px → 210 px
2. **Flow particle** ×150 · circle — x 2116 px → -210 px; y 288 px → 218 px
3. **Diagonal light sweep** · rect — x 1740 px → 2000 px
4. **Focus reticle ring** · path — rotation 840° → 880°; opacity 0.33 → 0.14
5. **Lens flare** ×3 · circle — x 958 px → 937 px; y 471 px → 482 px; opacity 0.08 → 0.04
6. **Signal meter bar** ×5 · rect — y 1026 px → 1041 px; height 23.91 px → 8.85 px
7. **Chapter title** · text “It learns to move together.” — opacity 1 → 0
8. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.12 → 0.52
9. **Frame bracket top left** · path — scale 1.06 → 0.92; opacity 0.49 → 0.1
10. **Dashed orbit ring** · path — rotation -252° → -264°; opacity 0.2 → 0.27
11. **Nebula** ×4 · circle — x 1267 px → 1279 px
12. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.12 → 0.34
13. **Background star** ×70 · circle — opacity 0.41 → 0.15
14. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.3 → 0.14
15. **Focus reticle pulse** · circle — scale 1.12 → 1.02
16. **Edge ruler bottom** · path — x -2.56 px → 0 px
17. **Edge ruler top** · path — x -37.44 px → -40 px
18. **Timecode readout** · counter — draw progress 0.92 → 1
19. **Music** — Cinematic tech, main section at 100 bpm, beats 19–20 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:22–00:23 · scene 3 “Constellation network” (local 0–1 s) · 140 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Chapter title** · text “Every particle knows its neighbours.” — y 140 px → 111 px; opacity 0 → 0.91
3. **Network link** ×8 · line — opacity 0 → 0.55; draw progress 0 → 1; 2 particles stream along the connector
4. **Lens flare** ×3 · circle — x 962 px → 933 px; y 507 px → 518 px; opacity 0.07 → 0.03
5. **Focus reticle ring** · path — rotation 880° → 920°; opacity 0.14 → 0.12
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Signal meter bar** ×5 · rect — y 1021 px → 1038 px; height 29.44 px → 11.84 px
9. **Network node** ×36 · circle — x 1172 px → 1156 px; y 617 px → 608 px; scale 1 → 1.36
10. **Chapter label** · text “03 · CONNECT” — opacity 0 → 1
11. **Particle counter** · counter — draw progress 0 → 1
12. **Frame bracket top right** · path — scale 0.94 → 1.08; opacity 0.14 → 0.53
13. **Nebula** ×4 · circle — x 1279 px → 1291 px
14. **Dashed orbit ring** · path — rotation -264° → -276°
15. **Frame bracket top left** · path — scale 0.92 → 1.03; opacity 0.1 → 0.39
16. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.52 → 0.27
17. **Background star** ×70 · circle — opacity 0.15 → 0.41
18. **Frame bracket bottom right** · path — scale 1.01 → 1.06; opacity 0.35 → 0.47
19. **Timecode readout** · counter — draw progress 0 → 0.08
20. **Focus reticle pulse** · circle — scale 1.02 → 1.08
21. **Music** — Cinematic tech, main section at 100 bpm, beats 21–22 of the section
22. **Sound effects** — powerOn @22s

#### 00:23–00:24 · scene 3 “Constellation network” (local 1–2 s) · 149 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 2260 px → -83.03 px
2. **Network link** ×21 (19 moving) · line — opacity 0 → 0.55; draw progress 0 → 1; 2 particles stream along the connector
3. **Focus reticle ring** · path — rotation 920° → 960°; opacity 0.12 → 0.31
4. **Lens flare** ×3 · circle — x 958 px → 926 px; y 543 px → 552 px; opacity 0.07 → 0.03
5. **Network node** ×36 · circle — x 1156 px → 1134 px; y 608 px → 603 px; scale 1.36 → 1.01
6. **Signal meter bar** ×5 · rect — y 1038 px → 1022 px; height 11.84 px → 27.62 px
7. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
8. **Edge ruler top** · path — x -2.49 px → -19.96 px
9. **Frame bracket bottom right** · path — scale 1.06 → 0.92; opacity 0.47 → 0.1
10. **Dashed orbit ring** · path — rotation -276° → -288°; opacity 0.28 → 0.23
11. **Signal ripple** · circle — opacity 0 → 0.45
12. **Frame bracket top right** · path — scale 1.08 → 0.97; opacity 0.53 → 0.23
13. **Nebula** ×3 · circle — x 1291 px → 1303 px
14. **Background star** ×70 · circle — opacity 0.23 → 0.45
15. **Chapter title** · text “Every particle knows its neighbours.” — y 111 px → 108 px; opacity 0.91 → 1
16. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.27 → 0.17
17. **Focus reticle pulse** · circle — scale 1.08 → 1.18
18. **Frame bracket top left** · path — scale oscillates around 1.07; opacity 0.39 → 0.44
19. **Timecode readout** · counter — draw progress 0.08 → 0.17
20. **Music** — Cinematic tech, main section at 100 bpm, beats 22–23 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:24–00:25 · scene 3 “Constellation network” (local 2–3 s) · 152 layers animating in 18 families

1. **Diagonal light sweep** · rect — x -83.03 px → -340 px
2. **Signal ripple** · circle — scale 0.3 → 6.97; opacity 0.45 → 0.35
3. **Network link** ×33 (23 moving) · line — opacity 0 → 0.55; draw progress 0 → 1; 2 particles stream along the connector
4. **Focus reticle ring** · path — rotation 960° → 1000°; opacity oscillates around 0.36
5. **Network node** ×36 · circle — x 156 px → 133 px; y 469 px → 463 px; scale 1 → 1.34
6. **Lens flare** ×3 · circle — x 876 px → 847 px; y 502 px → 507 px; opacity 0.02 → 0.06
7. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.95 px → 18.56 px
8. **Edge ruler top** · path — x -19.96 px → -37.48 px
9. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
10. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.17 → 0.53
11. **Dashed orbit ring** · path — rotation -288° → -300°; opacity 0.23 → 0.15
12. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.44 → 0.1
13. **Frame bracket bottom right** · path — scale 0.92 → 1.03; opacity 0.1 → 0.41
14. **Nebula** ×3 · circle — x 1303 px → 1315 px
15. **Background star** ×70 · circle — opacity 0.44 → 0.21
16. **Focus reticle pulse** · circle — scale 1.18 → 1.27
17. **Timecode readout** · counter — draw progress 0.17 → 0.25
18. **Frame bracket top right** · path — scale oscillates around 0.93; opacity 0.23 → 0.21
19. **Music** — Cinematic tech, main section at 100 bpm, beats 24–25 of the section
20. **Sound effects** — chime @24s

#### 00:25–00:26 · scene 3 “Constellation network” (local 3–4 s) · 156 layers animating in 18 families

1. **Diagonal light sweep** · rect — x -340 px → -79.91 px
2. **Signal ripple** · circle — scale 6.97 → 8.89; opacity 0.35 → 0.02
3. **Network link** ×46 (28 moving) · line — opacity 0 → 0.55; draw progress 0 → 1; 2 particles stream along the connector
4. **Focus reticle ring** · path — rotation 1000° → 1040°; opacity 0.32 → 0.13
5. **Network node** ×36 · circle — x 719 px → 743 px; y 470 px → 478 px; scale 1 → 1.36
6. **Lens flare** ×3 · circle — x 872 px → 849 px; y 532 px → 535 px; opacity 0.03 → 0.07
7. **Signal meter bar** ×5 (4 moving) · rect — y 1026 px → 1035 px; height 24.17 px → 15.41 px
8. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.1 → 0.44
9. **Dashed orbit ring** · path — rotation -300° → -312°; opacity 0.15 → 0.11
10. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.21 → 0.53
11. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.53 → 0.21
12. **Nebula** ×3 · circle — x 1315 px → 1327 px
13. **Background star** ×70 · circle — opacity 0.41 → 0.15
14. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.53
15. **Focus reticle pulse** · circle — scale 1.27 → 1.36
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Timecode readout** · counter — draw progress 0.25 → 0.33
19. **Music** — Cinematic tech, main section at 100 bpm, beats 26–27 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:26–00:27 · scene 3 “Constellation network” (local 4–5 s) · 152 layers animating in 19 families

1. **Diagonal light sweep** · rect — x -79.91 px → 180 px
2. **Network link** ×48 (22 moving) · line — opacity 0 → 0.55; draw progress 0 → 1; 2 particles stream along the connector
3. **Network node** ×36 · circle — x 298 px → 321 px; y 235 px → 242 px; scale 1 → 1.37
4. **Focus reticle ring** · path — rotation 1040° → 1080°; opacity oscillates around 0.09
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Signal meter bar** ×5 · rect — y 1033 px → 1023 px; height 16.62 px → 27.3 px
8. **Lens flare** ×3 · circle — x 874 px → 862 px; y 560 px → 559 px; opacity 0.04 → 0.07
9. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.53 → 0.18
10. **Signal ripple** ×2 · circle — opacity 0 → 0.45
11. **Dashed orbit ring** · path — rotation -312° → -324°; opacity 0.11 → 0.13
12. **Frame bracket bottom right** · path — scale 1.03 → 0.93; opacity 0.41 → 0.11
13. **Nebula** ×2 · circle — x 1327 px → 1339 px
14. **Background star** ×70 · circle — opacity 0.15 → 0.41
15. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.1
16. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.44 → 0.37
17. **Timecode readout** · counter — draw progress 0.33 → 0.42
18. **Focus reticle pulse** · circle — scale 1.36 → 1.44
19. **Progress rail** · line — draw progress 0.37 → 0.4
20. **Music** — Cinematic tech, main section at 100 bpm, beats 27–28 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:27–00:28 · scene 3 “Constellation network” (local 5–6 s) · 145 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Signal ripple** · circle — scale 0.3 → 6.97; opacity 0.45 → 0.35
3. **Focus reticle ring** · path — rotation 1080° → 1120°; opacity 0.13 → 0.32
4. **Network node** ×36 · circle — x 321 px → 344 px; y 242 px → 245 px; scale 1.37 → 1
5. **Signal meter bar** ×5 · rect — y 1023 px → 1033 px; height 26.89 px → 17 px
6. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
7. **Edge ruler top** · path — x -2.47 px → -19.87 px
8. **Frame bracket bottom right** · path — scale 0.93 → 1.05; opacity 0.11 → 0.46
9. **Dashed orbit ring** · path — rotation -324° → -336°; opacity 0.13 → 0.2
10. **Nebula** ×2 · circle — x 1339 px → 1351 px
11. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.23 → 0.52
12. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.37 → 0.12
13. **Lens flare** ×3 · circle — x oscillates around 810 px; y 509 px → 504 px; opacity 0.05 → 0.01
14. **Background star** ×70 · circle — opacity 0.21 → 0.44
15. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.18 → 0.27
16. **Timecode readout** · counter — draw progress 0.42 → 0.5
17. **Focus reticle pulse** · circle — scale 1.44 → 1.51
18. **Progress rail** · line — draw progress 0.4 → 0.44
19. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
20. **Music** — Cinematic tech, main section at 100 bpm, beats 29–30 of the section
21. **Sound effects** — chime @27s

#### 00:28–00:29 · scene 3 “Constellation network” (local 6–7 s) · 144 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Signal ripple** · circle — scale 6.97 → 8.89; opacity 0.35 → 0.02
3. **Focus reticle ring** · path — rotation 1120° → 1160°; opacity oscillates around 0.36
4. **Network node** ×36 · circle — x 780 px → 801 px; y 231 px → 241 px; scale 1 → 1.33
5. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 17 px → 27.69 px
6. **Lens flare** ×2 · circle — x 862 px → 874 px; y 554 px → 546 px; opacity 0.07 → 0.04
7. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
8. **Edge ruler top** · path — x -19.87 px → -37.46 px
9. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.12 → 0.49
10. **Frame bracket bottom left** · path — scale 1.07 → 0.95; opacity 0.52 → 0.16
11. **Dashed orbit ring** · path — rotation -336° → -348°; opacity 0.2 → 0.27
12. **Nebula** ×2 · circle — x 1351 px → 1363 px
13. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.27 → 0.51
14. **Background star** ×70 · circle — opacity 0.44 → 0.21
15. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.46 → 0.35
16. **Timecode readout** · counter — draw progress 0.5 → 0.58
17. **Focus reticle pulse** · circle — scale 1.51 → 1.58
18. **Progress rail** · line — draw progress 0.44 → 0.48
19. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
20. **Music** — Cinematic tech, main section at 100 bpm, beats 31–32 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:29–00:30 · scene 3 “Constellation network” (local 7–8 s) · 145 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Focus reticle ring** · path — rotation 1160° → 1200°; opacity 0.31 → 0.13
3. **Network node** ×36 · circle — x 718 px → 696 px; y 821 px → 812 px; scale 1.37 → 1
4. **Lens flare** ×3 · circle — x 824 px → 847 px; y 496 px → 486 px; opacity 0.02 → 0.06
5. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 27.69 px → 17.62 px
6. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.51 → 0.14
7. **Signal ripple** ×2 · circle — opacity 0 → 0.45
8. **Nebula** · circle — x 1363 px → 1375 px
9. **Dashed orbit ring** · path — rotation -348° → -360°
10. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.35 → 0.13
11. **Background star** ×70 · circle — opacity 0.41 → 0.15
12. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.49 → 0.31
13. **Frame bracket bottom left** · path — scale 0.95 → 0.99; opacity 0.16 → 0.29
14. **Edge ruler top** · path — x -37.46 px → -40 px
15. **Edge ruler bottom** · path — x -2.54 px → 0 px
16. **Timecode readout** · counter — draw progress 0.58 → 0.67
17. **Focus reticle pulse** · circle — scale 1.58 → 1.64
18. **Progress rail** · line — draw progress 0.48 → 0.5
19. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
20. **Music** — Cinematic tech, main section at 100 bpm, beats 32–33 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:30–00:31 · scene 3 “Constellation network” (local 8–9 s) · 143 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Signal ripple** · circle — scale 0.3 → 6.97; opacity 0.45 → 0.35
3. **Network node** ×36 · circle — x 102 px → 124 px; y 493 px → 504 px; scale 1.38 → 1
4. **Lens flare** ×3 · circle — x 872 px → 902 px; y 511 px → 500 px; opacity 0.02 → 0.06
5. **Focus reticle ring** · path — rotation 1200° → 1240°; opacity oscillates around 0.09
6. **Edge ruler bottom** · path — x 0 px → -37.55 px
7. **Edge ruler top** · path — x -40 px → -2.45 px
8. **Signal meter bar** ×5 · rect — y 1030 px → 1021 px; height 20.04 px → 28.97 px
9. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.5
10. **Dashed orbit ring** · path — rotation -360° → -372°; opacity 0.28 → 0.23
11. **Nebula** · circle — x 1375 px → 1387 px
12. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.29 → 0.5
13. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.14 → 0.33
14. **Background star** ×70 · circle — opacity 0.15 → 0.41
15. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.31 → 0.15
16. **Timecode readout** · counter — draw progress 0.67 → 0.75
17. **Focus reticle pulse** · circle — scale 1.64 → 1.69
18. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
19. **Music** — Cinematic tech, main section at 100 bpm, beats 34–35 of the section
20. **Sound effects** — chime @30s

#### 00:31–00:32 · scene 3 “Constellation network” (local 9–10 s) · 144 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **Signal ripple** · circle — scale 6.97 → 8.89; opacity 0.35 → 0.02
3. **Focus reticle ring** · path — rotation 1240° → 1280°; opacity 0.14 → 0.33
4. **Network node** ×36 · circle — x 779 px → 757 px; y 453 px → 441 px; scale 1.38 → 1
5. **Lens flare** ×3 · circle — x 927 px → 958 px; y 525 px → 513 px; opacity 0.03 → 0.07
6. **Signal meter bar** ×5 · rect — y 1024 px → 1034 px; height 25.9 px → 15.69 px
7. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
8. **Edge ruler top** · path — x -2.45 px → -19.78 px
9. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.5 → 0.12
10. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.15 → 0.52
11. **Dashed orbit ring** · path — rotation -372° → -384°; opacity 0.23 → 0.15
12. **Nebula** ×2 · circle — x 1387 px → 1399 px
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.5 → 0.29
14. **Background star** ×70 · circle — opacity 0.21 → 0.44
15. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.33 → 0.48
16. **Timecode readout** · counter — draw progress 0.75 → 0.83
17. **Focus reticle pulse** · circle — scale 1.69 → 1.73
18. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
19. **Music** — Cinematic tech, main section at 100 bpm, beats 36–37 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:32–00:33 · scene 3 “Constellation network” (local 10–11 s) · 144 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Network node** ×36 · circle — x 1512 px → 1535 px; y 224 px → 234 px; scale 1.34 → 1
3. **Lens flare** ×3 · circle — x 908 px → 937 px; y 463 px → 452 px; opacity 0.06 → 0.02
4. **Focus reticle ring** · path — rotation 1280° → 1320°; opacity 0.33 → 0.3
5. **Signal meter bar** ×5 · rect — y 1027 px → 1041 px; height 23.45 px → 9.2 px
6. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
7. **Edge ruler top** · path — x -19.78 px → -37.44 px
8. **Frame bracket top right** · path — scale 1.06 → 0.92; opacity 0.48 → 0.1
9. **Dashed orbit ring** · path — rotation -384° → -396°; opacity 0.15 → 0.11
10. **Nebula** ×2 · circle — x 1399 px → 1411 px
11. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.52 → 0.24
12. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.12 → 0.36
13. **Background star** ×70 · circle — opacity 0.44 → 0.21
14. **Frame bracket bottom right** · path — scale 0.99 → 0.94; opacity 0.29 → 0.16
15. **Signal ripple** · circle — scale 8.89 → 9; opacity 0.02 → 0
16. **Timecode readout** · counter — draw progress 0.83 → 0.92
17. **Focus reticle pulse** · circle — scale 1.73 → 1.77
18. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
19. **Music** — Cinematic tech, main section at 100 bpm, beats 37–38 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:33–00:34 · scene 3 “Constellation network” (local 11–12 s) · 143 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Focus reticle ring** · path — rotation 1320° → 1360°; opacity 0.3 → 0.11
3. **Network node** ×36 · circle — x 583 px → 560 px; y 591 px → 581 px; scale 1 → 1.38
4. **Signal meter bar** ×5 · rect — y 1041 px → 1025 px; height 9.2 px → 25.32 px
5. **Lens flare** ×3 · circle — x 962 px → 984 px; y 477 px → 467 px; opacity 0.05 → 0.02
6. **Chapter title** · text “Every particle knows its neighbours.” — opacity 1 → 0
7. **Frame bracket bottom right** · path — scale 0.94 → 1.08; opacity 0.16 → 0.54
8. **Dashed orbit ring** · path — rotation -396° → -408°; opacity 0.11 → 0.13
9. **Frame bracket top right** · path — scale 0.92 → 1.03; opacity 0.1 → 0.4
10. **Nebula** · circle — x 695 px → 707 px
11. **Background star** ×70 · circle — opacity 0.41 → 0.16
12. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.36 → 0.47
13. **Frame bracket top left** · path — scale oscillates around 0.93; opacity 0.24 → 0.19
14. **Edge ruler bottom** · path — x -2.56 px → 0 px
15. **Edge ruler top** · path — x -37.44 px → -40 px
16. **Timecode readout** · counter — draw progress 0.92 → 1
17. **Focus reticle pulse** · circle — scale 1.77 → 1.79
18. **Network link** ×48 (16 moving) · line — 2 particles stream along the connector
19. **Music** — Cinematic tech, main section at 100 bpm, beats 39–40 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:34–00:35 · scene 4 “Formation” (local 0–1 s) · 141 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Formation particle** ×87 (49 moving) · circle — x 1574 px → 1416 px; y 819 px → 778 px
3. **Focus reticle ring** · path — rotation 1360° → 1400°; opacity 0.11 → 0.16
4. **Edge ruler bottom** · path — x 0 px → -37.51 px
5. **Edge ruler top** · path — x -40 px → -2.49 px
6. **Signal meter bar** ×5 · rect — y 1042 px → 1027 px; height 8.06 px → 23.31 px
7. **Chapter label** · text “04 · FORM” — opacity 0 → 1
8. **Particle counter** · counter — draw progress 0 → 1
9. **Lens flare** ×2 · circle — x 959 px → 969 px; y 442 px → 435 px; opacity 0.01 → 0.05
10. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.47 → 0.1
11. **Dashed orbit ring** · path — rotation -408° → -420°; opacity 0.13 → 0.21
12. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.19 → 0.54
13. **Frame bracket bottom right** · path — scale 1.08 → 0.96; opacity 0.54 → 0.22
14. **Nebula** ×2 · circle — x 707 px → 719 px
15. **Background star** ×70 · circle — opacity 0.16 → 0.41
16. **Timecode readout** · counter — draw progress 0 → 0.08
17. **Frame bracket top right** · path — scale oscillates around 1.07; opacity 0.4 → 0.43
18. **Focus reticle pulse** · circle — scale 1.8 → 1.75
19. **Music** — Cinematic tech, main section at 100 bpm, beats 41–42 of the section
20. **Sound effects** — arpRiser @34.4s

#### 00:35–00:36 · scene 4 “Formation” (local 1–2 s) · 177 layers animating in 16 families

1. **Diagonal light sweep** · rect — x 2260 px → -83.03 px
2. **Formation particle** ×87 · circle — x 1744 px → 811 px; y 348 px → 539 px
3. **Focus reticle ring** · path — rotation 1400° → 1440°; opacity 0.16 → 0.34
4. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 29.19 px → 18.37 px
5. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
6. **Edge ruler top** · path — x -2.49 px → -19.96 px
7. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.54 → 0.18
8. **Dashed orbit ring** · path — rotation -420° → -432°; opacity 0.21 → 0.27
9. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.43 → 0.1
10. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.1 → 0.42
11. **Nebula** ×2 · circle — x 524 px → 536 px
12. **Lens flare** ×2 · circle — x 994 px → 992 px; y 460 px → 456 px; opacity 0.02 → 0.05
13. **Background star** ×70 · circle — opacity 0.25 → 0.45
14. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.1
15. **Timecode readout** · counter — draw progress 0.08 → 0.17
16. **Focus reticle pulse** · circle — scale 1.75 → 1.69
17. **Music** — Cinematic tech, main section at 100 bpm, beats 42–43 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:36–00:37 · scene 4 “Formation” (local 2–3 s) · 177 layers animating in 16 families

1. **Formation particle** ×87 · circle — x 42.35 px → 826 px; y 13.48 px → 259 px
2. **Diagonal light sweep** · rect — x -83.03 px → -340 px
3. **Focus reticle ring** · path — rotation 1440° → 1480°; opacity 0.34 → 0.29
4. **Signal meter bar** ×5 (4 moving) · rect — y 1024 px → 1036 px; height 25.81 px → 14.3 px
5. **Edge ruler top** · path — x -19.96 px → -37.48 px
6. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
7. **Lens flare** ×3 · circle — x 1017 px → 1003 px; opacity 0.02 → 0.06
8. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.1 → 0.46
9. **Frame bracket bottom right** · path — scale 0.96 → 1.08; opacity 0.22 → 0.53
10. **Nebula** ×2 · circle — x 536 px → 548 px
11. **Dashed orbit ring** · path — rotation -432° → -444°
12. **Background star** ×70 · circle — opacity 0.45 → 0.23
13. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.18 → 0.26
14. **Timecode readout** · counter — draw progress 0.17 → 0.25
15. **Focus reticle pulse** · circle — scale 1.69 → 1.63
16. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity 0.42 → 0.4
17. **Music** — Cinematic tech, main section at 100 bpm, beats 44–45 of the section
18. **Sound effects** — logoHit @36.8s

#### 00:37–00:38 · scene 4 “Formation” (local 3–4 s) · 170 layers animating in 18 families

1. **Formation particle** ×87 (69 moving) · circle — x 798 px → 1520 px; y 806 px → 563 px
2. **Diagonal light sweep** · rect — x -340 px → -79.91 px
3. **formSpark** ×9 · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
4. **Formation caption** · text “87 particles · one shape” — y 872 px → 841 px; opacity 0 → 0.96
5. **Focus reticle ring** · path — rotation 1480° → 1520°; opacity 0.29 → 0.11
6. **Lens flare** ×3 · circle — x 953 px → 929 px; y 430 px → 433 px; opacity 0.07 → 0.03
7. **Signal meter bar** ×5 · rect — y 1036 px → 1025 px; height 14.3 px → 25.4 px
8. **Frame bracket bottom right** · path — scale 1.08 → 0.95; opacity 0.53 → 0.17
9. **Dashed orbit ring** · path — rotation -444° → -456°; opacity 0.28 → 0.23
10. **Nebula** ×2 · circle — x 548 px → 560 px
11. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.4 → 0.11
12. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.26 → 0.51
13. **Background star** ×70 · circle — opacity 0.41 → 0.15
14. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.46 → 0.36
15. **Edge ruler bottom** · path — x -2.52 px → 0 px
16. **Edge ruler top** · path — x -37.48 px → -40 px
17. **Timecode readout** · counter — draw progress 0.25 → 0.33
18. **Focus reticle pulse** · circle — scale 1.63 → 1.56
19. **Music** — Cinematic tech, main section at 100 bpm, beats 46–47 of the section
20. **Sound effects** — chime @37.07s, chime @37.08s, chime @37.14s, chime @37.15s, chime @37.25s, chime @37.37s, chime @37.66s, chime @37.75s, chime @37.85s

#### 00:38–00:39 · scene 4 “Formation” (local 4–5 s) · 182 layers animating in 19 families

1. **Diagonal light sweep** · rect — x -79.91 px → 180 px
2. **formSpark** ×12 (6 moving) · path — rotation 0° → 90°; scale oscillates around 0.92; opacity 0 → 1
3. **Formation particle** ×87 (82 moving) · circle — x 1346 px → 1385 px; y 621 px → 639 px
4. **Focus reticle ring** · path — rotation 1520° → 1560°; opacity 0.11 → 0.17
5. **Lens flare** ×3 · circle — x 954 px → 924 px; y 458 px → 465 px; opacity 0.06 → 0.02
6. **Edge ruler bottom** · path — x 0 px → -37.53 px
7. **Edge ruler top** · path — x -40 px → -2.47 px
8. **Signal meter bar** ×5 · rect — y 1035 px → 1022 px; height 14.53 px → 28.11 px
9. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.51 → 0.14
10. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.11 → 0.47
11. **Dashed orbit ring** · path — rotation -456° → -468°; opacity 0.23 → 0.15
12. **Nebula** ×3 · circle — x 1120 px → 1132 px
13. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.36 → 0.12
14. **Background star** ×70 · circle — opacity 0.15 → 0.41
15. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.17 → 0.28
16. **Timecode readout** · counter — draw progress 0.33 → 0.42
17. **Focus reticle pulse** · circle — scale 1.56 → 1.49
18. **Formation caption** · text “87 particles · one shape” — y 841 px → 840 px; opacity 0.96 → 1
19. **Progress rail** · line — draw progress 0.56 → 0.59
20. **Music** — Cinematic tech, main section at 100 bpm, beats 47–48 of the section
21. **Sound effects** — chime @38.1s, chime @38.16s, chime @38.19s

#### 00:39–00:40 · scene 4 “Formation” (local 5–6 s) · 180 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Focus reticle ring** · path — rotation 1560° → 1600°; opacity 0.17 → 0.34
3. **Lens flare** ×3 · circle — x 949 px → 917 px; y 490 px → 499 px; opacity 0.06 → 0.02
4. **Signal meter bar** ×5 · rect — y 1022 px → 1033 px; height 28.11 px → 16.77 px
5. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
6. **Edge ruler top** · path — x -2.47 px → -19.87 px
7. **Frame bracket top right** · path — scale 0.93 → 1.06; opacity 0.12 → 0.5
8. **Dashed orbit ring** · path — rotation -468° → -480°; opacity 0.15 → 0.11
9. **Nebula** ×3 · circle — x 1132 px → 1144 px
10. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.28 → 0.5
11. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.14 → 0.32
12. **Background star** ×70 · circle — opacity 0.21 → 0.44
13. **Formation particle** ×87 · circle — y 370 px → 376 px
14. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.47 → 0.34
15. **Timecode readout** · counter — draw progress 0.42 → 0.5
16. **Focus reticle pulse** · circle — scale 1.49 → 1.4
17. **Progress rail** · line — draw progress 0.59 → 0.63
18. **Music** — Cinematic tech, main section at 100 bpm, beats 49–50 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:40–00:41 · scene 4 “Formation” (local 6–7 s) · 179 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Focus reticle ring** · path — rotation 1600° → 1640°; opacity 0.34 → 0.27
3. **Lens flare** ×2 · circle — x 867 px → 839 px; y 449 px → 459 px; opacity 0.04 → 0.07
4. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
5. **Edge ruler top** · path — x -19.87 px → -37.46 px
6. **Signal meter bar** ×5 · rect — y 1033 px → 1025 px; height 16.77 px → 25.47 px
7. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.5 → 0.13
8. **Dashed orbit ring** · path — rotation -480° → -492°; opacity 0.11 → 0.13
9. **Nebula** ×3 · circle — x 1144 px → 1156 px
10. **Frame bracket bottom left** · path — scale 1.01 → 0.94; opacity 0.34 → 0.13
11. **Frame bracket top right** · path — scale 1.06 → 0.99; opacity 0.5 → 0.3
12. **Background star** ×70 · circle — opacity 0.44 → 0.22
13. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.32 → 0.48
14. **Formation particle** ×87 · circle — y oscillates around 414 px
15. **Focus reticle pulse** · circle — scale 1.4 → 1.32
16. **Timecode readout** · counter — draw progress 0.5 → 0.58
17. **Progress rail** · line — draw progress 0.63 → 0.66
18. **Music** — Cinematic tech, main section at 100 bpm, beats 51–52 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:41–00:42 · scene 4 “Formation” (local 7–8 s) · 180 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Focus reticle ring** · path — rotation 1640° → 1680°; opacity 0.27 → 0.1
3. **Lens flare** ×3 · circle — x 889 px → 869 px; y 509 px → 521 px; opacity 0.01 → 0.05
4. **Signal meter bar** ×5 (4 moving) · rect — y 1030 px → 1021 px; height 20.3 px → 28.83 px
5. **Frame bracket bottom left** · path — scale 0.94 → 1.07; opacity 0.13 → 0.51
6. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.48 → 0.11
7. **Dashed orbit ring** · path — rotation -492° → -504°; opacity 0.13 → 0.21
8. **Nebula** ×4 · circle — x 1507 px → 1519 px
9. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.13 → 0.35
10. **Background star** ×70 · circle — opacity 0.41 → 0.15
11. **Formation particle** ×87 · circle — y oscillates around 376 px
12. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.3 → 0.16
13. **Focus reticle pulse** · circle — scale 1.32 → 1.23
14. **Edge ruler top** · path — x -37.46 px → -40 px
15. **Edge ruler bottom** · path — x -2.54 px → 0 px
16. **Timecode readout** · counter — draw progress 0.58 → 0.67
17. **Progress rail** · line — draw progress 0.66 → 0.69
18. **Music** — Cinematic tech, main section at 100 bpm, beats 52–53 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:42–00:43 · scene 4 “Formation” (local 8–9 s) · 180 layers animating in 16 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Focus reticle ring** · path — rotation 1680° → 1720°; opacity 0.1 → 0.18
3. **Edge ruler bottom** · path — x 0 px → -37.55 px
4. **Edge ruler top** · path — x -40 px → -2.45 px
5. **Lens flare** ×3 · circle — x 819 px → 810 px; y 471 px → 483 px; opacity 0.08 → 0.04
6. **Signal meter bar** ×5 · rect — y 1025 px → 1034 px; height 24.99 px → 15.84 px
7. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.16 → 0.52
8. **Dashed orbit ring** · path — rotation -504° → -516°; opacity 0.21 → 0.27
9. **Nebula** ×4 · circle — x 1519 px → 1531 px
10. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.11 → 0.39
11. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.51 → 0.27
12. **Background star** ×70 · circle — opacity 0.15 → 0.41
13. **Formation particle** ×87 · circle — y 369 px → 375 px
14. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.35 → 0.47
15. **Timecode readout** · counter — draw progress 0.67 → 0.75
16. **Focus reticle pulse** · circle — scale 1.23 → 1.2
17. **Music** — Cinematic tech, main section at 100 bpm, beats 54–55 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:43–00:44 · scene 4 “Formation” (local 9–10 s) · 180 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **Formation particle** ×87 · circle — x 329 px → 287 px; y 638 px → 507 px
3. **Focus reticle ring** · path — rotation 1720° → 1760°; opacity 0.18 → 0.35
4. **Formation caption** · text “87 particles · one shape” — opacity 1 → 0
5. **Signal meter bar** ×5 · rect — y 1027 px → 1039 px; height 23.02 px → 10.93 px
6. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
7. **Edge ruler top** · path — x -2.45 px → -19.78 px
8. **Lens flare** ×3 · circle — x 835 px → 839 px; y 508 px → 519 px; opacity 0.07 → 0.03
9. **Focus reticle pulse** · circle — scale oscillates around 1.71
10. **Frame bracket bottom right** · path — scale 1.05 → 0.92; opacity 0.47 → 0.1
11. **Nebula** ×3 · circle — x 1531 px → 1543 px
12. **Dashed orbit ring** · path — rotation -516° → -528°
13. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.52 → 0.23
14. **Background star** ×70 · circle — opacity 0.22 → 0.44
15. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.27 → 0.17
16. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.39 → 0.44
17. **Timecode readout** · counter — draw progress 0.75 → 0.83
18. **Music** — Cinematic tech, main section at 100 bpm, beats 56–57 of the section
19. **Sound effects** — whooshUp @43.5s

#### 00:44–00:45 · scene 4 “Formation” (local 10–11 s) · 179 layers animating in 16 families

1. **Formation particle** ×87 · circle — x 287 px → 122 px; y 287 px → -265 px; opacity 1 → 0.96
2. **Diagonal light sweep** · rect — x 1480 px → 1740 px
3. **Focus reticle ring** · path — rotation 1760° → 1800°; opacity 0.35 → 0.26
4. **Signal meter bar** ×5 · rect — y 1021 px → 1040 px; height 28.56 px → 10.11 px
5. **Lens flare** ×3 · circle — x 864 px → 880 px; y 544 px → 552 px; opacity 0.07 → 0.03
6. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
7. **Edge ruler top** · path — x -19.78 px → -37.44 px
8. **Focus reticle pulse** · circle — scale oscillates around 1.7
9. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.17 → 0.53
10. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.44 → 0.09
11. **Dashed orbit ring** · path — rotation -528° → -540°; opacity 0.28 → 0.23
12. **Frame bracket bottom right** · path — scale 0.92 → 1.04; opacity 0.1 → 0.41
13. **Nebula** ×3 · circle — x 1543 px → 1555 px
14. **Background star** ×70 · circle — opacity 0.43 → 0.22
15. **Timecode readout** · counter — draw progress 0.83 → 0.92
16. **Frame bracket top right** · path — scale oscillates around 0.93; opacity 0.23 → 0.2
17. **Music** — Cinematic tech, main section at 100 bpm, beats 57–58 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:45–00:46 · scene 4 “Formation” (local 11–12 s) · 179 layers animating in 16 families

1. **Formation particle** ×87 · circle — x 1768 px → 1807 px; y -221 px → -439 px; opacity 0.96 → 0
2. **Diagonal light sweep** · rect — x 1740 px → 2000 px
3. **Focus reticle ring** · path — rotation 1800° → 1840°; opacity 0.26 → 0.09
4. **Signal meter bar** ×5 · rect — y 1040 px → 1022 px; height 10.11 px → 28.32 px
5. **Lens flare** ×3 · circle — x 830 px → 855 px; y 502 px → 508 px; opacity 0.03 → 0.07
6. **Focus reticle pulse** · circle — scale oscillates around 1.69
7. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.09 → 0.45
8. **Dashed orbit ring** · path — rotation -540° → -552°; opacity 0.23 → 0.15
9. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.2 → 0.54
10. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.53 → 0.2
11. **Nebula** ×3 · circle — x 1555 px → 1567 px
12. **Background star** ×70 · circle — opacity 0.42 → 0.16
13. **Frame bracket bottom right** · path — scale oscillates around 1.07; opacity oscillates around 0.52
14. **Edge ruler bottom** · path — x -2.56 px → 0 px
15. **Edge ruler top** · path — x -37.44 px → -40 px
16. **Timecode readout** · counter — draw progress 0.92 → 1
17. **Music** — Cinematic tech, main section at 100 bpm, beats 59–60 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:46–00:47 · scene 5 “3D swarm” (local 0–1 s) · 136 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **3D swarm** · scene3d — 3D: core: scaleX 0.8→1, scaleY 0.8→1, scaleZ 0.8→1; coreGas:  spins 0.4 rad/s; orb0: x 1.8→1.24, y 0→0.25, z 0→1.25; orb1: x 2.16→0.91, y -0.69→-1.16, z 1.27→2.12
3. **Chapter title** · text “Then it takes up space.” — y 140 px → 111 px; opacity 0 → 0.91
4. **Focus reticle ring** · path — rotation 1840° → 1880°; opacity 0.09 → 0.2
5. **Edge ruler bottom** · path — x 0 px → -37.51 px
6. **Edge ruler top** · path — x -40 px → -2.49 px
7. **Lens flare** ×3 · circle — x 880 px → 911 px; y 533 px → 535 px; opacity 0.03 → 0.07
8. **Chapter label** · text “05 · DEPTH” — opacity 0 → 1
9. **Particle counter** · counter — draw progress 0 → 1
10. **Signal meter bar** ×5 · rect — y 1026 px → 1040 px; height 24.17 px → 10.23 px
11. **Foreground spark** ×40 · circle — x 347 px → 343 px; opacity 0.31 → 0.82
12. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.54 → 0.17
13. **Dashed orbit ring** · path — rotation -552° → -564°; opacity 0.15 → 0.11
14. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.42 → 0.1
15. **Nebula** ×3 · circle — x 1567 px → 1579 px
16. **Background star** ×70 · circle — opacity 0.16 → 0.42
17. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.46 → 0.37
18. **Timecode readout** · counter — draw progress 0 → 0.1
19. **Focus reticle pulse** · circle — scale 1.18 → 1.27
20. **Frame bracket bottom left** · path — scale oscillates around 0.93; opacity 0.2 → 0.23
21. **Music** — Cinematic tech, main section at 100 bpm, beats 61–62 of the section
22. **Sound effects** — whoosh @46s

#### 00:47–00:48 · scene 5 “3D swarm” (local 1–2 s) · 132 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 2260 px → 24 px
2. **3D swarm** · scene3d — camera azimuth -29.64° → -27.12°; 3D: core: scaleX 1→0.8, scaleY 1→0.8, scaleZ 1→0.8; coreGas:  spins 0.4 rad/s; orb0: x 1.24→-0.05, y 0.25→0.36, z 1.25→1.76; orb1: x 0.91→-0.66, y -1.16→-1.2, z 2.12→2.21
3. **Focus reticle ring** · path — rotation 1880° → 1920°; opacity 0.2 → 0.36
4. **Foreground spark** ×40 · circle — x 1265 px → 1233 px; opacity 0.45 → 0.84
5. **Lens flare** ×3 · circle — x 936 px → 967 px; y 560 px → 559 px; opacity 0.04 → 0.08
6. **Signal meter bar** ×5 (4 moving) · rect — y 1023 px → 1036 px; height 26.81 px → 13.88 px
7. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
8. **Edge ruler top** · path — x -2.49 px → -19.96 px
9. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.1 → 0.47
10. **Dashed orbit ring** · path — rotation -564° → -576°; opacity 0.11 → 0.14
11. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.23 → 0.52
12. **Nebula** ×2 · circle — x 1579 px → 1591 px
13. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.37 → 0.11
14. **Background star** ×70 · circle — opacity 0.42 → 0.16
15. **Chapter title** · text “Then it takes up space.” — y 111 px → 108 px; opacity 0.91 → 1
16. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.17 → 0.27
17. **Timecode readout** · counter — draw progress 0.1 → 0.2
18. **Focus reticle pulse** · circle — scale 1.27 → 1.35
19. **Music** — Cinematic tech, main section at 100 bpm, beats 62–63 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:48–00:49 · scene 5 “3D swarm” (local 2–3 s) · 132 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 24 px → -340 px
2. **3D swarm** · scene3d — camera azimuth -27.12° → -20.28°; camera elevation 23.49° → 22.27°; 3D: core: scaleX 0.8→1, scaleY 0.8→1, scaleZ 0.8→1; coreGas:  spins 0.4 rad/s; orb0: x -0.05→-1.31, y 0.36→0.24, z 1.76→1.18; orb1: x -0.66→-1.99, y -1.2→-0.79, z 2.21→1.45
3. **Foreground spark** ×40 · circle — x 1200 px → 1110 px; opacity 0.58 → 0.83
4. **Focus reticle ring** · path — rotation 1920° → 1960°; opacity 0.36 → 0.24
5. **Lens flare** ×3 · circle — x 942 px → 969 px; y 534 px → 529 px; opacity 0.08 → 0.04
6. **Signal meter bar** ×5 · rect — y 1036 px → 1024 px; height 13.88 px → 25.74 px
7. **Edge ruler top** · path — x -19.96 px → -37.48 px
8. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
9. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.11 → 0.49
10. **Frame bracket bottom left** · path — scale 1.07 → 0.94; opacity 0.52 → 0.16
11. **Dashed orbit ring** · path — rotation -576° → -588°; opacity 0.14 → 0.21
12. **Nebula** ×2 · circle — x 1591 px → 1603 px
13. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.27 → 0.51
14. **Background star** ×70 · circle — opacity 0.17 → 0.42
15. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.47 → 0.35
16. **Timecode readout** · counter — draw progress 0.2 → 0.3
17. **Focus reticle pulse** · circle — scale 1.35 → 1.42
18. **Music** — Cinematic tech, main section at 100 bpm, beats 64–65 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:49–00:50 · scene 5 “3D swarm” (local 3–4 s) · 132 layers animating in 18 families

1. **Diagonal light sweep** · rect — x -340 px → -80 px
2. **3D swarm** · scene3d — camera azimuth -20.28° → -6.96°; camera elevation 22.27° → 19.9°; 3D: core: scaleX 1→0.8, scaleY 1→0.8, scaleZ 1→0.8; coreGas:  spins 0.4 rad/s; orb0: x -1.31→-1.8, y 0.24→-0.02, z 1.18→-0.1; orb1: x -1.99→-2.59, y -0.79→-0.09, z 1.45→0.17
3. **Foreground spark** ×40 · circle — x 1110 px → 936 px; opacity 0.83 → 0.62
4. **Focus reticle ring** · path — rotation 1960° → 2000°; opacity 0.24 → 0.1
5. **Lens flare** ×2 · circle — x 994 px → 1013 px; y 554 px → 546 px; opacity 0.07 → 0.03
6. **Signal meter bar** ×5 · rect — y 1023 px → 1033 px; height 27.43 px → 16.54 px
7. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.51 → 0.13
8. **Dashed orbit ring** · path — rotation -588° → -600°; opacity 0.21 → 0.27
9. **Nebula** ×2 · circle — x 1603 px → 1615 px
10. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.35 → 0.13
11. **Background star** ×70 · circle — opacity 0.42 → 0.16
12. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.49 → 0.3
13. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.16 → 0.3
14. **Timecode readout** · counter — draw progress 0.3 → 0.4
15. **Edge ruler bottom** · path — x -2.52 px → 0 px
16. **Edge ruler top** · path — x -37.48 px → -40 px
17. **Focus reticle pulse** · circle — scale 1.42 → 1.5
18. **Progress rail** · line — draw progress 0.74 → 0.76
19. **Music** — Cinematic tech, main section at 100 bpm, beats 66–67 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:50–00:51 · scene 5 “3D swarm” (local 4–5 s) · 132 layers animating in 18 families

1. **Foreground spark** ×40 · circle — x 1393 px → 1108 px; opacity 0.74 → 0.6
2. **Diagonal light sweep** · rect — x -80 px → 180 px
3. **3D swarm** · scene3d — camera azimuth -6.96° → 15°; camera elevation 19.9° → 16°; 3D: core: scaleX 0.8→1, scaleY 0.8→1, scaleZ 0.8→1; coreGas:  spins 0.4 rad/s; orb0: x -1.8→-1.16, y -0.02→-0.27, z -0.1→-1.32; orb1: x -2.59→-2.2, y -0.09→0.64, z 0.17→-1.18
4. **Focus reticle ring** · path — rotation 2000° → 2040°; opacity 0.1 → 0.21
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Signal meter bar** ×5 · rect — y 1024 px → 1035 px; height 26.14 px → 15.16 px
8. **Lens flare** ×3 · circle — x 963 px → 970 px; y 496 px → 486 px; opacity 0.02 → 0.06
9. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.5
10. **Dashed orbit ring** · path — rotation -600° → -612°
11. **Nebula** · circle — x 1615 px → 1627 px
12. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.13 → 0.34
13. **Frame bracket bottom left** · path — scale 0.99 → 1.06; opacity 0.3 → 0.5
14. **Background star** ×70 · circle — opacity 0.17 → 0.42
15. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.3 → 0.15
16. **Timecode readout** · counter — draw progress 0.4 → 0.5
17. **Focus reticle pulse** · circle — scale 1.5 → 1.56
18. **Progress rail** · line — draw progress 0.76 → 0.8
19. **Music** — Cinematic tech, build section at 100 bpm, beats 1–2 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:51–00:52 · scene 5 “3D swarm” (local 5–6 s) · 132 layers animating in 18 families

1. **Foreground spark** ×40 · circle — x 1108 px → 822 px; opacity 0.6 → 0.8
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **3D swarm** · scene3d — camera azimuth 15° → 36.96°; camera elevation 16° → 12.1°; 3D: core: scaleX 1→0.8, scaleY 1→0.8, scaleZ 1→0.8; coreGas:  spins 0.4 rad/s; orb0: x -1.16→0.16, y -0.27→-0.36, z -1.32→-1.76; orb1: x -2.2→-1.02, y 0.64→1.15, z -1.18→-2.1
4. **Focus reticle ring** · path — rotation 2040° → 2080°; opacity 0.21 → 0.36
5. **Lens flare** ×3 · circle — x 995 px → 989 px; y 511 px → 499 px; opacity 0.02 → 0.06
6. **Signal meter bar** ×5 · rect — y 1023 px → 1032 px; height 27.38 px → 18.4 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket bottom left** · path — scale 1.06 → 0.93; opacity 0.5 → 0.12
10. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.15 → 0.52
11. **Dashed orbit ring** · path — rotation -612° → -624°; opacity 0.28 → 0.23
12. **Nebula** · circle — x 1627 px → 1639 px
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.5 → 0.28
14. **Background star** ×70 · circle — opacity 0.41 → 0.15
15. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.34 → 0.47
16. **Timecode readout** · counter — draw progress 0.5 → 0.6
17. **Focus reticle pulse** · circle — scale 1.56 → 1.62
18. **Progress rail** · line — draw progress 0.8 → 0.84
19. **Music** — Cinematic tech, build section at 100 bpm, beats 2–3 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:52–00:53 · scene 5 “3D swarm” (local 6–7 s) · 133 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **3D swarm** · scene3d — camera azimuth 36.96° → 50.28°; camera elevation 12.1° → 9.73°; 3D: core: scaleX 0.8→1, scaleY 0.8→1, scaleZ 0.8→1; coreGas:  spins 0.4 rad/s; orb0: x 0.16→1.38, y -0.36→-0.22, z -1.76→-1.1; orb1: x -1.02→0.55, y 1.15→1.21, z -2.1→-2.21
3. **Foreground spark** ×40 · circle — x 361 px → 187 px; opacity 0.78 → 0.55
4. **Focus reticle ring** · path — rotation 2080° → 2120°; opacity 0.36 → 0.23
5. **Lens flare** ×3 · circle — x 1014 px → 997 px; y 524 px → 512 px; opacity 0.03 → 0.07
6. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
7. **Edge ruler top** · path — x -19.87 px → -37.46 px
8. **Signal meter bar** ×5 · rect — y 1029 px → 1021 px; height 20.63 px → 28.91 px
9. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.47 → 0.11
10. **Dashed orbit ring** · path — rotation -624° → -636°; opacity 0.23 → 0.15
11. **Nebula** ×2 · circle — x 923 px → 935 px
12. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.52 → 0.24
13. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.12 → 0.36
14. **Background star** ×70 · circle — opacity 0.15 → 0.41
15. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.28 → 0.17
16. **Timecode readout** · counter — draw progress 0.6 → 0.7
17. **Focus reticle pulse** · circle — scale 1.62 → 1.67
18. **Progress rail** · line — draw progress 0.84 → 0.86
19. **Music** — Cinematic tech, build section at 100 bpm, beats 4–5 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:53–00:54 · scene 5 “3D swarm” (local 7–8 s) · 131 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **3D swarm** · scene3d — camera azimuth 50.28° → 57.12°; camera elevation 9.73° → 8.51°; 3D: core: scaleX 1→0.8, scaleY 1→0.8, scaleZ 1→0.8; coreGas:  spins 0.4 rad/s; orb0: x 1.38→1.79, y -0.22→0.04, z -1.1→0.21; orb1: x 0.55→1.93, y 1.21→0.84, z -2.21→-1.53
3. **Foreground spark** ×40 · circle — x -674 px → -761 px; opacity 0.83 → 0.45
4. **Focus reticle ring** · path — rotation 2120° → 2160°; opacity 0.23 → 0.09
5. **Lens flare** ×3 · circle — x 947 px → 920 px; y 462 px → 451 px; opacity 0.06 → 0.02
6. **Signal meter bar** ×5 · rect — y 1025 px → 1033 px; height 25.02 px → 16.71 px
7. **Frame bracket bottom right** · path — scale 0.95 → 1.08; opacity 0.17 → 0.53
8. **Dashed orbit ring** · path — rotation -636° → -648°; opacity 0.15 → 0.11
9. **Nebula** · circle — x 935 px → 947 px
10. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.11 → 0.4
11. **Background star** ×70 · circle — opacity 0.42 → 0.16
12. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.36 → 0.46
13. **Timecode readout** · counter — draw progress 0.7 → 0.8
14. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.24 → 0.2
15. **Edge ruler top** · path — x -37.46 px → -40 px
16. **Edge ruler bottom** · path — x -2.54 px → 0 px
17. **Focus reticle pulse** · circle — scale 1.67 → 1.72
18. **Music** — Cinematic tech, build section at 100 bpm, beats 6–7 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:54–00:55 · scene 5 “3D swarm” (local 8–9 s) · 130 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **3D swarm** · scene3d — camera azimuth 57.12° → 59.64°; 3D: core: scaleX 0.8→1, scaleY 0.8→1, scaleZ 0.8→1; coreGas:  spins 0.4 rad/s; orb0: x 1.79→1.08, y 0.04→0.28, z 0.21→1.38; orb1: x 1.93→2.56, y 0.84→0.14, z -1.53→-0.26
3. **Foreground spark** ×40 · circle — x 162 px → 130 px; opacity 0.8 → 0.4
4. **Focus reticle ring** · path — rotation 2160° → 2200°; opacity 0.09 → 0.23
5. **Lens flare** ×2 · circle — x 945 px → 914 px; y 476 px → 467 px; opacity 0.05 → 0.01
6. **Edge ruler bottom** · path — x 0 px → -37.55 px
7. **Edge ruler top** · path — x -40 px → -2.45 px
8. **Signal meter bar** ×5 · rect — y 1027 px → 1040 px; height 22.84 px → 9.83 px
9. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.46 → 0.1
10. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.2 → 0.53
11. **Dashed orbit ring** · path — rotation -648° → -660°; opacity 0.11 → 0.14
12. **Frame bracket bottom right** · path — scale 1.08 → 0.96; opacity 0.53 → 0.22
13. **Nebula** · circle — x 947 px → 959 px
14. **Background star** ×70 · circle — opacity 0.16 → 0.42
15. **Timecode readout** · counter — draw progress 0.8 → 0.9
16. **Frame bracket top right** · path — scale oscillates around 1.07; opacity 0.4 → 0.43
17. **Focus reticle pulse** · circle — scale 1.72 → 1.76
18. **Music** — Cinematic tech, build section at 100 bpm, beats 7–8 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:55–00:56 · scene 5 “3D swarm” (local 9–10 s) · 132 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **3D swarm** · scene3d — 3D: core: scaleX 1→0.8, scaleY 1→0.8, scaleZ 1→0.8; coreGas:  spins 0.4 rad/s; orb0: x 1.08→-0.26, y 0.28→0.35, z 1.38→1.74; orb1: x 2.56→2.27, y 0.14→-0.6, z -0.26→1.1
3. **Focus reticle ring** · path — rotation 2200° → 2240°; opacity 0.23 → 0.36
4. **Lens flare** ×2 · circle — x 889 px → 858 px; y 442 px → 435 px; opacity 0.01 → 0.05
5. **Signal meter bar** ×5 · rect — y 1040 px → 1024 px; height 9.83 px → 25.78 px
6. **Chapter title** · text “Then it takes up space.” — opacity 1 → 0
7. **Foreground spark** ×40 · circle — x -561 px → -565 px; opacity 0.82 → 0.31
8. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
9. **Edge ruler top** · path — x -2.45 px → -19.87 px
10. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.53 → 0.17
11. **Dashed orbit ring** · path — rotation -660° → -672°; opacity 0.14 → 0.21
12. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.43 → 0.09
13. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.1 → 0.43
14. **Nebula** ×2 · circle — x 764 px → 776 px
15. **Background star** ×70 · circle — opacity 0.41 → 0.16
16. **Frame bracket bottom right** · path — scale oscillates around 0.93; opacity oscillates around 0.11
17. **Timecode readout** · counter — draw progress 0.9 → 1
18. **Focus reticle pulse** · circle — scale 1.76 → 1.8
19. **Music** — Cinematic tech, build section at 100 bpm, beats 9–10 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:56–00:57 · scene 6 “Burst and reform” (local 0–1 s) · 215 layers animating in 20 families

1. **Burst particle** ×120 · circle — x 955 px → 105 px; y 535 px → 91.19 px
2. **Diagonal light sweep** · rect — x 1480 px → 1740 px
3. **Focus reticle ring** · path — rotation 2240° → 2280°; opacity 0.36 → 0.21
4. **Edge ruler bottom** · path — x 0 px → -37.51 px
5. **Edge ruler top** · path — x -40 px → -2.49 px
6. **Lens flare** ×3 · circle — x 883 px → 857 px; y 459 px → 456 px; opacity 0.02 → 0.06
7. **Chapter label** · text “06 · REFORM” — opacity 0 → 1
8. **Particle counter** · counter — draw progress 0 → 1
9. **Signal meter bar** ×5 · rect — y 1041 px → 1026 px; height 9.3 px → 24.12 px
10. **Camera rig** · group — x -10.32 px → 0 px; y 12.15 px → 0 px; scale 1.1 → 1
11. **burstFlash** · rect — opacity 0.8 → 0
12. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.09 → 0.46
13. **Dashed orbit ring** · path — rotation -672° → -684°; opacity 0.21 → 0.27
14. **Frame bracket bottom right** · path — scale 0.96 → 1.08; opacity 0.21 → 0.53
15. **Nebula** ×2 · circle — x 776 px → 788 px
16. **Background star** ×70 · circle — opacity 0.16 → 0.42
17. **Timecode readout** · counter — draw progress 0 → 0.13
18. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.17 → 0.26
19. **Frame bracket bottom left** · path — scale oscillates around 1.07; opacity 0.43 → 0.4
20. **Focus reticle pulse** · circle — scale 1.8 → 1.74
21. **Music** — Cinematic tech, outro section at 100 bpm, beats 1–2 of the section
22. **Sound effects** — explosion @56s

#### 00:57–00:58 · scene 6 “Burst and reform” (local 1–2 s) · 211 layers animating in 16 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Burst particle** ×120 · circle — x oscillates around 134 px; y 310 px → 314 px
3. **Focus reticle ring** · path — rotation 2280° → 2320°; opacity 0.21 → 0.1
4. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 28.85 px → 17.61 px
5. **Lens flare** ×3 · circle — x 882 px → 865 px; opacity 0.02 → 0.06
6. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
7. **Edge ruler top** · path — x -2.49 px → -19.96 px
8. **Frame bracket bottom right** · path — scale 1.08 → 0.95; opacity 0.53 → 0.16
9. **Nebula** ×2 · circle — x 788 px → 800 px
10. **Dashed orbit ring** · path — rotation -684° → -696°
11. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.4 → 0.11
12. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.26 → 0.51
13. **Background star** ×70 · circle — opacity 0.46 → 0.22
14. **Frame bracket top right** · path — scale 1.05 → 1.01; opacity 0.46 → 0.36
15. **Timecode readout** · counter — draw progress 0.13 → 0.25
16. **Focus reticle pulse** · circle — scale 1.74 → 1.68
17. **Music** — Cinematic tech, outro section at 100 bpm, beats 2–3 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:58–00:59 · scene 6 “Burst and reform” (local 2–3 s) · 211 layers animating in 16 families

1. **Burst particle** ×120 · circle — x 114 px → 471 px; y 102 px → 329 px
2. **Diagonal light sweep** · rect — x 2000 px → 2260 px
3. **Focus reticle ring** · path — rotation 2320° → 2360°; opacity 0.1 → 0.25
4. **Edge ruler top** · path — x -19.96 px → -37.48 px
5. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
6. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.51 → 0.14
7. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.11 → 0.47
8. **Dashed orbit ring** · path — rotation -696° → -708°; opacity 0.28 → 0.22
9. **Signal meter bar** ×5 (4 moving) · rect — y 1025 px → 1032 px; height 24.78 px → 18.21 px
10. **Nebula** ×3 · circle — x 1360 px → 1372 px
11. **Lens flare** ×3 · circle — x 815 px → 810 px; y 430 px → 434 px; opacity 0.07 → 0.03
12. **Frame bracket top right** · path — scale 1.01 → 0.93; opacity 0.36 → 0.12
13. **Background star** ×70 · circle — opacity 0.44 → 0.22
14. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.16 → 0.28
15. **Timecode readout** · counter — draw progress 0.25 → 0.38
16. **Focus reticle pulse** · circle — scale 1.68 → 1.62
17. **Music** — Cinematic tech, outro section at 100 bpm, beats 4–5 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 00:59–01:00 · scene 6 “Burst and reform” (local 3–4 s) · 215 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 2260 px → 960 px
2. **Burst particle** ×120 · circle — x 471 px → 593 px; y 329 px → 412 px
3. **end brand glow** · group — scale 2.4 → 1; opacity 0 → 1
4. **Focus reticle ring** · path — rotation 2360° → 2400°; opacity 0.25 → 0.35
5. **end brand t** · text “SWARM” — opacity 0 → 1
6. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 16.52 px → 27.61 px
7. **Frame bracket top right** · path — scale 0.93 → 1.06; opacity 0.12 → 0.5
8. **Lens flare** ×3 · circle — x 835 px → 843 px; y 459 px → 465 px; opacity 0.06 → 0.02
9. **Dashed orbit ring** · path — rotation -708° → -720°; opacity 0.22 → 0.15
10. **Nebula** ×3 · circle — x 1372 px → 1384 px
11. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.28 → 0.5
12. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.14 → 0.33
13. **Background star** ×70 · circle — opacity 0.45 → 0.23
14. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.47 → 0.33
15. **Timecode readout** · counter — draw progress 0.38 → 0.5
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Focus reticle pulse** · circle — scale 1.62 → 1.56
19. **Progress rail** · line — draw progress 0.9 → 0.94
20. **Music** — Cinematic tech, outro section at 100 bpm, beats 6–7 of the section
21. **Sound effects** — logoHit @59.6s, logoHit @59.78s

#### 01:00–01:01 · scene 6 “Burst and reform” (local 4–5 s) · 215 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 960 px → -340 px
2. **end tag glow** · group — y 210 px → 70 px; opacity 0 → 1
3. **Focus reticle ring** · path — rotation 2400° → 2440°; opacity 0.35 → 0.2
4. **Edge ruler bottom** · path — x 0 px → -37.53 px
5. **Edge ruler top** · path — x -40 px → -2.47 px
6. **end tag t** · text “Particles, choreographed.” — opacity 0 → 1
7. **Lens flare** ×3 · circle — x 868 px → 887 px; y 490 px → 499 px; opacity 0.05 → 0.02
8. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 16.69 px → 28.16 px
9. **Burst particle** ×120 · circle — x 1314 px → 1300 px; y oscillates around 385 px
10. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.5 → 0.13
11. **Dashed orbit ring** · path — rotation -720° → -732°; opacity 0.15 → 0.11
12. **Nebula** ×3 · circle — x 1384 px → 1396 px
13. **Frame bracket top right** · path — scale 1.06 → 0.99; opacity 0.5 → 0.29
14. **Frame bracket bottom left** · path — scale 1.01 → 0.94; opacity 0.33 → 0.13
15. **Background star** ×70 · circle — opacity 0.23 → 0.46
16. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.33 → 0.48
17. **Timecode readout** · counter — draw progress 0.5 → 0.63
18. **Focus reticle pulse** · circle — scale 1.56 → 1.49
19. **Progress rail** · line — draw progress 0.94 → 0.97
20. **Music** — Cinematic tech, outro section at 100 bpm, beats 7–8 of the section
21. **Sound effects** — whoosh @60.25s, whoosh @60.95s

#### 01:01–01:02 · scene 6 “Burst and reform” (local 5–6 s) · 212 layers animating in 17 families

1. **Diagonal light sweep** · rect — x -340 px → -79.94 px
2. **end cta glow** · group — y 522 px → 420 px; opacity 0.02 → 1
3. **Focus reticle ring** · path — rotation 2440° → 2480°; opacity 0.2 → 0.1
4. **Lens flare** ×2 · circle — x 837 px → 864 px; y 449 px → 460 px; opacity 0.04 → 0.07
5. **Signal meter bar** ×5 · rect — y 1022 px → 1036 px; height 28.16 px → 13.55 px
6. **Burst particle** ×120 · circle — x oscillates around 1377 px; y 501 px → 487 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket bottom left** · path — scale 0.94 → 1.07; opacity 0.13 → 0.51
10. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.48 → 0.11
11. **Dashed orbit ring** · path — rotation -732° → -744°; opacity 0.11 → 0.14
12. **Nebula** ×3 · circle — x 1396 px → 1408 px
13. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.13 → 0.35
14. **Background star** ×70 · circle — opacity 0.21 → 0.45
15. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.29 → 0.16
16. **Timecode readout** · counter — draw progress 0.63 → 0.75
17. **Focus reticle pulse** · circle — scale 1.49 → 1.42
18. **Music** — Cinematic tech, outro section at 100 bpm, beats 9–10 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 01:02–01:03 · scene 6 “Burst and reform” (local 6–7 s) · 213 layers animating in 16 families

1. **Diagonal light sweep** · rect — x -79.94 px → 180 px
2. **Focus reticle ring** · path — rotation 2480° → 2520°; opacity 0.1 → 0.26
3. **Lens flare** ×3 · circle — x 914 px → 945 px; y 510 px → 522 px; opacity 0.02 → 0.05
4. **Signal meter bar** ×5 · rect — y 1024 px → 1038 px; height 26.38 px → 12.47 px
5. **Burst particle** ×120 · circle — x oscillates around 1362 px; y 462 px → 447 px
6. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
7. **Edge ruler top** · path — x -19.87 px → -37.46 px
8. **Frame bracket top right** · path — scale 0.94 → 1.08; opacity 0.16 → 0.53
9. **Dashed orbit ring** · path — rotation -744° → -756°; opacity 0.14 → 0.21
10. **Nebula** ×4 · circle — x 1759 px → 1771 px
11. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.11 → 0.39
12. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.51 → 0.27
13. **Background star** ×70 · circle — opacity 0.2 → 0.45
14. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.35 → 0.47
15. **Timecode readout** · counter — draw progress 0.75 → 0.88
16. **Focus reticle pulse** · circle — scale 1.42 → 1.35
17. **Music** — Cinematic tech, outro section at 100 bpm, beats 11–12 of the section
18. **Sound effects** — none this second (music and ambience carry it)

#### 01:03–01:04 · scene 6 “Burst and reform” (local 7–8 s) · 213 layers animating in 16 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Lens flare** ×3 · circle — x 895 px → 926 px; y 472 px → 484 px; opacity 0.07 → 0.04
3. **Focus reticle ring** · path — rotation 2520° → 2560°; opacity 0.26 → 0.35
4. **Signal meter bar** ×5 · rect — y 1038 px → 1022 px; height 12.47 px → 28.15 px
5. **Burst particle** ×120 · circle — x oscillates around 1336 px; y 424 px → 409 px
6. **Frame bracket bottom right** · path — scale 1.05 → 0.92; opacity 0.47 → 0.09
7. **Dashed orbit ring** · path — rotation -756° → -768°; opacity 0.21 → 0.28
8. **Frame bracket top right** · path — scale 1.08 → 0.97; opacity 0.53 → 0.22
9. **Nebula** ×4 · circle — x 1771 px → 1783 px
10. **Background star** ×70 · circle — opacity 0.18 → 0.44
11. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.27 → 0.17
12. **Timecode readout** · counter — draw progress 0.88 → 1
13. **Edge ruler top** · path — x -37.46 px → -40 px
14. **Edge ruler bottom** · path — x -2.54 px → 0 px
15. **Frame bracket top left** · path — scale oscillates around 1.07; opacity 0.39 → 0.44
16. **Focus reticle pulse** · circle — scale 1.35 → 1.28
17. **Music** — Cinematic tech, outro section at 100 bpm, beats 12–13 of the section
18. **Sound effects** — none this second (music and ambience carry it)

