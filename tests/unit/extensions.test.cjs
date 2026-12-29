"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  M = require("../../src/engine.js"),
  C = require("../../src/composer.js"),
  X = require("../../src/extensions.js"),
  CLI = require("../../scripts/extensions.cjs"),
  { composerDoc } = require("../../scripts/compose.cjs");

const root = path.join(__dirname, "../..");
const example = path.join(root, "examples", "extensions", "comic-burst");
const spec = JSON.parse(fs.readFileSync(path.join(example, "example.spec.json"), "utf8"));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "mf-ext-"));
const fresh = () => ({ ...require(path.join(example, "index.js")) });
test.afterEach(() => X.reset());

test("an extension registers namespaced components that compile to ordinary, valid engine layers", () => {
  const rec = X.register(fresh());
  assert.deepEqual(rec.components, ["comic-burst.burst"]);
  const { project, report } = C.compose(spec);
  assert.doesNotThrow(() => M.assertValid(project));
  const layers = project.scenes[0].layers;
  assert.ok(layers.some((l) => l.id === "pow" && l.type === "group" && l.parentId === "cam"));
  assert.ok(layers.every((l) => M.TYPES.includes(l.type)), "only built-in layer types");
  assert.equal(project.soundtrack.cues.filter((c) => c.sound === "logoHit").length, 1);
  assert.equal(JSON.stringify(C.compose(spec).project), JSON.stringify(project), "deterministic");
  assert.ok(report.cues > 0);
  // The compiled project needs no extension: it still validates and renders after uninstalling.
  X.unregister("comic-burst");
  assert.doesNotThrow(() => M.assertValid(project));
});

test("specs name the extensions they need, with clear errors when one is missing or too old", () => {
  assert.throws(() => C.compose(spec), /needs the "comic-burst" extension, which is not installed/);
  const noDecl = { ...spec, extensions: undefined };
  assert.throws(() => C.compose(noDecl), /comes from the "comic-burst" extension, which is not installed/);
  X.register(fresh());
  assert.throws(() => C.compose({ ...spec, extensions: ["comic-burst@^2"] }), /needs comic-burst@\^2; version 1\.0\.0 is installed/);
  assert.throws(() => C.compose({ ...spec, extensions: "comic-burst" }), /must be an array/);
  assert.throws(() => C.compose({ ...spec, extensions: ["https://example.com/x.js"] }), /not an extension name|not installed/);
  assert.ok(X.satisfies("1.4.2", ">=1.2") && X.satisfies("1.4.2", "^1") && !X.satisfies("2.0.0", "^1") && X.satisfies("1.4.9", "~1.4") && X.satisfies("1.0.0", "1"));
  // Unknown params on an extension component are rejected like core components.
  const bad = JSON.parse(JSON.stringify(spec));
  bad.scenes[0].components[0].colour = "#fff";
  assert.throws(() => C.compose(bad), /unknown field colour/);
});

test("the registry rejects malformed extensions, duplicates and API mismatches", () => {
  const ok = fresh();
  assert.throws(() => X.register({ ...ok, id: "Bad Id" }), /id must be/);
  assert.throws(() => X.register({ ...ok, api: 2 }), /targets extension API 2/);
  assert.throws(() => X.register({ ...ok, version: "1" }), /semver/);
  assert.throws(() => X.register({ ...ok, components: {} }), /at least one component/);
  assert.throws(() => X.register({ ...ok, components: { burst: { ...ok.components.burst, build: null } } }), /needs build/);
  assert.throws(() => X.register({ ...ok, components: { burst: { ...ok.components.burst, params: { use: 1 } } } }), /reserved/);
  X.register(ok);
  assert.throws(() => X.register(fresh()), /already registered/);
});

test("component errors are attributed to their extension", () => {
  const ext = fresh();
  ext.components = { boom: { doc: "Always fails for the test.", params: { id: "boom", size: 1 }, model: ["size"], build() { throw new Error("kaboom"); } } };
  X.register(ext);
  const s = { spec: 1, extensions: ["comic-burst"], scenes: [{ id: "a", duration: 1, components: [{ use: "comic-burst.boom" }] }] };
  assert.throws(() => C.compose(s), /comic-burst\.boom "boom" \(extension comic-burst\): kaboom/);
});

test("the guide lists installed extension components; COMPOSER.md stays core-only and current", () => {
  assert.ok(!C.guide().includes("INSTALLED EXTENSIONS"));
  assert.equal(fs.readFileSync(path.join(root, "agent/motion-forge/COMPOSER.md"), "utf8").replace(/\r\n/g, "\n"), composerDoc());
  X.register(fresh());
  assert.match(C.guide(), /INSTALLED EXTENSIONS[\s\S]*- comic-burst\.burst: [\s\S]*params: id="burst"/);
});

