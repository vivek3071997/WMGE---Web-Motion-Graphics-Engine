# NEON LEAGUE / Esports tournament intro

> A 62-second broadcast opening for a fictional esports final: a glitching countdown, a neon arena with a rotating 3D trophy and spotlights, four team cards, a versus clash with lightning and camera shake, an explosion into pixel blocks that build the title, and a schedule lower-third.

**62 s · 6 scenes · 1920×1080 · 30 fps · 1122 animated layers · music: Synthwave neon** · demo: open **▶ Demos → NEON LEAGUE / Esports tournament intro** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

- Rename the league, teams, icons and colours; keep four teams (or two for a single match: drop scene 3 to 6 s).
- Replace the trophy with device3D (a console or laptop) for a hardware launch, or productJar for a cosmetics drop.
- For a real event, use real team names only with permission and keep stats labelled.
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: `node scripts/build-prompt-demos.cjs --only neon-league`, then `node scripts/compose.cjs examples/specs/neon-league.spec.json --format 16:9 --stills` and `--video`.
- Re-fit the music after any timing change: `node scripts/music.cjs apply examples/specs/neon-league.spec.json --style synthwave --write`.

## Copyable master prompt

Create **NEON LEAGUE**, an original 62-second broadcast opening for a fictional esports grand final, in a synthwave arena style: near-black purple space, hot-pink and cyan neon, gold for victory. It must feel like a live broadcast: a punchy countdown, a hero 3D trophy, four team reveals, a versus clash and a title drop, ending on a schedule card. All teams, stats and the event are fictional.

### Deliverable

- 62 seconds, 1920×1080 (16:9), 30 fps, 6 scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with `compose.cjs --video`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- Six scenes: Countdown 8 s · Arena reveal 12 s · The contenders 14 s · Versus 10 s · Title drop 10 s · Broadcast card 8 s.
- Persistent broadcast language in every scene: neon floor grid scrolling to the horizon, 10 sweeping laser beams, 40 rising sparks, a ‘● LIVE · GRAND FINAL’ bug and a progress rail.
- One hero object (the procedural trophy: plinth, neon ring, liquid-metal base/stem/cup/handles, glass gem, gas halo) reused in three scenes with different camera moves.

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
| `$background` | `#05010f` | space |
| `$surface` | `#120a24` | cards and panels |
| `$accent` | `#ff4081` | neon pink: grid, bug, accent bars |
| `$secondary` | `#00e5ff` | neon cyan: rings, lasers, glows |
| `$text` | `#ffffff` | titles |
| `$muted` | `#b0bec5` | stat labels, details |
| `$line` | `#311b92` | dividers |
| `$glow` | `#00e5ff` | glow colour |
| `$highlight` | `#ffd740` | gold: trophy, VS, call to action |

### Typography and layout

- Countdown numerals 380 px black weight with a cyan glow; section headings 52–84 px black; team names 40–64 px black; mono captions 18–34 px for seeds, stats and schedule details.
- The block-letter title uses the pixel font (blockTitle) so it can be built from the explosion fragments.
- Everything sits inside 96 px safe margins; the LIVE bug is top-right, the rail is bottom.

### Layer stack (back to front)

1. **Background** — radial purple gradient; a spinning burst in the title scene
2. **Laser beams ×10** — thin neon bars sweeping ±22° on individual phases with flickering opacity
3. **Floating sparks ×40** — rise continuously and twinkle
4. **Floor grid** — 12 horizontal lines scrolling toward camera (faster in the versus scene), 15 perspective lines, a pulsing horizon glow
5. **Countdown (scene 1)** — 3-2-1 numerals slam on kicks with glitch slices, two shock rings each, a scan line and a pulsing label
6. **Trophy (3D)** — dolly from 14 to 6.6 units with a 110° orbit and the lights coming up; idles at 35 % opacity behind the team cards; returns for the end card
7. **Spotlight cones ×4 + crowd lights ×30 (scene 2)** — swinging cones and a bobbing, blinking audience
8. **Team cards ×4 (scene 3)** — rise in with backOut and tilt, spinning badge, icon pop, seed, name, three animated stat bars, ‘illustrative’ note
9. **Versus (scene 4)** — finalists slam in from both sides with auras, the VS mark slams with a gold glow, three lightning bolts strobe, energy beams collide, 24 clash sparks burst, camera shakes
10. **Title drop (scene 5)** — a neon handheld device swells and explodes; fragments and 3D cubes scatter; pixel blocks assemble NEON LEAGUE; season line rises
11. **Broadcast card (scene 6)** — lower third with schedule, platform icons, a pulsing WATCH LIVE call to action, the brand slam and sparkles over the trophy

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
| 1 | Countdown | 00:00–00:08 (8 s) | 126 | Hum, then 3-2-1 on kick drums with glitch, shake and rings; white flash into the arena. |
| 2 | Arena reveal | 00:08–00:20 (12 s) | 153 | The trophy rises out of darkness as the lights come up; spotlights swing; eyebrow and title at 3.4 s. |
| 3 | The contenders | 00:20–00:34 (14 s) | 172 | Four team cards land every 2.6 s; stat bars fill; the trophy turns behind them. |
| 4 | Versus | 00:34–00:44 (10 s) | 145 | Finalists slam in, VS hits with lightning, beams collide at 3.2 s with a flash, sparks and the biggest shake. |
| 5 | Title drop | 00:44–00:54 (10 s) | 397 | The device explodes at 1.4 s; blocks assemble the title by ~4.5 s; season line at 6.2 s. |
| 6 | Broadcast card | 00:54–01:02 (8 s) | 129 | Brand slam, lower third slides in, WATCH LIVE pulses; hold. |

### Camera, motion and easing

- Hits are short and hard: 0.22 s easeIn scale-downs, 0.14 s easeOut settles; camera shakes 0.25–0.6 s with amplitude 8–26 px on impacts only.
- Ambient motion (lasers, sparks, grid) never stops so cuts feel like a live feed.
- The 3D trophy only moves its camera; the object itself spins via speed and bobbing gem.

### Sound and music

- Music: **Synthwave neon** (80s gated drums, rolling octave bass and lush supersaw pads. Gaming hardware, neon looks, night city.) arranged to the edit: intro 0.05–8 s @ 100 bpm · drop 8–20 s @ 100 bpm · main 20–37.2 s @ 100 bpm · build 38–44 s @ 100 bpm · drop 44–54 s @ 100 bpm · outro 54–62 s @ 100 bpm.
- Kick + glitch on each countdown number, a logo hit on the arena reveal, whoosh/land pairs for each team card, glitches on the lightning, an explosion with music ducking on the clash, the device explosion and block-title sounds from the components, a coin on WATCH LIVE.
- Sound-effect cues (absolute seconds): hum 0.2, kick 0.6, glitch 0.9, kick 2.8, glitch 3.1, kick 5, glitch 5.3, whooshUp 7.2, logoHit 8, whoosh 8.2, chime 11.06, chime 11.1, chime 11.23, chime 11.29, chime 11.33, arpRiser 11.4, chime 11.49, chime 11.61, chime 11.62, chime 11.68, chime 11.7, chime 11.73, chime 11.87, chime 11.88, chime 12.17, whoosh 20.8, land 21.3, whoosh 23.4, land 23.9, whoosh 26, land 26.5, whoosh 28.6, land 29.1, land 34.6, land 35.1, logoHit 35.6, glitch 35.6, glitch 36.5, explosion 37.2, glitch 37.4, whooshUp 43.6, powerOn 44.35, explosion 45.4, arpRiser 45.95, drumFill 46.05, whooshUp 46.35, tick 46.83, tick 46.83, tick 46.84, tick 46.84, tick 46.84, tick 46.85, tick 46.85, tick 46.85, tick 46.86, tick 46.86, tick 46.87, tick 46.87, tick 46.87, tick 46.87, tick 46.87, tick 46.87, tick 46.88, tick 46.88, tick 46.88, tick 46.88, tick 46.88, tick 46.88, tick 46.89, tick 46.89, tick 46.89, tick 46.89, tick 46.89, tick 46.89, tick 46.89, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.9, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.91, tick 46.92, tick 46.92, tick 46.92, tick 46.92, tick 46.92, tick 46.92, tick 46.92, tick 46.92, tick 46.93, tick 46.93, tick 46.93, tick 46.93, tick 46.93, tick 46.93, tick 46.94, tick 46.94, tick 46.94, tick 46.94, tick 46.94, tick 46.94, tick 46.94, tick 46.94, tick 46.95, tick 46.95, tick 46.95, tick 46.95, tick 46.95, tick 46.95, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.96, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.97, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.98, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 46.99, tick 47, tick 47, tick 47, tick 47, tick 47, tick 47, tick 47, tick 47, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.01, tick 47.02, tick 47.02, tick 47.02, tick 47.02, tick 47.02, tick 47.02, tick 47.02, tick 47.03, tick 47.03, tick 47.03, tick 47.03, tick 47.03, logoHit 47.03, tick 47.04, tick 47.04, tick 47.04, tick 47.04, tick 47.05, tick 47.05, chime 47.05, tick 47.06, tick 47.06, hum 47.08, chime 47.14, chime 47.23, chime 47.27, chime 47.32, chime 47.36, chime 47.41, chime 47.45, chime 47.5, chime 47.54, chime 47.63, chime 47.72, whoosh 50.2, logoHit 54.38, whoosh 54.4, chime 54.52, chime 54.58, chime 54.88, chime 55.14, chime 55.14, chime 55.14, chime 55.3, chime 55.35, chime 55.4, chime 55.45, chime 55.56, chime 55.61, coin 56.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.
- Teams, stats and schedule are fictional; label them as such on screen when the user does not supply real data.

## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

#### 00:00–00:01 · scene 1 “Countdown” (local 0–1 s) · 81 layers animating in 22 families

1. **Scan line** ×2 · rect — y 0 px → 979 px
2. **Glitch slice** ×4 · rect — x 580 px → 680 px; opacity 0 → 0.66
3. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
4. **Shock ring** ×2 · circle — scale 0.4 → 1.81; opacity 0 → 0.77
5. **Countdown** · text “3” — scale 1.8 → 1; opacity 0 → 1
6. **Focus reticle ring** · path — rotation 0° → 40.01°; opacity 0.25 → 0.4
7. **Lens flare** ×3 · circle — x 890 px → 921 px; y 494 px → 506 px; opacity 0.09 → 0.05
8. **Edge ruler bottom** · path — x 0 px → -37.51 px
9. **Edge ruler top** · path — x -40 px → -2.49 px
10. **Signal meter bar** ×5 · rect — y 1021 px → 1038 px; height 29.2 px → 12.18 px
11. **Laser beam** ×10 · rect — rotation 15.98° → -10.76°; opacity oscillates around 0.11
12. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0 → 0.86
13. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
14. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.58 → 0.14
15. **Floating spark** ×40 · circle — y 1037 px → 1032 px; opacity 0.75 → 0.36
16. **Dashed orbit ring** · path — rotation 0° → -12°; opacity 0.22 → 0.3
17. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
18. **Frame bracket top right** · path — scale 1.07 → 1; opacity 0.56 → 0.33
19. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.35 → 0.54
20. **Horizon glow** · rect — opacity 0.3 → 0.43
21. **Timecode readout** · counter — draw progress 0 → 0.13
22. **Focus reticle pulse** · circle — scale 1 → 1.09
23. **Music** — Synthwave neon, intro section at 100 bpm, beats 0–1 of the section
24. **Sound effects** — hum @0.2s, kick @0.6s, glitch @0.9s

#### 00:01–00:02 · scene 1 “Countdown” (local 1–2 s) · 80 layers animating in 21 families

1. **Scan line** ×2 · rect — y 979 px → 340 px
2. **Glitch slice** ×4 · rect — x 680 px → 590 px; opacity 0.66 → 0
3. **Floating spark** ×40 · circle — y 889 px → 850 px; opacity 0.69 → 0.4
4. **Shock ring** ×2 · circle — scale 1.59 → 2.4; opacity 0.77 → 0
5. **Focus reticle ring** · path — rotation 40.01° → 80°; opacity 0.4 → 0.24
6. **Lens flare** ×3 · circle — x 946 px → 972 px; y 511 px → 522 px; opacity 0.08 → 0.04
7. **Signal meter bar** ×5 · rect — y 1038 px → 1022 px; height 12.18 px → 27.54 px
8. **Laser beam** ×10 · rect — rotation -9.16° → 15.31°; opacity 0.12 → 0.22
9. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
10. **Edge ruler top** · path — x -2.49 px → -19.96 px
11. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
12. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.54 → 0.12
13. **Dashed orbit ring** · path — rotation -12° → -24°
14. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.38
15. **Horizon glow** · rect — opacity 0.43 → 0.19
16. **Frame bracket top right** · path — scale 1 → 0.94; opacity 0.33 → 0.17
17. **Timecode readout** · counter — draw progress 0.13 → 0.25
18. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.86 → 0.98
19. **Focus reticle pulse** · circle — scale 1.09 → 1.19
20. **Countdown** · text “3” — scale 1 → 1.06
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.74 → 0.78
22. **Music** — Synthwave neon, intro section at 100 bpm, beats 2–3 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:02–00:03 · scene 1 “Countdown” (local 2–3 s) · 78 layers animating in 21 families

1. **Scan line** ×2 · rect — y 340 px → 12.59 px
2. **Floating spark** ×40 · circle — y 850 px → 744 px; opacity 0.4 → 0.76
3. **Shock ring** ×2 · circle — scale 0.4 → 1.24; opacity 0 → 0.88
4. **Countdown** ×2 · text “3” — scale 1.8 → 1.14; opacity 0 → 1
5. **Focus reticle ring** · path — rotation 80° → 120°; opacity 0.24 → 0.11
6. **Laser beam** ×10 · rect — rotation -17.21° → 7.76°; opacity 0.12 → 0.22
7. **Lens flare** ×3 · circle — x 997 px → 1014 px; y 527 px → 535 px; opacity 0.08 → 0.03
8. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.82 px → 19.13 px
9. **Edge ruler top** · path — x -19.96 px → -37.48 px
10. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
11. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.17 → 0.58
12. **Dashed orbit ring** · path — rotation -24° → -36°; opacity 0.32 → 0.26
13. **Frame bracket top left** · path — scale 0.93 → 1.02; opacity 0.12 → 0.42
14. **Frame bracket bottom left** · path — scale 1.07 → 0.99; opacity 0.56 → 0.31
15. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.38 → 0.52
16. **Timecode readout** · counter — draw progress 0.25 → 0.38
17. **Focus reticle pulse** · circle — scale 1.19 → 1.28
18. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.98 → 0.9
19. **Horizon glow** · rect — opacity 0.19 → 0.26
20. **Camera rig** · group — x 0 px → -1.19 px; y 0 px → -0.78 px
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.81
22. **Music** — Synthwave neon, intro section at 100 bpm, beats 4–5 of the section
23. **Sound effects** — kick @2.8s

#### 00:03–00:04 · scene 1 “Countdown” (local 3–4 s) · 89 layers animating in 23 families

