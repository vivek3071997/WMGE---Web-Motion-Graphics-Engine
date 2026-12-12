# FLOWBENCH / Software product tour

> A 66-second SaaS product tour for a fictional visual pipeline tool: chaotic scripts and failing logs give way to a clean app window where a cursor builds a node graph, runs it live (status lights, progress bars, counters, chart, logs), collaborates with three teammates and deploys to three regions.

**66 s · 6 scenes · 1920×1080 · 30 fps · 1067 animated layers · music: Corporate uplift** · demo: open **▶ Demos → FLOWBENCH / Software product tour** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

- Replace FLOWBENCH, node names and icons with your product's real objects (keep five nodes, it reads best).
- Swap the problem scene for your users' real pain, but keep it visual (snippets, logs, warnings) rather than text-heavy.
- Keep every number labelled “demo data” unless you supply real figures and a source.
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: `node scripts/build-prompt-demos.cjs --only flowbench-tour`, then `node scripts/compose.cjs examples/specs/flowbench-tour.spec.json --format 16:9 --stills` and `--video`.
- Re-fit the music after any timing change: `node scripts/music.cjs apply examples/specs/flowbench-tour.spec.json --style corporate-uplift --write`.

## Copyable master prompt

Create **FLOWBENCH**, an original 66-second software product tour for a fictional visual data-pipeline tool, in a clean Material light style. It follows one story: a team's pipeline is twelve fragile scripts that fail at 2 a.m.; Flowbench replaces them with a visual graph a cursor builds in seconds, runs live with visible status, shares with teammates and deploys to three regions. Show the product only through a stylised, original app window (no real UI, logos or screenshots), and label every number as demo data.

### Deliverable

- 66 seconds, 1920×1080 (16:9), 30 fps, 6 scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with `compose.cjs --video`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- Six scenes: The mess 10 s · Meet Flowbench 12 s · Run it live 14 s · Build together 12 s · Ship it 10 s · End card 8 s.
- Every scene keeps the same ambient system (8 soft colour blobs, 26 drifting dust particles, a scene chip and a film progress rail) so the tour feels like one continuous product world.
- The cursor is the protagonist: every action is visibly caused by a click (scale-press + ripple) with a matching click sound.

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
| `$background` | `#f5f7fa` | canvas |
| `$surface` | `#ffffff` | cards, window |
| `$accent` | `#3f51b5` | primary actions, connectors, selection |
| `$secondary` | `#00bfa5` | success progress, log feed |
| `$text` | `#1f2933` | headings, labels |
| `$muted` | `#607d8b` | secondary copy, sidebar icons |
| `$line` | `#cfd8dc` | borders, grid dots |
| `$glow` | `#2979ff` | reserved |
| `$highlight` | `#ff6d00` | problem-state counter and clock |

### Typography and layout

- Headline 50 px extra-bold at (96, 112), sub-headline 24 px medium muted at (98, 172); both rise 0.8 s easeOut, staggered 0.35 s.
- UI text: window title 17 px semibold centred; node kind 13 px monospace caps; node label 20 px bold; toolbar labels 16 px bold; log lines 18 px monospace.
- Numbers: counters 34–64 px extra-bold with a 14–16 px monospace caption that says “demo data” or “illustrative”.

### Layer stack (back to front)

1. **Ambient blobs ×8 + dust ×26** — large 7 %-opacity colour circles drifting on slow sines; dust rises continuously and twinkles
2. **Scene chip + progress rail** — top-left pill naming the act; 4 px rail at the bottom filling across the whole film
3. **Headline + sub-headline** — the claim for each act
4. **Script snippets ×10 (scene 1)** — dark code cards with monospace snippets, bobbing and rotating
5. **Terminal window (scene 1)** — slides up; seven log lines type in at 0.85 s intervals; errors in red; a blinking caret steps down
6. **Warning badges ×6, spinning clock, manual-steps counter (scene 1)** — the cost of the mess
7. **App window** — frame, title bar with traffic lights, sidebar with 6 icons (highlight cycles every 1.2 s), toolbar (Add node / Run / Deploy), dotted canvas; floats ±4 px
8. **Pipeline nodes ×5** — cards with icon tile, kind, label, status light (grey → amber → green, pulsing), progress bar
9. **Connectors ×5** — bezier lines drawing in, then streaming 2–5 particles
10. **Cursors** — one presenter cursor; in scene 4 three coloured teammate cursors with name tags; every click scales the cursor and emits a ripple
11. **Live panel (scene 3)** — rows counter to 1.24 M (demo), throughput bar chart, scrolling log feed; success toast
12. **Collaboration layer (scene 4)** — avatar stack, selection box, comment bubble with typing dots, version-history drawer
13. **Deploy modal (scene 5)** — scrim, three toggles switching on, three checks ticking, progress ring + percent counter, three region cards turning green with spinning globes, sparkles
14. **End card (scene 6)** — window shrinks and lifts; brand, tagline and a fictional-product CTA

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
| 1 | The mess | 00:00–00:10 (10 s) | 113 | Code snippets float in, the terminal types its way to FAILED, warnings pop, the counter climbs, the cursor darts around; white flash cut. |
| 2 | Meet Flowbench | 00:10–00:22 (12 s) | 170 | The window springs in (backOut), the cursor clicks “Add node” five times, nodes pop in, connectors draw left-to-right, a tooltip explains dragging. |
| 3 | Run it live | 00:22–00:36 (14 s) | 186 | Run is clicked; statuses light in pipeline order, bars fill, rows counter and chart grow, log feed scrolls, success toast. |
| 4 | Build together | 00:36–00:48 (12 s) | 205 | Ana, Ben and Chen move around the graph; selection, comment with typing dots, version history slides in. |
| 5 | Ship it | 00:48–00:58 (10 s) | 209 | Deploy modal: toggles, checks, ring to 100 %, regions light up, sparkles. |
| 6 | End card | 00:58–01:06 (8 s) | 184 | The window shrinks into the end card; brand slam, tagline, CTA; 1.5 s hold. |

### Camera, motion and easing

- UI motion is short and physical: 0.35–0.55 s backOut pops for cards and nodes, 0.6 s easeOut draws for connectors, 0.8 s rise for headlines.
- Cursor paths are eased point-to-point moves (easeInOut) with 0.1–0.2 s dwell before each click; clicks shrink the cursor to 82 % for 0.08 s.
- Keep the app window still except a ±4 px float; let the content move. One focal action at a time, ambient motion everywhere else.

### Sound and music

- Music: **Corporate uplift** (Bright piano, marimba plucks, claps and a light four-chord lift. Business results, explainers, onboarding.) arranged to the edit: intro 0.05–10 s @ 120 bpm · main 10–52 s @ 120 bpm · build 52–58 s @ 120 bpm · outro 58–66 s @ 120 bpm.
- A click on every cursor press, pops when nodes appear, ticks as connectors land, chimes when each node turns green, a coin on the success toast, a riser on 100 % rollout, whooshes on the cut and the end card.
- Music sits under the UI sounds: bright, light percussion, no heavy drops.
- Sound-effect cues (absolute seconds): click 2.4, bonk 2.5, bonk 3.4, bonk 4.3, click 4.6, bonk 5.2, bonk 6.1, click 7, whoosh 9.75, click 11.6, pop 12.2, click 12.5, pop 13.1, click 13.4, pop 14, click 14.3, pop 14.9, click 15.2, pop 15.8, tick 17, tick 17.45, tick 17.9, tick 18.35, tick 18.8, click 22.9, powerOn 23, chime 24.8, chime 26.2, chime 26.5, chime 28.2, chime 30, coin 30.6, click 38, click 39, pop 40.4, whoosh 42.2, click 43, click 45, click 49.4, click 50, click 50.6, tick 51.4, tick 52.1, tick 52.8, arpRiser 55.9, chime 55.92, chime 56.22, chime 56.39, chime 56.43, chime 56.47, chime 56.58, chime 56.62, chime 56.62, chime 56.64, chime 56.98, chime 56.98, chime 57.05, whoosh 58.2, chime 59.36, chime 59.38, logoHit 59.38, chime 59.42, chime 59.61, chime 59.83, whoosh 59.85, chime 59.88, chime 60.02, chime 60.29, chime 60.36, chime 60.39, whoosh 60.55.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.
- The app window is a stylised mock-up, not a screenshot of a real product.

## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

#### 00:00–00:01 · scene 1 “The mess” (local 0–1 s) · 58 layers animating in 20 families

1. **Cursor** · group — x 900 px → 409 px; y 700 px → 366 px
2. **Diagonal light sweep** · rect — x -600 px → -340 px
3. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
4. **Scene chip label** · text “01 · THE MESS” — x 56 px → 116 px; opacity 0 → 1
5. **Spinning clock** · icon — rotation 0° → 89.97°
6. **Headline** · text “Your pipeline lives in twelve scripts.” — y 144 px → 112 px; opacity 0 → 1
7. **Sub headline** · text “Cron jobs, hand-edited SQL and a ticket queue — ” — y 204 px → 178 px; opacity 0 → 0.82
8. **Script snippet** ×5 · group — y 334 px → 318 px; rotation -0.37° → -2.12°; opacity 0 → 1
9. **Edge ruler bottom** · path — x 0 px → -37.51 px
10. **Edge ruler top** · path — x -40 px → -2.49 px
11. **Signal meter bar** ×5 · rect — y 1021 px → 1039 px; height 29.2 px → 11.5 px
12. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.46 → 0.11
13. **Ambient blob** ×8 · circle — x 648 px → 638 px; y -103 px → -101 px
14. **Flow chevron** ×3 · path — opacity oscillates around 0.43
15. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.31 → 0.11
16. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.45 → 0.27
17. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.28 → 0.44
18. **Manual steps counter** · counter — draw progress 0 → 0.19
19. **Dust particle** ×26 (22 moving) · circle — y 796 px → 796 px; opacity 0.25 → 0.13
20. **Timecode readout** · counter — draw progress 0 → 0.1
21. **Music** — Corporate uplift, intro section at 120 bpm, beats 0–1 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 00:01–00:02 · scene 1 “The mess” (local 1–2 s) · 66 layers animating in 19 families

1. **Cursor** · group — x 409 px → 1167 px; y 366 px → 411 px
2. **Diagonal light sweep** · rect — x -340 px → -80 px
3. **Spinning clock** · icon — rotation 89.97° → 180°
4. **Terminal window** · group — y 620 px → 560 px; opacity 0 → 1
5. **Script snippet** ×10 · group — y 583 px → 566 px; rotation 2.3° → 0.77°; opacity 0 → 1
6. **Signal meter bar** ×5 · rect — y 1039 px → 1022 px; height 11.5 px → 27.76 px
7. **Terminal log line** · text “$ ./run_pipeline.sh” — opacity 0 → 1
8. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
9. **Edge ruler top** · path — x -2.49 px → -19.96 px
10. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.11 → 0.45
11. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.44 → 0.1
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.46
13. **Ambient blob** ×8 · circle — x 638 px → 629 px; y -101 px → -99.16 px
14. **Sub headline** · text “Cron jobs, hand-edited SQL and a ticket queue — ” — y 178 px → 172 px; opacity 0.82 → 1
15. **Manual steps counter** · counter — draw progress 0.19 → 0.49
16. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.3
17. **Dust particle** ×26 · circle — y 796 px → 791 px; opacity 0.13 → 0.24
18. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.27 → 0.13
19. **Timecode readout** · counter — draw progress 0.1 → 0.2
20. **Music** — Corporate uplift, intro section at 120 bpm, beats 2–3 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:02–00:03 · scene 1 “The mess” (local 2–3 s) · 67 layers animating in 20 families

1. **Cursor** · group — x 1167 px → 854 px; y 411 px → 703 px
2. **Diagonal light sweep** · rect — x -80 px → 180 px
3. **Spinning clock** · icon — rotation 180° → 270°
4. **Terminal caret** · rect — y 100 px → 142 px; opacity 0 → 1
5. **Cursor click ripple** · circle — scale 0.3 → 1.8; opacity oscillates around 0.88
6. **Warning badge** · icon — rotation -3.19° → -4.37°; scale 0.2 → 1.05; opacity 0 → 1
7. **Terminal log line** ×2 (1 moving) · text “$ ./run_pipeline.sh” — opacity 0 → 1
8. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.97 px → 19.16 px
9. **Script snippet** ×10 · group — y 331 px → 315 px; rotation 1.44° → 0.02°
10. **Edge ruler top** · path — x -19.96 px → -37.48 px
11. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
12. **Dust particle** ×26 · circle — y 78.28 px → 65.19 px; opacity 0.16 → 0.26
13. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.13 → 0.46
14. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
15. **Ambient blob** ×8 · circle — x 242 px → 234 px; y 621 px → 617 px
16. **Frame bracket top left** · path — scale 0.93 → 1.02; opacity 0.1 → 0.34
17. **Frame bracket bottom left** · path — scale 1.07 → 0.99; opacity 0.45 → 0.25
18. **Manual steps counter** · counter — draw progress 0.49 → 0.7
19. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.3 → 0.42
20. **Timecode readout** · counter — draw progress 0.2 → 0.3
21. **Music** — Corporate uplift, intro section at 120 bpm, beats 4–5 of the section
22. **Sound effects** — click @2.4s, bonk @2.5s

#### 00:03–00:04 · scene 1 “The mess” (local 3–4 s) · 67 layers animating in 20 families

1. **Cursor** · group — x 854 px → 1100 px; y 703 px → 780 px
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Spinning clock** · icon — rotation 270° → 360°
4. **Terminal caret** · rect — y 142 px → 184 px; opacity 1 → 0
5. **Warning badge** ×2 · icon — rotation 1.29° → -0.57°; scale 0.2 → 1; opacity 0 → 1
6. **Terminal log line** ×3 (1 moving) · text “$ ./run_pipeline.sh” — opacity 0 → 1
7. **Dust particle** ×26 · circle — y 1001 px → 975 px; opacity 0.16 → 0.26
8. **Script snippet** ×10 · group — y 299 px → 282 px; rotation 6.28° → 5.39°
9. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.42 → 0.1
10. **Ambient blob** ×8 · circle — x 234 px → 224 px; y 617 px → 614 px
11. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
12. **Signal meter bar** ×5 (4 moving) · rect — y 1027 px → 1033 px; height 23.12 px → 17.08 px
13. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.46 → 0.21
14. **Manual steps counter** · counter — draw progress 0.7 → 0.85
15. **Frame bracket bottom left** · path — scale 0.99 → 0.95; opacity 0.25 → 0.15
16. **Timecode readout** · counter — draw progress 0.3 → 0.4
17. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.34 → 0.39
18. **Edge ruler bottom** · path — x -2.52 px → 0 px
19. **Edge ruler top** · path — x -37.48 px → -40 px
20. **Progress rail** · line — draw progress 0.02 → 0.04
21. **Music** — Corporate uplift, intro section at 120 bpm, beats 6–7 of the section
22. **Sound effects** — bonk @3.4s

#### 00:04–00:05 · scene 1 “The mess” (local 4–5 s) · 69 layers animating in 20 families

1. **Cursor** · group — x 1100 px → 1322 px; y 780 px → 736 px
2. **Diagonal light sweep** · rect — x 440 px → 700 px
3. **Spinning clock** · icon — rotation 360° → 450°
4. **Warning badge** ×3 · icon — rotation 4.6° → 3.17°; scale 0.2 → 1; opacity 0 → 1
5. **Cursor click ripple** · circle — scale 0.3 → 1.74; opacity 0 → 0.13
6. **Dust particle** ×26 · circle — y 865 px → 821 px; opacity 0.26 → 0.16
7. **Edge ruler bottom** · path — x 0 px → -37.53 px
8. **Edge ruler top** · path — x -40 px → -2.47 px
9. **Terminal log line** ×4 (1 moving) · text “$ ./run_pipeline.sh” — opacity 0 → 1
10. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 16.06 px → 26.94 px
11. **Script snippet** ×10 · group — y 317 px → 334 px
12. **Ambient blob** ×8 · circle — x 224 px → 213 px; y 614 px → 612 px
13. **Frame bracket bottom left** · path — scale 0.95 → 1.07; opacity 0.15 → 0.46
14. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
15. **Frame bracket top left** · path — scale 1.04 → 0.93; opacity 0.39 → 0.09
16. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.1 → 0.36
17. **Timecode readout** · counter — draw progress 0.4 → 0.5
18. **Manual steps counter** · counter — draw progress 0.85 → 0.94
19. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.21 → 0.18
20. **Progress rail** · line — draw progress 0.04 → 0.08
21. **Music** — Corporate uplift, intro section at 120 bpm, beats 8–9 of the section
22. **Sound effects** — bonk @4.3s, click @4.6s

