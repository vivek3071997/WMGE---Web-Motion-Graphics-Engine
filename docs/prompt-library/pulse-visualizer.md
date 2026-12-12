# PULSE / Beat-synced music visualiser

> A 64-second EDM visualiser locked to 120 bpm: 32-band equaliser, a 48-spoke spectrum ring, a 3D speaker whose cone pumps on every kick, a waveform ribbon, kinetic lyric words on the bar, strobes and particle bursts on two drops, a beat counter and a breakdown with a filter sweep.

**64 s · 7 scenes · 1920×1080 · 30 fps · 1584 animated layers · music: EDM drop** · demo: open **▶ Demos → PULSE / Beat-synced music visualiser** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

- For your own track, set BPM to the track's tempo (the music creator measures it), keep scene lengths as whole bars, and render with --music-file so the audio is your song.
- Swap lyric words for your song's hook; keep one word per bar for readability.
- Recolour the four-colour cycle to your artwork; replace the speaker with an album cover image asset in the centre.
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: `node scripts/build-prompt-demos.cjs --only pulse-visualizer`, then `node scripts/compose.cjs examples/specs/pulse-visualizer.spec.json --format 16:9 --stills` and `--video`.
- Re-fit the music after any timing change: `node scripts/music.cjs apply examples/specs/pulse-visualizer.spec.json --style edm-drop --write`.

## Copyable master prompt

Create **PULSE**, an original 64-second music visualiser for a synthesised EDM track at exactly 120 bpm (beat = 0.5 s, bar = 2 s). Picture and sound share one clock: every flash, bar, spoke, cone pump and word lands on a beat. The structure is a classic club arrangement: intro, build, drop, breakdown, second build, final drop, outro, with visual intensity following the music's energy.

### Deliverable

- 64 seconds, 1920×1080 (16:9), 30 fps, 7 scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with `compose.cjs --video`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- Seven scenes on the bar grid: Intro 8 s · Build 8 s · Drop 16 s · Breakdown 8 s · Build again 6 s · Final drop 14 s · Outro 4 s (all multiples of 2 s).
- Music sections are written to the same grid (edm-drop style, roles intro/build/drop/break/build/drop/outro, energy 0.35 → 1 → 0.3 → 1 → 0.3); do not re-arrange them automatically.
- Beat envelopes: value jumps to its peak 0.02 s after the beat (easeOut) and decays over 0.2–0.4 s; strobes every 4th beat only in drops.

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
| `$background` | `#05030c` | club black |
| `$surface` | `#14111f` | speaker cabinet |
| `$accent` | `#7c4dff` | violet |
| `$secondary` | `#00e5ff` | cyan |
| `$text` | `#ffffff` | white type |
| `$muted` | `#b0bec5` | HUD details |
| `$line` | `#311b92` | dividers |
| `$glow` | `#00e5ff` | glow |
| `$highlight` | `#ffd740` | amber riser |

### Typography and layout

- Kinetic lyric words 130–170 px black weight, centred at y ≈ 380, one word per bar; slam 1.25–1.6× → 0.95× → 1× in 0.25 s, coloured glow per word.
- HUD in monospace: track title 26 px top-left, section name 22 px under it, ‘120 BPM’ top-right pulsing on beats, bar counter and four beat lights (1-2-3-4) below.

### Layer stack (back to front)

1. **Background pulse + strobe** — full-frame colour wash 6 % (16 % in drops) on every beat; white strobe on beat 1 of each bar in drops
2. **Light beams ×8** — sweeping ±12° (±28° in drops) on a 4-beat sine
3. **3D speaker** — cabinet, liquid-metal rim, cone that pumps (scaleY) and a dust cap that pushes out (z) on every beat, gas glow ring; camera sways ±20°
4. **Spectrum ring** — 48 spokes in a group rotating 9°/s (24°/s in drops) and scaling 1 → 1.08 on beats; alternate spokes flash on alternate beats
5. **Equaliser ×32** — bottom bands, four colour groups; each band re-targets its height on every beat from the section energy and decays within the beat; builds ramp up
6. **Waveform ribbon ×64** — white dots following a travelling sine scaled by energy
7. **Kinetic lyrics** — one word per bar
8. **Particles** — 6-particle radial bursts on every bar downbeat in drops; 30 floating motes elsewhere
9. **Build devices** — an amber riser meter filling across the build and a snare-roll of 16 dots accelerating toward the drop; a filter-sweep arc drawing through the breakdown
10. **HUD** — track title, section name, BPM, bar counter, beat lights, progress rail

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
| 1 | Intro | 00:00–00:08 (8 s) | 214 | intro: FEEL / THE / PULSE / · · energy 0.35 |
| 2 | Build | 00:08–00:16 (8 s) | 231 | build: RISE / RISE / HIGHER / NOW · energy 0.6 |
| 3 | Drop | 00:16–00:32 (16 s) | 238 | drop: DROP / MOVE / JUMP / LOUD / DROP / MOVE / JUMP / LOUD · energy 1 |
| 4 | Breakdown | 00:32–00:40 (8 s) | 215 | break: BREATHE / IN / BREATHE / OUT · energy 0.3 |
| 5 | Build again | 00:40–00:46 (6 s) | 230 | build: ONE / MORE / TIME · energy 0.7 |
| 6 | Final drop | 00:46–01:00 (14 s) | 231 | drop: PULSE / PULSE / ALL / NIGHT / LONG / PULSE / PULSE · energy 1 |
| 7 | Outro | 01:00–01:04 (4 s) | 225 | outro: end card (PULSE · Feel every beat.) · energy 0.3 |

### Camera, motion and easing

- Lock everything to beats: compute beat times as i × 0.5 s inside each scene (scenes start on bar lines, so local beats are global beats).
- Drops add a 0.4 s zoom punch (1.08 → 1) and an 18 px shake on the first beat plus a white flash; breakdowns remove all shake.
- Never let the visual peak and the beat drift: generate both from the same BPM constant.

### Sound and music

- Music: **EDM drop** (Four-on-the-floor, pumping supersaw stabs, risers and a big drop. Hype reels, celebrations, events.) arranged to the edit: intro 0.05–8 s @ 120 bpm · build 8–16 s @ 120 bpm · drop 16–32 s @ 120 bpm · break 32–40 s @ 120 bpm · build 40–46 s @ 120 bpm · drop 46–60 s @ 120 bpm · outro 60–64 s @ 120 bpm.
- Whoosh-up into the build, drum fills into each drop, a logo hit on drop 1, an explosion (music ducked 40 %) on the final drop, a whoosh into the breakdown and a logo hit on the outro.
- Sound-effect cues (absolute seconds): whooshUp 8, drumFill 15.4, logoHit 16, whoosh 32, drumFill 45.4, explosion 46, logoHit 60.1, logoHit 60.28, whoosh 60.75, whoosh 61.45.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.


## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

#### 00:00–00:01 · scene 1 “Intro” (local 0–1 s) · 151 layers animating in 20 families

1. **Diagonal light sweep** · rect — x -600 px → -340 px
2. **Scan line** · rect — y 0 px → 140 px
3. **Equaliser band** ×32 · rect — y 882 px → 940 px; height 118 px → 60 px
4. **Section name** · text “INTRO” — x 36 px → 96 px; opacity 0 → 1
5. **Lens flare** ×3 · circle — x 890 px → 921 px; y 512 px → 524 px; opacity 0.09 → 0.05
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Lyric word** · text “FEEL” — scale 1.25 → 1.01; opacity 0 → 1
9. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 866 px
10. **3D speaker** · scene3d — camera azimuth 0° → 5.91°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.58 → 0.14
12. **Light beam** ×8 · rect — rotation 10.91° → -4.98°
13. **Floating mote** ×30 · circle — y 571 px → 567 px; opacity 0.25 → 0.64
14. **Flow chevron** ×3 · path — opacity oscillates around 0.54
15. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
16. **Spectrum ring** · group — rotation 0° → 9°
17. **Frame bracket top right** · path — scale 1.07 → 1; opacity 0.56 → 0.33
18. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.35 → 0.54
19. **Bar counter** · counter — draw progress 0 → 0.17
20. **Timecode readout** · counter — draw progress 0 → 0.13
21. **Music** — EDM drop, intro section at 120 bpm, beats 0–1 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:01–00:02 · scene 1 “Intro” (local 1–2 s) · 150 layers animating in 19 families

1. **Diagonal light sweep** · rect — x -340 px → -80.06 px
2. **Scan line** · rect — y 140 px → 280 px
3. **Equaliser band** ×32 · rect — y 941 px → 881 px; height 59.19 px → 119 px
4. **Lens flare** ×3 · circle — x 946 px → 972 px; y 514 px → 525 px; opacity 0.08 → 0.04
5. **Floating mote** ×30 · circle — y 389 px → 363 px; opacity 0.62 → 0.36
6. **Lyric word** · text “FEEL” — opacity 1 → 0
7. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 867 px
8. **3D speaker** · scene3d — camera azimuth 5.91° → 11.29°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Light beam** ×8 · rect — rotation -7.81° → 9.02°; opacity 0.06 → 0.08
10. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
11. **Edge ruler top** · path — x -2.49 px → -19.96 px
12. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
13. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.54 → 0.12
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.57
15. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.38
16. **Spectrum ring** · group — rotation 9° → 18°
17. **Frame bracket top right** · path — scale 1 → 0.94; opacity 0.33 → 0.17
18. **Bar counter** · counter — draw progress 0.17 → 0.33
19. **Timecode readout** · counter — draw progress 0.13 → 0.25
20. **Music** — EDM drop, intro section at 120 bpm, beats 2–3 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:02–00:03 · scene 1 “Intro” (local 2–3 s) · 151 layers animating in 19 families

