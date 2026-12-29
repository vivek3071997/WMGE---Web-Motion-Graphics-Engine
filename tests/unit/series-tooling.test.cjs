"use strict";
// Series styles, tool auto-detection and the render.cjs switches added from the RAGE series feedback.
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  M = require("../../src/engine.js"),
  S = require("../../src/series.js"),
  T = require("../../scripts/lib/tools.cjs"),
  R = require("../../scripts/render.cjs");
const SERIES = path.join(__dirname, "../../examples/series");
const out = path.join(__dirname, "../../test-output");

test("series projects inline their style into valid, self-contained projects", () => {
  for (const f of fs.readdirSync(SERIES).filter((f) => f.endsWith(".motion.json"))) {
    const { project, styleFile, errors } = T.loadProject(path.join(SERIES, f));
    assert.deepEqual(errors, [], f);
    assert.equal(path.basename(styleFile), "series.style.json");
    assert.equal(project.style, undefined, "the reference is removed after inlining");
    assert.deepEqual(M.validate(project), [], f);
    for (const s of project.scenes) for (const t of [0, s.duration / 2, s.duration]) {
      const svg = M.renderSVG(project, s.id, t);
      assert.ok(!svg.includes("NaN") && !svg.includes("undefined") && !svg.includes("{{"), `${f} ${s.id} ${t}`);
    }
  }
  const raw = JSON.parse(fs.readFileSync(path.join(SERIES, "magnifier.motion.json"), "utf8"));
  assert.ok(M.validate(raw).some((e) => e.includes("series style is not inlined")), "the engine refuses un-inlined projects with a clear error");
});

test("changing the style recolours every project and components expand predictably", () => {
  const style = JSON.parse(fs.readFileSync(path.join(SERIES, "series.style.json"), "utf8"));
  const project = { version: 1, name: "x", scenes: [{ id: "a", name: "A", duration: 2, layers: [
    { use: "chapterTag", id: "tag", x: 10, y: 20, with: { label: "CH 1" } },
    { use: "caption", id: "cap", y: 800, with: { text: "Hello" } },
    { id: "t", type: "text", text: "T", textStyle: "title", fontSize: 50 },
  ] }] };
  const a = S.inline(project, style).project;
  const b = S.inline(project, { ...style, theme: { ...style.theme, accent: "#00ff00" } }).project;
  assert.equal(a.theme.accent, "#ff5a36");
  assert.equal(b.theme.accent, "#00ff00");
  assert.ok(M.renderSVG(b, "a", 1).includes("#00ff00"));
  const layers = Object.fromEntries(a.scenes[0].layers.map((l) => [l.id, l]));
  assert.deepEqual(Object.keys(layers), ["tag", "tag-bar", "tag-label", "cap", "t"]);
  assert.equal(layers.tag.type, "group");
  assert.equal(layers["tag-label"].parentId, "tag");
  assert.equal(layers["tag-label"].text, "CH 1");
  assert.equal(layers["tag-label"].fontFamily, "mono", "textStyle applied inside components");
  assert.equal(layers.cap.y, 800, "instance fields override the component");
  assert.equal(layers.cap.wrap, true);
  assert.equal(layers.t.fontSize, 50, "layer fields override the type style");
  assert.equal(layers.t.fontWeight, 800);
  assert.equal(a.width, 1920);
  assert.equal(a.scenes[0].background.type, "radial", "scenes inherit the style background");
  assert.deepEqual(M.validate(a), []);
});