#### 00:05–00:06 · scene 1 “The mess” (local 5–6 s) · 72 layers animating in 21 families

1. **Cursor** · group — x 1322 px → 318 px; y 736 px → 602 px
2. **Diagonal light sweep** · rect — x 700 px → 960 px
3. **Spinning clock** · icon — rotation 450° → 540°
4. **Terminal caret** · rect — y 268 px → 310 px; opacity 0 → 1
5. **Warning badge** ×4 · icon — rotation oscillates around -5.71°; scale 0.2 → 1; opacity 0 → 1
6. **Dust particle** ×26 · circle — y 821 px → 777 px; opacity 0.16 → 0.24
7. **Terminal log line** ×6 (2 moving) · text “$ ./run_pipeline.sh” — opacity 0 → 1
8. **Signal meter bar** ×5 · rect — y oscillates around 1035 px; height oscillates around 15.22 px
9. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
10. **Edge ruler top** · path — x -2.47 px → -19.87 px
11. **Script snippet** ×10 · group — y 311 px → 327 px; rotation -3.21° → -3.92°
12. **Ambient blob** ×8 · circle — x 213 px → 202 px; y 612 px → 609 px
13. **Frame bracket top left** · path — scale 0.93 → 1.04; opacity 0.09 → 0.39
14. **Flow chevron** ×3 · path — opacity oscillates around 0.44
15. **Frame bracket top right** · path — scale 0.96 → 1.07; opacity 0.18 → 0.47
16. **Frame bracket bottom left** · path — scale 1.07 → 0.97; opacity 0.46 → 0.19
17. **Cursor click ripple** · circle — scale 1.74 → 1.8; opacity 0.13 → 0
18. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.48
19. **Timecode readout** · counter — draw progress 0.5 → 0.6
20. **Manual steps counter** · counter — draw progress 0.94 → 0.98
21. **Progress rail** · line — draw progress 0.08 → 0.11
22. **Music** — Corporate uplift, intro section at 120 bpm, beats 10–11 of the section
23. **Sound effects** — bonk @5.2s

#### 00:06–00:07 · scene 1 “The mess” (local 6–7 s) · 72 layers animating in 20 families

1. **Cursor** · group — x 318 px → 1250 px; y 602 px → 700 px; scale 1 → 0.82
2. **Diagonal light sweep** · rect — x 960 px → 1220 px
3. **Spinning clock** · icon — rotation 540° → 630°
4. **Warning badge** ×6 · icon — rotation 4.5° → 5.71°; scale 0.2 → 1; opacity 0 → 1
5. **Terminal caret** · rect — opacity 1 → 0
6. **Terminal log line** ×7 (1 moving) · text “$ ./run_pipeline.sh” — opacity 0 → 1
7. **Dust particle** ×26 · circle — y -44.32 px → -69.8 px; opacity 0.15 → 0.27
8. **Cursor click ripple** · circle — opacity 0 → 0.9
9. **Signal meter bar** ×5 · rect — y 1033 px → 1022 px; height 17.17 px → 28.11 px
10. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
11. **Edge ruler top** · path — x -19.87 px → -37.46 px
12. **Script snippet** ×10 · group — y 275 px → 291 px; rotation 2.08° → 0.81°
13. **Ambient blob** ×8 · circle — x 202 px → 190 px; y 609 px → 607 px
14. **Frame bracket top right** · path — scale 1.07 → 0.95; opacity 0.47 → 0.16
15. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.37 → 0.09
16. **Flow chevron** ×3 · path — opacity 0.04 → 0.42
17. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.09
18. **Timecode readout** · counter — draw progress 0.6 → 0.7
19. **Frame bracket top left** · path — scale 1.04 → 1.02; opacity 0.39 → 0.34
20. **Progress rail** · line — draw progress 0.11 → 0.14
21. **Music** — Corporate uplift, intro section at 120 bpm, beats 12–13 of the section
22. **Sound effects** — bonk @6.1s

#### 00:07–00:08 · scene 1 “The mess” (local 7–8 s) · 69 layers animating in 17 families

1. **Cursor** · group — x 1250 px → 987 px; y 700 px → 555 px; scale 0.82 → 1
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Spinning clock** · icon — rotation 630° → 720°
4. **Cursor click ripple** · circle — scale 0.3 → 1.8; opacity 0.9 → 0
5. **Warning badge** ×6 · icon — rotation 1.13° → 3.03°; scale 0.2 → 1
6. **Signal meter bar** ×5 · rect — y 1022 px → 1033 px; height 28.11 px → 17.02 px
7. **Script snippet** ×10 · group — y 629 px → 612 px; rotation 9.62° → 10.67°
8. **Dust particle** ×26 · circle — y 865 px → 852 px; opacity 0.14 → 0.26
9. **Frame bracket bottom right** · path — scale 0.92 → 1.05; opacity 0.09 → 0.41
10. **Ambient blob** ×8 · circle — x 190 px → 179 px; y 607 px → 605 px
11. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.2 → 0.47
12. **Flow chevron** ×3 · path — opacity 0.42 → 0.05
13. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.34 → 0.1
14. **Timecode readout** · counter — draw progress 0.7 → 0.8
15. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.16 → 0.23
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Music** — Corporate uplift, intro section at 120 bpm, beats 14–15 of the section
19. **Sound effects** — click @7s

#### 00:08–00:09 · scene 1 “The mess” (local 8–9 s) · 69 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Spinning clock** · icon — rotation 720° → 810°
3. **Edge ruler bottom** · path — x 0 px → -37.55 px
4. **Edge ruler top** · path — x -40 px → -2.45 px
5. **Cursor** · group — x 987 px → 964 px; y 555 px → 544 px
6. **Terminal caret** · rect — opacity 0 → 1
7. **Signal meter bar** ×5 · rect — y 1035 px → 1022 px; height 15.31 px → 27.97 px
8. **Script snippet** ×10 · group — y 583 px → 566 px; rotation 0.79° → 2.32°
9. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.1 → 0.44
10. **Warning badge** ×6 · icon — rotation oscillates around -6.95°
11. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.47 → 0.14
12. **Flow chevron** ×3 · path — opacity oscillates around 0.46
13. **Ambient blob** ×8 · circle — x 1352 px → 1342 px; y -84.47 px → -87.02 px
14. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.23 → 0.46
15. **Dust particle** ×26 · circle — y 737 px → 732 px; opacity 0.25 → 0.14
16. **Frame bracket bottom right** · path — scale 1.05 → 1.02; opacity 0.41 → 0.32
17. **Timecode readout** · counter — draw progress 0.8 → 0.9
18. **Music** — Corporate uplift, intro section at 120 bpm, beats 16–17 of the section
19. **Sound effects** — none this second (music and ambience carry it)

#### 00:09–00:10 · scene 1 “The mess” (local 9–10 s) · 66 layers animating in 17 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Spinning clock** · icon — rotation 810° → 900°
3. **Cursor** · group — x 964 px → 980 px; y 544 px → 560 px
4. **Terminal caret** · rect — opacity 1 → 0
5. **Signal meter bar** ×5 · rect — y 1022 px → 1034 px; height 27.97 px → 16.16 px
6. **Script snippet** ×10 · group — y 301 px → 318 px; rotation 5° → 3.29°
7. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
8. **Edge ruler top** · path — x -2.45 px → -19.87 px
9. **Warning badge** ×6 · icon — rotation oscillates around 7.55°
10. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.46 → 0.11
11. **Flow chevron** ×3 · path — opacity 0.04 → 0.47
12. **Ambient blob** ×8 · circle — x 628 px → 637 px; y -76.25 px → -72.32 px
13. **Frame bracket bottom right** · path — scale 1.02 → 0.93; opacity 0.32 → 0.1
14. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.44 → 0.28
15. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.14 → 0.25
16. **Dust particle** ×26 (23 moving) · circle — y 632 px → 631 px; opacity 0.13 → 0.26
17. **Timecode readout** · counter — draw progress 0.9 → 1
18. **Music** — Corporate uplift, intro section at 120 bpm, beats 18–19 of the section
19. **Sound effects** — whoosh @9.75s

#### 00:10–00:11 · scene 2 “Meet Flowbench” (local 0–1 s) · 56 layers animating in 18 families

1. **Cursor** · group — x 1500 px → 632 px; y 900 px → 434 px
2. **Diagonal light sweep** · rect — x 2000 px → 2260 px
3. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
4. **Scene chip label** · text “02 · MEET FLOWBENCH” — x 56 px → 116 px; opacity 0 → 1
5. **Headline** · text “Meet Flowbench.” — y 144 px → 112 px; opacity 0 → 1
6. **Sub headline** · text “Draw the pipeline. Flowbench writes, schedules a” — y 204 px → 175 px; opacity 0 → 0.92
7. **App window** · group — y 228 px → 231 px; scale 0.86 → 1.01; opacity 0 → 1
8. **Edge ruler bottom** · path — x 0 px → -37.51 px
9. **Edge ruler top** · path — x -40 px → -2.49 px
10. **Signal meter bar** ×5 · rect — y 1026 px → 1039 px; height 24.39 px → 10.52 px
11. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.1 → 0.45
12. **Ambient blob** ×8 · circle — x 637 px → 647 px; y -72.32 px → -68.33 px
13. **Flow chevron** ×3 · path — opacity 0.47 → 0.04
14. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.25 → 0.45
15. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.29
16. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.28 → 0.12
17. **Dust particle** ×26 · circle — opacity 0.26 → 0.14
18. **Timecode readout** · counter — draw progress 0 → 0.08
19. **Music** — Corporate uplift, main section at 120 bpm, beats 1–2 of the section
20. **Sound effects** — none this second (music and ambience carry it)

#### 00:11–00:12 · scene 2 “Meet Flowbench” (local 1–2 s) · 56 layers animating in 18 families

1. **Diagonal light sweep** · rect — x 2260 px → -83.03 px
2. **Cursor** · group — x 632 px → 690 px; y 434 px → 567 px
3. **Cursor click ripple** · circle — scale 0.3 → 1.74; opacity 0 → 0.13
4. **Signal meter bar** ×5 · rect — y 1037 px → 1021 px; height 13.13 px → 28.93 px
5. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
6. **Edge ruler top** · path — x -2.49 px → -19.96 px
7. **Ambient blob** ×8 · circle — x 647 px → 659 px; y -68.33 px → -64.34 px
8. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.45 → 0.11
9. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.12 → 0.46
10. **Sidebar icon schema** · icon — opacity 1 → 0.55
11. **Sidebar icon storage** · icon — opacity 0.55 → 1
12. **Flow chevron** ×3 · path — opacity oscillates around 0.42
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.45 → 0.25
14. **Dust particle** ×26 · circle — y 846 px → 842 px; opacity 0.16 → 0.27
15. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.29 → 0.43
16. **Sub headline** · text “Draw the pipeline. Flowbench writes, schedules a” — y 175 px → 172 px; opacity 0.92 → 1
17. **Timecode readout** · counter — draw progress 0.08 → 0.17
18. **App window** · group — y 231 px → 232 px
19. **Music** — Corporate uplift, main section at 120 bpm, beats 3–4 of the section
20. **Sound effects** — click @11.6s

#### 00:12–00:13 · scene 2 “Meet Flowbench” (local 2–3 s) · 57 layers animating in 18 families

1. **Cursor** · group — x 690 px → 980 px; y 567 px → 456 px; scale oscillates around 0.82
2. **Diagonal light sweep** · rect — x -83.03 px → -340 px
3. **Cursor click ripple** ×2 · circle — scale 0.3 → 1.79; opacity oscillates around 0.9
4. **Node Orders DB** · group — scale 0.6 → 1; opacity 0 → 1
5. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 28.93 px → 18.12 px
6. **Edge ruler top** · path — x -19.96 px → -37.48 px
7. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
8. **Ambient blob** ×8 · circle — x 659 px → 671 px; y -64.34 px → -60.37 px
9. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.43 → 0.1
10. **Sidebar icon query stats** · icon — opacity 0.55 → 1
11. **Sidebar icon storage** · icon — opacity 1 → 0.55
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
13. **Dust particle** ×26 · circle — y 727 px → 718 px; opacity 0.24 → 0.15
14. **Frame bracket top left** · path — scale 1.07 → 0.98; opacity 0.46 → 0.22
15. **Frame bracket bottom left** · path — scale 0.93 → 1.01; opacity 0.11 → 0.32
16. **Frame bracket bottom right** · path — scale 0.99 → 0.94; opacity 0.25 → 0.14
17. **Timecode readout** · counter — draw progress 0.17 → 0.25
18. **App window** · group — y 232 px → 230 px
19. **Music** — Corporate uplift, main section at 120 bpm, beats 5–6 of the section
20. **Sound effects** — pop @12.2s, click @12.5s

#### 00:13–00:14 · scene 2 “Meet Flowbench” (local 3–4 s) · 56 layers animating in 18 families

1. **Cursor** · group — x 980 px → 944 px; y 456 px → 681 px
2. **Diagonal light sweep** · rect — x -340 px → -79.91 px
3. **Cursor click ripple** · circle — scale 0.3 → 1.8; opacity oscillates around 0.88
4. **Node Clean & join** · group — scale 0.6 → 1; opacity 0 → 1
5. **Dust particle** ×26 · circle — y 718 px → 699 px; opacity 0.15 → 0.25
6. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 28.77 px → 18.81 px
7. **Ambient blob** ×8 · circle — x 671 px → 683 px; y -60.37 px → -56.47 px
8. **Frame bracket bottom right** · path — scale 0.94 → 1.07; opacity 0.14 → 0.46
9. **Sidebar icon history** · icon — opacity 0.55 → 1
10. **Sidebar icon query stats** · icon — opacity 1 → 0.55
11. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
12. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.1 → 0.35
13. **Frame bracket bottom left** · path — scale 1.01 → 1.05; opacity 0.32 → 0.41
14. **App window** · group — y 230 px → 226 px
15. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.22 → 0.17
16. **Edge ruler bottom** · path — x -2.52 px → 0 px
17. **Edge ruler top** · path — x -37.48 px → -40 px
18. **Timecode readout** · counter — draw progress 0.25 → 0.33
19. **Music** — Corporate uplift, main section at 120 bpm, beats 7–8 of the section
20. **Sound effects** — pop @13.1s, click @13.4s

#### 00:14–00:15 · scene 2 “Meet Flowbench” (local 4–5 s) · 57 layers animating in 20 families

1. **Cursor** · group — x 944 px → 835 px; y 681 px → 443 px
2. **Diagonal light sweep** · rect — x -79.91 px → 180 px
3. **Cursor click ripple** · circle — scale 0.3 → 1.8; opacity oscillates around 0.77
4. **Node Validate** · group — scale 0.6 → 1; opacity 0 → 1
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Dust particle** ×26 · circle — y 961 px → 932 px; opacity 0.17 → 0.28
8. **Node Forecast** · group — scale 0.6 → 0.9; opacity 0 → 0.26
9. **Ambient blob** ×8 · circle — x 683 px → 695 px; y -56.47 px → -52.67 px
10. **Sidebar icon groups** · icon — opacity 0.55 → 1
11. **Sidebar icon history** · icon — opacity 1 → 0.55
12. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.41 → 0.09
13. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
14. **Frame bracket top left** · path — scale 0.96 → 1.07; opacity 0.17 → 0.47
15. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.46 → 0.2
16. **Signal meter bar** ×5 (4 moving) · rect — y 1027 px → 1032 px; height 22.96 px → 17.94 px
17. **Timecode readout** · counter — draw progress 0.33 → 0.42
18. **Frame bracket top right** · path — scale oscillates around 1.08; opacity 0.35 → 0.38
19. **App window** · group — y 226 px → 224 px
20. **Progress rail** · line — draw progress 0.18 → 0.2
21. **Music** — Corporate uplift, main section at 120 bpm, beats 9–10 of the section
22. **Sound effects** — pop @14s, click @14.3s, pop @14.9s

