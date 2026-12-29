"use strict";
// The agent instructions are a router plus one file per job. These checks keep them small, linked and true.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const skillDir = path.join(root, "agent", "motion-forge", "skills");
const jobs = fs.readdirSync(skillDir).filter((f) => f.endsWith(".md"));
const files = ["AGENTS.md", "docs/developers/ENGINE_RULES.md", "agent/motion-forge/SKILL.md", ...jobs.map((f) => `agent/motion-forge/skills/${f}`)];
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const links = (f) => [...read(f).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));

test("agent files stay small enough to load one job at a time", () => {
  const limit = (f) => (f === "AGENTS.md" ? 2500 : f.endsWith("SKILL.md") ? 5000 : 10000);
  for (const f of files) {
    const size = Buffer.byteLength(read(f));
    assert.ok(size <= limit(f), `${f} is ${size} bytes (limit ${limit(f)}): split it or cut it`);
  }
});

test("the router links every job file, and AGENTS.md links the router and the engine rules", () => {
  const router = links("agent/motion-forge/SKILL.md");
  for (const f of jobs) assert.ok(router.includes(`skills/${f}`), `SKILL.md does not link skills/${f}`);
  for (const f of ["agent/motion-forge/SKILL.md", "docs/developers/ENGINE_RULES.md"]) assert.ok(links("AGENTS.md").includes(f), f);
});

test("links, named scripts and npm commands in agent files exist", () => {
  const npm = JSON.parse(read("package.json")).scripts;
  for (const f of files) {
    for (const u of links(f)) {
      const file = path.join(root, path.dirname(f), u.split("#")[0]);
      assert.ok(fs.existsSync(file), `${f}: broken link ${u}`);
    }
    for (const m of read(f).matchAll(/\b((?:scripts|src|tests)\/[\w/.-]+\.c?js)\b/g))
      assert.ok(fs.existsSync(path.join(root, m[1])), `${f}: ${m[1]} does not exist`);
    for (const m of read(f).matchAll(/npm run ([\w:-]+)/g)) assert.ok(npm[m[1]], `${f}: npm run ${m[1]} does not exist`);
  }
});

test("rules that protect the user stay in the files every agent reads", () => {
  assert.match(read("AGENTS.md"), /never approve for them/i);
  const router = read("agent/motion-forge/SKILL.md");
  for (const rule of [/approval before the final render/i, /Extension models need their own approval/i, /Never invent/i, /Never install, link or remove extensions/i])
    assert.match(router, rule);
});
