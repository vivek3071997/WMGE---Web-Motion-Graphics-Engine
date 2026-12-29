#!/usr/bin/env node
"use strict";
// Builds the master-prompt demos: each examples/prompt-demos/<key>.cjs module describes a 60+ s clip.
// For every demo this writes
//   examples/specs/<key>.spec.json             the motion spec (with music arranged by src/music.js)
//   examples/demos/projects/<key>.motion.json  the compiled project the gallery plays
//   docs/prompts/prompt-library/<key>.md               the master prompt: art direction + a per-second shot sheet
// The shot sheet is sampled from the compiled project, so every listed activity really happens in the demo.
//   node scripts/build/prompt-demos.cjs [--only key1,key2]
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../src/engine.js");
const C = require("../../src/composer.js");
const MM = require("../../src/music.js");
const S = require("../../src/soundtrack.js");
const lib = require("../../examples/prompt-demos/lib.cjs");

const root = path.resolve(__dirname, "../..");
const KEYS = ["aurora-fjord", "flowbench-tour", "neon-league", "pulse-visualizer", "swarm-particles"];
const argv = process.argv.slice(2);
const only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1].split(",") : null;

const r2 = (v) => Math.round(v * 100) / 100;
const fmtT = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const NUM = ["x", "y", "width", "height", "rotation", "scale", "opacity", "progress", "strokeWidth", "fontSize", "radius", "shadowBlur", "shadowX", "shadowY",
  "cameraDistance", "cameraAzimuth", "cameraElevation", "fov", "lightIntensity", "intensity", "speed"];
const UNIT = { rotation: "°", cameraAzimuth: "°", cameraElevation: "°", fov: "°", x: " px", y: " px", width: " px", height: " px", fontSize: " px", shadowBlur: " px", strokeWidth: " px" };
const LABEL = { x: "x", y: "y", width: "width", height: "height", rotation: "rotation", scale: "scale", opacity: "opacity", progress: "draw progress", strokeWidth: "stroke",
  fontSize: "type size", radius: "corner radius", shadowBlur: "shadow blur", shadowX: "shadow x", shadowY: "shadow y", cameraDistance: "camera distance",
  cameraAzimuth: "camera azimuth", cameraElevation: "camera elevation", fov: "field of view", lightIntensity: "light", intensity: "intensity", speed: "speed" };
const fmtV = (k, v) => (Math.abs(v) >= 100 ? Math.round(v) : r2(v)) + (UNIT[k] || "");

// Human name for a layer: its name, else a cleaned id; numbered copies collapse into one family ("Star ×90").
const family = (l) => (l.name || l.id).replace(/[-_ ]?\d+$/, "").replace(/[-_]+/g, " ").trim();
const OBJ = ["x", "y", "z", "rotationX", "rotationY", "rotationZ", "scaleX", "scaleY", "scaleZ", "opacity"];