test("style mistakes name the field", () => {
  const style = { version: 1, components: { c: { layer: { type: "text", text: "{{x}}" } } }, typeScale: { h: { colour: "#fff" } } };
  assert.ok(S.validateStyle(style).some((e) => e.includes("typeScale.h.colour")));
  const errs = S.inline({ version: 1, name: "x", scenes: [{ id: "a", name: "A", duration: 1, layers: [{ use: "nope", id: "n" }, { use: "c", id: "c", with: { y: 1 } }] }] },
    { components: { c: { params: { x: "" }, layer: { type: "text", text: "{{x}}{{z}}" } } } }).errors;
  assert.ok(errs.some((e) => e.includes("unknown component nope")));
  assert.ok(errs.some((e) => e.includes("with.y: unknown parameter")));
  assert.ok(errs.some((e) => e.includes("unknown parameter z")));
  fs.mkdirSync(out, { recursive: true });
  const dir = fs.mkdtempSync(path.join(out, "style-")), file = path.join(dir, "p.motion.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ version: 1, name: "x", style: "https://example.com/a.style.json", scenes: [] }));
    assert.match(T.loadProject(file).errors[0], /relative path/);
    fs.writeFileSync(file, JSON.stringify({ version: 1, name: "x", style: "missing.style.json", scenes: [] }));
    assert.match(T.loadProject(file).errors[0], /cannot read/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("Chrome and FFmpeg are found on PATH, per-OS config and standard folders; wrong-OS paths are explained", () => {
  fs.mkdirSync(out, { recursive: true });
  const dir = fs.mkdtempSync(path.join(out, "tools-")).replace(/^[A-Za-z]:/, ""); // simulated macOS/Linux PATHs split on ":"
  try {
    const bin = path.join(dir, "bin"), ff = path.join(bin, "ffmpeg");
    fs.mkdirSync(bin);
    fs.writeFileSync(ff, "");
    const env = { PATH: bin };
    assert.equal(T.resolveTool("ffmpeg", { env, platform: "darwin", config: {} }).path, ff);
    const windowsConfig = { ffmpeg: "C:\\Users\\me\\ffmpeg.exe" };
    const found = T.resolveTool("ffmpeg", { env, platform: "darwin", config: windowsConfig });
    assert.equal(found.path, ff, "falls back to PATH");
    assert.match(found.warnings[0], /Windows path on macOS/);
    const missing = T.resolveTool("ffmpeg", { env: { PATH: "" }, platform: "freebsd", config: windowsConfig });
    assert.equal(missing.path, null);
    assert.match(missing.hint, /Windows path.*not found/);
    assert.ok(!missing.hint.includes("\n"), "one line");
    const perOs = { ffmpeg: { win32: "C:\\x.exe", darwin: ff } };
    assert.equal(T.resolveTool("ffmpeg", { env: { PATH: "" }, platform: "darwin", config: perOs }).source, "motion.config");
    assert.throws(() => T.resolveTool("ffmpeg", { flag: "C:\\nope\\ffmpeg.exe", env, platform: "linux", config: {} }), /Windows path, but this is Linux/);
    assert.equal(T.resolveTool("ffmpeg", { env: { PATH: "", FFMPEG_PATH: ff }, platform: "linux", config: {} }).source, "FFMPEG_PATH");
    const chrome = path.join(bin, "google-chrome");
    fs.writeFileSync(chrome, "");
    const noBundled = { chromium: { executablePath: () => path.join(dir, "not-installed") } };
    assert.equal(T.resolveTool("browser", { env, platform: "linux", config: {}, playwright: noBundled }).path, chrome, "installed Chrome when Playwright's is missing");
    const bundled = { chromium: { executablePath: () => ff } };
    assert.equal(T.resolveTool("browser", { env, platform: "linux", config: {}, playwright: bundled }).bundled, true);
    assert.ok(T.candidates("browser", {}, "darwin").some((p) => p.includes("Google Chrome.app")));
    assert.ok(T.candidates("ffmpeg", {}, "darwin").includes("/opt/homebrew/bin/ffmpeg"));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("render.cjs switches: --force, --stills, --batch and alpha formats", () => {
  assert.deepEqual(R.args(["--project", "a.json", "--out", "b.mp4", "--force"]), { project: "a.json", out: "b.mp4", force: true });
  assert.deepEqual(R.args(["--project", "a.json", "--stills", "--times", "1,2"]), { project: "a.json", stills: true, times: "1,2" });
  assert.deepEqual(R.args(["--batch", "dir", "--jobs", "2"]), { batch: "dir", jobs: "2" });
  assert.throws(() => R.args(["--project", "a.json", "--times", "1"]), /requires --stills/);
  assert.throws(() => R.args(["--batch", "d", "--project", "a"]), /do not combine/);
  assert.throws(() => R.args(["--project", "a.json", "--force", "--force", "--out", "x"]), /Duplicate/);
  const project = { width: 1920, height: 1080, fps: 30 };
  const prores = R.settings({ project: "a", out: "a.mov", format: "prores4444" }, project);
  assert.equal(prores.alpha, true);
  assert.throws(() => R.settings({ project: "a", out: "a.mov", format: "prores4444", crf: "10" }, project), /ProRes/);
  assert.throws(() => R.settings({ project: "a", out: "a.mp4", format: "prores4444" }, project), /\.mov/);
  const p = R.encodingArgs({ ...prores, audio: "a.wav" }, "f", "a.mov");
  for (const v of ["prores_ks", "4444", "yuva444p10le", "pcm_s16le"]) assert.ok(p.includes(v), v);
  const w = R.encodingArgs(R.settings({ project: "a", out: "a.webm", format: "webm-alpha" }, project), "f", "a.webm");
  for (const v of ["libvpx-vp9", "yuva420p", "-auto-alt-ref"]) assert.ok(w.includes(v), v);
  assert.deepEqual(T.sceneTimes({ fps: 10, scenes: [{ duration: 2 }, { duration: 4 }] }), [1, 1.9, 4, 5.9]);
});

test("batch planning validates, detects changes and skips up-to-date videos", () => {
  fs.mkdirSync(out, { recursive: true });
  const dir = fs.mkdtempSync(path.join(out, "batch-"));
  try {
    for (const f of fs.readdirSync(SERIES)) fs.copyFileSync(path.join(SERIES, f), path.join(dir, f));
    fs.writeFileSync(path.join(dir, "broken.motion.json"), JSON.stringify({ version: 1, name: "b", style: "series.style.json", scenes: [{ id: "a", name: "A", duration: 1, layers: [{ use: "missing", id: "m" }] }] }));
    let plan = R.batchPlan(dir);
    assert.deepEqual(plan.map((r) => r.status), ["invalid", "new", "new"]);
    assert.match(plan[0].error, /unknown component/);
    const video = path.join(dir, "magnifier.mp4");
    fs.writeFileSync(video, "x");
    const later = new Date(Date.now() + 5000);
    fs.utimesSync(video, later, later);
    plan = R.batchPlan(dir);
    assert.equal(plan.find((r) => r.name === "magnifier").status, "up to date");
    assert.equal(R.batchPlan(dir, { force: true }).find((r) => r.name === "magnifier").status, "changed");
    const newer = new Date(Date.now() + 10000);
    fs.utimesSync(path.join(dir, "series.style.json"), newer, newer);
    assert.equal(R.batchPlan(dir).find((r) => r.name === "magnifier").status, "changed", "a newer series style invalidates every clip");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("the Lucide catalog lists every bundled symbol", () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, "../../assets/lucide/catalog.json"), "utf8"));
  assert.equal(catalog.count, Object.keys(M.elements).length);
  assert.deepEqual(catalog.symbols.map((s) => s.name), Object.keys(M.elements));
  assert.ok(catalog.symbols.find((s) => s.name === "sun").tags.length);
});
