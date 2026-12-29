# Make a clip from a motion spec

For intros, logo stings, social clips, game moments and product films. This is the consumer fast path (`"mode": "consumer"` in `motion.config.json`).

Goal: one good clip with the fewest tokens and the least waiting. Follow these steps in order.

1. **Ask once, using options instead of free text.** Show one form with two single-choice fields. Default to what the brief implies.
   - **Format:** `9:16` Vertical 1080×1920 (Reels/Shorts/TikTok) · `16:9` Landscape 1920×1080 (YouTube/web) · `1:1` Square 1080×1080 (feed) · `4:5` Portrait 1080×1350 (Instagram feed).
   - **Colours:** `material-dark` Material dark (product, tech) · `material-light` Material light (business, education) · `royal-blue` Royal blue (premium, clean) · `arcade-pink` Arcade pink (playful, bold) · `midnight-neon` Midnight neon (neon tech) · `sunset-warm` Sunset warm (friendly) · `fresh-mint` Fresh mint (natural) · `mono-luxe` Mono luxe (black and gold) · **Custom** (brand colours).
   For **Custom**, write a palette object in the spec, for example `"palette": {"background": "#121212", "surface": "#37474f", "accent": "#7c4dff", "secondary": "#1de9b6", "text": "#eceff1", "muted": "#90a4ae", "line": "#263238", "glow": "#00e5ff", "highlight": "#ff3d00"}`, and then **omit `--palette`** from every command, because the flag overrides the spec.
   Don't ask anything else unless the brief lacks the essential copy (brand, product name, title or tagline). Never invent product specifications, benchmarks, prices or logos. Use the user's copy, or keep starter placeholders and say so.
