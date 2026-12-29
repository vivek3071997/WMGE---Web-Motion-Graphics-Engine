"use strict";
// The source is split into small parts that load as plain scripts. These checks keep it that way.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8").replace(/\r\n/g, "\n");
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const GENERATED = ["src/generated/icons.js", "src/generated/elements.js"];
// Used by the command-line tools only, so the page does not load it.
const NODE_ONLY = ["src/series.js"];
const MAX_LINES = 500;
const source = walk("src").filter((f) => !GENERATED.includes(f));
const html = read("index.html");
const scripts = [...html.matchAll(/<script defer src="([^"]+)"/g)].map((m) => m[1]);
const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);

test("source files stay small enough to read in one go", () => {
  for (const f of source) {
    const lines = read(f).split("\n").length;
    assert.ok(lines <= MAX_LINES, `${f} has ${lines} lines (limit ${MAX_LINES}): move a part into its folder`);
  }
});

test("index.html loads every source file exactly once", () => {
  const listed = [...scripts, ...styles].filter((f) => f.startsWith("src/"));
  assert.equal(new Set(listed).size, listed.length, "a file is listed twice");
  assert.deepEqual([...listed].sort(), [...source, ...GENERATED].filter((f) => !NODE_ONLY.includes(f)).sort());
});

test("index.html loads every part after the parts it needs", () => {
  for (const [i, f] of scripts.entries()) {
    if (!f.startsWith("src/")) continue;
    for (const [, dep] of read(f).matchAll(/require\("(\.{1,2}\/[^"]+\.js)"\)/g)) {
      const at = scripts.indexOf(path.posix.join(path.posix.dirname(f), dep));
      assert.ok(at >= 0 && at < i, `${f} needs ${dep} to load first`);
    }
  }
});

test("each part registers under its own path", () => {
  for (const f of source) {
    const m = read(f).match(/^ {4}parts\["([^"]+)"\] = factory/m);
    if (m) assert.equal(`src/${m[1]}.js`, f);
  }
});

test("npm test runs every unit test", () => {
  const command = JSON.parse(read("package.json")).scripts.test;
  for (const f of walk("tests/unit")) assert.ok(command.split(" ").includes(f), `add ${f} to "test" in package.json`);
});

test("the folder guides list every script and every doc", () => {
  const guides = [
    ["scripts/README.md", walk("scripts").filter((f) => f.endsWith(".cjs") && !f.startsWith("scripts/build/showcase/"))],
    ["docs/README.md", walk("docs").filter((f) => /^docs\/[^/]+\/[^/]+\.md$/.test(f))],
  ];
  for (const [guide, files] of guides) {
    for (const f of files) {
      const link = path.posix.relative(path.posix.dirname(guide), f);
      assert.ok(read(guide).includes(`](${link})`), `${guide} does not list ${link}`);
    }
  }
});
