#!/usr/bin/env node
"use strict";
// Synthesises a soundtrack sheet or a project's embedded soundtrack to a 16-bit stereo WAV.
//   node scripts/soundtrack.cjs sheet.soundtrack.json out.wav
//   node scripts/soundtrack.cjs project.motion.json out.wav
const fs = require("node:fs");
const path = require("node:path");
const S = require("../src/soundtrack.js");

function main(argv = process.argv.slice(2)) {
  if (argv.length !== 2 || path.extname(argv[1]).toLowerCase() !== ".wav")
    throw new Error("Usage: node scripts/soundtrack.cjs sheet-or-project.json out.wav");
  const input = JSON.parse(fs.readFileSync(argv[0], "utf8"));
  const audio = S.synthesize(input);
  if (!audio) throw new Error("This project has no soundtrack.");
  fs.writeFileSync(argv[1], S.toWav(audio), { flag: "wx" });
  console.log(`Wrote ${argv[1]} (${(audio.channels[0].length / audio.sampleRate).toFixed(3)} s).`);
}

module.exports = { ...S, main };
if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