test("install copies or links an extension, writes the studio list, and uninstall never deletes a linked source", () => {
  const dir = tmp();
  const r = CLI.install(example, { dir });
  assert.equal(r.manifest.id, "comic-burst");
  assert.ok(fs.existsSync(path.join(dir, "comic-burst", "index.js")));
  assert.throws(() => CLI.install(example, { dir }), /already installed/);
  const listed = fs.readFileSync(path.join(dir, "installed.js"), "utf8");
  assert.match(listed, /"id": "comic-burst"/);
  assert.match(listed, /comic-burst\/index\.js/);
  const { loaded, failed } = CLI.loadInstalled({ dir, quiet: true });
  assert.deepEqual([loaded.map((x) => x.id), failed], [["comic-burst"], []]);
  const [chk] = CLI.check("comic-burst", { dir });
  assert.ok(chk.ok, chk.notes.join("; "));
  CLI.uninstall("comic-burst", { dir });
  assert.ok(!fs.existsSync(path.join(dir, "comic-burst")));
  // Development link: uninstall removes the link only.
  const src = path.join(tmp(), "dev-ext");
  fs.cpSync(example, src, { recursive: true });
  CLI.install(src, { dir, link: true });
  assert.ok(fs.lstatSync(path.join(dir, "comic-burst")).isSymbolicLink());
  CLI.uninstall("comic-burst", { dir });
  assert.ok(fs.existsSync(path.join(src, "index.js")), "linked source survives uninstall");
});

test("manifests are validated before anything is installed", () => {
  const dir = tmp(), src = path.join(tmp(), "bad");
  fs.cpSync(example, src, { recursive: true });
  const man = JSON.parse(fs.readFileSync(path.join(src, "motion-extension.json"), "utf8"));
  const write = (m) => fs.writeFileSync(path.join(src, "motion-extension.json"), JSON.stringify(m));
  write({ ...man, main: "../escape.js" });
  assert.throws(() => CLI.install(src, { dir }), /relative path inside/);
  write({ ...man, version: "2.0.0" });
  assert.throws(() => CLI.install(src, { dir }), /does not match motion-extension\.json/);
  write({ ...man, license: "" });
  assert.throws(() => CLI.install(src, { dir }), /license/);
  assert.ok(!fs.existsSync(path.join(dir, "comic-burst")));
});

test("new scaffolds a working extension from the template", () => {
  const out = path.join(tmp(), "motion-forge-hero-kit");
  assert.throws(() => CLI.scaffold("hero-kit", { out }), /--subject/);
  CLI.scaffold("hero-kit", { out, subject: "character" });
  const m = CLI.readManifest(out);
  assert.deepEqual([m.id, m.version, m.subject], ["hero-kit", "0.1.0", "character"]);
  const { record } = CLI.loadFolder(out);
  assert.deepEqual([record.components, record.subject], [["hero-kit.burst"], "character"]);
  const s = JSON.parse(fs.readFileSync(path.join(out, "example.spec.json"), "utf8"));
  assert.doesNotThrow(() => M.assertValid(C.compose(s).project));
});

test("ctx.asset embeds an image once per project for image layers, and rejects anything but image data URIs", () => {
  const ext = fresh(), png = "data:image/png;base64,iVBORw0KGgo=";
  ext.components = { sticker: { doc: "Places an embedded image for the test.", params: { id: "st", src: png }, model: ["src"], build(ctx, p, children, parent) {
    const a = ctx.asset("sticker-art", { src: p.src, name: "Sticker", credit: "test" });
    ctx.add({ id: p.id, type: "image", parentId: parent, asset: a, x: 0, y: 0, width: 100, height: 100 });
  } } };
  X.register(ext);
  const s = { spec: 1, extensions: ["comic-burst"], scenes: [{ id: "a", duration: 1, components: [{ use: "comic-burst.sticker" }, { use: "comic-burst.sticker", id: "st2" }] }, { id: "b", duration: 1, components: [{ use: "comic-burst.sticker" }] }] };
  const { project } = C.compose(s);
  assert.deepEqual(Object.keys(project.assets), ["sticker-art"]);
  assert.equal(project.assets["sticker-art"].credit, "test");
  assert.doesNotThrow(() => M.assertValid(project));
  const bad = (src) => ({ ...s, scenes: [{ id: "a", duration: 1, components: [{ use: "comic-burst.sticker", src }] }] });
  assert.throws(() => C.compose(bad("https://example.com/a.png")), /data URI/);
  assert.throws(() => C.compose({ ...s, scenes: [{ id: "a", duration: 1, components: [{ use: "comic-burst.sticker" }, { use: "comic-burst.sticker", id: "x", src: "data:image/png;base64,AAAA" }] }] }), /already used by a different image/);
});

