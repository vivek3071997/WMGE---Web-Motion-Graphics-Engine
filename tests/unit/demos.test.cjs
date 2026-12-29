"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  M = require("../../src/engine.js");

const root = path.join(__dirname, "../..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "examples/demos/manifest.json"), "utf8"));
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "src/studio/app.js"), "utf8");

test("demos manifest lists unique, complete entries", () => {
  assert.ok(Array.isArray(manifest) && manifest.length >= 10);
  const keys = manifest.map((d) => d.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const d of manifest) {
    assert.match(d.key, /^[a-z0-9-]+$/);
    for (const field of ["category", "title", "summary", "project", "poster"]) assert.ok(d[field], `${d.key}.${field}`);
    assert.ok(Array.isArray(d.tags), `${d.key}.tags`);
    for (const rel of [d.project, d.poster, d.prompt].filter(Boolean))
      assert.ok(fs.existsSync(path.join(root, rel.split("#")[0])), `${d.key}: missing ${rel}`);
  }
});

test("every demo project validates and matches its manifest summary", () => {
  for (const d of manifest) {
    const p = JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8"));
    assert.doesNotThrow(() => M.assertValid(p), d.key);
    assert.equal(p.scenes.length, d.scenes, `${d.key} scene count`);
  }
});

test("demos with sound embed a valid soundtrack", () => {
  const withAudio = manifest.filter((d) => d.audio);
  assert.ok(withAudio.length >= 1);
  for (const d of withAudio) {
    const p = JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8"));
    assert.ok(p.soundtrack && p.soundtrack.cues.length, d.key);
    assert.deepEqual(M.validate(p), [], d.key);
    if (d.spec) assert.ok(fs.existsSync(path.join(root, d.spec)), `${d.key}: missing ${d.spec}`);
  }
});

test("generated director demos carry no third-party images", () => {
  for (const d of manifest.filter((x) => x.brief)) {
    const p = JSON.parse(fs.readFileSync(path.join(root, d.project), "utf8"));
    assert.ok(!p.scenes.some((s) => s.layers.some((l) => l.type === "image")), d.key);
  }
});

test("master-prompt demos are 60+ s and their prompts list at least 15 animating layers every second", () => {
  const C = require("../../src/composer.js"), masters = manifest.filter((d) => d.category === "Master prompts");
  assert.ok(masters.length >= 5);
  for (const d of masters) {
    assert.ok(d.duration >= 60, `${d.key} is ${d.duration} s`);
    const spec = JSON.parse(fs.readFileSync(path.join(root, d.spec), "utf8"));
    assert.equal(JSON.stringify(C.compose(spec, { format: "16:9" }).project), fs.readFileSync(path.join(root, d.project), "utf8").trim(), `${d.key}: project is stale; run npm run prompt-demos`);
    const sections = fs.readFileSync(path.join(root, d.prompt), "utf8").split(/^#### /m).slice(1);
    assert.equal(sections.length, Math.ceil(d.duration), `${d.key}: one shot-sheet entry per second`);
    sections.forEach((s, i) => {
      const items = s.split("\n").filter((l) => /^\d+\. \*\*/.test(l) && !/\*\*(Music|Sound effects)\*\*/.test(l));
      assert.ok(items.length >= 15, `${d.key} second ${i}: ${items.length} activities`);
    });
  }
});

test("studio exposes the demos button and starts playback at zero", () => {
  assert.match(html, /id="demos-open"[^>]*href="examples\/demos\/"/);
  assert.match(app, /time\s*=\s*0/);
  assert.doesNotMatch(app, /\btime\s*=\s*(?:2|2\.5|3)\s*[,;]/);
});