#### 00:15–00:16 · scene 2 “Meet Flowbench” (local 5–6 s) · 58 layers animating in 20 families

1. **Cursor** · group — x 835 px → 1522 px; y 443 px → 576 px
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Cursor click ripple** · circle — scale 0.3 → 1.8; opacity oscillates around 0.45
4. **Dust particle** ×26 · circle — y 669 px → 624 px; opacity 0.3 → 0.23
5. **Node Sales board** · group — scale 0.6 → 1.02; opacity 0 → 0.97
6. **Node Forecast** · group — scale 0.9 → 1; opacity 0.26 → 1
7. **Signal meter bar** ×5 · rect — y 1034 px → 1023 px; height 15.96 px → 27.1 px
8. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
9. **Edge ruler top** · path — x -2.47 px → -19.87 px
10. **Ambient blob** ×8 · circle — x 695 px → 706 px; y -52.67 px → -49.02 px
11. **Frame bracket top left** · path — scale 1.07 → 0.96; opacity 0.47 → 0.17
12. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
13. **Frame bracket top right** · path — scale 1.04 → 0.93; opacity 0.38 → 0.09
14. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.09 → 0.37
15. **Sidebar icon groups** · icon — opacity 1 → 0.78
16. **Sidebar icon settings** · icon — opacity 0.55 → 0.78
17. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.08
18. **Timecode readout** · counter — draw progress 0.42 → 0.5
19. **Progress rail** · line — draw progress 0.2 → 0.24
20. **App window** · group — y 224 px → 225 px
21. **Music** — Corporate uplift, main section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — click @15.2s, pop @15.8s

#### 00:16–00:17 · scene 2 “Meet Flowbench” (local 6–7 s) · 57 layers animating in 19 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Cursor** · group — x 1522 px → 1272 px; y 576 px → 578 px
3. **Dust particle** ×26 · circle — y 624 px → 578 px; opacity 0.23 → 0.15
4. **Connector src→clean** · line — opacity 0 → 1; 2 particles stream along the connector
5. **Signal meter bar** ×5 · rect — y oscillates around 1035 px; height oscillates around 15.18 px
6. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
7. **Edge ruler top** · path — x -19.87 px → -37.46 px
8. **Ambient blob** ×8 · circle — x 12.18 px → 1.41 px; y 55.78 px → 51.9 px
9. **Frame bracket top right** · path — scale 0.93 → 1.05; opacity 0.09 → 0.4
10. **Flow chevron** ×3 · path — opacity oscillates around 0.44
11. **Frame bracket bottom right** · path — scale 0.96 → 1.07; opacity 0.19 → 0.46
12. **Sidebar icon groups** · icon — opacity 0.78 → 0.55
13. **Sidebar icon settings** · icon — opacity 0.78 → 1
14. **Frame bracket bottom left** · path — scale oscillates around 1.08; opacity oscillates around 0.48
15. **App window** · group — y 225 px → 228 px
16. **Timecode readout** · counter — draw progress 0.5 → 0.58
17. **Frame bracket top left** · path — scale 0.96 → 0.98; opacity 0.17 → 0.22
18. **Node Sales board** · group — scale 1.02 → 1; opacity 0.97 → 1
19. **Progress rail** · line — draw progress 0.24 → 0.28
20. **Music** — Corporate uplift, main section at 120 bpm, beats 13–14 of the section
21. **Sound effects** — none this second (music and ambience carry it)

#### 00:17–00:18 · scene 2 “Meet Flowbench” (local 7–8 s) · 58 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Connector src→check** · line — opacity 0 → 1; draw progress 0 → 1; 2 particles stream along the connector
3. **Connector clean→model** · line — opacity 0 → 1; draw progress 0 → 0.42; 2 particles stream along the connector
4. **Dust particle** ×26 · circle — y 578 px → 548 px; opacity 0.15 → 0.26
5. **Connector src→clean** · line — draw progress 0 → 1; 2 particles stream along the connector
6. **Signal meter bar** ×5 · rect — y 1022 px → 1036 px; height 28.02 px → 14.3 px
7. **Cursor** · group — x 1272 px → 1279 px; y 578 px → 587 px
8. **Ambient blob** ×8 · circle — x 1.41 px → -9.21 px; y 51.9 px → 48.13 px
9. **Sidebar icon schema** · icon — opacity 0.55 → 1
10. **Sidebar icon settings** · icon — opacity 1 → 0.55
11. **Frame bracket bottom right** · path — scale 1.07 → 0.95; opacity 0.46 → 0.15
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.42
13. **Frame bracket bottom left** · path — scale 1.03 → 0.93; opacity 0.36 → 0.1
14. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.22 → 0.46
15. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.4 → 0.33
16. **App window** · group — y 228 px → 231 px
17. **Edge ruler top** · path — x -37.46 px → -40 px
18. **Edge ruler bottom** · path — x -2.54 px → 0 px
19. **Timecode readout** · counter — draw progress 0.58 → 0.67
20. **Progress rail** · line — draw progress 0.28 → 0.31
21. **Music** — Corporate uplift, main section at 120 bpm, beats 15–16 of the section
22. **Sound effects** — tick @17s, tick @17.45s, tick @17.9s

#### 00:18–00:19 · scene 2 “Meet Flowbench” (local 8–9 s) · 61 layers animating in 23 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Cursor** · group — x 1279 px → 1318 px; y 587 px → 639 px
3. **Connector check→model** · line — opacity 0 → 1; draw progress 0 → 1; 2 particles stream along the connector
4. **Tooltip** · rect — y 730 px → 699 px; opacity 0 → 0.96
5. **Connector model→dash** · line — opacity 0 → 1; draw progress 0 → 0.7; 2 particles stream along the connector
6. **Edge ruler bottom** · path — x 0 px → -37.55 px
7. **Edge ruler top** · path — x -40 px → -2.45 px
8. **Tooltip text** · text “Drag to connect · auto-typed” — opacity 0 → 0.88
9. **Signal meter bar** ×5 · rect — y 1036 px → 1024 px; height 14.3 px → 26.34 px
10. **Dust particle** ×26 · circle — y 816 px → 798 px; opacity 0.18 → 0.28
11. **Connector clean→model** · line — draw progress 0.42 → 1; 2 particles stream along the connector
12. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.46 → 0.13
13. **Ambient blob** ×8 · circle — x -9.21 px → -19.33 px; y 48.13 px → 44.52 px
14. **Frame bracket bottom left** · path — scale 0.93 → 1.06; opacity 0.1 → 0.42
15. **Sidebar icon schema** · icon — opacity 1 → 0.55
16. **Sidebar icon storage** · icon — opacity 0.55 → 1
17. **Flow chevron** ×3 · path — opacity 0.42 → 0.05
18. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.33 → 0.1
19. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.15 → 0.24
20. **Timecode readout** · counter — draw progress 0.67 → 0.75
21. **App window** · group — y 231 px → 232 px
22. **Connector src→check** · line — 2 particles stream along the connector
23. **Connector src→clean** · line — 2 particles stream along the connector
24. **Music** — Corporate uplift, main section at 120 bpm, beats 17–18 of the section
25. **Sound effects** — tick @18.35s, tick @18.8s

#### 00:19–00:20 · scene 2 “Meet Flowbench” (local 9–10 s) · 61 layers animating in 23 families

1. **Cursor** · group — x 1318 px → 1460 px; y 639 px → 828 px
2. **Diagonal light sweep** · rect — x 1220 px → 1480 px
3. **Signal meter bar** ×5 · rect — y 1033 px → 1023 px; height 16.53 px → 26.98 px
4. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
5. **Edge ruler top** · path — x -2.45 px → -19.78 px
6. **Frame bracket top right** · path — scale 0.93 → 1.06; opacity 0.1 → 0.44
7. **Sidebar icon query stats** · icon — opacity 0.55 → 1
8. **Sidebar icon storage** · icon — opacity 1 → 0.55
9. **Ambient blob** ×8 · circle — x -19.33 px → -28.63 px; y 44.52 px → 41.09 px
10. **Flow chevron** ×3 · path — opacity oscillates around 0.46
11. **Dust particle** ×26 · circle — y 651 px → 642 px; opacity 0.17 → 0.28
12. **Connector model→dash** · line — draw progress 0.7 → 1; 2 particles stream along the connector
13. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.24 → 0.45
14. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.13 → 0.28
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.42 → 0.3
16. **Tooltip text** · text “Drag to connect · auto-typed” — opacity 0.88 → 1
17. **Timecode readout** · counter — draw progress 0.75 → 0.83
18. **Tooltip** · rect — y 699 px → 698 px; opacity 0.96 → 1
19. **App window** · group — y 232 px → 230 px
20. **Connector check→model** · line — 2 particles stream along the connector
21. **Connector clean→model** · line — 2 particles stream along the connector
22. **Connector src→check** · line — 2 particles stream along the connector
23. **Connector src→clean** · line — 2 particles stream along the connector
24. **Music** — Corporate uplift, main section at 120 bpm, beats 19–20 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:20–00:21 · scene 2 “Meet Flowbench” (local 10–11 s) · 59 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Signal meter bar** ×5 · rect — y 1027 px → 1040 px; height 22.63 px → 9.79 px
3. **Cursor** · group — x 1460 px → 1475 px; y 828 px → 838 px
4. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
5. **Edge ruler top** · path — x -19.78 px → -37.44 px
6. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.45 → 0.11
7. **Sidebar icon history** · icon — opacity 0.55 → 1
8. **Sidebar icon query stats** · icon — opacity 1 → 0.55
9. **Ambient blob** ×8 · circle — x 167 px → 178 px; y 613 px → 616 px
10. **Flow chevron** ×3 · path — opacity 0.04 → 0.47
11. **Frame bracket bottom left** · path — scale 1.01 → 0.93; opacity 0.3 → 0.11
12. **Frame bracket top right** · path — scale 1.06 → 0.99; opacity 0.44 → 0.27
13. **Dust particle** ×26 · circle — y -139 px → -142 px; opacity 0.26 → 0.15
14. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.28 → 0.44
15. **App window** · group — y 230 px → 226 px
16. **Timecode readout** · counter — draw progress 0.83 → 0.92
17. **Connector check→model** · line — 2 particles stream along the connector
18. **Connector clean→model** · line — 2 particles stream along the connector
19. **Connector model→dash** · line — 2 particles stream along the connector
20. **Connector src→check** · line — 2 particles stream along the connector
21. **Connector src→clean** · line — 2 particles stream along the connector
22. **Music** — Corporate uplift, main section at 120 bpm, beats 21–22 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:21–00:22 · scene 2 “Meet Flowbench” (local 11–12 s) · 60 layers animating in 23 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Signal meter bar** ×5 · rect — y 1026 px → 1041 px; height 23.91 px → 8.85 px
3. **Tooltip** · rect — opacity 1 → 0
4. **Tooltip text** · text “Drag to connect · auto-typed” — opacity 1 → 0
5. **Cursor** · group — x 1475 px → 1490 px; y 838 px → 848 px
6. **Frame bracket bottom left** · path — scale 0.93 → 1.07; opacity 0.11 → 0.46
7. **Frame bracket top left** · path — scale 1.06 → 0.92; opacity 0.44 → 0.09
8. **Ambient blob** ×8 · circle — x 178 px → 189 px; y 616 px → 619 px
9. **Sidebar icon groups** · icon — opacity 0.55 → 1
10. **Sidebar icon history** · icon — opacity 1 → 0.55
11. **Flow chevron** ×3 · path — opacity 0.47 → 0.04
12. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.31
13. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.27 → 0.13
14. **Dust particle** ×26 (25 moving) · circle — opacity 0.25 → 0.12
15. **Edge ruler bottom** · path — x -2.56 px → 0 px
16. **Edge ruler top** · path — x -37.44 px → -40 px
17. **Timecode readout** · counter — draw progress 0.92 → 1
18. **App window** · group — y 226 px → 224 px
19. **Connector check→model** · line — 2 particles stream along the connector
20. **Connector clean→model** · line — 2 particles stream along the connector
21. **Connector model→dash** · line — 2 particles stream along the connector
22. **Connector src→check** · line — 2 particles stream along the connector
23. **Connector src→clean** · line — 2 particles stream along the connector
24. **Music** — Corporate uplift, main section at 120 bpm, beats 23–24 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:22–00:23 · scene 3 “Run it live” (local 0–1 s) · 66 layers animating in 27 families

1. **Cursor** · group — x 860 px → 560 px; y 528 px → 310 px
2. **Diagonal light sweep** · rect — x 2000 px → 2260 px
3. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
4. **Scene chip label** · text “03 · RUN IT LIVE” — x 56 px → 116 px; opacity 0 → 1
5. **Headline** · text “Run it — and watch every step.” — y 144 px → 112 px; opacity 0 → 1
6. **Sub headline** · text “Live status, row counts and logs on the same can” — y 204 px → 178 px; opacity 0 → 0.82
7. **Cursor click ripple** · circle — scale 0.3 → 0.93; opacity 0 → 0.88
8. **Edge ruler bottom** · path — x 0 px → -37.51 px
9. **Edge ruler top** · path — x -40 px → -2.49 px
10. **Signal meter bar** ×5 · rect — y 1021 px → 1038 px; height 29.44 px → 11.51 px
11. **Rows label** · text “rows processed (demo data)” — opacity 0 → 1
12. **Rows processed counter** · counter — opacity 0 → 1
13. **Ambient blob** ×8 · circle — x 189 px → 201 px; y 619 px → 623 px
14. **Frame bracket top right** · path — scale 0.94 → 1.08; opacity 0.13 → 0.47
15. **Flow chevron** ×3 · path — opacity oscillates around 0.43
16. **Frame bracket top left** · path — scale 0.92 → 1.03; opacity 0.09 → 0.35
17. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.46 → 0.24
18. **Node status light** ×5 · circle — scale oscillates around 1.11; fill #b0bec5 → #feb304
19. **Frame bracket bottom right** · path — scale 1.01 → 1.06; opacity 0.31 → 0.42
20. **Dust particle** ×26 (23 moving) · circle — opacity 0.13 → 0.25
21. **App window** · group — y 228 px → 231 px
22. **Timecode readout** · counter — draw progress 0 → 0.07
23. **Connector check→model** · line — 5 particles stream along the connector
24. **Connector clean→model** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 25–26 of the section
26. **Sound effects** — click @22.9s

#### 00:23–00:24 · scene 3 “Run it live” (local 1–2 s) · 70 layers animating in 28 families

1. **Diagonal light sweep** · rect — x 2260 px → -157 px
2. **Node progress bar** ×5 (1 moving) · rect — width 2 px → 105 px
3. **Cursor click ripple** · circle — scale 0.93 → 1.8; opacity 0.88 → 0
4. **Cursor** · group — x 560 px → 590 px; y 310 px → 318 px
5. **Throughput chart** · chart — opacity 0 → 1; draw progress 0 → 0.19
6. **Signal meter bar** ×5 · rect — y 1038 px → 1022 px; height 11.51 px → 27.74 px
7. **Live panel** · rect — opacity 0 → 1
8. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
9. **Edge ruler top** · path — x -2.49 px → -19.96 px
10. **Ambient blob** ×8 · circle — x 201 px → 212 px; y 623 px → 626 px
11. **Frame bracket bottom right** · path — scale 1.06 → 0.92; opacity 0.42 → 0.09
12. **Sidebar icon schema** · icon — opacity 1 → 0.55
13. **Sidebar icon storage** · icon — opacity 0.55 → 1
14. **Flow chevron** ×3 · path — opacity 0.04 → 0.46
15. **Frame bracket top right** · path — scale 1.08 → 0.97; opacity 0.47 → 0.2
16. **Sub headline** · text “Live status, row counts and logs on the same can” — y 178 px → 172 px; opacity 0.82 → 1
17. **Node status light** ×5 · circle — scale oscillates around 1.16; fill #feb304 → #7fbe2a
18. **Rows processed counter** · counter — draw progress 0 → 0.31
19. **Dust particle** ×26 · circle — y 638 px → 636 px; opacity 0.19 → 0.28
20. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.24 → 0.15
21. **Frame bracket top left** · path — scale oscillates around 1.07; opacity 0.35 → 0.39
22. **Timecode readout** · counter — draw progress 0.07 → 0.14
23. **App window** · group — y 231 px → 232 px
24. **Connector check→model** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 27–28 of the section
26. **Sound effects** — powerOn @23s

