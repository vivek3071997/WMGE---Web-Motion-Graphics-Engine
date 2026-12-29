#!/usr/bin/env node
"use strict";
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { spawn } = require("node:child_process"),
  { pathToFileURL } = require("node:url"),
  M = require("../src/engine.js"),
  T = require("./lib/tools.cjs");

const PRESETS = [
  "ultrafast", "superfast", "veryfast", "faster", "fast",
  "medium", "slow", "slower", "veryslow",
];
const OPTIONS = new Set([
  "project", "out", "scene", "fps", "width", "height", "browser",
  "format", "ffmpeg", "crf", "preset", "audio", "workers", "gpu", "music-dir",
  "times", "batch", "jobs",
]);
// Boolean switches take no value.
const SWITCHES = new Set(["force", "stills"]);
// Video formats: container extension, whether frames keep their alpha channel, and the CRF range.
const FORMATS = {
  mp4: { ext: "mp4", alpha: false, crf: [18, 51] },
  webm: { ext: "webm", alpha: false, crf: [30, 63] },
  "webm-alpha": { ext: "webm", alpha: true, crf: [30, 63] },
  prores4444: { ext: "mov", alpha: true, crf: null },
};
const GPU_ARGS = T.GPU_ARGS;
const AUDIO_TYPES = [".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg", ".opus"];
const USAGE = `Usage:
  node scripts/render.cjs --project clip.motion.json --out clip.mp4 --format mp4 [--force]
  node scripts/render.cjs --project clip.motion.json --stills [--times 2.5,8] [--out sheet.png]
  node scripts/render.cjs --batch folder [--format mp4] [--jobs 2] [--force]
Options: --format mp4|webm|webm-alpha|prores4444 (omit for PNG frames) [--scene id|all] [--fps 30] [--width 1920] [--height 1080]
  [--browser path] [--ffmpeg path] [--crf value] [--preset medium] [--audio soundtrack.wav|none] [--music-dir folder]
  [--workers 1-16] [--gpu on|off]. Chrome and FFmpeg are found automatically (PATH, standard install folders, motion.config.local.json).`;

function args(argv = process.argv.slice(2)) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].startsWith("--") ? argv[i].slice(2) : null;
    if (name !== null && SWITCHES.has(name)) {
      if (Object.hasOwn(result, name)) throw new Error(`Duplicate option: --${name}`);
      result[name] = true;
      continue;
    }
    if (name === null || !OPTIONS.has(name))
      throw new Error(`Unknown option: ${argv[i]}`);
    if (!argv[i + 1] || argv[i + 1].startsWith("--"))
      throw new Error(`Option --${name} requires a value.`);
    if (Object.hasOwn(result, name))
      throw new Error(`Duplicate option: --${name}`);
    result[name] = argv[++i];
  }
  if (result.times !== undefined && !result.stills) throw new Error("--times requires --stills.");
  if (result.batch) {
    if (result.project || result.stills) throw new Error("--batch renders every *.motion.json in a folder; do not combine it with --project or --stills.");
  } else if (!result.project || (!result.out && !result.stills))
    throw new Error(USAGE);
  return result;
}

function settings(a, project) {
  const fps = Number(a.fps === undefined ? project.fps : a.fps),
    width = Number(a.width === undefined ? project.width : a.width),
    height = Number(a.height === undefined ? project.height : a.height);
  if (!Number.isInteger(fps) || fps < 1 || fps > 60 ||
      ![width, height].every((n) => Number.isInteger(n) && n >= 256 && n <= 4096))
    throw new Error("Use integer fps 1–60 and dimensions 256–4096.");
  if (a.format !== undefined && !Object.hasOwn(FORMATS, a.format))
    throw new Error(`--format must be ${Object.keys(FORMATS).join(", ")}.`);
  const format = FORMATS[a.format];
  if (!a.format && ["ffmpeg", "crf", "preset", "audio"].some((key) => a[key] !== undefined))
    throw new Error("--ffmpeg, --crf, --preset and --audio require --format.");
  if (a.audio !== undefined && a.audio !== "none" && !AUDIO_TYPES.includes(path.extname(a.audio).toLowerCase()))
    throw new Error(`--audio must be none or one of ${AUDIO_TYPES.join(", ")}.`);
  if (a.format && path.extname(a.out).toLowerCase() !== `.${format.ext}`)
    throw new Error(`--out must name a .${format.ext} file.`);
  if (a.format === "mp4" && (width % 2 || height % 2))
    throw new Error("MP4 libx264/yuv420p requires even width and height.");
  if (a.preset !== undefined && (a.format !== "mp4" || !PRESETS.includes(a.preset)))
    throw new Error(`--preset is MP4-only; choose ${PRESETS.join(", ")}.`);
  let crf;
  if (format?.crf === null) {
    if (a.crf !== undefined) throw new Error("--crf does not apply to ProRes 4444 (it is visually lossless).");
  } else {
    const [fallback, maxCrf] = format?.crf || FORMATS.mp4.crf;
    crf = Number(a.crf === undefined ? fallback : a.crf);
    if (!Number.isInteger(crf) || crf < 0 || crf > maxCrf)
      throw new Error(`--crf must be an integer from 0 to ${maxCrf}.`);
  }
  const workers = Number(a.workers ?? 1);
  if (!Number.isInteger(workers) || workers < 1 || workers > 16) throw new Error("--workers must be an integer from 1 to 16.");
  if (a.gpu !== undefined && !["on", "off"].includes(a.gpu)) throw new Error("--gpu must be on or off.");
  return {
    fps, width, height, crf, format: a.format, alpha: !!format?.alpha, preset: a.preset || "medium",
    audio: a.audio === "none" ? undefined : a.audio, audioOffset: 0, workers, gpu: a.gpu === "on",
  };
}

