"use strict";
// Shared CLI plumbing: machine config, locating Chrome and FFmpeg, and labelled contact sheets.
// Used by render.cjs and compose.cjs so every command finds the same tools with no flags.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const ROOT = path.resolve(__dirname, "../..");
const OS_NAMES = { darwin: "macOS", win32: "Windows", linux: "Linux" };

// motion.config.json holds shared defaults; motion.config.local.json (git-ignored) holds machine paths.
// "ffmpeg" and "browser" may be a path or a per-OS object: {"darwin": "...", "win32": "...", "linux": "..."}.
function loadConfig(root = ROOT) {
  const read = (f) => {
    try { return JSON.parse(fs.readFileSync(path.join(root, f), "utf8").replace(/^\uFEFF/, "")); }
    catch { return {}; }
  };
  const base = read("motion.config.json"), local = read("motion.config.local.json");
  return { ...base, ...local, stills: { ...base.stills, ...local.stills }, render: { ...base.render, ...local.render } };
}

const isFile = (file) => { try { return fs.statSync(file).isFile(); } catch { return false; } };
const looksWindows = (p) => /^[A-Za-z]:[\\/]|^\\\\/.test(p);
const wrongOs = (p, platform) => (platform === "win32" ? p.startsWith("/") : looksWindows(p));

function forPlatform(value, platform = process.platform) {
  if (value && typeof value === "object" && !Array.isArray(value)) return value[platform] || null;
  return typeof value === "string" && value ? value : null;
}

function onPath(names, env = process.env, platform = process.platform) {
  const dirs = String(env.PATH || env.Path || "").split(platform === "win32" ? ";" : ":").filter(Boolean);
  const exts = platform === "win32" ? ["", ".exe", ".cmd"] : [""];
  for (const dir of dirs)
    for (const name of names)
      for (const ext of exts) {
        const file = path.join(dir, name + ext);
        if (isFile(file)) return file;
      }
  return null;
}

function candidates(kind, env = process.env, platform = process.platform) {
  const home = env.HOME || env.USERPROFILE || "";
  const pf = env.ProgramFiles || "C:\\Program Files", pf86 = env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
    local = env.LOCALAPPDATA || path.join(home, "AppData", "Local");
  if (kind === "ffmpeg") return {
    darwin: ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/opt/local/bin/ffmpeg"],
    linux: ["/usr/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/snap/bin/ffmpeg"],
    win32: [path.join(local, "Microsoft", "WinGet", "Links", "ffmpeg.exe"), path.join(home, "scoop", "shims", "ffmpeg.exe"),
      "C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe", path.join(pf, "ffmpeg", "bin", "ffmpeg.exe"), "C:\\ffmpeg\\bin\\ffmpeg.exe"],
  }[platform] || [];
  const mac = (app, exe) => [`/Applications/${app}.app/Contents/MacOS/${exe}`, path.join(home, "Applications", `${app}.app`, "Contents", "MacOS", exe)];
  return {
    darwin: [...mac("Google Chrome", "Google Chrome"), ...mac("Chromium", "Chromium"), ...mac("Microsoft Edge", "Microsoft Edge")],
    linux: ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
      "/snap/bin/chromium", "/usr/bin/microsoft-edge"],
    win32: [path.join(pf, "Google", "Chrome", "Application", "chrome.exe"), path.join(pf86, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(local, "Google", "Chrome", "Application", "chrome.exe"), path.join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(pf, "Microsoft", "Edge", "Application", "msedge.exe")],
  }[platform] || [];
}

