"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  M = require("../src/engine.js"),
  C = require("../src/composer.js"),
  { composerDoc } = require("../scripts/compose.cjs");

const root = path.join(__dirname, "..");
const specs = fs.readdirSync(path.join(root, "examples/specs")).map((f) => [f, JSON.parse(fs.readFileSync(path.join(root, "examples/specs", f), "utf8"))]);

test("example specs compile to valid projects with embedded soundtracks in every declared format", () => {
  for (const [file, spec] of specs) {
    const formats = [spec.format, ...Object.keys(C.FORMATS).filter((f) => JSON.stringify(spec).includes(`"@${f}"`))];
    for (const format of new Set(formats)) {
      const { project, report } = C.compose(spec, { format });
      assert.doesNotThrow(() => M.assertValid(project), `${file} ${format}`);
      assert.deepEqual([project.width, project.height], C.FORMATS[format]);
      assert.ok(project.soundtrack && report.cues > 0, `${file} has sound`);
      const total = project.scenes.reduce((s, x) => s + x.duration, 0);
      assert.ok(project.soundtrack.cues.every((c) => c.time >= 0 && c.time <= total), `${file} cues inside the film`);
    }
  }
});

test("the embedded EXAMPLE is the shipped game-convo spec, and compiling is deterministic", () => {
  const file = JSON.parse(fs.readFileSync(path.join(root, "examples/specs/game-convo.spec.json"), "utf8"));
  assert.deepEqual(C.EXAMPLE, file);
  assert.equal(JSON.stringify(C.compose(file).project), JSON.stringify(C.compose(file).project));
  assert.ok(JSON.stringify(file).length < 2000, "the whole 6 s clip fits in a small spec");
});

test("components emit sound in sync with their animation", () => {
  const { project } = C.compose(C.EXAMPLE, { format: "9:16" });
  const [game, reveal] = project.scenes, cues = (s) => project.soundtrack.cues.filter((c) => c.sound === s);
  const press = game.layers.find((l) => l.id === "console-btnA").tracks[0].keyframes.filter((k) => k.value === 0.86).map((k) => k.time);
  assert.deepEqual(cues("jump").map((c) => Math.round((c.time + 0.005) * 1000) / 1000), press);
  assert.equal(cues("explosion")[0].time, game.duration);
  assert.equal(cues("tick").length, reveal.layers.filter((l) => /^title-b\d+$/.test(l.id)).length);
  assert.equal(cues("whoosh")[0].time, 0, "fast camera push-in gets a whoosh");
});

test("format overrides only apply to their format", () => {
  const v = C.resolveVariants({ a: 1, "@16:9": { a: 2, b: 3 }, "@9:16": { c: 4 }, list: [{ x: 1, "@16:9": { x: 5 } }] }, "16:9");
  assert.deepEqual(v, { a: 2, b: 3, list: [{ x: 5 }] });
  const portrait = C.compose(C.EXAMPLE, { format: "9:16" }).project, wide = C.compose(C.EXAMPLE, { format: "16:9" }).project;
  const cell = (p) => p.scenes[1].layers.find((l) => l.id === "title-b0").width;
  assert.equal(cell(portrait), 30);
  assert.equal(cell(wide), 44);
});

test("spec errors are actionable", () => {
  const scene = (components) => ({ spec: 1, format: "1:1", scenes: [{ id: "s", duration: 2, components }] });
  assert.throws(() => C.compose(scene([{ use: "laser" }])), /Unknown component "laser".*blockTitle/);
  assert.throws(() => C.compose(scene([{ use: "flash", colour: "#fff" }])), /unknown field colour\. Allowed: .*color/);
  assert.throws(() => C.compose(scene([{ use: "blockTitle" }])), /requires "text"/);
  assert.throws(() => C.compose(scene([{ use: "blockTitle", text: "CAFÉ", from: "edges" }])), /unsupported characters/);
  assert.throws(() => C.compose(scene([{ use: "blockTitle", text: "HI" }])), /needs an explosion/);
  assert.throws(() => C.compose(scene([{ use: "explosion", source: "nope" }])), /must be a device/);
  assert.throws(() => C.compose({ ...scene([]), format: "3:2" }), /format must be/);
  assert.throws(() => C.compose({ ...scene([]), colour: 1 }), /spec: unknown field colour/);
  assert.throws(() => C.compose(scene([{ use: "device" }, { use: "platformer", in: "console", jumps: [0.5, 0.9, 1.2, 1.5, 1.8] }])), /at least 6 poles/);
});

test("raw layers mix with components and autoSound can be disabled", () => {
  const { project } = C.compose({ spec: 1, format: "1:1", autoSound: false, scenes: [{ id: "s", duration: 2,
    components: [{ use: "textTitle", text: "HELLO", at: 0.2 }],
    layers: [{ id: "badge", type: "rect", parentId: "cam", x: 100, y: 100, width: 50, height: 50 }] }] });
  assert.ok(project.scenes[0].layers.some((l) => l.id === "badge"));
  assert.equal(project.soundtrack, undefined);
});

test("COMPOSER.md is generated from the current component registry", () => {
  const doc = fs.readFileSync(path.join(root, "agent/motion-forge/COMPOSER.md"), "utf8");
  assert.equal(doc, composerDoc(), "run node scripts/compose.cjs --docs");
});
