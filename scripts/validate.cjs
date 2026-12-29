#!/usr/bin/env node
"use strict";
// Validates a project. A project with "style": "series.style.json" is checked with its series style inlined;
// --inline out.json also writes that self-contained project (what render.cjs renders and the studio imports).
const fs = require("node:fs"),
  M = require("../src/engine.js"),
  T = require("./lib/tools.cjs");
const argv = process.argv.slice(2),
  file = argv[0],
  inlineAt = argv.indexOf("--inline"),
  inlineOut = inlineAt > 0 ? argv[inlineAt + 1] : undefined;
if (!file || file.startsWith("--") || (inlineAt > 0 && !inlineOut) || argv.length !== (inlineAt > 0 ? 3 : 1)) {
  console.error("Usage: node scripts/validate.cjs project.motion.json [--inline self-contained.motion.json]");
  process.exit(2);
}
try {
  if (fs.statSync(file).size > 45000000)
    throw new Error("Project exceeds 45 MB.");
  const { project: p, styleFile, errors: styleErrors } = T.loadProject(file),
    errors = styleErrors.length ? styleErrors : M.validate(p);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(
      `Valid: ${p.name} — ${p.scenes.length} scene(s), ${p.width}×${p.height}, ${p.fps} fps${styleFile ? `, style ${require("node:path").relative(process.cwd(), styleFile)}` : ""}.`,
    );
    if (inlineOut) {
      fs.writeFileSync(inlineOut, JSON.stringify(p, null, 2) + "\n");
      console.log(`Wrote self-contained project: ${inlineOut}`);
    }
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