1. **Diagonal light sweep** · rect — x -80.06 px → 180 px
2. **Scan line** · rect — y 280 px → 420 px
3. **Equaliser band** ×32 · rect — y 881 px → 925 px; height 119 px → 75.09 px
4. **Floating mote** ×30 · circle — y 363 px → 293 px; opacity 0.36 → 0.64
5. **Lyric word** · text “THE” — scale 1.25 → 1.01; opacity 0 → 1
6. **Lens flare** ×3 · circle — x 997 px → 1014 px; y 515 px → 523 px; opacity 0.08 → 0.03
7. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 867 px
8. **3D speaker** · scene3d — camera azimuth 11.29° → 15.66°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Edge ruler top** · path — x -19.96 px → -37.48 px
10. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
11. **Light beam** ×8 · rect — rotation -10.84° → 4.95°; opacity 0.05 → 0.08
12. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.17 → 0.58
13. **Flow chevron** ×3 · path — opacity 0.57 → 0.05
14. **Frame bracket top left** · path — scale 0.93 → 1.02; opacity 0.12 → 0.42
15. **Frame bracket bottom left** · path — scale 1.07 → 0.99; opacity 0.56 → 0.31
16. **Spectrum ring** · group — rotation 18° → 27°
17. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.38 → 0.52
18. **Bar counter** · counter — draw progress 0.33 → 0.5
19. **Timecode readout** · counter — draw progress 0.25 → 0.38
20. **Music** — EDM drop, intro section at 120 bpm, beats 4–5 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:03–00:04 · scene 1 “Intro” (local 3–4 s) · 153 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Floating mote** ×30 · circle — y 293 px → 158 px; opacity 0.64 → 0.33
3. **Scan line** · rect — y 420 px → 560 px
4. **Equaliser band** ×32 · rect — y 943 px → 891 px; height 57.2 px → 109 px
5. **Lyric word** · text “THE” — opacity 1 → 0
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 867 px
7. **3D speaker** · scene3d — camera azimuth 15.66° → 18.63°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Light beam** ×8 · rect — rotation -8.97° → 7.81°
9. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.52 → 0.12
10. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
11. **Lens flare** ×3 · circle — x 964 px → 970 px; y 543 px → 549 px; opacity 0.03 → 0.07
12. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.27
13. **Spectrum ring** · group — rotation 27° → 36°
14. **Bar counter** · counter — draw progress 0.5 → 0.67
15. **Frame bracket bottom left** · path — scale 0.99 → 0.95; opacity 0.31 → 0.19
16. **Timecode readout** · counter — draw progress 0.38 → 0.5
17. **Edge ruler bottom** · path — x -2.52 px → 0 px
18. **Edge ruler top** · path — x -37.48 px → -40 px
19. **Frame bracket top left** · path — scale 1.02 → 1.04; opacity 0.42 → 0.49
20. **Progress rail** · line — draw progress 0.03 → 0.06
21. **Music** — EDM drop, intro section at 120 bpm, beats 6–7 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:04–00:05 · scene 1 “Intro” (local 4–5 s) · 153 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Floating mote** ×30 · circle — y 158 px → 22.85 px; opacity 0.33 → 0.65
3. **Scan line** · rect — y 560 px → 700 px
4. **Equaliser band** ×32 · rect — y 954 px → 888 px; height 45.69 px → 112 px
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Lyric word** · text “PULSE” — scale 1.25 → 1.01; opacity 0 → 1
8. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 867 px
9. **3D speaker** · scene3d — camera azimuth 18.63° → 19.94°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Light beam** ×8 · rect — rotation 10.81° → -4.95°
11. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.19 → 0.58
12. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
13. **Frame bracket top left** · path — scale 1.04 → 0.93; opacity 0.49 → 0.12
14. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.45
15. **Lens flare** ×3 · circle — x 995 px → 988 px; y 539 px → 542 px; opacity 0.03 → 0.08
16. **Spectrum ring** · group — rotation 36° → 45°
17. **Bar counter** · counter — draw progress 0.67 → 0.83
18. **Timecode readout** · counter — draw progress 0.5 → 0.63
19. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.27 → 0.22
20. **Progress rail** · line — draw progress 0.06 → 0.1
21. **Music** — EDM drop, intro section at 120 bpm, beats 8–9 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:05–00:06 · scene 1 “Intro” (local 5–6 s) · 151 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Scan line** · rect — y 700 px → 840 px
3. **Equaliser band** ×32 · rect — y 939 px → 884 px; height 60.82 px → 116 px
4. **Floating mote** ×30 · circle — y 22.85 px → -46.63 px; opacity 0.65 → 0.31
5. **Lyric word** · text “PULSE” — opacity 1 → 0
6. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 893 px
7. **Lens flare** ×3 · circle — x 1013 px → 994 px; y 532 px → 531 px; opacity 0.04 → 0.08
8. **3D speaker** · scene3d — 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Light beam** ×8 · rect — rotation 8.97° → -7.83°; opacity 0.08 → 0.05
10. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
11. **Edge ruler top** · path — x -2.47 px → -19.87 px
12. **Flow chevron** ×3 · path — opacity oscillates around 0.56
13. **Frame bracket top left** · path — scale 0.93 → 1.04; opacity 0.12 → 0.49
14. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.22 → 0.59
15. **Frame bracket bottom left** · path — scale 1.07 → 0.96; opacity 0.58 → 0.24
16. **Spectrum ring** · group — rotation 45° → 54°
17. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.59
18. **Bar counter** · counter — draw progress 0.83 → 1
19. **Timecode readout** · counter — draw progress 0.63 → 0.75
20. **Music** — EDM drop, intro section at 120 bpm, beats 10–11 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:06–00:07 · scene 1 “Intro” (local 6–7 s) · 150 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Scan line** · rect — y 840 px → 980 px
3. **Equaliser band** ×32 · rect — y 881 px → 950 px; height 119 px → 50.18 px
4. **Lyric word** · text “·” — scale 1.25 → 1.01; opacity 0 → 1
5. **Floating mote** ×30 · circle — y -46.63 px → -72.23 px; opacity 0.31 → 0.64
6. **Lens flare** ×3 · circle — x 944 px → 917 px; y 551 px → 547 px; opacity 0.06 → 0.02
7. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 893 px
8. **3D speaker** · scene3d — camera azimuth 19.46° → 17.25°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
10. **Edge ruler top** · path — x -19.87 px → -37.46 px
11. **Light beam** ×8 · rect — rotation -10.84° → 4.97°; opacity 0.08 → 0.06
12. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.59 → 0.2
13. **Flow chevron** ×3 · path — opacity 0.05 → 0.54
14. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.47 → 0.11
15. **Spectrum ring** · group — rotation 54° → 63°
16. **Frame bracket bottom left** · path — scale oscillates around 0.93; opacity oscillates around 0.12
17. **Timecode readout** · counter — draw progress 0.75 → 0.88
18. **Frame bracket top left** · path — scale 1.04 → 1.02; opacity 0.49 → 0.42
19. **Music** — EDM drop, intro section at 120 bpm, beats 12–13 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:07–00:08 · scene 1 “Intro” (local 7–8 s) · 148 layers animating in 18 families

1. **Scan line** · rect — y 980 px → 39.86 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Equaliser band** ×32 · rect — y 889 px → 972 px; height 111 px → 28.04 px
4. **Lens flare** ×2 · circle — x 967 px → 935 px; y 527 px → 519 px; opacity 0.08 → 0.04
5. **Lyric word** · text “·” — opacity 1 → 0
6. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 893 px
7. **3D speaker** · scene3d — camera azimuth 17.25° → 13.51°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Light beam** ×8 · rect — rotation 7.82° → -9.07°
9. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.11 → 0.52
10. **Flow chevron** ×3 · path — opacity 0.54 → 0.05
11. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.24 → 0.6
12. **Floating mote** ×30 · circle — y -72.23 px → -75.88 px; opacity 0.64 → 0.3
13. **Frame bracket top left** · path — scale 1.02 → 0.92; opacity 0.42 → 0.11
14. **Spectrum ring** · group — rotation 63° → 71.99°
15. **Timecode readout** · counter — draw progress 0.88 → 1
16. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
17. **Edge ruler top** · path — x -37.46 px → -40 px
18. **Edge ruler bottom** · path — x -2.54 px → 0 px
19. **Music** — EDM drop, intro section at 120 bpm, beats 14–15 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:08–00:09 · scene 2 “Build” (local 0–1 s) · 153 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Scan line** · rect — y 40 px → 180 px
3. **Equaliser band** ×32 · rect — y 962 px → 914 px; height 38.06 px → 86.24 px
4. **Section name** · text “BUILD” — x 36 px → 96 px; opacity 0 → 1
5. **Lens flare** ×3 · circle — x 885 px → 855 px; y 539 px → 529 px; opacity 0.02 → 0.06
6. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 900 px
7. **Edge ruler bottom** · path — x 0 px → -37.51 px
8. **Edge ruler top** · path — x -40 px → -2.49 px
9. **Lyric word** · text “RISE” — scale 1.25 → 1.01; opacity 0 → 1
10. **3D speaker** · scene3d — camera azimuth 13.51° → 8.54°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket top left** · path — scale 0.92 → 1.06; opacity 0.11 → 0.55
12. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.6 → 0.17
13. **Light beam** ×8 · rect — rotation 10.91° → -4.98°; opacity oscillates around 0.07
14. **Flow chevron** ×3 · path — opacity oscillates around 0.59
15. **Floating mote** ×30 · circle — y 897 px → 894 px; opacity 0.25 → 0.64
16. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.29 → 0.57
17. **Spectrum ring** · group — rotation 72° → 81°
18. **Bar counter** · counter — draw progress 0 → 0.17
19. **Frame bracket bottom right** · path — scale 1.06 → 1.01; opacity 0.52 → 0.39
20. **Timecode readout** · counter — draw progress 0 → 0.13
21. **Riser meter** · rect — width 4 px → 7.37 px
22. **Music** — EDM drop, build section at 120 bpm, beats 1–2 of the section
23. **Sound effects** — whooshUp @8s

#### 00:09–00:10 · scene 2 “Build” (local 1–2 s) · 153 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Scan line** · rect — y 180 px → 320 px
3. **Equaliser band** ×32 · rect — y 955 px → 900 px; height 45.23 px → 100 px
4. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 857 px
5. **Lens flare** ×3 · circle — x 880 px → 855 px; y 519 px → 508 px; opacity 0.02 → 0.07
6. **Snare roll dot** · circle — scale 0.8 → 1; opacity 0 → 1
7. **Floating mote** ×30 · circle — y 218 px → 195 px; opacity 0.32 → 0.64
8. **Lyric word** · text “RISE” — opacity 1 → 0
9. **3D speaker** · scene3d — camera azimuth 8.54° → 2.82°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Riser meter** · rect — width 7.37 px → 30.94 px
11. **Light beam** ×8 · rect — rotation -7.81° → 9.02°; opacity 0.07 → 0.1
12. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
13. **Edge ruler top** · path — x -2.49 px → -19.96 px
14. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.57 → 0.15
15. **Flow chevron** ×3 · path — opacity 0.05 → 0.57
16. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
17. **Spectrum ring** · group — rotation 81° → 90°
18. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.55 → 0.35
19. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.17 → 0.32
20. **Bar counter** · counter — draw progress 0.17 → 0.33
21. **Timecode readout** · counter — draw progress 0.13 → 0.25
22. **Music** — EDM drop, build section at 120 bpm, beats 3–4 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:10–00:11 · scene 2 “Build” (local 2–3 s) · 154 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Scan line** · rect — y 320 px → 460 px
3. **Equaliser band** ×32 · rect — y 941 px → 890 px; height 58.87 px → 110 px
4. **Floating mote** ×30 · circle — y 195 px → 133 px; opacity 0.64 → 0.33
5. **Riser meter** · rect — width 30.94 px → 94.91 px
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 901 px
7. **Lyric word** · text “RISE” — scale 1.25 → 1.01; opacity 0 → 1
8. **Lens flare** ×3 · circle — x 880 px → 864 px; y 498 px → 486 px; opacity 0.03 → 0.07
9. **Snare roll dot** ×2 (1 moving) · circle — scale 0.8 → 0.96; opacity 0 → 0.78
10. **3D speaker** · scene3d — camera azimuth 2.82° → -3.16°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler top** · path — x -19.96 px → -37.48 px
12. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
13. **Light beam** ×8 · rect — rotation -10.84° → 4.95°; opacity 0.07 → 0.1
14. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.14 → 0.55
15. **Flow chevron** ×3 · path — opacity 0.57 → 0.05
16. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.32 → 0.55
17. **Spectrum ring** · group — rotation 90° → 99°
18. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.15 → 0.37
19. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.35 → 0.16
20. **Bar counter** · counter — draw progress 0.33 → 0.5
21. **Timecode readout** · counter — draw progress 0.25 → 0.38
22. **Music** — EDM drop, build section at 120 bpm, beats 5–6 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:11–00:12 · scene 2 “Build” (local 3–4 s) · 155 layers animating in 22 families

1. **Diagonal light sweep** · rect — x 2260 px → 960 px
2. **Scan line** · rect — y 460 px → 600 px
3. **Floating mote** ×30 · circle — y 133 px → 11.41 px; opacity 0.33 → 0.63
4. **Equaliser band** ×32 · rect — y 948 px → 885 px; height 52.1 px → 115 px
5. **Riser meter** · rect — width 94.91 px → 220 px
6. **Lyric word** · text “RISE” — opacity 1 → 0
7. **3D speaker** · scene3d — camera azimuth -3.16° → -8.84°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 869 px
9. **Light beam** ×8 · rect — rotation -8.97° → 7.81°
10. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.55 → 0.14
11. **Lens flare** ×3 · circle — x 814 px → 810 px; y 506 px → 494 px; opacity 0.07 → 0.03
12. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.16 → 0.57
13. **Flow chevron** ×3 · path — opacity 0.05 → 0.45
14. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.55 → 0.32
15. **Spectrum ring** · group — rotation 99° → 108°
16. **Snare roll dot** ×2 (1 moving) · circle — scale 0.96 → 1; opacity 0.78 → 1
17. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.37 → 0.53
18. **Bar counter** · counter — draw progress 0.5 → 0.67
19. **Timecode readout** · counter — draw progress 0.38 → 0.5
20. **Edge ruler bottom** · path — x -2.52 px → 0 px
21. **Edge ruler top** · path — x -37.48 px → -40 px
22. **Progress rail** · line — draw progress 0.15 → 0.19
23. **Music** — EDM drop, build section at 120 bpm, beats 7–8 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:12–00:13 · scene 2 “Build” (local 4–5 s) · 156 layers animating in 22 families

