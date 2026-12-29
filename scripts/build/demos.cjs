#!/usr/bin/env node
"use strict";
// Builds the demo gallery (examples/demos): manifest, Smart-director demo projects, poster frames and optional MP4s.
// Master-prompt demos are generated first by scripts/build/prompt-demos.cjs (specs, projects and prompt documents).
//   node scripts/build/demos.cjs                         manifest + director projects + posters
//   node scripts/build/demos.cjs --video --ffmpeg <path>  also render missing MP4s (1280x720) into examples/demos/renders
//   options: --only key1,key2   --force (re-render existing videos)   --no-posters
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const M = require("../../src/engine.js");
const D = require("../../src/director.js");
const C = require("../../src/composer.js");

const root = path.resolve(__dirname, "../..");
const out = path.join(root, "examples", "demos");
const rel = (p) => path.relative(root, p).split(path.sep).join("/");
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const option = (n) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : undefined);
const only = option("only")?.split(",");

const stories = JSON.parse(fs.readFileSync(path.join(root, "examples", "showcase", "manifest.json"), "utf8"));
const storyLabel = { technology: "Technology", scenery: "Scenery", food: "Food / Recipe", meeting: "Meeting", social: "Social" };

const BRIEFS = [
  ["director-launch", "Launch video for our AI code review app", "Product launch"],
  ["director-recipe", "Recipe for fluffy pancakes: flour, eggs, milk, butter", "Recipe"],
  ["director-travel", "Weekend in Kyoto", "Travel"],
  ["director-results", "Quarterly results: revenue grew 42% to $3.5m, 1200 new customers", "Results"],
  ["director-community", "Celebrate 10k followers with our community", "Community"],
];

