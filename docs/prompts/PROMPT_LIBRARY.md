# Prompt library

Copy a prompt, replace the **[bracketed]** parts and give it to an LLM agent that has Motion Forge (see [the agent skill](../../agent/motion-forge/SKILL.md)), or paste it into the studio's **✦ AI workspace**. Every template names the starter, components and music, so the agent builds instead of guessing.

**How the templates are structured:**
1. The **brief**: subject, length, format and palette.
2. The **beats**: what happens when.
3. The **layer stack**: what moves in the background, midground and foreground.
4. **Sound**: hits plus a music style from the music creator.
5. **Honesty rules**: no invented facts, logos or numbers.

Keep that order when you write your own.

| Need | Start here |
| --- | --- |
| A finished-looking 60+ s film you can study second by second | [Master prompts](#master-prompts-60-s-per-second-templates) |
| A product presentation with a 3D laptop or phone | [Product films](#product-films) |
| A quick clip of a common type | [Quick templates by clip type](#quick-templates-by-clip-type) |
| Better results from any prompt | [Prompt-writing rules](#prompt-writing-rules-that-make-clips-look-finished) |

## Master prompts (60+ s, per-second templates)

Each master prompt pairs a complete creative brief (art direction, palette, typography, layer stack, scene plan, camera, sound and honesty rules) with a **per-second shot sheet**. The sheet lists at least 15 animating layers for every second of the demo, with their real values, plus the music section and sound effects. Watch each demo in **▶ Demos → Master prompts**.

| Template | Type | Length | What it teaches |
| --- | --- | --- | --- |
| [AURORA FJORD](prompt-library/aurora-fjord.md) | Scenery | 64 s | Time-of-day systems as functions of time; gradients, sun and moon arcs, parallax, water glitter, mist, aurora, birds, boat, fireflies. |
| [FLOWBENCH](prompt-library/flowbench-tour.md) | Software tool tour | 66 s | Problem → product → live run → collaboration → deploy; a cursor that causes every action; UI windows, nodes, connectors, counters, charts and modals. |
| [NEON LEAGUE](prompt-library/neon-league.md) | Intro / broadcast opener | 62 s | Countdown, 3D hero trophy, team cards, a versus clash with shakes and lightning, an explosion into a block title and a schedule card. |
| [PULSE](prompt-library/pulse-visualizer.md) | Music visualiser | 64 s | Picture and music on one 120 bpm clock: equaliser, spectrum ring, a 3D speaker that pumps, kinetic lyrics, drops, breakdown and builds. |
| [SWARM](prompt-library/swarm-particles.md) | Particles | 64 s | Six particle behaviours: spiral galaxy, flow field, constellation network, word formation, 3D swarm, burst and reform. |

Rebuild or adapt them with `node scripts/build/prompt-demos.cjs [--only key]`. The generators live in [examples/prompt-demos](../../examples/prompt-demos/) and show how to write layers as functions of time.

## Product films

### Product film: laptop

Starter: [product-film.spec.json](../../examples/specs/product-film.spec.json) (60 s, 16:9, Material dark). Demo: **▶ Demos → Product films → AURORA 16**.

> Create a 60-second presentation of **[product name]**, a [laptop category] by [brand], in 16:9 with the material-dark palette. Start from examples/specs/product-film.spec.json.
> **Copy (use exactly):** name "[name]", tagline "[tagline]", CTA "[CTA]". Features: "[feature 1]", "[feature 2]", "[feature 3]", "[feature 4]", "[cooling / battery feature]".
> **Beats:** 0–4 s hook (dark burst, camera pushes from 20 to 9 units onto the closed laptop, flash at 0.35 s). 4–10 s reveal (lid opens on a spring at 0.5 s, screen powers on at 1.4 s, RGB sweep at 1.8 s, the name rises at 2 s). 10–26 s four feature cards, 4 s each, each with its own camera pose (top-down keyboard, rear vents, front screen, side ports) and a connector to that part. 26–38 s anatomy shot with leaderLabels on screen, hinge, keyboard, trackpad, ports and light bar. 38–44 s cooling: vent exhaust, then shake + flash + explosion sound at 42.5 s. 44–54 s performance bars **only from figures I give you with a source; otherwise label them illustrative**. 54–60 s end card with a 1.5 s still hold.
> **Sound:** run music.cjs suggest and offer the top 3; cards tick, the lid clicks and hums, the screen powers on.
> **Rules:** no invented specs, benchmarks or logos; use my logo file only as an image asset; keep the placeholder footnote until the specs are confirmed.

### Product film: phone

Starter: [product-film-30.spec.json](../../examples/specs/product-film-30.spec.json) (30 s, 9:16, Material light). Demo: **▶ Demos → Product films → PIXEL ONE**.

> Create a 30-second vertical launch for **[phone name]** in 9:16 with [material-light / brand colours]. Start from examples/specs/product-film-30.spec.json.
> **Beats:** 0–3 s hook (the phone spins into frame from 30 units, lights rise). 3–8 s screen powers on at 0.6 s; the name rises above it. 8–23 s three feature cards (5 s each: camera, display, battery), each with a different camera angle and a connector to that part. 23–30 s end card with tagline and CTA, still hold from 28.5 s.
> **Copy:** "[name]", "[tagline]", "[CTA]"; features "[f1]", "[f2]", "[f3]" (under 28 characters each).
> **Sound:** music creator top suggestion; whoosh on the hook, ticks on the cards.

## Quick templates by clip type

Each template below is a complete brief. Lengths are a starting point: keep scenes 4–8 s, with a readable hold of at least 1.5 s.

### Logo sting (4–6 s)
> Create a [5]-second logo sting for **[brand]** in [16:9 / 1:1]. Start from examples/specs/level-up.spec.json. Burst background in [colour]; the camera punches in 1.15 → 1 in the first 0.5 s; my logo (image asset "logo") scales in with backOut at 0.4 s; sparkles at 0.6 s; the tagline "[tagline]" rises at 1.2 s; hold from 3.5 s. Sound: logoHit on the logo, a chime on the sparkles, music chosen by the music creator (short, bright). Use my logo file only, never redraw it.

### Game intro (6 s)
> Use the game-convo recipe in agent/motion-forge/PROMPT_RECIPES.md with the title "[EXACT TITLE]" (≤24 characters A–Z 0–9 ! ? - . & '), [four colours], a [handheld console] hero that fails a jump at 3.5 s, explodes, and builds the block title by 5 s. Music: chiptune, cut on the explosion.

### Product reveal with a jar or bottle (8 s)
> Start from examples/specs/product-reveal.spec.json for **[product]**: hook line "[hook]" (0–2 s), the product spins on a mirror floor while two benefits rise (2–5 s), and the cap pops open at 1.8 s with a glow; the brand slams with the tagline (5–8 s). Palette [royal-blue / mono-luxe / brand]. Benefits only from my copy.

### App feature launch (20–30 s)
> Adapt the FLOWBENCH master prompt (docs/prompts/prompt-library/flowbench-tour.md) to **[app]**, cut to four scenes: problem (6 s), the app window with the cursor using **[feature]** (8 s), a result with a counter labelled "demo data" (6 s), and an end card (5 s). Keep the cursor-click-ripple language and the ambient blobs; material-light palette; music corporate-uplift.

### SaaS dashboard / metrics story (20 s)
> Create a 20-second data story from these figures only: [metric 1 + source], [metric 2 + source], [metric 3 + source]. Scenes: title (4 s), one counter per figure counting from zero with its unit and a source line (4 s each), a bar chart comparing [A vs B] with a fixed labelled scale (4 s), a conclusion (4 s). Material-light palette, data-minimal music, no figures that I did not give you.

### Explainer / how it works (30–45 s)
> Explain **[process]** in [5] steps for [audience]. One scene per step (6–8 s): an icon card for the step, connectors drawing to the next step, a one-line caption under 60 characters, and a highlight that moves along the flow. Final scene: the whole flow at once with a 2 s hold. Label it "simplified illustration". Music: data-minimal or corporate-uplift.

### Event promo / countdown (20 s)
> Adapt NEON LEAGUE (docs/prompts/prompt-library/neon-league.md) for **[event]** on **[date]**: a 3-2-1 countdown (6 s), the venue and date reveal with spotlights (6 s), three speaker or performer cards (6 s), and a schedule card with "[CTA]" (4 s). Keep the floor grid, lasers and sparks; recolour to [brand]; synthwave or edm-drop music.

### Lyric video / music promo (30–60 s)
> Adapt PULSE (docs/prompts/prompt-library/pulse-visualizer.md) to my track **[file name]** at **[bpm]**. Keep every scene a whole number of bars. Lyric words, one per bar: [words]. Replace the 3D speaker with my cover art (image asset "cover"). Render with --music-file "[file]". The visual peaks must stay on the beats.

### Travel / place teaser (30 s)
> Adapt AURORA FJORD (docs/prompts/prompt-library/aurora-fjord.md) to [an original desert / coast / city skyline]. Compress [sunrise → night] into 30 s in three acts; recolour the sky, horizon and ridge colour stops; swap ridges for [dunes / skyline] paths; keep sun/moon arcs, parallax, mist and one moving subject ([camel caravan / ferry / tram]). Ambient-calm music; title per act.

### Recipe / food (30 s)
> Create a 30-second recipe for **[dish]** using only these ingredients and steps: [list]. One scene per step (5 s) with an icon or illustration, the ingredient amounts as chips, and rising steam particles (gas effect) on cooking steps; the final plated scene has a 1.5 s hold. Warm sunset-warm palette; lofi-chill or acoustic-warm music.

### Social milestone (10–15 s)
> Celebrate **[number] [followers / users]** for **[account]**: a counter from 0 to [number] (3 s), a burst with confetti and sparkles on the final number, a thank-you line "[text]", and avatars or icons of the community orbiting (particles). 1:1 or 9:16, arcade-pink or brand colours, edm-drop or corporate-uplift music.

### Education / lesson (45–60 s)
> Teach **[topic]** to [age group] in 4 chapters: hook question (8 s), concept with a labelled diagram and connectors (15 s), an example animation (15 s), a recap with three checkmarks (10 s). Material-light palette, 36 px minimum body text, data-minimal music, and a "simplified" label on diagrams.

### Testimonial / quote card (8–10 s)
> Animate this quote exactly: "[quote]" — [name, role] (with permission). The quote types in by phrase over a soft gradient, the attribution slides in, then the company logo (my image) fades in; hold 2 s. Mono-luxe or material-dark; ambient-calm music.

### Particle logo formation (10–15 s)
> Adapt the formation scene of SWARM (docs/prompts/prompt-library/swarm-particles.md): 80–120 particles converge on the outline points of [my logo shape / the word "[WORD]"] in 3 s, hold 3 s with a travelling shimmer, then burst and reform into a ring around the tagline "[tagline]". Deep-space palette, cinematic-tech music.

### Feature comparison (15 s)
> Compare **[A]** and **[B]** on [3 criteria] using barCompare with my values and source "[source]" (or the "Illustrative" note), a title, a legend and a conclusion line. Never show numbers I did not give you.

## Prompt-writing rules that make clips look finished

1. **Give every second something alive in three depths:** background ambience (particles, gradients, lights), midground subject motion (camera, 3D, cards) and foreground information (type, counters). The master prompts keep at least 15 layers animating every second.
2. **Write motion as functions of time** for anything continuous (sun arcs, flow fields, beat envelopes), then sample it. Hand-keyed values are for accents only.
3. **Use one clock** for picture and sound: derive sound cue times from the same numbers as the keyframes, and keep music scenes in whole bars.
4. **Cut on motivated beats**: a hit, a flash, a camera push or a completed action. End every scene with its text gone 0.3–0.5 s before the cut.
5. **One focal action at a time**: stagger reveals by 0.15–0.9 s; ambient motion never competes with the focal subject.
6. **Name your palette tokens** (`$background`, `$accent`, ...) and pick from Material palettes (`material-dark`, `material-light`) or brand hex.
7. **Be honest:** real facts only from the user, "illustrative" or "demo data" labels otherwise, and real logos only as supplied images.
8. **Ask for stills first**: one frame per scene (`compose.cjs --stills`), then render once.