1. **Diagonal light sweep** · rect — x 960 px → -340 px
2. **Riser meter** · rect — width 220 px → 425 px
3. **Scan line** · rect — y 600 px → 740 px
4. **Equaliser band** ×32 · rect — y 942 px → 874 px; height 58.26 px → 126 px
5. **Floating mote** ×30 · circle — y 29.9 px → -91.12 px; opacity 0.64 → 0.28
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 858 px
7. **Edge ruler bottom** · path — x 0 px → -37.53 px
8. **Edge ruler top** · path — x -40 px → -2.47 px
9. **Lyric word** · text “HIGHER” — scale 1.25 → 1.01; opacity 0 → 1
10. **Snare roll dot** ×4 (2 moving) · circle — scale 0.8 → 1; opacity 0 → 1
11. **3D speaker** · scene3d — camera azimuth -8.84° → -13.75°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
12. **Lens flare** ×3 · circle — x 835 px → 844 px; y 484 px → 475 px; opacity 0.06 → 0.02
13. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.53 → 0.12
14. **Light beam** ×8 · rect — rotation 10.81° → -4.95°
15. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
16. **Frame bracket top left** · path — scale 1.07 → 0.98; opacity 0.57 → 0.28
17. **Frame bracket bottom left** · path — scale 0.93 → 1.01; opacity 0.14 → 0.39
18. **Spectrum ring** · group — rotation 108° → 117°
19. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.32 → 0.18
20. **Bar counter** · counter — draw progress 0.67 → 0.83
21. **Timecode readout** · counter — draw progress 0.5 → 0.63
22. **Progress rail** · line — draw progress 0.19 → 0.22
23. **Music** — EDM drop, build section at 120 bpm, beats 9–10 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:13–00:14 · scene 2 “Build” (local 5–6 s) · 153 layers animating in 21 families

1. **Riser meter** · rect — width 425 px → 731 px
2. **Diagonal light sweep** · rect — x -340 px → -79.94 px
3. **Equaliser band** ×32 · rect — y 933 px → 837 px; height 67.14 px → 163 px
4. **Scan line** · rect — y 740 px → 880 px
5. **Floating mote** ×30 · circle — y -91.12 px → -153 px; opacity 0.28 → 0.64
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 902 px
7. **Snare roll dot** ×5 (1 moving) · circle — scale 0.8 → 1; opacity 0 → 1
8. **Lyric word** · text “HIGHER” — opacity 1 → 0
9. **Lens flare** ×2 · circle — x 869 px → 890 px; y 465 px → 457 px; opacity 0.05 → 0.02
10. **3D speaker** · scene3d — camera azimuth -13.75° → -17.42°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Light beam** ×8 · rect — rotation 8.97° → -7.83°; opacity 0.1 → 0.06
12. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
13. **Edge ruler top** · path — x -2.47 px → -19.87 px
14. **Frame bracket bottom right** · path — scale 0.95 → 1.07; opacity 0.18 → 0.58
15. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
16. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.44
17. **Spectrum ring** · group — rotation 117° → 126°
18. **Bar counter** · counter — draw progress 0.83 → 1
19. **Frame bracket bottom left** · path — scale 1.01 → 1.05; opacity 0.39 → 0.51
20. **Timecode readout** · counter — draw progress 0.63 → 0.75
21. **Frame bracket top left** · path — scale 0.98 → 0.96; opacity 0.28 → 0.21
22. **Music** — EDM drop, build section at 120 bpm, beats 11–12 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:14–00:15 · scene 2 “Build” (local 6–7 s) · 155 layers animating in 20 families

1. **Riser meter** · rect — width 731 px → 1159 px
2. **Diagonal light sweep** · rect — x -79.94 px → 180 px
3. **Equaliser band** ×32 · rect — y 936 px → 855 px; height 64.38 px → 145 px
4. **Scan line** · rect — y 880 px → 1020 px
5. **Lyric word** · text “NOW” — scale 1.25 → 1.01; opacity 0 → 1
6. **Snare roll dot** ×8 (3 moving) · circle — scale 0.8 → 1; opacity 0 → 1
7. **Lens flare** ×3 · circle — x 865 px → 893 px; y 467 px → 463 px; opacity 0.02 → 0.06
8. **Floating mote** ×30 · circle — y -153 px → -176 px; opacity 0.64 → 0.33
9. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 892 px
10. **3D speaker** · scene3d — camera azimuth -17.42° → -19.53°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
12. **Edge ruler top** · path — x -19.87 px → -37.46 px
13. **Light beam** ×8 · rect — rotation -10.84° → 4.97°; opacity 0.1 → 0.07
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.58
15. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.51 → 0.11
16. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.21 → 0.59
17. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.25
18. **Spectrum ring** · group — rotation 126° → 135°
19. **Timecode readout** · counter — draw progress 0.75 → 0.88
20. **Frame bracket top right** · path — scale oscillates around 1.07; opacity 0.44 → 0.48
21. **Music** — EDM drop, build section at 120 bpm, beats 13–14 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:15–00:16 · scene 2 “Build” (local 7–8 s) · 160 layers animating in 20 families

1. **Scan line** · rect — y 1020 px → 79.86 px
2. **Riser meter** · rect — width 1159 px → 1727 px
3. **Diagonal light sweep** · rect — x 180 px → 440 px
4. **Equaliser band** ×32 · rect — y 850 px → 968 px; height 150 px → 32.1 px
5. **Snare roll dot** ×16 (8 moving) · circle — scale 0.8 → 1; opacity 0 → 1
6. **Lens flare** ×3 · circle — x 918 px → 949 px; y 453 px → 452 px; opacity 0.02 → 0.06
7. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 897 px
8. **Lyric word** · text “NOW” — opacity 1 → 0
9. **3D speaker** · scene3d — 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Light beam** ×8 · rect — rotation -9.02° → 7.87°; opacity oscillates around 0.07
11. **Flow chevron** ×3 · path — opacity 0.58 → 0.05
12. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.59 → 0.2
13. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.48 → 0.1
14. **Floating mote** ×30 · circle — y 263 px → 260 px; opacity 0.64 → 0.25
15. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.11 → 0.47
16. **Spectrum ring** · group — rotation 135° → 144°
17. **Frame bracket bottom right** · path — scale oscillates around 0.93; opacity oscillates around 0.12
18. **Timecode readout** · counter — draw progress 0.88 → 1
19. **Edge ruler top** · path — x -37.46 px → -40 px
20. **Edge ruler bottom** · path — x -2.54 px → 0 px
21. **Music** — EDM drop, build section at 120 bpm, beats 15–16 of the section
22. **Sound effects** — drumFill @15.4s

#### 00:16–00:17 · scene 3 “Drop” (local 0–1 s) · 131 layers animating in 22 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 870 px → 699 px; height 130 px → 301 px
3. **Diagonal light sweep** · rect — x 440 px → 700 px
4. **Scan line** · rect — y 80 px → 220 px
5. **Section name** · text “DROP” — x 36 px → 96 px; opacity 0 → 1
6. **Lyric word** · text “DROP” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation 25.46° → -11.61°; opacity oscillates around 0.1
8. **Edge ruler bottom** · path — x 0 px → -37.51 px
9. **Edge ruler top** · path — x -40 px → -2.49 px
10. **Lens flare** ×3 · circle — x 899 px → 930 px; y 472 px → 475 px; opacity 0.08 → 0.03
11. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 892 px
12. **Spectrum ring** · group — rotation 384° → 408°
13. **dropFlash** · rect — opacity 0.8 → 0
14. **3D speaker** · scene3d — camera azimuth -19.92° → -18.48°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
15. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.1 → 0.51
16. **Flow chevron** ×3 · path — opacity oscillates around 0.58
17. **Camera rig** · group — x 11.42 px → 0 px; y 1.47 px → 0 px; scale 1.08 → 1
18. **Frame bracket bottom right** · path — scale 0.96 → 1.08; opacity 0.23 → 0.59
19. **Frame bracket bottom left** · path — scale oscillates around 1.07; opacity oscillates around 0.58
20. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.2 → 0.28
21. **Bar counter** · counter — draw progress 0 → 0.07
22. **Timecode readout** · counter — draw progress 0 → 0.06
23. **Music** — EDM drop, drop section at 120 bpm, beats 1–2 of the section
24. **Sound effects** — logoHit @16s

#### 00:17–00:18 · scene 3 “Drop” (local 1–2 s) · 128 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 714 px → 879 px; height 286 px → 121 px
2. **Diagonal light sweep** · rect — x 700 px → 960 px
3. **Scan line** · rect — y 220 px → 360 px
4. **Light beam** ×8 · rect — rotation 21.07° → -18.33°; opacity 0.1 → 0.13
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 861 px
6. **Lyric word** · text “DROP” — scale 1.03 → 1.08; opacity 1 → 0
7. **Lens flare** ×3 · circle — x 955 px → 978 px; y 465 px → 471 px; opacity 0.07 → 0.03
8. **Burst particle** ×6 · circle — opacity 0 → 1
9. **Spectrum ring** · group — rotation 408° → 432°
10. **3D speaker** · scene3d — camera azimuth -18.48° → -15.4°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
12. **Edge ruler top** · path — x -2.49 px → -19.96 px
13. **Frame bracket bottom right** · path — scale 1.08 → 0.95; opacity 0.59 → 0.18
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.54
15. **Frame bracket bottom left** · path — scale 1.03 → 0.92; opacity 0.45 → 0.11
16. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.28 → 0.58
17. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.51 → 0.41
18. **Bar counter** · counter — draw progress 0.07 → 0.14
19. **Timecode readout** · counter — draw progress 0.06 → 0.13
20. **Music** — EDM drop, drop section at 120 bpm, beats 3–4 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:18–00:19 · scene 3 “Drop” (local 2–3 s) · 128 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 680 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 879 px → 733 px; height 121 px → 267 px
3. **Diagonal light sweep** · rect — x 960 px → 1220 px
4. **Scan line** · rect — y 360 px → 500 px
5. **Lyric word** · text “MOVE” — scale 1.6 → 1.03; opacity 0 → 1
6. **Light beam** ×8 · rect — rotation -25.36° → 11.58°; opacity 0.09 → 0.13
7. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 893 px
8. **Lens flare** ×3 · circle — x 1003 px → 1017 px; y 461 px → 470 px; opacity 0.06 → 0.02
9. **Spectrum ring** · group — rotation 432° → 456°
10. **3D speaker** · scene3d — camera azimuth -15.4° → -10.98°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler top** · path — x -19.96 px → -37.48 px
12. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
13. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.58 → 0.15
14. **Frame bracket bottom left** · path — scale 0.92 → 1.06; opacity 0.11 → 0.53
15. **Flow chevron** ×3 · path — opacity 0.54 → 0.05
16. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.41 → 0.13
17. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.18 → 0.31
18. **Bar counter** · counter — draw progress 0.14 → 0.21
19. **Timecode readout** · counter — draw progress 0.13 → 0.19
20. **Music** — EDM drop, drop section at 120 bpm, beats 5–6 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:19–00:20 · scene 3 “Drop” (local 3–4 s) · 128 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 863 px → 715 px; height 137 px → 285 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Scan line** · rect — y 500 px → 640 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 845 px
5. **Light beam** ×8 · rect — rotation -21° → 18.28°; opacity oscillates around 0.13
6. **Lyric word** · text “MOVE” — scale 1.03 → 1.08; opacity 1 → 0
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Spectrum ring** · group — rotation 456° → 480°
9. **3D speaker** · scene3d — camera azimuth -10.98° → -5.58°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.55
11. **Flow chevron** ×3 · path — opacity oscillates around 0.57
12. **Lens flare** ×3 · circle — x 967 px → 969 px; y 490 px → 501 px; opacity 0.04 → 0.08
13. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.31 → 0.56
14. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.15 → 0.36
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.53 → 0.38
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Bar counter** · counter — draw progress 0.21 → 0.29
19. **Timecode readout** · counter — draw progress 0.19 → 0.25
20. **Music** — EDM drop, drop section at 120 bpm, beats 7–8 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:20–00:21 · scene 3 “Drop” (local 4–5 s) · 129 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 722 px → 869 px; height 278 px → 131 px
3. **Diagonal light sweep** · rect — x 1480 px → 1740 px
4. **Scan line** · rect — y 640 px → 780 px
5. **Lyric word** · text “JUMP” — scale 1.6 → 1.03; opacity 0 → 1
6. **Light beam** ×8 · rect — rotation 25.29° → -11.56°; opacity oscillates around 0.13
7. **Edge ruler bottom** · path — x 0 px → -37.53 px
8. **Edge ruler top** · path — x -40 px → -2.47 px
9. **Spectrum ring** · group — rotation 480° → 504°
10. **3D speaker** · scene3d — camera azimuth -5.58° → 0.33°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Lens flare** ×3 · circle — x 994 px → 983 px; y 491 px → 503 px; opacity 0.05 → 0.08
12. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.56 → 0.14
13. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
14. **Waveform dot** ×64 · circle — y 877 px → 865 px
15. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.38 → 0.14
16. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.55 → 0.33
17. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.36 → 0.54
18. **Bar counter** · counter — draw progress 0.29 → 0.36
19. **Timecode readout** · counter — draw progress 0.25 → 0.31
20. **Music** — EDM drop, drop section at 120 bpm, beats 9–10 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:21–00:22 · scene 3 “Drop” (local 5–6 s) · 130 layers animating in 20 families