1. **Scan line** ×2 · rect — y 12.59 px → 1067 px
2. **Floating spark** ×40 · circle — y 744 px → 538 px; opacity 0.76 → 0.58
3. **Shock ring** ×2 · circle — scale 0.81 → 2.4; opacity 0.88 → 0
4. **Focus reticle ring** · path — rotation 120° → 160°; opacity 0.11 → 0.27
5. **Laser beam** ×10 · rect — rotation 19.87° → -1.28°; opacity 0.14 → 0.21
6. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.52 → 0.12
7. **Dashed orbit ring** · path — rotation -36° → -48°; opacity 0.26 → 0.18
8. **Lens flare** ×3 · circle — x 964 px → 970 px; y 525 px → 531 px; opacity 0.03 → 0.07
9. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.27
10. **Signal meter bar** ×5 (4 moving) · rect — y 1031 px → 1035 px; height 19.13 px → 15.03 px
11. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.9 → 0.72
12. **Horizon glow** · rect — opacity 0.26 → 0.44
13. **Frame bracket bottom left** · path — scale 0.99 → 0.95; opacity 0.31 → 0.19
14. **Timecode readout** · counter — draw progress 0.38 → 0.5
15. **Countdown** · text “2” — scale 1.14 → 1.04
16. **Focus reticle pulse** · circle — scale 1.28 → 1.37
17. **Edge ruler bottom** · path — x -2.52 px → 0 px
18. **Edge ruler top** · path — x -37.48 px → -40 px
19. **Frame bracket top left** · path — scale 1.02 → 1.04; opacity 0.42 → 0.49
20. **Camera rig** · group — x -1.19 px → 0 px; y -0.78 px → 0 px
21. **Floor grid line** ×12 · rect — y 701 px → 702 px
22. **Progress rail** · line — draw progress 0.03 → 0.06
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.81 → 0.85
24. **Music** — Synthwave neon, intro section at 100 bpm, beats 5–6 of the section
25. **Sound effects** — glitch @3.1s

#### 00:04–00:05 · scene 1 “Countdown” (local 4–5 s) · 90 layers animating in 23 families

1. **Scan line** ×2 · rect — y 1067 px → 740 px
2. **Floating spark** ×40 · circle — y 606 px → 402 px; opacity 0.6 → 0.76
3. **Focus reticle ring** · path — rotation 160° → 200°; opacity 0.27 → 0.39
4. **Edge ruler bottom** · path — x 0 px → -37.53 px
5. **Edge ruler top** · path — x -40 px → -2.47 px
6. **Countdown** · text “2” — scale 1.04 → 1.08; opacity 1 → 0
7. **Laser beam** ×10 · rect — rotation 7.95° → -16.27°; opacity 0.22 → 0.12
8. **Shock ring** ×2 · circle — opacity 0 → 0.9
9. **Signal meter bar** ×5 · rect — y 1035 px → 1023 px; height 15.03 px → 26.99 px
10. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.19 → 0.58
11. **Frame bracket top left** · path — scale 1.04 → 0.93; opacity 0.49 → 0.12
12. **Dashed orbit ring** · path — rotation -48° → -60°; opacity 0.18 → 0.12
13. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.45
14. **Lens flare** ×3 · circle — x 995 px → 988 px; y 536 px → 539 px; opacity 0.03 → 0.08
15. **Camera rig** · group — x 0 px → -4.51 px; y 0 px → 2.75 px
16. **Horizon glow** · rect — opacity 0.44 → 0.22
17. **Timecode readout** · counter — draw progress 0.5 → 0.63
18. **Focus reticle pulse** · circle — scale 1.37 → 1.46
19. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.72 → 0.81
20. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.27 → 0.22
21. **Floor grid line** ×12 · rect — y 702 px → 703 px
22. **Progress rail** · line — draw progress 0.06 → 0.1
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.85 → 0.88
24. **Music** — Synthwave neon, intro section at 100 bpm, beats 7–8 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:05–00:06 · scene 1 “Countdown” (local 5–6 s) · 81 layers animating in 22 families

1. **Scan line** ×2 · rect — y 740 px → 101 px
2. **Floating spark** ×40 · circle — y 402 px → 297 px; opacity 0.76 → 0.38
3. **Shock ring** ×2 · circle — scale 0.4 → 2.39; opacity 0.9 → 0.02
4. **Countdown** · text “1” — scale 1.8 → 1.02; opacity 0 → 1
5. **Focus reticle ring** · path — rotation 200° → 240°; opacity 0.39 → 0.23
6. **Laser beam** ×10 · rect — rotation 9.69° → -16.53°; opacity 0.22 → 0.12
7. **Signal meter bar** ×5 · rect — y oscillates around 1036 px; height oscillates around 14.21 px
8. **Lens flare** ×3 · circle — x 1013 px → 994 px; y 544 px → 543 px; opacity 0.04 → 0.08
9. **Glitch slice** ×4 · rect — x 580 px → 590 px; opacity oscillates around 0.35
10. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
11. **Edge ruler top** · path — x -2.47 px → -19.87 px
12. **Frame bracket top left** · path — scale 0.93 → 1.04; opacity 0.12 → 0.49
13. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.22 → 0.59
14. **Frame bracket bottom left** · path — scale 1.07 → 0.96; opacity 0.58 → 0.24
15. **Dashed orbit ring** · path — rotation -60° → -72°; opacity 0.12 → 0.14
16. **Camera rig** · group — x -4.51 px → 0 px; y 2.75 px → 0 px
17. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.59
18. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.81 → 0.97
19. **Timecode readout** · counter — draw progress 0.63 → 0.75
20. **Focus reticle pulse** · circle — scale 1.46 → 1.55
21. **Horizon glow** · rect — opacity oscillates around 0.15
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
23. **Music** — Synthwave neon, intro section at 100 bpm, beats 9–10 of the section
24. **Sound effects** — kick @5s, glitch @5.3s

#### 00:06–00:07 · scene 1 “Countdown” (local 6–7 s) · 74 layers animating in 19 families

1. **Scan line** ×2 · rect — y 840 px → 980 px
2. **Floating spark** ×40 · circle — y 226 px → 187 px; opacity 0.78 → 0.47
3. **Focus reticle ring** · path — rotation 240° → 280°; opacity 0.23 → 0.11
4. **Lens flare** ×3 · circle — x 944 px → 917 px; y 533 px → 529 px; opacity 0.06 → 0.02
5. **Countdown** · text “1” — scale 1.02 → 1.08; opacity 1 → 0.15
6. **Laser beam** ×10 · rect — rotation -13.38° → 11.43°; opacity oscillates around 0.12
7. **Signal meter bar** ×5 · rect — y 1034 px → 1021 px; height 16.08 px → 28.9 px
8. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
9. **Edge ruler top** · path — x -19.87 px → -37.46 px
10. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.59 → 0.2
11. **Dashed orbit ring** · path — rotation -72° → -84°; opacity 0.14 → 0.22
12. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.47 → 0.11
13. **Horizon glow** · rect — opacity 0.22 → 0.45
14. **Frame bracket bottom left** · path — scale oscillates around 0.93; opacity oscillates around 0.12
15. **Timecode readout** · counter — draw progress 0.75 → 0.88
16. **Focus reticle pulse** · circle — scale 1.55 → 1.64
17. **Frame bracket top left** · path — scale 1.04 → 1.02; opacity 0.49 → 0.42
18. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.91 → 0.94
19. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.97 → 0.95
20. **Music** — Synthwave neon, intro section at 100 bpm, beats 10–11 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:07–00:08 · scene 1 “Countdown” (local 7–8 s) · 73 layers animating in 19 families

1. **Scan line** ×2 · rect — y 0 px → 978 px
2. **Focus reticle ring** · path — rotation 280° → 320°; opacity 0.11 → 0.28
3. **Lens flare** ×2 · circle — x 967 px → 935 px; y 539 px → 531 px; opacity 0.08 → 0.04
4. **Signal meter bar** ×5 · rect — y 1022 px → 1040 px; height 27.93 px → 9.98 px
5. **Laser beam** ×10 · rect — rotation -17.81° → 8.03°; opacity 0.22 → 0.13
6. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.11 → 0.52
7. **Floating spark** ×40 · circle — y 334 px → 330 px; opacity 0.35 → 0.74
8. **Dashed orbit ring** · path — rotation -84° → -95.99°; opacity 0.22 → 0.3
9. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.24 → 0.6
10. **Frame bracket top left** · path — scale 1.02 → 0.92; opacity 0.42 → 0.11
11. **Get ready label** · text “GRAND FINAL STARTS IN” — opacity 0.95 → 0.74
12. **Horizon glow** · rect — opacity 0.45 → 0.26
13. **Countdown** · text “1” — opacity 0.15 → 0
14. **Timecode readout** · counter — draw progress 0.88 → 1
15. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Focus reticle pulse** · circle — scale 1.64 → 1.72
19. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.94 → 0.97
20. **Music** — Synthwave neon, intro section at 100 bpm, beats 12–13 of the section
21. **Sound effects** — whooshUp @7.2s

#### 00:08–00:09 · scene 2 “Arena reveal” (local 0–1 s) · 107 layers animating in 21 families

1. **Scan line** · rect — y 40 px → 180 px
2. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
3. **trophy** · scene3d — camera distance 14 → 9.43; camera elevation 4° → 5.78°; light 0.5 → 3.64; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 320° → 360°; opacity 0.28 → 0.39
5. **Lens flare** ×3 · circle — x 885 px → 855 px; y 521 px → 511 px; opacity 0.02 → 0.06
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Signal meter bar** ×5 · rect — y 1040 px → 1022 px; height 9.87 px → 27.97 px
9. **Laser beam** ×10 · rect — rotation 12.05° → -10.44°; opacity 0.22 → 0.12
10. **Crowd light** ×30 · circle — y 945 px → 932 px; opacity oscillates around 0.28
11. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
12. **Frame bracket top left** · path — scale 0.92 → 1.06; opacity 0.11 → 0.55
13. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.6 → 0.17
14. **Spotlight cone** ×4 · path — rotation 9.28° → -2.82°; opacity 0.13 → 0.05
15. **Floating spark** ×40 · circle — y 958 px → 956 px; opacity 0.73 → 0.35
16. **Dashed orbit ring** · path — rotation -96° → -108°
17. **Focus reticle pulse** · circle — scale oscillates around 1.34
18. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.29 → 0.58
19. **Frame bracket bottom right** · path — scale 1.06 → 1.01; opacity 0.52 → 0.4
20. **Horizon glow** · rect — opacity 0.3 → 0.44
21. **Timecode readout** · counter — draw progress 0 → 0.08
22. **Music** — Synthwave neon, drop section at 100 bpm, beats 1–2 of the section
23. **Sound effects** — logoHit @8s, whoosh @8.2s

