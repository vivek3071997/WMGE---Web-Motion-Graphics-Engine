/* Motion Forge composer - MIT. Compiles a compact, data-only motion spec into a complete
   project with an embedded, synchronised soundtrack. Works in Node and the browser.
   A spec names high-level components (camera, burst background, device, platformer,
   explosion, block title, 3D laptop/phone, feature cards, callout labels, bars, end card, ...);
   each expands into dozens of keyframed layers and emits
   its own sound cues, so an agent writes ~2 KB instead of ~400 KB of project JSON. */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./engine.js") : root.MotionForge, node ? require("./physics.js") : root.MotionPhysics,
    node ? require("./extensions.js") : root.MotionForgeExtensions);
  if (node) module.exports = api;
  else root.MotionComposer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M, Physics, Ext) {
  "use strict";
  const FORMATS = { "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350] };
  const FORMAT_LABELS = { "9:16": "Vertical 1080×1920 – Reels, Shorts, TikTok", "16:9": "Landscape 1920×1080 – YouTube, web",
    "1:1": "Square 1080×1080 – feed posts", "4:5": "Portrait 1080×1350 – Instagram feed" };
  // Named colour presets. Specs reference them as "$background", "$accent", ... so a palette switch
  // needs no spec edits. glow/highlight are extra tokens for effects.
  const PALETTES = {
    "royal-blue": { label: "Royal blue – premium, clean", background: "#0b2a6f", surface: "#071d4f", accent: "#2f6fe0", secondary: "#f3d98a", text: "#f7fbff", muted: "#cfe6ff", line: "#1f4fbf", glow: "#8ec5ff", highlight: "#f3d98a" },
    "arcade-pink": { label: "Arcade pink – playful, bold", background: "#ff1f8e", surface: "#1b1f4f", accent: "#18e0ff", secondary: "#ffe81a", text: "#ffffff", muted: "#ffc2e0", line: "#ff8ac6", glow: "#18e0ff", highlight: "#8a3bff" },
    "midnight-neon": { label: "Midnight neon – tech, futuristic", background: "#0b0f2a", surface: "#161b45", accent: "#7c5cff", secondary: "#22e5c8", text: "#f4f6ff", muted: "#9aa6d6", line: "#2c3570", glow: "#22e5c8", highlight: "#ff4fd8" },
    "sunset-warm": { label: "Sunset warm – friendly, energetic", background: "#ff6a3d", surface: "#3a1036", accent: "#ffd166", secondary: "#ef476f", text: "#fff8ef", muted: "#ffd9c2", line: "#ff9a76", glow: "#ffd166", highlight: "#3a1036" },
    "fresh-mint": { label: "Fresh mint – natural, calm", background: "#0f6e5c", surface: "#0a3f36", accent: "#3ee0b0", secondary: "#ffe66d", text: "#f4fffb", muted: "#b9f2e1", line: "#1c8f78", glow: "#3ee0b0", highlight: "#ffe66d" },
    "mono-luxe": { label: "Mono luxe – black and gold", background: "#121212", surface: "#1e1e1e", accent: "#d4af37", secondary: "#f5f5f5", text: "#ffffff", muted: "#a8a8a8", line: "#3a3220", glow: "#d4af37", highlight: "#e8c766" },
    "material-dark": { label: "Material dark – charcoal, cyan and orange (product, tech)", background: "#121212", surface: "#37474f", accent: "#7c4dff", secondary: "#1de9b6", text: "#eceff1", muted: "#90a4ae", line: "#263238", glow: "#00e5ff", highlight: "#ff3d00" },
    "material-light": { label: "Material light – white, indigo and teal (business, education)", background: "#f5f7fa", surface: "#ffffff", accent: "#3f51b5", secondary: "#00bfa5", text: "#212121", muted: "#607d8b", line: "#cfd8dc", glow: "#2979ff", highlight: "#ff6d00" },
  };
  // Replaces exact "$token" strings with palette colours throughout a spec.
  function applyPalette(v, palette) {
    if (Array.isArray(v)) return v.map((x) => applyPalette(x, palette));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, applyPalette(x, palette)]));
    if (typeof v === "string" && /^\$[a-z]+$/.test(v)) {
      const c = palette[v.slice(1)];
      if (!c) throw new Error(`Unknown colour token ${v}. Use ${Object.keys(palette).filter((k) => k !== "label").map((k) => "$" + k).join(", ")}.`);
      return c;
    }
    return v;
  }
  const EASE = {
    linear: (u) => u,
    easeIn: (u) => u * u * u,
    easeOut: (u) => 1 - (1 - u) ** 3,
    easeInOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2),
    backOut: (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; },
  };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const r2 = (v) => Math.round(v * 100) / 100;
  const r4 = (v) => Math.round(v * 10000) / 10000;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  function rng(key) {
    let h = 2166136261;
    for (const ch of String(key)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    let seed = h >>> 0;
    const next = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (a, b) => a + (b - a) * next();
    next.pick = (arr) => arr[Math.floor(next() * arr.length)];
    return next;
  }
  const hex6 = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
  function mix(a, b, u) {
    const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * u).toString(16).padStart(2, "0")).join("");
  }
  const roundRect = (x, y, w, h, r) =>
    `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

  // 5x7 block font. Every glyph is 5 cells wide.
  const FONT = {
    A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"], B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."], D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"], F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."], H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"], J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"], L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"], N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"], R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."], T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"], X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."], Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."], 1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"], 3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."], 5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."], 7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."], 9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."], "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
    "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."], ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
    "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"], "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."],
  };
  // Splits words into 1-3 lines and picks the layout with the largest block size.
  function layoutTitle(title, maxW, maxH, maxCell) {
    const words = String(title).toUpperCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length || words.join(" ").length > 24) throw new Error("blockTitle.text needs 1-24 characters.");
    const bad = [...new Set(words.join("").split("").filter((ch) => !FONT[ch]))];
    if (bad.length) throw new Error(`blockTitle.text has unsupported characters: ${bad.join(" ")}. Use A-Z, 0-9 and ! ? - . & ' (or textTitle).`);
    let best = null;
    const tryLines = (lines) => {
      const cols = Math.max(...lines.map((l) => l.length * 6 - 1));
      const cell = Math.floor(Math.min(maxCell, maxW / cols, maxH / (lines.length * 9 - 2)));
      if (!best || cell > best.cell) best = { lines, cell };
    };
    const split = (rest, k, acc) => {
      if (k === 1) return tryLines([...acc, rest.join(" ")]);
      for (let i = 1; i <= rest.length - k + 1; i++) split(rest.slice(i), k - 1, [...acc, rest.slice(0, i).join(" ")]);
    };
    for (let k = 1; k <= Math.min(3, words.length); k++) split(words, k, []);
    if (best.cell < 12) throw new Error("blockTitle.text is too long to stay readable; shorten it or use textTitle.");
    return best;
  }

  // ---------------- per-scene build context ----------------
  function makeContext(g, scene, offset) {
    const ctx = {
      g, scene, offset, dur: scene.duration, layers: [], overlays: [], cues: [], ducks: [], anchors: {}, ids: new Set(), models: [],
      rand: (key) => rng(`${g.seed}|${scene.id}|${key}`),
      add(layer) {
        if (ctx.ids.has(layer.id)) throw new Error(`Scene ${scene.id}: duplicate layer id ${layer.id}; give components unique ids.`);
        ctx.ids.add(layer.id);
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.layers.push({ enter: "none", ...layer });
        return layer;
      },
      // Embeds an image (PNG/JPEG/WebP data URI) once per project and returns its asset id, for image layers.
      // Used by extensions that ship painted or pre-rasterised art (for example CBE cut-out puppets).
      asset(key, a) {
        if (!/^[A-Za-z][\w-]{0,63}$/.test(key || "")) throw new Error(`asset id "${key}" must be letters, digits, "_" or "-".`);
        if (!a || typeof a.src !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(a.src)) throw new Error(`asset ${key} needs src as a PNG/JPEG/WebP base64 data URI.`);
        const prev = g.assets[key];
        if (prev && prev.src !== a.src) throw new Error(`asset id ${key} is already used by a different image.`);
        if (!prev) g.assets[key] = { name: a.name || key, src: a.src, ...(a.credit ? { credit: a.credit } : {}), ...(a.source ? { source: a.source } : {}) };
        return key;
      },
      overlay(layer) {
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.ids.add(layer.id);
        ctx.overlays.push({ enter: "none", ...layer });
      },
      // Root layer behind the camera rig (after the background and earlier back layers).
      back(layer) {
        if (ctx.ids.has(layer.id)) throw new Error(`Scene ${scene.id}: duplicate layer id ${layer.id}; give components unique ids.`);
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.ids.add(layer.id);
        const cam = ctx.layers.findIndex((l) => l.id === "cam");
        ctx.layers.splice(cam < 0 ? ctx.layers.length : cam, 0, { enter: "none", ...layer });
      },
      cue(t, sound, extra = {}) {
        if (!g.autoSound || t < 0 || t > ctx.dur + 1e-9) return;
        ctx.cues.push({ time: r4(offset + t), sound, ...extra });
      },
      duck(t, depth, length) { if (g.autoSound) ctx.ducks.push({ time: r4(offset + t), depth, length }); },
      // Keyframe track; keys after the scene end are dropped, times snap to 0.1 ms.
      trk(property, keys, loop) {
        const kf = [];
        let last = -1;
        for (const [time, value, easing] of keys) {
          const t = Math.round(time * 10000) / 10000;
          if (t <= last || t < 0 || t > ctx.dur + 1e-9) continue;
          last = t;
          const k = { time: t, value: typeof value === "number" ? Math.round(value * 1000) / 1000 : value };
          if (easing) k.easing = easing;
          kf.push(k);
        }
        if (!kf.length) return null;
        if (kf.length === 1) {
          const k = kf[0];
          if (k.time + 0.001 <= ctx.dur) kf.push({ time: r4(k.time + 0.001), value: k.value });
          else kf.unshift({ time: r4(k.time - 0.001), value: k.value });
        }
        const o = { property, keyframes: kf };
        if (loop) o.loop = true;
        return o;
      },
      // Samples fn at frame times into at most `max` linear keys.
      sampled(property, fn, t0 = 0, t1 = ctx.dur, max = 100) {
        const f0 = Math.round(t0 * g.fps), f1 = Math.round(Math.min(t1, ctx.dur) * g.fps);
        if (f1 <= f0) return null;
        const step = Math.max(1, Math.ceil((f1 - f0) / (max - 1))), keys = [];
        for (let f = f0; f <= f1; f += step) keys.push([f / g.fps, fn(f / g.fps), "linear"]);
        if (keys[keys.length - 1][0] < f1 / g.fps - 1e-9) keys.push([f1 / g.fps, fn(f1 / g.fps), "linear"]);
        return ctx.trk(property, keys);
      },
    };
    ctx.cam = cameraFn(scene.camera || {}, g, scene.id);
    // Design-space point -> stage pixels at scene time t (follows zoom, pan and shake).
    ctx.toStage = (t, x, y) => {
      const c = ctx.cam(t);
      return [c.x + g.DW / 2 + (x - g.DW / 2) * c.s, c.y + g.DH / 2 + (y - g.DH / 2) * c.s];
    };
    return ctx;
  }

  function cameraFn(cam, g, sceneId) {
    const keys = (cam.keys && cam.keys.length ? cam.keys : [{ t: 0 }]).map((k) => ({ ...k })).sort((a, b) => a.t - b.t);
    let prev = { zoom: 1, focus: [g.DW / 2, g.DH / 2], at: [g.W / 2, g.H / 2], rotate: 0 };
    for (const k of keys) {
      for (const f of ["zoom", "focus", "at", "rotate"]) if (k[f] === undefined) k[f] = prev[f];
      prev = k;
    }
    const shakes = cam.shakes || [];
    const seedOff = [...String(sceneId)].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    return (t) => {
      let a = keys[0], b = keys[0], u = 0;
      if (t >= keys[keys.length - 1].t) a = b = keys[keys.length - 1];
      else for (let i = 0; i < keys.length - 1; i++)
        if (t >= keys[i].t && t < keys[i + 1].t) {
          a = keys[i]; b = keys[i + 1];
          u = (EASE[b.ease] || EASE.easeInOut)((t - a.t) / (b.t - a.t));
          break;
        }
      const zoom = lerp(a.zoom, b.zoom, u), S = g.K * zoom;
      const fx = lerp(a.focus[0], b.focus[0], u), fy = lerp(a.focus[1], b.focus[1], u);
      const ax = lerp(a.at[0], b.at[0], u), ay = lerp(a.at[1], b.at[1], u);
      let sx = 0, sy = 0;
      shakes.forEach((sh, i) => {
        const dur = sh.dur ?? 0.2;
        if (t < sh.t || t > sh.t + dur) return;
        const k = (1 - (t - sh.t) / dur) ** 2 * (sh.amp ?? 10), f = Math.round(t * g.fps);
        sx += hash(f + seedOff + i * 13) * k;
        sy += hash(f * 1.7 + seedOff + i * 13 + 50) * k;
      });
      return {
        s: S, zoom, rot: lerp(a.rotate, b.rotate, u), sx, sy,
        x: g.OX + ax - g.W / 2 - (fx - g.DW / 2) * S + sx,
        y: g.OY + ay - g.H / 2 - (fy - g.DH / 2) * S + sy,
      };
    };
  }

  // ---------------- components ----------------
  const POLE_STYLES = [
    { w: 44, c: "#18e0ff", cap: "#9ff6ff", sh: "#0b98c2" }, { w: 40, c: "#ffd21f", cap: "#fff1a0", sh: "#c79600" },
    { w: 36, c: "#39ff7a", cap: "#b5ffcc", sh: "#17b049" }, { w: 40, c: "#ff8a1f", cap: "#ffd0a0", sh: "#c45d00" },
    { w: 44, c: "#c86bff", cap: "#ecc8ff", sh: "#8a2bd6" },
  ];
  const INK = "#1b0336";

  // ---------------- 3D helpers (match src/three-renderer.js: the camera orbits and looks at the origin) ----------------
  const TRANSPARENT = "#00000000";
  const noneColor = (c) => (c === "none" || c === false ? TRANSPARENT : c);
  function projectPoint([px, py, pz], { d, az, el, fov }, [vx, vy, vw, vh]) {
    const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
    const C = [d * Math.cos(E) * Math.sin(A), d * Math.sin(E), d * Math.cos(E) * Math.cos(A)];
    const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
    const f = norm(sub([0, 0, 0], C)), rt = norm(cross(f, [0, 1, 0])), up = cross(rt, f), v = sub([px, py, pz], C);
    const t = Math.tan((fov * Math.PI) / 360), zc = Math.max(1e-3, dot(v, f));
    return [Math.round(vx + ((dot(v, rt) / (zc * t * (vw / vh)) + 1) / 2) * vw), Math.round(vy + ((1 - dot(v, up) / (zc * t)) / 2) * vh)];
  }
  function cameraAt(layer, t) {
    const v = (prop, def) => { const tr = (layer.tracks || []).find((k) => k && k.property === prop); return tr ? M.trackValue(tr, t, {}) : layer[prop] ?? def; };
    return { d: v("cameraDistance", 6), az: v("cameraAzimuth", 25), el: v("cameraElevation", 15), fov: v("fov", 45) };
  }
  // Projects world points (or named device parts) of a scene3d layer declared earlier in the scene to stage pixels.
  function projectorFor(ctx, id, owner) {
    const layer = ctx.layers.find((l) => l.id === id && l.type === "scene3d");
    if (!layer) throw new Error(`${owner}: device "${id}" must be a device3D component or a scene3d backLayer declared earlier in this scene.`);
    const parts = ctx.anchors[id]?.parts || {};
    const world = (item) => {
      if (item.part !== undefined && item.part !== null) {
        if (!parts[item.part]) throw new Error(`${owner}: unknown part "${item.part}" of ${id}. Use ${Object.keys(parts).join(", ") || "point:[x,y,z] world coordinates"}.`);
        return parts[item.part];
      }
      return item.point;
    };
    return { parts, world, at: (pt, t) => projectPoint(pt, cameraAt(layer, t), [layer.x || 0, layer.y || 0, layer.width, layer.height]) };
  }
  // number -> constant; [[t, v, ease?], ...] -> keys.
  const asKeys = (v, dur) => (Array.isArray(v) ? v : [[0, v], [dur, v]]);
  const valueAt = (keys, t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      return lerp(v0, v1, (EASE[e] || EASE.easeInOut)((t - t0) / Math.max(1e-6, t1 - t0)));
    }
    return keys[keys.length - 1][1];
  };
  // Original procedural devices. Parts are world-space anchors for labels, cards and connectors.
  const LID_OPEN = -108, HINGE = [0, -1.44, -1.05];
  const rotX = ([x, y, z], deg) => { const a = (deg * Math.PI) / 180; return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; };
  const onLid = (local, deg) => rotX(local, deg).map((v, i) => r4(v + HINGE[i]));
  function laptopModel(p, dur) {
    const o = [], K = (prop, keys, loop) => {
      const kf = keys.filter(([time]) => time <= dur + 1e-9).map(([time, value, easing]) => ({ time: r4(time), value: r4(value), ...(easing ? { easing } : {}) }));
      return kf.length >= 2 ? { property: prop, keyframes: kf, ...(loop ? { loop: true } : {}) } : null;
    };
    const tracks = (list) => list.filter(Boolean);
    const screenAt = p.screenOn === true ? null : p.screenOn, rows = p.keys;
    o.push({ id: "base", geometry: "box", color: p.body, roughness: 0.55, metalness: 0.35, y: -1.52, scaleX: 3.2, scaleY: 0.14, scaleZ: 2.2 });
    o.push({ id: "rearBlock", geometry: "box", color: mix(hex6(p.body) ? p.body : "#14161f", "#000000", 0.35), roughness: 0.6, y: -1.5, z: -1.17, scaleX: 3, scaleY: 0.12, scaleZ: 0.16 });
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((x, i) => o.push({ id: `fin${i}`, geometry: "box", color: "#2a2d3a", metalness: 0.6, roughness: 0.35, x, y: -1.5, z: -1.27, rotationY: 28, scaleX: 0.42, scaleY: 0.1, scaleZ: 0.03 }));
    const vent = { id: "ventGlow", geometry: "box", color: p.screenTop, roughness: 0.2, y: -1.5, z: -1.25, scaleX: 2.8, scaleY: 0.035, scaleZ: 0.03, opacity: 0.9 };
    if (p.shakeAt !== null && p.shakeAt < dur) vent.tracks = tracks([K("scaleY", [[0, 0.035], [p.shakeAt, 0.07, "easeOut"], [Math.min(dur, p.shakeAt + 0.3), 0.05]])]);
    o.push(vent);
    o.push({ id: "deck", geometry: "box", color: "#07080c", roughness: 0.7, y: -1.448, z: -0.1, scaleX: 2.9, scaleY: 0.01, scaleZ: 1.05 });
    rows.forEach((color, i) => {
      const row = { id: `rgb${i}`, geometry: "box", color, roughness: 0.25, y: -1.437, z: -0.5 + i * 0.2, scaleX: 2.75, scaleY: 0.012, scaleZ: 0.12, opacity: 0.95 };
      if (p.screenOn === false && p.rgbAt === null) Object.assign(row, { scaleX: 0.01, opacity: 0 });
      else if (p.rgbAt !== null) {
        const t0 = p.rgbAt + i * 0.08;
        Object.assign(row, { scaleX: 0.01, x: -1.37, opacity: 0, tracks: tracks([K("scaleX", [[t0, 0.01], [t0 + 0.7, 2.75, "easeOut"]]), K("x", [[t0, -1.37], [t0 + 0.7, 0, "easeOut"]]), K("opacity", [[t0, 0], [t0 + 0.15, 0.95]])]) });
      }
      o.push(row);
    });
    o.push({ id: "pad", geometry: "box", color: "#22252f", roughness: 0.4, y: -1.438, z: 0.75, scaleX: 0.9, scaleY: 0.01, scaleZ: 0.45 });
    o.push({ id: "hingeBar", geometry: "cylinder", material: "liquidMetal", color: p.trim, roughness: 0.2, y: HINGE[1], z: HINGE[2] - 0.01, rotationZ: 90, scaleX: 0.12, scaleY: 2.6, scaleZ: 0.12 });
    const lid = { id: "lid", geometry: "group", y: HINGE[1], z: HINGE[2], rotationX: p.lid === "open" ? LID_OPEN : 0 };
    if (p.lid === "opening") lid.physics = { start: p.openAt, impulses: [{ t: p.openAt, spinX: -40 }], springs: { rotationX: { to: LID_OPEN, k: 30, c: 7, from: p.openAt } } };
    o.push(lid);
    o.push({ id: "shell", parent: "lid", geometry: "box", color: p.body, roughness: 0.45, metalness: 0.4, y: 0.045, z: 1.08, scaleX: 3.2, scaleY: 0.06, scaleZ: 2.16 });
    o.push({ id: "trim", parent: "lid", geometry: "box", material: "liquidMetal", color: p.trim, roughness: 0.15, y: 0.045, z: 2.17, scaleX: 3.22, scaleY: 0.066, scaleZ: 0.04 });
    o.push({ id: "stripe", parent: "lid", geometry: "box", color: p.screenLow, roughness: 0.2, y: 0.08, z: 1.95, scaleX: 2.6, scaleY: 0.01, scaleZ: 0.025 });
    o.push({ id: "bezel", parent: "lid", geometry: "box", color: "#05060a", roughness: 0.5, y: 0.009, z: 1.08, scaleX: 3.1, scaleY: 0.01, scaleZ: 2.06 });
    o.push({ id: "screen", parent: "lid", geometry: "box", color: "#0b0f1a", roughness: 0.3, y: -0.002, z: 1.12, scaleX: 2.9, scaleY: 0.01, scaleZ: 1.84 });
    [["scrGlow", 1.12, 1.84, p.screen, 0.9, -0.012], ["scrTop", 1.78, 0.5, p.screenTop, 0.75, -0.022], ["scrLow", 0.45, 0.5, p.screenLow, 0.7, -0.022]].forEach(([id, z, sz, color, op, y], i) => {
      const obj = { id, parent: "lid", geometry: "box", color, roughness: 0.2, y, z, scaleX: 2.9, scaleY: 0.01, scaleZ: sz, opacity: p.screenOn === true ? op : 0 };
      if (typeof screenAt === "number") obj.tracks = tracks([K("opacity", [[screenAt + i * 0.12, 0], [screenAt + 0.1 + i * 0.12, Math.min(1, op * 1.1)], [screenAt + 0.5 + i * 0.12, op]])]);
      o.push(obj);
    });
    [-0.4, -0.12, 0.16].forEach((z, i) => o.push({ id: `port${i}`, geometry: "box", color: "#020203", roughness: 0.8, x: 1.602, y: -1.52, z, scaleX: 0.01, scaleY: 0.05, scaleZ: i === 2 ? 0.1 : 0.16 }));
    o.push({ id: "portLed", geometry: "box", color: p.screenLow, x: 1.603, y: -1.52, z: 0.42, scaleX: 0.01, scaleY: 0.02, scaleZ: 0.05 });
    o.push({ id: "frontBar", geometry: "box", color: p.screenLow, roughness: 0.2, y: -1.555, z: 1.102, scaleX: 2.4, scaleY: 0.012, scaleZ: 0.01 });
    if (p.exhaust) [-1, -0.33, 0.33, 1].forEach((x, i) => {
      const t0 = 0.1 + i * 0.35, per = 1.5;
      o.push({ id: `gas${i}`, geometry: "sphere", material: "gas", color: i % 2 ? p.screenLow : p.trim, seed: 7 + i, x, y: -1.45, z: -1.4, scaleX: 0.4, scaleY: 0.4, scaleZ: 0.4, opacity: 0,
        tracks: tracks([K("z", [[t0, -1.4], [t0 + per, -2.9]], true), K("y", [[t0, -1.45], [t0 + per, -0.75]], true), K("scaleX", [[t0, 0.4], [t0 + per, 1.6]], true),
          K("scaleY", [[t0, 0.4], [t0 + per, 1.3]], true), K("scaleZ", [[t0, 0.4], [t0 + per, 1.6]], true), K("opacity", [[t0, 0], [t0 + 0.4, 0.8], [t0 + per, 0]], true)]) });
    });
    const ang = p.lid === "closed" ? 0 : LID_OPEN;
    const parts = { screen: onLid([0, -0.02, 1.12], ang), lid: onLid([0, 0.08, 1.1], ang), keyboard: [0, -1.437, -0.1], trackpad: [0, -1.437, 0.75], hinge: [0, -1.44, -1.06],
      vents: [0, -1.5, -1.27], ports: [1.6, -1.52, -0.12], front: [0, -1.555, 1.1], base: [0, -1.52, 0.4] };
    return { objects: o, parts, center: p.lid === "closed" ? [0, -1.45, 0] : [0, -0.55, -0.35] };
  }
  function phoneModel(p, dur) {
    const o = [], screenOn = p.screenOn === true;
    o.push({ id: "frame", geometry: "box", material: "liquidMetal", color: p.trim, roughness: 0.2, scaleX: 1.6, scaleY: 3.2, scaleZ: 0.13 });
    o.push({ id: "back", geometry: "box", color: p.body, roughness: 0.35, metalness: 0.3, z: -0.005, scaleX: 1.56, scaleY: 3.16, scaleZ: 0.14 });
    o.push({ id: "glass", geometry: "box", color: "#05060a", roughness: 0.15, z: 0.07, scaleX: 1.54, scaleY: 3.14, scaleZ: 0.01 });
    [["scrGlow", 0, 2.9, p.screen, 0.9, 0.077], ["scrTop", 1.05, 0.8, p.screenTop, 0.75, 0.083], ["scrLow", -1.05, 0.8, p.screenLow, 0.7, 0.083]].forEach(([id, y, sy, color, op, z], i) => {
      const obj = { id, geometry: "box", color, roughness: 0.2, y, z, scaleX: 1.42, scaleY: sy, scaleZ: 0.01, opacity: screenOn ? op : 0 };
      if (typeof p.screenOn === "number" && p.screenOn + 0.5 + i * 0.12 <= dur) obj.tracks = [{ property: "opacity", keyframes: [{ time: r4(p.screenOn + i * 0.12), value: 0 }, { time: r4(p.screenOn + 0.5 + i * 0.12), value: op }] }];
      o.push(obj);
    });
    o.push({ id: "island", geometry: "box", color: "#000000", roughness: 0.3, y: 1.42, z: 0.09, scaleX: 0.36, scaleY: 0.09, scaleZ: 0.01 });
    o.push({ id: "bump", geometry: "box", color: p.body, roughness: 0.3, metalness: 0.4, x: -0.4, y: 1.12, z: -0.1, scaleX: 0.6, scaleY: 0.6, scaleZ: 0.06 });
    [[-0.53, 1.25], [-0.27, 1.25], [-0.53, 0.99]].forEach(([x, y], i) => o.push({ id: `lens${i}`, geometry: "cylinder", material: "glass", color: "#1a1d26", x, y, z: -0.14, rotationX: 90, scaleX: 0.2, scaleY: 0.04, scaleZ: 0.2 }));
    o.push({ id: "flashLed", geometry: "sphere", color: p.screenTop, x: -0.27, y: 0.99, z: -0.14, scaleX: 0.06, scaleY: 0.06, scaleZ: 0.03 });
    o.push({ id: "btnPower", geometry: "box", material: "liquidMetal", color: p.trim, x: 0.81, y: 0.55, scaleX: 0.03, scaleY: 0.4, scaleZ: 0.06 });
    o.push({ id: "btnVol", geometry: "box", material: "liquidMetal", color: p.trim, x: -0.81, y: 0.7, scaleX: 0.03, scaleY: 0.55, scaleZ: 0.06 });
    o.push({ id: "port", geometry: "box", color: "#020203", y: -1.6, scaleX: 0.3, scaleY: 0.02, scaleZ: 0.05 });
    const parts = { screen: [0, 0, 0.09], camera: [-0.4, 1.12, -0.14], island: [0, 1.42, 0.09], buttons: [0.82, 0.55, 0], frame: [0.8, -0.6, 0], port: [0, -1.6, 0], back: [0.3, -0.4, -0.08] };
    return { objects: o, parts, center: [0, 0, 0] };
  }

  const COMPONENTS = {
    device: {
      doc: "Floating 3D-styled handheld game console (680×1080 design px) with screen group (520×400) for `in` children, D-pad, A/B buttons, power LED, CRT power-on and bob. explodeAt: swells, flashes white and vanishes (pair with explosion source).",
      params: { id: "console", x: null, y: null, color: "#2e7dff", bezel: "#1b1f4f", buttonA: "#ff3d8b", buttonB: "#ffe81a", screen: "#10132e",
        powerOn: 0.35, bob: true, presses: null, explodeAt: null, shadow: "#7a003f80" },
      build(ctx, p, children) {
        const { g } = ctx, W = 680, H = 1080, x0 = p.x ?? (g.DW - W) / 2, y0 = p.y ?? (g.DH - H) / 2;
        const P = (s) => `${p.id}-${s}`;
        const shades = p.color.toLowerCase() === "#2e7dff"
          ? { mid: "#1d55d6", dark: "#1238a6", hi: "#9cc8ff", sheen: "#6aa8ff" }
          : { mid: mix(p.color, "#000000", 0.3), dark: mix(p.color, "#000000", 0.5), hi: mix(p.color, "#ffffff", 0.55), sheen: mix(p.color, "#ffffff", 0.3) };
        ctx.anchors[p.id] = { rect: [x0, y0, W, H], screen: [x0 + 80, y0 + 110, 520, 400],
          colors: [p.color, p.color, p.color, shades.mid, shades.dark, p.bezel, p.buttonA, p.buttonB, shades.hi] };
        const abs = (t) => ctx.offset + t, e = p.explodeAt;
        const tracks = [];
        if (p.bob) tracks.push(ctx.sampled("y", (t) => y0 + 9 * Math.sin((2 * Math.PI * abs(t)) / 2.2), 0, ctx.dur, 40),
          ctx.sampled("rotation", (t) => 1.3 * Math.sin((2 * Math.PI * abs(t)) / 2.7 + 0.6), 0, ctx.dur, 40));
        if (e !== null) tracks.push(ctx.trk("scale", [[e, 1], [e + 0.05, 1.07, "easeOut"]]), ctx.trk("opacity", [[0, 1], [e + 0.06, 1], [e + 0.067, 0, "step"]]));
        ctx.add({ id: p.id, type: "group", name: "Device", parentId: "cam", x: x0, y: y0, width: W, height: H,
          shadowBlur: 60, shadowX: 0, shadowY: 46, shadowColor: p.shadow, tracks });
        const c = (o) => ctx.add({ parentId: p.id, ...o });
        c({ id: P("back2"), type: "rect", x: 22, y: 26, width: W, height: H, radius: 72, fill: shades.dark });
        c({ id: P("back1"), type: "rect", x: 11, y: 13, width: W, height: H, radius: 72, fill: shades.mid });
        c({ id: P("body"), type: "rect", width: W, height: H, radius: 72, fill: p.color });
        c({ id: P("hiTop"), type: "rect", x: 60, y: 16, width: 560, height: 18, radius: 9, fill: shades.hi, opacity: 0.6 });
        c({ id: P("hiLeft"), type: "rect", x: 16, y: 80, width: 16, height: 880, radius: 8, fill: shades.sheen, opacity: 0.55 });
        c({ id: P("shade"), type: "rect", x: 40, y: 1040, width: 600, height: 18, radius: 9, fill: shades.mid, opacity: 0.8 });
        // Screen: children render in local 520×400 coordinates.
        c({ id: P("screen"), type: "group", name: "Screen", x: 80, y: 110, width: 520, height: 400 });
        const s = (o) => ctx.add({ parentId: P("screen"), ...o });
        s({ id: P("off"), type: "rect", width: 520, height: 400, radius: 4, fill: p.screen });
        for (const child of children) buildComponent(ctx, child, P("screen"), [520, 400]);
        let scan = "";
        for (let y = 3; y < 400; y += 6) scan += `M 0 ${y} H 520 `;
        s({ id: P("scan"), type: "path", width: 520, height: 400, d: scan.trim(), fill: "none", stroke: "#000000", strokeWidth: 2, opacity: 0.16 });
        if (p.powerOn !== null) s({ id: P("crt"), type: "rect", width: 520, radius: 0, fill: "#ffffff", start: p.powerOn, end: Math.min(ctx.dur, p.powerOn + 0.25),
          tracks: [ctx.trk("y", [[p.powerOn, 199], [p.powerOn + 0.08, 0, "easeOut"]]), ctx.trk("height", [[p.powerOn, 2], [p.powerOn + 0.08, 400, "easeOut"]]),
            ctx.trk("opacity", [[p.powerOn, 1], [p.powerOn + 0.09, 1], [p.powerOn + 0.25, 0, "easeOut"]])] });
        if (e !== null) s({ id: P("overload"), type: "rect", width: 520, height: 400, radius: 4, fill: "#ffffff", start: Math.max(0, e - 0.05) });
        c({ id: P("glare"), type: "path", width: W, height: H, fill: "#ffffff", opacity: 0.07, d: "M 80 110 L 250 110 L 80 330 Z M 290 110 L 330 110 L 80 434 L 80 382 Z" });
        c({ id: P("bezel"), type: "path", width: W, height: H, fill: p.bezel, d: `${roundRect(40, 60, 600, 520, 36)} M 80 110 V 510 H 600 V 110 Z` });
        c({ id: P("lip"), type: "rect", x: 77, y: 107, width: 526, height: 406, radius: 6, fill: "none", stroke: "#0b0d2a", strokeWidth: 6 });
        const on = p.powerOn ?? -1;
        c({ id: P("led"), type: "circle", x: 51, y: 300, width: 18, height: 18, fill: on < 0 ? "#ff2d55" : "#5a1030", shadowBlur: 0, shadowX: 0, shadowY: 0, shadowColor: "#ff2d55",
          tracks: on < 0 ? [] : [ctx.trk("fill", [[0, "#5a1030"], [on, "#5a1030", "step"], [on + 0.05, "#ff2d55", "linear"]]), ctx.trk("shadowBlur", [[0, 0], [on, 0, "step"], [on + 0.08, 22, "easeOut"], [on + 0.5, 12]])] });
        c({ id: P("dpadS1"), type: "rect", x: 101, y: 748, width: 150, height: 60, radius: 12, fill: "#0c0f30" });
        c({ id: P("dpadS2"), type: "rect", x: 146, y: 703, width: 60, height: 150, radius: 12, fill: "#0c0f30" });
        c({ id: P("dpadH"), type: "rect", x: 95, y: 740, width: 150, height: 60, radius: 12, fill: p.bezel });
        c({ id: P("dpadV"), type: "rect", x: 140, y: 695, width: 60, height: 150, radius: 12, fill: p.bezel });
        c({ id: P("dpadDot"), type: "circle", x: 156, y: 756, width: 28, height: 28, fill: mix(p.bezel, "#ffffff", 0.12) });
        const presses = p.presses ?? children.flatMap((ch) => (ch.use === "platformer" ? ch.jumps || COMPONENTS.platformer.params.jumps : []));
        const button = (id, x, y, fill, list) => {
          c({ id: P(id + "S"), type: "circle", x: x + 6, y: y + 10, width: 104, height: 104, fill: mix(fill, "#000000", 0.35) });
          c({ id: P(id), type: "group", x, y, width: 104, height: 104,
            tracks: list.length ? [ctx.trk("scale", [[0, 1], ...list.flatMap((t) => [[t - 0.03, 1, "linear"], [t, 0.86, "easeOut"], [t + 0.1, 1, "easeOut"]])])] : [] });
          ctx.add({ id: P(id + "F"), parentId: P(id), type: "circle", width: 104, height: 104, fill });
          ctx.add({ id: P(id + "G"), parentId: P(id), type: "circle", x: 22, y: 14, width: 36, height: 22, fill: "#ffffff", opacity: 0.5 });
        };
        button("btnB", 350, 760, p.buttonB, []);
        button("btnA", 470, 680, p.buttonA, presses);
        c({ id: P("sel"), type: "rect", x: 220, y: 935, width: 92, height: 26, radius: 13, rotation: -25, fill: p.bezel });
        c({ id: P("start"), type: "rect", x: 340, y: 935, width: 92, height: 26, radius: 13, rotation: -25, fill: p.bezel });
        for (let i = 0; i < 5; i++) c({ id: P(`spk${i}`), type: "rect", x: 500 + i * 26, y: 890, width: 11, height: 120, radius: 6, rotation: -25, fill: shades.dark, opacity: 0.85 });
        if (p.powerOn !== null) {
          ctx.cue(p.powerOn, "powerOn");
          if (children.length) ctx.cue(p.powerOn + 0.2, "gameStart");
        }
      },
    },

    platformer: {
      doc: "Pixel platformer for a device screen (put `in` a device; local 520×400): a runner spawns, jumps pole to pole at `jumps` times (heights/gaps from `poles` [[centreX, topY]]), collects a coin; fail:true misses the last pole, bonks, hangs, spins into the spike pit, loses a heart and glitches the screen. Emits pop/jump/land/coin/bonk/failNotes/fall/glitch cues.",
      params: { id: "game", start: 0.42, poles: [[50, 250], [150, 205], [245, 285], [345, 175], [470, 225]], spawn: 0.58, jumps: [0.8, 1.32, 1.86, 2.5],
        fail: true, coin: 2, hearts: 3, sky: "#2b1a78", hills: "#5b35c4", spikes: "#ff4d6d", cap: "#ff3b3b", shirt: "#ff9f1a", skin: "#ffc996", pants: "#3a2c8f" },
      build(ctx, p, _children, parent, box) {
        const [SW, SH] = box || [520, 400], P = (s) => `${p.id}-${s}`;
        const plan = runnerPlan(p, SH);
        const G = (o) => ctx.add({ parentId: P("world"), ...o });
        const glitchT = plan.gone !== null ? plan.gone - 0.06 : null;
        ctx.add({ id: P("world"), parentId: parent, type: "group", name: "Arcade game", width: SW, height: SH, start: p.start, enter: "fade", enterDuration: 0.12,
          tracks: glitchT === null ? [] : [ctx.trk("x", [[0, 0], [glitchT, 0], [glitchT + 0.02, -10, "step"], [glitchT + 0.05, 8, "step"], [glitchT + 0.08, -14, "step"], [glitchT + 0.11, 4, "step"]])] });
        G({ id: P("sky"), type: "rect", width: SW, height: SH, radius: 4, fill: p.sky });
        G({ id: P("sky2"), type: "rect", y: SH * 0.55, width: SW, height: SH * 0.45, radius: 0, fill: mix(p.sky, "#ffffff", 0.08) });
        G({ id: P("sky3"), type: "rect", y: SH * 0.75, width: SW, height: SH * 0.25, radius: 0, fill: mix(p.sky, "#ffffff", 0.16) });
        G({ id: P("moon"), type: "rect", x: SW - 100, y: 36, width: 40, height: 40, radius: 0, fill: "#ffe9a8" });
        G({ id: P("moonBite"), type: "rect", x: SW - 82, y: 30, width: 30, height: 32, radius: 0, fill: p.sky });
        G({ id: P("hills"), type: "path", width: SW, height: SH, fill: p.hills,
          d: `M 0 ${SH} V 330 H 30 V 310 H 60 V 296 H 96 V 316 H 130 V 336 H 170 V 318 H 200 V 300 H 236 V 286 H 270 V 304 H 300 V 326 H 340 V 340 H 380 V 316 H 410 V 296 H 446 V 280 H 480 V 300 H ${SW} V ${SH} Z` });
        [[40, 40], [110, 90], [180, 30], [250, 70], [320, 24], [370, 110], [480, 120], [210, 140], [60, 150], [300, 160]].forEach(([x, y], i) =>
          G({ id: P(`star${i}`), type: "rect", x, y, width: 6, height: 6, radius: 0, fill: "#ffffff", tracks: [ctx.trk("opacity", [[0, 1], [0.3 + (i % 3) * 0.1, 0.25], [0.8, 1]], true)] }));
        [[120, 58, 10], [330, 150, 6]].forEach(([x, y, sp], i) => G({ id: P(`cloud${i}`), type: "path", x, y, width: 90, height: 36, fill: "#ffffff", opacity: 0.85,
          d: "M 12 18 H 24 V 6 H 54 V 12 H 66 V 18 H 84 V 36 H 0 V 24 H 12 Z", tracks: [ctx.trk("x", [[0, x], [ctx.dur, x - sp * ctx.dur, "linear"]])] }));
        let spikes = `M 0 ${SH}`;
        for (let x = 0; x < SW; x += 26) spikes += ` L ${x + 13} ${SH - 20} L ${x + 26} ${SH}`;
        G({ id: P("spikes"), type: "path", width: SW, height: SH, fill: p.spikes, d: spikes + " Z" });
        plan.poles.forEach((q, i) => {
          const x = q.cx - q.w / 2, cw = q.w + 14;
          G({ id: P(`pole${i}`), type: "rect", x, y: q.top + 12, width: q.w, height: SH - q.top, radius: 0, fill: q.c, stroke: INK, strokeWidth: 3 });
          G({ id: P(`poleS${i}`), type: "rect", x: x + q.w - 12, y: q.top + 14, width: 10, height: SH - q.top, radius: 0, fill: q.sh });
          G({ id: P(`cap${i}`), type: "rect", x: q.cx - cw / 2, y: q.top, width: cw, height: 16, radius: 2, fill: q.cap, stroke: INK, strokeWidth: 3 });
        });
        if (plan.coin) {
          const { t, x, y } = plan.coin;
          G({ id: P("coin"), type: "circle", x, y, width: 22, height: 22, fill: "#ffd21f", stroke: "#b37400", strokeWidth: 3, end: Math.min(ctx.dur, t + 0.2),
            tracks: [ctx.trk("width", [[0, 22], [0.25, 6], [0.5, 22]], true), ctx.trk("x", [[0, x], [0.25, x + 8], [0.5, x]], true),
              ctx.trk("y", [[0, y], [t, y, "linear"], [t + 0.2, y - 34, "easeOut"]]), ctx.trk("opacity", [[0, 1], [t, 1, "linear"], [t + 0.2, 0]])] });
          ctx.cue(t, "coin");
        }
        const heart = "M 4 0 H 10 V 4 H 14 V 0 H 20 V 4 H 24 V 12 H 20 V 16 H 16 V 20 H 8 V 16 H 4 V 12 H 0 V 4 H 4 Z";
        for (let i = 0; i < p.hearts; i++) {
          const f = plan.fall;
          G({ id: P(`heart${i}`), type: "path", x: 14 + i * 32, y: 14, width: 24, height: 20, fill: "#ff3b5c", stroke: INK, strokeWidth: 2, d: heart,
            tracks: i === p.hearts - 1 && f !== null ? [ctx.trk("opacity", [[0, 1], [f + 0.03, 1, "step"], [f + 0.09, 0, "step"], [f + 0.15, 1, "step"], [f + 0.21, 0, "step"], [f + 0.27, 1, "step"], [f + 0.33, 0, "step"]])] : [] });
        }
        plan.lands.forEach(({ t, x, top }, i) => [-1, 1].forEach((dir, j) => G({
          id: P(`dust${i}${j}`), type: "rect", x: x + 10, y: top - 8, width: 8, height: 8, radius: 1, fill: "#ffffff", start: t, end: Math.min(ctx.dur, t + 0.3),
          tracks: [ctx.trk("x", [[t, x + 10], [t + 0.3, x + 10 + dir * 26, "easeOut"]]), ctx.trk("y", [[t, top - 8], [t + 0.3, top - 18, "easeOut"]]), ctx.trk("opacity", [[t, 0.9], [t + 0.3, 0]])],
        })));
        const h0 = p.spawn - 0.03, h1 = Math.min(ctx.dur, plan.gone ?? ctx.dur);
        G({ id: P("hero"), type: "group", name: "Pixel runner", width: 28, height: 40, start: h0, end: h1,
          tracks: [ctx.sampled("x", (t) => plan.state(t).x, h0, h1), ctx.sampled("y", (t) => plan.state(t).y, h0, h1),
            ctx.sampled("rotation", (t) => plan.state(t).rot, h0, h1), ctx.sampled("scale", (t) => plan.state(t).sc, h0, h1)] });
        const HERO = (o) => ctx.add({ parentId: P("hero"), stroke: INK, strokeWidth: 2, ...o });
        const limbs = (k) => [ctx.sampled("rotation", (t) => plan.limb(k, t), h0, h1)];
        HERO({ id: P("armB"), type: "rect", x: 3, y: 19, width: 6, height: 11, radius: 1, fill: mix(p.skin, "#000000", 0.12), tracks: limbs("armB") });
        HERO({ id: P("legB"), type: "rect", x: 8, y: 28, width: 7, height: 11, radius: 1, fill: mix(p.pants, "#000000", 0.25), tracks: limbs("legB") });
        HERO({ id: P("torso"), type: "rect", x: 7, y: 18, width: 15, height: 12, radius: 2, fill: p.shirt });
        HERO({ id: P("legF"), type: "rect", x: 14, y: 28, width: 7, height: 11, radius: 1, fill: p.pants, tracks: limbs("legF") });
        HERO({ id: P("head"), type: "rect", x: 6, y: 6, width: 17, height: 13, radius: 2, fill: p.skin });
        HERO({ id: P("cap"), type: "rect", x: 4, y: 0, width: 20, height: 8, radius: 2, fill: p.cap });
        HERO({ id: P("brim"), type: "rect", x: 18, y: 5, width: 10, height: 4, radius: 1, fill: mix(p.cap, "#000000", 0.22) });
        const bonk = plan.bonk ?? ctx.dur + 1;
        HERO({ id: P("eye"), type: "rect", x: 16, y: 10, width: 3, height: 5, radius: 0, fill: INK, stroke: "none", end: Math.min(ctx.dur, bonk) });
        if (plan.bonk !== null) for (const [k, r] of [["x1", 45], ["x2", -45]])
          HERO({ id: P(k), type: "rect", x: 14, y: 11, width: 8, height: 2, radius: 0, rotation: r, fill: INK, stroke: "none", start: bonk });
        HERO({ id: P("armF"), type: "rect", x: 19, y: 19, width: 6, height: 11, radius: 1, fill: p.skin, tracks: limbs("armF") });
        p.jumps.forEach((t) => ctx.cue(t - 0.005, "jump"));
        plan.lands.forEach((l) => ctx.cue(l.t, "land"));
        ctx.cue(p.spawn, "pop");
        if (plan.bonk !== null) {
          const [bx, by] = plan.impact, b = plan.bonk;
          G({ id: P("impact"), type: "rect", x: bx - 14, y: by - 14, width: 28, height: 28, radius: 0, rotation: 45, fill: "#ffffff", start: b, end: Math.min(ctx.dur, b + 0.18),
            tracks: [ctx.trk("scale", [[b, 0.4], [b + 0.06, 1.5, "easeOut"], [b + 0.18, 0.2]]), ctx.trk("opacity", [[b, 1], [b + 0.18, 0]])] });
          for (let i = 0; i < 4; i++) {
            const a = ((-150 + i * 40) * Math.PI) / 180;
            G({ id: P(`spark${i}`), type: "rect", x: bx - 5, y: by - 5, width: 10, height: 10, radius: 0, rotation: 45, fill: "#ffe81a", stroke: INK, strokeWidth: 2, start: b, end: Math.min(ctx.dur, b + 0.4),
              tracks: [ctx.trk("x", [[b, bx - 5], [b + 0.4, bx - 5 + Math.cos(a) * 46, "easeOut"]]), ctx.trk("y", [[b, by - 5], [b + 0.4, by - 5 + Math.sin(a) * 46, "easeOut"]]),
                ctx.trk("opacity", [[b, 1], [b + 0.25, 1], [b + 0.4, 0]])] });
          }
          ctx.cue(b, "bonk"); ctx.duck(b, 0.5, 0.3);
          ctx.cue(plan.hang - 0.03, "failNotes");
          ctx.cue(plan.fall, "fall", { duration: r2(plan.gone - plan.fall + 0.06) });
        }
        if (glitchT !== null) {
          const S = (o) => ctx.add({ parentId: parent, ...o }), gt = glitchT;
          S({ id: P("crash"), type: "rect", width: SW, height: SH, radius: 4, fill: "#ff2d55", start: gt, end: Math.min(ctx.dur, gt + 0.2),
            tracks: [ctx.trk("opacity", [[gt, 0.55], [gt + 0.03, 0.1, "step"], [gt + 0.06, 0.6, "step"], [gt + 0.09, 0.2, "step"], [gt + 0.12, 0.8, "step"]])] });
          [[60, 28, "#18e0ff"], [180, 18, "#ffe81a"], [290, 34, "#ff3ff0"]].forEach(([y, h, col], i) => S({
            id: P(`glitch${i}`), type: "rect", x: 0, y, width: SW, height: h, radius: 0, fill: col, opacity: 0.75, start: gt + 0.01, end: Math.min(ctx.dur, gt + 0.2),
            tracks: [ctx.trk("x", [[gt + 0.01, -40 * (i + 1)], [gt + 0.04, 30, "step"], [gt + 0.07, -60 + i * 20, "step"], [gt + 0.1, 50, "step"]]), ctx.trk("y", [[gt + 0.01, y], [gt + 0.07, y + 70 - i * 50, "step"]])],
          }));
          ctx.cue(gt, "glitch", { duration: 0.14 });
        }
      },
    },

    explosion: {
      doc: "Playful arcade explosion at `at`: white/yellow flash, 3 shockwave rings, console-coloured fragments (`source` device id gives centre, region and colours), pixel sparks, a full-frame flash and real 3D cubes (`cubes`, scene3d). Emits explosion cue + ducks music.",
      params: { id: "boom", at: 0, source: null, center: null, region: null, fragments: 34, sparks: 22, cubes: 28, rings: ["#18e0ff", "#ffe81a", "#8a3bff"], colors: null, screenFlash: true },
      build(ctx, p) {
        const { g } = ctx, a = p.at, R = ctx.rand(p.id), P = (s) => `${p.id}-${s}`;
        const dev = p.source ? ctx.anchors[p.source] : null;
        if (p.source && !dev) throw new Error(`explosion.source "${p.source}" must be a device declared earlier in the scene.`);
        const E = p.center || (dev ? [dev.screen[0] + dev.screen[2] / 2, dev.screen[1] + dev.screen[3] / 2] : [g.DW / 2, g.DH / 2]);
        const region = p.region || (dev ? dev.rect : [E[0] - 300, E[1] - 300, 600, 600]);
        const colors = p.colors || (dev ? dev.colors : ["#2e7dff", "#1d55d6", "#ffe81a", "#ff3d8b", "#1b1f4f"]);
        ctx.anchors[p.id] = { center: E, region, at: a };
        const C = (o) => ctx.add({ parentId: "cam", ...o });
        C({ id: P("glowY"), type: "circle", x: E[0] - 300, y: E[1] - 300, width: 600, height: 600, fill: "#fff27a", start: a,
          tracks: [ctx.trk("scale", [[a, 0.3], [a + 0.25, 3.2, "easeOut"]]), ctx.trk("opacity", [[a, 0.95], [a + 0.12, 0.85], [a + 0.45, 0, "easeOut"]])] });
        C({ id: P("core"), type: "circle", x: E[0] - 250, y: E[1] - 250, width: 500, height: 500, fill: "#ffffff", start: a,
          tracks: [ctx.trk("scale", [[a, 0.5], [a + 0.16, 2.4, "easeOut"]]), ctx.trk("opacity", [[a, 1], [a + 0.08, 1], [a + 0.3, 0, "easeOut"]])] });
        p.rings.forEach((col, i) => {
          const d = a + 0.02 + i * 0.06;
          C({ id: P(`ring${i}`), type: "circle", x: E[0] - 250, y: E[1] - 250, width: 500, height: 500, fill: "none", stroke: col, start: d,
            tracks: [ctx.trk("scale", [[d, 0.25], [d + 0.5, 3.4, "easeOut"]]), ctx.trk("strokeWidth", [[d, 36], [d + 0.5, 3]]), ctx.trk("opacity", [[d, 1], [d + 0.5, 0]])] });
        });
        for (let i = 0; i < p.fragments; i++) {
          const w = R.range(34, 110), h = R.range(30, 90);
          const sx = R.range(region[0] + 20, region[0] + region[2] - 20), sy = R.range(region[1] + 20, region[1] + region[3] - 20);
          const ang = Math.atan2(sy - E[1], sx - E[0]) + R.range(-0.5, 0.5), d = R.range(300, 720);
          const ex = sx + Math.cos(ang) * d, ey = sy + Math.sin(ang) * d, rot = R.range(-540, 540), t1 = a + R.range(0.7, 0.95), t0 = a + 0.05;
          C({ id: P(`frag${i}`), type: "rect", x: sx - w / 2, y: sy - h / 2, width: w, height: h, radius: R.range(4, 14), fill: R.pick(colors), stroke: "#0d0f30", strokeWidth: 4,
            start: t0, end: Math.min(ctx.dur, t1),
            tracks: [ctx.trk("x", [[t0, sx - w / 2], [t1, ex - w / 2, "easeOut"]]), ctx.trk("y", [[t0, sy - h / 2], [t1, ey - h / 2 + 120, "easeOut"]]),
              ctx.trk("rotation", [[t0, 0], [t1, rot, "easeOut"]]), ctx.trk("scale", [[t0, 1], [t1, 0.35]]), ctx.trk("opacity", [[t0, 1], [t1 - 0.3, 1], [t1, 0]])] });
        }
        for (let i = 0; i < p.sparks; i++) {
          const ang = R.range(0, Math.PI * 2), d = R.range(380, 900), s = R.range(10, 22), t1 = a + R.range(0.35, 0.6), t0 = a + 0.02;
          C({ id: P(`spark${i}`), type: "rect", x: E[0] - s / 2, y: E[1] - s / 2, width: s, height: s, radius: 2, fill: R.pick(["#ffffff", "#ffe81a", "#18e0ff", "#ffffff"]),
            start: t0, end: Math.min(ctx.dur, t1),
            tracks: [ctx.trk("x", [[t0, E[0] - s / 2], [t1, E[0] - s / 2 + Math.cos(ang) * d, "easeOut"]]), ctx.trk("y", [[t0, E[1] - s / 2], [t1, E[1] - s / 2 + Math.sin(ang) * d, "easeOut"]]),
              ctx.trk("opacity", [[t0, 1], [a + (t1 - a) * 0.7, 1], [t1, 0]])] });
        }
        if (p.screenFlash) ctx.overlay({ id: P("flash"), type: "rect", x: 0, y: 0, width: g.W, height: g.H, radius: 0, fill: "#ffffff", start: a, end: Math.min(ctx.dur, a + 0.3),
          tracks: [ctx.trk("opacity", [[a, 0.75], [a + 0.3, 0, "easeOut"]])] });
        if (p.cubes > 0) {
          const cols = ["#18e0ff", "#ffe81a", "#8a3bff", "#ff3ff0", "#ffffff", ...colors.slice(0, 1), "#39ff7a"], objects = [];
          for (let i = 0; i < Math.min(40, p.cubes); i++) {
            const ang = R.range(0, Math.PI * 2), d = R.range(2.2, 6.5), z1 = R.range(-2, 6.5), t1 = a + R.range(0.55, 0.95), s = R.range(0.22, 0.48);
            objects.push({ id: `cube${i}`, geometry: "box", material: "standard", color: R.pick(cols), roughness: 0.25, metalness: 0.15, scaleX: s, scaleY: s, scaleZ: s,
              tracks: [ctx.trk("x", [[a, R.range(-0.3, 0.3)], [t1, Math.cos(ang) * d, "easeOut"]]), ctx.trk("y", [[a, R.range(-0.3, 0.3)], [t1, Math.sin(ang) * d * 1.4, "easeOut"]]),
                ctx.trk("z", [[a, 0], [t1, z1, "easeOut"]]), ctx.trk("rotationX", [[a, 0], [t1, R.range(-540, 540), "easeOut"]]),
                ctx.trk("rotationY", [[a, 0], [t1, R.range(-540, 540), "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.04, 1], [a + (t1 - a) * 0.65, 1], [t1, 0]])] });
          }
          const end = Math.min(ctx.dur, a + 1);
          ctx.overlay({ id: P("cubes"), type: "scene3d", name: "3D pixel cubes", x: 0, y: 0, width: g.W, height: g.H, ground: false, start: a, end,
            cameraDistance: 9, cameraAzimuth: 0, cameraElevation: 0, fov: 48, lightIntensity: 4.5, lightColor: "#ffffff",
            // Keeps the 3D origin on the explosion centre while the camera rig moves.
            tracks: [ctx.sampled("x", (t) => ctx.toStage(t, ...E)[0] - g.W / 2, a, end), ctx.sampled("y", (t) => ctx.toStage(t, ...E)[1] - g.H / 2, a, end)], objects });
        }
        ctx.cue(a, "explosion");
        ctx.duck(a, 0.35, 0.4);
      },
    },

    blockTitle: {
      doc: "Exact chunky pixel-block title (A-Z 0-9 ! ? - . & ', ≤24 chars, auto 1-3 lines) with dark outline, 2-step extrusion, neon glow pulse, slam ring, sparkles and rising bits. from:'explosion' blocks scatter from the latest explosion then assemble left→right at `at`; from:'edges' they fly in from off-frame. Emits whooshUp, arpRiser, drumFill, a panned tick per block, logoHit, chimes, hum.",
      params: { id: "title", text: null, at: 0.95, from: "explosion", center: null, maxCell: 30, maxWidth: null, maxHeight: null,
        palettes: [["#8a3bff", "#18e0ff", "#ff3ff0", "#ffe81a"], ["#18e0ff", "#ffe81a", "#ff3ff0", "#8a3bff"], ["#ff3ff0", "#ffe81a", "#18e0ff", "#8a3bff"]],
        outline: INK, extrude: ["#4d1590", "#2a0650"], glow: "#18e0ff", finale: true },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, R = ctx.rand(p.id), P = (s) => `${p.id}-${s}`;
        const layout = layoutTitle(p.text, p.maxWidth ?? g.DW * 0.93, p.maxHeight ?? g.DH * 0.47, p.maxCell);
        const CELL = layout.cell, [cx, cy] = p.center || [g.DW / 2, g.DH * 0.47];
        const total = layout.lines.length * 9 - 2, blocks = [];
        layout.lines.forEach((word, j) => {
          const y0 = cy - (total * CELL) / 2 + j * 9 * CELL, x0 = cx - ((word.length * 6 - 1) * CELL) / 2;
          let letter = 0;
          [...word].forEach((ch, li) => {
            if (ch === " ") return;
            const color = p.palettes[j % p.palettes.length][letter++ % p.palettes[j % p.palettes.length].length];
            FONT[ch].forEach((row, r) => [...row].forEach((v, k) => { if (v === "#") blocks.push({ x: x0 + (li * 6 + k) * CELL, y: y0 + r * CELL, color }); }));
          });
        });
        if (blocks.length > 240) throw new Error(`blockTitle "${p.text}" needs ${blocks.length} blocks (max 240). Shorten it.`);
        blocks.sort((a, b) => a.y - b.y || a.x - b.x);
        const minX = Math.min(...blocks.map((b) => b.x)), maxX = Math.max(...blocks.map((b) => b.x)) + CELL;
        const minY = Math.min(...blocks.map((b) => b.y)), maxY = Math.max(...blocks.map((b) => b.y)) + CELL;
        const hw = (maxX - minX) / 2, hh = (maxY - minY) / 2, slam = p.at + 0.63;
        ctx.anchors[p.id] = { bounds: [minX, minY, maxX - minX, maxY - minY], at: slam };
        // Wrappers share a design-sized box centred on the title so scale pulses pivot on it.
        const oy = cy - g.DH / 2, wraps = [
          ["glow", { shadowBlur: 0, shadowX: 0, shadowY: 0, shadowColor: p.glow,
            tracks: [ctx.trk("shadowBlur", [[0, 0], [slam - 0.08, 0, "step"], [slam + 0.04, 95, "easeOut"], [slam + 0.32, 45, "easeInOut"], [slam + 0.57, 62, "easeInOut"], [slam + 0.82, 48, "easeInOut"], [slam + 0.92, 52]]),
              ctx.trk("scale", [[0, 1], [slam - 0.02, 1, "linear"], [slam + 0.06, 1.07, "easeOut"], [slam + 0.28, 1, "backOut"]])] }],
          ["ex2", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL * 0.47, shadowColor: p.extrude[1] }],
          ["ex1", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL * 0.23, shadowColor: p.extrude[0] }],
          ["o4", { shadowBlur: 0.1, shadowX: 0, shadowY: -CELL / 6, shadowColor: p.outline }], ["o3", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL / 6, shadowColor: p.outline }],
          ["o2", { shadowBlur: 0.1, shadowX: -CELL / 6, shadowY: 0, shadowColor: p.outline }], ["o1", { shadowBlur: 0.1, shadowX: CELL / 6, shadowY: 0, shadowColor: p.outline }],
        ];
        if (p.finale) ctx.add({ id: P("ring"), type: "circle", parentId: "cam", x: cx - hw * 0.92, y: cy - hw * 0.92, width: hw * 1.84, height: hw * 1.84, fill: "none", stroke: "#ffffff", start: slam - 0.05,
          tracks: [ctx.trk("scale", [[slam - 0.05, 0.6], [slam + 0.37, 1.5, "easeOut"]]), ctx.trk("strokeWidth", [[slam - 0.05, 22], [slam + 0.37, 2]]), ctx.trk("opacity", [[slam - 0.05, 0.9], [slam + 0.37, 0]])] });
        let parent = "cam";
        wraps.forEach(([k, extra], i) => {
          ctx.add({ id: P(k), type: "group", parentId: parent, x: 0, y: i ? 0 : oy, width: g.DW, height: g.DH, ...extra });
          parent = P(k);
        });
        const ex = ctx.anchors.__lastExplosion;
        const src = p.from === "explosion" && ex ? ex : null;
        if (p.from === "explosion" && !src) throw new Error(`blockTitle "${p.id}" from:"explosion" needs an explosion earlier in the scene (or use from:"edges").`);
        blocks.forEach((b, i) => {
          const ta = p.at + ((b.x - minX) / Math.max(1, maxX - minX - CELL)) * 0.2 + R.range(0, 0.05), tb = ta + 0.42;
          const a = R.range(0, Math.PI * 2), d = R.range(230, 640) * Math.max(1, CELL / 30);
          const a2 = a + R.range(0.12, 0.3), d2 = d * R.range(1.02, 1.1);
          let keysX, keysY, keysR, keysS;
          const r0 = R.range(-180, 180), r1 = r0 + R.range(-400, 400);
          if (src) {
            const [rx, ry, rw, rh] = src.screen || src.region, E = src.center, t0 = src.at + 0.05, tp = src.at + 0.6;
            const sx = R.range(rx + 10, rx + rw - 40), sy = R.range(ry + 10, ry + rh - 40);
            const px = E[0] + Math.cos(a) * d * 0.95, py = E[1] + 120 + Math.sin(a) * d * 1.25;
            const qx = E[0] + Math.cos(a2) * d2 * 0.95, qy = E[1] + 120 + Math.sin(a2) * d2 * 1.25;
            const midX = lerp(qx, b.x, 0.5) + R.range(-60, 60), midY = lerp(qy, b.y, 0.5) - R.range(40, 140);
            keysX = [[t0, sx], [tp, px, "easeOut"], [ta, qx, "easeInOut"], [ta + 0.21, midX, "easeIn"], [tb, b.x, "easeOut"]];
            keysY = [[t0, sy], [tp, py, "easeOut"], [ta, qy, "easeInOut"], [ta + 0.21, midY, "easeIn"], [tb, b.y, "easeOut"]];
            keysR = [[t0, r0], [tp, r1, "easeOut"], [ta, r1 + 40, "linear"], [tb, 0, "easeOut"]];
            keysS = [[t0, 0.45], [tp, 0.85, "easeOut"], [ta, 0.85], [tb - 0.06, 1.18, "easeIn"], [tb + 0.08, 1, "easeOut"]];
          } else {
            const fx = cx + Math.cos(a) * g.DW * 0.9, fy = cy + Math.sin(a) * g.DH * 0.6;
            keysX = [[Math.max(0, ta - 0.01), fx], [tb, b.x, "easeOut"]];
            keysY = [[Math.max(0, ta - 0.01), fy], [ta + 0.21, lerp(fy, b.y, 0.6) - R.range(40, 140), "easeIn"], [tb, b.y, "easeOut"]];
            keysR = [[Math.max(0, ta - 0.01), r1], [tb, 0, "easeOut"]];
            keysS = [[Math.max(0, ta - 0.01), 0.6], [tb - 0.06, 1.18, "easeIn"], [tb + 0.08, 1, "easeOut"]];
          }
          ctx.add({ id: P(`b${i}`), type: "rect", parentId: parent, x: b.x, y: b.y - oy, width: CELL, height: CELL, radius: CELL / 10, fill: b.color, stroke: p.outline,
            strokeWidth: Math.max(2, CELL / 10), start: src ? src.at + 0.05 : Math.max(0, ta - 0.01),
            tracks: [ctx.trk("x", keysX), ctx.trk("y", keysY.map(([t, v, e]) => [t, v - oy, e])), ctx.trk("rotation", keysR), ctx.trk("scale", keysS)] });
          ctx.cue(tb, "tick", { pan: r2(clamp((b.x + CELL / 2 - cx) / Math.max(1, hw), -1, 1) * 0.8) });
        });
        if (p.finale) {
          const NORM = [[-0.9, -1.25], [0.9, -1.17], [-1.06, 0.42], [1.06, 0.25], [-0.55, 1.25], [0.57, 1.29], [0, -1.29], [1.01, 1.04], [-0.99, -0.58], [0.23, 1.31], [-0.28, -1.21], [0.74, -0.08]];
          NORM.forEach(([nx, ny], i) => {
            const x = cx + nx * hw, y = cy + ny * hh, s = (26 + (i % 3) * 8) * Math.max(1, CELL / 30), t0 = slam + 0.02 + (i % 6) * 0.09 + (i > 5 ? 0.22 : 0);
            if (t0 > ctx.dur - 0.05) return;
            const t1 = Math.min(ctx.dur, t0 + 0.42);
            ctx.add({ id: P(`tw${i}`), type: "path", parentId: "cam", x: x - s / 2, y: y - s / 2, width: s, height: s, scale: 0, start: t0, fill: i % 2 ? "#ffe81a" : "#ffffff",
              d: `M ${s / 2} 0 L ${s * 0.62} ${s * 0.38} L ${s} ${s / 2} L ${s * 0.62} ${s * 0.62} L ${s / 2} ${s} L ${s * 0.38} ${s * 0.62} L 0 ${s / 2} L ${s * 0.38} ${s * 0.38} Z`,
              tracks: [ctx.trk("scale", [[t0, 0], [t0 + 0.14, 1.2, "easeOut"], [t1, 0, "easeIn"]]), ctx.trk("rotation", [[t0, 0], [t1, 90]])] });
            ctx.cue(t0, "chime", { note: [84, 88, 91, 96, 91, 96, 100, 103][i % 8], pan: r2(Math.sin((8 + i) * 1.7) * 0.7) });
          });
          for (let i = 0; i < 16; i++) {
            const x = cx + R.range(-0.97, 0.97) * hw, y = cy + R.range(-0.83, 1.04) * hh, s = R.range(7, 14), t0 = slam + R.range(0.04, 0.52), t1 = Math.min(ctx.dur, t0 + R.range(0.35, 0.6));
            if (t0 > ctx.dur - 0.1) continue;
            ctx.add({ id: P(`bit${i}`), type: "rect", parentId: "cam", x, y, width: s, height: s, radius: 1, fill: R.pick(["#18e0ff", "#ffe81a", "#ffffff", "#ff3ff0"]), start: t0, end: t1,
              tracks: [ctx.trk("y", [[t0, y], [t1, y - R.range(110, 220), "easeOut"]]), ctx.trk("opacity", [[t0, 1], [t1, 0, "easeIn"]])] });
          }
        }
        ctx.cue(p.at - 0.45, "arpRiser", { duration: r2(slam - p.at + 0.45), bus: "music" });
        ctx.cue(p.at - 0.35, "drumFill", { duration: 0.4, bus: "music" });
        ctx.cue(p.at - 0.05, "whooshUp", { duration: r2(slam - p.at + 0.05) });
        ctx.cue(slam, "logoHit");
        ctx.duck(slam, 0.55, 0.35);
        if (ctx.dur - slam > 0.15) ctx.cue(slam + 0.05, "hum", { duration: r2(ctx.dur - slam - 0.05) });
      },
    },

    textTitle: {
      doc: "Bold system-font title (any text, \\n for lines) centred on `center` with dark outline, extrusion and glow; entrance slam|rise|pop at `at`; optional `end` with an `exit` fade. glow/outline/extrude \"none\" gives clean flat type (extrude \"#00000059\" = soft drop shadow). Emits logoHit (slam/pop) or whoosh (rise).",
      params: { id: "text", text: null, at: 0.3, end: null, exit: 0.3, center: null, fontSize: 150, weight: 900, color: "#ffffff", outline: INK, extrude: "#2a0650", glow: "#18e0ff", entrance: "slam", font: "sans" },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, [cx, cy] = p.center || [g.DW / 2, g.DH / 2];
        const lines = String(p.text).split("\n").length, h = p.fontSize * 1.1 * lines, a = p.at, ox = cx - g.DW / 2, oy = cy - g.DH / 2;
        const enter = {
          slam: [ctx.trk("scale", [[a, 2.4], [a + 0.18, 0.94, "easeIn"], [a + 0.32, 1, "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.08, 1]])],
          pop: [ctx.trk("scale", [[a, 0.2], [a + 0.35, 1, "backOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.1, 1]])],
          rise: [ctx.trk("y", [[a, oy + 140], [a + 0.5, oy, "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.3, 1]])],
        }[p.entrance];
        if (!enter) throw new Error("textTitle.entrance must be slam, pop or rise.");
        const wraps = [["glow", { shadowBlur: 40, shadowX: 0, shadowY: 0, shadowColor: noneColor(p.glow), tracks: enter }],
          ["ex", { shadowBlur: 0.1, shadowX: 0, shadowY: p.fontSize * 0.08, shadowColor: noneColor(p.extrude) }],
          ["o1", { shadowBlur: 0.1, shadowX: 4, shadowY: 4, shadowColor: noneColor(p.outline) }], ["o2", { shadowBlur: 0.1, shadowX: -4, shadowY: -4, shadowColor: noneColor(p.outline) }]];
        let parent = "cam";
        // The outer wrapper's box is centred on `center`, so slam/pop scale around the text itself.
        const life = p.end !== null ? { end: Math.min(ctx.dur, p.end), exitDuration: p.exit } : {};
        wraps.forEach(([k, extra], i) => { ctx.add({ id: P(k), type: "group", parentId: parent, x: i ? 0 : ox, y: i ? 0 : oy, width: g.DW, height: g.DH, start: a, ...(i ? {} : life), ...extra }); parent = P(k); });
        ctx.add({ id: P("t"), type: "text", parentId: parent, x: 0, y: g.DH / 2 - h / 2, width: g.DW, height: h, text: p.text, fontSize: p.fontSize, fontWeight: p.weight,
          align: "center", lineHeight: 1.1, fontFamily: p.font, fill: p.color, start: a });
        ctx.cue(p.entrance === "rise" ? a : a + 0.18, p.entrance === "rise" ? "whoosh" : "logoHit", p.entrance === "rise" ? { duration: 0.5 } : {});
      },
    },

    sparkles: {
      doc: "Twinkling 4-point stars inside `area` [x,y,w,h] (design px) from `at`, with chime cues.",
      params: { id: "sparkles", area: null, at: 0, count: 10, colors: ["#ffffff", "#ffe81a"], size: 30, spread: 1.2 },
      required: ["area"],
      build(ctx, p) {
        const R = ctx.rand(p.id), [x0, y0, w, h] = p.area;
        for (let i = 0; i < p.count; i++) {
          const x = x0 + R() * w, y = y0 + R() * h, s = p.size * R.range(0.7, 1.3), t0 = p.at + R() * p.spread, t1 = Math.min(ctx.dur, t0 + 0.42);
          if (t0 > ctx.dur - 0.05) continue;
          ctx.add({ id: `${p.id}-${i}`, type: "path", parentId: "cam", x: x - s / 2, y: y - s / 2, width: s, height: s, scale: 0, start: t0, fill: p.colors[i % p.colors.length],
            d: `M ${s / 2} 0 L ${s * 0.62} ${s * 0.38} L ${s} ${s / 2} L ${s * 0.62} ${s * 0.62} L ${s / 2} ${s} L ${s * 0.38} ${s * 0.62} L 0 ${s / 2} L ${s * 0.38} ${s * 0.38} Z`,
            tracks: [ctx.trk("scale", [[t0, 0], [t0 + 0.14, 1.2, "easeOut"], [t1, 0, "easeIn"]]), ctx.trk("rotation", [[t0, 0], [t1, 90]])] });
          ctx.cue(t0, "chime", { note: 84 + (i % 5) * 3, pan: r2(((x - x0) / Math.max(1, w)) * 1.4 - 0.7) });
        }
      },
    },

    flash: {
      doc: "Full-frame colour flash at `at` fading over `dur`.",
      params: { id: "flash", at: 0, dur: 0.3, color: "#ffffff", opacity: 0.8 },
      build(ctx, p) {
        ctx.overlay({ id: p.id, type: "rect", x: 0, y: 0, width: ctx.g.W, height: ctx.g.H, radius: 0, fill: p.color, start: p.at, end: Math.min(ctx.dur, p.at + p.dur),
          tracks: [ctx.trk("opacity", [[p.at, p.opacity], [p.at + p.dur, 0, "easeOut"]])] });
      },
    },

    mist: {
      doc: "Soft drifting gas mist behind everything (full stage, WebGL).",
      params: { id: "mist", color: "$muted", opacity: 0.3, intensity: 0.18, speed: 0.3, seed: 4 },
      build(ctx, p) {
        ctx.back({ id: p.id, type: "effect", effect: "gas", fill: p.color, intensity: p.intensity, speed: p.speed, seed: p.seed,
          x: 0, y: 0, width: ctx.g.W, height: ctx.g.H, opacity: p.opacity });
      },
    },

    device3D: {
      doc: "Original procedural 3D product behind the camera rig: kind laptop (lid opening on a damped spring, screen power-on, RGB keyboard sweep, rear vents with optional gas exhaust) or phone (upright, camera bump, buttons). center [x,y] = stage px where the device sits; size scales the 3D viewport (bigger = larger device). distance/azimuth/elevation are numbers or keys [[t,v,ease?],...] (camera orbits the device; azimuth 0 = front, 90 = right side, 180 = back). shakeAt jitters the camera on a hit. Parts for specCard/leaderLabels: laptop screen, lid, keyboard, trackpad, hinge, vents, ports, front, base; phone screen, camera, island, buttons, frame, port, back. Emits click+hum (lid), powerOn (screen), arpRiser (RGB).",
      params: { id: "hero", kind: "laptop", center: null, size: 1.3, lid: "open", openAt: 0.5, screenOn: true, rgbAt: null, exhaust: false, shakeAt: null,
        distance: 8, azimuth: 25, elevation: 14, fov: 40, light: 3.5, mirror: true,
        body: "#14161f", screen: "$accent", screenTop: "$highlight", screenLow: "$glow", trim: "$muted", keys: ["$highlight", "$accent", "$accent", "$glow", "$glow"] },
      build(ctx, p) {
        const { g } = ctx, d = ctx.dur;
        if (!["laptop", "phone"].includes(p.kind)) throw new Error("device3D.kind must be laptop or phone.");
        if (!["open", "closed", "opening"].includes(p.lid)) throw new Error("device3D.lid must be open, closed or opening.");
        const model = p.kind === "laptop" ? laptopModel(p, d) : phoneModel(p, d);
        const dist = asKeys(p.distance, d).map(([t, v, e]) => [t, clamp(v, 2, 30), e]);
        let az = asKeys(p.azimuth, d), el = asKeys(p.elevation, d), light = asKeys(p.light, d);
        if (p.shakeAt !== null && p.shakeAt < d) {
          const s = p.shakeAt, jitter = (keys, offs) => {
            const base = valueAt(keys, s), before = keys.filter((k) => k[0] < s), after = keys.filter((k) => k[0] > s + 0.35);
            return [...before, [s, base, "linear"], ...offs.map(([dt, dv]) => [s + dt, base + dv]), ...after].filter((k) => k[0] <= d);
          };
          az = jitter(az, [[0.05, 3], [0.12, -3], [0.2, 2], [0.3, -0.5]]);
          el = jitter(el, [[0.06, 2], [0.14, -1.5], [0.24, 0.8]]);
          light = jitter(light, [[0.05, 6], [0.35, 0]]);
        }
        const trk = (prop, keys) => ctx.trk(prop, keys);
        // Size the viewport, then shift it so the device's visual centre lands on `center` at mid-scene.
        const VW = Math.round(g.W * p.size), VH = Math.round(g.H * p.size), [cx, cy] = p.center || [g.W / 2, g.H / 2];
        const mid = { d: valueAt(dist, d / 2), az: valueAt(az, d / 2), el: valueAt(el, d / 2), fov: p.fov };
        const [px, py] = projectPoint(model.center, mid, [0, 0, VW, VH]);
        ctx.back({ id: p.id, type: "scene3d", x: Math.round(cx - px), y: Math.round(cy - py), width: VW, height: VH, mirror: p.mirror, ground: true, fov: p.fov,
          lightColor: "#f7fbff", lightIntensity: light[0][1], cameraDistance: dist[0][1], cameraAzimuth: az[0][1], cameraElevation: el[0][1],
          tracks: [trk("cameraDistance", dist), trk("cameraAzimuth", az), trk("cameraElevation", el), Array.isArray(p.light) || p.shakeAt !== null ? trk("lightIntensity", light) : null],
          objects: model.objects });
        ctx.anchors[p.id] = { parts: model.parts };
        if (p.kind === "laptop" && p.lid === "opening") { ctx.cue(p.openAt, "click"); ctx.cue(p.openAt + 0.05, "hum", { duration: 1.3 }); }
        if (typeof p.screenOn === "number") ctx.cue(p.screenOn, "powerOn");
        if (p.rgbAt !== null && p.kind === "laptop") ctx.cue(p.rgbAt, "arpRiser");
      },
    },

    specCard: {
      doc: "Glass feature card (Material icon + one line of text) that slides in at `at` from left|right|bottom and holds until `end` (fade). Optional connector + pulsing dot to the device: device (device3D/scene3d id) with part or point:[x,y,z], or target:[x,y] stage px. x/y/width default to a left card (landscape) or a full-width card near the bottom (portrait). Stage px. Emits a tick when the line lands.",
      params: { id: "card", text: null, icon: null, at: 0.2, end: null, x: null, y: null, width: null, from: null, device: null, part: null, point: null, target: null,
        fontSize: 42, fill: "$surface", border: "$glow", textColor: "$text", iconColor: "$glow" },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, portrait = g.H > g.W * 1.2, P = (s) => `${p.id}-${s}`, fs = p.fontSize, t0 = p.at, t1 = Math.min(ctx.dur, p.end ?? ctx.dur);
        const iconW = p.icon ? fs * 3.2 : fs * 0.8, H = Math.round(fs * 3.5);
        const W = Math.round(p.width ?? Math.min(g.W - 120, iconW + String(p.text).length * fs * 0.62 + fs));
        const x = p.x ?? (portrait ? Math.round((g.W - W) / 2) : 96), y = p.y ?? (portrait ? Math.round(g.H * 0.74) : 300);
        const from = p.from || (portrait ? "bottom" : "left");
        const life = p.end !== null ? { end: t1, exitDuration: 0.35 } : {};
        const slide = from === "bottom" ? ["y", g.H + 40, y] : ["x", from === "right" ? g.W + 40 : -W - 40, x];
        ctx.overlay({ id: P("g"), type: "group", x, y, width: W, height: H, start: t0, ...life,
          tracks: [ctx.trk(slide[0], [[t0, slide[1]], [t0 + 0.55, slide[2], "easeOut"]]), ctx.trk("opacity", [[t0, 0], [t0 + 0.3, 1]])] });
        ctx.overlay({ id: P("bg"), type: "rect", parentId: P("g"), x: 0, y: 0, width: W, height: H, radius: Math.round(fs * 0.66), fill: p.fill, opacity: 0.82,
          stroke: p.border, strokeWidth: 2, shadowBlur: 40, shadowY: 14, shadowColor: "#00000099" });
        if (p.icon) ctx.overlay({ id: P("ic"), type: "icon", parentId: P("g"), icon: p.icon, x: Math.round(fs * 0.85), y: Math.round((H - fs * 2) / 2), width: fs * 2, height: fs * 2, fill: p.iconColor });
        ctx.overlay({ id: P("tx"), type: "text", parentId: P("g"), text: p.text, x: Math.round(iconW), y: Math.round((H - fs * 1.3) / 2), width: Math.round(W - iconW - fs * 0.5), height: Math.round(fs * 1.3),
          fontSize: fs, fontWeight: 800, fill: p.textColor });
        let target = p.target;
        if (!target && p.device) { const pr = projectorFor(ctx, p.device, `specCard ${p.id}`); target = pr.at(pr.world(p), t0 + 0.6); }
        if (!target) return;
        const [tx, ty] = target, anchor = portrait ? (ty < y ? "top" : "bottom") : tx > x + W ? "right" : tx < x ? "left" : ty < y ? "top" : "bottom";
        ctx.overlay({ id: P("dot"), type: "circle", x: tx - 9, y: ty - 9, width: 18, height: 18, fill: p.border, stroke: p.textColor, strokeWidth: 2, start: t0 + 0.55, ...life,
          enter: "scale", enterDuration: 0.3, shadowBlur: 20, shadowY: 0, shadowColor: "#00000080", tracks: [ctx.trk("scale", [[t0 + 0.9, 1], [t0 + 1.3, 1.5], [t0 + 1.7, 1]], true)] });
        ctx.overlay({ id: P("ln"), type: "line", from: P("g"), to: P("dot"), fromAnchor: anchor, toAnchor: "center", curve: "bezier", stroke: p.border, strokeWidth: 2.5, particles: 3,
          start: t0 + 0.55, ...life, tracks: [ctx.trk("progress", [[t0 + 0.55, 0], [t0 + 0.95, 1, "easeOut"]])] });
        ctx.cue(t0 + 0.65, "tick", { gain: 0.7 });
      },
    },

    leaderLabels: {
      doc: "Callout labels pointing at parts of a 3D product (exploded views, anatomy, feature tours). items: [{text, part | point:[x,y,z] | target:[x,y] stage px, side?: L|R, t?}] with device = device3D/scene3d id. Landscape: two side columns with leader lines, rows follow their anchors; portrait (mode auto): numbered markers on the parts plus a numbered legend below. Labels appear from `at`, `stagger` apart; hold the camera still while they show. Emits a tick per label.",
      params: { id: "labels", device: null, items: null, at: 1, stagger: 0.22, end: null, mode: "auto", fontSize: 30, color: "$text", line: "$glow", fill: "$surface", legendY: null },
      required: ["items"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, t1 = Math.min(ctx.dur, p.end ?? ctx.dur);
        const mode = p.mode === "auto" ? (g.H > g.W * 1.2 ? "numbered" : "columns") : p.mode;
        if (!["columns", "numbered"].includes(mode)) throw new Error("leaderLabels.mode must be auto, columns or numbered.");
        const pr = p.device ? projectorFor(ctx, p.device, `leaderLabels ${p.id}`) : null, tLast = p.at + p.stagger * p.items.length + 0.5;
        const items = p.items.map((it, i) => {
          const pt = it.target || (pr ? pr.at(pr.world(it), Math.min(ctx.dur, tLast)) : null);
          if (!pt) throw new Error(`leaderLabels ${p.id}: item ${i} needs target:[x,y], or part/point with a device.`);
          return { ...it, i, pt, t: it.t ?? p.at + i * p.stagger, side: it.side || (pt[0] < g.W / 2 ? "L" : "R") };
        });
        const fs = p.fontSize, life = (t) => ({ start: t, end: t1 });
        if (mode === "columns") {
          const cols = { L: [60, Math.round(g.W * 0.21)], R: [Math.round(g.W * 0.79), g.W - 60] }, gap = fs * 2, top = 150, bottom = g.H - 120;
          for (const side of ["L", "R"]) {
            const rows = items.filter((it) => it.side === side).sort((a, b) => a.pt[1] - b.pt[1]);
            let y = top;
            rows.forEach((r) => { y = Math.max(y, Math.min(bottom, r.pt[1])); r.y = y; y += gap; });
            const over = y - gap - bottom;
            if (over > 0) rows.forEach((r) => (r.y -= over));
          }
          for (const it of items) {
            const [c0, c1] = cols[it.side], L = it.side === "L", h = Math.round(fs * 1.25);
            ctx.overlay({ id: P(`t${it.i}`), type: "text", text: it.text, x: c0, y: Math.round(it.y - h / 2), width: c1 - c0, height: h, fontSize: fs, fontWeight: 700, align: L ? "right" : "left",
              fill: it.color || p.color, ...life(it.t), enter: "fade", enterDuration: 0.35 });
            ctx.overlay({ id: P(`l${it.i}`), type: "line", x: L ? c1 + 14 : c0 - 14, y: Math.round(it.y), x2: it.pt[0], y2: it.pt[1], stroke: p.line, strokeWidth: 2, opacity: 0.85,
              ...life(it.t + 0.1), enter: "draw", enterDuration: 0.4 });
            ctx.overlay({ id: P(`d${it.i}`), type: "circle", x: it.pt[0] - 7, y: it.pt[1] - 7, width: 14, height: 14, fill: p.line, stroke: p.color, strokeWidth: 2, ...life(it.t + 0.4), enter: "scale", enterDuration: 0.25 });
            ctx.cue(it.t, "tick", { gain: 0.45 });
          }
          return;
        }
        const ordered = [...items].sort((a, b) => a.t - b.t), half = Math.ceil(ordered.length / 2);
        const legendY = p.legendY ?? Math.min(g.H - 80 - half * fs * 2.2, Math.max(...items.map((it) => it.pt[1])) + 150);
        ordered.forEach((it, k) => {
          const n = k + 1, col = n <= half ? 0 : 1, row = (n - 1) % half, colW = Math.round((g.W - 140) / 2);
          ctx.overlay({ id: P(`d${it.i}`), type: "circle", x: it.pt[0] - 19, y: it.pt[1] - 19, width: 38, height: 38, fill: p.fill, stroke: p.line, strokeWidth: 3, ...life(it.t), enter: "scale", enterDuration: 0.25 });
          ctx.overlay({ id: P(`n${it.i}`), type: "text", text: String(n), x: it.pt[0] - 19, y: it.pt[1] - 14, width: 38, height: 30, align: "center", fontSize: 24, fontWeight: 800, fill: p.color, ...life(it.t + 0.1), enter: "fade", enterDuration: 0.25 });
          ctx.overlay({ id: P(`t${it.i}`), type: "text", text: `${n}  ${it.text}`, x: 70 + col * colW, y: Math.round(legendY + row * fs * 2.2), width: colW - 20, height: Math.round(fs * 1.5),
            fontSize: Math.round(fs * 1.13), fontWeight: 700, fill: it.color || p.color, ...life(it.t), enter: "fade", enterDuration: 0.35 });
          ctx.cue(it.t, "tick", { gain: 0.45 });
        });
      },
    },

    barCompare: {
      doc: "Animated horizontal bar comparison WITHOUT invented numbers: rows [{label, values:[...]}] (one value per series), series [{label, color}], and a required `note` shown above the bars (e.g. \"Illustrative – not measured data. Higher is better.\" or a real source). Bars grow from zero from `at`, rows `stagger` apart; legend below. area [x,y,w,h] stage px (defaults fill the frame under a title). Emits ticks per row and a chime.",
      params: { id: "bars", rows: null, series: [{ label: "Before", color: "$muted" }, { label: "After", color: "$glow" }], note: null, at: 0.8, stagger: 0.35, area: null, max: null,
        fontSize: 38, labelColor: "$text", noteColor: "$highlight" },
      required: ["rows", "note"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, portrait = g.H > g.W * 1.2, fs = p.fontSize, ns = p.series.length;
        const [ax, ay, aw, ah] = p.area || (portrait ? [80, Math.round(g.H * 0.3), g.W - 160, Math.round(g.H * 0.52)] : [140, 300, g.W - 280, g.H - 440]);
        const max = p.max ?? Math.max(...p.rows.flatMap((r) => r.values), 1e-9);
        p.rows.forEach((r, i) => { if (!Array.isArray(r.values) || r.values.length !== ns) throw new Error(`barCompare ${p.id}: rows[${i}].values needs ${ns} numbers (one per series).`); });
        ctx.overlay({ id: P("note"), type: "text", text: p.note, x: ax, y: ay - fs * 2.4, width: aw, height: Math.round(fs * 2), align: "center", fontSize: Math.round(fs * 0.78), fontWeight: 600,
          fill: p.noteColor, start: Math.max(0, p.at - 0.4), enter: "fade" });
        const rowH = ah / p.rows.length, labelW = portrait ? 0 : Math.round(aw * 0.28), barX = ax + (portrait ? 0 : labelW + 20), barMax = aw - (portrait ? 0 : labelW + 20);
        const barH = Math.round(Math.min(fs * 1.25, (rowH * (portrait ? 0.55 : 0.75)) / ns - 10));
        p.rows.forEach((r, i) => {
          const y0 = Math.round(ay + i * rowH + (portrait ? fs * 1.5 : 0)), t0 = p.at + i * p.stagger;
          ctx.overlay({ id: P(`l${i}`), type: "text", text: r.label, x: ax, y: portrait ? Math.round(ay + i * rowH) : y0 + Math.round((ns * (barH + 12) - fs * 1.3) / 2), width: portrait ? aw : labelW, height: Math.round(fs * 1.3),
            fontSize: fs, fontWeight: 800, fill: p.labelColor, start: t0 - 0.2, enter: "slide" });
          r.values.forEach((v, j) => {
            const w = Math.max(2, Math.round((barMax * clamp(v / max, 0, 1)))), ts = t0 + j * 0.15;
            ctx.overlay({ id: P(`b${i}-${j}`), type: "rect", x: barX, y: y0 + j * (barH + 12), width: w, height: barH, radius: Math.round(barH / 4), fill: p.series[j].color,
              opacity: j === ns - 1 ? 1 : 0.55, start: ts, shadowBlur: j === ns - 1 ? 18 : 0, shadowY: 0, shadowColor: "#00000066",
              tracks: [ctx.trk("width", [[ts, 1], [ts + 0.9, w, "easeOut"]])] });
          });
          ctx.cue(t0 + 0.1, "tick", { gain: 0.6 });
        });
        const ly = Math.round(ay + ah + fs * 0.6);
        p.series.forEach((s, j) => {
          const lx = portrait ? ax : barX + j * Math.round(barMax / ns), lyj = portrait ? ly + j * Math.round(fs * 1.4) : ly;
          ctx.overlay({ id: P(`k${j}`), type: "rect", x: lx, y: lyj + 6, width: 34, height: 22, radius: 6, fill: s.color, opacity: j === ns - 1 ? 1 : 0.55, start: p.at - 0.2 });
          ctx.overlay({ id: P(`kt${j}`), type: "text", text: s.label, x: lx + 48, y: lyj, width: Math.round(barMax / ns) - 60, height: 36, fontSize: Math.round(fs * 0.74), fontWeight: 600, fill: p.labelColor, start: p.at - 0.2 });
        });
        ctx.cue(p.at + p.stagger * p.rows.length + 0.6, "chime", { note: 96 });
      },
    },

    ctaFinale: {
      doc: "End card: brand slams in at `at`, then tagline and call to action rise, with sparkles around the brand. Clean flat type by default with a soft `shadow` (\"none\" to remove; use a light tint on light backgrounds; flat:false = outline + glow). Positions default to brand/tagline in the top third and the CTA at the bottom (leave the middle for a device3D); override with brandAt/taglineAt/ctaAt [x,y] design px. Keep a still hold of 1.5 s after the last entrance.",
      params: { id: "end", brand: null, tagline: null, cta: null, at: 0.4, flat: true, shadow: "#00000059", brandSize: null, color: "$text", accent: "$glow", brandAt: null, taglineAt: null, ctaAt: null, sparkles: true },
      required: ["brand"],
      build(ctx, p) {
        const { g } = ctx, portrait = g.DH > g.DW * 1.2, W = g.DW, H = g.DH, tt = COMPONENTS.textTitle;
        const style = p.flat ? { glow: TRANSPARENT, outline: TRANSPARENT, extrude: noneColor(p.shadow) } : { glow: p.accent, outline: "#000000", extrude: "#000000" };
        const bs = p.brandSize ?? Math.round(Math.min(Math.min(W, H) * (portrait ? 0.17 : 0.16), (W * 0.86) / Math.max(1, String(p.brand).length * 0.68)));
        const brandAt = p.brandAt || [W / 2, Math.round(H * (portrait ? 0.16 : 0.14))], tagAt = p.taglineAt || [W / 2, Math.round(brandAt[1] + bs * 0.85)];
        const ctaAt = p.ctaAt || [W / 2, Math.round(H * (portrait ? 0.88 : 0.925))];
        tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-brand`, text: p.brand, at: p.at, entrance: "slam", fontSize: bs, weight: 800, color: p.color, center: brandAt });
        if (p.tagline) tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-tag`, text: p.tagline, at: p.at + 0.65, entrance: "rise", fontSize: Math.round(bs * 0.38), weight: 800, color: p.accent, center: tagAt });
        if (p.cta) tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-cta`, text: p.cta, at: p.at + 1.35, entrance: "rise", fontSize: Math.round(bs * 0.25), weight: 700, color: p.color, center: ctaAt });
        if (p.sparkles) COMPONENTS.sparkles.build(ctx, { ...COMPONENTS.sparkles.params, id: `${p.id}-spark`, area: [brandAt[0] - bs * 1.6, brandAt[1] - bs * 0.6, bs * 3.2, bs * 1.2],
          at: p.at + 0.1, count: 10, colors: [p.color, p.accent], size: 26 });
      },
    },

    productJar: {
      doc: "Original 3D cosmetic jar behind the camera rig: glass body, coloured fill, threaded neck and a rigid cap assembly (lid + metal lip + top inset, hinged on its back edge) on a mirror floor, slow spin, camera push-in + orbit. openAt pops the cap open with real physics (impulse, hinge spin, damped-spring settle to a hover) plus a warm glow and pop/chime sounds; open:true starts with the cap hovering. area [x,y,w,h] is a STAGE-px viewport.",
      params: { id: "jar", area: null, body: "#f2f8ff", fill: "$highlight", lid: "$accent", rim: "$muted", glow: "$highlight", thread: "#dfe8f5",
        openAt: null, open: false, distance: [7, 5.6], orbit: [-35, 20], elevation: [20, 10], mirror: true, spin: 0.25 },
      build(ctx, p) {
        const { g } = ctx, [x, y, w, h] = p.area || [0, 0, g.W, g.H], d = ctx.dur;
        const kf = (prop, k) => ctx.trk(prop, k);
        // The cap is one rigid body pivoting on its back edge (hinge at x = -1.1, the lid radius).
        const hinge = -1.1, rest = { x: hinge, y: 0.05, rotationZ: 0 }, hover = { x: hinge + 0.5, y: 0.8, rotationZ: 26 }, o = p.openAt;
        const cap = { id: "cap", geometry: "group", ...(p.open ? hover : rest) };
        // Pop: upward + spin impulse, then damped springs settle the cap into its hover pose (~13% overshoot).
        if (o !== null) cap.physics = { start: o, impulses: [{ t: o, vy: 2.4, vx: 0.6, spinZ: 70 }],
          springs: { y: { to: hover.y, k: 55, c: 8, from: o + 0.06 }, rotationZ: { to: hover.rotationZ, k: 50, c: 7.5, from: o + 0.06 }, x: { to: hover.x, k: 40, c: 8, from: o + 0.06 } } };
        else if (p.open) cap.tracks = [kf("y", [[0, hover.y], [d / 2, hover.y + 0.1], [d, hover.y]]), kf("rotationZ", [[0, hover.rotationZ], [d / 2, hover.rotationZ - 3], [d, hover.rotationZ]])];
        const objects = [
          { id: "body", geometry: "cylinder", material: "glass", color: p.body, transmission: 0.96, ior: 1.45, y: -0.775, scaleX: 2, scaleY: 1.5, scaleZ: 2, speed: p.spin },
          { id: "fill", geometry: "cylinder", material: "standard", color: p.fill, roughness: 0.15, metalness: 0.05, y: -0.835, scaleX: 1.82, scaleY: 1.32, scaleZ: 1.82, speed: p.spin },
          { id: "thread", geometry: "cylinder", material: "standard", color: p.thread, roughness: 0.45, y: -0.02, scaleX: 1.92, scaleY: 0.14, scaleZ: 1.92, speed: p.spin },
          cap,
          { id: "lid", parent: "cap", geometry: "cylinder", material: "standard", color: p.lid, roughness: 0.3, x: 1.1, y: 0.25, scaleX: 2.12, scaleY: 0.45, scaleZ: 2.12 },
          { id: "lip", parent: "cap", geometry: "cylinder", material: "liquidMetal", color: p.rim, roughness: 0.2, x: 1.1, y: 0.06, scaleX: 2.2, scaleY: 0.08, scaleZ: 2.2 },
          { id: "inset", parent: "cap", geometry: "cylinder", material: "standard", color: mix(p.lid, "#ffffff", 0.18), roughness: 0.25, x: 1.1, y: 0.515, scaleX: 1.7, scaleY: 0.02, scaleZ: 1.7 },
        ];
        if (o !== null || p.open) objects.push({ id: "glow", geometry: "sphere", material: "gas", color: p.glow, y: p.open ? 0.55 : 0.1, opacity: p.open ? 0.18 : 0,
          scaleX: p.open ? 1.3 : 0.6, scaleY: p.open ? 1.3 : 0.6, scaleZ: p.open ? 1.3 : 0.6,
          tracks: p.open ? [kf("opacity", [[0, 0.18], [d / 2, 0.12], [d, 0.18]])]
            : [kf("opacity", [[o + 0.1, 0], [o + 0.8, 0.32, "easeOut"]]), kf("y", [[o + 0.1, 0.1], [o + 1.4, 0.55, "easeOut"]]),
              ...["scaleX", "scaleY", "scaleZ"].map((s) => kf(s, [[o + 0.1, 0.6], [o + 1.1, 1.3, "easeOut"]]))] });
        ctx.back({ id: p.id, type: "scene3d", x, y, width: w, height: h, mirror: p.mirror, ground: true, lightIntensity: 4, lightColor: "#f7fbff", fov: 45,
          cameraDistance: p.distance[0], cameraAzimuth: p.orbit[0], cameraElevation: p.elevation[0],
          tracks: [kf("cameraDistance", [[0, p.distance[0]], [d, p.distance[1], "easeInOut"]]), kf("cameraAzimuth", [[0, p.orbit[0]], [d, p.orbit[1], "easeInOut"]]),
            kf("cameraElevation", [[0, p.elevation[0]], [d, p.elevation[1], "easeInOut"]])], objects });
        if (o !== null) { ctx.cue(o + 0.05, "pop"); ctx.cue(o + 0.3, "chime", { note: 91 }); ctx.cue(o + 0.5, "chime", { note: 96 }); ctx.cue(o + 0.4, "hum", { duration: 1 }); }
      },
    },
  };

  // Runner timeline for the platformer: positions are the hero group's top-left in screen px.
  function runnerPlan(p, SH) {
    const HS = 1.45, poles = p.poles.map(([cx, top], i) => ({ cx, top, ...POLE_STYLES[i % POLE_STYLES.length] }));
    if (p.jumps.length > poles.length - 1) throw new Error(`platformer needs at least ${p.jumps.length + 1} poles for ${p.jumps.length} jumps.`);
    const standY = (i) => poles[i].top - 38, segs = [], lands = [];
    const arc = (u, y0, y1, h) => lerp(y0, y1, u) - h * 4 * u * (1 - u);
    let cur = 0, tRun = p.spawn + 0.14, xRun = poles[0].cx - 20, coin = null, bonk = null, hang = null, fall = null, gone = null, impact = null;
    segs.push({ t0: p.spawn, t1: p.spawn + 0.14, f: (u) => ({ x: xRun, y: standY(0), sc: EASE.backOut(u), mode: "stand" }) });
    p.jumps.forEach((tj, k) => {
      const c = cur, xs = xRun, xe = poles[c].cx - 6, landed = k > 0;
      segs.push({ t0: tRun, t1: tj, f: (u) => ({ x: lerp(xs, xe, u), y: standY(c) + (landed ? 4 * Math.sin(Math.PI * clamp(u * 3)) : 0), mode: landed && u < 0.3 ? "land" : "run" }) });
      const n = c + 1, failing = p.fail && k === p.jumps.length - 1;
      if (!failing) {
        const rise = Math.max(0, poles[c].top - poles[n].top), air = 0.32 + rise / 1800, h = 56 + rise * 0.36, x1 = poles[n].cx - 14;
        segs.push({ t0: tj, t1: tj + air, f: (u) => ({ x: lerp(xe, x1, u), y: arc(u, standY(c), standY(n), h), mode: "air" }) });
        if (p.coin === k) coin = { t: tj + air / 2, x: (xe + x1) / 2 + 4, y: arc(0.5, standY(c), standY(n), h) - 10 };
        lands.push({ t: tj + air, x: x1, top: poles[n].top });
        cur = n; tRun = tj + air; xRun = x1;
      } else {
        const bx = poles[n].cx - poles[n].w / 2 - 40, by = poles[n].top - 20;
        bonk = tj + 0.35; hang = bonk + 0.1; fall = bonk + 0.22; gone = bonk + 0.57; impact = [bx + 32, by + 17];
        segs.push({ t0: tj, t1: bonk, f: (u) => ({ x: lerp(xe, bx, u), y: arc(u, standY(c), by, 64), mode: "air" }) });
        segs.push({ t0: bonk, t1: hang, f: (u) => { const e = EASE.easeOut(u); return { x: lerp(bx, bx - 12, e), y: lerp(by, by - 25, e), rot: -25 * e, mode: "dead" }; } });
        segs.push({ t0: hang, t1: fall, f: (u, t) => ({ x: bx - 12 + 2 * Math.sin(t * 120), y: by - 25, rot: -25, mode: "dead" }) });
        segs.push({ t0: fall, t1: gone, f: (u) => ({ x: lerp(bx - 12, bx - 18, u), y: lerp(by - 25, SH + 15, EASE.easeIn(u) * 0.85 + u * 0.15), rot: lerp(-25, -400, u), mode: "fall" }) });
      }
    });
    if (!(p.fail && p.jumps.length)) { const c = cur, x = xRun; segs.push({ t0: tRun, t1: 1e9, f: () => ({ x, y: standY(c), mode: "stand" }) }); }
    const base = (t) => {
      if (t < segs[0].t0) return { x: xRun, y: standY(0), rot: 0, sc: 0, mode: "stand" };
      const s = segs.find((q) => t >= q.t0 && t < q.t1) || segs[segs.length - 1];
      const u = s.t1 > 1e8 ? 0 : clamp((t - s.t0) / (s.t1 - s.t0));
      return { rot: 0, sc: 1, ...s.f(u, t) };
    };
    const state = (t) => { const s = base(t), sc = s.sc * HS; return { ...s, sc, y: s.y + 18 - 18 * sc }; };
    const limb = (kind, t) => {
      const m = base(t).mode, ph = Math.sin(t * 2 * Math.PI * 6), fl = Math.sin(t * 2 * Math.PI * 9);
      if (m === "run") return { legB: 35 * ph, legF: -35 * ph, armB: -40 * ph, armF: 40 * ph }[kind];
      if (m === "air") return { legB: -30, legF: 35, armB: -120, armF: 50 }[kind];
      if (m === "land") return { legB: -15, legF: 15, armB: 30, armF: -30 }[kind];
      if (m === "dead" || m === "fall") return { legB: 40 * fl, legF: -40 * fl, armB: 170 + 25 * fl, armF: -170 - 25 * fl }[kind];
      return 0;
    };
    return { poles, state, limb, lands, coin, bonk, hang, fall, gone, impact };
  }

  // ---------------- spec handling ----------------
  const SPEC_KEYS = ["spec", "name", "format", "palette", "fps", "design", "fit", "seed", "theme", "music", "bed", "sounds", "duck", "autoSound", "volume", "extensions", "scenes"];
  const SCENE_KEYS = ["id", "name", "duration", "background", "camera", "backLayers", "components", "layers"];
  // Objects may carry "@16:9": {...} overrides merged in for that format; other "@..." keys are dropped.
  function resolveVariants(v, format) {
    if (Array.isArray(v)) return v.map((x) => resolveVariants(x, format));
    if (!v || typeof v !== "object") return v;
    let out = {};
    for (const [k, x] of Object.entries(v)) if (!k.startsWith("@")) out[k] = resolveVariants(x, format);
    if (v[`@${format}`]) out = { ...out, ...resolveVariants(v[`@${format}`], format) };
    return out;
  }
  function checkKeys(o, allowed, at) {
    const bad = Object.keys(o).filter((k) => !allowed.includes(k));
    if (bad.length) throw new Error(`${at}: unknown field${bad.length > 1 ? "s" : ""} ${bad.join(", ")}. Allowed: ${allowed.join(", ")}.`);
  }
  function buildComponent(ctx, c, parent, box) {
    const def = COMPONENTS[c.use] || (Ext && typeof c.use === "string" && c.use.includes(".") ? Ext.component(c.use) : null);
    if (!def) {
      if (typeof c.use === "string" && c.use.includes("."))
        throw new Error(`Component "${c.use}" comes from the "${c.use.split(".")[0]}" extension, which is not installed (node scripts/extensions.cjs list).`);
      throw new Error(`Unknown component "${c.use}". Use ${[...Object.keys(COMPONENTS), ...(Ext ? Ext.componentNames() : [])].join(", ")}.`);
    }
    checkKeys(c, ["use", "in", ...Object.keys(def.params)], `component ${c.use}${c.id ? ` "${c.id}"` : ""}`);
    for (const r of def.required || []) if (c[r] === undefined || c[r] === null) throw new Error(`component ${c.use} requires "${r}".`);
    const p = applyPalette({ ...def.params, ...c }, ctx.g.palette);
    const children = (ctx.scene.components || []).filter((k) => k.in && k.in === p.id);
    if (def.extension) {
      ctx.models.push({ ...Ext.model(c.use, p), scene: ctx.scene.id });
      try { def.build(ctx, p, children, parent, box); } catch (e) { throw new Error(`${c.use}${p.id ? ` "${p.id}"` : ""} (extension ${def.extension}): ${e.message}`); }
    } else def.build(ctx, p, children, parent, box);
    if (c.use === "explosion") ctx.anchors.__lastExplosion = { ...ctx.anchors[p.id], screen: p.source ? ctx.anchors[p.source].screen : null };
  }

  function burstBackground(ctx, bg) {
    const { g } = ctx, P = (s) => `bg-${s}`, color = bg.color || "#ff1f8e", isDefault = color.toLowerCase() === "#ff1f8e";
    const ray = bg.rayColor || (isDefault ? "#ff4aa3" : mix(color, "#ffffff", 0.2));
    const glows = isDefault ? ["#ff5fb0", "#ff8ac6", "#ffb3da"] : [0.3, 0.5, 0.7].map((u) => mix(color, "#ffffff", u));
    const [cx, cy] = bg.center || [g.W / 2, g.H * (g.H > g.W ? 0.47 : 0.5)], par = bg.parallax ?? 0.16, spin = bg.spin ?? 6, n = bg.rays ?? 20;
    let d = "";
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
      d += `M 1300 1300 L ${r2(1300 + Math.cos(a0) * 1900)} ${r2(1300 + Math.sin(a0) * 1900)} L ${r2(1300 + Math.cos(a1) * 1900)} ${r2(1300 + Math.sin(a1) * 1900)} Z `;
    }
    const abs = (t) => ctx.offset + t;
    ctx.add({ id: P("rays"), type: "path", x: cx - 1300, y: cy - 1300, width: 2600, height: 2600, d: d.trim(), fill: ray, opacity: 0.75,
      tracks: [ctx.trk("rotation", [[0, abs(0) * spin], [ctx.dur, abs(ctx.dur) * spin, "linear"]]),
        ctx.sampled("scale", (t) => 1 + (ctx.cam(t).zoom - 1) * par, 0, ctx.dur, 60),
        ctx.sampled("x", (t) => cx - 1300 + ctx.cam(t).sx * 0.6, 0, ctx.dur, 80), ctx.sampled("y", (t) => cy - 1300 + ctx.cam(t).sy * 0.6, 0, ctx.dur, 80)] });
    [1500, 1000, 560].forEach((s, i) => ctx.add({ id: P(`glow${i}`), type: "circle", x: cx - s / 2, y: cy - s / 2, width: s, height: s, fill: glows[i], opacity: 0.35,
      tracks: [ctx.trk("scale", [[0, 1.05], [0.15, 1.0, "easeOut"], [60 / (bg.bpm || 120), 1.05, "easeIn"]], true)] }));
    const R = rng(`${g.seed}|confetti`);
    for (let i = 0; i < (bg.confetti ?? 12); i++) {
      const x = R.range(40, g.W - 40), y = R.range(-100, g.H - 20), size = R.range(14, 30), c = R.pick(["#ffe81a", "#18e0ff", "#8a3bff", "#ffffff"]);
      const vy = R.range(30, 70), vr = R.range(-90, 90), o = R.range(0.35, 0.7);
      ctx.add({ id: P(`c${i}`), type: "rect", x, y: y + vy * abs(0), width: size, height: size, radius: 3, fill: c, opacity: o,
        tracks: [ctx.trk("y", [[0, y + vy * abs(0)], [ctx.dur, y + vy * abs(ctx.dur), "linear"]]), ctx.trk("rotation", [[0, vr * abs(0)], [ctx.dur, vr * abs(ctx.dur), "linear"]])] });
    }
    return color;
  }

  function compose(input, options = {}) {
    if (!input || input.spec !== 1) throw new Error('A motion spec needs "spec": 1.');
    const format = options.format || input.format || "16:9";
    if (!FORMATS[format]) throw new Error(`format must be one of ${Object.keys(FORMATS).join(", ")}.`);
    // options.palette (the user's choice) overrides the spec's palette; tokens resolve before anything else.
    const paletteName = options.palette || input.palette;
    const palette = typeof paletteName === "object" && paletteName ? { ...PALETTES["royal-blue"], ...paletteName } : PALETTES[paletteName || "royal-blue"];
    if (!palette) throw new Error(`palette must be one of ${Object.keys(PALETTES).join(", ")} or an object of colours.`);
    const spec = applyPalette(resolveVariants(input, format), palette);
    checkKeys(spec, SPEC_KEYS, "spec");
    if (Ext) Ext.requireAll(spec.extensions);
    else if (spec.extensions && spec.extensions.length) throw new Error("This spec needs extensions, but the extension registry (src/extensions.js) is not loaded.");
    if (!Array.isArray(spec.scenes) || !spec.scenes.length) throw new Error("spec.scenes needs at least one scene.");
    const [W, H] = FORMATS[format], [DW, DH] = spec.design || FORMATS[input.format || format];
    const K = spec.fit ?? Math.min(W / DW, H / DH);
    const g = { W, H, DW, DH, K, OX: (W - DW) / 2, OY: (H - DH) / 2, fps: spec.fps || 30, seed: spec.seed ?? 1, autoSound: spec.autoSound !== false, palette, assets: {} };
    const project = { version: 1, name: spec.name || "Motion spec", width: W, height: H, fps: g.fps,
      theme: { ...Object.fromEntries(["background", "surface", "accent", "secondary", "text", "muted", "line"].map((k) => [k, palette[k]])), ...(spec.theme || {}) },
      assets: g.assets, scenes: [] };
    const cues = [], ducks = [], report = { format, scenes: [], models: [] };
    let offset = 0, themeBg = null;
    spec.scenes.forEach((sc, si) => {
      checkKeys(sc, SCENE_KEYS, `scenes[${si}]`);
      if (!sc.id || !Number.isFinite(sc.duration)) throw new Error(`scenes[${si}] needs id and duration.`);
      const ctx = makeContext(g, sc, offset);
      let background = { type: "solid", color: "#0b1020" };
      if (sc.background && sc.background.type === "burst") {
        const color = burstBackground(ctx, sc.background);
        background = { type: "solid", color };
        themeBg ??= color;
      } else if (sc.background) background = sc.background;
      // backLayers sit behind the camera rig and every component (mist, 3D products, footage).
      for (const l of sc.backLayers || []) ctx.add(l);
      ctx.add({ id: "cam", type: "group", name: "Camera rig", x: g.OX, y: g.OY, width: DW, height: DH,
        tracks: [ctx.sampled("scale", (t) => ctx.cam(t).s), ctx.sampled("x", (t) => ctx.cam(t).x), ctx.sampled("y", (t) => ctx.cam(t).y),
          ctx.sampled("rotation", (t) => ctx.cam(t).rot, 0, ctx.dur, 40)] });
      // Fast push-ins get a whoosh.
      const keys = (sc.camera?.keys || []).slice().sort((a, b) => a.t - b.t);
      for (let i = 1; i < keys.length; i++) {
        const z0 = keys.slice(0, i).reverse().find((k) => k.zoom !== undefined)?.zoom ?? 1, z1 = keys[i].zoom ?? z0;
        if (z1 - z0 >= 0.4 && keys[i].t - keys[i - 1].t <= 1.2) ctx.cue(Math.max(0, keys[i - 1].t), "whoosh", { duration: r2(keys[i].t - keys[i - 1].t + 0.05) });
      }
      for (const c of sc.components || []) if (!c.in) buildComponent(ctx, c, "cam");
      for (const l of sc.layers || []) ctx.add(l);
      const layers = [...ctx.layers, ...ctx.overlays];
      // Physics layer: scene3d objects may declare `physics`; it is simulated now and baked into tracks.
      layers.forEach((l, li) => {
        if (l.type !== "scene3d" || !Array.isArray(l.objects) || !l.objects.some((o) => o && o.physics)) return;
        try { l.objects = Physics.bakeObjects(l.objects, { fps: g.fps, duration: sc.duration }); }
        catch (e) { throw new Error(`Scene ${sc.id}, 3D layer ${l.id}: ${e.message}`); }
      });
      if (layers.length > 400) throw new Error(`Scene ${sc.id} has ${layers.length} layers (max 400). Reduce fragments/cubes/blocks.`);
      project.scenes.push({ id: sc.id, name: sc.name || sc.id, duration: sc.duration, background, layers });
      cues.push(...ctx.cues); ducks.push(...ctx.ducks);
      report.scenes.push({ id: sc.id, start: offset, duration: sc.duration, layers: layers.length, cues: ctx.cues.length });
      // Extension models used (one entry per distinct model; the approval gate checks report.models[].key).
      for (const m of ctx.models) {
        const seen = report.models.find((x) => x.key === m.key && x.id === m.id);
        if (seen) seen.scenes.push(m.scene);
        else { const { scene, ...rest } = m; report.models.push({ ...rest, scenes: [scene] }); }
      }
      offset += sc.duration;
    });
    if (themeBg) project.theme.background = themeBg;
    // Extra hand-placed cues use absolute video seconds, like a soundtrack sheet.
    for (const s of spec.sounds || []) cues.push({ ...s });
    const soundtrack = { version: 1, seed: spec.seed ?? 1, fadeOut: 0.08, cues: cues.sort((a, b) => a.time - b.time) };
    if (spec.music) soundtrack.music = spec.music;
    if (spec.bed) soundtrack.bed = spec.bed;
    ducks.push(...(spec.duck || []));
    if (ducks.length) soundtrack.duck = ducks.sort((a, b) => a.time - b.time);
    if (spec.volume !== undefined) soundtrack.volume = spec.volume;
    if (cues.length || spec.music || spec.bed) project.soundtrack = soundtrack;
    M.assertValid(project);
    report.duration = offset;
    report.cues = cues.length;
    return { project, report };
  }

  // Compact, generated reference for prompts and docs.
  function reference() {
    const fmt = (v) => JSON.stringify(v);
    return Object.entries(COMPONENTS).map(([name, d]) =>
      `- ${name}: ${d.doc}\n  params: ${Object.entries(d.params).map(([k, v]) => `${k}${(d.required || []).includes(k) ? "*" : ""}=${fmt(v)}`).join(", ")}`).join("\n");
  }
  // The whole spec language in one prompt-sized block (shared by the studio prompt, CLI and COMPOSER.md).
  // Installed extensions append their own components (names are "<extension>.<component>").
  function guide() {
    const ext = Ext && Ext.list().length ? `\nINSTALLED EXTENSIONS (one subject each; add "extensions":["<id>"] to the spec and use their components by full name. Before full development, show the user the PNG model sheet from "node scripts/extensions.cjs preview <spec>" and run "approve" only after they approve):\n${Ext.reference()}` : "";
    return baseGuide() + ext;
  }
  function baseGuide() {
    return `MOTION SPEC v1 - compact JSON that compiles to a full project with an embedded synced soundtrack.
{spec:1, name, format:"9:16"|"16:9"|"1:1"|"4:5", palette?: ${Object.keys(PALETTES).map((k) => `"${k}"`).join("|")} | {colours}, fps?:30, seed?, design?:[w,h] (default: the format's size), fit?: camera base scale,
 theme?:{background,surface,accent,secondary,text,muted,line}, extensions?:["<id>" | "<id>@^1"] (installed extensions the spec needs), music?:[{from,to,style?:${M.MUSIC_STYLES.join("|")},role?:${M.MUSIC_ROLES.join("|")},bpm?,energy?:0-1,transpose?,drums?,lead?,bass?,pad?}] (absolute s; "to" is a hard cut; no style = 8-bit chiptune; easiest: node scripts/music.cjs apply spec.json --style auto --write picks, arranges and fits it to the scenes), bed?:{name,gain?,offset?,fadeIn?,fadeOut?} (user music file next to the spec instead of music),
 sounds?:[{time,sound,gain?,pan?,duration?,note?,bus?}] (extra absolute cues), duck?:[{time,depth,length}] (extra music dips), autoSound?:true, volume?:0-1,
 scenes:[{id, name?, duration, background?: {type:"burst",color,rays?,spin?,confetti?,center?,parallax?} | engine background,
   camera?:{keys:[{t,zoom?,focus?:[x,y] design px,at?:[x,y] stage px,rotate?,ease?}], shakes:[{t,dur,amp}]},
   backLayers?: raw engine layers behind everything (mist, effect, scene3d products), components:[{use, id?, in?: device id, ...params}],
   layers?: raw engine layers on top (parentId "cam" = camera space, none = fixed stage px)}]}
Rules: write colours as palette tokens ($background $surface $accent $secondary $text $muted $line $glow $highlight) so the user's palette choice (--palette) restyles the clip without edits; hex is fine for fixed colours. Component times are scene seconds; music/sounds/duck use absolute video seconds. Components sit in a camera group ("cam") in design px; camera keys inherit missing fields and interpolate with the destination key's ease (linear|easeIn|easeOut|easeInOut|backOut). focus is the design point placed at stage point "at" with zoom. Any object may carry "@16:9" (or another format) overrides that are merged for that format, so one spec serves several aspects (for a different-shaped format also override design, e.g. "@9:16":{"design":[1080,1920]}). scene3d/effect layers must be root layers (no parentId) and ignore the camera rig: move them with their own tracks. Components emit their own sound cues (whoosh on fast push-ins); music is the only thing to time by hand. Give repeated components unique ids. Split hard cuts (e.g. an explosion) into separate scenes and redeclare persistent elements.
COMPONENTS (* required)
${reference()}
PHYSICS LAYER (scene3d objects in raw layers/backLayers): add "physics" to an object and the composer simulates it at build time and bakes keyframe tracks (deterministic):
 {"physics":{"start":s,"gravity":9.8,"drag":0,"impulses":[{"t":s,"vx","vy","vz","spinX","spinY","spinZ"}],"springs":{"y":{"to":0.8,"k":55,"c":8,"from":s},...},"floor":{"y":-1.6,"restitution":0.3,"friction":0.2}}}
 channels x y z rotationX rotationY rotationZ (degrees); springs with c < 2*sqrt(k) overshoot then settle. Rigid assemblies: {"id":"cap","geometry":"group",...pivot at the hinge, "physics":{...}} plus parts with "parent":"cap" in local coordinates, so parts never drift apart. Prefer productJar for jars and caps.`;
  }

  // Worked example (kept identical to examples/specs/game-convo.spec.json by tests).
  const EXAMPLE = {
    spec: 1, name: "GAME CONVO – arcade game intro", format: "9:16", palette: "arcade-pink", seed: 20261212, "@16:9": { fit: 0.8 },
    music: [{ from: 0.5, to: 2.85, bpm: 120 }, { from: 5.125, to: 6, bpm: 120 }],
    scenes: [
      { id: "console-game", name: "Console power-on and arcade run", duration: 3.5, background: { type: "burst", color: "$background" },
        camera: { keys: [{ t: 0, zoom: 1, rotate: -4 }, { t: 0.75, zoom: 1.75, rotate: 0, focus: [540, 730], at: [540, 820], "@16:9": { at: [960, 560] } }, { t: 3.5, zoom: 1.85, ease: "linear" }],
          shakes: [{ t: 2.85, dur: 0.22, amp: 9 }, { t: 3.36, dur: 0.2, amp: 7 }] },
        components: [{ use: "device", id: "console" }, { use: "platformer", in: "console" }] },
      { id: "explode-title", name: "Pixel explosion and GAME CONVO reveal", duration: 2.5, background: { type: "burst", color: "$background" },
        camera: { keys: [{ t: 0, zoom: 1.85, focus: [540, 730], at: [540, 820], "@16:9": { at: [960, 560] } }, { t: 0.08, zoom: 2.1, ease: "easeOut" },
          { t: 0.9, zoom: 1, focus: [540, 960], at: [540, 960], "@16:9": { at: [960, 540] } }, { t: 2.5, zoom: 1.05 }],
          shakes: [{ t: 0, dur: 0.55, amp: 42 }, { t: 1.56, dur: 0.18, amp: 9 }] },
        components: [{ use: "device", id: "console", powerOn: null, explodeAt: 0 }, { use: "explosion", at: 0, source: "console" },
          { use: "blockTitle", text: "GAME CONVO", at: 0.95, "@16:9": { maxCell: 44, maxWidth: 1500, center: [540, 960] } }] },
    ],
  };

  // Small, stable helpers for extension authors (extension API v1); extensions may also bundle their own.
  const helpers = Object.freeze({ mix, rng, lerp, clamp, EASE, r2, r4, applyPalette, layoutTitle });

  return { FORMATS, FORMAT_LABELS, PALETTES, FONT, COMPONENTS, EXAMPLE, compose, reference, guide, layoutTitle, resolveVariants, applyPalette, helpers, Extensions: Ext || null };
});