test("an extension builds exactly one subject, and catch-all extensions are refused", () => {
  const ok = fresh();
  assert.throws(() => X.register({ ...ok, subject: undefined }), /needs subject/);
  assert.throws(() => X.register({ ...ok, subject: "objects" }), /catch-all/);
  assert.throws(() => X.register({ ...ok, subject: "Trees and Fire" }), /needs subject/);
  const many = Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`c${i}`, ok.components.burst]));
  assert.throws(() => X.register({ ...ok, components: many }), /more than 12 components/);
  assert.throws(() => X.register({ ...ok, components: { burst: { ...ok.components.burst, model: [] } } }), /needs model/);
  assert.throws(() => X.register({ ...ok, components: { burst: { ...ok.components.burst, model: ["nope"] } } }), /needs model/);
  assert.equal(X.register(ok).subject, "impact-burst");
  assert.match(C.guide(), /\[subject: impact-burst\]/);
});

test("model keys change with the look, not with timing or placement", () => {
  X.register(fresh());
  const key = (edit) => { const s = JSON.parse(JSON.stringify(spec)); Object.assign(s.scenes[0].components[0], edit); return C.compose(s).report.models[0].key; };
  const base = key({});
  assert.equal(C.compose(spec).report.models.length, 1);
  assert.equal(key({ at: 0.9, center: [300, 300] }), base, "timing and placement keep approval");
  assert.notEqual(key({ text: "BAM!" }), base, "text is part of the model");
  assert.notEqual(key({ color: "#00ff00" }), base, "colour is part of the model");
  X.unregister("comic-burst");
  X.register({ ...fresh(), version: "1.0.7" });
  assert.equal(key({}), base, "patch releases keep approval");
  X.unregister("comic-burst");
  X.register({ ...fresh(), version: "1.1.0" });
  assert.notEqual(key({}), base, "minor releases ask for a fresh look");
});

test("full development is gated on the user's approval of a previewed PNG model sheet", async () => {
  X.register(fresh());
  const dir = tmp(), file = path.join(dir, "pow.spec.json");
  fs.writeFileSync(file, JSON.stringify(spec));
  const compose = () => require("../../scripts/compose.cjs").main([file]);
  await assert.rejects(compose, /need the user's approval[\s\S]*extensions\.cjs preview[\s\S]*extensions\.cjs approve/);
  assert.throws(() => CLI.approve(file), /Not previewed in its current form/);
  // The model sheet: the model alone, one scene per sheet view, drawn at each view's time.
  const m = C.compose(spec).report.models[0], sheet = CLI.modelSheetSpec(spec, m, "16:9");
  assert.deepEqual(sheet.views, ["pop", "settled"]);
  assert.deepEqual(sheet.times, [0.26, 3.2]);
  const sp = C.compose(sheet.sheet).project;
  assert.doesNotThrow(() => M.assertValid(sp));
  assert.ok(sp.scenes.every((s) => s.layers.some((l) => l.id === "pow-outer")));
  // What preview records (the PNG itself is drawn in tests/browser/extensions.cjs).
  fs.writeFileSync(path.join(dir, "pow.models.pending.json"), JSON.stringify({ models: [{ ...m, png: path.join(dir, "pow.pow.model.png") }] }));
  const r = CLI.approve(file);
  assert.deepEqual(r.approved.map((x) => [x.id, x.key]), [["pow", m.key]]);
  assert.ok(!fs.existsSync(path.join(dir, "pow.models.pending.json")));
  await compose();
  assert.ok(fs.existsSync(path.join(dir, "pow.motion.json")));
  // Re-timing keeps the approval; changing the look needs a new sheet and approval.
  spec.scenes[0].components[0].at = 0.8;
  fs.writeFileSync(file, JSON.stringify(spec));
  await compose();
  fs.writeFileSync(file, JSON.stringify({ ...spec, scenes: [{ ...spec.scenes[0], components: [{ ...spec.scenes[0].components[0], text: "BAM!" }] }] }));
  await assert.rejects(compose, /need the user's approval/);
  assert.deepEqual(CLI.status(file).missing.map((x) => x.id), ["pow"]);
  spec.scenes[0].components[0].at = 0.3;
});
