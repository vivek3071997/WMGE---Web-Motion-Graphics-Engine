/* Motion Forge composer: compiles a motion spec into a project with synced sound. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../extensions.js"),
      require("../physics.js"),
      require("../engine.js"),
      require("./formats.js"),
      require("./math.js"),
      require("./context.js"),
      require("./components.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/compile"] = factory(
      root.MotionForgeExtensions,
      root.MotionPhysics,
      root.MotionForge,
      parts["composer/formats"],
      parts["composer/math"],
      parts["composer/context"],
      parts["composer/components"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Ext, Physics, M, { applyPalette, FORMATS, PALETTES }, { mix, r2, rng }, { makeContext }, { COMPONENTS }) {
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
      ctx.build = (component, parent, box) => buildComponent(ctx, component, parent, box);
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

  return { resolveVariants, compose };
});