function describeScene(project, sceneIndex, t0, t1, theme) {
  const scene = project.scenes[sceneIndex], byId = new Map(scene.layers.map((l) => [l.id, l]));
  const visibleChain = (l, t) => {
    let o = 1, cur = l;
    while (cur) { const s = M.sample(cur, t, scene, theme); o *= s.opacity; if (cur.hidden) return 0; cur = cur.parentId ? byId.get(cur.parentId) : null; }
    return o;
  };
  const fams = new Map();
  for (const l of scene.layers) {
    if (l.type === "group" && !(l.tracks || []).length) continue;
    if (/-(ex|o1|o2)$/.test(l.id)) continue; // textTitle's static outline/extrude wrappers
    const tm = (t0 + t1) / 2, a = M.sample(l, t0, scene, theme), b = M.sample(l, t1, scene, theme), m = M.sample(l, tm, scene, theme);
    const vis = Math.max(visibleChain(l, t0), visibleChain(l, tm), visibleChain(l, t1));
    if (vis < 0.02) continue;
    const changes = [];
    const realProgress = (l.tracks || []).some((tr) => tr && tr.property === "progress") || l.enter === "draw";
    for (const k of NUM) {
      if (k === "progress" && !realProgress) continue;
      if (typeof a[k] !== "number" || typeof b[k] !== "number") continue;
      const d = b[k] - a[k], wobble = Math.abs(m[k] - (a[k] + b[k]) / 2);
      const tol = ["opacity", "scale", "progress", "intensity", "speed"].includes(k) ? 0.02 : 0.6;
      if (Math.abs(d) > tol) changes.push({ k, from: a[k], to: b[k], mag: Math.abs(d) / (tol * 10) });
      else if (wobble > tol) changes.push({ k, wobble, mid: m[k], mag: wobble / (tol * 10) });
    }
    for (const k of ["fill", "stroke"]) if (typeof a[k] === "string" && a[k] !== b[k]) {
      const c = (v) => { const s = M.color(v, theme); return /^#[0-9a-f]{8}$/i.test(s) && /ff$/i.test(s) ? s.slice(0, 7) : s; };
      changes.push({ k, from: c(a[k]), to: c(b[k]), mag: 1 });
    }
    let objects = [];
    if (l.type === "scene3d") for (const o of l.objects || []) {
      const oa = M.sampleObject(o, t0, theme), ob = M.sampleObject(o, t1, theme), om = M.sampleObject(o, tm, theme);
      const moved = OBJ.filter((k) => Math.abs(ob[k] - oa[k]) > 0.01 || Math.abs(om[k] - (oa[k] + ob[k]) / 2) > 0.01);
      const spin = o.speed ? ` spins ${r2(o.speed)} rad/s` : "";
      if (moved.length || spin) objects.push(`${o.id}: ${moved.slice(0, 3).map((k) => `${k} ${r2(oa[k])}→${r2(ob[k])}`).join(", ")}${spin}`);
      if (["gas", "water", "liquidMetal"].includes(o.material) && !moved.length && !spin) objects.push(`${o.id}: ${o.material} shader ripples`);
    }
    const procedural = l.type === "effect" ? `${l.effect} field animates (speed ${r2(a.speed)}, intensity ${r2(a.intensity)})` : "";
    const key = family(l);
    const f = fams.get(key) || { name: key, type: l.type, count: 0, moving: 0, sample: null, changes: [], objects: [], procedural, layer: l, a, score: 0, members: [] };
    f.count++;
    if (changes.length || objects.length || procedural || (l.type === "line" && l.particles)) {
      f.moving++;
      const score = changes.reduce((s, c) => s + c.mag, 0) + objects.length;
      f.members.push({ name: l.name || l.id, type: l.type, count: 1, moving: 1, changes, objects, procedural, layer: l, a, score });
      if (!f.sample || score > f.score) { f.changes = changes; f.score = score; f.sample = l; }
      f.objects.push(...objects);
    }
    if (!f.a) f.a = a;
    fams.set(key, f);
  }
  return [...fams.values()];
}

function activityText(f) {
  const parts = [];
  for (const c of f.changes.slice(0, 4)) {
    if (c.k === "fill" || c.k === "stroke") parts.push(`${c.k} ${c.from} → ${c.to}`);
    else if (c.wobble !== undefined) parts.push(`${LABEL[c.k]} oscillates around ${fmtV(c.k, c.mid)}`);
    else parts.push(`${LABEL[c.k]} ${fmtV(c.k, c.from)} → ${fmtV(c.k, c.to)}`);
  }
  if (f.procedural) parts.push(f.procedural);
  if (f.objects.length) parts.push(`3D: ${[...new Set(f.objects)].slice(0, 4).join("; ")}`);
  if (f.type === "line" && f.layer.particles) parts.push(`${f.layer.particles} particles stream along the connector`);
  const many = f.count > 1 ? ` ×${f.count}${f.moving && f.moving < f.count ? ` (${f.moving} moving)` : ""}` : "";
  const what = f.type === "text" && f.layer.text ? ` “${String(f.layer.text).replace(/\n/g, " / ").slice(0, 48)}”` : "";
  const body = parts.length ? parts.join("; ") : `holds at ${Math.round(f.a.x)}, ${Math.round(f.a.y)} (opacity ${r2(f.a.opacity)})`;
  return `**${f.name}**${many} · ${f.type}${what} — ${body}`;
}

function shotSheet(project, music) {
  const theme = project.theme, lines = [], cues = project.soundtrack?.cues || [];
  let offset = 0;
  const starts = project.scenes.map((s) => { const o = offset; offset += s.duration; return o; });
  const total = offset;
  for (let T = 0; T < total - 0.05; T += 1) {
    const T1 = Math.min(total, T + 1);
    let si = starts.findLastIndex((s) => s <= T + 1e-9);
    const sc = project.scenes[si], t0 = T - starts[si], t1 = Math.min(sc.duration - 0.001, t0 + (T1 - T));
    const fams = describeScene(project, si, t0, t1, theme);
    const active = fams.filter((f) => f.moving).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    const movingLayers = active.reduce((s, f) => s + f.moving, 0);
    // At least 15 animated entries per second: when there are fewer families, list individual members of the biggest families too.
    let list = [...active];
    if (list.length < 15) {
      const pools = active.filter((f) => f.members.length > 1).map((f) => f.members.slice(1).map((m) => ({ ...m, name: `${m.name} (one of ${f.name} ×${f.count})` })));
      for (let k = 0; list.length < 15 && pools.some((p) => p.length); k = (k + 1) % pools.length) if (pools[k].length) list.push(pools[k].shift());
    }
    list = list.slice(0, 24);
    const sec = music.find((m) => T + 0.5 >= m.from && T + 0.5 < m.to);
    const sfx = cues.filter((c) => c.time >= T && c.time < T1).map((c) => `${c.sound} @${r2(c.time)}s`);
    lines.push(`#### ${fmtT(T)}–${fmtT(T1)} · scene ${si + 1} “${sc.name}” (local ${r2(t0)}–${r2(t0 + (T1 - T))} s) · ${movingLayers} layers animating in ${active.length} families`);
    lines.push("");
    list.forEach((f, i) => lines.push(`${i + 1}. ${activityText(f)}`));
    const beat = sec && sec.bpm ? (() => { const b = 60 / sec.bpm, n0 = Math.floor((T - sec.from) / b) + 1; return `, beats ${n0}–${n0 + Math.max(0, Math.round(1 / b) - 1)} of the section`; })() : "";
    lines.push(`${list.length + 1}. **Music** — ${sec ? `${S.STYLES[sec.style || "chiptune"].label}, ${sec.role || "groove"} section at ${sec.bpm || "?"} bpm${beat}` : "silence (hard stop / breath)"}`);
    lines.push(`${list.length + 2}. **Sound effects** — ${sfx.length ? sfx.join(", ") : "none this second (music and ambience carry it)"}`);
    lines.push("");
  }
  return lines.join("\n");
}

function promptDoc(mod, spec, project, music) {
  const m = mod.meta, b = mod.brief, total = r2(project.scenes.reduce((s, x) => s + x.duration, 0));
  const pal = typeof spec.palette === "object" ? spec.palette : C.PALETTES[spec.palette];
  let t = 0;
  const sceneRows = project.scenes.map((s, i) => { const row = `| ${i + 1} | ${s.name} | ${fmtT(t)}–${fmtT(t + s.duration)} (${r2(s.duration)} s) | ${s.layers.length} | ${b.beats[i] || ""} |`; t += s.duration; return row; });
  const counts = project.scenes.map((s) => s.layers.length);
  return `# ${m.title}

> ${m.summary}

**${total} s · ${project.scenes.length} scenes · ${project.width}×${project.height} · ${project.fps} fps · ${counts.reduce((a, c) => a + c, 0)} animated layers · music: ${S.STYLES[mod.meta.music.style].label}** · demo: open **▶ Demos → ${m.title}** in the studio.

This is a master prompt: hand it to an LLM agent working in Motion Forge (or paste it into the studio's **✦ AI workspace**) to rebuild this clip, or adapt it as a template. The [per-second shot sheet](#per-second-shot-sheet) lists at least 15 animating layers for every second of the finished demo (with the total number of layers moving that second); it is sampled from the real compiled project, so every value is achievable in the engine.

## How to use this as a template

${b.customise.map((c) => `- ${c}`).join("\n")}
- Keep the structure (scene lengths, layer stack, camera and sound rules) and swap the subject; that is what makes the result look finished.
- Rebuild the demo exactly: \`node scripts/build/prompt-demos.cjs --only ${m.key}\`, then \`node scripts/compose.cjs examples/specs/${m.key}.spec.json --format 16:9 --stills\` and \`--video\`.
- Re-fit the music after any timing change: \`node scripts/music.cjs apply examples/specs/${m.key}.spec.json --style ${m.music.style} --write\`.

## Copyable master prompt

${b.concept}

### Deliverable

- ${total} seconds, ${project.width}×${project.height} (16:9), ${project.fps} fps, ${project.scenes.length} scenes cut on motivated beats; one MP4 with the synthesised soundtrack.
- Build it as a Motion Forge motion spec (components + raw layers + scene3d backLayers) and render with \`compose.cjs --video\`.
- Every second must keep **at least 15 layers visibly animating** (see the shot sheet) while staying readable: one focal subject, supporting motion in mid/background.
- ${b.deliverable.join("\n- ")}

### Palette (Material-grade tokens)

| Token | Hex | Use |
| --- | --- | --- |
${Object.entries(pal).filter(([k]) => k !== "label").map(([k, v]) => `| \`$${k}\` | \`${v}\` | ${b.paletteUse[k] || ""} |`).join("\n")}