#### 00:24–00:25 · scene 3 “Run it live” (local 2–3 s) · 70 layers animating in 26 families

1. **Diagonal light sweep** · rect — x -157 px → -340 px
2. **Cursor** · group — x 590 px → 638 px; y 318 px → 352 px
3. **Node progress bar** ×5 (3 moving) · rect — width 2 px → 70.22 px
4. **Log feed line** · text “extract ✓” — opacity 0 → 1
5. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 29.03 px → 18.62 px
6. **Edge ruler top** · path — x -19.96 px → -37.48 px
7. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
8. **Ambient blob** ×8 · circle — x 212 px → 223 px; y 626 px → 630 px
9. **Sidebar icon query stats** · icon — opacity 0.55 → 1
10. **Sidebar icon storage** · icon — opacity 1 → 0.55
11. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.15 → 0.47
12. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
13. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.39 → 0.09
14. **Frame bracket bottom right** · path — scale 0.92 → 1.03; opacity 0.09 → 0.36
15. **Dust particle** ×26 · circle — y 782 px → 775 px; opacity 0.28 → 0.18
16. **Node status light** ×5 · circle — scale 1 → 1.11; fill #7fbe2a → #00c853
17. **Throughput chart** · chart — draw progress 0.19 → 0.49
18. **Rows processed counter** · counter — draw progress 0.31 → 0.6
19. **App window** · group — y 232 px → 230 px
20. **Timecode readout** · counter — draw progress 0.14 → 0.21
21. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.2 → 0.18
22. **Connector check→model** · line — 5 particles stream along the connector
23. **Connector clean→model** · line — 5 particles stream along the connector
24. **Connector model→dash** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 29–30 of the section
26. **Sound effects** — chime @24.8s

#### 00:25–00:26 · scene 3 “Run it live” (local 3–4 s) · 68 layers animating in 26 families

1. **Cursor** · group — x 638 px → 975 px; y 352 px → 593 px
2. **Diagonal light sweep** · rect — x -340 px → -80 px
3. **Node progress bar** ×5 (2 moving) · rect — width 22.77 px → 116 px
4. **Log feed line** ×2 (1 moving) · text “extract ✓” — opacity 0 → 0.96
5. **Signal meter bar** ×5 (4 moving) · rect — y 1025 px → 1035 px; height 24.91 px → 14.86 px
6. **Dust particle** ×26 · circle — y 506 px → 493 px; opacity 0.17 → 0.27
7. **Ambient blob** ×8 · circle — x 223 px → 233 px; y 630 px → 634 px
8. **Sidebar icon history** · icon — opacity 0.55 → 1
9. **Sidebar icon query stats** · icon — opacity 1 → 0.55
10. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.09 → 0.4
11. **Flow chevron** ×3 · path — opacity 0.04 → 0.46
12. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.18 → 0.47
13. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.47 → 0.19
14. **Node status light** ×5 · circle — scale 1.11 → 1.15; fill #efb405 → #02c852
15. **Throughput chart** · chart — draw progress 0.49 → 0.7
16. **Rows processed counter** · counter — draw progress 0.6 → 0.8
17. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.47
18. **App window** · group — y 230 px → 226 px
19. **Edge ruler bottom** · path — x -2.52 px → 0 px
20. **Edge ruler top** · path — x -37.48 px → -40 px
21. **Timecode readout** · counter — draw progress 0.21 → 0.29
22. **Connector check→model** · line — 5 particles stream along the connector
23. **Connector clean→model** · line — 5 particles stream along the connector
24. **Connector model→dash** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 31–32 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:26–00:27 · scene 3 “Run it live” (local 4–5 s) · 69 layers animating in 26 families

1. **Cursor** · group — x 975 px → 1312 px; y 593 px → 834 px
2. **Diagonal light sweep** · rect — x -80 px → 180 px
3. **Node progress bar** ×5 (2 moving) · rect — width 2 px → 70.22 px
4. **Edge ruler bottom** · path — x 0 px → -37.53 px
5. **Edge ruler top** · path — x -40 px → -2.47 px
6. **Dust particle** ×26 · circle — y 762 px → 741 px; opacity 0.2 → 0.29
7. **Signal meter bar** ×5 · rect — y 1033 px → 1023 px; height 16.78 px → 27.36 px
8. **Sidebar icon groups** · icon — opacity 0.55 → 1
9. **Sidebar icon history** · icon — opacity 1 → 0.55
10. **Ambient blob** ×8 · circle — x 1322 px → 1332 px; y -74.48 px → -70.9 px
11. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.47 → 0.16
12. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
13. **Frame bracket bottom right** · path — scale 1.04 → 0.93; opacity 0.37 → 0.09
14. **Node status light** ×5 · circle — scale 1.15 → 1.02; fill #02c852 → #00c853
15. **Frame bracket bottom left** · path — scale oscillates around 0.92; opacity oscillates around 0.09
16. **Throughput chart** · chart — draw progress 0.7 → 0.85
17. **Rows processed counter** · counter — draw progress 0.8 → 0.91
18. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.4 → 0.33
19. **Timecode readout** · counter — draw progress 0.29 → 0.36
20. **App window** · group — y 226 px → 224 px
21. **Log feed line** ×2 (1 moving) · text “extract ✓” — opacity 0.96 → 1
22. **Connector check→model** · line — 5 particles stream along the connector
23. **Connector clean→model** · line — 5 particles stream along the connector
24. **Connector model→dash** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 33–34 of the section
26. **Sound effects** — chime @26.2s, chime @26.5s

#### 00:27–00:28 · scene 3 “Run it live” (local 5–6 s) · 69 layers animating in 27 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Cursor** · group — x 1312 px → 1360 px; y 834 px → 868 px
3. **Node progress bar** ×5 (1 moving) · rect — width 70.22 px → 120 px
4. **Dust particle** ×26 · circle — y 470 px → 437 px; opacity 0.29 → 0.21
5. **Log feed line** ×3 (1 moving) · text “extract ✓” — opacity 0 → 1
6. **Signal meter bar** ×5 · rect — y 1023 px → 1033 px; height 26.99 px → 16.55 px
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Ambient blob** ×8 · circle — x 1332 px → 1342 px; y -70.9 px → -67.16 px
10. **Frame bracket bottom right** · path — scale 0.93 → 1.05; opacity 0.09 → 0.41
11. **Flow chevron** ×3 · path — opacity oscillates around 0.45
12. **Frame bracket bottom left** · path — scale 0.97 → 1.07; opacity 0.2 → 0.46
13. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.33 → 0.1
14. **Node status light** ×5 · circle — scale oscillates around 1.11; fill #efb405 → #02c852
15. **Sidebar icon groups** · icon — opacity 1 → 0.74
16. **Sidebar icon settings** · icon — opacity 0.55 → 0.81
17. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.16 → 0.24
18. **Throughput chart** · chart — draw progress 0.85 → 0.94
19. **Timecode readout** · counter — draw progress 0.36 → 0.43
20. **Rows processed counter** · counter — draw progress 0.91 → 0.97
21. **Progress rail** · line — draw progress 0.37 → 0.4
22. **App window** · group — y 224 px → 225 px
23. **Connector check→model** · line — 5 particles stream along the connector
24. **Connector clean→model** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 35–36 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:28–00:29 · scene 3 “Run it live” (local 6–7 s) · 69 layers animating in 26 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Node progress bar** ×5 (1 moving) · rect — width 2 px → 91.19 px
3. **Dust particle** ×26 · circle — y 709 px → 664 px; opacity 0.27 → 0.17
4. **Log feed line** ×4 (2 moving) · text “extract ✓” — opacity 1 → 0
5. **Signal meter bar** ×5 · rect — y 1024 px → 1035 px; height 26.48 px → 15.08 px
6. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
7. **Edge ruler top** · path — x -19.87 px → -37.46 px
8. **Ambient blob** ×8 · circle — x 1342 px → 1352 px; y -67.16 px → -63.3 px
9. **Frame bracket top left** · path — scale 0.93 → 1.06; opacity 0.1 → 0.43
10. **Frame bracket bottom left** · path — scale 1.07 → 0.95; opacity 0.46 → 0.14
11. **Flow chevron** ×3 · path — opacity 0.04 → 0.41
12. **Node status light** ×5 · circle — scale oscillates around 1.15; fill #02c852 → #00c853
13. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.24 → 0.45
14. **Sidebar icon groups** · icon — opacity 0.74 → 0.55
15. **Sidebar icon settings** · icon — opacity 0.81 → 1
16. **Frame bracket bottom right** · path — scale 1.05 → 1.01; opacity 0.41 → 0.31
17. **App window** · group — y 225 px → 228 px
18. **Timecode readout** · counter — draw progress 0.43 → 0.5
19. **Throughput chart** · chart — draw progress 0.94 → 0.98
20. **Progress rail** · line — draw progress 0.4 → 0.44
21. **Rows processed counter** · counter — draw progress 0.97 → 1
22. **Connector check→model** · line — 5 particles stream along the connector
23. **Connector clean→model** · line — 5 particles stream along the connector
24. **Connector model→dash** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 37–38 of the section
26. **Sound effects** — chime @28.2s

#### 00:29–00:30 · scene 3 “Run it live” (local 7–8 s) · 67 layers animating in 25 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Dust particle** ×26 · circle — y 391 px → 344 px; opacity 0.17 → 0.27
3. **Node progress bar** ×5 (1 moving) · rect — width 91.19 px → 120 px
4. **Signal meter bar** ×5 · rect — y 1022 px → 1032 px; height 27.61 px → 17.64 px
5. **Frame bracket top right** · path — scale 1.07 → 0.94; opacity 0.45 → 0.12
6. **Ambient blob** ×8 · circle — x 1352 px → 1361 px; y -63.3 px → -59.35 px
7. **Sidebar icon schema** · icon — opacity 0.55 → 1
8. **Sidebar icon settings** · icon — opacity 1 → 0.55
9. **Flow chevron** ×3 · path — opacity 0.41 → 0.04
10. **Node status light** ×5 · circle — scale 1 → 1.12; fill #c9b712 → #00c853
11. **Log feed line** ×3 (1 moving) · text “clean ✓” — opacity 0.7 → 1
12. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.31 → 0.11
13. **Frame bracket top left** · path — scale 1.06 → 1; opacity 0.43 → 0.28
14. **Frame bracket bottom left** · path — scale 0.95 → 0.99; opacity 0.14 → 0.26
15. **App window** · group — y 228 px → 231 px
16. **Edge ruler top** · path — x -37.46 px → -40 px
17. **Edge ruler bottom** · path — x -2.54 px → 0 px
18. **Timecode readout** · counter — draw progress 0.5 → 0.57
19. **Progress rail** · line — draw progress 0.44 → 0.48
20. **Cursor** · group — x 1360 px → 1361 px
21. **Connector check→model** · line — 5 particles stream along the connector
22. **Connector clean→model** · line — 5 particles stream along the connector
23. **Connector model→dash** · line — 5 particles stream along the connector
24. **Connector src→check** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 39–40 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:30–00:31 · scene 3 “Run it live” (local 8–9 s) · 70 layers animating in 27 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Success toast** · rect — x 1280 px → 1338 px; opacity 0 → 0.96
3. **Edge ruler bottom** · path — x 0 px → -37.55 px
4. **Edge ruler top** · path — x -40 px → -2.45 px
5. **Dust particle** ×26 · circle — y 620 px → 588 px; opacity 0.21 → 0.29
6. **Toast icon** · icon — scale 0.8 → 0.98; opacity 0 → 0.88
7. **Log feed line** ×4 (2 moving) · text “clean ✓” — opacity 1 → 0
8. **Toast text** · text “Run complete · 42 s (demo)” — opacity 0 → 0.88
9. **Signal meter bar** ×5 · rect — y 1030 px → 1021 px; height 20.04 px → 28.77 px
10. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.11 → 0.45
11. **Sidebar icon schema** · icon — opacity 1 → 0.55
12. **Sidebar icon storage** · icon — opacity 0.55 → 1
13. **Ambient blob** ×8 · circle — x 1361 px → 1370 px; y -59.35 px → -55.36 px
14. **Flow chevron** ×3 · path — opacity oscillates around 0.45
15. **Frame bracket bottom left** · path — scale 0.99 → 1.07; opacity 0.26 → 0.44
16. **Frame bracket top right** · path — scale 0.94 → 1.01; opacity 0.12 → 0.3
17. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.28 → 0.13
18. **Cursor** · group — x 1361 px → 1364 px; y 869 px → 870 px
19. **Node status light** ×5 · circle — scale oscillates around 1
20. **Timecode readout** · counter — draw progress 0.57 → 0.64
21. **Progress rail** · line — draw progress 0.48 → 0.51
22. **App window** · group — y 231 px → 232 px
23. **Connector check→model** · line — 5 particles stream along the connector
24. **Connector clean→model** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 41–42 of the section
26. **Sound effects** — chime @30s, coin @30.6s

#### 00:31–00:32 · scene 3 “Run it live” (local 9–10 s) · 67 layers animating in 25 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **Dust particle** ×26 · circle — y 311 px → 289 px; opacity 0.29 → 0.2
3. **Signal meter bar** ×5 · rect — y 1025 px → 1035 px; height 24.98 px → 15.18 px
4. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
5. **Edge ruler top** · path — x -2.45 px → -19.78 px
6. **Frame bracket bottom left** · path — scale 1.07 → 0.93; opacity 0.44 → 0.11
7. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.13 → 0.46
8. **Sidebar icon query stats** · icon — opacity 0.55 → 1
9. **Sidebar icon storage** · icon — opacity 1 → 0.55
10. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
11. **Ambient blob** ×8 · circle — x 1370 px → 1379 px; y -55.36 px → -51.37 px
12. **Cursor** · group — x 1364 px → 1370 px; y 870 px → 873 px
13. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.45 → 0.25
14. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.3 → 0.42
15. **Toast icon** · icon — scale 0.98 → 1; opacity 0.88 → 1
16. **Toast text** · text “Run complete · 42 s (demo)” — opacity 0.88 → 1
17. **Node status light** ×5 · circle — scale 1.14 → 1.02
18. **Success toast** · rect — x 1338 px → 1340 px; opacity 0.96 → 1
19. **App window** · group — y 232 px → 230 px
20. **Timecode readout** · counter — draw progress 0.64 → 0.71
21. **Connector check→model** · line — 5 particles stream along the connector
22. **Connector clean→model** · line — 5 particles stream along the connector
23. **Connector model→dash** · line — 5 particles stream along the connector
24. **Connector src→check** · line — 5 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 43–44 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:32–00:33 · scene 3 “Run it live” (local 10–11 s) · 65 layers animating in 23 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Log feed line** ×3 (1 moving) · text “validate ✓” — opacity 1 → 0
3. **Signal meter bar** ×5 · rect — y 1027 px → 1038 px; height 23.2 px → 12.16 px
4. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
5. **Edge ruler top** · path — x -19.78 px → -37.44 px
6. **Dust particle** ×26 · circle — y 566 px → 553 px; opacity 0.27 → 0.17
7. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.42 → 0.09
8. **Sidebar icon history** · icon — opacity 0.55 → 1
9. **Sidebar icon query stats** · icon — opacity 1 → 0.55
10. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
11. **Ambient blob** ×8 · circle — x 302 px → 309 px; y 663 px → 667 px
12. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.46 → 0.22
13. **Frame bracket bottom left** · path — scale 0.93 → 1.01; opacity 0.11 → 0.32
14. **Cursor** · group — x 1370 px → 1376 px; y 873 px → 876 px
15. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.25 → 0.14
16. **Node status light** ×5 · circle — scale oscillates around 1.13
17. **App window** · group — y 230 px → 226 px
18. **Timecode readout** · counter — draw progress 0.71 → 0.79
19. **Connector check→model** · line — 5 particles stream along the connector
20. **Connector clean→model** · line — 5 particles stream along the connector
21. **Connector model→dash** · line — 5 particles stream along the connector
22. **Connector src→check** · line — 5 particles stream along the connector
23. **Connector src→clean** · line — 5 particles stream along the connector
24. **Music** — Corporate uplift, main section at 120 bpm, beats 45–46 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:33–00:34 · scene 3 “Run it live” (local 11–12 s) · 64 layers animating in 22 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Signal meter bar** ×5 · rect — y 1038 px → 1025 px; height 12.16 px → 24.85 px
3. **Frame bracket bottom right** · path — scale 0.95 → 1.08; opacity 0.14 → 0.47
4. **Ambient blob** ×8 · circle — x 309 px → 318 px; y 667 px → 671 px
5. **Flow chevron** ×3 · path — opacity oscillates around 0.42
6. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.09 → 0.35
7. **Dust particle** ×26 · circle — y 275 px → 268 px; opacity 0.18 → 0.28
8. **Cursor** · group — x 1376 px → 1379 px; y 876 px → 877 px
9. **Node status light** ×5 · circle — scale oscillates around 1.14
10. **Frame bracket bottom left** · path — scale 1.01 → 1.05; opacity 0.32 → 0.41
11. **Frame bracket top left** · path — scale oscillates around 0.93; opacity 0.22 → 0.17
12. **Edge ruler top** · path — x -37.44 px → -40 px
13. **Edge ruler bottom** · path — x -2.56 px → 0 px
14. **Timecode readout** · counter — draw progress 0.79 → 0.86
15. **App window** · group — y 226 px → 224 px
16. **Sidebar icon groups** · icon — opacity 0.55 → 0.61
17. **Sidebar icon history** · icon — opacity 1 → 0.94
18. **Connector check→model** · line — 5 particles stream along the connector
19. **Connector clean→model** · line — 5 particles stream along the connector
20. **Connector model→dash** · line — 5 particles stream along the connector
21. **Connector src→check** · line — 5 particles stream along the connector
22. **Connector src→clean** · line — 5 particles stream along the connector
23. **Music** — Corporate uplift, main section at 120 bpm, beats 47–48 of the section
24. **Sound effects** — none this second (music and ambience carry it)