const DEMOS = [
  // Master prompts: 60+ s demos built by scripts/build/prompt-demos.cjs; each has a per-second prompt in docs/prompts/prompt-library.
  ...[
    ["aurora-fjord", "Scenery", "Scenery", ["Time-lapse", "Parallax", "Water", "Aurora"], { scene: 4, t: 6 }],
    ["flowbench-tour", "Software tour", "Product tour", ["UI", "Cursor", "Connectors", "Counters"], { scene: 2, t: 9 }],
    ["neon-league", "Intro", "Esports intro", ["3D trophy", "Explosion", "Block title", "Synthwave"], { scene: 1, t: 8 }],
    ["pulse-visualizer", "Music", "Music visualiser", ["Beat-synced", "3D speaker", "EDM", "Equaliser"], { scene: 2, t: 4.6 }],
    ["swarm-particles", "Particles", "Particle systems", ["Generative", "Network", "3D swarm", "Formation"], { scene: 2, t: 6 }],
  ].map(([key, label, kind, tags, poster]) => {
    const meta = require(`../../examples/prompt-demos/${key}.cjs`).meta;
    return { key, category: "Master prompts", title: meta.title, summary: meta.summary, spec: { file: `examples/specs/${key}.spec.json`, format: "16:9" },
      project: `examples/demos/projects/${key}.motion.json`, prompt: `docs/prompts/prompt-library/${key}.md`, poster, tags: [label, ...tags, "Prompt template"] };
  }),
  // Product films: the product-film starters with procedural 3D devices, feature cards, labels, bars and an end card.
  { key: "product-film-laptop", category: "Product films", title: "AURORA 16 / Laptop product film (60 s)", spec: { file: "examples/specs/product-film.spec.json", format: "16:9" },
    summary: "A 60-second laptop presentation built from components: hook push-in, the lid springs open and the screen powers on, four feature cards pointing at parts, an anatomy shot with leader labels, a cooling hit with vent exhaust, illustrative performance bars and an end card.",
    project: "examples/demos/projects/product-film-laptop.motion.json", prompt: "docs/prompts/PROMPT_LIBRARY.md#product-film-laptop", poster: { scene: 2, t: 2 }, tags: ["3D laptop", "Feature cards", "Leader labels", "Sound", "16:9"] },
  { key: "product-film-phone", category: "Product films", title: "PIXEL ONE / Phone launch (30 s, 9:16)", spec: { file: "examples/specs/product-film-30.spec.json", format: "9:16" },
    summary: "A 30-second vertical phone launch: a dark hook, the screen powers on beside the product name, three feature cards pointing at the camera, screen and frame, then a clean end card.",
    project: "examples/demos/projects/product-film-phone.motion.json", prompt: "docs/prompts/PROMPT_LIBRARY.md#product-film-phone", poster: { scene: 2, t: 2 }, tags: ["3D phone", "Feature cards", "Sound", "9:16"] },
  // Motion-spec demos: compiled by src/composer.js; the synced soundtrack is embedded in the project.
  ...[["game-convo", "16:9", "Landscape"], ["game-convo-vertical", "9:16", "Vertical"]].map(([key, format, label]) => ({
    key, category: "Game intros", title: `GAME CONVO / Arcade intro (${format})`, spec: { file: "examples/specs/game-convo.spec.json", format },
    summary: `${label} 6-second intro with sound: a blue handheld console zooms in, a pixel runner jumps the poles and falls, the console explodes into pixel blocks that assemble the title.`,
    project: `examples/demos/projects/${key}.motion.json`,
    prompt: "docs/prompts/intro-prompts/game-convo.md", poster: { scene: 1, t: 2.5 }, tags: ["Sound", "3D", "Pixel art", "Motion spec", format] })),
  { key: "arm-architecture", category: "Explainers", title: "ARM Architecture",
    summary: "A 90-second neon technical film: a 3D chip drops together with real bounces and a spark burst, then load/store, registers, pipelining, caches, the SoC and TrustZone explained step by step.",
    project: "examples/projects/arm-architecture.motion.json", prompt: "docs/prompts/ARM_ARCHITECTURE.md", poster: { scene: 0, t: 7 }, tags: ["3D", "Physics", "Glass", "Liquid metal", "Diagrams"] },
  ...stories.map((s) => ({ key: s.key, category: "Stories", title: s.title, summary: s.logline,
    project: `examples/showcase/${s.key}.motion.json`, prompt: `docs/prompts/showcase-prompts/${s.key}.md`,
    posterFile: `examples/showcase/previews/${s.key}-1.png`, video: `examples/showcase/renders/${s.key}.mp4`,
    tags: [storyLabel[s.key], "Original story", "Physics", "Vivid palette"] })),
  { key: "systems-in-motion", category: "Templates", title: "Systems in Motion",
    summary: "Six editable technical templates: compute pipeline, layered architecture, data comparison, signal processing, timeline and an evidence card.",
    project: "examples/projects/systems-in-motion.motion.json", prompt: "docs/prompts/EXAMPLE_COOKBOOK.md", poster: { scene: 1, t: 6 }, tags: ["Charts", "Connectors", "Counters"] },
  { key: "advanced", category: "Materials & 3D", title: "Material Studies",
    summary: "Glass and mirror reflection, liquid metal, a water surface, atmospheric gas and animated shadows, each as its own study.",
    project: "examples/projects/advanced.motion.json", prompt: "docs/prompts/EXAMPLE_COOKBOOK.md", poster: { scene: 0, t: 5 }, tags: ["Glass", "Water", "Gas", "Shadows"] },
  { key: "image-logo", category: "Templates", title: "Custom Logo Reveal",
    summary: "Your own image drops onto a neon card, bounces to rest and sets off a shock ring, confetti and an orbiting ring of light.",
    project: "examples/projects/image-logo.motion.json", poster: { scene: 0, t: 5 }, tags: ["Images", "Branding", "Physics"] },
  { key: "catalog", category: "Catalog", title: "Complete Element Catalog",
    summary: "All 35 reference scenes: every element type, 3D geometry and material, background and technical layout, each with its prompt in the cookbook.",
    project: "examples/projects/catalog.motion.json", prompt: "docs/prompts/EXAMPLE_COOKBOOK.md", poster: { scene: 19, t: 5 }, noVideo: true, tags: ["Reference", "Every element"] },
  ...BRIEFS.map(([key, brief, label]) => ({ key, category: "Smart director", title: `“${brief}”`, brief,
    summary: `${label}: a complete multi-scene film the Smart Director built from this one-line brief. Open it in the studio to add your local illustrations.`,
    project: `examples/demos/projects/${key}.motion.json`, poster: { scene: 0, t: 3 }, tags: ["One-line brief", label, "Physics finish"] })),
];

function writeDirectorProjects() {
  fs.mkdirSync(path.join(out, "projects"), { recursive: true });
  for (const d of DEMOS.filter((x) => x.brief)) {
    const { project } = D.build(d.brief, { library: [] });
    M.assertValid(project);
    fs.writeFileSync(path.join(root, d.project), JSON.stringify(project, null, 2) + "\n");
  }
}

