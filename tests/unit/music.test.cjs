"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  M = require("../../src/engine.js"),
  S = require("../../src/soundtrack.js"),
  MM = require("../../src/music.js"),
  C = require("../../src/composer.js");

const SR = 22050;
const rms = (a, t0, t1) => { let s = 0; const i0 = Math.round(t0 * SR), i1 = Math.round(t1 * SR); for (let i = i0; i < i1; i++) s += a[i] * a[i]; return Math.sqrt(s / (i1 - i0)); };
const sheet = (music, extra = {}) => ({ version: 1, duration: 12, sampleRate: SR, seed: 4, music, ...extra });
const textScene = (id, duration, text, extra = []) => ({ id, name: id, duration, background: { type: "solid" },
  layers: [{ id: `${id}-t`, type: "text", text, x: 100, y: 100, width: 800, height: 100 }, ...extra] });
const project = (scenes, soundtrack) => ({ version: 1, name: "clip", width: 1280, height: 720, fps: 30, theme: M.THEMES.midnight, assets: {}, scenes, ...(soundtrack ? { soundtrack } : {}) });

test("every arranged style renders deterministic, finite audio with role dynamics and a reverb tail", () => {
  for (const [n, style] of M.MUSIC_STYLES.filter((s) => s !== "chiptune").entries()) {
    const music = [{ from: 0, to: 3, style, role: "intro" }, { from: 3, to: 6, style, role: "build" }, { from: 6, to: 9, style, role: "drop" }];
    const a = S.synthesize(sheet(music)), L = a.channels[0];
    assert.equal(L.length, 12 * SR, style);
    assert.ok(L.every(Number.isFinite), `${style} is finite`);
    if (n === 0) assert.deepEqual(a.channels[1], S.synthesize(sheet(music)).channels[1], `${style} is deterministic`);
    assert.ok(rms(L, 6.2, 8.8) > rms(L, 0.3, 2.8), `${style}: the drop is louder than the intro`);
    assert.ok(rms(L, 9.1, 9.6) > 1e-4, `${style}: reverb rings past the hard cut`);
    assert.ok(rms(L, 11, 12) < rms(L, 6.2, 8.8) / 20, `${style}: silence after the tail`);
  }
});

test("music styles never change the sound effects, and the chiptune default is untouched", () => {
  const cues = [{ time: 0.2, sound: "explosion" }];
  const sfxOnly = S.synthesize(sheet([], { cues, duration: 2, volume: 1 }));
  const withMusic = S.synthesize(sheet([{ from: 1.6, to: 2, style: "synthwave" }], { cues, duration: 2, volume: 1 }));
  const ratio = rms(withMusic.channels[0], 0.2, 1.4) / rms(sfxOnly.channels[0], 0.2, 1.4);
  assert.ok(Math.abs(ratio - 1) < 0.02, `explosion unchanged before the music starts (${ratio})`);
  const legacy = S.synthesize(sheet([{ from: 0, to: 2, bpm: 120 }], { duration: 2 })), explicit = S.synthesize(sheet([{ from: 0, to: 2, bpm: 120, style: "chiptune" }], { duration: 2 }));
  assert.deepEqual(legacy.channels[0], explicit.channels[0]);
});

test("music fields and user beds are strictly validated; a bed mixes in only when its audio is supplied", () => {
  for (const bad of [{ music: [{ from: 0, to: 1, style: "polka" }] }, { music: [{ from: 0, to: 1, role: "chorus" }] }, { music: [{ from: 0, to: 1, energy: 2 }] },
    { bed: { name: "../secret.mp3" } }, { bed: { name: "song.mp3", gain: 5 } }, { bed: { name: "song.mp3", url: "http://x" } }])
    assert.ok(S.validateSheet(sheet([], bad)).length, JSON.stringify(bad));
  const tone = { sampleRate: 11025, channels: [Float32Array.from({ length: 11025 * 3 }, (_, i) => 0.5 * Math.sin(i / 3))] };
  const st = sheet([], { duration: 2, cues: [{ time: 1.5, sound: "tick" }], bed: { name: "song.mp3", gain: 1, fadeIn: 0 } });
  const silent = S.synthesize(st), withBed = S.synthesize(st, { bed: tone });
  assert.ok(rms(silent.channels[0], 0.1, 1.4) < 1e-6, "no audio supplied: the bed is skipped");
  assert.ok(rms(withBed.channels[1], 0.1, 1.4) > 0.05, "supplied audio is resampled into both channels");
  const spec = { spec: 1, name: "bed", format: "16:9", bed: { name: "song.mp3" }, scenes: [{ id: "a", duration: 2, components: [{ use: "flash" }] }] };
  assert.deepEqual(C.compose(spec).project.soundtrack.bed, { name: "song.mp3" });
});