1. **Equaliser band** ×32 · rect — y 871 px → 708 px; height 129 px → 292 px
2. **Diagonal light sweep** · rect — x 1740 px → 2000 px
3. **Scan line** · rect — y 780 px → 920 px
4. **Light beam** ×8 · rect — rotation -18.17° → 21.02°; opacity 0.13 → 0.1
5. **Lens flare** ×3 · circle — x 958 px → 937 px; y 513 px → 524 px; opacity 0.08 → 0.05
6. **Lyric word** · text “JUMP” — scale 1.03 → 1.08; opacity 1 → 0
7. **Waveform dot** ×64 · circle — y oscillates around 864 px
8. **Burst particle** ×6 · circle — opacity 0 → 1
9. **Spectrum ring** · group — rotation 504° → 528°
10. **3D speaker** · scene3d — camera azimuth 0.33° → 6.22°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
12. **Edge ruler top** · path — x -2.47 px → -19.87 px
13. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
14. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.54 → 0.13
15. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
16. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.38
17. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.33 → 0.17
18. **Bar counter** · counter — draw progress 0.36 → 0.43
19. **Timecode readout** · counter — draw progress 0.31 → 0.38
20. **Progress rail** · line — draw progress 0.28 → 0.3
21. **Music** — EDM drop, drop section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:22–00:23 · scene 3 “Drop” (local 6–7 s) · 129 layers animating in 20 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 260 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 843 px → 696 px; height 157 px → 304 px
3. **Diagonal light sweep** · rect — x 2000 px → 2260 px
4. **Scan line** · rect — y 920 px → 1060 px
5. **Lyric word** · text “LOUD” — scale 1.6 → 1.03; opacity 0 → 1
6. **Lens flare** ×3 · circle — x 962 px → 933 px; y 514 px → 525 px; opacity 0.08 → 0.04
7. **Light beam** ×8 · rect — rotation -25.25° → 11.55°; opacity 0.13 → 0.09
8. **Spectrum ring** · group — rotation 528° → 552°
9. **3D speaker** · scene3d — camera azimuth 6.22° → 11.54°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 869 px
11. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
12. **Edge ruler top** · path — x -19.87 px → -37.46 px
13. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.17 → 0.58
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.45
15. **Frame bracket top left** · path — scale 0.93 → 1.02; opacity 0.13 → 0.43
16. **Frame bracket bottom left** · path — scale 1.07 → 0.99; opacity 0.56 → 0.31
17. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.38 → 0.52
18. **Bar counter** · counter — draw progress 0.43 → 0.5
19. **Timecode readout** · counter — draw progress 0.38 → 0.44
20. **Progress rail** · line — draw progress 0.3 → 0.33
21. **Music** — EDM drop, drop section at 120 bpm, beats 13–14 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:23–00:24 · scene 3 “Drop” (local 7–8 s) · 129 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 2260 px → 960 px
2. **Scan line** · rect — y 1060 px → 120 px
3. **Equaliser band** ×32 · rect — y 893 px → 716 px; height 107 px → 284 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 915 px
5. **Lens flare** ×3 · circle — x 958 px → 926 px; y 515 px → 524 px; opacity 0.07 → 0.03
6. **Light beam** ×8 · rect — rotation 18.14° → -21.01°; opacity oscillates around 0.09
7. **Lyric word** · text “LOUD” — scale 1.03 → 1.08; opacity 1 → 0
8. **Burst particle** ×6 · circle — opacity 0 → 1
9. **Spectrum ring** · group — rotation 552° → 576°
10. **3D speaker** · scene3d — camera azimuth 11.54° → 15.82°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.52 → 0.12
12. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
13. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.26
14. **Frame bracket bottom left** · path — scale 0.99 → 0.95; opacity 0.31 → 0.19
15. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.43 → 0.48
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Bar counter** · counter — draw progress 0.5 → 0.57
19. **Timecode readout** · counter — draw progress 0.44 → 0.5
20. **Progress rail** · line — draw progress 0.33 → 0.38
21. **Music** — EDM drop, drop section at 120 bpm, beats 15–16 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:24–00:25 · scene 3 “Drop” (local 8–9 s) · 128 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 960 px → -340 px
2. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
3. **Equaliser band** ×32 · rect — y 858 px → 694 px; height 142 px → 306 px
4. **Scan line** · rect — y 120 px → 260 px
5. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 904 px
6. **Lyric word** · text “DROP” — scale 1.6 → 1.03; opacity 0 → 1
7. **Edge ruler bottom** · path — x 0 px → -37.55 px
8. **Edge ruler top** · path — x -40 px → -2.45 px
9. **Light beam** ×8 · rect — rotation 25.24° → -11.55°; opacity oscillates around 0.1
10. **Lens flare** ×3 · circle — x 876 px → 847 px; y 544 px → 549 px; opacity 0.03 → 0.07
11. **Spectrum ring** · group — rotation 576° → 600°
12. **3D speaker** · scene3d — camera azimuth 15.82° → 18.7°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
13. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.19 → 0.58
14. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
15. **Frame bracket top left** · path — scale 1.04 → 0.93; opacity 0.48 → 0.12
16. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.45
17. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.26 → 0.23
18. **Bar counter** · counter — draw progress 0.57 → 0.64
19. **Timecode readout** · counter — draw progress 0.5 → 0.56
20. **Progress rail** · line — draw progress 0.38 → 0.42
21. **Music** — EDM drop, drop section at 120 bpm, beats 17–18 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:25–00:26 · scene 3 “Drop” (local 9–10 s) · 129 layers animating in 20 families

1. **Equaliser band** ×32 · rect — y 885 px → 720 px; height 115 px → 280 px
2. **Diagonal light sweep** · rect — x -340 px → -80 px
3. **Scan line** · rect — y 260 px → 400 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 902 px
5. **Light beam** ×8 · rect — rotation 20.93° → -18.24°; opacity 0.08 → 0.12
6. **Lyric word** · text “DROP” — scale 1.03 → 1.08; opacity 1 → 0
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Lens flare** ×3 · circle — x 872 px → 849 px; y 539 px → 542 px; opacity 0.03 → 0.08
9. **Spectrum ring** · group — rotation 600° → 624°
10. **3D speaker** · scene3d — camera azimuth 18.7° → 19.94°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
12. **Edge ruler top** · path — x -2.45 px → -19.78 px
13. **Flow chevron** ×3 · path — opacity 0.05 → 0.57
14. **Frame bracket top left** · path — scale 0.93 → 1.05; opacity 0.12 → 0.49
15. **Frame bracket top right** · path — scale 0.96 → 1.07; opacity 0.23 → 0.58
16. **Frame bracket bottom left** · path — scale 1.07 → 0.96; opacity 0.58 → 0.24
17. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.59
18. **Bar counter** · counter — draw progress 0.64 → 0.71
19. **Timecode readout** · counter — draw progress 0.56 → 0.63
20. **Progress rail** · line — draw progress 0.42 → 0.45
21. **Music** — EDM drop, drop section at 120 bpm, beats 19–20 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:26–00:27 · scene 3 “Drop” (local 10–11 s) · 128 layers animating in 20 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 260 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 864 px → 715 px; height 136 px → 285 px
3. **Diagonal light sweep** · rect — x -80 px → 180 px
4. **Scan line** · rect — y 400 px → 540 px
5. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 844 px
6. **Lyric word** · text “MOVE” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation -25.25° → 11.57°; opacity 0.1 → 0.12
8. **Spectrum ring** · group — rotation 624° → 648°
9. **3D speaker** · scene3d — 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
11. **Edge ruler top** · path — x -19.78 px → -37.44 px
12. **Flow chevron** ×3 · path — opacity 0.57 → 0.05
13. **Frame bracket top right** · path — scale 1.07 → 0.95; opacity 0.58 → 0.2
14. **Lens flare** ×3 · circle — x 874 px → 862 px; y 532 px → 531 px; opacity 0.04 → 0.08
15. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.46 → 0.12
16. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.11
17. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.49 → 0.42
18. **Bar counter** · counter — draw progress 0.71 → 0.79
19. **Timecode readout** · counter — draw progress 0.63 → 0.69
20. **Progress rail** · line — draw progress 0.45 → 0.47
21. **Music** — EDM drop, drop section at 120 bpm, beats 21–22 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:27–00:28 · scene 3 “Drop” (local 11–12 s) · 127 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 714 px → 907 px; height 286 px → 92.74 px
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Scan line** · rect — y 540 px → 680 px
4. **Light beam** ×8 · rect — rotation -20.95° → 18.27°; opacity oscillates around 0.13
5. **Lyric word** · text “MOVE” — scale 1.03 → 1.08; opacity 1 → 0
6. **Burst particle** ×6 · circle — opacity 0 → 1
7. **Spectrum ring** · group — rotation 648° → 672°
8. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 868 px
9. **3D speaker** · scene3d — camera azimuth 19.38° → 17.05°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.12 → 0.51
11. **Flow chevron** ×3 · path — opacity oscillates around 0.56
12. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.25 → 0.58
13. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.42 → 0.13
14. **Lens flare** ×3 · circle — x oscillates around 810 px; y 551 px → 546 px; opacity 0.06 → 0.02
15. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
16. **Edge ruler top** · path — x -37.44 px → -40 px
17. **Edge ruler bottom** · path — x -2.56 px → 0 px
18. **Bar counter** · counter — draw progress 0.79 → 0.86
19. **Timecode readout** · counter — draw progress 0.69 → 0.75
20. **Music** — EDM drop, drop section at 120 bpm, beats 23–24 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:28–00:29 · scene 3 “Drop” (local 12–13 s) · 127 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 907 px → 727 px; height 92.74 px → 273 px
3. **Diagonal light sweep** · rect — x 440 px → 700 px
4. **Scan line** · rect — y 680 px → 820 px
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 915 px
6. **Lyric word** · text “JUMP” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation 25.3° → -11.59°; opacity 0.12 → 0.09
8. **Edge ruler bottom** · path — x 0 px → -37.57 px
9. **Edge ruler top** · path — x -40 px → -2.43 px
10. **Spectrum ring** · group — rotation 672° → 696°
11. **3D speaker** · scene3d — camera azimuth 17.05° → 13.21°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
12. **Lens flare** ×2 · circle — x 862 px → 874 px; y 526 px → 518 px; opacity 0.08 → 0.04
13. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.13 → 0.55
14. **Frame bracket bottom left** · path — scale 1.07 → 0.94; opacity 0.58 → 0.18
15. **Flow chevron** ×3 · path — opacity 0.05 → 0.53
16. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.29 → 0.57
17. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.51 → 0.39
18. **Bar counter** · counter — draw progress 0.86 → 0.93
19. **Timecode readout** · counter — draw progress 0.75 → 0.81
20. **Music** — EDM drop, drop section at 120 bpm, beats 25–26 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:29–00:30 · scene 3 “Drop” (local 13–14 s) · 128 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 694 px → 891 px; height 306 px → 109 px
2. **Diagonal light sweep** · rect — x 700 px → 960 px
3. **Scan line** · rect — y 820 px → 960 px
4. **Light beam** ×8 · rect — rotation 20.99° → -18.32°; opacity 0.13 → 0.1
5. **Lens flare** ×3 · circle — x 824 px → 847 px; y 538 px → 528 px; opacity 0.02 → 0.06
6. **Lyric word** · text “JUMP” — scale 1.03 → 1.08; opacity 1 → 0
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Spectrum ring** · group — rotation 696° → 720°
9. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 868 px
10. **3D speaker** · scene3d — camera azimuth 13.21° → 8.22°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.57 px → -20.31 px
12. **Edge ruler top** · path — x -2.43 px → -19.69 px
13. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.57 → 0.14
14. **Flow chevron** ×3 · path — opacity 0.52 → 0.05
15. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.39 → 0.13
16. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.55 → 0.34
17. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.18 → 0.32
18. **Bar counter** · counter — draw progress 0.93 → 1
19. **Timecode readout** · counter — draw progress 0.81 → 0.88
20. **Music** — EDM drop, drop section at 120 bpm, beats 27–28 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:30–00:31 · scene 3 “Drop” (local 14–15 s) · 127 layers animating in 18 families

