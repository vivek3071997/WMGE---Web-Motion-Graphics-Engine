"use strict";
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../src/engine.js");
const { out, stories, prompts } = require("./showcase/story.cjs");
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(prompts, { recursive: true });
// Order matters: layer ids count up across the stories.
for (const key of ["technology", "scenery", "food", "meeting", "social"]) require(`./showcase/stories/${key}.cjs`)();
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(stories, null, 2) + "\n");
const layers = stories.flatMap((story) => {
  const p = JSON.parse(fs.readFileSync(path.join(out, story.key + ".motion.json")));
  return p.scenes.flatMap((s) => s.layers);
});
const objects = layers.flatMap((layer) => layer.objects || []);
for (const [label, expected, actual] of [
  ["element types", M.TYPES, layers.map((layer) => layer.type)],
  ["geometries", M.GEOMETRIES, objects.map((object) => object.geometry)],
  ["material/effect families", M.MATERIALS,
    [...objects.map((object) => object.material), ...layers.filter((layer) => layer.type === "effect").map((layer) => layer.effect)]],
]) {
  const covered = new Set(actual);
  const missing = expected.filter((value) => !covered.has(value));
  if (missing.length) throw new Error(`Missing showcase ${label}: ${missing.join(", ")}`);
}
console.log(`Built ${stories.length} original story projects, 15 shots, five separate detailed prompts; all ${M.TYPES.length} layer types, ${M.GEOMETRIES.length} geometries and five material/effect families covered.`);