### Typography and layout

${b.typography.map((x) => `- ${x}`).join("\n")}

### Layer stack (back to front)

${b.layers.map(([name, role], i) => `${i + 1}. **${name}** — ${role}`).join("\n")}

### Scene plan

| # | Scene | Time | Layers | Beat |
| --- | --- | --- | --- | --- |
${sceneRows.join("\n")}

### Camera, motion and easing

${b.motion.map((x) => `- ${x}`).join("\n")}

### Sound and music

- Music: **${S.STYLES[m.music.style].label}** (${S.STYLES[m.music.style].description}) arranged to the edit: ${music.map((s) => `${s.role || "groove"} ${s.from}–${s.to} s @ ${s.bpm} bpm`).join(" · ")}.
${b.sound.map((x) => `- ${x}`).join("\n")}
- Sound-effect cues (absolute seconds): ${(project.soundtrack?.cues || []).map((c) => `${c.sound} ${r2(c.time)}`).join(", ")}.

### Honesty rules

- Everything shown is original and fictional unless the user supplies real facts. Do not invent product claims, statistics, people or logos; label illustrative numbers on screen.
${(b.honesty || []).map((x) => `- ${x}`).join("\n")}

## Per-second shot sheet

Sampled from the compiled demo at 1-second resolution. Numbered items are animating layers: families of numbered copies (stars, particles, bands) are listed once with their total, and individual members are added when needed so every second lists at least 15. Values show the change across the second. Music and sound effects are listed last.