1. **Scan line** · rect — y 960 px → 20.03 px
2. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 260 px; opacity 1 → 0
3. **Equaliser band** ×32 · rect — y 694 px → 853 px; height 306 px → 147 px
4. **Diagonal light sweep** · rect — x 960 px → 1220 px
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 916 px
6. **Lyric word** · text “LOUD” — scale 1.6 → 1.03; opacity 0 → 1
7. **Lens flare** ×3 · circle — x 872 px → 902 px; y 518 px → 507 px; opacity 0.02 → 0.07
8. **Light beam** ×8 · rect — rotation -25.37° → 11.64°; opacity 0.13 → 0.1
9. **Spectrum ring** · group — rotation 720° → 744°
10. **3D speaker** · scene3d — camera azimuth 8.22° → 2.49°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -20.31 px → -2.59 px
12. **Edge ruler top** · path — x -19.69 px → -37.41 px
13. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.57
14. **Flow chevron** ×3 · path — opacity oscillates around 0.58
15. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.32 → 0.56
16. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.37
17. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.34 → 0.15
18. **Timecode readout** · counter — draw progress 0.88 → 0.94
19. **Music** — EDM drop, drop section at 120 bpm, beats 29–30 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:31–00:32 · scene 3 “Drop” (local 15–16 s) · 122 layers animating in 17 families

1. **Equaliser band** ×32 · rect — y 733 px → 950 px; height 267 px → 50.33 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Scan line** · rect — y 20.03 px → 160 px
4. **Lens flare** ×3 · circle — x 927 px → 958 px; y 497 px → 485 px; opacity 0.03 → 0.08
5. **Light beam** ×8 · rect — rotation 18.25° → -21.16°; opacity 0.1 → 0.13
6. **Lyric word** · text “LOUD” — scale 1.03 → 1.08; opacity 1 → 0
7. **Spectrum ring** · group — rotation 744° → 768°
8. **3D speaker** · scene3d — camera azimuth 2.49° → -3.48°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.56 → 0.12
10. **Frame bracket top left** · path — scale 0.94 → 1.08; opacity 0.15 → 0.59
11. **Flow chevron** ×3 · path — opacity 0.05 → 0.59
12. **Waveform dot** ×64 · circle — y 882 px → 894 px
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.57 → 0.31
14. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.37 → 0.54
15. **Edge ruler top** · path — x -37.41 px → -40 px
16. **Edge ruler bottom** · path — x -2.59 px → 0 px
17. **Timecode readout** · counter — draw progress 0.94 → 1
18. **Music** — EDM drop, drop section at 120 bpm, beats 31–32 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:32–00:33 · scene 4 “Breakdown” (local 0–1 s) · 152 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Scan line** · rect — y 160 px → 300 px
3. **Equaliser band** ×32 · rect — y 956 px → 896 px; height 44.24 px → 104 px
4. **Section name** · text “BREAKDOWN” — x 36 px → 96 px; opacity 0 → 1
5. **Lens flare** ×3 · circle — x 909 px → 937 px; y 505 px → 494 px; opacity 0.07 → 0.02
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Lyric word** · text “BREATHE” — scale 1.25 → 1.01; opacity 0 → 1
9. **3D speaker** · scene3d — camera azimuth -3.49° → -9.14°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 868 px
11. **Filter sweep arc** · path — opacity 0 → 0.29; draw progress 0 → 0.29
12. **Frame bracket top right** · path — scale 1.06 → 0.92; opacity 0.54 → 0.11
13. **Flow chevron** ×3 · path — opacity 0.6 → 0.05
14. **Light beam** ×8 · rect — rotation 10.91° → -4.98°
15. **Floating mote** ×30 · circle — y 694 px → 691 px; opacity 0.25 → 0.64
16. **Frame bracket top left** · path — scale 1.08 → 0.97; opacity 0.59 → 0.27
17. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.12 → 0.4
18. **Spectrum ring** · group — rotation 288° → 297°
19. **Frame bracket bottom right** · path — scale 0.99 → 0.94; opacity 0.31 → 0.18
20. **Bar counter** · counter — draw progress 0 → 0.17
21. **Timecode readout** · counter — draw progress 0 → 0.13
22. **Music** — EDM drop, break section at 120 bpm, beats 1–2 of the section
23. **Sound effects** — whoosh @32s

#### 00:33–00:34 · scene 4 “Breakdown” (local 1–2 s) · 151 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Scan line** · rect — y 300 px → 440 px
3. **Equaliser band** ×32 · rect — y 900 px → 947 px; height 99.59 px → 52.92 px
4. **Floating mote** ×30 · circle — y 691 px → 667 px; opacity 0.64 → 0.34
5. **Lens flare** ×3 · circle — x 962 px → 984 px; y 484 px → 474 px; opacity 0.06 → 0.02
6. **Lyric word** · text “BREATHE” — opacity 1 → 0
7. **3D speaker** · scene3d — camera azimuth -9.14° → -13.99°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 869 px
9. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
10. **Edge ruler top** · path — x -2.49 px → -19.96 px
11. **Light beam** ×8 · rect — rotation -7.81° → 9.02°; opacity 0.05 → 0.07
12. **Filter sweep arc** · path — opacity 0.29 → 0.56; draw progress 0.29 → 0.56
13. **Frame bracket bottom right** · path — scale 0.94 → 1.07; opacity 0.18 → 0.58
14. **Frame bracket top right** · path — scale 0.92 → 1.03; opacity 0.11 → 0.44
15. **Flow chevron** ×3 · path — opacity 0.05 → 0.44
16. **Spectrum ring** · group — rotation 297° → 306°
17. **Bar counter** · counter — draw progress 0.17 → 0.33
18. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.4 → 0.51
19. **Timecode readout** · counter — draw progress 0.13 → 0.25
20. **Frame bracket top left** · path — scale oscillates around 0.93; opacity 0.27 → 0.22
21. **Music** — EDM drop, break section at 120 bpm, beats 3–4 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:34–00:35 · scene 4 “Breakdown” (local 2–3 s) · 151 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Scan line** · rect — y 440 px → 580 px
3. **Equaliser band** ×32 · rect — y 903 px → 952 px; height 97.24 px → 47.82 px
4. **Floating mote** ×30 · circle — y 649 px → 578 px; opacity 0.46 → 0.57
5. **Lyric word** · text “IN” — scale 1.25 → 1.01; opacity 0 → 1
6. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 869 px
7. **3D speaker** · scene3d — camera azimuth -13.99° → -17.59°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Lens flare** ×2 · circle — x 1009 px → 1019 px; y 464 px → 457 px; opacity 0.05 → 0.01
9. **Edge ruler top** · path — x -19.96 px → -37.48 px
10. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
11. **Light beam** ×8 · rect — rotation -10.84° → 4.95°; opacity 0.05 → 0.07
12. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.51 → 0.12
13. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
14. **Frame bracket top left** · path — scale 0.96 → 1.07; opacity 0.22 → 0.58
15. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.25
16. **Filter sweep arc** · path — opacity 0.56 → 0.75; draw progress 0.56 → 0.75
17. **Spectrum ring** · group — rotation 306° → 315°
18. **Bar counter** · counter — draw progress 0.33 → 0.5
19. **Timecode readout** · counter — draw progress 0.25 → 0.38
20. **Frame bracket top right** · path — scale oscillates around 1.08; opacity 0.44 → 0.47
21. **Music** — EDM drop, break section at 120 bpm, beats 5–6 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:35–00:36 · scene 4 “Breakdown” (local 3–4 s) · 154 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 2260 px → 960 px
2. **Scan line** · rect — y 580 px → 720 px
3. **Floating mote** ×30 · circle — y 578 px → 441 px; opacity 0.57 → 0.5
4. **Equaliser band** ×32 · rect — y 952 px → 901 px; height 47.82 px → 98.79 px
5. **Lyric word** · text “IN” — opacity 1 → 0
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 869 px
7. **3D speaker** · scene3d — camera azimuth -17.59° → -19.6°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Light beam** ×8 · rect — rotation -8.97° → 7.81°
9. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
10. **Frame bracket top left** · path — scale 1.07 → 0.95; opacity 0.58 → 0.21
11. **Frame bracket top right** · path — scale 1.04 → 0.93; opacity 0.47 → 0.12
12. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.12 → 0.46
13. **Spectrum ring** · group — rotation 315° → 324°
14. **Filter sweep arc** · path — opacity 0.75 → 0.88; draw progress 0.75 → 0.88
15. **Lens flare** ×3 · circle — x 994 px → 992 px; y 467 px → 463 px; opacity 0.02 → 0.06
16. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.1
17. **Bar counter** · counter — draw progress 0.5 → 0.67
18. **Timecode readout** · counter — draw progress 0.38 → 0.5
19. **Edge ruler bottom** · path — x -2.52 px → 0 px
20. **Edge ruler top** · path — x -37.48 px → -40 px
21. **Progress rail** · line — draw progress 0.53 → 0.56
22. **Music** — EDM drop, break section at 120 bpm, beats 7–8 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:36–00:37 · scene 4 “Breakdown” (local 4–5 s) · 154 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 960 px → -340 px
2. **Scan line** · rect — y 720 px → 860 px
3. **Floating mote** ×30 · circle — y 441 px → 303 px; opacity 0.5 → 0.53
4. **Equaliser band** ×32 · rect — y 896 px → 956 px; height 104 px → 43.84 px
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Lyric word** · text “BREATHE” — scale 1.25 → 1.01; opacity 0 → 1
8. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 869 px
9. **3D speaker** · scene3d — 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Light beam** ×8 · rect — rotation 10.81° → -4.95°
11. **Flow chevron** ×3 · path — opacity oscillates around 0.56
12. **Lens flare** ×3 · circle — x 1017 px → 1003 px; opacity 0.02 → 0.07
13. **Frame bracket top right** · path — scale 0.93 → 1.05; opacity 0.12 → 0.5
14. **Frame bracket bottom right** · path — scale 0.97 → 1.07; opacity 0.24 → 0.58
15. **Spectrum ring** · group — rotation 324° → 333°
16. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity oscillates around 0.6
17. **Bar counter** · counter — draw progress 0.67 → 0.83
18. **Filter sweep arc** · path — opacity 0.88 → 0.95; draw progress 0.88 → 0.95
19. **Timecode readout** · counter — draw progress 0.5 → 0.63
20. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.21 → 0.28
21. **Progress rail** · line — draw progress 0.56 → 0.6
22. **Music** — EDM drop, break section at 120 bpm, beats 9–10 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:37–00:38 · scene 4 “Breakdown” (local 5–6 s) · 152 layers animating in 20 families

1. **Diagonal light sweep** · rect — x -340 px → -79.94 px
2. **Scan line** · rect — y 860 px → 1000 px
3. **Equaliser band** ×32 · rect — y 896 px → 953 px; height 104 px → 46.86 px
4. **Floating mote** ×30 · circle — y 303 px → 232 px; opacity oscillates around 0.65
5. **Lyric word** · text “BREATHE” — opacity 1 → 0
6. **Lens flare** ×3 · circle — x 953 px → 929 px; y 472 px → 475 px; opacity 0.08 → 0.03
7. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 891 px
8. **3D speaker** · scene3d — camera azimuth -19.88° → -18.37°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Light beam** ×8 · rect — rotation 8.97° → -7.83°; opacity 0.07 → 0.05
10. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
11. **Edge ruler top** · path — x -2.47 px → -19.87 px
12. **Frame bracket bottom right** · path — scale 1.07 → 0.95; opacity 0.58 → 0.19
13. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
14. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.45 → 0.12
15. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.28 → 0.57
16. **Spectrum ring** · group — rotation 333° → 342°
17. **Bar counter** · counter — draw progress 0.83 → 1
18. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.5 → 0.4
19. **Timecode readout** · counter — draw progress 0.63 → 0.75
20. **Filter sweep arc** · path — opacity 0.95 → 0.99; draw progress 0.95 → 0.99
21. **Music** — EDM drop, break section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:38–00:39 · scene 4 “Breakdown” (local 6–7 s) · 149 layers animating in 18 families