#### 00:34–00:35 · scene 3 “Run it live” (local 12–13 s) · 65 layers animating in 23 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Edge ruler bottom** · path — x 0 px → -37.57 px
3. **Edge ruler top** · path — x -40 px → -2.43 px
4. **Signal meter bar** ×5 · rect — y 1021 px → 1034 px; height 29.03 px → 15.67 px
5. **Frame bracket bottom left** · path — scale 1.05 → 0.92; opacity 0.41 → 0.09
6. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.17 → 0.48
7. **Flow chevron** ×3 · path — opacity 0.04 → 0.46
8. **Ambient blob** ×8 · circle — x 6.24 px → 16.98 px; y 26.91 px → 28.72 px
9. **Frame bracket bottom right** · path — scale 1.08 → 0.97; opacity 0.47 → 0.19
10. **Sidebar icon history** · icon — opacity 0.94 → 0.55
11. **Sidebar icon groups** · icon — opacity 0.61 → 0.97
12. **Dust particle** ×26 · circle — y -124 px → -126 px; opacity 0.15 → 0.27
13. **Node status light** ×5 · circle — scale 1 → 1.15
14. **Timecode readout** · counter — draw progress 0.86 → 0.93
15. **Frame bracket top right** · path — scale oscillates around 1.07; opacity 0.35 → 0.38
16. **Cursor** · group — x 1379 px → 1380 px
17. **Sidebar icon settings** · icon — opacity 0.55 → 0.58
18. **App window** · group — y 224 px → 225 px
19. **Connector check→model** · line — 5 particles stream along the connector
20. **Connector clean→model** · line — 5 particles stream along the connector
21. **Connector model→dash** · line — 5 particles stream along the connector
22. **Connector src→check** · line — 5 particles stream along the connector
23. **Connector src→clean** · line — 5 particles stream along the connector
24. **Music** — Corporate uplift, main section at 120 bpm, beats 49–50 of the section
25. **Sound effects** — none this second (music and ambience carry it)

#### 00:35–00:36 · scene 3 “Run it live” (local 13–14 s) · 63 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 2260 px → -582 px
2. **Signal meter bar** ×5 · rect — y 1021 px → 1031 px; height 29.26 px → 18.86 px
3. **Edge ruler bottom** · path — x -37.57 px → -20.22 px
4. **Edge ruler top** · path — x -2.43 px → -19.78 px
5. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.48 → 0.16
6. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
7. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.38 → 0.08
8. **Ambient blob** ×8 · circle — x 326 px → 335 px; y 675 px → 679 px
9. **Sidebar icon groups** · icon — opacity 0.97 → 0.55
10. **Sidebar icon settings** · icon — opacity 0.58 → 1
11. **Frame bracket bottom left** · path — scale 0.92 → 1.04; opacity 0.09 → 0.38
12. **Node status light** ×5 · circle — scale oscillates around 1
13. **Frame bracket bottom right** · path — scale oscillates around 0.93; opacity oscillates around 0.09
14. **Dust particle** ×26 · circle — opacity 0.13 → 0.26
15. **App window** · group — y 225 px → 228 px
16. **Timecode readout** · counter — draw progress 0.93 → 1
17. **Connector check→model** · line — 5 particles stream along the connector
18. **Connector clean→model** · line — 5 particles stream along the connector
19. **Connector model→dash** · line — 5 particles stream along the connector
20. **Connector src→check** · line — 5 particles stream along the connector
21. **Connector src→clean** · line — 5 particles stream along the connector
22. **Music** — Corporate uplift, main section at 120 bpm, beats 51–52 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 00:36–00:37 · scene 4 “Build together” (local 0–1 s) · 71 layers animating in 28 families

1. **Teammate Ana** · group — x 660 px → 790 px; y 828 px → 643 px
2. **Diagonal light sweep** · rect — x -600 px → -340 px
3. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
4. **Scene chip label** · text “04 · BUILD TOGETHER” — x 56 px → 116 px; opacity 0 → 1
5. **Teammate Chen** · group — x 960 px → 947 px; y 928 px → 869 px
6. **Headline** · text “Build it together, in real time.” — y 144 px → 112 px; opacity 0 → 1
7. **Teammate Ben** · group — x 1460 px → 1424 px; y 428 px → 449 px
8. **Sub headline** · text “Teammates see the same graph, comments and histo” — y 204 px → 178 px; opacity 0 → 0.82
9. **Edge ruler bottom** · path — x 0 px → -37.51 px
10. **Edge ruler top** · path — x -40 px → -2.49 px
11. **Avatar** ×3 · circle — scale 0.8 → 1; opacity 0 → 1
12. **Avatar initial** ×3 · text “A” — opacity 0 → 1
13. **Signal meter bar** ×5 (4 moving) · rect — y 1023 px → 1035 px; height 26.88 px → 15.4 px
14. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.08 → 0.41
15. **Flow chevron** ×3 · path — opacity oscillates around 0.47
16. **Ambient blob** ×8 · circle — x 231 px → 221 px; y 670 px → 673 px
17. **Frame bracket bottom right** · path — scale 0.96 → 1.08; opacity 0.19 → 0.47
18. **Node status light** ×5 · circle — scale oscillates around 1.11; fill #00c853 → #00c853
19. **Frame bracket bottom left** · path — scale oscillates around 1.07; opacity oscillates around 0.47
20. **Dust particle** ×26 (24 moving) · circle — opacity 0.26 → 0.13
21. **App window** · group — y 228 px → 231 px
22. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.16 → 0.23
23. **Timecode readout** · counter — draw progress 0 → 0.08
24. **Connector check→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 53–54 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:37–00:38 · scene 4 “Build together” (local 1–2 s) · 72 layers animating in 28 families

1. **Teammate Ana** · group — x 790 px → 920 px; y 643 px → 458 px; scale 1 → 0.82
2. **Teammate Ben** · group — x 1424 px → 1256 px; y 449 px → 547 px
3. **Diagonal light sweep** · rect — x -340 px → -79.96 px
4. **Teammate Chen** · group — x 947 px → 912 px; y 869 px → 705 px
5. **Avatar** ×4 (2 moving) · circle — scale 0.8 → 1; opacity 0 → 1
6. **Avatar initial** ×4 (2 moving) · text “A” — opacity 0 → 1
7. **Teammate Ana click ripple** · circle — opacity 0 → 0.9
8. **Signal meter bar** ×5 · rect — y 1025 px → 1037 px; height 25.34 px → 12.94 px
9. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
10. **Edge ruler top** · path — x -2.49 px → -19.96 px
11. **Frame bracket bottom right** · path — scale 1.08 → 0.95; opacity 0.47 → 0.14
12. **Sidebar icon schema** · icon — opacity 1 → 0.55
13. **Sidebar icon storage** · icon — opacity 0.55 → 1
14. **Ambient blob** ×8 · circle — x 221 px → 210 px; y 673 px → 675 px
15. **Flow chevron** ×3 · path — opacity 0.47 → 0.04
16. **Frame bracket bottom left** · path — scale 1.03 → 0.92; opacity 0.36 → 0.09
17. **Sub headline** · text “Teammates see the same graph, comments and histo” — y 178 px → 172 px; opacity 0.82 → 1
18. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.23 → 0.46
19. **Dust particle** ×26 · circle — y 396 px → 392 px; opacity 0.27 → 0.15
20. **Node status light** ×5 · circle — scale oscillates around 1.16
21. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.41 → 0.32
22. **Timecode readout** · counter — draw progress 0.08 → 0.17
23. **App window** · group — y 231 px → 232 px
24. **Connector check→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 55–56 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:38–00:39 · scene 4 “Build together” (local 2–3 s) · 70 layers animating in 28 families

1. **Selection box** · rect — width 10 px → 258 px; height 10 px → 387 px; opacity 0 → 0.08
2. **Diagonal light sweep** · rect — x -79.96 px → 180 px
3. **Teammate Ana click ripple** · circle — scale 0.3 → 1.8; opacity 0.9 → 0
4. **Teammate Chen click ripple** · circle — scale 0.3 → 1.79; opacity oscillates around 0.9
5. **Teammate Ben** · group — x 1256 px → 1220 px; y 547 px → 568 px; scale 1 → 0.82
6. **Signal meter bar** ×5 · rect — y 1035 px → 1021 px; height 14.73 px → 28.56 px
7. **Teammate Ben click ripple** · circle — opacity 0 → 0.9
8. **Teammate Ana** · group — x 920 px → 930 px; y 458 px → 463 px; scale 0.82 → 1
9. **Edge ruler top** · path — x -19.96 px → -37.48 px
10. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
11. **Frame bracket top left** · path — scale 1.07 → 0.94; opacity 0.46 → 0.12
12. **Frame bracket bottom left** · path — scale 0.92 → 1.06; opacity 0.09 → 0.42
13. **Sidebar icon query stats** · icon — opacity 0.55 → 1
14. **Sidebar icon storage** · icon — opacity 1 → 0.55
15. **Ambient blob** ×8 · circle — x 210 px → 199 px; y 675 px → 677 px
16. **Teammate Chen** · group — x 912 px → 915 px; y 705 px → 700 px; scale oscillates around 0.82
17. **Flow chevron** ×3 · path — opacity oscillates around 0.46
18. **Dust particle** ×26 · circle — y 392 px → 383 px; opacity 0.15 → 0.22
19. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.32 → 0.11
20. **Frame bracket bottom right** · path — scale 0.95 → 0.99; opacity 0.14 → 0.25
21. **Node status light** ×5 · circle — scale 1 → 1.11
22. **Timecode readout** · counter — draw progress 0.17 → 0.25
23. **App window** · group — y 232 px → 230 px
24. **Connector check→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 57–58 of the section
26. **Sound effects** — click @38s

#### 00:39–00:40 · scene 4 “Build together” (local 3–4 s) · 68 layers animating in 26 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Teammate Chen** · group — x 915 px → 1035 px; y 700 px → 763 px
3. **Teammate Ben click ripple** · circle — scale 0.3 → 1.8; opacity 0.9 → 0
4. **Teammate Ana** · group — x 930 px → 959 px; y 463 px → 477 px
5. **Signal meter bar** ×5 · rect — y 1023 px → 1037 px; height 26.53 px → 12.6 px
6. **Dust particle** ×26 · circle — y 252 px → 233 px; opacity 0.28 → 0.18
7. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.11 → 0.44
8. **Sidebar icon history** · icon — opacity 0.55 → 1
9. **Sidebar icon query stats** · icon — opacity 1 → 0.55
10. **Ambient blob** ×8 · circle — x 199 px → 187 px; y 677 px → 679 px
11. **Teammate Ben** · group — x 1220 px → 1223 px; y 568 px → 571 px; scale 0.82 → 1
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.41
13. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.25 → 0.45
14. **Frame bracket top left** · path — scale 0.94 → 1; opacity 0.12 → 0.29
15. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.42 → 0.3
16. **Selection box** · rect — width 258 px → 260 px; height 387 px → 390 px
17. **App window** · group — y 230 px → 226 px
18. **Edge ruler bottom** · path — x -2.52 px → 0 px
19. **Edge ruler top** · path — x -37.48 px → -40 px
20. **Timecode readout** · counter — draw progress 0.25 → 0.33
21. **Node status light** ×5 · circle — scale 1.11 → 1.15
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 59–60 of the section
26. **Sound effects** — click @39s

#### 00:40–00:41 · scene 4 “Build together” (local 4–5 s) · 70 layers animating in 27 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Teammate Chen** · group — x 1035 px → 1155 px; y 763 px → 826 px
3. **Comment bubble** · group — scale 0.6 → 1; opacity 0 → 1
4. **Edge ruler bottom** · path — x 0 px → -37.53 px
5. **Edge ruler top** · path — x -40 px → -2.47 px
6. **Dust particle** ×26 · circle — y 513 px → 484 px; opacity 0.26 → 0.15
7. **Teammate Ben** · group — x 1223 px → 1237 px; y 571 px → 585 px
8. **Signal meter bar** ×5 · rect — y 1037 px → 1030 px; height 12.6 px → 20.44 px
9. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.45 → 0.11
10. **Sidebar icon groups** · icon — opacity 0.55 → 1
11. **Sidebar icon history** · icon — opacity 1 → 0.55
12. **Ambient blob** ×8 · circle — x 630 px → 639 px; y -56.25 px → -60.15 px
13. **Teammate Ana** · group — x 959 px → 950 px; y 477 px → 481 px
14. **Flow chevron** ×3 · path — opacity 0.41 → 0.04
15. **Typing dot** ×3 (2 moving) · circle — y 94 px → 86.26 px
16. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.44 → 0.26
17. **Frame bracket bottom left** · path — scale 1.01 → 0.94; opacity 0.3 → 0.12
18. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.29 → 0.43
19. **Node status light** ×5 · circle — scale 1.15 → 1.02
20. **Timecode readout** · counter — draw progress 0.33 → 0.42
21. **App window** · group — y 226 px → 224 px
22. **Progress rail** · line — draw progress 0.57 → 0.6
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 61–62 of the section
26. **Sound effects** — pop @40.4s

#### 00:41–00:42 · scene 4 “Build together” (local 5–6 s) · 68 layers animating in 26 families