test("the director reads the clip and ranks fitting styles first", () => {
  const top = (scenes, cues) => MM.suggest(project(scenes, cues && { version: 1, cues }), { limit: 3 }).styles.map((s) => s.id);
  assert.ok(["cinematic-tech", "synthwave"].includes(top([textScene("a", 4, "Introducing the new gaming laptop"), textScene("b", 4, "RTX GPU and fast CPU")])[0]));
  assert.equal(top([textScene("a", 6, "Survey statistics: 64% agree", [{ id: "c", type: "chart", values: [1, 2, 3] }]), textScene("b", 6, "Metrics dashboard by region")])[0], "data-minimal");
  assert.ok(["acoustic-warm", "lofi-chill"].includes(top([textScene("a", 5, "Pancake recipe: flour, eggs, butter"), textScene("b", 5, "Cook in the kitchen")])[0]));
  assert.equal(top([textScene("a", 8, "Breathe in. Calm yoga stretch"), textScene("b", 8, "Rest and relax")])[0], "ambient-calm");
  const s = MM.suggest(project([textScene("a", 4, "Game on")]));
  assert.ok(s.styles[0].reasons.length && s.summary.includes("4s"));
});

test("arrangements follow the edit: intro, build into the hit, hard stop on a late explosion, outro", () => {
  const scenes = ["Hook", "Features", "Cooling", "Benchmark", "Finale"].map((n, i) => textScene(`s${i}`, [4, 10, 4, 6, 5][i], `${n} laptop gpu`));
  const cues = [{ time: 17.5, sound: "explosion" }, { time: 18.2, sound: "logoHit" }, { time: 24.6, sound: "logoHit" }];
  const a = MM.analyse(project(scenes, { version: 1, cues }));
  const music = MM.arrange(a, "cinematic-tech");
  assert.equal(music[0].role, "intro");
  assert.equal(music.at(-1).role, "outro");
  assert.equal(music.at(-1).to, 29);
  assert.ok(music.some((m) => m.role === "drop" && m.from === 18), "the scene that opens on a big hit is a drop");
  assert.ok(music.some((m) => m.to === 17.5), "music stops dead on the explosion at the end of a scene");
  const [lo, hi] = S.STYLES["cinematic-tech"].bpm;
  assert.ok(music.every((m) => m.bpm >= lo && m.bpm <= hi && m.style === "cinematic-tech"));
  assert.deepEqual(M.validate(MM.applyToProject(project(scenes, { version: 1, cues }), music)), []);
  const bedded = MM.applyToProject(project(scenes), null, { name: "track.mp3" });
  assert.ok(bedded.soundtrack.bed && !bedded.soundtrack.music);
});

test("user tracks: tempo, energy and drop are measured, and the drop is lined up with the clip", () => {
  // A 120 bpm click track that gets much louder at 20 s.
  const sr = 11025, len = sr * 40, ch = new Float32Array(len);
  for (let b = 0; b * 0.5 * sr < len; b++) for (let i = 0; i < 400 && b * 0.5 * sr + i < len; i++) {
    const at = Math.round(b * 0.5 * sr) + i, loud = at > 20 * sr ? 0.9 : 0.15;
    ch[at] = loud * Math.sin(i / 2) * Math.exp(-i / 80);
  }
  const info = MM.analyseAudio([ch], sr, "Epic Trailer Hit.wav");
  assert.ok(Math.abs(info.bpm - 120) <= 2, `bpm ${info.bpm}`);
  assert.ok(info.drop >= 18.5 && info.drop <= 21.5, `drop ${info.drop}`);
  const scenes = [textScene("a", 5, "epic battle"), textScene("b", 6, "rise"), textScene("c", 5, "legend")];
  const a = MM.analyse(project(scenes, { version: 1, cues: [{ time: 5, sound: "explosion" }] }));
  const [ranked] = MM.rankTracks(a, [info]);
  assert.ok(ranked.score > 0 && ranked.reasons.some((r) => /trailer/i.test(r)));
  assert.equal(ranked.bed.offset, Math.round((info.drop - 5) * 100) / 100, "the track starts so its drop lands on the clip's drop");
});