1. **Scan line** · rect — y 1000 px → 60.05 px
2. **Diagonal light sweep** · rect — x -79.94 px → 180 px
3. **Equaliser band** ×32 · rect — y 896 px → 956 px; height 104 px → 44.33 px
4. **Lens flare** ×3 · circle — x 954 px → 924 px; y 465 px → 472 px; opacity 0.07 → 0.03
5. **Lyric word** · text “OUT” — scale 1.25 → 1.01; opacity 0 → 1
6. **Floating mote** ×30 · circle — y 439 px → 416 px; opacity 0.31 → 0.64
7. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 891 px
8. **3D speaker** · scene3d — camera azimuth -18.37° → -15.23°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
10. **Edge ruler top** · path — x -19.87 px → -37.46 px
11. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.57 → 0.15
12. **Light beam** ×8 · rect — rotation -10.84° → 4.97°; opacity 0.07 → 0.05
13. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.12 → 0.53
14. **Flow chevron** ×3 · path — opacity oscillates around 0.57
15. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.4 → 0.13
16. **Spectrum ring** · group — rotation 342° → 351°
17. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.19 → 0.31
18. **Timecode readout** · counter — draw progress 0.75 → 0.88
19. **Music** — EDM drop, break section at 120 bpm, beats 13–14 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:39–00:40 · scene 4 “Breakdown” (local 7–8 s) · 149 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Equaliser band** ×32 · rect — y 900 px → 970 px; height 100 px → 29.67 px
3. **Scan line** · rect — y 60.05 px → 200 px
4. **Lens flare** ×3 · circle — x 949 px → 917 px; y 462 px → 471 px; opacity 0.06 → 0.02
5. **Lyric word** · text “OUT” — opacity 1 → 0
6. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 891 px
7. **3D speaker** · scene3d — camera azimuth -15.23° → -10.74°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
8. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.56
9. **Light beam** ×8 · rect — rotation 7.82° → -9.07°
10. **Flow chevron** ×3 · path — opacity 0.05 → 0.54
11. **Floating mote** ×30 · circle — y 416 px → 413 px; opacity 0.64 → 0.3
12. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.31 → 0.57
13. **Spectrum ring** · group — rotation 351° → 360°
14. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.15 → 0.36
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.53 → 0.38
16. **Timecode readout** · counter — draw progress 0.88 → 1
17. **Edge ruler top** · path — x -37.46 px → -40 px
18. **Edge ruler bottom** · path — x -2.54 px → 0 px
19. **Music** — EDM drop, break section at 120 bpm, beats 15–16 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:40–00:41 · scene 5 “Build again” (local 0–1 s) · 152 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Scan line** · rect — y 200 px → 340 px
3. **Equaliser band** ×32 · rect — y 963 px → 897 px; height 36.62 px → 103 px
4. **Section name** · text “BUILD AGAIN” — x 36 px → 96 px; opacity 0 → 1
5. **Lens flare** ×2 · circle — x 867 px → 839 px; y 491 px → 501 px; opacity 0.04 → 0.08
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Lyric word** · text “ONE” — scale 1.25 → 1.01; opacity 0 → 1
9. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 865 px
10. **3D speaker** · scene3d — camera azimuth -10.73° → -5.26°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.57 → 0.14
12. **Light beam** ×8 · rect — rotation 10.91° → -4.97°; opacity oscillates around 0.07
13. **Floating mote** ×30 · circle — y 822 px → 818 px; opacity 0.25 → 0.65
14. **Flow chevron** ×3 · path — opacity 0.54 → 0.05
15. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.33
16. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.38 → 0.14
17. **Spectrum ring** · group — rotation 360° → 369°
18. **Riser meter** · rect — width 4 px → 11.98 px
19. **Bar counter** · counter — draw progress 0 → 0.25
20. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.36 → 0.54
21. **Timecode readout** · counter — draw progress 0 → 0.17
22. **Music** — EDM drop, build section at 120 bpm, beats 1–2 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:41–00:42 · scene 5 “Build again” (local 1–2 s) · 154 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Scan line** · rect — y 340 px → 480 px
3. **Equaliser band** ×32 · rect — y 941 px → 872 px; height 59.16 px → 128 px
4. **Riser meter** · rect — width 11.98 px → 67.85 px
5. **Floating mote** ×30 · circle — y 666 px → 619 px; opacity 0.34 → 0.64
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 854 px
7. **Snare roll dot** · circle — scale 0.8 → 1; opacity 0 → 1
8. **Lens flare** ×3 · circle — x 889 px → 869 px; y 481 px → 493 px; opacity 0.01 → 0.06
9. **Lyric word** · text “ONE” — opacity 1 → 0
10. **3D speaker** · scene3d — camera azimuth -5.26° → 0.67°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Light beam** ×8 · rect — rotation -7.81° → 9.01°; opacity 0.08 → 0.11
12. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
13. **Edge ruler top** · path — x -2.49 px → -19.96 px
14. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
15. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.54 → 0.13
16. **Flow chevron** ×3 · path — opacity oscillates around 0.57
17. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.39
18. **Spectrum ring** · group — rotation 369° → 378°
19. **Bar counter** · counter — draw progress 0.25 → 0.5
20. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.33 → 0.18
21. **Timecode readout** · counter — draw progress 0.17 → 0.33
22. **Music** — EDM drop, build section at 120 bpm, beats 3–4 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:42–00:43 · scene 5 “Build again” (local 2–3 s) · 155 layers animating in 22 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Equaliser band** ×32 · rect — y 934 px → 857 px; height 65.97 px → 143 px
3. **Riser meter** · rect — width 67.85 px → 220 px
4. **Scan line** · rect — y 480 px → 620 px
5. **Floating mote** ×30 · circle — y 619 px → 493 px; opacity 0.64 → 0.31
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 861 px
7. **Lyric word** · text “MORE” — scale 1.25 → 1.01; opacity 0 → 1
8. **Snare roll dot** ×2 (1 moving) · circle — scale 0.8 → 1; opacity 0 → 1
9. **3D speaker** · scene3d — camera azimuth 0.67° → 6.55°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Lens flare** ×3 · circle — x 819 px → 810 px; y 513 px → 525 px; opacity 0.08 → 0.04
11. **Edge ruler top** · path — x -19.96 px → -37.48 px
12. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
13. **Light beam** ×8 · rect — rotation -10.82° → 4.95°; opacity 0.08 → 0.11
14. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.18 → 0.58
15. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
16. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.13 → 0.43
17. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.56 → 0.3
18. **Spectrum ring** · group — rotation 378° → 387°
19. **Bar counter** · counter — draw progress 0.5 → 0.75
20. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.39 → 0.51
21. **Timecode readout** · counter — draw progress 0.33 → 0.5
22. **Progress rail** · line — draw progress 0.64 → 0.67
23. **Music** — EDM drop, build section at 120 bpm, beats 5–6 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:43–00:44 · scene 5 “Build again” (local 3–4 s) · 156 layers animating in 22 families

1. **Riser meter** · rect — width 220 px → 515 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Equaliser band** ×32 · rect — y 935 px → 831 px; height 64.51 px → 169 px
4. **Scan line** · rect — y 620 px → 760 px
5. **Floating mote** ×30 · circle — y 493 px → 367 px; opacity 0.31 → 0.65
6. **Snare roll dot** ×4 (2 moving) · circle — scale 0.8 → 1; opacity 0 → 1
7. **Lyric word** · text “MORE” — opacity 1 → 0
8. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 868 px
9. **3D speaker** · scene3d — camera azimuth 6.55° → 11.84°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Light beam** ×8 · rect — rotation -8.96° → 7.82°
11. **Lens flare** ×3 · circle — x 835 px → 839 px; y 515 px → 526 px; opacity 0.08 → 0.03
12. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.51 → 0.12
13. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
14. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.26
15. **Spectrum ring** · group — rotation 387° → 396°
16. **Bar counter** · counter — draw progress 0.75 → 1
17. **Timecode readout** · counter — draw progress 0.5 → 0.67
18. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.3 → 0.19
19. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.43 → 0.48
20. **Edge ruler bottom** · path — x -2.52 px → 0 px
21. **Edge ruler top** · path — x -37.48 px → -40 px
22. **Progress rail** · line — draw progress 0.67 → 0.71
23. **Music** — EDM drop, build section at 120 bpm, beats 7–8 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:44–00:45 · scene 5 “Build again” (local 4–5 s) · 155 layers animating in 20 families

1. **Riser meter** · rect — width 515 px → 1002 px
2. **Diagonal light sweep** · rect — x 1480 px → 1740 px
3. **Equaliser band** ×32 · rect — y 941 px → 835 px; height 58.95 px → 165 px
4. **Scan line** · rect — y 760 px → 900 px
5. **Floating mote** ×30 · circle — y 367 px → 321 px; opacity 0.65 → 0.3
6. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 854 px
7. **Edge ruler bottom** · path — x 0 px → -37.53 px
8. **Edge ruler top** · path — x -40 px → -2.47 px
9. **Lyric word** · text “TIME” — scale 1.25 → 1.01; opacity 0 → 1
10. **Snare roll dot** ×7 (3 moving) · circle — scale 0.8 → 1; opacity 0 → 1
11. **Lens flare** ×3 · circle — x 864 px → 880 px; y 516 px → 524 px; opacity 0.07 → 0.03
12. **3D speaker** · scene3d — camera azimuth 11.84° → 16.07°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
13. **Light beam** ×8 · rect — rotation 10.83° → -4.97°
14. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.19 → 0.59
15. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.48 → 0.11
16. **Flow chevron** ×3 · path — opacity oscillates around 0.53
17. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.46
18. **Spectrum ring** · group — rotation 396° → 405°
19. **Timecode readout** · counter — draw progress 0.67 → 0.83
20. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.26 → 0.23
21. **Music** — EDM drop, build section at 120 bpm, beats 9–10 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:45–00:46 · scene 5 “Build again” (local 5–6 s) · 161 layers animating in 20 families

1. **Riser meter** · rect — width 1002 px → 1727 px
2. **Equaliser band** ×32 · rect — y 802 px → 940 px; height 198 px → 59.89 px
3. **Diagonal light sweep** · rect — x 1740 px → 2000 px
4. **Scan line** · rect — y 900 px → 1040 px
5. **Snare roll dot** ×16 (9 moving) · circle — scale 0.8 → 1; opacity 0 → 1
6. **Lens flare** ×3 · circle — x 830 px → 855 px; y 544 px → 550 px; opacity 0.03 → 0.07
7. **Lyric word** · text “TIME” — opacity 1 → 0
8. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 893 px
9. **3D speaker** · scene3d — camera azimuth 16.07° → 18.87°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Light beam** ×8 · rect — rotation 9° → -7.87°; opacity 0.1 → 0.07
11. **Edge ruler bottom** · path — x -37.53 px → -20.04 px
12. **Edge ruler top** · path — x -2.47 px → -19.96 px
13. **Floating mote** ×30 · circle — y 321 px → 314 px; opacity 0.3 → 0.65
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.59
15. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.11 → 0.5
16. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.23 → 0.6
17. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.59 → 0.22
18. **Spectrum ring** · group — rotation 405° → 414°
19. **Timecode readout** · counter — draw progress 0.83 → 1
20. **Frame bracket bottom right** · path — scale oscillates around 1.07; opacity oscillates around 0.58
21. **Music** — EDM drop, build section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — drumFill @45.4s

#### 00:46–00:47 · scene 6 “Final drop” (local 0–1 s) · 130 layers animating in 22 families

1. **Scan line** · rect — y 1040 px → 99.99 px
2. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
3. **Equaliser band** ×32 · rect — y 904 px → 694 px; height 96.21 px → 306 px
4. **Diagonal light sweep** · rect — x 2000 px → 2260 px
5. **Section name** · text “FINAL DROP” — x 36 px → 96 px; opacity 0 → 1
6. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 912 px
7. **Lyric word** · text “PULSE” — scale 1.6 → 1.03; opacity 0 → 1
8. **Light beam** ×8 · rect — rotation 25.46° → -11.63°; opacity oscillates around 0.1
9. **Edge ruler bottom** · path — x 0 px → -37.51 px
10. **Edge ruler top** · path — x -40 px → -2.49 px
11. **Lens flare** ×3 · circle — x 880 px → 911 px; y 540 px → 542 px; opacity 0.04 → 0.08
12. **dropFlash** · rect — opacity 0.8 → 0
13. **Spectrum ring** · group — rotation 1104° → 1128°
14. **3D speaker** · scene3d — camera azimuth 18.87° → 19.97°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
15. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.6 → 0.19
16. **Camera rig** · group — x 13.86 px → 0 px; scale 1.08 → 1
17. **Flow chevron** ×3 · path — opacity 0.59 → 0.05
18. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.46 → 0.11
19. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.51 → 0.41
20. **Bar counter** · counter — draw progress 0 → 0.08
21. **Timecode readout** · counter — draw progress 0 → 0.07
22. **Frame bracket bottom left** · path — scale oscillates around 0.93; opacity 0.22 → 0.25
23. **Music** — EDM drop, drop section at 120 bpm, beats 1–2 of the section
24. **Sound effects** — explosion @46s

