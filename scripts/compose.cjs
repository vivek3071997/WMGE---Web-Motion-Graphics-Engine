#!/usr/bin/env node
"use strict";
// Motion spec -> project (+ embedded soundtrack) -> stills for approval -> one verified MP4.
// Consumer flow (defaults from motion.config.json):
//   node scripts/compose.cjs --options                                   formats + palettes to offer the user
//   node scripts/compose.cjs spec.json --format 16:9 --palette royal-blue --stills   opening + final frame (one PNG)
//   node scripts/compose.cjs spec.json --format 16:9 --palette royal-blue --video    the clip, verified once at the end
// Development: [--format all] [--preview] [--times 0.5,1.2,...] [--out folder] [--name stem] [--ffmpeg path] [--browser path]
// Music: [--music auto|<style>|none] picks and arranges music for the clip (see scripts/music.cjs); [--music-file song.mp3] uses your own track.
//   node scripts/compose.cjs --reference      print the spec language and component reference
//   node scripts/compose.cjs --docs           regenerate agent/motion-forge/COMPOSER.md
// Extensions installed with scripts/extensions.cjs are loaded automatically (their components appear in --reference).
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const C = require("../src/composer.js");

const FLAGS = new Set(["preview", "stills", "video", "reference", "docs", "options"]);
const OPTIONS = new Set(["format", "palette", "out", "name", "times", "ffmpeg", "browser", "music", "music-file"]);

// motion.config.json holds shared defaults; motion.config.local.json (git-ignored) holds machine paths.
function loadConfig() {
  const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/^\uFEFF/, "")); } catch { return {}; } };
  const base = read("motion.config.json"), local = read("motion.config.local.json");
  return { ...base, ...local, stills: { ...base.stills, ...local.stills }, render: { ...base.render, ...local.render } };
}

function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].startsWith("--") ? argv[i].slice(2) : null;
    if (k === null) a._.push(argv[i]);
    else if (FLAGS.has(k)) a[k] = true;
    else if (OPTIONS.has(k) && argv[i + 1] !== undefined) a[k] = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${argv[i]}`);
  }
  return a;
}

const EXPORT_CSS = `
  html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
  body > :not(.workspace), .workspace > :not(.studio), .studio > :not(.canvas-wrap), .canvas-wrap > :not(#stage) { display: none !important; }
  .workspace, .studio, .canvas-wrap, #stage { position: static !important; margin: 0 !important; padding: 0 !important;
    width: 100vw !important; height: 100vh !important; min-width: 0 !important; min-height: 0 !important;
    max-width: none !important; max-height: none !important; border: 0 !important; }
  #stage > canvas, #stage > svg { width: 100% !important; height: 100% !important; }`;

