#!/usr/bin/env node
"use strict";
// Music creator CLI: analyse a clip, suggest music, audition it, and apply it.
//   node scripts/music.cjs styles
//   node scripts/music.cjs suggest  clip.spec.json|clip.motion.json [--format 16:9] [--library folder] [--top 5] [--json]
//   node scripts/music.cjs audition clip.spec.json [--top 3 | --styles a,b] [--track song.mp3] [--out folder] [--format 16:9]
//   node scripts/music.cjs apply    clip.spec.json --style auto|<style> [--bpm 110] [--transpose -2] [--out new.json | --write]
//   node scripts/music.cjs apply    clip.spec.json --track song.mp3 [--out new.json | --write]
//   node scripts/music.cjs index    [folder]        analyse a local music library (default assets/music-local)
const fs = require("node:fs");
const path = require("node:path");
const C = require("../src/composer.js");
const S = require("../src/soundtrack.js");
const MM = require("../src/music.js");
const io = require("./lib/audio-io.cjs");
const { loadConfig } = require("./compose.cjs");

const FLAGS = new Set(["json", "write"]);
const OPTIONS = new Set(["format", "palette", "library", "top", "styles", "style", "track", "out", "bpm", "transpose", "ffmpeg"]);
function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].startsWith("--") ? argv[i].slice(2) : null;
    if (k === null) a._.push(argv[i]);
    else if (FLAGS.has(k)) a[k] = true;
    else if (OPTIONS.has(k) && argv[i + 1] !== undefined) a[k] = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${argv[i]}`);
  }
  return a;
}
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
// Specs are compiled (scene timing and cues are what the director needs); projects are used as they are.
function load(file, a) {
  const data = readJson(file);
  if (data.spec === 1) return { data, isSpec: true, project: C.compose(data, { format: a.format || data.format, palette: a.palette }).project };
  return { data, isSpec: false, project: data };
}
const pad = (s, n) => String(s).padEnd(n);

async function main(argv = process.argv.slice(2)) {
  require("./extensions.cjs").loadInstalled({ quiet: true }); // specs may use extension components
  const a = parse(argv), cmd = a._[0], cfg = loadConfig(), ffmpeg = require("./lib/tools.cjs").ffmpegPath(a.ffmpeg).path; // auto-detected, per-OS config aware
  const libDir = a.library ? path.resolve(a.library) : cfg.musicLibrary ? path.resolve(path.join(__dirname, ".."), cfg.musicLibrary) : io.DEFAULT_LIBRARY;

  if (cmd === "styles") {
    for (const [id, st] of Object.entries(S.STYLES)) console.log(`${pad(id, 17)} ${pad(st.label, 20)} ${st.bpm[0]}-${st.bpm[1]} bpm  ${st.description}`);
    return;
  }
  if (cmd === "index") {
    const dir = a._[1] ? path.resolve(a._[1]) : libDir, tracks = io.indexLibrary(dir, ffmpeg, { log: console.log });
    if (!tracks.length) console.log(`No audio files in ${dir} (${io.AUDIO_TYPES.join(", ")}).`);
    for (const t of tracks) console.log(`${pad(t.name, 40)} ${pad(t.duration + "s", 8)} ${pad(t.bpm + " bpm", 9)} energy ${t.energy}  bright ${t.brightness}${t.drop ? `  drop @${t.drop}s` : ""}`);
    return;
  }
  if (!["suggest", "audition", "apply"].includes(cmd) || !a._[1])
    throw new Error("Usage: node scripts/music.cjs styles | index [folder] | suggest|audition|apply clip.json [options] (see the header of scripts/music.cjs)");
  const file = path.resolve(a._[1]), { data, isSpec, project } = load(file, a);
  const library = cmd === "suggest" || a.style === "auto" ? io.indexLibrary(libDir, ffmpeg) : [];
  const result = MM.suggest(project, { limit: Number(a.top) || (cmd === "suggest" ? 5 : 3), library });

  if (cmd === "suggest") {
    if (a.json) { console.log(JSON.stringify(result, null, 1)); return; }
    console.log(`Clip: ${result.summary}`);
    console.log("\nSuggested music styles (synthesised, royalty-free):");
    result.styles.forEach((s, i) => {
      console.log(`${i + 1}. ${pad(s.label, 20)} ${String(s.score).padStart(3)}/100  ${s.bpm} bpm  [${s.id}]`);
      console.log(`   ${s.description}`);
      for (const r of s.reasons) console.log(`   + ${r}`);
      console.log(`   arrangement: ${s.arrangement}`);
      console.log(`   to find a licensed track like it, search: "${s.search}"`);
    });
    if (result.tracks.length) {
      console.log(`\nYour library (${libDir}):`);
      result.tracks.forEach((t, i) => console.log(`${i + 1}. ${pad(t.name, 40)} ${String(t.score).padStart(3)}/100  ${t.reasons.join("; ")}`));
    } else console.log(`\nTip: drop your own licensed tracks into ${libDir} and they will be ranked too.`);
    console.log(`\nNext: node scripts/music.cjs audition ${a._[1]}   then   node scripts/music.cjs apply ${a._[1]} --style ${result.styles[0].id} --write`);
    return;
  }

  const outDir = path.resolve(a.out && cmd === "audition" ? a.out : path.dirname(file)), stem = path.basename(file).replace(/\.spec\.json$|\.motion\.json$|\.json$/i, "");
  if (cmd === "audition") {
    fs.mkdirSync(outDir, { recursive: true });
    const jobs = [];
    if (a.track) {
      const trackFile = path.resolve(a.track), pcm = io.decodeAudio(ffmpeg, trackFile, { sampleRate: 22050, channels: 1, maxSeconds: 600 });
      const ranked = MM.rankTracks(result.analysis, [MM.analyseAudio(pcm.channels, pcm.sampleRate, path.basename(trackFile))], result.styles)[0];
      jobs.push({ label: path.basename(trackFile, path.extname(trackFile)), project: MM.applyToProject(project, null, ranked.bed), bed: io.decodeAudio(ffmpeg, trackFile), note: ranked.reasons.join("; ") });
    } else {
      const ids = a.styles ? a.styles.split(",") : result.styles.map((s) => s.id);
      for (const id of ids) jobs.push({ label: id, project: MM.applyToProject(project, MM.arrange(result.analysis, id)), note: result.styles.find((s) => s.id === id)?.reasons.join("; ") || "" });
    }
    for (const j of jobs) {
      const out = path.join(outDir, `${stem}.music-${j.label.replace(/[^a-z0-9-]+/gi, "_")}.wav`), t0 = Date.now();
      fs.writeFileSync(out, S.toWav(S.synthesize(j.project, { bed: j.bed })));
      console.log(`${out}  (${((Date.now() - t0) / 1000).toFixed(1)} s)${j.note ? `  ${j.note}` : ""}`);
    }
    console.log("Listen, then apply your favourite with: node scripts/music.cjs apply <clip> --style <id> --write");
    return;
  }

  // apply
  let music = null, bed = null, label;
  if (a.track) {
    const trackFile = path.resolve(a.track), pcm = io.decodeAudio(ffmpeg, trackFile, { sampleRate: 22050, channels: 1, maxSeconds: 600 });
    const ranked = MM.rankTracks(result.analysis, [MM.analyseAudio(pcm.channels, pcm.sampleRate, path.basename(trackFile))], result.styles)[0];
    bed = ranked.bed;
    const dest = path.join(path.dirname(a.write ? file : path.resolve(a.out || file)), bed.name);
    if (path.resolve(dest) !== trackFile && !fs.existsSync(dest)) fs.copyFileSync(trackFile, dest);
    label = `track ${bed.name}${bed.offset ? ` from ${bed.offset}s` : ""}`;
  } else {
    if (!a.style) throw new Error("apply needs --style auto|<style> or --track file.");
    const id = a.style === "auto" ? result.styles[0].id : a.style;
    music = MM.arrange(result.analysis, id, { bpm: a.bpm ? Number(a.bpm) : undefined, transpose: a.transpose ? Number(a.transpose) : undefined });
    label = `${id} at ${music[0]?.bpm ?? "?"} bpm: ${music.map((m) => `${m.role || "groove"} ${m.from}-${m.to}s`).join(", ")}`;
  }
  const updated = isSpec ? MM.applyToSpec(data, music, bed) : MM.applyToProject(data, music, bed);
  const target = a.write ? file : a.out ? path.resolve(a.out) : null;
  if (!target) { console.log(JSON.stringify(isSpec ? { music: updated.music, bed: updated.bed } : updated.soundtrack, null, 1)); console.log(`(dry run: ${label}; add --write or --out file)`); return; }
  fs.writeFileSync(target, JSON.stringify(updated, null, 1) + "\n");
  console.log(`Wrote ${target}: ${label}`);
}

module.exports = { main };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