#### 00:47–00:48 · scene 6 “Final drop” (local 1–2 s) · 128 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 2260 px → -157 px
2. **Equaliser band** ×32 · rect — y 879 px → 736 px; height 121 px → 264 px
3. **Scan line** · rect — y 99.99 px → 240 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 844 px
5. **Light beam** ×8 · rect — rotation -18.25° → 21.11°; opacity 0.09 → 0.13
6. **Lens flare** ×3 · circle — x 936 px → 967 px; y 532 px → 531 px; opacity 0.04 → 0.08
7. **Lyric word** · text “PULSE” — scale 1.03 → 1.08; opacity 1 → 0
8. **Burst particle** ×6 · circle — opacity 0 → 1
9. **Spectrum ring** · group — rotation 1128° → 1152°
10. **3D speaker** · scene3d — camera azimuth 19.97° → 19.29°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
12. **Edge ruler top** · path — x -2.49 px → -19.96 px
13. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.11 → 0.52
14. **Flow chevron** ×3 · path — opacity oscillates around 0.59
15. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.25 → 0.59
16. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.41 → 0.12
17. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.19 → 0.3
18. **Bar counter** · counter — draw progress 0.08 → 0.17
19. **Timecode readout** · counter — draw progress 0.07 → 0.14
20. **Music** — EDM drop, drop section at 120 bpm, beats 3–4 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:48–00:49 · scene 6 “Final drop” (local 2–3 s) · 128 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 680 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 717 px → 900 px; height 283 px → 99.81 px
3. **Diagonal light sweep** · rect — x -157 px → -340 px
4. **Scan line** · rect — y 240 px → 380 px
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 853 px
6. **Lyric word** · text “PULSE” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation -25.35° → 11.6°; opacity 0.09 → 0.13
8. **Lens flare** ×3 · circle — x 942 px → 969 px; y 541 px → 536 px; opacity 0.08 → 0.05
9. **Spectrum ring** · group — rotation 1152° → 1176°
10. **3D speaker** · scene3d — camera azimuth 19.29° → 16.89°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler top** · path — x -19.96 px → -37.48 px
12. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
13. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.12 → 0.55
14. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.59 → 0.17
15. **Flow chevron** ×3 · path — opacity 0.58 → 0.05
16. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.3 → 0.57
17. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.52 → 0.39
18. **Bar counter** · counter — draw progress 0.17 → 0.25
19. **Timecode readout** · counter — draw progress 0.14 → 0.21
20. **Music** — EDM drop, drop section at 120 bpm, beats 5–6 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:49–00:50 · scene 6 “Final drop” (local 3–4 s) · 129 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 857 px → 694 px; height 143 px → 306 px
2. **Diagonal light sweep** · rect — x -340 px → -80 px
3. **Scan line** · rect — y 380 px → 520 px
4. **Light beam** ×8 · rect — rotation -20.97° → 18.27°; opacity oscillates around 0.13
5. **Lyric word** · text “PULSE” — scale 1.03 → 1.08; opacity 1 → 0
6. **Waveform dot** ×64 · circle — y oscillates around 896 px
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Lens flare** ×3 · circle — x 994 px → 1013 px; y 526 px → 518 px; opacity 0.08 → 0.04
9. **Spectrum ring** · group — rotation 1176° → 1200°
10. **3D speaker** · scene3d — camera azimuth 16.89° → 12.98°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.57 → 0.15
12. **Flow chevron** ×3 · path — opacity 0.54 → 0.05
13. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
14. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.55 → 0.34
15. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.17 → 0.33
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Bar counter** · counter — draw progress 0.25 → 0.33
19. **Timecode readout** · counter — draw progress 0.21 → 0.29
20. **Music** — EDM drop, drop section at 120 bpm, beats 7–8 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:50–00:51 · scene 6 “Final drop” (local 4–5 s) · 129 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 694 px → 850 px; height 306 px → 150 px
3. **Diagonal light sweep** · rect — x -80 px → 180 px
4. **Scan line** · rect — y 520 px → 660 px
5. **Lyric word** · text “ALL” — scale 1.6 → 1.03; opacity 0 → 1
6. **Edge ruler bottom** · path — x 0 px → -37.53 px
7. **Edge ruler top** · path — x -40 px → -2.47 px
8. **Light beam** ×8 · rect — rotation 25.28° → -11.56°; opacity oscillates around 0.13
9. **Waveform dot** ×64 · circle — y oscillates around 863 px
10. **Spectrum ring** · group — rotation 1200° → 1224°
11. **3D speaker** · scene3d — camera azimuth 12.98° → 7.92°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
12. **Lens flare** ×3 · circle — x 963 px → 970 px; y 538 px → 528 px; opacity 0.02 → 0.06
13. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.51
15. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.15 → 0.38
16. **Frame bracket bottom left** · path — scale 0.99 → 1.06; opacity 0.33 → 0.55
17. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.34 → 0.17
18. **Bar counter** · counter — draw progress 0.33 → 0.42
19. **Timecode readout** · counter — draw progress 0.29 → 0.36
20. **Music** — EDM drop, drop section at 120 bpm, beats 9–10 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:51–00:52 · scene 6 “Final drop” (local 5–6 s) · 129 layers animating in 20 families

1. **Equaliser band** ×32 · rect — y 694 px → 862 px; height 306 px → 138 px
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Scan line** · rect — y 660 px → 800 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 918 px
5. **Light beam** ×8 · rect — rotation 20.94° → -18.24°; opacity 0.13 → 0.1
6. **Lyric word** · text “ALL” — scale 1.03 → 1.08; opacity 1 → 0
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Spectrum ring** · group — rotation 1224° → 1248°
9. **3D speaker** · scene3d — camera azimuth 7.92° → 2.15°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Lens flare** ×3 · circle — x 995 px → 989 px; y 518 px → 506 px; opacity 0.03 → 0.07
11. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
12. **Edge ruler top** · path — x -2.47 px → -19.87 px
13. **Frame bracket bottom left** · path — scale 1.06 → 0.93; opacity 0.55 → 0.14
14. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.17 → 0.58
15. **Flow chevron** ×3 · path — opacity 0.52 → 0.05
16. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.31
17. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.38 → 0.52
18. **Bar counter** · counter — draw progress 0.42 → 0.5
19. **Timecode readout** · counter — draw progress 0.36 → 0.43
20. **Progress rail** · line — draw progress 0.76 → 0.79
21. **Music** — EDM drop, drop section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:52–00:53 · scene 6 “Final drop” (local 6–7 s) · 129 layers animating in 20 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 260 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 727 px → 904 px; height 273 px → 95.8 px
3. **Diagonal light sweep** · rect — x 440 px → 700 px
4. **Scan line** · rect — y 800 px → 940 px
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 919 px
6. **Lyric word** · text “NIGHT” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation -25.24° → 11.55°; opacity 0.13 → 0.1
8. **Lens flare** ×3 · circle — x 1014 px → 997 px; y 496 px → 484 px; opacity 0.03 → 0.08
9. **Spectrum ring** · group — rotation 1248° → 1272°
10. **3D speaker** · scene3d — camera azimuth 2.15° → -3.81°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
12. **Edge ruler top** · path — x -19.87 px → -37.46 px
13. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.52 → 0.12
14. **Flow chevron** ×3 · path — opacity oscillates around 0.56
15. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.58 → 0.27
16. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.14 → 0.4
17. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.31 → 0.19
18. **Bar counter** · counter — draw progress 0.5 → 0.58
19. **Timecode readout** · counter — draw progress 0.43 → 0.5
20. **Progress rail** · line — draw progress 0.79 → 0.83
21. **Music** — EDM drop, drop section at 120 bpm, beats 13–14 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:53–00:54 · scene 6 “Final drop” (local 7–8 s) · 129 layers animating in 20 families

1. **Scan line** · rect — y 940 px → 464 px
2. **Equaliser band** ×32 · rect — y 904 px → 729 px; height 95.8 px → 271 px
3. **Diagonal light sweep** · rect — x 700 px → 960 px
4. **Light beam** ×8 · rect — rotation -20.92° → 18.24°; opacity oscillates around 0.08
5. **Lens flare** ×3 · circle — x 947 px → 920 px; y 504 px → 493 px; opacity 0.06 → 0.02
6. **Lyric word** · text “NIGHT” — scale 1.03 → 1.08; opacity 1 → 0
7. **Burst particle** ×6 · circle — opacity 0 → 1
8. **Spectrum ring** · group — rotation 1272° → 1296°
9. **3D speaker** · scene3d — camera azimuth -3.81° → -9.42°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
10. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 868 px
11. **Frame bracket bottom right** · path — scale 0.95 → 1.07; opacity 0.19 → 0.58
12. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
13. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.44
14. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.4 → 0.5
15. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.27 → 0.22
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Bar counter** · counter — draw progress 0.58 → 0.67
19. **Timecode readout** · counter — draw progress 0.5 → 0.57
20. **Progress rail** · line — draw progress 0.83 → 0.87
21. **Music** — EDM drop, drop section at 120 bpm, beats 15–16 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:54–00:55 · scene 6 “Final drop” (local 8–9 s) · 128 layers animating in 20 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 720 px → 890 px; height 280 px → 110 px
3. **Scan line** · rect — y 464 px → 140 px
4. **Diagonal light sweep** · rect — x 960 px → 1220 px
5. **Lyric word** · text “LONG” — scale 1.6 → 1.03; opacity 0 → 1
6. **Lens flare** ×3 · circle — x 945 px → 914 px; y 483 px → 474 px; opacity 0.06 → 0.02
7. **Edge ruler bottom** · path — x 0 px → -37.55 px
8. **Edge ruler top** · path — x -40 px → -2.45 px
9. **Light beam** ×8 · rect — rotation 25.24° → -11.55°; opacity oscillates around 0.1
10. **Spectrum ring** · group — rotation 1296° → 1320°
11. **3D speaker** · scene3d — camera azimuth -9.42° → -14.2°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
12. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 868 px
13. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
14. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.5 → 0.12
15. **Frame bracket top left** · path — scale 0.96 → 1.07; opacity 0.22 → 0.58
16. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.24
17. **Bar counter** · counter — draw progress 0.67 → 0.75
18. **Timecode readout** · counter — draw progress 0.57 → 0.64
19. **Frame bracket top right** · path — scale oscillates around 1.08; opacity 0.44 → 0.47
20. **Progress rail** · line — draw progress 0.87 → 0.9
21. **Music** — EDM drop, drop section at 120 bpm, beats 17–18 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:55–00:56 · scene 6 “Final drop” (local 9–10 s) · 127 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 890 px → 721 px; height 110 px → 279 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Scan line** · rect — y 140 px → 280 px
4. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 918 px
5. **Light beam** ×8 · rect — rotation -18.16° → 21.03°; opacity 0.08 → 0.12
6. **Lens flare** ×2 · circle — x 889 px → 858 px; y 484 px → 477 px; opacity 0.01 → 0.05
7. **Lyric word** · text “LONG” — scale 1.03 → 1.08; opacity 1 → 0
8. **Burst particle** ×6 · circle — opacity 0 → 1
9. **Spectrum ring** · group — rotation 1320° → 1344°
10. **3D speaker** · scene3d — camera azimuth -14.2° → -17.71°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
12. **Edge ruler top** · path — x -2.45 px → -19.78 px
13. **Frame bracket top left** · path — scale 1.07 → 0.95; opacity 0.58 → 0.2
14. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.47 → 0.12
15. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.12 → 0.47
16. **Flow chevron** ×3 · path — opacity 0.05 → 0.43
17. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.11
18. **Bar counter** · counter — draw progress 0.75 → 0.83
19. **Timecode readout** · counter — draw progress 0.64 → 0.71
20. **Music** — EDM drop, drop section at 120 bpm, beats 19–20 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:56–00:57 · scene 6 “Final drop” (local 10–11 s) · 127 layers animating in 19 families

