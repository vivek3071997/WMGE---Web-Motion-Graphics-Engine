#!/usr/bin/env node
"use strict";
// Arcade game-intro generator - MIT. Fills the examples/specs/game-convo.spec.json template with your
// title and colours, then compiles it with src/composer.js (project + embedded synced soundtrack).
//
//   node scripts/build-game-intro.cjs --title "GAME CONVO" [--aspect 9:16|16:9] [--out folder]
//       [--name file-stem] [--background #ff1f8e] [--console #2e7dff] [--seed 20261212]
//       [--spec]                  also write the editable .spec.json
//       [--video --ffmpeg path]   also render an MP4 with sound
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const C = require("../src/composer.js");

const TEMPLATE = path.join(__dirname, "..", "examples", "specs", "game-convo.spec.json");
const hex = (c) => /^#[0-9a-f]{6}$/i.test(c || "");

function introSpec(options = {}) {
  const spec = JSON.parse(fs.readFileSync(TEMPLATE, "utf8"));
  const title = String(options.title || "GAME CONVO").toUpperCase().trim();
  if (options.background && !hex(options.background)) throw new Error("--background must be a #RRGGBB colour.");
  if (options.console && !hex(options.console)) throw new Error("--console must be a #RRGGBB colour.");
  spec.name = `${title} – arcade game intro`;
  if (Number.isInteger(options.seed)) spec.seed = options.seed;
  for (const scene of spec.scenes) {
    if (options.background) scene.background.color = options.background;
    for (const c of scene.components) {
      if (c.use === "device" && options.console) c.color = options.console;
      if (c.use === "blockTitle") c.text = title;
    }
  }
  if (options.aspect) spec.format = options.aspect;
  return spec;
}

function buildIntro(options = {}) {
  const aspect = options.aspect || "9:16";
  if (!["9:16", "16:9"].includes(aspect)) throw new Error("--aspect must be 9:16 or 16:9.");
  // The template's primary format is 9:16; 16:9 uses its "@16:9" overrides.
  const spec = introSpec({ ...options, aspect: undefined });
  const { project, report } = C.compose(spec, { format: aspect });
  const title = spec.scenes.flatMap((s) => s.components).find((c) => c.use === "blockTitle");
  const layout = C.layoutTitle(title.text, 1000, 900, 30);
  return { spec, project, report, lines: layout.lines };
}

function cli(argv = process.argv.slice(2)) {
  const opts = {}, allowed = ["title", "aspect", "out", "name", "background", "console", "seed", "ffmpeg", "browser"];
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, "");
    if (key === "video" || key === "spec") { opts[key] = true; continue; }
    if (!argv[i].startsWith("--") || !allowed.includes(key) || argv[i + 1] === undefined) throw new Error(`Unknown or incomplete option: ${argv[i]}`);
    opts[key] = argv[++i];
  }
  if (!opts.title) throw new Error('Usage: node scripts/build-game-intro.cjs --title "GAME CONVO" [--aspect 9:16|16:9] [--out folder] [--name stem] [--background #RRGGBB] [--console #RRGGBB] [--seed n] [--spec] [--video --ffmpeg path]');
  if (opts.seed !== undefined) opts.seed = Number(opts.seed);
  const result = buildIntro(opts);
  const outDir = path.resolve(opts.out || "."), stem = opts.name ||
    result.lines.join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + (opts.aspect === "16:9" ? "-16x9" : "-9x16");
  fs.mkdirSync(outDir, { recursive: true });
  const file = (ext) => path.join(outDir, stem + ext);
  for (const ext of [".motion.json", ...(opts.spec ? [".spec.json"] : []), ...(opts.video ? [".mp4"] : [])])
    if (fs.existsSync(file(ext))) throw new Error(`${file(ext)} already exists; it will not be overwritten.`);
  fs.writeFileSync(file(".motion.json"), JSON.stringify(result.project) + "\n", { flag: "wx" });
  if (opts.spec) fs.writeFileSync(file(".spec.json"), JSON.stringify(result.spec, null, 2) + "\n", { flag: "wx" });
  console.log(`Wrote ${file(".motion.json")} (title lines: ${result.lines.join(" / ")}, ${result.report.cues} sound cues embedded).`);
  if (!opts.video) return;
  const r = spawnSync(process.execPath, [path.join(__dirname, "render.cjs"), "--project", file(".motion.json"), "--out", file(".mp4"),
    "--format", "mp4", "--crf", "16", "--preset", "slow", ...(opts.ffmpeg ? ["--ffmpeg", opts.ffmpeg] : []),
    ...(opts.browser ? ["--browser", opts.browser] : [])], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("Video render failed.");
}

module.exports = { buildIntro, introSpec };
if (require.main === module) {
  try { cli(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
