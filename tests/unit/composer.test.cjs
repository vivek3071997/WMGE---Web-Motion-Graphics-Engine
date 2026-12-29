"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  M = require("../../src/engine.js"),
  C = require("../../src/composer.js"),
  { composerDoc } = require("../../scripts/compose.cjs");

const root = path.join(__dirname, "../..");
const specs = fs.readdirSync(path.join(root, "examples/specs")).filter((f) => f.endsWith(".spec.json")).map((f) => [f, JSON.parse(fs.readFileSync(path.join(root, "examples/specs", f), "utf8"))]);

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

test("backLayers render behind components, textTitle honours centre and exit, spec duck reaches the soundtrack", () => {
  const { project } = C.compose({ spec: 1, format: "16:9", duck: [{ time: 1, depth: 0.5, length: 0.3 }], scenes: [{ id: "s", duration: 3,
    backLayers: [{ id: "mist", type: "effect", effect: "gas", x: 0, y: 0, width: 1920, height: 1080 }],
    components: [{ use: "textTitle", id: "t", text: "Hi", at: 0.2, end: 2, exit: 0.4, center: [500, 300] }] }] });
  const ids = project.scenes[0].layers.map((l) => l.id);
  assert.ok(ids.indexOf("mist") < ids.indexOf("cam") && ids.indexOf("cam") < ids.indexOf("t-glow"));
  const outer = project.scenes[0].layers.find((l) => l.id === "t-glow");
  assert.deepEqual([outer.x + 1920 / 2, outer.y + 1080 / 2, outer.end, outer.exitDuration], [500, 300, 2, 0.4]);
  assert.deepEqual(project.soundtrack.duck, [{ time: 1, depth: 0.5, length: 0.3 }]);
});

test("palettes restyle token-based specs without edits and reject unknown tokens", () => {
  const spec = JSON.parse(fs.readFileSync(path.join(root, "examples/specs/product-reveal.spec.json"), "utf8"));
  const blue = C.compose(spec, { format: "1:1" }).project, luxe = C.compose(spec, { format: "1:1", palette: "mono-luxe" }).project;
  assert.equal(blue.scenes[0].background.color, C.PALETTES["royal-blue"].background);
  assert.equal(luxe.scenes[0].background.color, C.PALETTES["mono-luxe"].background);
  assert.equal(luxe.theme.accent, C.PALETTES["mono-luxe"].accent);
  // Component defaults may use tokens too (productJar lid = $accent).
  const lid = luxe.scenes[1].layers.find((l) => l.id === "jar").objects.find((o) => o.id === "lid");
  assert.equal(lid.color, C.PALETTES["mono-luxe"].accent);
  assert.throws(() => C.compose({ ...spec, palette: "rainbow" }), /palette must be one of/);
  assert.throws(() => C.compose({ spec: 1, format: "1:1", scenes: [{ id: "s", duration: 1, background: { type: "solid", color: "$nope" } }] }), /Unknown colour token \$nope/);
});

test("productJar and mist render behind the camera rig, and the lid opening is heard", () => {
  const { project } = C.compose({ spec: 1, format: "16:9", scenes: [{ id: "s", duration: 3,
    components: [{ use: "textTitle", text: "Hi" }, { use: "mist" }, { use: "productJar", openAt: 1 }] }] });
  const ids = project.scenes[0].layers.map((l) => l.id);
  assert.ok(ids.indexOf("mist") < ids.indexOf("cam") && ids.indexOf("jar") < ids.indexOf("cam"));
  assert.ok(project.soundtrack.cues.some((c) => c.sound === "pop" && Math.abs(c.time - 1.05) < 1e-9));
});

test("product components: devices expose parts, cards and labels point at them, bars need an honesty note", () => {
  const base = (components, format = "16:9") => C.compose({ spec: 1, format, palette: "material-dark", "@9:16": { design: [1080, 1920] }, scenes: [{ id: "s", duration: 6, components }] }, { format }).project;
  const dev = { use: "device3D", id: "hero", lid: "opening", openAt: 0.5, screenOn: 1.2, rgbAt: 1.5, center: [1200, 560] };
  const p = base([dev, { use: "specCard", id: "c", icon: "memory", text: "Processor", at: 2, end: 5, device: "hero", part: "keyboard" },
    { use: "textTitle", id: "t", text: "Flat", glow: "none", outline: "none" }]);
  const layers = p.scenes[0].layers, view = layers.find((l) => l.id === "hero"), dot = layers.find((l) => l.id === "c-dot");
  assert.equal(view.type, "scene3d");
  assert.ok(view.objects.find((o) => o.id === "lid").tracks?.length, "lid spring is baked into keyframes");
  assert.ok(dot.x > view.x && dot.x < view.x + view.width && dot.y > view.y && dot.y < view.y + view.height, "connector lands inside the device view");
  assert.equal(layers.find((l) => l.id === "c-ln").from, "c-g");
  assert.equal(layers.find((l) => l.id === "t-glow").shadowColor, "#00000000");
  for (const s of ["click", "hum", "powerOn", "arpRiser", "tick"]) assert.ok(p.soundtrack.cues.some((c) => c.sound === s), s);
  assert.throws(() => base([dev, { use: "specCard", text: "x", device: "hero", part: "gpu" }]), /unknown part "gpu".*keyboard/);
  assert.throws(() => base([{ use: "specCard", text: "x", device: "nope", part: "screen" }]), /must be a device3D/);
  assert.throws(() => base([{ use: "barCompare", rows: [{ label: "A", values: [1, 2] }] }]), /requires "note"/);
  const items = [{ text: "Display", part: "screen" }, { text: "Keys", part: "keyboard" }, { text: "Ports", part: "ports" }];
  const wide = base([{ ...dev, lid: "open" }, { use: "leaderLabels", device: "hero", items }]).scenes[0].layers;
  assert.ok(wide.some((l) => l.id === "labels-l0" && l.type === "line"), "landscape: leader lines");
  const tall = base([{ ...dev, lid: "open", center: [540, 800] }, { use: "leaderLabels", device: "hero", items }], "9:16").scenes[0].layers;
  assert.ok(tall.some((l) => l.id === "labels-n0") && !tall.some((l) => l.id === "labels-l0"), "portrait: numbered markers");
  const phone = base([{ use: "device3D", kind: "phone" }, { use: "ctaFinale", brand: "PIXEL ONE", tagline: "Hi", cta: "Soon" }], "9:16");
  assert.ok(phone.scenes[0].layers.some((l) => l.id === "end-brand-t") && phone.soundtrack.cues.some((c) => c.sound === "logoHit"));
});

test("COMPOSER.md is generated from the current component registry", () => {
  const doc = fs.readFileSync(path.join(root, "agent/motion-forge/COMPOSER.md"), "utf8").replace(/\r\n/g, "\n");
  assert.equal(doc, composerDoc(), "run node scripts/compose.cjs --docs");
});