1. **Burst particle** ×6 · circle — x 960 px → 1618 px; y 470 px → 260 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 735 px → 889 px; height 265 px → 111 px
3. **Diagonal light sweep** · rect — x 1480 px → 1740 px
4. **Scan line** · rect — y 280 px → 420 px
5. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 917 px
6. **Lyric word** · text “PULSE” — scale 1.6 → 1.03; opacity 0 → 1
7. **Light beam** ×8 · rect — rotation -25.28° → 11.57°; opacity 0.09 → 0.12
8. **Lens flare** ×3 · circle — x 883 px → 857 px; y 467 px → 463 px; opacity 0.02 → 0.06
9. **Spectrum ring** · group — rotation 1344° → 1368°
10. **3D speaker** · scene3d — camera azimuth -17.71° → -19.65°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
12. **Edge ruler top** · path — x -19.78 px → -37.44 px
13. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.12 → 0.51
14. **Flow chevron** ×3 · path — opacity 0.05 → 0.56
15. **Frame bracket bottom right** · path — scale 0.97 → 1.08; opacity 0.24 → 0.59
16. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
17. **Bar counter** · counter — draw progress 0.83 → 0.92
18. **Timecode readout** · counter — draw progress 0.71 → 0.79
19. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity 0.47 → 0.45
20. **Music** — EDM drop, drop section at 120 bpm, beats 21–22 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:57–00:58 · scene 6 “Final drop” (local 11–12 s) · 127 layers animating in 19 families

1. **Equaliser band** ×32 · rect — y 851 px → 694 px; height 149 px → 306 px
2. **Diagonal light sweep** · rect — x 1740 px → 2000 px
3. **Scan line** · rect — y 420 px → 560 px
4. **Light beam** ×8 · rect — rotation -21° → 18.31°; opacity oscillates around 0.13
5. **Lyric word** · text “PULSE” — scale 1.03 → 1.08; opacity 1 → 0
6. **Burst particle** ×6 · circle — opacity 0 → 1
7. **Spectrum ring** · group — rotation 1368° → 1392°
8. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 869 px
9. **Lens flare** ×3 · circle — x 882 px → 865 px; opacity 0.02 → 0.07
10. **3D speaker** · scene3d — 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
11. **Frame bracket bottom right** · path — scale 1.08 → 0.94; opacity 0.59 → 0.18
12. **Flow chevron** ×3 · path — opacity 0.56 → 0.05
13. **Frame bracket bottom left** · path — scale 1.03 → 0.92; opacity 0.45 → 0.11
14. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.29 → 0.58
15. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.51 → 0.4
16. **Edge ruler top** · path — x -37.44 px → -40 px
17. **Edge ruler bottom** · path — x -2.56 px → 0 px
18. **Bar counter** · counter — draw progress 0.92 → 1
19. **Timecode readout** · counter — draw progress 0.79 → 0.86
20. **Music** — EDM drop, drop section at 120 bpm, beats 23–24 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:58–00:59 · scene 6 “Final drop” (local 12–13 s) · 127 layers animating in 18 families

1. **Burst particle** ×6 · circle — x 960 px → 1719 px; opacity 1 → 0
2. **Equaliser band** ×32 · rect — y 907 px → 748 px; height 92.58 px → 252 px
3. **Diagonal light sweep** · rect — x 2000 px → 2260 px
4. **Scan line** · rect — y 560 px → 700 px
5. **Lyric word** · text “PULSE” — scale 1.6 → 1.03; opacity 0 → 1
6. **Edge ruler bottom** · path — x 0 px → -37.57 px
7. **Edge ruler top** · path — x -40 px → -2.43 px
8. **Light beam** ×8 · rect — rotation 25.36° → -11.62°
9. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 868 px
10. **Spectrum ring** · group — rotation 1392° → 1416°
11. **3D speaker** · scene3d — camera azimuth -19.83° → -18.24°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
12. **Frame bracket top left** · path — scale 1.07 → 0.93; opacity 0.58 → 0.14
13. **Frame bracket bottom left** · path — scale 0.92 → 1.06; opacity 0.11 → 0.53
14. **Flow chevron** ×3 · path — opacity oscillates around 0.59
15. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.4 → 0.13
16. **Lens flare** ×3 · circle — x 815 px → 810 px; y 472 px → 476 px; opacity 0.07 → 0.03
17. **Frame bracket bottom right** · path — scale 0.94 → 0.99; opacity 0.18 → 0.31
18. **Timecode readout** · counter — draw progress 0.86 → 0.93
19. **Music** — EDM drop, drop section at 120 bpm, beats 25–26 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:59–01:00 · scene 6 “Final drop” (local 13–14 s) · 121 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 2260 px → -582 px
2. **Equaliser band** ×32 · rect — y 694 px → 930 px; height 306 px → 69.84 px
3. **Scan line** · rect — y 700 px → 840 px
4. **Light beam** ×8 · rect — rotation 21.07° → -18.36°; opacity 0.13 → 0.1
5. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 899 px
6. **Lyric word** · text “PULSE” — scale 1.03 → 1.08; opacity 1 → 0
7. **Spectrum ring** · group — rotation 1416° → 1440°
8. **3D speaker** · scene3d — camera azimuth -18.24° → -15.02°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.57
10. **Edge ruler bottom** · path — x -37.57 px → -20.22 px
11. **Edge ruler top** · path — x -2.43 px → -19.78 px
12. **Flow chevron** ×3 · path — opacity 0.58 → 0.05
13. **Lens flare** ×3 · circle — x 835 px → 843 px; y 466 px → 472 px; opacity 0.07 → 0.02
14. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.31 → 0.57
15. **Frame bracket top left** · path — scale 0.93 → 1; opacity 0.14 → 0.36
16. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.53 → 0.37
17. **Timecode readout** · counter — draw progress 0.93 → 1
18. **Music** — EDM drop, drop section at 120 bpm, beats 27–28 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 01:00–01:01 · scene 7 “Outro” (local 0–1 s) · 154 layers animating in 23 families

1. **Diagonal light sweep** · rect — x -600 px → -340 px
2. **end tag glow** · group — y -60 px → -182 px; opacity 0 → 0.98
3. **Scan line** · rect — y 840 px → 980 px
4. **Equaliser band** ×32 · rect — y 951 px → 903 px; height 48.92 px → 97.24 px
5. **Section name** · text “OUTRO” — x 36 px → 96 px; opacity 0 → 1
6. **end brand glow** · group — scale 2.4 → 1; opacity 0 → 1
7. **Edge ruler bottom** · path — x 0 px → -37.51 px
8. **Edge ruler top** · path — x -40 px → -2.49 px
9. **end brand t** · text “PULSE” — opacity 0 → 1
10. **end tag t** · text “Feel every beat.” — opacity 0 → 1
11. **Lens flare** ×3 · circle — x 868 px → 887 px; y 462 px → 471 px; opacity 0.06 → 0.02
12. **Floating mote** ×30 · circle — y 764 px → 749 px; opacity 0.25 → 0.65
13. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 868 px
14. **3D speaker** · scene3d — camera azimuth -15.02° → -10.45°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
15. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.57 → 0.14
16. **Light beam** ×8 · rect — rotation 10.91° → -4.97°; opacity oscillates around 0.05
17. **Flow chevron** ×3 · path — opacity 0.57 → 0.05
18. **Bar counter** · counter — draw progress 0 → 0.5
19. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.57 → 0.32
20. **Spectrum ring** · group — rotation 540° → 549°
21. **Frame bracket bottom left** · path — scale 1.01 → 0.94; opacity 0.37 → 0.15
22. **Timecode readout** · counter — draw progress 0 → 0.25
23. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.36 → 0.53
24. **Music** — EDM drop, outro section at 120 bpm, beats 1–2 of the section
25. **Sound effects** — logoHit @60.1s, logoHit @60.28s, whoosh @60.75s

#### 01:01–01:02 · scene 7 “Outro” (local 1–2 s) · 152 layers animating in 22 families

1. **Scan line** · rect — y 980 px → 40 px
2. **Diagonal light sweep** · rect — x -340 px → -80 px
3. **end cta glow** · group — y 390 px → 250 px; opacity 0 → 1
4. **Floating mote** ×30 · circle — y 749 px → 650 px; opacity 0.65 → 0.3
5. **Equaliser band** ×32 · rect — y 952 px → 904 px; height 48.46 px → 95.72 px
6. **Lens flare** ×2 · circle — x 837 px → 864 px; y 491 px → 502 px; opacity 0.04 → 0.08
7. **end cta t** · text “Original track and visuals · made with Motion Fo” — opacity 0 → 1
8. **3D speaker** · scene3d — camera azimuth -10.45° → -4.94°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
9. **Waveform dot** ×64 (61 moving) · circle — y oscillates around 869 px
10. **end tag glow** · group — y -182 px → -200 px
11. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
12. **Edge ruler top** · path — x -2.49 px → -19.96 px
13. **Light beam** ×8 · rect — rotation -7.78° → 9°; opacity 0.05 → 0.07
14. **Frame bracket bottom left** · path — scale 0.94 → 1.07; opacity 0.15 → 0.56
15. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.53 → 0.13
16. **Bar counter** · counter — draw progress 0.5 → 1
17. **Flow chevron** ×3 · path — opacity 0.05 → 0.5
18. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.39
19. **Spectrum ring** · group — rotation 549° → 558°
20. **Timecode readout** · counter — draw progress 0.25 → 0.5
21. **Frame bracket top right** · path — scale 0.99 → 0.95; opacity 0.32 → 0.18
22. **Progress rail** · line — draw progress 0.94 → 0.97
23. **Music** — EDM drop, outro section at 120 bpm, beats 3–4 of the section
24. **Sound effects** — whoosh @61.45s

#### 01:02–01:03 · scene 7 “Outro” (local 2–3 s) · 150 layers animating in 18 families

1. **Diagonal light sweep** · rect — x -80 px → 180 px
2. **Scan line** · rect — y 40 px → 180 px
3. **Equaliser band** ×32 · rect — y 896 px → 952 px; height 104 px → 48.48 px
4. **Floating mote** ×30 · circle — y 10.66 px → -90.52 px; opacity 0.36 → 0.64
5. **Lens flare** ×3 · circle — x 914 px → 945 px; y 482 px → 494 px; opacity 0.02 → 0.06
6. **3D speaker** · scene3d — camera azimuth -4.94° → 1.01°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
7. **Waveform dot** ×64 (62 moving) · circle — y oscillates around 869 px
8. **Edge ruler top** · path — x -19.96 px → -37.48 px
9. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
10. **Light beam** ×8 · rect — rotation -10.81° → 4.95°; opacity 0.05 → 0.07
11. **Frame bracket top right** · path — scale 0.95 → 1.07; opacity 0.18 → 0.58
12. **Flow chevron** ×3 · path — opacity 0.52 → 0.05
13. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.13 → 0.43
14. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.56 → 0.3
15. **Spectrum ring** · group — rotation 558° → 567°
16. **Timecode readout** · counter — draw progress 0.5 → 0.75
17. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.39 → 0.52
18. **Progress rail** · line — draw progress 0.97 → 1
19. **Music** — EDM drop, outro section at 120 bpm, beats 5–6 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 01:03–01:04 · scene 7 “Outro” (local 3–4 s) · 150 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Equaliser band** ×32 · rect — y 908 px → 980 px; height 92.17 px → 19.72 px
3. **Scan line** · rect — y 180 px → 320 px
4. **Lens flare** ×3 · circle — x 895 px → 926 px; y 514 px → 526 px; opacity 0.08 → 0.04
5. **Floating mote** ×30 · circle — y 251 px → 237 px; opacity 0.65 → 0.25
6. **3D speaker** · scene3d — camera azimuth 1.01° → 6.86°; 3D: rim: liquidMetal shader ripples; cap: liquidMetal shader ripples; glowRing:  spins 1 rad/s
7. **Waveform dot** ×64 (63 moving) · circle — y oscillates around 869 px
8. **Light beam** ×8 · rect — rotation 7.8° → -9.07°
9. **Frame bracket bottom right** · path — scale 1.05 → 0.92; opacity 0.52 → 0.1
10. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.25
11. **Flow chevron** ×3 · path — opacity 0.35 → 0.05
12. **Spectrum ring** · group — rotation 567° → 576°
13. **Timecode readout** · counter — draw progress 0.75 → 1
14. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.3 → 0.19
15. **Frame bracket top left** · path — scale oscillates around 1.07; opacity 0.43 → 0.49
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Music** — EDM drop, outro section at 120 bpm, beats 7–8 of the section
19. **Sound effects** — none this second (music and ambience carry it)