function writeSpecProjects() {
  for (const d of DEMOS.filter((x) => x.spec)) {
    const spec = JSON.parse(fs.readFileSync(path.join(root, d.spec.file), "utf8"));
    fs.writeFileSync(path.join(root, d.project), JSON.stringify(C.compose(spec, { format: d.spec.format }).project) + "\n");
  }
}

function manifest() {
  return DEMOS.map((d) => {
    const p = M.assertValid(JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8")));
    return {
      key: d.key, category: d.category, title: d.title, summary: d.summary, tags: d.tags,
      scenes: p.scenes.length, duration: p.scenes.reduce((s, x) => s + x.duration, 0),
      project: d.project, poster: d.posterFile || `examples/demos/posters/${d.key}.jpg`,
      video: d.noVideo ? null : d.video || `examples/demos/renders/${d.key}.mp4`,
      ...(d.prompt ? { prompt: d.prompt } : {}), ...(d.brief ? { brief: d.brief } : {}),
      ...(p.soundtrack ? { audio: true } : {}), ...(d.spec ? { spec: d.spec.file } : {}),
      ...(p.height > p.width ? { orientation: "portrait" } : {}),
    };
  });
}

async function posters(list) {
  const { chromium } = require("playwright");
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(root, "index.html")).href + "?export=1");
    await page.waitForFunction(() => window.ready);
    await page.addStyleTag({ content: "#toast { display:none !important }" });
    fs.mkdirSync(path.join(out, "posters"), { recursive: true });
    for (const d of DEMOS.filter((x) => x.poster && (!only || only.includes(x.key)))) {
      const p = JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8"));
      // Portrait projects get a portrait poster; the gallery letterboxes it instead of cropping.
      await page.setViewportSize(p.height > p.width ? { width: 540, height: 960 } : { width: 960, height: 540 });
      await page.evaluate((p) => MotionForgeApp.setProject(p), p);
      const s = p.scenes[d.poster.scene];
      await page.evaluate(([id, t]) => MotionForgeApp.renderFrame(id, t, { image: false }), [s.id, Math.min(d.poster.t, s.duration)]);
      await page.locator("#stage").screenshot({ path: path.join(out, "posters", `${d.key}.jpg`), type: "jpeg", quality: 84 });
      console.log("poster", d.key);
    }
  } finally { await browser.close(); }
  return list;
}

function videos(list) {
  const ffmpeg = option("ffmpeg");
  if (!ffmpeg) throw new Error("--video needs --ffmpeg <path-to-ffmpeg>");
  const r0 = require("../compose.cjs").loadConfig().render || {};
  const renderCfg = { workers: r0.workers === "auto" || r0.workers === undefined ? Math.max(1, Math.min(4, Math.floor(require("node:os").cpus().length / 2))) : r0.workers, gpu: !!r0.gpu };
  for (const d of list.filter((x) => x.video && x.video.startsWith("examples/demos/") && (!only || only.includes(x.key)))) {
    const file = path.join(root, d.video);
    if (fs.existsSync(file) && !flag("force")) { console.log("video exists", d.key); continue; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const p = JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8")), portrait = p.height > p.width;
    if (flag("force") && fs.existsSync(file)) fs.rmSync(file);
    // Projects with an embedded soundtrack are muxed with sound automatically by render.cjs.
    // Parallel workers and GPU follow motion.config.json (render.workers / render.gpu).
    const r = spawnSync(process.execPath, [path.join(root, "scripts", "render.cjs"), "--project", path.join(root, d.project), "--out", file,
      "--format", "mp4", "--width", portrait ? "720" : "1280", "--height", portrait ? "1280" : "720", "--crf", "20", "--preset", "medium",
      "--workers", String(renderCfg.workers), "--gpu", renderCfg.gpu ? "on" : "off", "--ffmpeg", ffmpeg], { stdio: "inherit" });
    if (r.status !== 0) throw new Error(`Video render failed for ${d.key}`);
  }
}

(async () => {
  writeDirectorProjects();
  writeSpecProjects();
  const list = manifest();
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(list, null, 2) + "\n");
  console.log(`Wrote ${rel(path.join(out, "manifest.json"))}: ${list.length} demos.`);
  if (!flag("no-posters")) await posters(list);
  if (flag("video")) videos(list);
})().catch((e) => { console.error(e); process.exitCode = 1; });
