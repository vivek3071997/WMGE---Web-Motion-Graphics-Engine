"use strict";
// Local audio helpers for the music tools: decode user files with FFmpeg, find a soundtrack bed, index a music library.
// Nothing is downloaded; files come from the user's own folders.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const AUDIO_TYPES = [".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg", ".opus"];
const DEFAULT_LIBRARY = path.join(__dirname, "../..", "assets", "music-local");

// Decodes any FFmpeg-readable file to 32-bit float PCM: {sampleRate, channels: [Float32Array, ...]}.
function decodeAudio(ffmpeg, file, { sampleRate = 48000, channels = 2, maxSeconds = null } = {}) {
  const run = spawnSync(ffmpeg || "ffmpeg", ["-v", "error", "-i", file, ...(maxSeconds ? ["-t", String(maxSeconds)] : []),
    "-ac", String(channels), "-ar", String(sampleRate), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (run.error) throw new Error(`FFmpeg could not be started (${run.error.message}). Install FFmpeg or set "ffmpeg": {"<os>": "/path/to/ffmpeg"} in motion.config.local.json.`);
  if (run.status !== 0) throw new Error(`Could not decode ${file}: ${String(run.stderr).trim().split("\n").pop()}`);
  const buf = run.stdout, frames = Math.floor(buf.length / 4 / channels), out = Array.from({ length: channels }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) for (let c = 0; c < channels; c++) out[c][i] = buf.readFloatLE((i * channels + c) * 4);
  return { sampleRate, channels: out };
}

// A bed names a plain file; look for it in the given folders, in order.
function findBed(name, dirs) {
  for (const d of dirs.filter(Boolean)) {
    const f = path.join(d, name);
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

// Analyses every audio file in a folder (cached in .music-index.json by size+mtime) for MotionMusic.rankTracks.
function indexLibrary(dir, ffmpeg, { log = () => {} } = {}) {
  const MM = require("../../src/music.js");
  if (!fs.existsSync(dir)) return [];
  const cacheFile = path.join(dir, ".music-index.json");
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch {}
  const files = fs.readdirSync(dir).filter((f) => AUDIO_TYPES.includes(path.extname(f).toLowerCase())).sort();
  const next = {}, tracks = [];
  for (const f of files) {
    const st = fs.statSync(path.join(dir, f)), stamp = `${st.size}:${Math.round(st.mtimeMs)}`;
    let info = cache[f] && cache[f].stamp === stamp ? cache[f].info : null;
    if (!info) {
      log(`  analysing ${f} ...`);
      const pcm = decodeAudio(ffmpeg, path.join(dir, f), { sampleRate: 22050, channels: 1, maxSeconds: 600 });
      info = MM.analyseAudio(pcm.channels, pcm.sampleRate, f);
    }
    next[f] = { stamp, info };
    tracks.push(info);
  }
  try { fs.writeFileSync(cacheFile, JSON.stringify(next, null, 1)); } catch {}
  return tracks;
}

module.exports = { AUDIO_TYPES, DEFAULT_LIBRARY, decodeAudio, findBed, indexLibrary };