1. **Teammate Ana** · group — x 950 px → 722 px; y 481 px → 545 px
2. **Diagonal light sweep** · rect — x 700 px → 960 px
3. **Dust particle** ×26 · circle — y 203 px → 158 px; opacity 0.2 → 0.29
4. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
5. **Edge ruler top** · path — x -2.47 px → -19.87 px
6. **Signal meter bar** ×5 (4 moving) · rect — y 1030 px → 1021 px; height 20.44 px → 28.7 px
7. **Ambient blob** ×8 · circle — x 639 px → 649 px; y -60.15 px → -64.11 px
8. **Frame bracket bottom left** · path — scale 0.94 → 1.07; opacity 0.12 → 0.45
9. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.43 → 0.1
10. **Flow chevron** ×3 · path — opacity oscillates around 0.45
11. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.31
12. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
13. **Teammate Chen** · group — x oscillates around 1160 px; y oscillates around 828 px
14. **Sidebar icon groups** · icon — opacity 1 → 0.78
15. **Sidebar icon settings** · icon — opacity 0.55 → 0.78
16. **Teammate Ben** · group — x 1237 px → 1240 px; y 585 px → 588 px
17. **Frame bracket top right** · path — scale 0.99 → 0.94; opacity 0.26 → 0.14
18. **Timecode readout** · counter — draw progress 0.42 → 0.5
19. **Progress rail** · line — draw progress 0.6 → 0.64
20. **App window** · group — y 224 px → 225 px
21. **Node status light** ×5 · circle — scale 1.02 → 1
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 63–64 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:42–00:43 · scene 4 “Build together” (local 6–7 s) · 70 layers animating in 28 families

1. **Version history panel** · group — x 1920 px → 1560 px; opacity 0 → 1
2. **Diagonal light sweep** · rect — x 960 px → 1220 px
3. **Teammate Chen** · group — x 1155 px → 1030 px; y 826 px → 768 px
4. **Teammate Ana** · group — x 722 px → 640 px; y 545 px → 568 px; scale 1 → 0.82
5. **Dust particle** ×26 · circle — y 292 px → 249 px; opacity 0.16 → 0.23
6. **Teammate Ben** · group — x 1240 px → 1270 px; y 588 px → 584 px
7. **Teammate Ana click ripple** · circle — opacity 0 → 0.9
8. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
9. **Edge ruler top** · path — x -19.87 px → -37.46 px
10. **Ambient blob** ×8 · circle — x 649 px → 661 px; y -64.11 px → -68.11 px
11. **Frame bracket top right** · path — scale 0.94 → 1.07; opacity 0.14 → 0.46
12. **Signal meter bar** ×5 (4 moving) · rect — y 1026 px → 1032 px; height 24.19 px → 17.74 px
13. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
14. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.1 → 0.34
15. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.45 → 0.24
16. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
17. **Sidebar icon groups** · icon — opacity 0.78 → 0.55
18. **Sidebar icon settings** · icon — opacity 0.78 → 1
19. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.31 → 0.41
20. **Node status light** ×5 · circle — scale oscillates around 1.15
21. **App window** · group — y 225 px → 228 px
22. **Timecode readout** · counter — draw progress 0.5 → 0.58
23. **Progress rail** · line — draw progress 0.64 → 0.67
24. **Connector check→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 65–66 of the section
26. **Sound effects** — whoosh @42.2s

#### 00:43–00:44 · scene 4 “Build together” (local 7–8 s) · 78 layers animating in 29 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **Teammate Chen** · group — x 1030 px → 905 px; y 768 px → 710 px
3. **Teammate Ben** · group — x 1270 px → 1410 px; y 584 px → 562 px
4. **History entry** ×4 · text “v14 · Ben re-wired Validate” — x -10 px → 50 px; opacity 0 → 1
5. **Teammate Ana click ripple** · circle — scale 0.3 → 1.8; opacity 0.9 → 0
6. **History dot** ×4 · circle — scale 0.8 → 1; opacity 0 → 1
7. **Dust particle** ×26 · circle — y 112 px → 81.9 px; opacity 0.28 → 0.17
8. **Signal meter bar** ×5 · rect — y 1032 px → 1022 px; height 17.65 px → 27.92 px
9. **Ambient blob** ×8 · circle — x 661 px → 673 px; y -68.11 px → -72.09 px
10. **Sidebar icon schema** · icon — opacity 0.55 → 1
11. **Sidebar icon settings** · icon — opacity 1 → 0.55
12. **Frame bracket bottom right** · path — scale 1.05 → 0.93; opacity 0.41 → 0.1
13. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
14. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.46 → 0.21
15. **Teammate Ana** · group — x 640 px → 641 px; y 568 px → 569 px; scale 0.82 → 1
16. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
17. **Node status light** ×5 · circle — scale 1 → 1.12
18. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.24 → 0.15
19. **App window** · group — y 228 px → 231 px
20. **Edge ruler top** · path — x -37.46 px → -40 px
21. **Edge ruler bottom** · path — x -2.54 px → 0 px
22. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.34 → 0.39
23. **Timecode readout** · counter — draw progress 0.58 → 0.67
24. **Progress rail** · line — draw progress 0.67 → 0.7
25. **Music** — Corporate uplift, main section at 120 bpm, beats 67–68 of the section
26. **Sound effects** — click @43s

#### 00:44–00:45 · scene 4 “Build together” (local 8–9 s) · 74 layers animating in 29 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **Teammate Chen click ripple** · circle — scale 0.3 → 1.79; opacity oscillates around 0.9
3. **History entry** ×4 (2 moving) · text “v14 · Ben re-wired Validate” — x 15.28 px → 50 px; opacity 0.42 → 1
4. **Teammate Ben** · group — x 1410 px → 1440 px; y 562 px → 558 px; scale 1 → 0.82
5. **Edge ruler bottom** · path — x 0 px → -37.55 px
6. **Edge ruler top** · path — x -40 px → -2.45 px
7. **Signal meter bar** ×5 · rect — y 1022 px → 1037 px; height 27.92 px → 13.43 px
8. **Teammate Ben click ripple** · circle — opacity 0 → 0.9
9. **History dot** ×4 (2 moving) · circle — scale 0.88 → 1; opacity 0.42 → 1
10. **Dust particle** ×26 · circle — y 368 px → 350 px; opacity 0.25 → 0.15
11. **Teammate Ana** · group — x 641 px → 650 px; y 569 px → 578 px
12. **Ambient blob** ×8 · circle — x 673 px → 685 px; y -72.09 px → -76.03 px
13. **Sidebar icon schema** · icon — opacity 1 → 0.55
14. **Sidebar icon storage** · icon — opacity 0.55 → 1
15. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.15 → 0.47
16. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.39 → 0.09
17. **Teammate Chen** · group — x 905 px → 900 px; y 710 px → 708 px; scale oscillates around 0.82
18. **Frame bracket bottom right** · path — scale 0.93 → 1.03; opacity 0.1 → 0.36
19. **Flow chevron** ×3 · path — opacity 0.04 → 0.35
20. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
21. **Node status light** ×5 · circle — scale oscillates around 1
22. **Timecode readout** · counter — draw progress 0.67 → 0.75
23. **Frame bracket top right** · path — scale oscillates around 0.92; opacity 0.21 → 0.18
24. **App window** · group — y 231 px → 232 px
25. **Music** — Corporate uplift, main section at 120 bpm, beats 69–70 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:45–00:46 · scene 4 “Build together” (local 9–10 s) · 69 layers animating in 26 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **Teammate Ben click ripple** · circle — scale 0.3 → 1.8; opacity 0.9 → 0
3. **Teammate Ana** · group — x 650 px → 670 px; y 578 px → 598 px
4. **Signal meter bar** ×5 · rect — y 1037 px → 1023 px; height 13.43 px → 27.44 px
5. **Edge ruler bottom** · path — x -37.55 px → -20.22 px
6. **Edge ruler top** · path — x -2.45 px → -19.78 px
7. **Ambient blob** ×8 · circle — x 685 px → 697 px; y -76.03 px → -79.88 px
8. **Teammate Ben** · group — x 1440 px → 1436 px; y 558 px → 562 px; scale 0.82 → 1
9. **Sidebar icon query stats** · icon — opacity 0.55 → 1
10. **Sidebar icon storage** · icon — opacity 1 → 0.55
11. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.09 → 0.4
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
13. **Dust particle** ×26 · circle — y 201 px → 192 px; opacity 0.26 → 0.15
14. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.18 → 0.47
15. **Teammate Chen** · group — x 900 px → 906 px; y 708 px → 714 px
16. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.47 → 0.18
17. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
18. **Frame bracket bottom right** · path — scale oscillates around 1.08; opacity oscillates around 0.47
19. **Node status light** ×5 · circle — scale 1.14 → 1.01
20. **Timecode readout** · counter — draw progress 0.75 → 0.83
21. **App window** · group — y 232 px → 230 px
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 71–72 of the section
26. **Sound effects** — click @45s

#### 00:46–00:47 · scene 4 “Build together” (local 10–11 s) · 68 layers animating in 25 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Teammate Ben** · group — x 1436 px → 1414 px; y 562 px → 584 px
3. **Teammate Chen** · group — x 906 px → 918 px; y 714 px → 726 px
4. **Signal meter bar** ×5 · rect — y 1026 px → 1036 px; height 24.25 px → 13.66 px
5. **Teammate Ana** · group — x 670 px → 679 px; y 598 px → 607 px
6. **Edge ruler bottom** · path — x -20.22 px → -2.56 px
7. **Edge ruler top** · path — x -19.78 px → -37.44 px
8. **Ambient blob** ×8 · circle — x 697 px → 708 px; y -79.88 px → -83.59 px
9. **Sidebar icon history** · icon — opacity 0.55 → 1
10. **Sidebar icon query stats** · icon — opacity 1 → 0.55
11. **Frame bracket top right** · path — scale 1.08 → 0.95; opacity 0.47 → 0.15
12. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
13. **Frame bracket bottom right** · path — scale 1.04 → 0.92; opacity 0.37 → 0.09
14. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
15. **Dust particle** ×26 · circle — y 797 px → 794 px; opacity 0.24 → 0.13
16. **Frame bracket bottom left** · path — scale oscillates around 0.93; opacity oscillates around 0.09
17. **Node status light** ×5 · circle — scale oscillates around 1.14
18. **App window** · group — y 230 px → 226 px
19. **Frame bracket top left** · path — scale 1.05 → 1.02; opacity 0.4 → 0.33
20. **Timecode readout** · counter — draw progress 0.83 → 0.92
21. **Connector check→model** · line — 3 particles stream along the connector
22. **Connector clean→model** · line — 3 particles stream along the connector
23. **Connector model→dash** · line — 3 particles stream along the connector
24. **Connector src→check** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 73–74 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:47–00:48 · scene 4 “Build together” (local 11–12 s) · 66 layers animating in 25 families

1. **Diagonal light sweep** · rect — x 2260 px → -582 px
2. **Signal meter bar** ×5 · rect — y 1024 px → 1034 px; height 25.82 px → 15.78 px
3. **Frame bracket bottom right** · path — scale 0.92 → 1.06; opacity 0.09 → 0.42
4. **Sidebar icon groups** · icon — opacity 0.55 → 1
5. **Sidebar icon history** · icon — opacity 1 → 0.55
6. **Flow chevron** ×3 · path — opacity 0.04 → 0.48
7. **Ambient blob** ×8 · circle — x 708 px → 717 px; y -83.59 px → -87.15 px
8. **Frame bracket bottom left** · path — scale 0.97 → 1.08; opacity 0.2 → 0.47
9. **Frame bracket top left** · path — scale 1.02 → 0.93; opacity 0.33 → 0.09
10. **Teammate Ben** · group — x 1414 px → 1410 px; y 584 px → 588 px
11. **Typing dot** ×3 (2 moving) · circle — y oscillates around 94 px
12. **Node status light** ×5 · circle — scale oscillates around 1.14
13. **Dust particle** ×26 (24 moving) · circle — opacity 0.13 → 0.25
14. **Teammate Chen** · group — x 918 px → 920 px; y 726 px → 728 px
15. **Frame bracket top right** · path — scale 0.95 → 0.98; opacity 0.15 → 0.24
16. **Edge ruler bottom** · path — x -2.56 px → 0 px
17. **Edge ruler top** · path — x -37.44 px → -40 px
18. **Teammate Ana** · group — x 679 px → 680 px; y 607 px → 608 px
19. **Timecode readout** · counter — draw progress 0.92 → 1
20. **App window** · group — y 226 px → 224 px
21. **Connector check→model** · line — 3 particles stream along the connector
22. **Connector clean→model** · line — 3 particles stream along the connector
23. **Connector model→dash** · line — 3 particles stream along the connector
24. **Connector src→check** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 75–76 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:48–00:49 · scene 5 “Ship it” (local 0–1 s) · 69 layers animating in 27 families

1. **Cursor** · group — x 1300 px → 955 px; y 900 px → 469 px
2. **Diagonal light sweep** · rect — x -600 px → -340 px
3. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
4. **Scene chip label** · text “05 · SHIP IT” — x 56 px → 116 px; opacity 0 → 1
5. **Headline** · text “Ship to production in one click.” — y 144 px → 112 px; opacity 0 → 1
6. **Sub headline** · text “Checks, approvals and rollout — tracked on the s” — y 204 px → 178 px; opacity 0 → 0.82
7. **Region icon** ×3 · icon — rotation 0° → 39.99°
8. **Edge ruler bottom** · path — x 0 px → -37.51 px
9. **Edge ruler top** · path — x -40 px → -2.49 px
10. **Deploy modal** · group — scale 0.9 → 1; opacity 0 → 1
11. **Signal meter bar** ×5 · rect — y 1034 px → 1022 px; height 15.81 px → 28.28 px
12. **Frame bracket top left** · path — scale 0.93 → 1.07; opacity 0.09 → 0.44
13. **Frame bracket bottom left** · path — scale 1.08 → 0.94; opacity 0.48 → 0.13
14. **Flow chevron** ×3 · path — opacity 0.48 → 0.04
15. **Ambient blob** ×8 · circle — x 41.23 px → 31.92 px; y 73.32 px → 77.13 px
16. **Modal scrim** · rect — opacity 0 → 0.35
17. **Frame bracket top right** · path — scale 0.98 → 1.07; opacity 0.24 → 0.46
18. **Node status light** ×5 · circle — scale oscillates around 1.11; fill #00c853 → #00c853
19. **Frame bracket bottom right** · path — scale 1.06 → 1.01; opacity 0.42 → 0.31
20. **Dust particle** ×26 (24 moving) · circle — y 337 px → 337 px; opacity 0.25 → 0.14
21. **App window** · group — y 228 px → 231 px
22. **Timecode readout** · counter — draw progress 0 → 0.1
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 77–78 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:49–00:50 · scene 5 “Ship it” (local 1–2 s) · 72 layers animating in 27 families

1. **Diagonal light sweep** · rect — x -340 px → -80 px
2. **Cursor click ripple** ×2 · circle — scale 0.3 → 1.8; opacity oscillates around 0.88
3. **Cursor** · group — x 955 px → 920 px; y 469 px → 489 px; scale 1 → 0.82
4. **Region icon** ×3 · icon — rotation 39.99° → 80.01°
5. **Toggle knob** ×3 (1 moving) · circle — x 324 px → 356 px
6. **Signal meter bar** ×5 · rect — y 1022 px → 1037 px; height 28.32 px → 13.34 px
7. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
8. **Edge ruler top** · path — x -2.49 px → -19.96 px
9. **Frame bracket top right** · path — scale 1.07 → 0.93; opacity 0.46 → 0.11
10. **Ambient blob** ×8 · circle — x 31.92 px → 21.79 px; y 77.13 px → 80.81 px
11. **Sidebar icon schema** · icon — opacity 1 → 0.55
12. **Sidebar icon storage** · icon — opacity 0.55 → 1
13. **Flow chevron** ×3 · path — opacity oscillates around 0.46
14. **Sub headline** · text “Checks, approvals and rollout — tracked on the s” — y 178 px → 172 px; opacity 0.82 → 1
15. **Frame bracket bottom right** · path — scale 1.01 → 0.93; opacity 0.31 → 0.11
16. **Dust particle** ×26 · circle — y 337 px → 332 px; opacity 0.14 → 0.25
17. **Frame bracket top left** · path — scale 1.07 → 1; opacity 0.44 → 0.27
18. **Toggle track** ×3 (1 moving) · rect — fill #cfd8dc → #3f51b5
19. **Frame bracket bottom left** · path — scale 0.94 → 0.99; opacity 0.13 → 0.26
20. **Node status light** ×5 · circle — scale oscillates around 1.16
21. **Timecode readout** · counter — draw progress 0.1 → 0.2
22. **App window** · group — y 231 px → 232 px
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 79–80 of the section
26. **Sound effects** — click @49.4s