#### 00:09–00:10 · scene 2 “Arena reveal” (local 1–2 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 180 px → 320 px
2. **trophy** · scene3d — camera distance 9.43 → 7.74; camera azimuth -69.75° → -67.96°; camera elevation 5.78° → 14.22°; light 3.64 → 4.47; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
3. **Focus reticle ring** · path — rotation 360° → 400°; opacity 0.39 → 0.21
4. **Lens flare** ×3 · circle — x 880 px → 855 px; y 516 px → 505 px; opacity 0.02 → 0.07
5. **Floating spark** ×40 · circle — y 956 px → 938 px; opacity 0.35 → 0.76
6. **Laser beam** ×10 · rect — rotation 11.59° → -13.44°; opacity oscillates around 0.22
7. **Crowd light** ×30 · circle — y 947 px → 933 px; opacity oscillates around 0.28
8. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
9. **Edge ruler top** · path — x -2.49 px → -19.96 px
10. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.58 → 0.15
11. **Signal meter bar** ×5 · rect — y 1022 px → 1029 px; height 27.97 px → 20.88 px
12. **Dashed orbit ring** · path — rotation -108° → -120°; opacity 0.32 → 0.26
13. **Focus reticle pulse** · circle — scale oscillates around 1.31
14. **Spotlight cone** ×4 · path — rotation -2.82° → -13.54°; opacity oscillates around 0.03
15. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.4 → 0.13
16. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.55 → 0.35
17. **Horizon glow** · rect — opacity 0.44 → 0.19
18. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.17 → 0.32
19. **Timecode readout** · counter — draw progress 0.08 → 0.17
20. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.74 → 0.78
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 2–3 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:10–00:11 · scene 2 “Arena reveal” (local 2–3 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 320 px → 460 px
2. **Floating spark** ×40 · circle — y 875 px → 828 px; opacity 0.42 → 0.72
3. **trophy** · scene3d — camera azimuth -67.96° → -63.12°; camera elevation 14.22° → 16°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 400° → 440°; opacity 0.21 → 0.11
5. **Lens flare** ×3 · circle — x 880 px → 864 px; y 510 px → 498 px; opacity 0.03 → 0.07
6. **Signal meter bar** ×5 · rect — y 1024 px → 1037 px; height 26.12 px → 12.84 px
7. **Laser beam** ×10 · rect — rotation -15.23° → 7.93°; opacity 0.22 → 0.13
8. **Crowd light** ×30 · circle — y 947 px → 935 px; opacity oscillates around 0.28
9. **Edge ruler top** · path — x -19.96 px → -37.48 px
10. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
11. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.13 → 0.56
12. **Dashed orbit ring** · path — rotation -120° → -132°; opacity 0.26 → 0.18
13. **Spotlight cone** ×4 · path — rotation 7.65° → -4.58°; opacity 0.03 → 0.1
14. **Focus reticle pulse** · circle — scale oscillates around 1.29
15. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.32 → 0.56
16. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.15 → 0.37
17. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.35 → 0.16
18. **Timecode readout** · counter — draw progress 0.17 → 0.25
19. **Horizon glow** · rect — opacity 0.19 → 0.26
20. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.81
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 4–5 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:11–00:12 · scene 2 “Arena reveal” (local 3–4 s) · 121 layers animating in 23 families

1. **gemSpark** ×13 · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
2. **Scan line** · rect — y 460 px → 600 px
3. **Floating spark** ×40 · circle — y 892 px → 801 px; opacity 0.63 → 0.48
4. **Eyebrow** · text “SEASON 07 · WORLD STAGE” — x 36 px → 96 px; opacity 0 → 1
5. **trophy** · scene3d — camera azimuth -63.12° → -53.7°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
6. **Focus reticle ring** · path — rotation 440° → 480°; opacity 0.11 → 0.3
7. **Arena title** · text “One trophy. / Four teams.” — y 200 px → 183 px; opacity 0 → 0.53
8. **Signal meter bar** ×5 · rect — y 1037 px → 1022 px; height 12.84 px → 28.27 px
9. **Laser beam** ×10 · rect — rotation -16.93° → 6.89°; opacity 0.21 → 0.12
10. **Crowd light** ×30 · circle — y 973 px → 986 px; opacity oscillates around 0.67
11. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.56 → 0.14
12. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.16 → 0.57
13. **Lens flare** ×3 · circle — x 814 px → 810 px; y 488 px → 476 px; opacity 0.07 → 0.03
14. **Spotlight cone** ×4 · path — rotation -5° → 7.29°; opacity 0.11 → 0.03
15. **Dashed orbit ring** · path — rotation -132° → -144°; opacity 0.18 → 0.12
16. **Focus reticle pulse** · circle — scale oscillates around 1.28
17. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.32
18. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.37 → 0.53
19. **Horizon glow** · rect — opacity 0.26 → 0.44
20. **Edge ruler bottom** · path — x -2.52 px → 0 px
21. **Edge ruler top** · path — x -37.48 px → -40 px
22. **Timecode readout** · counter — draw progress 0.25 → 0.33
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.81 → 0.85
24. **Music** — Synthwave neon, drop section at 100 bpm, beats 6–7 of the section
25. **Sound effects** — chime @11.06s, chime @11.1s, chime @11.23s, chime @11.29s, chime @11.33s, arpRiser @11.4s, chime @11.49s, chime @11.61s, chime @11.62s, chime @11.68s, chime @11.7s, chime @11.73s, chime @11.87s, chime @11.88s

#### 00:12–00:13 · scene 2 “Arena reveal” (local 4–5 s) · 128 layers animating in 24 families

1. **Floating spark** ×40 · circle — y 736 px → 585 px; opacity 0.68 → 0.44
2. **gemSpark** ×14 (8 moving) · path — rotation 0° → 90°; scale oscillates around 0.84; opacity 0 → 1
3. **Scan line** · rect — y 600 px → 740 px
4. **trophy** · scene3d — camera azimuth -53.7° → -38.17°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 480° → 520°; opacity 0.3 → 0.38
6. **Edge ruler bottom** · path — x 0 px → -37.53 px
7. **Edge ruler top** · path — x -40 px → -2.47 px
8. **Arena title** · text “One trophy. / Four teams.” — y 183 px → 168 px; opacity 0.53 → 1
9. **Laser beam** ×10 · rect — rotation -14.09° → 11.76°; opacity 0.21 → 0.12
10. **Crowd light** ×30 · circle — y 987 px → 974 px; opacity oscillates around 0.65
11. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 28.27 px → 17.6 px
12. **Lens flare** ×3 · circle — x 835 px → 844 px; y 481 px → 472 px; opacity 0.06 → 0.02
13. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.53 → 0.12
14. **Spotlight cone** ×4 · path — rotation 6.03° → -6.28°; opacity 0.13 → 0.08
15. **Dashed orbit ring** · path — rotation -144° → -156°; opacity 0.12 → 0.14
16. **Frame bracket top left** · path — scale 1.07 → 0.98; opacity 0.57 → 0.28
17. **Frame bracket bottom left** · path — scale 0.93 → 1.01; opacity 0.14 → 0.39
18. **Horizon glow** · rect — opacity 0.44 → 0.22
19. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.32 → 0.18
20. **Timecode readout** · counter — draw progress 0.33 → 0.42
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.85 → 0.88
22. **Focus reticle pulse** · circle — scale 1.7 → 1.68
23. **Floor grid line** ×12 · rect — y 701 px → 702 px
24. **Progress rail** · line — draw progress 0.16 → 0.19
25. **Music** — Synthwave neon, drop section at 100 bpm, beats 7–8 of the section
26. **Sound effects** — chime @12.17s

#### 00:13–00:14 · scene 2 “Arena reveal” (local 5–6 s) · 118 layers animating in 22 families

1. **Floating spark** ×40 · circle — y 585 px → 360 px; opacity 0.44 → 0.76
2. **Scan line** · rect — y 740 px → 880 px
3. **trophy** · scene3d — camera azimuth -38.17° → -15°; camera elevation 15.74° → 15.11°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 520° → 560°; opacity 0.38 → 0.19
5. **Lens flare** ×2 · circle — x 869 px → 890 px; y 477 px → 469 px; opacity 0.05 → 0.02
6. **Laser beam** ×10 · rect — rotation 10.16° → -13.28°; opacity 0.15 → 0.2
7. **Crowd light** ×30 · circle — y 894 px → 907 px; opacity oscillates around 0.37
8. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.5 px → 18.83 px
9. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
10. **Edge ruler top** · path — x -2.47 px → -19.87 px
11. **Frame bracket bottom right** · path — scale 0.95 → 1.07; opacity 0.18 → 0.58
12. **Spotlight cone** ×4 · path — rotation -3.27° → 8.84°; opacity 0.04 → 0.12
13. **Dashed orbit ring** · path — rotation -156° → -168°; opacity 0.14 → 0.22
14. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.44
15. **Frame bracket bottom left** · path — scale 1.01 → 1.05; opacity 0.39 → 0.51
16. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.28 → 0.22
17. **Timecode readout** · counter — draw progress 0.42 → 0.5
18. **Horizon glow** · rect — opacity oscillates around 0.15
19. **Floor grid line** ×12 · rect — y 702 px → 703 px
20. **Progress rail** · line — draw progress 0.19 → 0.23
21. **Focus reticle pulse** · circle — scale 1.68 → 1.64
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
23. **Music** — Synthwave neon, drop section at 100 bpm, beats 9–10 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:14–00:15 · scene 2 “Arena reveal” (local 6–7 s) · 118 layers animating in 22 families

1. **Floating spark** ×40 · circle — y 360 px → 135 px; opacity 0.76 → 0.58
2. **Scan line** · rect — y 880 px → 1020 px
3. **trophy** · scene3d — camera azimuth -15° → 8.17°; camera elevation 15.11° → 13.89°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 560° → 600°; opacity 0.19 → 0.12
5. **Lens flare** ×3 · circle — x 865 px → 893 px; y 464 px → 460 px; opacity 0.02 → 0.06
6. **Laser beam** ×10 · rect — rotation 14.66° → -10.02°; opacity 0.14 → 0.22
7. **Crowd light** ×30 · circle — y 907 px → 894 px; opacity oscillates around 0.66
8. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
9. **Edge ruler top** · path — x -19.87 px → -37.46 px
10. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.51 → 0.12
11. **Frame bracket top left** · path — scale 0.96 → 1.07; opacity 0.22 → 0.58
12. **Dashed orbit ring** · path — rotation -168° → -180°; opacity 0.22 → 0.3
13. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.25
14. **Spotlight cone** ×4 · path — rotation -12.63° → -1.49°; opacity 0.07 → 0.13
15. **Signal meter bar** ×5 (4 moving) · rect — y 1031 px → 1036 px; height 18.83 px → 14.26 px
16. **Horizon glow** · rect — opacity 0.22 → 0.44
17. **Timecode readout** · counter — draw progress 0.5 → 0.58
18. **Frame bracket top right** · path — scale oscillates around 1.08; opacity 0.44 → 0.47
19. **Focus reticle pulse** · circle — scale 1.64 → 1.59
20. **Floor grid line** ×12 · rect — y 703 px → 704 px
21. **Progress rail** · line — draw progress 0.23 → 0.27
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.91 → 0.93
23. **Music** — Synthwave neon, drop section at 100 bpm, beats 11–12 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:15–00:16 · scene 2 “Arena reveal” (local 7–8 s) · 119 layers animating in 22 families

1. **Scan line** · rect — y 1020 px → 80 px
2. **Floating spark** ×40 · circle — y 207 px → 57.69 px; opacity 0.59 → 0.76
3. **trophy** · scene3d — camera azimuth 8.17° → 23.7°; camera elevation 13.89° → 12.11°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 600° → 640°; opacity 0.12 → 0.31
5. **Lens flare** ×3 · circle — x 918 px → 949 px; y 465 px → 464 px; opacity 0.02 → 0.06
6. **Signal meter bar** ×5 · rect — y 1036 px → 1023 px; height 14.26 px → 27.18 px
7. **Laser beam** ×10 · rect — rotation 0.34° → -20.71°; opacity 0.12 → 0.22
8. **Crowd light** ×30 · circle — y 986 px → 973 px; opacity oscillates around 0.39
9. **Frame bracket top left** · path — scale 1.07 → 0.96; opacity 0.58 → 0.21
10. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.47 → 0.12
11. **Spotlight cone** ×4 · path — rotation -1.49° → 10.41°; opacity 0.13 → 0.06
12. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.12 → 0.46
13. **Dashed orbit ring** · path — rotation -180° → -192°
14. **Horizon glow** · rect — opacity 0.44 → 0.26
15. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.11
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Timecode readout** · counter — draw progress 0.58 → 0.67
19. **Focus reticle pulse** · circle — scale 1.59 → 1.54
20. **Floor grid line** ×12 · rect — y 704 px → 705 px
21. **Progress rail** · line — draw progress 0.27 → 0.29
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.93 → 0.96
23. **Music** — Synthwave neon, drop section at 100 bpm, beats 12–13 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:16–00:17 · scene 2 “Arena reveal” (local 8–9 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 80 px → 220 px
2. **Floating spark** ×40 · circle — y 57.69 px → -32.83 px; opacity 0.76 → 0.39
3. **trophy** · scene3d — camera azimuth 23.7° → 33.13°; camera elevation 12.11° → 10.89°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 640° → 680°; opacity 0.31 → 0.38
5. **Edge ruler bottom** · path — x 0 px → -37.55 px
6. **Edge ruler top** · path — x -40 px → -2.45 px
7. **Lens flare** ×3 · circle — x 899 px → 929 px; y 454 px → 457 px; opacity 0.08 → 0.03
8. **Signal meter bar** ×5 · rect — y oscillates around 1036 px; height oscillates around 13.74 px
9. **Laser beam** ×10 · rect — rotation 8.28° → -13.59°; opacity 0.15 → 0.2
10. **Crowd light** ×30 · circle — y 946 px → 933 px; opacity oscillates around 0.34
11. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.12 → 0.5
12. **Frame bracket bottom right** · path — scale 0.96 → 1.08; opacity 0.24 → 0.59
13. **Spotlight cone** ×4 · path — rotation -11.36° → 0.3°; opacity 0.1 → 0.03
14. **Dashed orbit ring** · path — rotation -192° → -204°; opacity 0.32 → 0.26
15. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity oscillates around 0.59
16. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.8
17. **Frame bracket top left** · path — scale 0.96 → 0.98; opacity 0.21 → 0.28
18. **Timecode readout** · counter — draw progress 0.67 → 0.75
19. **Horizon glow** · rect — opacity 0.26 → 0.19
20. **Focus reticle pulse** · circle — scale 1.54 → 1.48
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 14–15 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:17–00:18 · scene 2 “Arena reveal” (local 9–10 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 220 px → 360 px
2. **Floating spark** ×40 · circle — y -108 px → -155 px; opacity 0.78 → 0.47
3. **trophy** · scene3d — camera azimuth 33.13° → 37.96°; camera elevation 10.89° → 10.26°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 680° → 720°; opacity 0.38 → 0.18
5. **Signal meter bar** ×5 · rect — y 1022 px → 1038 px; height 28.46 px → 11.82 px
6. **Lens flare** ×3 · circle — x 954 px → 978 px; y 462 px → 468 px; opacity 0.07 → 0.03
7. **Laser beam** ×10 · rect — rotation -12.34° → 13.64°; opacity 0.13 → 0.21
8. **Crowd light** ×30 · circle — y 947 px → 934 px; opacity oscillates around 0.35
9. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
10. **Edge ruler top** · path — x -2.45 px → -19.78 px
11. **Frame bracket bottom right** · path — scale 1.08 → 0.95; opacity 0.59 → 0.19
12. **Dashed orbit ring** · path — rotation -204° → -216°; opacity 0.26 → 0.17
13. **Frame bracket bottom left** · path — scale 1.03 → 0.92; opacity 0.45 → 0.11
14. **Spotlight cone** ×4 · path — rotation 0.3° → 11.76°; opacity 0.03 → 0.09
15. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.28 → 0.58
16. **Horizon glow** · rect — opacity 0.19 → 0.43
17. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.76
18. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.5 → 0.41
19. **Timecode readout** · counter — draw progress 0.75 → 0.83
20. **Focus reticle pulse** · circle — scale 1.48 → 1.4
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 16–17 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:18–00:19 · scene 2 “Arena reveal” (local 10–11 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 360 px → 500 px
2. **trophy** · scene3d — camera azimuth 37.96° → 39.75°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
3. **Focus reticle ring** · path — rotation 720° → 760°; opacity 0.18 → 0.12
4. **Signal meter bar** ×5 · rect — y 1023 px → 1040 px; height 27.43 px → 9.94 px
5. **Crowd light** ×30 · circle — y 894 px → 907 px; opacity oscillates around 0.26
6. **Floating spark** ×40 · circle — y -842 px → -857 px; opacity 0.37 → 0.71
7. **Lens flare** ×3 · circle — x 1003 px → 1017 px; y 473 px → 482 px; opacity 0.07 → 0.02
8. **Laser beam** ×10 · rect — rotation 19.06° → -1.82°; opacity 0.15 → 0.21
9. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
10. **Edge ruler top** · path — x -19.78 px → -37.44 px
11. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.58 → 0.15
12. **Frame bracket bottom left** · path — scale 0.92 → 1.06; opacity 0.11 → 0.53
13. **Dashed orbit ring** · path — rotation -216° → -228°; opacity 0.17 → 0.12
14. **Spotlight cone** ×4 · path — rotation -3.12° → -13.76°; opacity 0.12 → 0.04
15. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.41 → 0.12
16. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.73
17. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.19 → 0.3
18. **Horizon glow** · rect — opacity 0.43 → 0.3
19. **Timecode readout** · counter — draw progress 0.83 → 0.92
20. **Focus reticle pulse** · circle — scale 1.4 → 1.33
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 17–18 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:19–00:20 · scene 2 “Arena reveal” (local 11–12 s) · 106 layers animating in 20 families

1. **Scan line** · rect — y 500 px → 640 px
2. **Focus reticle ring** · path — rotation 760° → 800°; opacity 0.12 → 0.33
3. **trophy** · scene3d — 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Signal meter bar** ×5 · rect — y 1040 px → 1021 px; height 9.94 px → 29.16 px
5. **Laser beam** ×10 · rect — rotation 14.79° → -12.15°; opacity 0.11 → 0.22
6. **Crowd light** ×30 · circle — y oscillates around 892 px; opacity oscillates around 0.25
7. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.12 → 0.56
8. **Floating spark** ×40 · circle — y -486 px → -488 px; opacity 0.77 → 0.37
9. **Lens flare** ×3 · circle — x 967 px → 969 px; y 472 px → 483 px; opacity 0.04 → 0.08
10. **Spotlight cone** ×4 · path — rotation 7.38° → -4.88°; opacity 0.08 → 0.03
11. **Dashed orbit ring** · path — rotation -228° → -240°; opacity 0.12 → 0.14
12. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.3 → 0.58
13. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.15 → 0.35
14. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.73
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.53 → 0.38
16. **Horizon glow** · rect — opacity 0.3 → 0.16
17. **Edge ruler bottom** · path — x -2.56 px → 0 px
18. **Edge ruler top** · path — x -37.44 px → -40 px
19. **Focus reticle pulse** · circle — scale 1.33 → 1.24
20. **Timecode readout** · counter — draw progress 0.92 → 1
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 19–20 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:20–00:21 · scene 3 “The contenders” (local 0–1 s) · 76 layers animating in 22 families

1. **Team card VOLT WOLVES** · group — y 1100 px → 335 px; rotation 8° → 2.37°; opacity 0 → 1
2. **Scan line** · rect — y 640 px → 780 px
3. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
4. **Section heading** · text “THE CONTENDERS” — y 142 px → 110 px; opacity 0 → 1
5. **trophy** · scene3d — 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
6. **Focus reticle ring** · path — rotation 800° → 840°; opacity 0.33 → 0.37
7. **Edge ruler bottom** · path — x 0 px → -37.51 px
8. **Edge ruler top** · path — x -40 px → -2.49 px
9. **Logo badge** · circle — rotation 0° → 29.99°
10. **Laser beam** ×10 · rect — rotation 5.33° → -16.21°; opacity 0.14 → 0.22
11. **Lens flare** ×3 · circle — x 994 px → 983 px; y 488 px → 500 px; opacity 0.05 → 0.09
12. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
13. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 29.22 px → 19.12 px
14. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.57 → 0.13
15. **Dashed orbit ring** · path — rotation -240° → -252°; opacity 0.14 → 0.22
16. **Floating spark** ×40 · circle — y 958 px → 956 px; opacity 0.35 → 0.76
17. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.38 → 0.14
18. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.33
19. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.35 → 0.55
20. **Horizon glow** · rect — opacity 0.3 → 0.44
21. **Timecode readout** · counter — draw progress 0 → 0.07
22. **Focus reticle pulse** · circle — scale 1.24 → 1.22
23. **Music** — Synthwave neon, main section at 100 bpm, beats 1–2 of the section
24. **Sound effects** — whoosh @20.8s

#### 00:21–00:22 · scene 3 “The contenders” (local 1–2 s) · 84 layers animating in 26 families

1. **Stat bar** ×3 · rect — width 2 px → 264 px; opacity 0 → 1
2. **Scan line** · rect — y 780 px → 920 px
3. **Team name** · text “VOLT WOLVES” — y 254 px → 222 px; opacity 0 → 1
4. **Focus reticle ring** · path — rotation 840° → 880°; opacity 0.37 → 0.16
5. **trophy** · scene3d — camera azimuth 40.15° → 41.17°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
6. **Team card VOLT WOLVES** · group — y 335 px → 300 px; rotation 2.37° → 0°
7. **Team icon** · icon — scale 0.8 → 1; opacity 0 → 1
8. **Lens flare** ×3 · circle — x 958 px → 937 px; y 495 px → 506 px; opacity 0.09 → 0.05
9. **Seed label** · text “#1 SEED” — opacity 0 → 1
10. **Stat label** ×3 · text “ATTACK” — opacity 0 → 1
11. **Stat note** · text “fictional team · illustrative stats” — opacity 0 → 1
12. **Logo badge** · circle — rotation 29.99° → 59.99°
13. **Laser beam** ×10 · rect — rotation -15.33° → 7.9°; opacity 0.22 → 0.12
14. **Signal meter bar** ×5 · rect — y 1026 px → 1038 px; height 23.85 px → 12.09 px
15. **Floating spark** ×40 · circle — y 88.4 px → 77.1 px; opacity 0.36 → 0.76
16. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
17. **Edge ruler top** · path — x -2.49 px → -19.96 px
18. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.57
19. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.55 → 0.12
20. **Focus reticle pulse** · circle — scale oscillates around 1.7
21. **Dashed orbit ring** · path — rotation -252° → -264°; opacity 0.22 → 0.3
22. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.13 → 0.38
23. **Horizon glow** · rect — opacity 0.44 → 0.19
24. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.33 → 0.17
25. **Music** — Synthwave neon, main section at 100 bpm, beats 2–3 of the section
26. **Sound effects** — land @21.3s

#### 00:22–00:23 · scene 3 “The contenders” (local 2–3 s) · 88 layers animating in 21 families

1. **Stat bar** ×3 · rect — width 93.37 px → 279 px
2. **Scan line** · rect — y 920 px → 1060 px
3. **trophy** · scene3d — camera azimuth 41.17° → 43.94°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Lens flare** ×3 · circle — x 962 px → 933 px; y 511 px → 522 px; opacity 0.08 → 0.04
5. **Focus reticle ring** · path — rotation 880° → 920°; opacity 0.16 → 0.14
6. **Floating spark** ×40 · circle — y 871 px → 839 px; opacity 0.79 → 0.51
7. **Logo badge** · circle — rotation 59.99° → 90.01°
8. **Signal meter bar** ×5 · rect — y 1021 px → 1035 px; height 28.59 px → 14.8 px
9. **Laser beam** ×10 · rect — rotation -10.45° → 15.31°; opacity 0.17 → 0.2
10. **Edge ruler top** · path — x -19.96 px → -37.48 px
11. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
12. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.17 → 0.58
13. **Focus reticle pulse** · circle — scale oscillates around 1.71
14. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.12 → 0.43
15. **Dashed orbit ring** · path — rotation -264° → -276°
16. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.57 → 0.3
17. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.38 → 0.52
18. **Timecode readout** · counter — draw progress 0.14 → 0.21
19. **Horizon glow** · rect — opacity 0.19 → 0.26
20. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.82
21. **Floor grid line** ×12 · rect — y 700 px → 701 px
22. **Music** — Synthwave neon, main section at 100 bpm, beats 4–5 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:23–00:24 · scene 3 “The contenders” (local 3–4 s) · 90 layers animating in 24 families

1. **Scan line** · rect — y 1060 px → 120 px
2. **Team card ORBIT KINGS** · group — y 1100 px → 300 px; rotation 8° → 0°; opacity 0 → 1
3. **Floating spark** ×40 · circle — y 845 px → 778 px; opacity 0.69 → 0.39
4. **trophy** · scene3d — camera azimuth 43.94° → 49.33°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 920° → 960°; opacity 0.14 → 0.34
6. **Lens flare** ×3 · circle — x 958 px → 926 px; y 527 px → 536 px; opacity 0.07 → 0.03
7. **Team icon** ×2 (1 moving) · icon — scale 0.8 → 0.98; opacity 0 → 0.87
8. **Logo badge** ×2 · circle — rotation 90.01° → 120°
9. **Team name** ×2 (1 moving) · text “VOLT WOLVES” — y 254 px → 241 px; opacity 0 → 0.42
10. **Signal meter bar** ×5 · rect — y 1035 px → 1023 px; height 14.8 px → 27.15 px
11. **Laser beam** ×10 · rect — rotation -3.51° → 17.29°; opacity 0.22 → 0.13
12. **Seed label** ×2 (1 moving) · text “#1 SEED” — opacity 0 → 0.7
13. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.52 → 0.12
14. **Focus reticle pulse** · circle — scale oscillates around 1.71
15. **Dashed orbit ring** · path — rotation -276° → -288°; opacity 0.32 → 0.26
16. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.58 → 0.26
17. **Horizon glow** · rect — opacity 0.26 → 0.44
18. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.3 → 0.19
19. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.43 → 0.48
20. **Edge ruler bottom** · path — x -2.52 px → 0 px
21. **Edge ruler top** · path — x -37.48 px → -40 px
22. **Timecode readout** · counter — draw progress 0.21 → 0.29
23. **Floor grid line** ×12 · rect — y 701 px → 702 px
24. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.82 → 0.85
25. **Music** — Synthwave neon, main section at 100 bpm, beats 6–7 of the section
26. **Sound effects** — whoosh @23.4s, land @23.9s

#### 00:24–00:25 · scene 3 “The contenders” (local 4–5 s) · 97 layers animating in 27 families

1. **Stat bar** ×6 (3 moving) · rect — width 2 px → 277 px; opacity 0 → 1
2. **Scan line** · rect — y 120 px → 260 px
3. **Floating spark** ×40 · circle — y 778 px → 667 px; opacity 0.39 → 0.76
4. **trophy** · scene3d — camera azimuth 49.33° → 58.22°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 960° → 1000°; opacity oscillates around 0.4
6. **Edge ruler bottom** · path — x 0 px → -37.53 px
7. **Edge ruler top** · path — x -40 px → -2.47 px
8. **Lens flare** ×3 · circle — x 876 px → 847 px; y 526 px → 531 px; opacity 0.03 → 0.07
9. **Team name** ×2 (1 moving) · text “VOLT WOLVES” — y 241 px → 222 px; opacity 0.42 → 1
10. **Stat label** ×6 (3 moving) · text “ATTACK” — opacity 0 → 1
11. **Stat note** ×2 (1 moving) · text “fictional team · illustrative stats” — opacity 0 → 1
12. **Logo badge** ×2 · circle — rotation 120° → 150°
13. **Laser beam** ×10 · rect — rotation 8.27° → -17.49°; opacity oscillates around 0.12
14. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.63 px → 18.5 px
15. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.19 → 0.58
16. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.48 → 0.12
17. **Dashed orbit ring** · path — rotation -288° → -300°; opacity 0.26 → 0.17
18. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.12 → 0.45
19. **Seed label** ×2 (1 moving) · text “#1 SEED” — opacity 0.7 → 1
20. **Horizon glow** · rect — opacity 0.44 → 0.22
21. **Team icon** ×2 (1 moving) · icon — scale 0.98 → 1; opacity 0.87 → 1
22. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.26 → 0.23
23. **Timecode readout** · counter — draw progress 0.29 → 0.36
24. **Floor grid line** ×12 · rect — y 702 px → 704 px
25. **Music** — Synthwave neon, main section at 100 bpm, beats 7–8 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:25–00:26 · scene 3 “The contenders” (local 5–6 s) · 90 layers animating in 23 families

1. **Floating spark** ×40 · circle — y 667 px → 502 px; opacity 0.76 → 0.59
2. **Scan line** · rect — y 260 px → 400 px
3. **trophy** · scene3d — camera azimuth 58.22° → 71.49°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 1000° → 1040°; opacity 0.36 → 0.15
5. **Team card IRON MINDS** · group — opacity 0 → 1
6. **Logo badge** ×3 · circle — rotation 150° → 180°
7. **Lens flare** ×3 · circle — x 872 px → 849 px; y 536 px → 539 px; opacity 0.03 → 0.08
8. **Laser beam** ×10 · rect — rotation -5.8° → 15.5°; opacity 0.12 → 0.22
9. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
10. **Edge ruler top** · path — x -2.47 px → -19.87 px
11. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.12 → 0.49
12. **Frame bracket top right** · path — scale 0.96 → 1.07; opacity 0.23 → 0.58
13. **Frame bracket bottom left** · path — scale 1.07 → 0.96; opacity 0.58 → 0.24
14. **Dashed orbit ring** · path — rotation -300° → -312°; opacity 0.17 → 0.12
15. **Stat bar** ×6 (2 moving) · rect — width 218 px → 230 px
16. **Signal meter bar** ×5 (4 moving) · rect — y 1027 px → 1031 px; height 23.09 px → 18.66 px
17. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.59
18. **Floor grid line** ×12 · rect — y 704 px → 708 px
19. **Focus reticle pulse** · circle — scale 1.27 → 1.35
20. **Timecode readout** · counter — draw progress 0.36 → 0.43
21. **Horizon glow** · rect — opacity oscillates around 0.15
22. **Progress rail** · line — draw progress 0.36 → 0.39
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
24. **Music** — Synthwave neon, main section at 100 bpm, beats 9–10 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:26–00:27 · scene 3 “The contenders” (local 6–7 s) · 99 layers animating in 28 families

1. **Team card IRON MINDS** · group — y 1100 px → 300 px; rotation 8° → 0°
2. **Floating spark** ×40 · circle — y 570 px → 341 px; opacity 0.59 → 0.76
3. **Stat bar** ×9 (3 moving) · rect — width 2 px → 162 px; opacity 0 → 1
4. **Scan line** · rect — y 400 px → 540 px
5. **Team name** ×3 (1 moving) · text “VOLT WOLVES” — y 254 px → 222 px; opacity 0 → 1
6. **trophy** · scene3d — camera azimuth 71.49° → 90°; camera elevation 9.26° → 10°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
7. **Focus reticle ring** · path — rotation 1040° → 1080°; opacity oscillates around 0.1
8. **Team icon** ×3 (1 moving) · icon — scale 0.8 → 1; opacity 0 → 1
9. **Logo badge** ×3 · circle — rotation 180° → 210°
10. **Seed label** ×3 (1 moving) · text “#1 SEED” — opacity 0 → 1
11. **Stat label** ×9 (3 moving) · text “ATTACK” — opacity 0 → 1
12. **Stat note** ×3 (1 moving) · text “fictional team · illustrative stats” — opacity 0 → 1
13. **Laser beam** ×10 · rect — rotation -16.7° → 9.39°; opacity 0.17 → 0.2
14. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 15.82 px → 27.24 px
15. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
16. **Edge ruler top** · path — x -19.87 px → -37.46 px
17. **Frame bracket top right** · path — scale 1.07 → 0.95; opacity 0.58 → 0.2
18. **Lens flare** ×3 · circle — x 874 px → 862 px; y 544 px → 543 px; opacity 0.04 → 0.08
19. **Frame bracket bottom right** · path — scale 1.03 → 0.93; opacity 0.46 → 0.12
20. **Dashed orbit ring** · path — rotation -312° → -324°; opacity 0.12 → 0.15
21. **Horizon glow** · rect — opacity 0.22 → 0.44
22. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.1
23. **Floor grid line** ×12 · rect — y 708 px → 712 px
24. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.49 → 0.42
25. **Music** — Synthwave neon, main section at 100 bpm, beats 11–12 of the section
26. **Sound effects** — whoosh @26s, land @26.5s

#### 00:27–00:28 · scene 3 “The contenders” (local 7–8 s) · 91 layers animating in 22 families

1. **Stat bar** ×9 (3 moving) · rect — width 2 px → 302 px
2. **Floating spark** ×40 · circle — y 271 px → 39.9 px; opacity 0.52 → 0.77
3. **Scan line** · rect — y 540 px → 680 px
4. **trophy** · scene3d — camera azimuth 90° → 109°; camera elevation 10° → 10.74°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 1080° → 1120°; opacity 0.15 → 0.36
6. **Logo badge** ×3 · circle — rotation 210° → 240°
7. **Laser beam** ×10 · rect — rotation -8.38° → 16.75°; opacity 0.22 → 0.12
8. **Signal meter bar** ×5 · rect — y 1023 px → 1033 px; height 26.79 px → 17.04 px
9. **Frame bracket bottom right** · path — scale 0.93 → 1.05; opacity 0.12 → 0.51
10. **Dashed orbit ring** · path — rotation -324° → -336°; opacity 0.15 → 0.23
11. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.25 → 0.58
12. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.42 → 0.13
13. **Lens flare** ×3 · circle — x oscillates around 810 px; y 533 px → 528 px; opacity 0.06 → 0.02
14. **Horizon glow** · rect — opacity 0.44 → 0.26
15. **Floor grid line** ×12 · rect — y 712 px → 716 px
16. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.2 → 0.3
17. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.84
18. **Edge ruler top** · path — x -37.46 px → -40 px
19. **Edge ruler bottom** · path — x -2.54 px → 0 px
20. **Focus reticle pulse** · circle — scale 1.44 → 1.52
21. **Timecode readout** · counter — draw progress 0.5 → 0.57
22. **Progress rail** · line — draw progress 0.44 → 0.48
23. **Music** — Synthwave neon, main section at 100 bpm, beats 12–13 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:28–00:29 · scene 3 “The contenders” (local 8–9 s) · 90 layers animating in 23 families

1. **Team card PIXEL STORM** · group — y 1100 px → 229 px; rotation 8° → 0.3°; opacity 0 → 1
2. **Floating spark** ×40 · circle — y 39.9 px → -126 px; opacity 0.77 → 0.47
3. **Scan line** · rect — y 680 px → 820 px
4. **trophy** · scene3d — camera azimuth 109° → 122°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 1120° → 1160°; opacity oscillates around 0.4
6. **Edge ruler bottom** · path — x 0 px → -37.55 px
7. **Edge ruler top** · path — x -40 px → -2.45 px
8. **Logo badge** ×4 · circle — rotation 240° → 270°
9. **Laser beam** ×10 · rect — rotation 21.25° → 0.89°; opacity 0.14 → 0.21
10. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 17.04 px → 27.8 px
11. **Lens flare** ×2 · circle — x 862 px → 874 px; y 538 px → 530 px; opacity 0.08 → 0.04
12. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.13 → 0.54
13. **Frame bracket bottom left** · path — scale 1.07 → 0.95; opacity 0.58 → 0.18
14. **Team icon** ×4 (1 moving) · icon — scale 0.8 → 0.88; opacity 0 → 0.42
15. **Dashed orbit ring** · path — rotation -336° → -348°; opacity 0.23 → 0.3
16. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.3 → 0.57
17. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.8
18. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.51 → 0.39
19. **Floor grid line** ×12 · rect — y 716 px → 720 px
20. **Timecode readout** · counter — draw progress 0.57 → 0.64
21. **Focus reticle pulse** · circle — scale 1.52 → 1.59
22. **Horizon glow** · rect — opacity 0.26 → 0.19
23. **Progress rail** · line — draw progress 0.48 → 0.51
24. **Music** — Synthwave neon, main section at 100 bpm, beats 14–15 of the section
25. **Sound effects** — whoosh @28.6s

#### 00:29–00:30 · scene 3 “The contenders” (local 9–10 s) · 100 layers animating in 28 families

1. **Stat bar** ×12 (3 moving) · rect — width 2 px → 277 px; opacity 0 → 1
2. **Scan line** · rect — y 820 px → 960 px
3. **Floating spark** ×40 · circle — y -126 px → -236 px; opacity 0.47 → 0.63
4. **Team card PIXEL STORM** · group — y 229 px → 300 px
5. **Team name** ×4 (1 moving) · text “VOLT WOLVES” — y 254 px → 222 px; opacity 0 → 1
6. **trophy** · scene3d — camera azimuth 122° → 131°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
7. **Focus reticle ring** · path — rotation 1160° → 1200°; opacity 0.35 → 0.14
8. **Lens flare** ×3 · circle — x 824 px → 847 px; y 520 px → 510 px; opacity 0.02 → 0.06
9. **Seed label** ×4 (1 moving) · text “#1 SEED” — opacity 0 → 1
10. **Stat label** ×12 (3 moving) · text “ATTACK” — opacity 0 → 1
11. **Stat note** ×4 (1 moving) · text “fictional team · illustrative stats” — opacity 0 → 1
12. **Logo badge** ×4 · circle — rotation 270° → 300°
13. **Laser beam** ×10 · rect — rotation 18.09° → -6.3°; opacity 0.21 → 0.15
14. **Team icon** ×4 (1 moving) · icon — scale 0.88 → 1; opacity 0.42 → 1
15. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 27.8 px → 17.7 px
16. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
17. **Edge ruler top** · path — x -2.45 px → -19.78 px
18. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.57 → 0.15
19. **Dashed orbit ring** · path — rotation -348° → -360°
20. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
21. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.54 → 0.35
22. **Horizon glow** · rect — opacity 0.19 → 0.43
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.77
24. **Frame bracket bottom left** · path — scale 0.95 → 0.99; opacity 0.18 → 0.32
25. **Music** — Synthwave neon, main section at 100 bpm, beats 16–17 of the section
26. **Sound effects** — land @29.1s

#### 00:30–00:31 · scene 3 “The contenders” (local 10–11 s) · 91 layers animating in 21 families

1. **Scan line** · rect — y 960 px → 20.03 px
2. **Floating spark** ×40 · circle — y -160 px → -227 px; opacity 0.71 → 0.44
3. **Stat bar** ×12 (3 moving) · rect — width 194 px → 256 px
4. **trophy** · scene3d — camera azimuth 131° → 136°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Lens flare** ×3 · circle — x 872 px → 902 px; y 515 px → 504 px; opacity 0.02 → 0.07
6. **Focus reticle ring** · path — rotation 1200° → 1240°; opacity 0.14 → 0.16
7. **Logo badge** ×4 · circle — rotation 300° → 330°
8. **Laser beam** ×10 · rect — rotation 1.53° → -19.92°; opacity 0.22 → 0.14
9. **Signal meter bar** ×5 · rect — y 1035 px → 1026 px; height 14.68 px → 24.03 px
10. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
11. **Edge ruler top** · path — x -19.78 px → -37.44 px
12. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
13. **Dashed orbit ring** · path — rotation -360° → -372°; opacity 0.31 → 0.26
14. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.32 → 0.56
15. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.15 → 0.37
16. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.35 → 0.16
17. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.77
18. **Horizon glow** · rect — opacity 0.43 → 0.3
19. **Timecode readout** · counter — draw progress 0.71 → 0.79
20. **Focus reticle pulse** · circle — scale 1.65 → 1.7
21. **Floor grid line** ×12 · rect — y 722 px → 723 px
22. **Music** — Synthwave neon, main section at 100 bpm, beats 17–18 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:31–00:32 · scene 3 “The contenders” (local 11–12 s) · 88 layers animating in 20 families

1. **Scan line** · rect — y 20.03 px → 160 px
2. **Floating spark** ×40 · circle — y -304 px → -338 px; opacity 0.75 → 0.35
3. **Focus reticle ring** · path — rotation 1240° → 1280°; opacity 0.16 → 0.37
4. **Lens flare** ×3 · circle — x 927 px → 959 px; y 509 px → 497 px; opacity 0.03 → 0.08
5. **trophy** · scene3d — camera azimuth 136° → 139°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
6. **Logo badge** ×4 · circle — rotation 330° → 360°
7. **Laser beam** ×10 · rect — rotation -11° → 15.62°; opacity 0.22 → 0.12
8. **Signal meter bar** ×5 · rect — y 1024 px → 1034 px; height 26.28 px → 15.88 px
9. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.56 → 0.13
10. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.16 → 0.58
11. **Dashed orbit ring** · path — rotation -372° → -384°; opacity 0.26 → 0.17
12. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.32
13. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.37 → 0.53
14. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.78
15. **Horizon glow** · rect — opacity 0.3 → 0.17
16. **Edge ruler top** · path — x -37.44 px → -40 px
17. **Edge ruler bottom** · path — x -2.56 px → 0 px
18. **Timecode readout** · counter — draw progress 0.79 → 0.86
19. **Focus reticle pulse** · circle — scale 1.7 → 1.74
20. **Floor grid line** ×12 · rect — y 723 px → 724 px
21. **Music** — Synthwave neon, main section at 100 bpm, beats 19–20 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:32–00:33 · scene 3 “The contenders” (local 12–13 s) · 76 layers animating in 19 families

1. **Scan line** · rect — y 160 px → 300 px
2. **trophy** · scene3d — camera azimuth 139° → 140°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
3. **Lens flare** ×3 · circle — x 909 px → 937 px; y 487 px → 476 px; opacity 0.07 → 0.02
4. **Focus reticle ring** · path — rotation 1280° → 1320°; opacity 0.37 → 0.33
5. **Edge ruler bottom** · path — x 0 px → -37.57 px
6. **Edge ruler top** · path — x -40 px → -2.43 px
7. **Logo badge** ×4 · circle — rotation 360° → 390°
8. **Signal meter bar** ×5 · rect — y 1026 px → 1041 px; height 23.51 px → 9.08 px
9. **Laser beam** ×10 · rect — rotation -15.36° → 7.83°; opacity 0.22 → 0.11
10. **Floating spark** ×40 · circle — y -338 px → -351 px; opacity 0.35 → 0.73
11. **Frame bracket top right** · path — scale 1.06 → 0.92; opacity 0.53 → 0.11
12. **Dashed orbit ring** · path — rotation -384° → -396°; opacity 0.17 → 0.12
13. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.58 → 0.27
14. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.13 → 0.4
15. **Horizon glow** · rect — opacity 0.17 → 0.41
16. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.79
17. **Frame bracket bottom right** · path — scale 0.99 → 0.94; opacity 0.32 → 0.17
18. **Timecode readout** · counter — draw progress 0.86 → 0.93
19. **Focus reticle pulse** · circle — scale 1.74 → 1.77
20. **Music** — Synthwave neon, main section at 100 bpm, beats 21–22 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:33–00:34 · scene 3 “The contenders” (local 13–14 s) · 76 layers animating in 19 families

1. **Scan line** · rect — y 300 px → 440 px
2. **Focus reticle ring** · path — rotation 1320° → 1360°; opacity 0.33 → 0.12
3. **trophy** · scene3d — 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Signal meter bar** ×5 · rect — y 1041 px → 1025 px; height 9.08 px → 25.32 px
5. **Lens flare** ×3 · circle — x 962 px → 984 px; y 481 px → 471 px; opacity 0.06 → 0.02
6. **Logo badge** ×4 · circle — rotation 390° → 420°
7. **Laser beam** ×10 · rect — rotation 18.65° → -6.67°; opacity 0.21 → 0.15
8. **Edge ruler bottom** · path — x -37.57 px → -20.22 px
9. **Edge ruler top** · path — x -2.43 px → -19.78 px
10. **Frame bracket bottom right** · path — scale 0.94 → 1.08; opacity 0.17 → 0.6
11. **Floating spark** ×40 · circle — y 65.77 px → 64.35 px; opacity 0.75 → 0.3
12. **Frame bracket top right** · path — scale 0.92 → 1.03; opacity 0.11 → 0.45
13. **Dashed orbit ring** · path — rotation -396° → -408°; opacity 0.12 → 0.15
14. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.81
15. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.4 → 0.52
16. **Frame bracket top left** · path — scale oscillates around 0.93; opacity 0.27 → 0.21
17. **Horizon glow** · rect — opacity 0.41 → 0.34
18. **Timecode readout** · counter — draw progress 0.93 → 1
19. **Focus reticle pulse** · circle — scale 1.77 → 1.79
20. **Music** — Synthwave neon, main section at 100 bpm, beats 22–23 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:34–00:35 · scene 4 “Versus” (local 0–1 s) · 76 layers animating in 22 families

1. **Finalist VOLT WOLVES** · group — x -700 px → 120 px; y 250 px → 259 px; opacity 0 → 1
2. **Finalist ORBIT KINGS** · group — x 2020 px → 1915 px; y 258 px → 251 px; opacity 0 → 1
3. **Scan line** · rect — y 440 px → 580 px
4. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
5. **Focus reticle ring** · path — rotation 1360° → 1400°; opacity 0.12 → 0.17
6. **Edge ruler bottom** · path — x 0 px → -37.51 px
7. **Edge ruler top** · path — x -40 px → -2.49 px
8. **Signal meter bar** ×5 · rect — y 1042 px → 1027 px; height 8.06 px → 23.41 px
9. **Laser beam** ×10 · rect — rotation 16.96° → -8.47°; opacity 0.2 → 0.16
10. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
11. **Lens flare** ×2 · circle — x 1009 px → 1019 px; y 476 px → 469 px; opacity 0.05 → 0.01
12. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.52 → 0.11
13. **Floating spark** ×40 · circle — y 1037 px → 1034 px; opacity 0.3 → 0.74
14. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.21 → 0.59
15. **Dashed orbit ring** · path — rotation -408° → -420°; opacity 0.15 → 0.23
16. **Frame bracket bottom right** · path — scale 1.08 → 0.96; opacity 0.6 → 0.24
17. **Horizon glow** · rect — opacity 0.3 → 0.43
18. **Aura** ×2 · circle — scale 1 → 0.96; opacity 0.12 → 0.06
19. **Timecode readout** · counter — draw progress 0 → 0.1
20. **Camera rig** · group — scale 1.1 → 1.01
21. **Frame bracket top right** · path — scale oscillates around 1.07; opacity 0.45 → 0.47
22. **Focus reticle pulse** · circle — scale 1.8 → 1.74
23. **Music** — Synthwave neon, main section at 100 bpm, beats 24–25 of the section
24. **Sound effects** — land @34.6s

#### 00:35–00:36 · scene 4 “Versus” (local 1–2 s) · 78 layers animating in 23 families

1. **Finalist ORBIT KINGS** · group — x 1915 px → 1180 px; y 251 px → 241 px
2. **Scan line** · rect — y 580 px → 720 px
3. **VS mark** · text “VS” — scale 3 → 1; opacity 0 → 1
4. **Focus reticle ring** · path — rotation 1400° → 1440°; opacity 0.17 → 0.38
5. **Floating spark** ×40 · circle — y 891 px → 866 px; opacity 0.39 → 0.77
6. **Laser beam** ×10 · rect — rotation 10.36° → -13.23°; opacity 0.13 → 0.21
7. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 29.12 px → 18.32 px
8. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
9. **Edge ruler top** · path — x -2.49 px → -19.96 px
10. **Lightning bolt** · path — scale 0.7 → 1.1; opacity 0 → 0.15
11. **Finalist VOLT WOLVES** · group — y 259 px → 243 px
12. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.59 → 0.2
13. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.11 → 0.47
14. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.47 → 0.11
15. **Dashed orbit ring** · path — rotation -420° → -432°; opacity 0.23 → 0.3
16. **Horizon glow** · rect — opacity 0.43 → 0.19
17. **Lens flare** ×3 · circle — x 994 px → 992 px; y 464 px → 460 px; opacity 0.02 → 0.06
18. **Aura** ×2 · circle — scale 0.96 → 1.05; opacity 0.06 → 0.19
19. **Camera rig** · group — x oscillates around 3.86 px; y oscillates around -2.57 px
20. **Frame bracket bottom right** · path — scale oscillates around 0.93; opacity oscillates around 0.12
21. **Timecode readout** · counter — draw progress 0.1 → 0.2
22. **Focus reticle pulse** · circle — scale 1.74 → 1.69
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.74 → 0.78
24. **Music** — Synthwave neon, main section at 100 bpm, beats 26–27 of the section
25. **Sound effects** — land @35.1s, logoHit @35.6s, glitch @35.6s

#### 00:36–00:37 · scene 4 “Versus” (local 2–3 s) · 79 layers animating in 23 families

1. **Energy beam** ×2 · rect — x 1920 px → 1515 px; width 0 px → 405 px; opacity 0 → 0.82
2. **Scan line** · rect — y 720 px → 860 px
3. **Floating spark** ×40 · circle — y 866 px → 798 px; opacity 0.77 → 0.6
4. **Lightning bolt** ×2 · path — scale 0.7 → 1.1; opacity oscillates around 1
5. **Focus reticle ring** · path — rotation 1440° → 1480°; opacity 0.38 → 0.32
6. **Laser beam** ×10 · rect — rotation -3.86° → 19.82°; opacity oscillates around 0.22
7. **Signal meter bar** ×5 (4 moving) · rect — y 1025 px → 1035 px; height 25.21 px → 14.64 px
8. **Edge ruler top** · path — x -19.96 px → -37.48 px
9. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
10. **Finalist ORBIT KINGS** · group — y 241 px → 256 px
11. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.11 → 0.51
12. **Lens flare** ×3 · circle — x 1017 px → 1003 px; opacity 0.02 → 0.07
13. **Frame bracket bottom right** · path — scale 0.97 → 1.07; opacity 0.24 → 0.58
14. **Dashed orbit ring** · path — rotation -432° → -444°
15. **Aura** ×2 · circle — scale 1.05 → 0.97; opacity 0.19 → 0.08
16. **Finalist VOLT WOLVES** · group — y 243 px → 247 px
17. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
18. **Timecode readout** · counter — draw progress 0.2 → 0.3
19. **Horizon glow** · rect — opacity 0.19 → 0.26
20. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity 0.47 → 0.45
21. **Focus reticle pulse** · circle — scale 1.69 → 1.62
22. **Camera rig** · group — scale 1 → 1.04
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.81
24. **Music** — Synthwave neon, main section at 100 bpm, beats 27–28 of the section
25. **Sound effects** — glitch @36.5s

#### 00:37–00:38 · scene 4 “Versus” (local 3–4 s) · 116 layers animating in 26 families

1. **Energy beam** ×2 · rect — x 1515 px → 960 px; width 405 px → 960 px; opacity oscillates around 0.72
2. **Clash spark** ×24 · circle — x 950 px → 1397 px; y 480 px → 639 px; opacity 0 → 0.15
3. **Scan line** · rect — y 860 px → 1000 px
4. **Floating spark** ×40 · circle — y 863 px → 733 px; opacity 0.59 → 0.76
5. **Focus reticle ring** · path — rotation 1480° → 1520°; opacity 0.32 → 0.12
6. **Lens flare** ×3 · circle — x 953 px → 929 px; y 454 px → 457 px; opacity 0.08 → 0.03
7. **Laser beam** ×10 · rect — rotation -15.92° → 8.29°; opacity 0.22 → 0.13
8. **Signal meter bar** ×5 · rect — y 1033 px → 1023 px; height 16.88 px → 27.43 px
9. **Lightning bolt** · path — scale 0.7 → 1.1; opacity oscillates around 0.2
10. **Frame bracket bottom right** · path — scale 1.07 → 0.95; opacity 0.58 → 0.19
11. **Dashed orbit ring** · path — rotation -444° → -456°; opacity 0.31 → 0.25
12. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.45 → 0.12
13. **Finalist VOLT WOLVES** · group — y 247 px → 260 px
14. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.29 → 0.57
15. **Camera rig** · group — x oscillates around -6.17 px; y oscillates around 3.38 px; scale 1.04 → 1
16. **Horizon glow** · rect — opacity 0.26 → 0.44
17. **Aura** ×2 · circle — scale oscillates around 1.05; opacity oscillates around 0.19
18. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.51 → 0.4
19. **Timecode readout** · counter — draw progress 0.3 → 0.4
20. **Edge ruler bottom** · path — x -2.52 px → 0 px
21. **Edge ruler top** · path — x -37.48 px → -40 px
22. **Finalist ORBIT KINGS** · group — y 256 px → 254 px
23. **Focus reticle pulse** · circle — scale 1.62 → 1.55
24. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.81 → 0.85
25. **Music** — silence (hard stop / breath)
26. **Sound effects** — explosion @37.2s, glitch @37.4s

#### 00:38–00:39 · scene 4 “Versus” (local 4–5 s) · 115 layers animating in 25 families

1. **Scan line** · rect — y 1000 px → 60 px
2. **Floating spark** ×40 · circle — y 666 px → 449 px; opacity 0.51 → 0.77
3. **Final caption** · text “BEST OF FIVE · WINNER TAKES THE CUP” — y 892 px → 860 px; opacity 0 → 1
4. **Focus reticle ring** · path — rotation 1520° → 1560°; opacity 0.12 → 0.19
5. **Lens flare** ×3 · circle — x 954 px → 924 px; y 462 px → 469 px; opacity 0.07 → 0.03
6. **Edge ruler bottom** · path — x 0 px → -37.53 px
7. **Edge ruler top** · path — x -40 px → -2.47 px
8. **Laser beam** ×10 · rect — rotation 13.43° → -13.28°; opacity 0.2 → 0.16
9. **Signal meter bar** ×5 · rect — y 1035 px → 1022 px; height 14.61 px → 28.03 px
10. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.57 → 0.16
11. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.12 → 0.52
12. **Finalist VOLT WOLVES** · group — y 260 px → 245 px
13. **Dashed orbit ring** · path — rotation -456° → -468°; opacity 0.25 → 0.17
14. **Finalist ORBIT KINGS** · group — y 254 px → 240 px
15. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.4 → 0.14
16. **Clash spark** ×24 · circle — x 1397 px → 1400 px; y 639 px → 640 px; opacity 0.15 → 0
17. **Horizon glow** · rect — opacity 0.44 → 0.22
18. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.19 → 0.31
19. **Aura** ×2 · circle — scale 0.98 → 1.05; opacity 0.1 → 0.18
20. **Timecode readout** · counter — draw progress 0.4 → 0.5
21. **Focus reticle pulse** · circle — scale 1.55 → 1.48
22. **Floor grid line** ×12 · rect — y 702 px → 703 px
23. **Progress rail** · line — draw progress 0.59 → 0.63
24. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.85 → 0.88
25. **Music** — Synthwave neon, build section at 100 bpm, beats 1–2 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:39–00:40 · scene 4 “Versus” (local 5–6 s) · 90 layers animating in 23 families

1. **Floating spark** ×40 · circle — y 449 px → 232 px; opacity 0.77 → 0.48
2. **Scan line** · rect — y 60 px → 200 px
3. **Focus reticle ring** · path — rotation 1560° → 1600°; opacity 0.19 → 0.38
4. **Lens flare** ×3 · circle — x 949 px → 917 px; y 474 px → 483 px; opacity 0.06 → 0.02
5. **Laser beam** ×10 · rect — rotation 15.22° → -10.42°; opacity 0.13 → 0.22
6. **Signal meter bar** ×5 · rect — y 1022 px → 1035 px; height 28.03 px → 15.31 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket top right** · path — scale 0.93 → 1.06; opacity 0.14 → 0.55
10. **Finalist ORBIT KINGS** · group — y 240 px → 254 px
11. **Dashed orbit ring** · path — rotation -468° → -480°; opacity 0.17 → 0.12
12. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.31 → 0.56
13. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.16 → 0.36
14. **Aura** ×2 · circle — scale 1.05 → 0.95; opacity 0.18 → 0.06
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.52 → 0.38
16. **Finalist VOLT WOLVES** · group — y oscillates around 240 px
17. **Timecode readout** · counter — draw progress 0.5 → 0.6
18. **Focus reticle pulse** · circle — scale 1.48 → 1.4
19. **Horizon glow** · rect — opacity oscillates around 0.15
20. **Energy beam** ×2 · rect — opacity 0.8 → 0.74
21. **Floor grid line** ×12 · rect — y 703 px → 704 px
22. **Progress rail** · line — draw progress 0.63 → 0.67
23. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
24. **Music** — Synthwave neon, build section at 100 bpm, beats 2–3 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:40–00:41 · scene 4 “Versus” (local 6–7 s) · 90 layers animating in 23 families

1. **Scan line** · rect — y 200 px → 340 px
2. **Floating spark** ×40 · circle — y 232 px → 99.75 px; opacity 0.48 → 0.63
3. **Focus reticle ring** · path — rotation 1600° → 1640°; opacity 0.38 → 0.3
4. **Lens flare** ×3 · circle — x 867 px → 839 px; y 473 px → 483 px; opacity 0.04 → 0.08
5. **Laser beam** ×10 · rect — rotation 9.18° → -15.37°; opacity 0.13 → 0.22
6. **Signal meter bar** ×5 · rect — y 1035 px → 1024 px; height 15.31 px → 25.72 px
7. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
8. **Edge ruler top** · path — x -19.87 px → -37.46 px
9. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.56 → 0.14
10. **Finalist VOLT WOLVES** · group — y 245 px → 260 px
11. **Dashed orbit ring** · path — rotation -480° → -492°; opacity 0.12 → 0.15
12. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.38 → 0.15
13. **Frame bracket top right** · path — scale 1.06 → 0.99; opacity 0.55 → 0.33
14. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.36 → 0.54
15. **Horizon glow** · rect — opacity 0.22 → 0.44
16. **Aura** ×2 · circle — scale 0.95 → 1.02; opacity 0.06 → 0.14
17. **Timecode readout** · counter — draw progress 0.6 → 0.7
18. **Focus reticle pulse** · circle — scale 1.4 → 1.32
19. **Finalist ORBIT KINGS** · group — y 254 px → 256 px
20. **Energy beam** ×2 · rect — opacity 0.74 → 0.71
21. **Floor grid line** ×12 · rect — y 1044 px → 1045 px
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.91 → 0.94
23. **Progress rail** · line — draw progress 0.67 → 0.69
24. **Music** — Synthwave neon, build section at 100 bpm, beats 4–5 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:41–00:42 · scene 4 “Versus” (local 7–8 s) · 78 layers animating in 22 families

1. **Scan line** · rect — y 340 px → 480 px
2. **Floating spark** ×40 · circle — y 172 px → 105 px; opacity 0.71 → 0.43
3. **Focus reticle ring** · path — rotation 1640° → 1680°; opacity 0.3 → 0.11
4. **Lens flare** ×3 · circle — x 889 px → 869 px; y 493 px → 505 px; opacity 0.02 → 0.06
5. **Laser beam** ×10 · rect — rotation -21.29° → -1.91°; opacity 0.13 → 0.21
6. **Signal meter bar** ×5 · rect — y 1033 px → 1024 px; height 17.29 px → 26.21 px
7. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.15 → 0.57
8. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.54 → 0.12
9. **Finalist ORBIT KINGS** · group — y 256 px → 241 px
10. **Dashed orbit ring** · path — rotation -492° → -504°; opacity 0.15 → 0.23
11. **Finalist VOLT WOLVES** · group — y 260 px → 247 px
12. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.14 → 0.38
13. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.33 → 0.17
14. **Horizon glow** · rect — opacity 0.44 → 0.26
15. **Aura** ×2 · circle — scale oscillates around 0.95; opacity oscillates around 0.05
16. **Energy beam** ×2 · rect — opacity oscillates around 0.84
17. **Camera rig** · group — x oscillates around 1.58 px; y oscillates around -2.1 px
18. **Timecode readout** · counter — draw progress 0.7 → 0.8
19. **Focus reticle pulse** · circle — scale 1.32 → 1.23
20. **Edge ruler top** · path — x -37.46 px → -40 px
21. **Edge ruler bottom** · path — x -2.54 px → 0 px
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.94 → 0.96
23. **Music** — Synthwave neon, build section at 100 bpm, beats 6–7 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:42–00:43 · scene 4 “Versus” (local 8–9 s) · 77 layers animating in 21 families

1. **Scan line** · rect — y 480 px → 620 px
2. **Focus reticle ring** · path — rotation 1680° → 1720°; opacity 0.11 → 0.2
3. **Edge ruler bottom** · path — x 0 px → -37.55 px
4. **Edge ruler top** · path — x -40 px → -2.45 px
5. **Floating spark** ×40 · circle — y 32.05 px → 7.11 px; opacity 0.76 → 0.35
6. **Laser beam** ×10 · rect — rotation -19.82° → 1.8°; opacity 0.12 → 0.21
7. **Signal meter bar** ×5 · rect — y 1028 px → 1039 px; height 22.19 px → 11 px
8. **Lens flare** ×3 · circle — x 819 px → 810 px; y 495 px → 507 px; opacity 0.08 → 0.04
9. **Frame bracket top right** · path — scale 0.94 → 1.08; opacity 0.17 → 0.59
10. **Dashed orbit ring** · path — rotation -504° → -516°; opacity 0.23 → 0.3
11. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.12 → 0.43
12. **Finalist ORBIT KINGS** · group — y 241 px → 251 px
13. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.57 → 0.3
14. **Aura** ×2 · circle — scale 1.03 → 0.94; opacity 0.16 → 0.04
15. **Frame bracket bottom right** · path — scale 1.01 → 1.06; opacity 0.38 → 0.52
16. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.8
17. **Finalist VOLT WOLVES** · group — y 247 px → 243 px
18. **Timecode readout** · counter — draw progress 0.8 → 0.9
19. **Focus reticle pulse** · circle — scale 1.23 → 1.14
20. **Horizon glow** · rect — opacity 0.26 → 0.19
21. **Energy beam** ×2 · rect — opacity 0.72 → 0.77
22. **Music** — Synthwave neon, build section at 100 bpm, beats 7–8 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:43–00:44 · scene 4 “Versus” (local 9–10 s) · 77 layers animating in 21 families

1. **Scan line** · rect — y 620 px → 760 px
2. **Focus reticle ring** · path — rotation 1720° → 1760°; opacity 0.2 → 0.39
3. **Laser beam** ×10 · rect — rotation 6.84° → -18.6°; opacity 0.11 → 0.22
4. **Signal meter bar** ×5 · rect — y 1039 px → 1025 px; height 11 px → 24.93 px
5. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
6. **Edge ruler top** · path — x -2.45 px → -19.87 px
7. **Frame bracket bottom right** · path — scale 1.06 → 0.92; opacity 0.52 → 0.1
8. **Finalist VOLT WOLVES** · group — y 243 px → 259 px
9. **Lens flare** ×3 · circle — x 835 px → 839 px; y 512 px → 523 px; opacity 0.08 → 0.04
10. **Floating spark** ×40 · circle — y 7.11 px → 3.54 px; opacity 0.35 → 0.73
11. **Frame bracket top right** · path — scale 1.08 → 0.97; opacity 0.59 → 0.25
12. **Dashed orbit ring** · path — rotation -516° → -528°
13. **Horizon glow** · rect — opacity 0.19 → 0.44
14. **Aura** ×2 · circle — scale 0.94 → 1.05; opacity 0.04 → 0.18
15. **Finalist ORBIT KINGS** · group — y 251 px → 258 px
16. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.77
17. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.3 → 0.18
18. **Timecode readout** · counter — draw progress 0.9 → 1
19. **Frame bracket top left** · path — scale oscillates around 1.07; opacity 0.43 → 0.49
20. **Focus reticle pulse** · circle — scale 1.14 → 1.04
21. **Energy beam** ×2 · rect — opacity 0.77 → 0.86
22. **Music** — Synthwave neon, build section at 100 bpm, beats 9–10 of the section
23. **Sound effects** — whooshUp @43.6s

#### 00:44–00:45 · scene 5 “Title drop” (local 0–1 s) · 77 layers animating in 23 families

1. **console crt** · rect — y 199 px → 0 px; height 2 px → 400 px; opacity oscillates around 0.24
2. **Scan line** · rect — y 760 px → 900 px
3. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
4. **Focus reticle ring** · path — rotation 1760° → 1800°; opacity 0.39 → 0.29
5. **Edge ruler bottom** · path — x 0 px → -37.51 px
6. **Edge ruler top** · path — x -40 px → -2.49 px
7. **Signal meter bar** ×5 · rect — y 1020 px → 1037 px; height 29.64 px → 13.09 px
8. **Laser beam** ×10 · rect — rotation 13.73° → -12.43°; opacity oscillates around 0.11
9. **Lens flare** ×3 · circle — x 864 px → 880 px; y 528 px → 536 px; opacity 0.07 → 0.03
10. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
11. **console led** · circle — shadow blur 0 px → 12 px; fill #5a1030 → #ff2d55
12. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.18 → 0.59
13. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.49 → 0.11
14. **Floating spark** ×40 · circle — y 1037 px → 1034 px; opacity 0.76 → 0.36
15. **Frame bracket bottom right** · path — scale 0.92 → 1.04; opacity 0.1 → 0.46
16. **Dashed orbit ring** · path — rotation -528° → -540°; opacity 0.32 → 0.25
17. **bg rays** · path — rotation 440° → 450°; scale 1.05 → 1
18. **Camera rig** · group — scale 1.3 → 1
19. **Device** · group — y 0 px → 2.34 px; rotation 0.82° → -1.25°
20. **Horizon glow** · rect — opacity 0.3 → 0.43
21. **Timecode readout** · counter — draw progress 0 → 0.1
22. **Frame bracket top right** · path — scale oscillates around 0.93; opacity 0.25 → 0.23
23. **Focus reticle pulse** · circle — scale 1.04 → 1.08
24. **Music** — Synthwave neon, drop section at 100 bpm, beats 1–2 of the section
25. **Sound effects** — powerOn @44.35s

#### 00:45–00:46 · scene 5 “Title drop” (local 1–2 s) · 287 layers animating in 28 families

1. **title b** ×165 · rect — x 1004 px → 442 px; y 162 px → 883 px; rotation 158° → 355°; scale 0.45 → 0.85
2. **boom frag** ×26 · rect — x 1237 px → 1479 px; y 556 px → 1284 px; rotation 0° → 458°; scale 1 → 0.36
3. **boom spark** ×16 · rect — x 950 px → 160 px; y 300 px → 630 px; opacity oscillates around 1
4. **3D pixel cubes** · scene3d — x 15.19 px → 0 px; y oscillates around -222 px; opacity 0 → 1; 3D: cube0: x 0.27→-3.23, y -0.06→-4.71, z 0→2.38; cube1: x 0.21→-2.31, y 0.18→2.71, z 0→4.64; cube2: x 0.11→0.55, y -0.21→-3.19, z 0→4.07; cube3: x 0.01→-2.58, y -0.21→-2.82, z 0→1.2
5. **boom ring** ×2 · circle — scale 0.25 → 3.4; opacity oscillates around 1; stroke 36 px → 3 px
6. **Scan line** · rect — y 900 px → 1040 px
7. **boom glowY** · circle — scale 0.3 → 3.2; opacity oscillates around 0.85
8. **boom core** · circle — scale 0.5 → 2.4; opacity oscillates around 0.75
9. **Focus reticle ring** · path — rotation 1800° → 1840°; opacity 0.29 → 0.11
10. **Device** · group — y 2.34 px → -4.52 px; rotation -1.25° → 0.92°; scale 1 → 1.07; opacity 1 → 0
11. **Floating spark** ×40 · circle — y 891 px → 866 px; opacity 0.7 → 0.38
12. **Lens flare** ×3 · circle — x 830 px → 855 px; y 526 px → 532 px; opacity 0.03 → 0.07
13. **Laser beam** ×10 · rect — rotation -15.79° → 10.86°; opacity 0.14 → 0.21
14. **Signal meter bar** ×5 · rect — y 1037 px → 1023 px; height 13.09 px → 27.11 px
15. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
16. **Edge ruler top** · path — x -2.49 px → -19.96 px
17. **bg rays** · path — x oscillates around -338 px; y oscillates around -755 px; rotation 450° → 460°
18. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.11 → 0.5
19. **Dashed orbit ring** · path — rotation -540° → -552°; opacity 0.25 → 0.17
20. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.59 → 0.23
21. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.23 → 0.59
22. **Camera rig** · group — x oscillates around 3.07 px; y oscillates around 9 px
23. **Horizon glow** · rect — opacity 0.43 → 0.19
24. **boom flash** · rect — opacity oscillates around 0.22
25. **Music** — Synthwave neon, drop section at 100 bpm, beats 2–3 of the section
26. **Sound effects** — explosion @45.4s, arpRiser @45.95s

#### 00:46–00:47 · scene 5 “Title drop” (local 2–3 s) · 278 layers animating in 24 families

1. **title b** ×165 · rect — x 492 px → 1404 px; y 80.08 px → 751 px; rotation -355° → -0.5°; scale 0.85 → 1.14
2. **Scan line** · rect — y 1040 px → 100 px
3. **3D pixel cubes** · scene3d — opacity 1 → 0; 3D: cube0: x -3.23→-3.26, y -4.71→-4.74, z 2.38→2.4; cube2: y -3.19→-3.23, z 4.07→4.12, rotationX -16.45→-16.64; cube3: x -2.58→-2.61, y -2.82→-2.85, z 1.2→1.21; cube5: y -7.11→-7.31, z 4.93→5.06, rotationX 316.85→325.41
4. **boom frag** ×26 · rect — x 1274 px → 1289 px; y 1024 px → 1063 px; rotation -86.23° → -91.39°; scale 0.5 → 0.35
5. **Floating spark** ×40 · circle — y 866 px → 798 px; opacity 0.38 → 0.76
6. **title glow** · group — shadow blur 0 px → 76.14 px
7. **Focus reticle ring** · path — rotation 1840° → 1880°; opacity 0.11 → 0.22
8. **Lens flare** ×3 · circle — x 880 px → 911 px; y 537 px → 539 px; opacity 0.04 → 0.08
9. **title ring** · circle — scale 0.6 → 0.72; opacity 0 → 0.9
10. **Laser beam** ×10 · rect — rotation 10.38° → -13.14°; opacity 0.12 → 0.22
11. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 28.69 px → 17.88 px
12. **Edge ruler top** · path — x -19.96 px → -37.48 px
13. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
14. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.59 → 0.19
15. **Frame bracket bottom right** · path — scale 1.03 → 0.93; opacity 0.46 → 0.12
16. **Dashed orbit ring** · path — rotation -552° → -564°; opacity 0.17 → 0.12
17. **bg rays** · path — rotation 460° → 470°
18. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.5 → 0.41
19. **Timecode readout** · counter — draw progress 0.2 → 0.3
20. **Focus reticle pulse** · circle — scale 1.15 → 1.25
21. **Horizon glow** · rect — opacity 0.19 → 0.26
22. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity 0.23 → 0.26
23. **Floor grid line** ×12 · rect — y 1041 px → 1042 px
24. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.81
25. **Music** — Synthwave neon, drop section at 100 bpm, beats 4–5 of the section
26. **Sound effects** — drumFill @46.05s, whooshUp @46.35s, tick @46.83s, tick @46.83s, tick @46.84s, tick @46.84s, tick @46.84s, tick @46.85s, tick @46.85s, tick @46.85s, tick @46.86s, tick @46.86s, tick @46.87s, tick @46.87s, tick @46.87s, tick @46.87s, tick @46.87s, tick @46.87s, tick @46.88s, tick @46.88s, tick @46.88s, tick @46.88s, tick @46.88s, tick @46.88s, tick @46.89s, tick @46.89s, tick @46.89s, tick @46.89s, tick @46.89s, tick @46.89s, tick @46.89s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.9s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.91s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.92s, tick @46.93s, tick @46.93s, tick @46.93s, tick @46.93s, tick @46.93s, tick @46.93s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.94s, tick @46.95s, tick @46.95s, tick @46.95s, tick @46.95s, tick @46.95s, tick @46.95s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.96s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.97s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.98s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @46.99s, tick @47s, tick @47s, tick @47s, tick @47s, tick @47s

#### 00:47–00:48 · scene 5 “Title drop” (local 3–4 s) · 157 layers animating in 25 families

1. **title bit** ×15 · rect — y 622 px → 412 px; opacity oscillates around 0.93
2. **title tw** ×12 · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
3. **Scan line** · rect — y 100 px → 240 px
4. **Floating spark** ×40 · circle — y 798 px → 666 px; opacity 0.76 → 0.6
5. **title ring** · circle — scale 0.72 → 1.5; opacity 0.9 → 0; stroke 21.99 px → 2 px
6. **Focus reticle ring** · path — rotation 1880° → 1920°; opacity 0.22 → 0.39
7. **Lens flare** ×3 · circle — x 936 px → 967 px; y 544 px → 543 px; opacity 0.04 → 0.08
8. **title glow** · group — shadow blur 76.14 px → 52 px
9. **Laser beam** ×10 · rect — rotation 20.91° → -0.7°; opacity 0.16 → 0.19
10. **title b** ×165 (44 moving) · rect — x 1462 px → 1472 px; y 574 px → 571 px; rotation -0.61° → 0°; scale 1.17 → 1
11. **Frame bracket bottom right** · path — scale 0.93 → 1.05; opacity 0.12 → 0.52
12. **Dashed orbit ring** · path — rotation -564° → -576°; opacity 0.12 → 0.15
13. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.26 → 0.58
14. **Signal meter bar** ×5 (4 moving) · rect — y 1026 px → 1031 px; height 24.11 px → 18.53 px
15. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.41 → 0.13
16. **bg rays** · path — rotation 470° → 480°
17. **Horizon glow** · rect — opacity 0.26 → 0.44
18. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.19 → 0.3
19. **Timecode readout** · counter — draw progress 0.3 → 0.4
20. **Focus reticle pulse** · circle — scale 1.25 → 1.34
21. **Edge ruler bottom** · path — x -2.52 px → 0 px
22. **Edge ruler top** · path — x -37.48 px → -40 px
23. **Floor grid line** ×12 · rect — y 702 px → 704 px
24. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.81 → 0.85
25. **Music** — Synthwave neon, drop section at 100 bpm, beats 6–7 of the section
26. **Sound effects** — tick @47s, tick @47s, tick @47s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.01s, tick @47.02s, tick @47.02s, tick @47.02s, tick @47.02s, tick @47.02s, tick @47.02s, tick @47.02s, tick @47.03s, tick @47.03s, tick @47.03s, tick @47.03s, tick @47.03s, logoHit @47.03s, tick @47.04s, tick @47.04s, tick @47.04s, tick @47.04s, tick @47.05s, tick @47.05s, chime @47.05s, tick @47.06s, tick @47.06s, hum @47.08s, chime @47.14s, chime @47.23s, chime @47.27s, chime @47.32s, chime @47.36s, chime @47.41s, chime @47.45s, chime @47.5s, chime @47.54s, chime @47.63s, chime @47.72s

#### 00:48–00:49 · scene 5 “Title drop” (local 4–5 s) · 88 layers animating in 22 families

1. **Floating spark** ×40 · circle — y 733 px → 518 px; opacity 0.58 → 0.76
2. **Scan line** · rect — y 240 px → 380 px
3. **title tw** ×12 (2 moving) · path — rotation 76.67° → 90°; scale 1.05 → 0
4. **Focus reticle ring** · path — rotation 1920° → 1960°; opacity 0.39 → 0.27
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Lens flare** ×3 · circle — x 942 px → 969 px; y 538 px → 533 px; opacity 0.08 → 0.05
8. **Laser beam** ×10 · rect — rotation -1.42° → 19.8°; opacity 0.22 → 0.13
9. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 16.21 px → 27.49 px
10. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.13 → 0.54
11. **Frame bracket bottom left** · path — scale 1.07 → 0.94; opacity 0.58 → 0.18
12. **Dashed orbit ring** · path — rotation -576° → -588°; opacity 0.15 → 0.23
13. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.3 → 0.56
14. **bg rays** · path — rotation 480° → 490°
15. **title bit** · rect — opacity 0.25 → 0
16. **Horizon glow** · rect — opacity 0.44 → 0.22
17. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.52 → 0.39
18. **Floor grid line** ×12 · rect — y 704 px → 708 px
19. **Timecode readout** · counter — draw progress 0.4 → 0.5
20. **Focus reticle pulse** · circle — scale 1.34 → 1.42
21. **Progress rail** · line — draw progress 0.75 → 0.79
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.85 → 0.88
23. **Music** — Synthwave neon, drop section at 100 bpm, beats 7–8 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:49–00:50 · scene 5 “Title drop” (local 5–6 s) · 85 layers animating in 20 families

1. **Floating spark** ×40 · circle — y 449 px → 232 px; opacity 0.51 → 0.77
2. **Scan line** · rect — y 380 px → 520 px
3. **Focus reticle ring** · path — rotation 1960° → 2000°; opacity 0.27 → 0.11
4. **Laser beam** ×10 · rect — rotation 11.73° → -14.1°; opacity 0.21 → 0.13
5. **Lens flare** ×3 · circle — x 994 px → 1013 px; y 538 px → 530 px; opacity 0.08 → 0.04
6. **Signal meter bar** ×5 · rect — y 1023 px → 1033 px; height 27.07 px → 16.8 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.56 → 0.15
10. **Dashed orbit ring** · path — rotation -588° → -600°; opacity 0.23 → 0.3
11. **bg rays** · path — rotation 490° → 500°
12. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.39 → 0.14
13. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.54 → 0.34
14. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.18 → 0.33
15. **Floor grid line** ×12 · rect — y 708 px → 712 px
16. **Timecode readout** · counter — draw progress 0.5 → 0.6
17. **Focus reticle pulse** · circle — scale 1.42 → 1.51
18. **Horizon glow** · rect — opacity oscillates around 0.15
19. **Progress rail** · line — draw progress 0.79 → 0.83
20. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
21. **Music** — Synthwave neon, drop section at 100 bpm, beats 9–10 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:50–00:51 · scene 5 “Title drop” (local 6–7 s) · 87 layers animating in 22 families

1. **season glow** · group — y 460 px → 320 px; opacity 0 → 1
2. **Floating spark** ×40 · circle — y 232 px → 99.75 px; opacity 0.77 → 0.48
3. **Scan line** · rect — y 520 px → 660 px
4. **Focus reticle ring** · path — rotation 2000° → 2040°; opacity 0.11 → 0.24
5. **season t** · text “SEASON 07 · GRAND FINAL” — opacity 0 → 1
6. **Laser beam** ×10 · rect — rotation -9.56° → 16.61°; opacity 0.17 → 0.2
7. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 16.8 px → 27.74 px
8. **Lens flare** ×3 · circle — x 963 px → 970 px; y 520 px → 510 px; opacity 0.02 → 0.06
9. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
10. **Edge ruler top** · path — x -19.87 px → -37.46 px
11. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.14 → 0.56
12. **Dashed orbit ring** · path — rotation -600° → -612°
13. **bg rays** · path — rotation 500° → 510°
14. **Frame bracket bottom left** · path — scale 0.99 → 1.06; opacity 0.33 → 0.55
15. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.15 → 0.37
16. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.34 → 0.16
17. **Horizon glow** · rect — opacity 0.22 → 0.44
18. **Timecode readout** · counter — draw progress 0.6 → 0.7
19. **Floor grid line** ×12 · rect — y 712 px → 714 px
20. **Focus reticle pulse** · circle — scale 1.51 → 1.58
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.91 → 0.94
22. **Progress rail** · line — draw progress 0.83 → 0.85
23. **Music** — Synthwave neon, drop section at 100 bpm, beats 11–12 of the section
24. **Sound effects** — whoosh @50.2s

#### 00:51–00:52 · scene 5 “Title drop” (local 7–8 s) · 84 layers animating in 19 families

1. **Scan line** · rect — y 660 px → 800 px
2. **Floating spark** ×40 · circle — y 99.75 px → 32.05 px; opacity 0.48 → 0.63
3. **Focus reticle ring** · path — rotation 2040° → 2080°; opacity 0.24 → 0.4
4. **Signal meter bar** ×5 · rect — y 1024 px → 1037 px; height 25.99 px → 13.04 px
5. **Laser beam** ×10 · rect — rotation -19.93° → 2.58°; opacity 0.22 → 0.11
6. **Lens flare** ×3 · circle — x 995 px → 989 px; y 515 px → 503 px; opacity 0.03 → 0.07
7. **Frame bracket bottom left** · path — scale 1.06 → 0.93; opacity 0.55 → 0.13
8. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.16 → 0.58
9. **Dashed orbit ring** · path — rotation -612° → -624°; opacity 0.31 → 0.25
10. **bg rays** · path — rotation 510° → 520°
11. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.56 → 0.31
12. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.37 → 0.53
13. **Horizon glow** · rect — opacity 0.44 → 0.26
14. **Timecode readout** · counter — draw progress 0.7 → 0.8
15. **Edge ruler top** · path — x -37.46 px → -40 px
16. **Edge ruler bottom** · path — x -2.54 px → 0 px
17. **Focus reticle pulse** · circle — scale 1.58 → 1.65
18. **Floor grid line** ×12 · rect — y 1054 px → 1055 px
19. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.94 → 0.96
20. **Music** — Synthwave neon, drop section at 100 bpm, beats 12–13 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:52–00:53 · scene 5 “Title drop” (local 8–9 s) · 72 layers animating in 18 families

1. **Scan line** · rect — y 800 px → 940 px
2. **Focus reticle ring** · path — rotation 2080° → 2120°; opacity 0.4 → 0.25
3. **Edge ruler bottom** · path — x 0 px → -37.55 px
4. **Edge ruler top** · path — x -40 px → -2.45 px
5. **Floating spark** ×40 · circle — y 105 px → 80.78 px; opacity 0.72 → 0.39
6. **Lens flare** ×3 · circle — x 1014 px → 997 px; y 508 px → 496 px; opacity 0.03 → 0.08
7. **Signal meter bar** ×5 · rect — y 1037 px → 1023 px; height 13.04 px → 27.3 px
8. **Laser beam** ×10 · rect — rotation 17.67° → -8.16°; opacity 0.14 → 0.22
9. **Frame bracket top right** · path — scale 1.06 → 0.92; opacity 0.53 → 0.11
10. **Dashed orbit ring** · path — rotation -624° → -636°; opacity 0.25 → 0.17
11. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.58 → 0.27
12. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.13 → 0.4
13. **bg rays** · path — rotation 520° → 530°
14. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.31 → 0.18
15. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.8
16. **Timecode readout** · counter — draw progress 0.8 → 0.9
17. **Horizon glow** · rect — opacity 0.26 → 0.19
18. **Focus reticle pulse** · circle — scale 1.65 → 1.72
19. **Music** — Synthwave neon, drop section at 100 bpm, beats 14–15 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:53–00:54 · scene 5 “Title drop” (local 9–10 s) · 72 layers animating in 18 families

1. **Scan line** · rect — y 940 px → 10.55 px
2. **Focus reticle ring** · path — rotation 2120° → 2160°; opacity 0.25 → 0.1
3. **Lens flare** ×3 · circle — x 947 px → 921 px; y 486 px → 475 px; opacity 0.06 → 0.02
4. **Laser beam** ×10 · rect — rotation -6.13° → 17.7°; opacity 0.11 → 0.22
5. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
6. **Edge ruler top** · path — x -2.45 px → -19.87 px
7. **Signal meter bar** ×5 · rect — y 1023 px → 1031 px; height 27.3 px → 18.94 px
8. **Frame bracket bottom right** · path — scale 0.95 → 1.08; opacity 0.18 → 0.6
9. **Floating spark** ×40 · circle — y 7.11 px → 3.54 px; opacity 0.76 → 0.36
10. **Frame bracket top right** · path — scale 0.92 → 1.03; opacity 0.11 → 0.45
11. **Dashed orbit ring** · path — rotation -636° → -648°; opacity 0.17 → 0.12
12. **bg rays** · path — rotation 530° → 540°
13. **Horizon glow** · rect — opacity 0.19 → 0.44
14. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity oscillates around 0.77
15. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.4 → 0.52
16. **Timecode readout** · counter — draw progress 0.9 → 1
17. **Frame bracket top left** · path — scale oscillates around 0.93; opacity 0.27 → 0.21
18. **Focus reticle pulse** · circle — scale 1.72 → 1.78
19. **Music** — Synthwave neon, drop section at 100 bpm, beats 16–17 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:54–00:55 · scene 6 “Broadcast card” (local 0–1 s) · 80 layers animating in 24 families

1. **Lower third** · group — x -1200 px → 92.22 px; opacity 0 → 1
2. **Scan line** · rect — y 0 px → 140 px
3. **endSpark** ×3 · path — rotation 0° → 90°; opacity 0 → 1
4. **Broadcast bug** · rect — x 1540 px → 1600 px; opacity 0 → 1
5. **brand glow** · group — scale 2.4 → 1; opacity 0 → 1
6. **Focus reticle ring** · path — rotation 2160° → 2200°; opacity 0.1 → 0.26
7. **trophy** · scene3d — camera azimuth -20° → -19.37°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
8. **Lens flare** ×3 · circle — x 946 px → 914 px; y 480 px → 471 px; opacity 0.06 → 0.02
9. **Edge ruler bottom** · path — x 0 px → -37.51 px
10. **Edge ruler top** · path — x -40 px → -2.49 px
11. **Signal meter bar** ×5 · rect — y 1022 px → 1039 px; height 27.83 px → 11.17 px
12. **brand t** · text “NEON LEAGUE” — opacity 0 → 1
13. **Laser beam** ×10 · rect — rotation 9.91° → -15.85°; opacity 0.14 → 0.2
14. **Schedule heading** · text “GRAND FINAL · SATURDAY 20:00” — y 62 px → 48.52 px; opacity 0 → 0.42
15. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0 → 0.74
16. **Floating spark** ×40 · circle — y 90.01 px → 85.07 px; opacity 0.35 → 0.76
17. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.52 → 0.11
18. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.21 → 0.59
19. **Frame bracket bottom right** · path — scale 1.08 → 0.96; opacity 0.6 → 0.24
20. **Dashed orbit ring** · path — rotation -648° → -660°; opacity 0.12 → 0.15
21. **Frame bracket top right** · path — scale oscillates around 1.07; opacity oscillates around 0.58
22. **Horizon glow** · rect — opacity 0.3 → 0.43
23. **Timecode readout** · counter — draw progress 0 → 0.13
24. **Focus reticle pulse** · circle — scale 1.78 → 1.75
25. **Music** — Synthwave neon, outro section at 100 bpm, beats 1–2 of the section
26. **Sound effects** — logoHit @54.38s, whoosh @54.4s, chime @54.52s, chime @54.58s, chime @54.88s

#### 00:55–00:56 · scene 6 “Broadcast card” (local 1–2 s) · 87 layers animating in 23 families

1. **endSpark** ×12 (10 moving) · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
2. **Scan line** · rect — y 140 px → 280 px
3. **Schedule details** · text “Live on the arena stream · all times local · fic” — y 132 px → 100 px; opacity 0 → 1
4. **trophy** · scene3d — camera azimuth -19.37° → -15°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 2200° → 2240°; opacity 0.26 → 0.4
6. **Floating spark** ×40 · circle — y 953 px → 914 px; opacity 0.65 → 0.46
7. **Lens flare** ×2 · circle — x 889 px → 858 px; y 466 px → 459 px; opacity 0.01 → 0.05
8. **Schedule heading** · text “GRAND FINAL · SATURDAY 20:00” — y 48.52 px → 30 px; opacity 0.42 → 1
9. **Platform icon** ×3 · icon — scale 0.8 → 1; opacity 0 → 1
10. **Signal meter bar** ×5 · rect — y 1039 px → 1022 px; height 11.17 px → 28.35 px
11. **Laser beam** ×10 · rect — rotation -2.3° → 20.44°; opacity 0.22 → 0.13
12. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
13. **Edge ruler top** · path — x -2.49 px → -19.96 px
14. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.59 → 0.2
15. **Dashed orbit ring** · path — rotation -660° → -672°; opacity 0.15 → 0.23
16. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.11 → 0.47
17. **Frame bracket top right** · path — scale 1.04 → 0.93; opacity 0.47 → 0.12
18. **Horizon glow** · rect — opacity 0.43 → 0.19
19. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.12
20. **Lower third** · group — x 92.22 px → 96 px
21. **Timecode readout** · counter — draw progress 0.13 → 0.25
22. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.74 → 0.78
23. **Focus reticle pulse** · circle — scale 1.75 → 1.72
24. **Music** — Synthwave neon, outro section at 100 bpm, beats 2–3 of the section
25. **Sound effects** — chime @55.14s, chime @55.14s, chime @55.14s, chime @55.3s, chime @55.35s, chime @55.4s, chime @55.45s, chime @55.56s, chime @55.61s

#### 00:56–00:57 · scene 6 “Broadcast card” (local 2–3 s) · 76 layers animating in 21 families

1. **Scan line** · rect — y 280 px → 420 px
2. **Floating spark** ×40 · circle — y 914 px → 809 px; opacity 0.46 → 0.77
3. **Call to action** · text “WATCH LIVE ▸” — x 1240 px → 1300 px; scale 0.98 → 1.02; opacity 0 → 1
4. **trophy** · scene3d — camera azimuth -15° → -3.12°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
5. **Focus reticle ring** · path — rotation 2240° → 2280°; opacity 0.4 → 0.24
6. **Lens flare** ×3 · circle — x 883 px → 857 px; y 464 px → 460 px; opacity 0.02 → 0.06
7. **Laser beam** ×10 · rect — rotation -18.94° → 4.8°; opacity oscillates around 0.22
8. **Platform icon** ×3 (2 moving) · icon — scale 0.88 → 1; opacity 0.42 → 1
9. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 28.35 px → 18.16 px
10. **Edge ruler top** · path — x -19.96 px → -37.48 px
11. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
12. **Frame bracket top right** · path — scale 0.93 → 1.05; opacity 0.12 → 0.51
13. **Dashed orbit ring** · path — rotation -672° → -684°; opacity 0.23 → 0.3
14. **Frame bracket bottom right** · path — scale 0.97 → 1.07; opacity 0.25 → 0.58
15. **endSpark** ×12 (1 moving) · path — scale 0.32 → 0
16. **Timecode readout** · counter — draw progress 0.25 → 0.38
17. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.2 → 0.29
18. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity 0.47 → 0.44
19. **Horizon glow** · rect — opacity 0.19 → 0.26
20. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.78 → 0.81
21. **Focus reticle pulse** · circle — scale 1.72 → 1.69
22. **Music** — Synthwave neon, outro section at 100 bpm, beats 4–5 of the section
23. **Sound effects** — coin @56s

#### 00:57–00:58 · scene 6 “Broadcast card” (local 3–4 s) · 86 layers animating in 21 families

1. **Floating spark** ×40 · circle — y 744 px → 538 px; opacity 0.43 → 0.76
2. **Scan line** · rect — y 420 px → 560 px
3. **trophy** · scene3d — camera azimuth -3.12° → 20°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 2280° → 2320°; opacity 0.24 → 0.11
5. **Laser beam** ×10 · rect — rotation 12.16° → -14.49°; opacity 0.21 → 0.15
6. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 28.24 px → 17.54 px
7. **Lens flare** ×3 · circle — x 882 px → 865 px; opacity 0.02 → 0.07
8. **Frame bracket bottom right** · path — scale 1.07 → 0.95; opacity 0.58 → 0.18
9. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.44 → 0.12
10. **Dashed orbit ring** · path — rotation -684° → -696°
11. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.29 → 0.57
12. **Horizon glow** · rect — opacity 0.26 → 0.44
13. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.51 → 0.4
14. **Timecode readout** · counter — draw progress 0.38 → 0.5
15. **Edge ruler bottom** · path — x -2.52 px → 0 px
16. **Edge ruler top** · path — x -37.48 px → -40 px
17. **Call to action** · text “WATCH LIVE ▸” — scale oscillates around 0.96
18. **Floor grid line** ×12 · rect — y 701 px → 702 px
19. **Progress rail** · line — draw progress 0.9 → 0.94
20. **Focus reticle pulse** · circle — scale 1.69 → 1.65
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.81 → 0.85
22. **Music** — Synthwave neon, outro section at 100 bpm, beats 6–7 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:58–00:59 · scene 6 “Broadcast card” (local 4–5 s) · 86 layers animating in 21 families

1. **Floating spark** ×40 · circle — y 538 px → 332 px; opacity 0.76 → 0.6
2. **Scan line** · rect — y 560 px → 700 px
3. **trophy** · scene3d — camera azimuth 20° → 43.13°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 2320° → 2360°; opacity 0.11 → 0.27
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Laser beam** ×10 · rect — rotation -10.83° → 13.83°; opacity 0.15 → 0.21
8. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.57 → 0.15
9. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.12 → 0.52
10. **Dashed orbit ring** · path — rotation -696° → -708°; opacity 0.31 → 0.25
11. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.4 → 0.14
12. **Lens flare** ×3 · circle — x 815 px → 810 px; y 454 px → 458 px; opacity 0.07 → 0.03
13. **Horizon glow** · rect — opacity 0.44 → 0.22
14. **Signal meter bar** ×5 · rect — y 1024 px → 1027 px; height 26.16 px → 23.01 px
15. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.18 → 0.31
16. **Timecode readout** · counter — draw progress 0.5 → 0.63
17. **Call to action** · text “WATCH LIVE ▸” — scale 1.04 → 1
18. **Focus reticle pulse** · circle — scale 1.65 → 1.61
19. **Floor grid line** ×12 · rect — y 702 px → 703 px
20. **Progress rail** · line — draw progress 0.94 → 0.97
21. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.85 → 0.88
22. **Music** — Synthwave neon, outro section at 100 bpm, beats 7–8 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:59–01:00 · scene 6 “Broadcast card” (local 5–6 s) · 72 layers animating in 19 families

1. **Scan line** · rect — y 700 px → 840 px
2. **Floating spark** ×40 · circle — y 402 px → 297 px; opacity 0.58 → 0.77
3. **trophy** · scene3d — camera azimuth 43.13° → 55°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 2360° → 2400°; opacity 0.27 → 0.39
5. **Laser beam** ×10 · rect — rotation 7.74° → -17.23°; opacity 0.16 → 0.21
6. **Signal meter bar** ×5 (4 moving) · rect — y 1034 px → 1022 px; height 15.69 px → 27.88 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.14 → 0.55
10. **Lens flare** ×3 · circle — x 835 px → 843 px; y 463 px → 469 px; opacity 0.07 → 0.02
11. **Dashed orbit ring** · path — rotation -708° → -720°; opacity 0.25 → 0.16
12. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.31 → 0.56
13. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.15 → 0.36
14. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.52 → 0.37
15. **Timecode readout** · counter — draw progress 0.63 → 0.75
16. **Horizon glow** · rect — opacity oscillates around 0.15
17. **Focus reticle pulse** · circle — scale 1.61 → 1.57
18. **Call to action** · text “WATCH LIVE ▸” — scale 1 → 0.96
19. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.88 → 0.91
20. **Music** — Synthwave neon, outro section at 100 bpm, beats 9–10 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 01:00–01:01 · scene 6 “Broadcast card” (local 6–7 s) · 73 layers animating in 19 families

1. **Scan line** · rect — y 840 px → 980 px
2. **Floating spark** ×40 · circle — y 297 px → 259 px; opacity 0.77 → 0.4
3. **trophy** · scene3d — camera azimuth 55° → 59.38°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Focus reticle ring** · path — rotation 2400° → 2440°; opacity 0.39 → 0.22
5. **Lens flare** ×3 · circle — x 868 px → 887 px; y 474 px → 483 px; opacity 0.06 → 0.02
6. **Laser beam** ×10 · rect — rotation -4.64° → 17.52°; opacity 0.21 → 0.15
7. **Signal meter bar** ×5 · rect — y 1024 px → 1036 px; height 25.99 px → 14.33 px
8. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
9. **Edge ruler top** · path — x -19.87 px → -37.46 px
10. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.56 → 0.13
11. **Dashed orbit ring** · path — rotation -720° → -732°; opacity 0.16 → 0.12
12. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.37 → 0.14
13. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.55 → 0.32
14. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.36 → 0.54
15. **Horizon glow** · rect — opacity 0.22 → 0.45
16. **Timecode readout** · counter — draw progress 0.75 → 0.88
17. **Focus reticle pulse** · circle — scale 1.57 → 1.53
18. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.91 → 0.94
19. **Call to action** · text “WATCH LIVE ▸” — scale 0.96 → 0.98
20. **Music** — Synthwave neon, outro section at 100 bpm, beats 11–12 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 01:01–01:02 · scene 6 “Broadcast card” (local 7–8 s) · 72 layers animating in 19 families

1. **Scan line** · rect — y 980 px → 39.86 px
2. **Focus reticle ring** · path — rotation 2440° → 2480°; opacity 0.22 → 0.1
3. **trophy** · scene3d — camera azimuth 59.38° → 60°; 3D: base:  spins 0.6 rad/s; stem:  spins 0.6 rad/s; cup:  spins 0.6 rad/s; handleL:  spins 0.6 rad/s
4. **Lens flare** ×2 · circle — x 837 px → 864 px; y 473 px → 484 px; opacity 0.04 → 0.08
5. **Signal meter bar** ×5 · rect — y 1036 px → 1020 px; height 14.33 px → 29.76 px
6. **Laser beam** ×10 · rect — rotation -17.82° → 7.01°; opacity 0.14 → 0.22
7. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.14 → 0.58
8. **Frame bracket top left** · path — scale 1.06 → 0.92; opacity 0.54 → 0.11
9. **Floating spark** ×40 · circle — y 144 px → 139 px; opacity 0.39 → 0.76
10. **Dashed orbit ring** · path — rotation -732° → -744°; opacity 0.12 → 0.15
11. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.13 → 0.39
12. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.32 → 0.17
13. **Horizon glow** · rect — opacity 0.45 → 0.26
14. **Timecode readout** · counter — draw progress 0.88 → 1
15. **Edge ruler top** · path — x -37.46 px → -40 px
16. **Edge ruler bottom** · path — x -2.54 px → 0 px
17. **Call to action** · text “WATCH LIVE ▸” — scale 0.98 → 1.03
18. **Focus reticle pulse** · circle — scale 1.53 → 1.48
19. **Broadcast bug text** · text “● LIVE · GRAND FINAL” — opacity 0.94 → 0.97
20. **Music** — Synthwave neon, outro section at 100 bpm, beats 12–13 of the section
21. **Sound effects** — none this second (music and ambience carry it)

