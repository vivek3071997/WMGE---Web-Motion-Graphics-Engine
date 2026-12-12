/* Motion Forge flair - MIT. Deterministic "creative finish" layers for 2D scenes: vivid Material palettes,
   aurora light, beams, sparkles, neon glow and physics-driven particles (bursts, bouncing drops, springs,
   fireflies, pendulums). Physics motion is integrated by MotionPhysics.simulate and baked into ordinary
   keyframe tracks, so projects stay plain, editable version-1 JSON. Works in Node and the browser. */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./physics.js") : root.MotionPhysics);
  if (node) module.exports = api;
  else root.MotionFlair = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (P) {
  "use strict";
  // Vivid palettes built from the Material A-series accents; seven tokens plus a spectrum for particles.
  const PALETTES = {
    electric: { label: "Electric violet", background: "#0a0520", surface: "#1e1452", accent: "#e040fb", secondary: "#00e5ff", text: "#ffffff", muted: "#bdb4ec", line: "#3d2f8a",
      spectrum: ["#e040fb", "#7c4dff", "#00e5ff", "#ff4081", "#ffd740"] },
    dusk: { label: "Aurora dusk", background: "#0c0f38", surface: "#1d2a78", accent: "#ffab40", secondary: "#64ffda", text: "#fff8f0", muted: "#bcc6f2", line: "#3a4fa8",
      spectrum: ["#ffab40", "#ff6e40", "#64ffda", "#b388ff", "#ffd740"] },
    paprika: { label: "Paprika pop", background: "#2b0d12", surface: "#4d1a22", accent: "#ffab40", secondary: "#b2ff59", text: "#fff3e0", muted: "#ffccbc", line: "#863a35",
      spectrum: ["#ff5252", "#ffab40", "#ffd740", "#b2ff59", "#ff80ab"] },
    ultraviolet: { label: "Ultraviolet studio", background: "#120a2e", surface: "#2a1b62", accent: "#ff4081", secondary: "#18ffff", text: "#ffffff", muted: "#c9c0f2", line: "#4c3ca0",
      spectrum: ["#ff4081", "#18ffff", "#7c4dff", "#ffd740", "#69f0ae"] },
    blockparty: { label: "Block party", background: "#1d0a2e", surface: "#3e1a5c", accent: "#ffd740", secondary: "#69f0ae", text: "#fff8e1", muted: "#f8bbd0", line: "#6d2c84",
      spectrum: ["#ffd740", "#ff4081", "#69f0ae", "#40c4ff", "#ff6e40"] },
    cyberteal: { label: "Cyber teal", background: "#03121f", surface: "#0b2a44", accent: "#00e5ff", secondary: "#ffab40", text: "#f1fbff", muted: "#9cc3d9", line: "#1c4d70",
      spectrum: ["#00e5ff", "#ffab40", "#ff4081", "#b388ff", "#76ff03"] },
    candy: { label: "Candy pop", background: "#14072b", surface: "#2c1460", accent: "#ff4081", secondary: "#ffd740", text: "#ffffff", muted: "#d1c4e9", line: "#4a2c8a",
      spectrum: ["#ff4081", "#ffd740", "#00e5ff", "#69f0ae", "#e040fb"] },
  };
  const tokens = (name) => { const { label, spectrum, ...t } = PALETTES[name]; return t; };

  function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const r2 = (v) => Math.round(v * 100) / 100;
  // Keys are rounded to 0.01 s and kept strictly increasing (the engine rejects duplicate times).
  const kf = (pairs, easing = "easeInOut") => {
    const out = [];
    for (const [time, value, e] of pairs) {
      const t = r2(time);
      if (out.length && t <= out[out.length - 1].time) continue;
      out.push({ time: t, value, ...(out.length ? { easing: e || easing } : {}) });
    }
    return out;
  };
  const track = (property, pairs, easing, loop = false) => ({ property, loop, keyframes: kf(pairs, easing) });
  function ids(prefix) { let n = 0; return (p) => `${prefix}-${p}-${++n}`; }
  const glow = (layer, color = "$accent", blur = 24) => Object.assign(layer, { shadowBlur: blur, shadowX: 0, shadowY: 0, shadowColor: color });
  const fadeTrack = (t0, t1, peak = 1, fin = 0.25, fout = 0.6) =>
    track("opacity", [[t0, 0], [t0 + fin, peak], [Math.max(t0 + fin, t1 - fout), peak], [t1, 0]], "linear");

  // Bakes a 2D body in pixels. Physics runs in "up" units (height above a floor), so screen y = floorY - h.
  // px per simulation unit: at least 25, raised for strong gravity so it stays inside the solver's ±100 range.
  const UNIT = 25;
  function sim2d({ x, y, floorY, t0, end, fps, vx = 0, vy = 0, spin = 0, gravity = 1800, drag = 0, restitution = 0.45, friction = 0.25, springs }) {
    const u = Math.max(UNIT, Math.abs(gravity) / 90);
    const base = floorY ?? 0, physics = { start: t0, end, gravity: gravity / u, drag, impulses: [{ t: t0, vx: vx / u, vy: -vy / u, spinZ: spin }] };
    if (floorY !== undefined) physics.floor = { y: 0, restitution, friction };
    if (springs) physics.springs = Object.fromEntries(Object.entries(springs).map(([c, s]) => [c, c === "y" ? { ...s, to: (base - s.to) / u } : c === "x" ? { ...s, to: s.to / u } : s]));
    const out = P.simulate(physics, { x: x / u, y: (base - y) / u }, { fps, duration: end }).tracks;
    return out.map((t) => ({
      property: t.property === "rotationZ" ? "rotation" : t.property, loop: false,
      keyframes: t.keyframes.map((k) => ({ ...k, value: Math.round((t.property === "x" ? k.value * u : t.property === "y" ? base - k.value * u : k.value) * 10) / 10 })),
    })).filter((t) => ["x", "y", "rotation"].includes(t.property));
  }

  // Large soft light pools that drift and breathe behind everything.
  function aurora({ d, w = 1600, h = 900, colors = ["$accent", "$secondary"], count = 3, opacity = 0.16, seed = 1, prefix = "aurora" }) {
    const id = ids(prefix), rand = rng(seed), out = [];
    for (let i = 0; i < count; i++) {
      const size = Math.round(520 + rand() * 420), x = Math.round(-200 + rand() * (w - 200)), y = Math.round(-220 + rand() * (h - 250));
      const dx = Math.round(80 + rand() * 140) * (i % 2 ? -1 : 1), dy = Math.round(40 + rand() * 80) * (i % 3 ? 1 : -1);
      const c = colors[i % colors.length];
      out.push({ id: id("pool"), type: "circle", name: "Aurora light", x, y, width: size, height: Math.round(size * 0.72), fill: c,
        opacity, enter: "fade", enterDuration: 1.2, shadowBlur: 100, shadowX: 0, shadowY: 0, shadowColor: c,
        tracks: [track("x", [[0, x], [d, x + dx]], "easeInOut"), track("y", [[0, y], [d, y + dy]], "easeInOut"),
          track("scale", [[0, 0.92], [d / 2, 1.08], [d, 0.95]], "easeInOut")] });
    }
    return out;
  }

  // Light beams fanning from an origin; each slowly sweeps.
  function beams({ d, x = 800, y = -60, count = 5, length = 1300, width = 70, colors = ["$accent", "$secondary"], opacity = 0.07, spread = 70, seed = 2, prefix = "beam" }) {
    const id = ids(prefix), rand = rng(seed), out = [];
    for (let i = 0; i < count; i++) {
      const a = -spread / 2 + (spread * i) / Math.max(1, count - 1), sway = 4 + rand() * 6, c = colors[i % colors.length];
      // A beam is a tall box centred on the origin so it rotates about the light source.
      out.push({ id: id("ray"), type: "rect", name: "Light beam", x: Math.round(x - width / 2), y: Math.round(y - length), width, height: length * 2, radius: width / 2,
        fill: c, opacity, enter: "fade", enterDuration: 1, rotation: a,
        tracks: [track("rotation", [[0, a - sway], [d / 2, a + sway], [d, a - sway]], "easeInOut"), track("opacity", [[0, opacity * 0.5], [d / 2, opacity], [d, opacity * 0.6]])] });
    }
    return out;
  }

  // Twinkling four-point sparkles (two crossed bars) with staggered pulses.
  function sparkles({ d, count = 10, box = { x: 80, y: 120, width: 1440, height: 640 }, colors = ["$text", "$accent", "$secondary"], size = 16, seed = 3, prefix = "spark", start = 0 }) {
    const id = ids(prefix), rand = rng(seed), out = [];
    for (let i = 0; i < count; i++) {
      const s = Math.round(size * (0.6 + rand() * 0.9)), x = Math.round(box.x + rand() * box.width), y = Math.round(box.y + rand() * box.height);
      const c = colors[i % colors.length], t = start + rand() * Math.max(0.1, d - start - 1), p = 0.9 + rand() * 0.8;
      const pulse = [[0, 0.2], [t, 0.2], [Math.min(d, t + p / 2), 1.25], [Math.min(d, t + p), 0.2], [d, 0.2]].filter((k, j, a) => !j || k[0] > a[j - 1][0]);
      for (const rot of [0, 90]) out.push(glow({ id: id("bar"), type: "rect", name: "Sparkle", x: x - s / 2, y: y - s / 10, width: s, height: Math.max(2, Math.round(s / 5)),
        radius: s / 10, fill: c, rotation: rot + 45 * (i % 2), opacity: 0.95, enter: "none", start,
        tracks: [track("scale", pulse, "easeInOut")] }, c, 10));
    }
    return out;
  }

  // Ballistic burst: confetti, sparks or dots launched from (x, y), falling under gravity and bouncing on floorY.
  function burst({ x, y, t0 = 0, d, fps = 30, count = 24, colors = ["$accent", "$secondary"], speed = [500, 1100], angle = [-160, -20],
    gravity = 1800, drag = 0, floorY, restitution = 0.42, shape = "confetti", size = [8, 16], seed = 4, prefix = "burst", fade = 0.8, life, glowBlur = 0 }) {
    const id = ids(prefix), rand = rng(seed), out = [];
    for (let i = 0; i < count; i++) {
      const a = ((angle[0] + rand() * (angle[1] - angle[0])) * Math.PI) / 180, v = speed[0] + rand() * (speed[1] - speed[0]);
      const s = Math.round(size[0] + rand() * (size[1] - size[0])), c = colors[i % colors.length];
      const end = Math.min(d, life ? t0 + life * (0.75 + rand() * 0.5) : d);
      // Simulate only the active ~3.5 s so every frame is kept (≤100 keys) and bounces stay crisp; then it rests.
      const tracks = sim2d({ x: x - s / 2, y: y - s / 2, floorY: floorY === undefined ? undefined : floorY - s, t0, end: Math.min(end, t0 + 3.3), fps,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: shape === "confetti" ? (rand() - 0.5) * 900 : 0, gravity, drag, restitution });
      tracks.push(fadeTrack(t0, end, 1, 0.08, fade));
      const w = shape === "confetti" ? s : s, h = shape === "confetti" ? Math.max(4, Math.round(s * 0.45)) : s;
      const layer = { id: id(shape), type: shape === "confetti" ? "rect" : "circle", name: shape === "spark" ? "Spark" : shape === "confetti" ? "Confetti" : "Particle",
        x: x - s / 2, y: y - s / 2, width: w, height: h, fill: c, ...(shape === "confetti" ? { radius: 2 } : {}), start: t0, end, enter: "none", tracks };
      out.push(glowBlur ? glow(layer, c, glowBlur) : layer);
    }
    return out;
  }

  // Bodies dropped from above that land on floorY and bounce to rest (restitution), staggered in time.
  // `spin` tumbles them (deg/s); `upright` adds a rotation spring so they always come to rest level.
  function drops({ items, floorY, t0 = 0, d, fps = 30, gap = 0.18, gravity = 2200, restitution = 0.5, height = 520, seed = 5, spin = 60, upright = false }) {
    const rand = rng(seed);
    return items.map((layer, i) => {
      const t = t0 + i * gap, x = layer.x, h = layer.height || 0;
      const tracks = sim2d({ x, y: floorY - h - height - rand() * 80, floorY: floorY - h, t0: t, end: Math.min(d, t + 3.2), fps, vx: 0, vy: 0, spin: (rand() - 0.5) * spin, gravity, restitution, friction: 0.5,
        springs: upright ? { rotationZ: { to: layer.rotation || 0, k: 45, c: 5, from: t } } : undefined })
        .filter((k) => k.property !== "x");
      return { ...layer, start: Math.max(layer.start ?? 0, t), enter: "none", tracks: [...(layer.tracks || []).filter((k) => !tracks.some((b) => b.property === k.property)), ...tracks] };
    });
  }

  // Damped spring from `from` to the layer's resting value (overshoot then settle).
  function spring(layer, { property = "scale", from, to, t0 = 0, d, fps = 30, k = 170, c = 11 }) {
    const rest = to ?? (property === "scale" ? layer.scale ?? 1 : layer[property]);
    const sim = P.simulate({ start: t0, end: d, springs: { z: { to: rest, k, c, from: t0 } } }, { z: from }, { fps, duration: d }).tracks[0];
    const keys = sim ? sim.keyframes.filter((key) => key.time <= t0 + 2.2 || key === sim.keyframes[sim.keyframes.length - 1]) : [];
    const tr = { property, loop: false, keyframes: keys.map((key, i) => ({ time: key.time, value: Math.round(key.value * 1000) / 1000, ...(i ? { easing: "linear" } : {}) })) };
    return { ...layer, tracks: [...(layer.tracks || []).filter((x) => x.property !== property), tr] };
  }

  // Damped pendulum on rotation (degrees), e.g. a hanging sign, lantern or swinging card.
  function pendulum(layer, { amp = 14, period = 1.6, damping = 0.45, t0 = 0, d, rest = layer.rotation || 0 }) {
    const n = Math.min(99, Math.ceil((d - t0) * 12)), keys = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((d - t0) * i) / n, u = t - t0;
      keys.push({ time: r2(t), value: Math.round((rest + amp * Math.exp(-damping * u) * Math.cos((2 * Math.PI * u) / period)) * 100) / 100, ...(i ? { easing: "linear" } : {}) });
    }
    return { ...layer, tracks: [...(layer.tracks || []).filter((x) => x.property !== "rotation"), { property: "rotation", loop: false, keyframes: keys }] };
  }

  // Fireflies: soft glowing dots that wander around anchors on springs, nudged by seeded impulses.
  function fireflies({ d, fps = 30, count = 14, box = { x: 80, y: 160, width: 1440, height: 560 }, colors = ["$accent", "$secondary"], size = [5, 10], seed = 6, prefix = "firefly" }) {
    const id = ids(prefix), rand = rng(seed), out = [];
    for (let i = 0; i < count; i++) {
      const x = box.x + rand() * box.width, y = box.y + rand() * box.height, s = Math.round(size[0] + rand() * (size[1] - size[0])), c = colors[i % colors.length];
      const impulses = [];
      for (let t = rand() * 0.6; t < d; t += 0.7 + rand() * 0.9) impulses.push({ t: r2(t), vx: (rand() - 0.5) * 7, vy: (rand() - 0.5) * 7 });
      const sim = P.simulate({ start: 0, end: d, drag: 0.6, impulses, springs: { x: { to: x / UNIT, k: 3, c: 1.2 }, y: { to: y / UNIT, k: 3, c: 1.2 } } },
        { x: x / UNIT, y: y / UNIT }, { fps, duration: d }).tracks
        .map((t) => ({ property: t.property, loop: false, keyframes: t.keyframes.map((k) => ({ ...k, value: Math.round(k.value * UNIT * 10) / 10 })) }));
      const blink = 1 + rand() * 1.5, o = rand() * blink;
      const op = [[0, 0.15]];
      for (let t = o; t < d; t += blink) op.push([t, 0.95], [Math.min(d, t + blink / 2), 0.25]);
      out.push(glow({ id: id("fly"), type: "circle", name: "Firefly", x: Math.round(x), y: Math.round(y), width: s, height: s, fill: c, enter: "none",
        tracks: [...sim, track("opacity", op.filter((k, j, a) => !j || k[0] > a[j - 1][0]).slice(0, 99), "easeInOut")] }, c, 14));
    }
    return out;
  }

  // Concentric shock rings that expand and fade from a point at time t0 (impacts, logo slams).
  function shockwave({ x, y, t0 = 0, d, count = 3, size = 900, color = "$accent", prefix = "ring", strokeWidth = 4 }) {
    const id = ids(prefix);
    return Array.from({ length: count }, (_, i) => t0 + i * 0.14).filter((t) => t < d - 0.1).map((t, i) => {
      const end = Math.min(d, t + 1.1);
      return glow({ id: id("wave"), type: "circle", name: "Shock ring", x: x - size / 2, y: y - size / 2, width: size, height: size, fill: "none", stroke: color,
        strokeWidth, start: t, end, enter: "none", scale: 0.05,
        tracks: [track("scale", [[t, 0.05], [end, 1 - i * 0.18]], "easeOut"), track("opacity", [[t, 0.9], [end, 0]], "easeIn")] }, color, 18);
    });
  }

  return { PALETTES, tokens, rng, glow, aurora, beams, sparkles, burst, drops, spring, pendulum, fireflies, shockwave, sim2d };
});
