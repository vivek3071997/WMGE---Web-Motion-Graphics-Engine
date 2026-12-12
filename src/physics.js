/* Motion Forge physics - MIT. Deterministic rigid-body motion baked into keyframes at compile time.
   A body has position (x, y, z) and rotation (rotationX/Y/Z, degrees) channels. Forces:
   gravity on y, timed impulses (velocity / spin kicks), damped springs that pull a channel to a target
   from a given time, linear drag, and an optional floor with restitution and friction.
   Integration is fixed-step semi-implicit Euler (no randomness, no accumulated state across renders),
   so the same input always yields the same tracks. Works in Node and the browser. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MotionPhysics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const CHANNELS = ["x", "y", "z", "rotationX", "rotationY", "rotationZ"];
  const KICK = { vx: "x", vy: "y", vz: "z", spinX: "rotationX", spinY: "rotationY", spinZ: "rotationZ" };
  const PHYSICS_KEYS = ["start", "end", "gravity", "drag", "impulses", "springs", "floor"];
  const r3 = (v) => Math.round(v * 1000) / 1000;

  function validatePhysics(p, at = "physics") {
    const errors = [], fail = (k, m) => errors.push(`${at}${k}: ${m}`);
    const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
    const num = (v, k, lo = -1e4, hi = 1e4) => { if (v !== undefined && (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)) fail(k, `expected a number from ${lo} to ${hi}`); };
    if (!isObj(p)) return [`${at}: expected an object`];
    for (const k of Object.keys(p)) if (!PHYSICS_KEYS.includes(k)) fail(`.${k}`, `unknown field; use ${PHYSICS_KEYS.join(", ")}`);
    num(p.start, ".start", 0, 600); num(p.end, ".end", 0, 600); num(p.gravity, ".gravity", -100, 100); num(p.drag, ".drag", 0, 50);
    (p.impulses || []).forEach((imp, i) => {
      if (!isObj(imp)) return fail(`.impulses[${i}]`, "expected an object");
      for (const k of Object.keys(imp)) if (k !== "t" && !KICK[k]) fail(`.impulses[${i}].${k}`, `unknown field; use t, ${Object.keys(KICK).join(", ")}`);
      num(imp.t, `.impulses[${i}].t`, 0, 600);
    });
    if (p.springs !== undefined) {
      if (!isObj(p.springs)) fail(".springs", "expected {channel: {to, k?, c?, from?}}");
      else for (const [ch, s] of Object.entries(p.springs)) {
        if (!CHANNELS.includes(ch)) fail(`.springs.${ch}`, `unknown channel; use ${CHANNELS.join(", ")}`);
        else if (!isObj(s) || typeof s.to !== "number") fail(`.springs.${ch}`, "needs a numeric to");
        else { for (const k of Object.keys(s)) if (!["to", "k", "c", "from"].includes(k)) fail(`.springs.${ch}.${k}`, "use to, k, c, from"); num(s.k, `.springs.${ch}.k`, 0, 1e4); num(s.c, `.springs.${ch}.c`, 0, 1e3); }
      }
    }
    if (p.floor !== undefined) {
      if (!isObj(p.floor) || typeof p.floor.y !== "number") fail(".floor", "needs a numeric y");
      else { num(p.floor.restitution, ".floor.restitution", 0, 1); num(p.floor.friction, ".floor.friction", 0, 1); }
    }
    return errors;
  }

  /* Simulates one body. initial: {x,y,z,rotationX,...}; returns { tracks: [{property, keyframes}], state(t) }.
     Channels that never move produce no track. Times are scene seconds; keys are frame-aligned. */
  function simulate(physics, initial, { fps = 30, duration }) {
    const errors = validatePhysics(physics);
    if (errors.length) throw new Error(errors.join("\n"));
    const start = physics.start ?? Math.min(...(physics.impulses || []).map((i) => i.t ?? 0), ...Object.values(physics.springs || {}).map((s) => s.from ?? 0), 0);
    const end = Math.min(duration, physics.end ?? duration);
    const g = physics.gravity ?? 0, drag = physics.drag ?? 0, floor = physics.floor;
    const pos = Object.fromEntries(CHANNELS.map((c) => [c, initial[c] ?? 0])), vel = Object.fromEntries(CHANNELS.map((c) => [c, 0]));
    const impulses = [...(physics.impulses || [])].sort((a, b) => (a.t ?? 0) - (b.t ?? 0)), springs = Object.entries(physics.springs || {});
    const sub = 8, dt = 1 / fps / sub, samples = {};
    for (const c of CHANNELS) samples[c] = [];
    let next = 0;
    const f0 = Math.ceil(start * fps - 1e-9), f1 = Math.floor(end * fps + 1e-9);
    for (let f = f0; f <= f1; f++) {
      const t = f / fps;
      for (const c of CHANNELS) samples[c].push([t, pos[c]]);
      for (let s = 0; s < sub; s++) {
        const now = t + s * dt;
        while (next < impulses.length && (impulses[next].t ?? start) <= now + 1e-9) {
          for (const [k, c] of Object.entries(KICK)) if (impulses[next][k] !== undefined) vel[c] += impulses[next][k];
          next++;
        }
        const acc = Object.fromEntries(CHANNELS.map((c) => [c, -drag * vel[c]]));
        acc.y -= g;
        for (const [c, sp] of springs) if (now >= (sp.from ?? start)) {
          acc[c] += (sp.k ?? 40) * (sp.to - pos[c]) - (sp.c ?? 8) * vel[c];
          if (c === "y") acc.y += g; // a spring holding height also carries the body's weight
        }
        for (const c of CHANNELS) { vel[c] += acc[c] * dt; pos[c] += vel[c] * dt; }
        if (floor && pos.y < floor.y) {
          pos.y = floor.y;
          if (vel.y < 0) vel.y = -vel.y * (floor.restitution ?? 0.3);
          const keep = 1 - (floor.friction ?? 0.2);
          for (const c of ["x", "z", "rotationX", "rotationY", "rotationZ"]) vel[c] *= keep;
        }
      }
    }
    const tracks = [];
    for (const c of CHANNELS) {
      const pts = samples[c];
      if (!pts.length || pts.every(([, v]) => Math.abs(v - pts[0][1]) < 1e-4)) continue;
      // At most 100 keys per track (engine limit); the last sample is always kept.
      const step = Math.max(1, Math.ceil((pts.length - 1) / 99)), keys = [];
      for (let i = 0; i < pts.length; i += step) keys.push(pts[i]);
      if (keys[keys.length - 1] !== pts[pts.length - 1]) keys.push(pts[pts.length - 1]);
      tracks.push({ property: c, keyframes: keys.map(([time, value], i) => ({ time: Math.round(time * 10000) / 10000, value: r3(value), ...(i ? { easing: "linear" } : {}) })) });
    }
    return { tracks };
  }

  // Replaces `physics` on scene3d objects with baked tracks (other tracks on those objects are kept).
  function bakeObjects(objects, { fps, duration }) {
    return objects.map((o) => {
      if (!o.physics) return o;
      const { physics, ...rest } = o;
      const baked = simulate(physics, o, { fps, duration }).tracks;
      const owned = new Set(baked.map((t) => t.property));
      return { ...rest, tracks: [...(o.tracks || []).filter((t) => !owned.has(t.property)), ...baked] };
    });
  }

  return { CHANNELS, simulate, bakeObjects, validatePhysics };
});