// Renders labelled frames at absolute times into one PNG so an agent can review a whole clip in one image.
async function contactSheet(project, file, times, browserPath, { size = 360, cols = null, gpu = false } = {}) {
  const { chromium } = require("playwright");
  const total = project.scenes.reduce((s, x) => s + x.duration, 0);
  times = times || Array.from({ length: 12 }, (_, i) => Math.round(((i + 0.5) / 12) * total * 100) / 100);
  const scale = size / Math.max(project.width, project.height), w = Math.round(project.width * scale), h = Math.round(project.height * scale);
  const browser = await chromium.launch({ headless: true, ...(gpu ? { args: require("./render.cjs").GPU_ARGS } : {}),
    ...(browserPath || process.env.BROWSER_PATH ? { executablePath: browserPath || process.env.BROWSER_PATH } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?export=1");
    await page.waitForFunction(() => window.ready);
    await page.evaluate((p) => window.MotionForgeApp.setProject(p), project);
    await page.addStyleTag({ content: EXPORT_CSS });
    const shots = [];
    for (const t of times) {
      let rest = Math.max(0, Math.min(t, total - 1e-6)), scene = project.scenes[0];
      for (const s of project.scenes) { scene = s; if (rest < s.duration) break; rest -= s.duration; }
      await page.evaluate(async ([id, st]) => { await window.renderFrame(id, st, { image: false }); }, [scene.id, Math.min(rest, scene.duration)]);
      shots.push({ t, scene: scene.id, src: "data:image/png;base64," + (await page.screenshot()).toString("base64") });
    }
    cols = cols || (project.width > project.height ? 3 : 6);
    const sheet = await browser.newPage({ viewport: { width: cols * (w + 8) + 8, height: 200 }, deviceScaleFactor: 1 });
    await sheet.setContent(`<body style="margin:0;background:#111;font:12px monospace;color:#eee"><div id="g" style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:8px;padding:8px">${
      shots.map((s) => `<figure style="margin:0"><img src="${s.src}" width="${w}" height="${h}" style="display:block"><figcaption>${s.t.toFixed(2)}s · ${s.scene}</figcaption></figure>`).join("")}</div></body>`);
    await sheet.locator("#g").screenshot({ path: file });
  } finally { await browser.close(); }
}

// agent/motion-forge/COMPOSER.md is generated from the composer so it never drifts from the code.
function composerDoc() {
  return `# Motion composer — build rich clips from a small spec

<!-- Generated by: node scripts/compose.cjs --docs. Edit src/composer.js, then regenerate. -->

Write a **motion spec** (about 1–2 KB of JSON) instead of a full project (often 300+ KB). The composer
expands each component into dozens of keyframed layers: camera rig, physics-like arcs, particles,
3D cubes, outlines, extrusion and glow. It also adds the matching **sound cues**, so animation and audio share one timing source.
Use it for intros, logo stings, social clips and game-style moments. For diagrams, data and explainers,
author engine layers directly, or add them to a spec through a scene's \`layers\`.

## Workflow (any LLM)

1. Ask the user to choose a format and a palette from options (\`node scripts/compose.cjs --options\` lists them).
2. Copy the nearest starter: [product-film](../../examples/specs/product-film.spec.json) (60 s laptop) or [product-film-30](../../examples/specs/product-film-30.spec.json) (30 s phone) for product presentations,
   [product-reveal](../../examples/specs/product-reveal.spec.json), [game-convo](../../examples/specs/game-convo.spec.json)
   or [level-up](../../examples/specs/level-up.spec.json) for short clips. Change the copy, times and components; keep colours as \`$tokens\`.
   Choose music with \`node scripts/music.cjs suggest|apply\` (it fits the arrangement to your scenes).
3. \`node scripts/compose.cjs my.spec.json --format <F> --palette <P> --stills\` writes approval frames in one small PNG
   (opening + final, or one per scene for clips over 15 s). Get the user's approval and iterate on stills only.
4. Same command with \`--video\`: one MP4 with the synthesised soundtrack (GPU, parallel workers), checked once at the end.
5. Chat-only models: paste the spec into the studio's **AI workspace → Validate/Apply**. The studio compiles it,
   previews it with sound and records it.

Errors name the bad field and list the allowed ones; fix and rebuild instead of guessing.
Development only: \`--format all --preview\` writes a 12-frame contact sheet per format.
Quality bar: a hook in the first 0.5 s (camera push or burst), one clear story beat per scene, a payoff hit
(explosion, slam or flash) on a cut, an exact readable title, a hold of at least 0.8 s, and music cut or ducked on the big moments.

## Language

\`\`\`text
${C.guide()}
\`\`\`

## Extensions

Extra components (for example detailed characters from the Character Builder Engine) come from extensions
installed with \`node scripts/extensions.cjs install <folder>\`. Run \`node scripts/extensions.cjs list\` to see what is
installed and \`node scripts/compose.cjs --reference\` for their parameters. Declare them in the spec
(\`"extensions": ["cbe"]\`) and use the full component name (\`{"use": "cbe.character", ...}\`). Never write an extension's
code, path or URL into a spec. Each extension builds one subject. **Before full development, every extension model is
approved by the user:** \`node scripts/extensions.cjs preview spec.json\` draws a PNG model sheet, the user approves it,
then \`node scripts/extensions.cjs approve spec.json\`. \`compose.cjs\` refuses unapproved models.
This file documents the core only; see [docs/EXTENSION_GUIDELINES.md](../../docs/EXTENSION_GUIDELINES.md).

## Worked example

[docs/intro-prompts/game-convo.md](../../docs/intro-prompts/game-convo.md) has the original prose brief, the
scene-by-scene mapping, and the 1.3 KB spec that reproduces it in 9:16 and 16:9.
`;
}

async function main(argv = process.argv.slice(2)) {
  const a = parse(argv);
  // Installed extensions (extensions/<id>) add components; COMPOSER.md (--docs) documents the core only.
  if (!a.docs) require("./extensions.cjs").loadInstalled();
  if (a.reference) { console.log(C.guide()); return; }
  if (a.docs) {
    const file = path.join(__dirname, "..", "agent", "motion-forge", "COMPOSER.md");
    fs.writeFileSync(file, composerDoc());
    console.log(`Wrote ${file}`);
    return;
  }
  if (a.options) {
    console.log("FORMATS (ask the user to pick one):");
    for (const [k, v] of Object.entries(C.FORMAT_LABELS)) console.log(`  ${k}  ${v}`);
    console.log("PALETTES (ask the user to pick one):");
    for (const [k, v] of Object.entries(C.PALETTES)) console.log(`  ${k}  ${v.label}  [${v.background} ${v.accent} ${v.secondary} ${v.text}]`);
    return;
  }
  if (a._.length !== 1) throw new Error("Usage: node scripts/compose.cjs spec.json --format 16:9 --palette royal-blue (--stills | --video) [--out folder]");
  const cfg = loadConfig();
  const spec = JSON.parse(fs.readFileSync(a._[0], "utf8").replace(/^\uFEFF/, ""));
  // Consumer default: exactly one clip in one format; --format all is a development option.
  const formats = a.format === "all" ? Object.keys(C.FORMATS).filter((f) => f === spec.format || JSON.stringify(spec).includes(`"@${f}"`)) : [a.format || spec.format || "16:9"];
  const outDir = path.resolve(a.out || path.dirname(a._[0]));
  const stem = a.name || path.basename(a._[0]).replace(/\.spec\.json$|\.json$/i, "");
  const ffmpeg = a.ffmpeg || cfg.ffmpeg || "ffmpeg", browser = a.browser || cfg.browser || undefined;
  fs.mkdirSync(outDir, { recursive: true });
  for (const format of formats) {
    let { project, report } = C.compose(spec, { format, palette: a.palette });
    // Approval gate: models built by extensions are approved by the user from a PNG model sheet first.
    if (report.models.length) {
      const X = require("./extensions.cjs"), missing = X.unapproved(a._[0], report);
      if (missing.length) throw new Error(X.gateMessage(a._[0], missing, a.format && a.format !== "all" ? format : null));
    }
    const base = path.join(outDir, formats.length > 1 || a.format ? `${stem}-${format.replace(":", "x")}` : stem);
    const total = report.duration;
    let musicDir = null;
    // --music auto|<style>|none re-scores the music for this clip; --music-file uses the user's own track as a bed.
    if (a["music-file"] || (a.music && a.music !== "keep")) {
      const MM = require("../src/music.js");
      if (a["music-file"]) {
        const io = require("./audio-io.cjs"), file = path.resolve(a["music-file"]);
        const pcm = io.decodeAudio(ffmpeg, file, { sampleRate: 22050, channels: 1, maxSeconds: 600 });
        const ranked = MM.rankTracks(MM.analyse(project), [MM.analyseAudio(pcm.channels, pcm.sampleRate, path.basename(file))])[0];
        project = MM.applyToProject(project, null, ranked.bed);
        musicDir = path.dirname(file);
        console.log(`  music: ${ranked.name} (${ranked.score}/100${ranked.bed.offset ? `, starts ${ranked.bed.offset}s in` : ""}) - ${ranked.reasons.join("; ")}`);
      } else if (a.music === "none") {
        project = MM.applyToProject(project, []);
        delete project.soundtrack.music;
      } else {
        const pick = a.music === "auto" ? MM.suggest(project, { limit: 1 }).styles[0] : { id: a.music, label: a.music, score: "-" };
        const music = MM.arrange(project, pick.id);
        project = MM.applyToProject(project, music);
        console.log(`  music: ${pick.label} [${pick.id}] ${music[0]?.bpm ?? ""} bpm, score ${pick.score} - ${music.map((m) => `${m.role || "groove"} ${m.from}-${m.to}s`).join(", ")}`);
      }
    }
    fs.writeFileSync(`${base}.motion.json`, JSON.stringify(project) + "\n");
    console.log(`${format}: ${base}.motion.json (${total}s, ${report.scenes.length} scenes, ${report.cues} sound cues)`);
    if (a.stills) {
      // Short clips: opening frame (part-way into scene 1) and final frame. Longer clips: one frame per scene
      // (70% in, after its reveals) plus the final hold, so framing problems in the middle are caught before rendering.
      const first = project.scenes[0].duration * (cfg.stills?.initial ?? 0.4), last = Math.max(0, total - 1 / project.fps);
      let times = [first, last];
      if (total > (cfg.stills?.perSceneAbove ?? 15)) {
        let t = 0;
        times = project.scenes.map((s) => { const at = t + Math.min(s.duration * 0.7, s.duration - 0.1); t += s.duration; return Math.round(at * 100) / 100; });
        if (last - times[times.length - 1] > 0.3) times.push(last);
      }
      if (a.times) times = a.times.split(",").map(Number);
      const landscape = project.width >= project.height;
      await contactSheet(project, `${base}.stills.png`, times, browser,
        { size: cfg.stills?.size ?? 480, cols: times.length <= 2 ? 2 : landscape ? 3 : 4, gpu: !!cfg.render?.gpu });
      console.log(`  stills: ${base}.stills.png (${times.length} frames: ${times.map((x) => x.toFixed(2) + "s").join(", ")}) - show the user and ask to confirm before --video`);
    }
    if (a.preview) {
      await contactSheet(project, `${base}.preview.png`, a.times ? a.times.split(",").map(Number) : null, browser);
      console.log(`  preview: ${base}.preview.png`);
    }
    if (a.video) {
      const mp4 = `${base}.mp4`, r = cfg.render || {};
      if (fs.existsSync(mp4)) fs.rmSync(mp4);
      const workers = r.workers === "auto" || r.workers === undefined ? Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))) : r.workers;
      const t0 = Date.now();
      const run = spawnSync(process.execPath, [path.join(__dirname, "render.cjs"), "--project", `${base}.motion.json`, "--out", mp4, "--format", "mp4",
        "--crf", String(r.crf ?? 18), "--preset", r.preset || "medium", "--workers", String(workers), "--gpu", r.gpu ? "on" : "off", "--ffmpeg", ffmpeg,
        ...(musicDir ? ["--music-dir", musicDir] : []), ...(browser ? ["--browser", browser] : [])], { stdio: cfg.quiet ? ["ignore", "ignore", "inherit"] : "inherit" });
      if (run.status !== 0) throw new Error("Video render failed.");
      if (cfg.verify !== "none") console.log(`  ${verifyVideo(ffmpeg, mp4, project, total)} (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
  }
}

// The one verification step: the finished file has the right length, size and (if expected) an audio track.
function verifyVideo(ffmpeg, file, project, total) {
  const info = spawnSync(ffmpeg, ["-hide_banner", "-i", file], { encoding: "utf8" }).stderr || "";
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(info), size = /Video: .*?, (\d+)x(\d+)/.exec(info), audio = /Audio:/.test(info);
  const seconds = d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : NaN;
  const problems = [];
  if (!(Math.abs(seconds - total) < 0.1)) problems.push(`duration ${seconds}s, expected ${total}s`);
  if (!size || Number(size[1]) !== project.width || Number(size[2]) !== project.height) problems.push(`size ${size ? `${size[1]}x${size[2]}` : "unknown"}`);
  if (project.soundtrack && !audio) problems.push("no audio track");
  if (problems.length) throw new Error(`Final video check failed: ${problems.join("; ")} (${file})`);
  return `verified: ${file} - ${seconds.toFixed(2)}s, ${project.width}x${project.height}, ${audio ? "audio" : "silent"}`;
}

module.exports = { main, contactSheet, composerDoc, verifyVideo, loadConfig };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