// Resolution order: --flag, environment, motion.config(.local).json for this OS, PATH, standard install folders.
// Returns { path, source, warnings, hint }; path is null when nothing was found (hint says how to fix it).
function resolveTool(kind, { flag, config = loadConfig(), env = process.env, platform = process.platform, playwright } = {}) {
  const warnings = [], os = OS_NAMES[platform] || platform, label = kind === "ffmpeg" ? "FFmpeg" : "Chrome";
  const envName = kind === "ffmpeg" ? "FFMPEG_PATH" : "BROWSER_PATH";
  if (flag) {
    const found = /[\\/]/.test(flag) ? (isFile(flag) ? flag : null) : onPath([flag], env, platform);
    if (found) return { path: found, source: `--${kind}`, warnings };
    const why = wrongOs(flag, platform) ? `is a ${looksWindows(flag) ? "Windows" : "macOS/Linux"} path, but this is ${os}` : "does not exist";
    throw new Error(`--${kind} ${flag} ${why}.`);
  }
  if (env[envName]) {
    if (isFile(env[envName])) return { path: env[envName], source: envName, warnings };
    warnings.push(`${envName}=${env[envName]} does not exist; ignoring it.`);
  }
  const configured = forPlatform(config[kind], platform);
  if (configured) {
    if (wrongOs(configured, platform))
      warnings.push(`motion.config.local.json "${kind}" is a ${looksWindows(configured) ? "Windows" : "macOS/Linux"} path on ${os}; ignoring it. Use {"${kind}": {"${platform}": "..."}} for per-OS paths.`);
    else if (isFile(configured)) return { path: configured, source: "motion.config", warnings };
    else warnings.push(`motion.config "${kind}" ${configured} does not exist; ignoring it.`);
  }
  if (kind === "browser" && playwright && typeof playwright.chromium?.executablePath === "function") {
    try {
      const bundled = playwright.chromium.executablePath();
      // null path = let Playwright launch its own Chromium.
      if (bundled && isFile(bundled)) return { path: null, bundled: true, source: "playwright", warnings };
    } catch {}
  }
  const names = kind === "ffmpeg" ? ["ffmpeg"] : ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "chrome", "msedge"];
  const found = onPath(names, env, platform) || candidates(kind, env, platform).find(isFile);
  if (found) return { path: found, source: "auto-detected", warnings };
  const hint = kind === "ffmpeg"
    ? `${label} not found on ${os}. Install it (${platform === "darwin" ? "brew install ffmpeg" : platform === "win32" ? "winget install ffmpeg" : "apt install ffmpeg"}), put it on PATH, or set "ffmpeg": {"${platform}": "/path/to/ffmpeg"} in motion.config.local.json.`
    : `No Chrome, Edge or Chromium found on ${os}. Install Google Chrome, run "npx playwright install chromium", or set "browser": {"${platform}": "/path/to/chrome"} in motion.config.local.json.`;
  return { path: null, source: null, warnings, hint: [...warnings, hint].join(" ") };
}

// Prints warnings once (stderr) and returns the executable to use for FFmpeg.
function ffmpegPath(flag, options = {}) {
  const r = resolveTool("ffmpeg", { flag, ...options });
  for (const w of r.warnings) process.stderr.write(`warning: ${w}\n`);
  return { path: r.path || "ffmpeg", missing: !r.path, hint: r.hint };
}
// Returns launch options for playwright.chromium.launch ({} = Playwright's own Chromium).
function browserLaunch(flag, playwright, options = {}) {
  const r = resolveTool("browser", { flag, playwright, ...options });
  for (const w of r.warnings) process.stderr.write(`warning: ${w}\n`);
  return { launch: r.path ? { executablePath: r.path } : {}, hint: r.hint, source: r.source };
}
async function launchBrowser(playwright, flag, extra = {}) {
  const { launch, hint } = browserLaunch(flag, playwright);
  try { return await playwright.chromium.launch({ headless: true, ...launch, ...extra }); }
  catch (e) { throw new Error(hint ? `${hint} (${e.message.split("\n")[0]})` : e.message); }
}

// Hardware WebGL for headless Chromium (the default headless shell renders WebGL on the CPU).
const GPU_ARGS = ["--enable-gpu", "--ignore-gpu-blocklist",
  process.platform === "win32" ? "--use-angle=d3d11" : process.platform === "darwin" ? "--use-angle=metal" : "--use-angle=vulkan"];

const EXPORT_CSS = `
  html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
  body > :not(.workspace), .workspace > :not(.studio), .studio > :not(.canvas-wrap), .canvas-wrap > :not(#stage) { display: none !important; }
  .workspace, .studio, .canvas-wrap, #stage { position: static !important; margin: 0 !important; padding: 0 !important;
    width: 100vw !important; height: 100vh !important; min-width: 0 !important; min-height: 0 !important;
    max-width: none !important; max-height: none !important; border: 0 !important; }
  #stage > canvas, #stage > svg { width: 100% !important; height: 100% !important; }`;