#### 00:50–00:51 · scene 5 “Ship it” (local 2–3 s) · 73 layers animating in 26 families

1. **Diagonal light sweep** · rect — x -80 px → 180 px
2. **Cursor** · group — x 920 px → 934 px; y 489 px → 562 px; scale 0.82 → 1
3. **Cursor click ripple** ×2 · circle — scale 0.3 → 1.8; opacity 0.9 → 0
4. **Region icon** ×3 · icon — rotation 80.01° → 120°
5. **Toggle knob** ×3 (2 moving) · circle — x 324 px → 356 px
6. **Signal meter bar** ×5 · rect — y 1024 px → 1038 px; height 26.47 px → 12.14 px
7. **Edge ruler top** · path — x -19.96 px → -37.48 px
8. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
9. **Dust particle** ×26 · circle — y 183 px → 170 px; opacity 0.14 → 0.24
10. **Frame bracket bottom right** · path — scale 0.93 → 1.07; opacity 0.11 → 0.45
11. **Ambient blob** ×8 · circle — x 21.79 px → 11.18 px; y 80.81 px → 84.32 px
12. **Sidebar icon query stats** · icon — opacity 0.55 → 1
13. **Sidebar icon storage** · icon — opacity 1 → 0.55
14. **Flow chevron** ×3 · path — opacity 0.04 → 0.41
15. **Frame bracket top right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.3
16. **Frame bracket bottom left** · path — scale 0.99 → 1.06; opacity 0.26 → 0.44
17. **Toggle track** ×3 (2 moving) · rect — fill #cfd8dc → #3f51b5
18. **Frame bracket top left** · path — scale 1 → 0.94; opacity 0.27 → 0.13
19. **Node status light** ×5 · circle — scale 1 → 1.11
20. **Timecode readout** · counter — draw progress 0.2 → 0.3
21. **App window** · group — y 232 px → 230 px
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 81–82 of the section
26. **Sound effects** — click @50s, click @50.6s

#### 00:51–00:52 · scene 5 “Ship it” (local 3–4 s) · 71 layers animating in 27 families

1. **Cursor** · group — x 934 px → 1236 px; y 562 px → 751 px
2. **Diagonal light sweep** · rect — x 180 px → 440 px
3. **Check label** · text “Schema checks” — x 422 px → 482 px; opacity 0 → 1
4. **Region icon** ×3 · icon — rotation 120° → 160°
5. **Check icon** · icon — scale 0.8 → 1; opacity 0 → 1
6. **Dust particle** ×26 · circle — y 30.66 px → 4.13 px; opacity 0.27 → 0.15
7. **Signal meter bar** ×5 · rect — y 1022 px → 1031 px; height 27.64 px → 18.58 px
8. **Ambient blob** ×8 · circle — x 11.18 px → 0.4 px; y 84.32 px → 87.62 px
9. **Frame bracket bottom left** · path — scale 1.06 → 0.93; opacity 0.44 → 0.11
10. **Frame bracket top left** · path — scale 0.94 → 1.07; opacity 0.13 → 0.46
11. **Sidebar icon history** · icon — opacity 0.55 → 1
12. **Sidebar icon query stats** · icon — opacity 1 → 0.55
13. **Flow chevron** ×3 · path — opacity 0.42 → 0.04
14. **Frame bracket bottom right** · path — scale 1.07 → 0.99; opacity 0.45 → 0.25
15. **Cursor click ripple** · circle — scale 1.74 → 1.8; opacity 0.13 → 0
16. **Frame bracket top right** · path — scale 1.01 → 1.06; opacity 0.3 → 0.42
17. **App window** · group — y 230 px → 226 px
18. **Timecode readout** · counter — draw progress 0.3 → 0.4
19. **Edge ruler bottom** · path — x -2.52 px → 0 px
20. **Edge ruler top** · path — x -37.48 px → -40 px
21. **Node status light** ×5 · circle — scale 1.11 → 1.15
22. **Progress rail** · line — draw progress 0.74 → 0.77
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, main section at 120 bpm, beats 83–84 of the section
26. **Sound effects** — tick @51.4s

#### 00:52–00:53 · scene 5 “Ship it” (local 4–5 s) · 72 layers animating in 26 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Check label** ×3 (2 moving) · text “Schema checks” — x 422 px → 482 px; opacity 0 → 1
3. **Dust particle** ×26 · circle — y 4.13 px → -39.62 px; opacity 0.15 → 0.22
4. **Region icon** ×3 · icon — rotation 160° → 200°
5. **Edge ruler bottom** · path — x 0 px → -37.53 px
6. **Edge ruler top** · path — x -40 px → -2.47 px
7. **Check icon** ×3 (2 moving) · icon — scale 0.8 → 1; opacity 0 → 1
8. **Cursor** · group — x 1236 px → 1250 px; y 751 px → 760 px
9. **Signal meter bar** ×5 · rect — y 1029 px → 1021 px; height 20.71 px → 28.71 px
10. **Ambient blob** ×8 · circle — x 0.4 px → -10.18 px; y 87.62 px → 90.67 px
11. **Sidebar icon groups** · icon — opacity 0.55 → 1
12. **Sidebar icon history** · icon — opacity 1 → 0.55
13. **Frame bracket top right** · path — scale 1.06 → 0.93; opacity 0.42 → 0.1
14. **Flow chevron** ×3 · path — opacity oscillates around 0.45
15. **Frame bracket top left** · path — scale 1.07 → 0.97; opacity 0.46 → 0.21
16. **Frame bracket bottom left** · path — scale 0.93 → 1.02; opacity 0.11 → 0.32
17. **Frame bracket bottom right** · path — scale 0.99 → 0.95; opacity 0.25 → 0.15
18. **Node status light** ×5 · circle — scale 1.15 → 1.03
19. **Timecode readout** · counter — draw progress 0.4 → 0.5
20. **App window** · group — y 226 px → 224 px
21. **Progress rail** · line — draw progress 0.77 → 0.8
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 1–2 of the section
26. **Sound effects** — tick @52.1s, tick @52.8s

#### 00:53–00:54 · scene 5 “Ship it” (local 5–6 s) · 71 layers animating in 28 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Rollout percent** · counter — opacity 0 → 1; draw progress 0 → 0.58
3. **Dust particle** ×26 · circle — y -39.62 px → -83.36 px; opacity 0.22 → 0.29
4. **Region icon** ×3 · icon — rotation 200° → 240°
5. **Progress ring** · path — opacity 0 → 0.58; draw progress 0 → 0.58
6. **Check label** ×3 (1 moving) · text “Schema checks” — x 464 px → 482 px; opacity 0.7 → 1
7. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
8. **Edge ruler top** · path — x -2.47 px → -19.87 px
9. **Signal meter bar** ×5 (4 moving) · rect — y 1026 px → 1033 px; height 23.96 px → 16.86 px
10. **Ambient blob** ×8 · circle — x 170 px → 181 px; y 665 px → 662 px
11. **Frame bracket bottom right** · path — scale 0.95 → 1.07; opacity 0.15 → 0.46
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.45
13. **Frame bracket top right** · path — scale 0.93 → 1.03; opacity 0.1 → 0.36
14. **Check icon** ×3 (1 moving) · icon — scale 0.94 → 1; opacity 0.7 → 1
15. **Cursor** · group — x 1250 px → 1255 px; y 760 px → 764 px
16. **Sidebar icon groups** · icon — opacity 1 → 0.82
17. **Sidebar icon settings** · icon — opacity 0.55 → 0.73
18. **Frame bracket bottom left** · path — scale 1.02 → 1.05; opacity 0.32 → 0.4
19. **Timecode readout** · counter — draw progress 0.5 → 0.6
20. **Frame bracket top left** · path — scale oscillates around 0.92; opacity 0.21 → 0.18
21. **Progress rail** · line — draw progress 0.8 → 0.84
22. **App window** · group — y 224 px → 225 px
23. **Node status light** ×5 · circle — scale 1.03 → 1
24. **Connector check→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 3–4 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:54–00:55 · scene 5 “Ship it” (local 6–7 s) · 72 layers animating in 27 families

1. **Diagonal light sweep** · rect — x 960 px → 1220 px
2. **Region icon** ×3 · icon — rotation 240° → 280°
3. **Dust particle** ×26 · circle — y 59.7 px → 34.09 px; opacity 0.15 → 0.25
4. **Cursor** · group — x 1255 px → 1270 px; y 764 px → 776 px
5. **Progress ring** · path — opacity 0.58 → 0.96; draw progress 0.58 → 0.96
6. **Signal meter bar** ×5 · rect — y 1027 px → 1037 px; height 22.52 px → 13.29 px
7. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
8. **Edge ruler top** · path — x -19.87 px → -37.46 px
9. **Ambient blob** ×8 · circle — x 181 px → 192 px; y 662 px → 658 px
10. **Frame bracket bottom left** · path — scale 1.05 → 0.93; opacity 0.4 → 0.09
11. **Flow chevron** ×3 · path — opacity 0.45 → 0.04
12. **Frame bracket top left** · path — scale 0.96 → 1.08; opacity 0.18 → 0.47
13. **Rollout percent** · counter — draw progress 0.58 → 0.96
14. **Frame bracket bottom right** · path — scale 1.07 → 0.97; opacity 0.46 → 0.19
15. **Sidebar icon groups** · icon — opacity 0.82 → 0.55
16. **Sidebar icon settings** · icon — opacity 0.73 → 1
17. **Region card** ×3 (2 moving) · rect — fill #f3f5f9 → #e8f5e9
18. **Frame bracket top right** · path — scale oscillates around 1.08; opacity oscillates around 0.47
19. **Node status light** ×5 · circle — scale oscillates around 1.15
20. **App window** · group — y 225 px → 228 px
21. **Timecode readout** · counter — draw progress 0.6 → 0.7
22. **Progress rail** · line — draw progress 0.84 → 0.86
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 5–6 of the section
26. **Sound effects** — none this second (music and ambience carry it)

#### 00:55–00:56 · scene 5 “Ship it” (local 7–8 s) · 71 layers animating in 27 families

1. **Diagonal light sweep** · rect — x 1220 px → 1480 px
2. **spark** · path — rotation 0° → 2.83°; scale 0 → 1.12; opacity 0 → 1
3. **Region icon** ×3 · icon — rotation 280° → 320°
4. **Cursor** · group — x 1270 px → 1291 px; y 776 px → 793 px
5. **Signal meter bar** ×5 · rect — y 1037 px → 1025 px; height 13.29 px → 25.15 px
6. **Dust particle** ×26 · circle — y -110 px → -124 px; opacity 0.26 → 0.16
7. **Ambient blob** ×8 · circle — x 192 px → 204 px; y 658 px → 655 px
8. **Sidebar icon schema** · icon — opacity 0.55 → 1
9. **Sidebar icon settings** · icon — opacity 1 → 0.55
10. **Frame bracket top left** · path — scale 1.08 → 0.95; opacity 0.47 → 0.16
11. **Frame bracket top right** · path — scale 1.04 → 0.92; opacity 0.37 → 0.09
12. **Frame bracket bottom left** · path — scale 0.93 → 1.04; opacity 0.09 → 0.38
13. **Flow chevron** ×3 · path — opacity oscillates around 0.43
14. **Region card** ×3 (1 moving) · rect — fill #f3f5f9 → #e8f5e9
15. **Frame bracket bottom right** · path — scale oscillates around 0.92; opacity oscillates around 0.09
16. **Node status light** ×5 · circle — scale 1 → 1.13
17. **App window** · group — y 228 px → 231 px
18. **Timecode readout** · counter — draw progress 0.7 → 0.8
19. **Edge ruler top** · path — x -37.46 px → -40 px
20. **Edge ruler bottom** · path — x -2.54 px → 0 px
21. **Progress ring** · path — opacity 0.96 → 1; draw progress 0.96 → 1
22. **Rollout percent** · counter — draw progress 0.96 → 1
23. **Connector check→model** · line — 3 particles stream along the connector
24. **Connector clean→model** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 7–8 of the section
26. **Sound effects** — arpRiser @55.9s, chime @55.92s

#### 00:56–00:57 · scene 5 “Ship it” (local 8–9 s) · 78 layers animating in 24 families

1. **Diagonal light sweep** · rect — x 1480 px → 1740 px
2. **spark** ×11 · path — rotation 0° → 90°; scale oscillates around 1.19; opacity 0 → 1
3. **Region icon** ×3 · icon — rotation 320° → 360°
4. **Edge ruler bottom** · path — x 0 px → -37.55 px
5. **Edge ruler top** · path — x -40 px → -2.45 px
6. **Signal meter bar** ×5 · rect — y 1021 px → 1034 px; height 28.63 px → 16.45 px
7. **Ambient blob** ×8 · circle — x 204 px → 215 px; y 655 px → 651 px
8. **Cursor** · group — x 1291 px → 1299 px; y 793 px → 799 px
9. **Sidebar icon schema** · icon — opacity 1 → 0.55
10. **Sidebar icon storage** · icon — opacity 0.55 → 1
11. **Frame bracket top right** · path — scale 0.92 → 1.05; opacity 0.09 → 0.41
12. **Flow chevron** ×3 · path — opacity 0.04 → 0.46
13. **Frame bracket bottom right** · path — scale 0.97 → 1.08; opacity 0.19 → 0.47
14. **Dust particle** ×26 · circle — y -113 px → -117 px; opacity 0.14 → 0.26
15. **Frame bracket bottom left** · path — scale oscillates around 1.07; opacity oscillates around 0.47
16. **Timecode readout** · counter — draw progress 0.8 → 0.9
17. **Frame bracket top left** · path — scale 0.95 → 0.98; opacity 0.16 → 0.23
18. **App window** · group — y 231 px → 232 px
19. **Node status light** ×5 · circle — scale 1.13 → 1.15
20. **Connector check→model** · line — 3 particles stream along the connector
21. **Connector clean→model** · line — 3 particles stream along the connector
22. **Connector model→dash** · line — 3 particles stream along the connector
23. **Connector src→check** · line — 3 particles stream along the connector
24. **Connector src→clean** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 9–10 of the section
26. **Sound effects** — chime @56.22s, chime @56.39s, chime @56.43s, chime @56.47s, chime @56.58s, chime @56.62s, chime @56.62s, chime @56.64s, chime @56.98s, chime @56.98s

#### 00:57–00:58 · scene 5 “Ship it” (local 9–10 s) · 73 layers animating in 24 families

1. **Diagonal light sweep** · rect — x 1740 px → 2000 px
2. **spark** ×12 (7 moving) · path — rotation 0° → 90°; opacity 0 → 1
3. **Region icon** ×3 · icon — rotation 360° → 400°
4. **Signal meter bar** ×5 · rect — y 1021 px → 1032 px; height 28.99 px → 18.18 px
5. **Edge ruler bottom** · path — x -37.55 px → -20.13 px
6. **Edge ruler top** · path — x -2.45 px → -19.87 px
7. **Ambient blob** ×8 · circle — x 215 px → 226 px; y 651 px → 647 px
8. **Frame bracket bottom right** · path — scale 1.08 → 0.94; opacity 0.47 → 0.14
9. **Sidebar icon query stats** · icon — opacity 0.55 → 1
10. **Sidebar icon storage** · icon — opacity 1 → 0.55
11. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
12. **Frame bracket bottom left** · path — scale 1.03 → 0.92; opacity 0.36 → 0.09
13. **Frame bracket top left** · path — scale 0.98 → 1.07; opacity 0.23 → 0.47
14. **Dust particle** ×26 (25 moving) · circle — y 355 px → 354 px; opacity 0.25 → 0.12
15. **Node status light** ×5 · circle — scale 1.15 → 1
16. **Frame bracket top right** · path — scale 1.05 → 1.02; opacity 0.41 → 0.32
17. **Timecode readout** · counter — draw progress 0.9 → 1
18. **App window** · group — y 232 px → 230 px
19. **Cursor** · group — x 1299 px → 1300 px; y 799 px → 800 px
20. **Connector check→model** · line — 3 particles stream along the connector
21. **Connector clean→model** · line — 3 particles stream along the connector
22. **Connector model→dash** · line — 3 particles stream along the connector
23. **Connector src→check** · line — 3 particles stream along the connector
24. **Connector src→clean** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, build section at 120 bpm, beats 11–12 of the section
26. **Sound effects** — chime @57.05s