${shotSheet(project, music)}
`;
}

function build(key) {
  const mod = require(`../../examples/prompt-demos/${key}.cjs`);
  let spec = mod.build(lib);
  spec.spec = 1;
  // Fit the chosen music style to the finished edit (or use the demo's own beat-locked sections).
  const first = C.compose(spec, { format: "16:9" }).project;
  const music = mod.music ? mod.music(first) : MM.arrange(first, mod.meta.music.style, mod.meta.music.options || {});
  spec = { ...spec, music };
  const { project } = C.compose(spec, { format: "16:9" });
  M.assertValid(project);
  fs.writeFileSync(path.join(root, "examples", "specs", `${key}.spec.json`), JSON.stringify(spec) + "\n");
  fs.writeFileSync(path.join(root, "examples", "demos", "projects", `${key}.motion.json`), JSON.stringify(project) + "\n");
  fs.mkdirSync(path.join(root, "docs", "prompts", "prompt-library"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs", "prompts", "prompt-library", `${key}.md`), promptDoc(mod, spec, project, music));
  const total = project.scenes.reduce((s, x) => s + x.duration, 0);
  console.log(`${key}: ${r2(total)} s, ${project.scenes.length} scenes, layers ${project.scenes.map((s) => s.layers.length).join("/")}, ${project.soundtrack.cues.length} cues, music ${music.map((m) => m.role).join(">")}`);
  return { key, mod, project };
}

if (require.main === module) {
  for (const k of KEYS.filter((k) => !only || only.includes(k))) build(k);
}
module.exports = { KEYS, build, shotSheet };