const ALPHA_CSS = `
  html, body, .workspace, .studio, .canvas-wrap, #stage { background: transparent !important; box-shadow: none !important; }`;

// Mid-point and final hold of every scene, as absolute times.
function sceneTimes(project) {
  const times = [];
  let t = 0;
  for (const s of project.scenes) {
    times.push(Math.round((t + s.duration / 2) * 100) / 100);
    times.push(Math.round((t + Math.max(s.duration / 2, s.duration - 1 / project.fps)) * 1000) / 1000);
    t += s.duration;
  }
  return [...new Set(times)];
}

// Renders labelled frames at absolute times into one PNG so a whole clip can be reviewed in one image.
async function contactSheet(project, file, times, browserPath, { size = 360, cols = null, gpu = false } = {}) {
  const playwright = require("playwright");
  const total = project.scenes.reduce((s, x) => s + x.duration, 0);
  times = times || Array.from({ length: 12 }, (_, i) => Math.round(((i + 0.5) / 12) * total * 100) / 100);
  const scale = size / Math.max(project.width, project.height), w = Math.round(project.width * scale), h = Math.round(project.height * scale);
  const browser = await launchBrowser(playwright, browserPath, gpu ? { args: GPU_ARGS } : {});
  try {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(ROOT, "index.html")).href + "?export=1");
    await page.waitForFunction(() => window.ready);
    await page.evaluate((p) => window.MotionForgeApp.setProject(p), project);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: EXPORT_CSS });
    const shots = [];
    for (const t of times) {
      let rest = Math.max(0, Math.min(t, total - 1e-6)), scene = project.scenes[0];
      for (const s of project.scenes) { scene = s; if (rest < s.duration) break; rest -= s.duration; }
      await page.evaluate(async ([id, st]) => { await window.renderFrame(id, st, { image: false }); }, [scene.id, Math.min(rest, scene.duration)]);
      shots.push({ t, scene: scene.name || scene.id, src: "data:image/png;base64," + (await page.screenshot()).toString("base64") });
    }
    cols = cols || (project.width > project.height ? 3 : 6);
    const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const sheet = await browser.newPage({ viewport: { width: cols * (w + 8) + 8, height: 200 }, deviceScaleFactor: 1 });
    await sheet.setContent(`<body style="margin:0;background:#111;font:12px monospace;color:#eee"><div id="g" style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:8px;padding:8px">${
      shots.map((s) => `<figure style="margin:0"><img src="${s.src}" width="${w}" height="${h}" style="display:block"><figcaption>${s.t.toFixed(2)}s · ${esc(s.scene)}</figcaption></figure>`).join("")}</div></body>`);
    await sheet.locator("#g").screenshot({ path: file });
  } finally { await browser.close(); }
  return times;
}

// Reads a .motion.json file. A project with "style": "series.style.json" gets that style inlined, so the
// result is self-contained. Returns { project, styleFile, errors } (errors = style problems only).
function loadProject(file) {
  const read = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
  const raw = read(file);
  if (!raw || typeof raw !== "object" || raw.style === undefined) return { project: raw, styleFile: null, errors: [] };
  if (typeof raw.style !== "string" || !/\.style\.json$/i.test(raw.style) || /^[a-z][a-z0-9+.-]*:/i.test(raw.style) || path.isAbsolute(raw.style))
    return { project: raw, styleFile: null, errors: ['style: use a relative path to a .style.json file, e.g. "../series.style.json"'] };
  const styleFile = path.resolve(path.dirname(path.resolve(file)), raw.style);
  let style;
  try { style = read(styleFile); }
  catch (e) { return { project: raw, styleFile, errors: [`style: cannot read ${styleFile}: ${e.message.split("\n")[0]}`] }; }
  const { project, errors } = require("../../src/series.js").inline(raw, style);
  return { project, styleFile, errors };
}

module.exports = {
  ROOT, loadProject, loadConfig, resolveTool, ffmpegPath, browserLaunch, launchBrowser, forPlatform, candidates,
  GPU_ARGS, EXPORT_CSS, ALPHA_CSS, sceneTimes, contactSheet,
};
