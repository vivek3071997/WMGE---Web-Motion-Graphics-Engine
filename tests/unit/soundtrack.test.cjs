"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  M = require("../../src/engine.js"),
  { validateSheet, synthesize, toWav } = require("../../scripts/soundtrack.cjs");

const sheet = (extra = {}) => ({
  version: 1, duration: 1.5, sampleRate: 22050, seed: 7,
  music: [{ from: 0.25, to: 1, bpm: 120 }],
  cues: [{ time: 0.1, sound: "jump" }, { time: 0.6, sound: "explosion", pan: 0.2 }, { time: 1.2, sound: "chime", note: 90 }],
  ...extra,
});
const project = (soundtrack) => ({
  version: 1, name: "s", width: 640, height: 360, fps: 30, theme: M.THEMES.midnight, assets: {},
  scenes: [{ id: "a", name: "a", duration: 1, background: { type: "solid" }, layers: [] }, { id: "b", name: "b", duration: 0.5, background: { type: "solid" }, layers: [] }],
  soundtrack,
});

test("soundtracks are data-only and strictly validated", () => {
  assert.deepEqual(validateSheet(sheet()), []);
  for (const bad of [
    { cues: [{ time: 0.1, sound: "laser" }] }, { cues: [{ time: 2, sound: "jump" }] },
    { cues: [{ time: 0.1, sound: "jump", script: "x()" }] }, { cues: [{ time: 0.1, sound: "jump", pan: 2 }] },
    { music: [{ from: 1, to: 0.5 }] }, { music: [{ from: 0, to: 1, bpm: 400 }] }, { sampleRate: 12345 }, { extra: true },
  ]) assert.ok(validateSheet(sheet(bad)).length, JSON.stringify(bad));
  assert.throws(() => synthesize(sheet({ cues: [{ time: 0, sound: "nope" }] })), /sound/);
});

test("a project soundtrack is validated by the engine and lasts as long as the scenes", () => {
  const { duration, ...embedded } = sheet();
  assert.deepEqual(M.validate(project(embedded)), []);
  assert.match(M.validate(project({ ...embedded, duration: 1.5 })).join(), /soundtrack.duration/);
  assert.match(M.validate(project({ ...embedded, cues: [{ time: 0, sound: "laser" }] })).join(), /soundtrack\.cues\[0\]\.sound/);
  // Cues after the end are allowed so shortening scenes never invalidates a project.
  assert.deepEqual(M.validate(project({ ...embedded, cues: [{ time: 30, sound: "pop" }] })), []);
  const audio = synthesize(project(embedded));
  assert.equal(audio.channels[0].length, 1.5 * 22050);
  assert.equal(synthesize(project(undefined)), null);
});

test("synthesis is deterministic, exact-length, peak-limited and starts silent", () => {
  const a = synthesize(sheet()), b = synthesize(sheet());
  assert.equal(a.channels[0].length, 1.5 * 22050);
  assert.deepEqual(a.channels[1], b.channels[1]);
  const peak = Math.max(...a.channels.flatMap((c) => [...c].map(Math.abs)));
  assert.ok(peak <= 0.8901 && peak > 0.85, `peak ${peak}`);
  const quiet = (from, to) => Math.max(...a.channels[0].slice(from * 22050, to * 22050).map(Math.abs));
  assert.ok(quiet(0, 0.09) < 1e-9, "nothing sounds before the first cue");
  assert.ok(quiet(0.6, 0.7) > 0.3, "the explosion is loud at its cue");
  const half = synthesize(sheet({ volume: 0.5 }));
  const halfPeak = Math.max(...half.channels.flatMap((c) => [...c].map(Math.abs)));
  assert.ok(Math.abs(halfPeak - peak / 2) < 1e-6, "volume scales the master level");
});

test("WAV output is 16-bit stereo PCM with a correct header", () => {
  const wav = toWav(synthesize(sheet({ cues: [], music: [], duration: 0.2 })));
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt32LE(24), 22050);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), 0.2 * 22050 * 4);
  assert.equal(wav.length, 44 + 0.2 * 22050 * 4);
});