2. **Write the spec from the nearest starter** (the router's table lists them). Copy it into a working folder *outside* the engine repo. Change only the copy, timing and components the brief needs. Keep colours as `$tokens`, and keep the existing `"@format"` overrides. Read [COMPOSER.md](../COMPOSER.md) for component parameters; don't read engine source, schemas or other docs.
   **Music:** run `node scripts/music.cjs suggest my.spec.json`. Offer the top three styles as options, each with its label and first reason, plus **My own track**, and default to the first. Apply the choice with `node scripts/music.cjs apply my.spec.json --style <id> --write`, or `--track <file>` for the user's own licensed file. Re-run `apply` whenever scene timing changes. Never write `music` sections by hand, and never use the 8-bit default for non-game clips.
3. **Stills for approval:** `node scripts/compose.cjs my.spec.json --format <F> --palette <P> --stills`. Clips up to 15 s give the opening and final frames. Longer clips give one frame per scene plus the final hold, so you can check every scene's framing. Look at the sheet yourself first: fix cropped devices, overlapping text and labels pointing at hidden parts before showing it. Then ask with options: **Approve and render** · **Change text** · **Change colours** · **Change music** · **Change format** · **Other**. For **Change music**, `node scripts/music.cjs audition my.spec.json --top 3` writes one WAV per suggestion. If the spec defines more than one format, check the other format once with `--format <other> --stills` before approval.
4. **Render once:** run the same command with `--video` instead of `--stills`. The render uses the GPU and parallel workers; expect about a minute per 8–15 s of video. It finishes with one `verified: … s, WxH, audio` line, which is the only verification you need. Deliver the MP4 path and the spec path.

**Token and time rules:**
- Render **one clip** in **one format**. Never use `--format all`, `--preview`, `npm test`, `validate.cjs` or browser tests while generating; `compose` already validates.
- Never open or print `*.motion.json`. Use `--times 12.5,30` stills to inspect a specific moment.
- Look at images only at the stills step.
- Keep messages to the user short.
- On a compose error, fix the named field and rerun. The error lists the allowed values.
- Edit spec files as JSON (parse, change, write). `music.cjs apply --write` reformats them, so text search-and-replace on a spec is unreliable.
- Chrome/Edge and FFmpeg are found automatically (PATH, Homebrew and standard install folders). Only if a command reports one missing, ask the user for its path once and write it to `motion.config.local.json`, per OS: `{"ffmpeg": {"darwin": "/opt/homebrew/bin/ffmpeg"}}`.

## Design a short clip

The worked example is [game-convo.md](../../../docs/prompts/intro-prompts/game-convo.md).

1. **Plan beats as scenes:** a hook (a fast camera push or burst), the story beat, the payoff hit on a hard cut (explosion, slam or flash), then the title and a hold of at least 0.8 s. Put a new scene at each hard cut, and redeclare persistent elements in it (for example `device` with `explodeAt`).
2. **Pick components:** `device`, `platformer`, `explosion`, `blockTitle` (exact pixel text), `textTitle` (any text), `sparkles` and `flash`, over a `burst` background. For products, use `device3D`, `specCard`, `leaderLabels`, `barCompare`, `ctaFinale` and `productJar`. Use raw `layers` (with `parentId: "cam"`) for anything else, or an installed extension's components (see [extensions.md](extensions.md)).
3. **Camera:** use 2–4 keys per scene. `focus` is the design point that `at` holds on stage while zooming. Use short decaying `shakes` on impacts.
4. **Formats:** author one primary format and add `"@16:9": {...}` overrides only where the layout must change (camera `at`, `fit`, title `maxCell`/`center`).
5. **Sound:** the components emit their own cues. Choose music with `node scripts/music.cjs suggest|apply` (it analyses the clip, ranks styles and arranges the chosen one: intro/build/drop/outro, bpm fitted to cuts, hard stops on hits), or add `music` sections in absolute seconds yourself. Use extra `sounds` only for hits the components don't cover.

## Product films

- `device3D` (`kind` laptop or phone) is the hero. Place it with `center` (stage px) and frame it with `distance`, `azimuth` (0 front, 90 right side, 180 back) and `elevation`, each a number or keys `[[t, v, ease?], ...]`. Laptop-only options are `lid: "opening"` + `openAt`, `screenOn: <time>`, `rgbAt`, `exhaust: true` and `shakeAt` on a hit. A device is scene-local: redeclare it in every scene and give each scene its own camera.
- `specCard` (icon + one line) with `device` + `part` draws a live connector to the part. Give each card its own camera pose and at least 3 s on screen.
- `leaderLabels` with `device` + parts gives callouts for anatomy or exploded views. They become numbered markers with a legend in portrait. Hold the camera still while labels show, and only label parts that are visible from that angle.
- `barCompare` must have a `note`: a real source, or "Illustrative – not measured data". It never shows numbers.
- `ctaFinale` is the end card: brand, tagline and CTA in flat type. Keep at least 1.5 s of still hold after its last entrance. Use the user's logo only as a real image asset (embed-assets); never imitate a logo with shapes or text styling.
- For your own 3D models (exploded internals, accessories), read [advanced-shots.md](advanced-shots.md), then add a raw `scene3d` backLayer and point `leaderLabels`/`specCard` at it with `device: "<layer id>"` and `point: [x, y, z]` world coordinates.

## Limits that cause failed runs

- Tracks need at least 2 strictly increasing keys inside the scene. A `"@9:16"` override **replaces** whole arrays such as `tracks` and `distance`; it doesn't merge them.
- `textTitle` glow/outline/extrude accept `"none"` for clean flat type. `burst` backgrounds add confetti unless `"confetti": 0`.
- `--palette` overrides the spec's `palette`.
- In composer components, text never wraps: use `\n`. Long card text widens the card; keep feature lines under about 28 characters. (Hand-written `text` layers can use `wrap: true`.)
- Material icon names must exist in `assets/material-icons/catalog.json` (for example `photo`, not `camera`). For anything Material lacks (sun, weather, trophy, flame…) use a Lucide `symbol` from `assets/lucide/catalog.json` (1,544 names with search tags). The validator suggests close names.

For your own 3D models, also follow the limits in [advanced-shots.md](advanced-shots.md).