function encodingArgs(config, frameDir, output) {
  const common = [
    "-hide_banner", "-loglevel", "error", "-nostdin", "-n",
    "-framerate", String(config.fps), "-start_number", "0",
    "-i", path.join(frameDir, "frame-%06d.png"),
  ];
  const audioCodec = {
    mp4: ["-c:a", "aac", "-b:a", "256k"],
    prores4444: ["-c:a", "pcm_s16le"],
  }[config.format] || ["-c:a", "libopus", "-b:a", "192k"];
  // A soundtrack is padded with silence and cut at the last frame, so the video length always wins.
  // audioOffset skips earlier scenes when a single scene of a project soundtrack is rendered.
  const audio = config.audio
    ? [...(config.audioOffset ? ["-ss", String(config.audioOffset)] : []), "-i", config.audio,
       "-map", "0:v:0", "-map", "1:a:0", "-af", "apad", "-shortest", ...audioCodec, "-ar", "48000"]
    : ["-an"];
  const video = {
    mp4: ["-c:v", "libx264", "-crf", String(config.crf), "-preset", config.preset,
      "-pix_fmt", "yuv420p", "-movflags", "+faststart"],
    webm: ["-c:v", "libvpx-vp9", "-crf", String(config.crf), "-b:v", "0", "-pix_fmt", "yuv420p"],
    // VP9 keeps alpha only with yuva420p and alt-ref frames off.
    "webm-alpha": ["-c:v", "libvpx-vp9", "-crf", String(config.crf), "-b:v", "0", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0"],
    // ProRes 4444 with a 16-bit alpha plane: drops onto a Premiere/Resolve/Final Cut track with transparency.
    prores4444: ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-vendor", "apl0"],
  }[config.format];
  return common.concat(audio, video, [output]);
}

function runFFmpeg(executable, argv, spawnProcess = spawn) {
  return new Promise((resolve, reject) => {
    let child, stderr = "";
    const failed = (error) => reject(new Error(error.code === "ENOENT"
      ? `FFmpeg executable not found: ${executable}. Install FFmpeg locally and add it to PATH, or pass --ffmpeg "C:\\path\\to\\ffmpeg.exe".`
      : `Unable to run FFmpeg (${executable}): ${error.message}`));
    try {
      child = spawnProcess(executable, argv, {
        shell: false, windowsHide: true, stdio: ["ignore", "ignore", "pipe"],
      });
    } catch (error) {
      failed(error);
      return;
    }
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-16000);
    });
    child.once("error", failed);
    child.once("close", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg failed (${signal ? `signal ${signal}` : `exit ${code}`}): ${stderr.trim() || "no diagnostic output"}`));
    });
  });
}

function exists(file) {
  try { fs.lstatSync(file); return true; }
  catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

// Reads, inlines (series style) and validates a project; errors name the file.
function readProject(file) {
  const { project, errors } = T.loadProject(file);
  const all = errors.length ? errors : M.validate(project);
  if (all.length) throw new Error(`${file}:\n${all.slice(0, 15).join("\n")}`);
  return project;
}

// A frames folder may be replaced with --force only if it holds nothing but a previous render.
const RENDER_FILE = /^(frame-\d{6}\.png|render-manifest\.json)$/;

async function stills(a) {
  const project = readProject(a.project), cfg = T.loadConfig();
  const times = a.times ? a.times.split(",").map((x) => Number(x.trim())) : T.sceneTimes(project);
  const total = project.scenes.reduce((sum, s) => sum + s.duration, 0);
  if (!times.length || times.some((t) => !Number.isFinite(t) || t < 0 || t > total))
    throw new Error(`--times must be comma-separated seconds from 0 to ${total}.`);
  const out = path.resolve(a.out || a.project.replace(/(\.motion)?\.json$/i, "") + ".stills.png");
  if (path.extname(out).toLowerCase() !== ".png") throw new Error("--out must name a .png contact sheet.");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const landscape = project.width >= project.height;
  await T.contactSheet(project, out, times, a.browser, {
    size: cfg.stills?.size ?? 480, cols: times.length <= 2 ? 2 : landscape ? 3 : 4, gpu: a.gpu === "on",
  });
  console.log(`Stills: ${out} (${times.length} frames: ${times.map((t) => `${t.toFixed(2)}s`).join(", ")})`);
  return out;
}

async function main(argv = process.argv.slice(2)) {
  const a = args(argv);
  if (a.batch) return batch(a);
  if (a.stills) return stills(a);
  let privateDir;
  const browsers = [];
  try {
    const project = readProject(a.project),
      config = settings(a, project),
      { fps, width, height } = config,
      out = path.resolve(a.out),
      scenes = !a.scene || a.scene === "all" ? project.scenes
        : project.scenes.filter((s) => s.id === a.scene);
    if (!scenes.length) throw new Error("Unknown scene id.");
    if (exists(out)) {
      const isDir = fs.lstatSync(out).isDirectory();
      if (a.format) {
        if (!a.force || isDir) throw new Error(isDir ? "Output path is a folder; name a video file."
          : "Output file already exists; it will not be overwritten. Pass --force to replace it.");
      } else if (!isDir) throw new Error("Output folder path is a file.");
      else if (fs.readdirSync(out).length) {
        const files = fs.readdirSync(out);
        if (!a.force) throw new Error("Output folder must be an empty directory. Existing files will not be overwritten; pass --force to replace a previous render.");
        if (files.some((f) => !RENDER_FILE.test(f)))
          throw new Error("--force only replaces a folder that holds a previous render (frame-*.png and render-manifest.json).");
        for (const f of files) fs.rmSync(path.join(out, f));
      }
    }
    let ffmpeg = "ffmpeg";
    if (a.format) {
      const tool = T.ffmpegPath(a.ffmpeg);
      ffmpeg = tool.path;
      try { await runFFmpeg(ffmpeg, ["-version"]); }
      catch (e) { throw new Error(tool.missing && tool.hint ? tool.hint : e.message); }
    }
    if (config.audio) {
      config.audio = path.resolve(config.audio);
      if (!exists(config.audio) || !fs.statSync(config.audio).isFile())
        throw new Error(`Audio file not found: ${config.audio}`);
    }
    let playwright;
    try { playwright = require("playwright"); }
    catch {
      throw new Error("Install render dependencies: npm install (an installed Chrome is used automatically; otherwise npx playwright install chromium).");
    }
    const { launch, hint } = T.browserLaunch(a.browser, playwright);
    // Export has no editor chrome, margins, scrolling or responsive size limits.
    const exportCss = T.EXPORT_CSS + (config.alpha ? T.ALPHA_CSS : "");
    let framesDir = out;
    if (a.format) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      privateDir = fs.mkdtempSync(path.join(path.dirname(out), ".motion-render-"));
      fs.chmodSync(privateDir, 0o700);
      framesDir = privateDir;
      // A project soundtrack is synthesised and muxed automatically unless --audio was given.
      // A soundtrack `bed` (the user's music file) is looked up in --music-dir, next to the project, then assets/music-local.
      if (a.audio === undefined && project.soundtrack) {
        const S = require("../src/soundtrack.js"), io = require("./lib/audio-io.cjs");
        let bed = null;
        if (project.soundtrack.bed) {
          const file = io.findBed(project.soundtrack.bed.name, [a["music-dir"], path.dirname(path.resolve(a.project)), io.DEFAULT_LIBRARY]);
          if (!file) throw new Error(`Music bed "${project.soundtrack.bed.name}" not found. Put it next to the project or pass --music-dir.`);
          bed = io.decodeAudio(ffmpeg, file, { sampleRate: project.soundtrack.sampleRate || 48000 });
        }
        config.audio = path.join(privateDir, "soundtrack.wav");
        fs.writeFileSync(config.audio, S.toWav(S.synthesize(project, { bed })), { flag: "wx" });
      }
      if (config.audio) {
        const first = project.scenes.indexOf(scenes[0]);
        config.audioOffset = project.scenes.slice(0, first).reduce((sum, s) => sum + s.duration, 0);
      }
    } else fs.mkdirSync(out, { recursive: true });
    let index = 0;
    const manifest = { project: project.name, width, height, fps, frames: 0, scenes: [] }, jobs = [];
    for (const scene of scenes) {
      const count = Math.ceil(scene.duration * fps);
      manifest.scenes.push({
        id: scene.id, name: scene.name, firstFrame: index, frameCount: count,
        requestedDuration: scene.duration, renderedDuration: count / fps,
      });
      for (let i = 0; i < count; i++) jobs.push({ id: scene.id, t: i / fps, index: index++ });
    }
    // Frames depend only on absolute time, so independent browsers can render interleaved frames in parallel.
    const workers = Math.min(config.workers, jobs.length);
    await Promise.all(Array.from({ length: workers }, async (_, w) => {
      let browser;
      try { browser = await playwright.chromium.launch({ headless: true, ...launch, ...(config.gpu ? { args: GPU_ARGS } : {}) }); }
      catch (e) { throw new Error(hint ? `${hint} (${String(e.message).split("\n")[0]})` : e.message); }
      browsers.push(browser);
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?export=1" + (config.alpha ? "&alpha=1" : ""));
      await page.waitForFunction(() => window.ready);
      await page.evaluate((p) => window.MotionForgeApp.setProject(p), project);
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: exportCss });
      for (let j = w; j < jobs.length; j += workers) {
        const job = jobs[j];
        await page.evaluate(async ([id, t]) => { await window.renderFrame(id, t, { image: false }); }, [job.id, job.t]);
        const frame = path.join(framesDir, `frame-${String(job.index).padStart(6, "0")}.png`);
        // Exclusive creation also protects files added after the initial folder check.
        fs.writeFileSync(frame, await page.screenshot({ omitBackground: true }), { flag: "wx" });
      }
    }));
    for (const s of manifest.scenes) console.log(`Rendered ${s.id}: ${s.frameCount} frames.`);
    while (browsers.length) await browsers.pop().close();
    if (a.format) {
      const encoded = path.join(privateDir, `encoded.${FORMATS[a.format].ext}`);
      await runFFmpeg(ffmpeg, encodingArgs(config, framesDir, encoded));
      // Without --force the copy is exclusive; with it the finished file replaces the old one in one rename.
      if (a.force) fs.renameSync(encoded, out);
      else fs.copyFileSync(encoded, out, fs.constants.COPYFILE_EXCL);
      console.log(`Done: ${index} frames encoded to ${out}.`);
    } else {
      manifest.frames = index;
      fs.writeFileSync(path.join(out, "render-manifest.json"),
        JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
      console.log(`Done: ${index} frames. See docs/guides/EXPORT.md for encoding.`);
    }
  } finally {
    try { for (const b of browsers) await b.close(); }
    finally { if (privateDir) fs.rmSync(privateDir, { recursive: true, force: true }); }
  }
}

// --batch folder: validate every *.motion.json, skip videos newer than their project (and its series style),
// render the rest in parallel child processes, and print a summary table.
function batchPlan(folder, { format = "mp4", out, force = false } = {}) {
  const dir = path.resolve(folder);
  if (!exists(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`--batch needs a folder: ${dir}`);
  if (!Object.hasOwn(FORMATS, format)) throw new Error(`--format must be ${Object.keys(FORMATS).join(", ")}.`);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".motion.json")).sort();
  if (!files.length) throw new Error(`No *.motion.json projects in ${dir}.`);
  return files.map((f) => {
    const file = path.join(dir, f), stem = f.replace(/\.motion\.json$/, "");
    const video = path.join(out ? path.resolve(out) : dir, `${stem}.${FORMATS[format].ext}`);
    const item = { name: stem, file, video, status: "pending", seconds: null, error: null };
    try {
      const { project, styleFile, errors } = T.loadProject(file);
      const problems = errors.length ? errors : M.validate(project);
      if (problems.length) return { ...item, status: "invalid", error: problems.slice(0, 3).join("; ") };
      item.seconds = project.scenes.reduce((sum, s) => sum + s.duration, 0);
      const newest = Math.max(fs.statSync(file).mtimeMs, styleFile ? fs.statSync(styleFile).mtimeMs : 0);
      if (!force && exists(video) && fs.statSync(video).mtimeMs >= newest) return { ...item, status: "up to date" };
      return { ...item, status: exists(video) ? "changed" : "new" };
    } catch (e) {
      return { ...item, status: "invalid", error: String(e.message).split("\n")[0] };
    }
  });
}

function table(rows) {
  const head = ["project", "length", "status", "render", "note"];
  const body = rows.map((r) => [r.name, r.seconds == null ? "-" : `${r.seconds.toFixed(1)}s`, r.status,
    r.took == null ? "-" : `${r.took.toFixed(0)}s`, r.error ? r.error.slice(0, 90) : path.basename(r.video)]);
  const widths = head.map((h, i) => Math.max(h.length, ...body.map((r) => r[i].length)));
  const line = (r) => r.map((c, i) => c.padEnd(widths[i])).join("  ").trimEnd();
  return [line(head), line(widths.map((w) => "-".repeat(w))), ...body.map(line)].join("\n");
}

async function batch(a) {
  const format = a.format || "mp4", rows = batchPlan(a.batch, { format, out: a.out, force: !!a.force });
  const cfg = T.loadConfig(), r = cfg.render || {};
  const jobs = Number(a.jobs ?? Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4))));
  if (!Number.isInteger(jobs) || jobs < 1 || jobs > 8) throw new Error("--jobs must be an integer from 1 to 8.");
  const workers = a.workers ?? String(Math.max(1, Math.min(4, Math.floor(os.cpus().length / (2 * jobs)))));
  // Resolve the tools once so every child uses the same binaries and warnings print once.
  const ffmpeg = T.ffmpegPath(a.ffmpeg);
  if (ffmpeg.missing && rows.some((x) => ["new", "changed"].includes(x.status))) throw new Error(ffmpeg.hint);
  const todo = rows.filter((x) => ["new", "changed"].includes(x.status));
  console.log(`Batch: ${rows.length} projects, ${todo.length} to render, ${jobs} at a time (${workers} worker(s) each).`);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, todo.length) }, async () => {
    while (next < todo.length) {
      const row = todo[next++], t0 = Date.now();
      if (a.out) fs.mkdirSync(path.resolve(a.out), { recursive: true });
      const argv = [path.join(__dirname, "render.cjs"), "--project", row.file, "--out", row.video, "--format", format, "--force",
        "--workers", workers, "--gpu", a.gpu || (r.gpu ? "on" : "off"), "--ffmpeg", ffmpeg.path,
        ...(format === "mp4" ? ["--preset", a.preset || r.preset || "medium"] : []),
        ...(a.crf || (format !== "prores4444" && r.crf !== undefined) ? ["--crf", String(a.crf ?? r.crf)] : []),
        ...(a.browser ? ["--browser", a.browser] : []), ...(a.fps ? ["--fps", a.fps] : []),
        ...(a["music-dir"] ? ["--music-dir", a["music-dir"]] : [])];
      const result = await new Promise((resolve) => {
        let err = "";
        const child = spawn(process.execPath, argv, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
        child.stderr.on("data", (d) => { err = (err + d).slice(-4000); });
        child.once("error", (e) => resolve({ code: 1, err: e.message }));
        child.once("close", (code) => resolve({ code, err }));
      });
      row.took = (Date.now() - t0) / 1000;
      if (result.code === 0) row.status = row.status === "new" ? "rendered" : "re-rendered";
      else { row.status = "failed"; row.error = result.err.trim().split("\n").filter((l) => !l.startsWith("warning:")).pop() || "render failed"; }
      console.log(`  ${row.status}: ${row.name} (${row.took.toFixed(0)}s)`);
    }
  }));
  console.log(`\n${table(rows)}`);
  const bad = rows.filter((x) => ["invalid", "failed"].includes(x.status)).length;
  const changed = rows.filter((x) => ["rendered", "re-rendered"].includes(x.status)).length;
  console.log(`\n${changed} rendered, ${rows.filter((x) => x.status === "up to date").length} up to date, ${bad} with errors.`);
  if (bad) process.exitCode = 1;
  return rows;
}

module.exports = { args, settings, encodingArgs, runFFmpeg, main, batchPlan, readProject, GPU_ARGS, FORMATS };
if (require.main === module) main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