#### 00:58–00:59 · scene 6 “End card” (local 0–1 s) · 59 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 2000 px → 2260 px
2. **Scene chip** · rect — x 36 px → 96 px; opacity 0 → 1
3. **Scene chip label** · text “06 · END CARD” — x 56 px → 116 px; opacity 0 → 1
4. **App window** · group — y 228 px → 203 px; scale 1 → 0.55
5. **Edge ruler bottom** · path — x 0 px → -37.51 px
6. **Edge ruler top** · path — x -40 px → -2.49 px
7. **Signal meter bar** ×5 (4 moving) · rect — y 1022 px → 1036 px; height 27.63 px → 13.63 px
8. **Frame bracket top left** · path — scale 1.08 → 0.93; opacity 0.47 → 0.12
9. **Frame bracket bottom left** · path — scale 0.92 → 1.06; opacity 0.09 → 0.43
10. **Ambient blob** ×8 · circle — x 226 px → 235 px; y 647 px → 643 px
11. **Flow chevron** ×3 · path — opacity oscillates around 0.47
12. **Node status light** ×5 · circle — scale oscillates around 1.11; fill #00c853 → #00c853
13. **Frame bracket top right** · path — scale 1.02 → 0.93; opacity 0.32 → 0.1
14. **Frame bracket bottom right** · path — scale 0.94 → 0.99; opacity 0.14 → 0.25
15. **Dust particle** ×26 (23 moving) · circle — y 354 px → 353 px; opacity 0.12 → 0.25
16. **Timecode readout** · counter — draw progress 0 → 0.13
17. **Connector check→model** · line — 3 particles stream along the connector
18. **Connector clean→model** · line — 3 particles stream along the connector
19. **Connector model→dash** · line — 3 particles stream along the connector
20. **Connector src→check** · line — 3 particles stream along the connector
21. **Connector src→clean** · line — 3 particles stream along the connector
22. **Music** — Corporate uplift, outro section at 120 bpm, beats 1–2 of the section
23. **Sound effects** — whoosh @58.2s

#### 00:59–01:00 · scene 6 “End card” (local 1–2 s) · 73 layers animating in 26 families

1. **Diagonal light sweep** · rect — x 2260 px → 184 px
2. **end spark** ×6 · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
3. **end tag glow** · group — y -100 px → -192 px; opacity 0 → 0.5
4. **end brand glow** · group — scale 2.4 → 1; opacity 0 → 1
5. **end brand t** · text “FLOWBENCH” — opacity 0 → 1
6. **end tag t** · text “Pipelines you can see.” — opacity 0 → 1
7. **Signal meter bar** ×5 · rect — y 1036 px → 1024 px; height 13.63 px → 26.26 px
8. **Edge ruler bottom** · path — x -37.51 px → -20.04 px
9. **Edge ruler top** · path — x -2.49 px → -19.96 px
10. **Frame bracket top right** · path — scale 0.93 → 1.07; opacity 0.1 → 0.44
11. **Sidebar icon schema** · icon — opacity 1 → 0.55
12. **Sidebar icon storage** · icon — opacity 0.55 → 1
13. **Flow chevron** ×3 · path — opacity 0.46 → 0.04
14. **Ambient blob** ×8 · circle — x 679 px → 667 px
15. **Dust particle** ×26 · circle — y 950 px → 942 px; opacity 0.26 → 0.14
16. **Frame bracket bottom right** · path — scale 0.99 → 1.07; opacity 0.25 → 0.45
17. **Frame bracket top left** · path — scale 0.93 → 1; opacity 0.12 → 0.29
18. **Frame bracket bottom left** · path — scale 1.06 → 1.01; opacity 0.43 → 0.3
19. **Node status light** ×5 · circle — scale oscillates around 1.16
20. **App window** · group — y 203 px → 200 px; scale 0.55 → 0.5
21. **Timecode readout** · counter — draw progress 0.13 → 0.25
22. **Connector check→model** · line — 3 particles stream along the connector
23. **Connector clean→model** · line — 3 particles stream along the connector
24. **Connector model→dash** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, outro section at 120 bpm, beats 3–4 of the section
26. **Sound effects** — chime @59.36s, chime @59.38s, logoHit @59.38s, chime @59.42s, chime @59.61s, chime @59.83s, whoosh @59.85s, chime @59.88s

#### 01:00–01:01 · scene 6 “End card” (local 2–3 s) · 72 layers animating in 24 families

1. **Diagonal light sweep** · rect — x 184 px → -340 px
2. **end cta glow** · group — y 600 px → 460 px; opacity 0 → 1
3. **end spark** ×10 (7 moving) · path — rotation 0° → 90°; scale oscillates around 1.2; opacity 0 → 1
4. **end tag glow** · group — y -192 px → -240 px; opacity 0.5 → 1
5. **end cta t** · text “Fictional product · try the idea at example.com” — opacity 0 → 1
6. **Signal meter bar** ×5 · rect — y 1036 px → 1022 px; height 13.76 px → 28.16 px
7. **Dust particle** ×26 · circle — y 942 px → 920 px; opacity 0.14 → 0.24
8. **Edge ruler top** · path — x -19.96 px → -37.48 px
9. **Edge ruler bottom** · path — x -20.04 px → -2.52 px
10. **Frame bracket bottom right** · path — scale 1.07 → 0.93; opacity 0.45 → 0.11
11. **Sidebar icon query stats** · icon — opacity 0.55 → 1
12. **Sidebar icon storage** · icon — opacity 1 → 0.55
13. **Ambient blob** ×8 · circle — x 667 px → 655 px; y -107 px → -106 px
14. **Flow chevron** ×3 · path — opacity oscillates around 0.45
15. **Frame bracket top right** · path — scale 1.07 → 0.99; opacity 0.44 → 0.26
16. **Frame bracket bottom left** · path — scale 1.01 → 0.94; opacity 0.3 → 0.12
17. **Frame bracket top left** · path — scale 1 → 1.06; opacity 0.29 → 0.42
18. **Timecode readout** · counter — draw progress 0.25 → 0.38
19. **Node status light** ×5 · circle — scale 1 → 1.11
20. **Connector check→model** · line — 3 particles stream along the connector
21. **Connector clean→model** · line — 3 particles stream along the connector
22. **Connector model→dash** · line — 3 particles stream along the connector
23. **Connector src→check** · line — 3 particles stream along the connector
24. **Connector src→clean** · line — 3 particles stream along the connector
25. **Music** — Corporate uplift, outro section at 120 bpm, beats 5–6 of the section
26. **Sound effects** — chime @60.02s, chime @60.29s, chime @60.36s, chime @60.39s, whoosh @60.55s

#### 01:01–01:02 · scene 6 “End card” (local 3–4 s) · 63 layers animating in 21 families

1. **Diagonal light sweep** · rect — x -340 px → -80 px
2. **Dust particle** ×26 · circle — y 920 px → 879 px; opacity 0.24 → 0.3
3. **Signal meter bar** ×5 · rect — y 1022 px → 1033 px; height 28.16 px → 16.72 px
4. **Frame bracket bottom left** · path — scale 0.94 → 1.07; opacity 0.12 → 0.45
5. **Frame bracket top left** · path — scale 1.06 → 0.93; opacity 0.42 → 0.1
6. **Sidebar icon history** · icon — opacity 0.55 → 1
7. **Sidebar icon query stats** · icon — opacity 1 → 0.55
8. **Ambient blob** ×8 · circle — x 655 px → 644 px; y -106 px → -105 px
9. **Flow chevron** ×3 · path — opacity 0.05 → 0.41
10. **Frame bracket bottom right** · path — scale 0.93 → 1.01; opacity 0.11 → 0.31
11. **Frame bracket top right** · path — scale 0.99 → 0.95; opacity 0.26 → 0.14
12. **Timecode readout** · counter — draw progress 0.38 → 0.5
13. **Edge ruler bottom** · path — x -2.52 px → 0 px
14. **Edge ruler top** · path — x -37.48 px → -40 px
15. **Node status light** ×5 · circle — scale 1.11 → 1.15
16. **Progress rail** · line — draw progress 0.9 → 0.94
17. **Connector check→model** · line — 3 particles stream along the connector
18. **Connector clean→model** · line — 3 particles stream along the connector
19. **Connector model→dash** · line — 3 particles stream along the connector
20. **Connector src→check** · line — 3 particles stream along the connector
21. **Connector src→clean** · line — 3 particles stream along the connector
22. **Music** — Corporate uplift, outro section at 120 bpm, beats 7–8 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 01:02–01:03 · scene 6 “End card” (local 4–5 s) · 63 layers animating in 21 families

1. **Diagonal light sweep** · rect — x -80 px → 180 px
2. **Dust particle** ×26 · circle — y -53.83 px → -93.86 px; opacity 0.16 → 0.26
3. **Edge ruler bottom** · path — x 0 px → -37.53 px
4. **Edge ruler top** · path — x -40 px → -2.47 px
5. **Signal meter bar** ×5 · rect — y 1033 px → 1025 px; height 16.72 px → 25.03 px
6. **Sidebar icon groups** · icon — opacity 0.55 → 1
7. **Sidebar icon history** · icon — opacity 1 → 0.55
8. **Frame bracket top right** · path — scale 0.95 → 1.07; opacity 0.14 → 0.46
9. **Ambient blob** ×8 · circle — x 1309 px → 1318 px; y -52.85 px → -56.85 px
10. **Flow chevron** ×3 · path — opacity 0.41 → 0.04
11. **Frame bracket top left** · path — scale 0.93 → 1.03; opacity 0.1 → 0.35
12. **Frame bracket bottom left** · path — scale 1.07 → 0.98; opacity 0.45 → 0.24
13. **Frame bracket bottom right** · path — scale 1.01 → 1.05; opacity 0.31 → 0.41
14. **Timecode readout** · counter — draw progress 0.5 → 0.63
15. **Node status light** ×5 · circle — scale 1.15 → 1.03
16. **Progress rail** · line — draw progress 0.94 → 0.97
17. **Connector check→model** · line — 3 particles stream along the connector
18. **Connector clean→model** · line — 3 particles stream along the connector
19. **Connector model→dash** · line — 3 particles stream along the connector
20. **Connector src→check** · line — 3 particles stream along the connector
21. **Connector src→clean** · line — 3 particles stream along the connector
22. **Music** — Corporate uplift, outro section at 120 bpm, beats 9–10 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 01:03–01:04 · scene 6 “End card” (local 5–6 s) · 62 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 180 px → 440 px
2. **Dust particle** ×26 · circle — y 838 px → 816 px; opacity 0.25 → 0.15
3. **Edge ruler bottom** · path — x -37.53 px → -20.13 px
4. **Edge ruler top** · path — x -2.47 px → -19.87 px
5. **Signal meter bar** ×5 · rect — y 1029 px → 1021 px; height 20.93 px → 29.04 px
6. **Ambient blob** ×8 · circle — x 1318 px → 1328 px; y -56.85 px → -60.82 px
7. **Frame bracket bottom right** · path — scale 1.05 → 0.92; opacity 0.41 → 0.09
8. **Frame bracket top right** · path — scale 1.07 → 0.97; opacity 0.46 → 0.2
9. **Flow chevron** ×3 · path — opacity 0.28 → 0.04
10. **Timecode readout** · counter — draw progress 0.63 → 0.75
11. **Frame bracket bottom left** · path — scale 0.98 → 0.95; opacity 0.24 → 0.16
12. **Sidebar icon groups** · icon — opacity 1 → 0.89
13. **Sidebar icon settings** · icon — opacity 0.55 → 0.66
14. **Frame bracket top left** · path — scale oscillates around 1.08; opacity 0.35 → 0.38
15. **Node status light** ×5 · circle — scale 1.03 → 1
16. **Connector check→model** · line — 3 particles stream along the connector
17. **Connector clean→model** · line — 3 particles stream along the connector
18. **Connector model→dash** · line — 3 particles stream along the connector
19. **Connector src→check** · line — 3 particles stream along the connector
20. **Connector src→clean** · line — 3 particles stream along the connector
21. **Music** — Corporate uplift, outro section at 120 bpm, beats 11–12 of the section
22. **Sound effects** — none this second (music and ambience carry it)

#### 01:04–01:05 · scene 6 “End card” (local 6–7 s) · 63 layers animating in 21 families

1. **Diagonal light sweep** · rect — x 440 px → 700 px
2. **Signal meter bar** ×5 · rect — y 1028 px → 1038 px; height 21.84 px → 12.11 px
3. **Edge ruler bottom** · path — x -20.13 px → -2.54 px
4. **Edge ruler top** · path — x -19.87 px → -37.46 px
5. **Ambient blob** ×8 · circle — x 1328 px → 1338 px; y -60.82 px → -64.74 px
6. **Frame bracket bottom left** · path — scale 0.95 → 1.08; opacity 0.16 → 0.47
7. **Flow chevron** ×3 · path — opacity 0.04 → 0.47
8. **Frame bracket top left** · path — scale 1.04 → 0.92; opacity 0.38 → 0.09
9. **Frame bracket bottom right** · path — scale 0.92 → 1.04; opacity 0.09 → 0.37
10. **Dust particle** ×26 · circle — y 795 px → 788 px; opacity 0.14 → 0.26
11. **Sidebar icon groups** · icon — opacity 0.89 → 0.55
12. **Sidebar icon settings** · icon — opacity 0.66 → 0.94
13. **Node status light** ×5 · circle — scale oscillates around 1.15
14. **Frame bracket top right** · path — scale oscillates around 0.93; opacity oscillates around 0.09
15. **Timecode readout** · counter — draw progress 0.75 → 0.88
16. **Sidebar icon schema** · icon — opacity 0.55 → 0.61
17. **Connector check→model** · line — 3 particles stream along the connector
18. **Connector clean→model** · line — 3 particles stream along the connector
19. **Connector model→dash** · line — 3 particles stream along the connector
20. **Connector src→check** · line — 3 particles stream along the connector
21. **Connector src→clean** · line — 3 particles stream along the connector
22. **Music** — Corporate uplift, outro section at 120 bpm, beats 13–14 of the section
23. **Sound effects** — none this second (music and ambience carry it)

#### 01:05–01:06 · scene 6 “End card” (local 7–8 s) · 62 layers animating in 20 families

1. **Diagonal light sweep** · rect — x 700 px → 960 px
2. **Signal meter bar** ×5 · rect — y 1038 px → 1024 px; height 12.11 px → 25.75 px
3. **Ambient blob** ×8 · circle — x 1338 px → 1348 px; y -64.74 px → -68.56 px
4. **Frame bracket top left** · path — scale 0.92 → 1.05; opacity 0.09 → 0.41
5. **Flow chevron** ×3 · path — opacity 0.47 → 0.04
6. **Frame bracket bottom left** · path — scale 1.08 → 0.96; opacity 0.47 → 0.18
7. **Frame bracket top right** · path — scale 0.96 → 1.08; opacity 0.18 → 0.48
8. **Sidebar icon schema** · icon — opacity 0.61 → 1
9. **Sidebar icon settings** · icon — opacity 0.94 → 0.55
10. **Dust particle** ×26 · circle — y 320 px → 320 px; opacity 0.26 → 0.13
11. **Frame bracket bottom right** · path — scale oscillates around 1.07; opacity oscillates around 0.47
12. **Node status light** ×5 · circle — scale 1 → 1.13
13. **Timecode readout** · counter — draw progress 0.88 → 1
14. **Edge ruler top** · path — x -37.46 px → -40 px
15. **Edge ruler bottom** · path — x -2.54 px → 0 px
16. **Connector check→model** · line — 3 particles stream along the connector
17. **Connector clean→model** · line — 3 particles stream along the connector
18. **Connector model→dash** · line — 3 particles stream along the connector
19. **Connector src→check** · line — 3 particles stream along the connector
20. **Connector src→clean** · line — 3 particles stream along the connector
21. **Music** — Corporate uplift, outro section at 120 bpm, beats 15–16 of the section
22. **Sound effects** — none this second (music and ambience carry it)

