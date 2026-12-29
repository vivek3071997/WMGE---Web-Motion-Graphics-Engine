/* Motion Forge Smart Director - MIT. Turns a one-line brief into a complete, valid project plus an
   illustration depth plan, and plans depth for existing projects. Pure and deterministic; no DOM or network.
   This file is the public API; the parts live in src/director/. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./engine.js"),
      require("./director/vocabulary.js"),
      require("./director/analyze.js"),
      require("./director/scenes.js"),
      require("./director/library.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    root.MotionDirector = factory(
      root.MotionForge,
      parts["director/vocabulary"],
      parts["director/analyze"],
      parts["director/scenes"],
      parts["director/library"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (M, { W, H, round, expand, words, GENRES, clamp, CHAPTERS }, { analyze }, { buildScene, fit }, { rank, weightsFor, entryOf, label, suggest }) {
  // Builds a complete project and an illustration plan (filenames only) from a short brief.
  function build(brief, opts = {}) {
    const a = analyze(brief, opts), used = new Set(), plan = [], scenes = [];
    a.beats.forEach((beat, i) => {
      const built = buildScene(beat, i, a, opts);
      scenes.push(built.scene);
      for (const slot of built.slots) {
        const best = rank(opts.library, weightsFor(a, slot.words), used)[0];
        if (!best) continue;
        used.add(best.key);
        const p = { scene: built.scene.id, library: best.e.library, file: best.e.file, ...slot.box, start: slot.start || 0 };
        if (slot.layer === "back") Object.assign(p, { layer: "back", index: built.backIndex, opacity: slot.opacity ?? 0.16, distant: true });
        else if (slot.layer === "mid") Object.assign(p, { layer: "mid", index: built.scene.layers.length - (i ? 6 : 5), motion: slot.motion });
        else Object.assign(p, { motion: slot.motion, index: built.scene.layers.length - (i ? 6 : 5) });
        plan.push(p);
      }
    });
    const project = { version: 1, name: a.title, width: W, height: H, fps: 30, theme: a.theme, assets: {}, scenes };
    M.assertValid(project);
    return { project, plan, analysis: a };
  }

  // Plans illustration depth for any existing project: front placements in free space, otherwise faded back plates.
  function depthPlan(project, library, opts = {}) {
    const plan = [], used = new Set(), Wp = project.width, Hp = project.height;
    const area = (r) => Math.max(0, r.width) * Math.max(0, r.height);
    const overlap = (p, q) => Math.max(0, Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x)) *
      Math.max(0, Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y));
    const candidates = [[0.58, 0.22, 0.36, 0.62], [0.06, 0.28, 0.34, 0.56], [0.66, 0.48, 0.28, 0.36], [0.06, 0.5, 0.28, 0.36],
      [0.36, 0.5, 0.28, 0.36], [0.68, 0.14, 0.24, 0.3], [0.38, 0.2, 0.26, 0.3]]
      .map(([x, y, w, h]) => ({ x: round(x * Wp), y: round(y * Hp), width: round(w * Wp), height: round(h * Hp) }));
    const base = `${project.name} ${opts.brief || ""}`;
    const a = analyze(base);
    for (const s of project.scenes) {
      const roots = s.layers.filter((l) => !l.parentId && !l.hidden);
      if (!opts.force && roots.some((l) => l.type === "image" && (project.assets[l.asset]?.credit || "").length)) continue;
      const occupied = roots.filter((l) => l.type !== "line" && Number.isFinite(l.width) && Number.isFinite(l.height) &&
        area(l) < 0.5 * Wp * Hp && !(l.type === "circle" && (l.opacity ?? 1) < 0.2) && !(l.type === "rect" && (l.width < 8 || l.height < 8)))
        .map((l) => ({ x: l.x || 0, y: l.y || 0, width: l.width, height: l.height }));
      const text = s.layers.filter((l) => l.type === "text").map((l) => l.text).join(" ");
      const weights = weightsFor({ ...a, keywords: [...expand([...words(s.name), ...words(text), ...words(opts.brief)])] }, "");
      let best = rank(library, weights, used)[0], loose = false;
      if (!best) {
        // Nothing matches by keyword: any unused file still works as a faded background plate.
        const e = (library || []).map(entryOf).find((x) => /\.svg$/i.test(x.file) && !used.has(`${x.library}/${x.file}`)) ||
          (library || []).map(entryOf).find((x) => /\.(png|jpe?g|webp)$/i.test(x.file) && !used.has(`${x.library}/${x.file}`));
        if (e) { best = { e, key: `${e.library}/${e.file}` }; loose = true; }
      }
      if (!best) continue;
      used.add(best.key);
      let free = null, freeScore = Infinity;
      for (const c of candidates) {
        const hit = occupied.reduce((sum, r) => sum + overlap(c, r), 0) / area(c);
        if (hit < freeScore) { freeScore = hit; free = c; }
      }
      const backIndex = s.layers.findIndex((l) => !(["effect", "video"].includes(l.type) || area(l) >= 0.5 * Wp * Hp || (l.type === "circle" && (l.opacity ?? 1) < 0.2)));
      if (freeScore <= 0.04 && !loose) plan.push({ scene: s.id, library: best.e.library, file: best.e.file, ...free, motion: "float", start: Math.min(0.4, s.duration / 4) });
      else plan.push({ scene: s.id, library: best.e.library, file: best.e.file, ...candidates[0], layer: "back", distant: true,
        opacity: 0.16, index: Math.max(0, backIndex), start: 0 });
    }
    return plan;
  }

  // A production brief for any LLM: beats, copy, layout, motion, materials and illustration choices.
  function expandBrief(brief, opts = {}) {
    const { analysis: a, plan } = build(brief, opts), g = GENRES[a.genre];
    const lines = [
      `Genre: ${a.genreLabel}. Working title: "${a.title}". Total ${a.duration}s in ${a.beats.length} scenes of ${a.sceneDuration}s, 1600x900 at 30 fps.`,
      `Art direction: ${a.themeName} theme${a.colours.length ? ` with ${a.colours.join(" and ")} accents` : ""}; layered depth (breathing aurora light, spring-wandering glow motes and light beams${g.atmosphere === "steam" ? ", rising steam" : g.atmosphere === "mist" ? ", drifting mist" : ""}; midground illustrations with float and ground shadows; foreground type with neon glow); physics finish (spring-loaded cards and nodes, bouncing step dots, spark and confetti bursts with gravity and floor bounce, shock rings); one accent transition wipe between scenes.`,
      `Key items: ${a.items.join(", ")}${a.itemsFromBrief ? "" : " (genre defaults; replace with real ones if known)"}.`,
      a.numbers.length ? `Figures supplied by the user (use exactly, never invent others): ${a.numbers.map((n) => `${n.prefix}${n.value}${n.suffix} ${n.label}`).join("; ")}.` : "No figures supplied: do not invent statistics.",
      "Beat sheet:",
      ...a.beats.map((beat, i) => {
        const p = plan.filter((q) => q.scene === `scene-${i + 1}`).map((q) => `${label(q.file)} (${q.layer || "front"})`);
        const what = { hook: `title "${a.title}" with underline draw, tagline and item chips; hero illustration right with halo and floating ${g.symbols.slice(0, 3).join("/")} symbols`,
          cards: `heading "${g.cards}"; ${Math.min(4, Math.max(3, a.items.length))} staggered glass cards with icons; illustration right`,
          flow: `heading "${g.flow}"; ${clamp(a.items.length, 3, 4)} nodes joined by drawn bezier connectors with travelling particles; illustration above the flow`,
          hero3d: `heading "${g.hero}"; 3D stage with ${g.model.map((o) => `${o.material} ${o.geometry}`).join(", ")}${g.mirror ? ", planar mirror" : ""}; slow camera orbit`,
          stats: `heading "${g.stats}"; counters roll up to the supplied figures${a.numbers.length > 1 ? " with a comparison chart" : ""}`,
          steps: `heading "${g.steps}"; numbered timeline that draws down, each step checks off`,
          quote: "serif quote card with reactions rising past it",
          closing: `call to action "${g.cta}" with pulsing button "${g.button}"; illustration plus two faded side plates` }[beat];
        return `${i + 1}. ${CHAPTERS[beat]} (${a.sceneDuration}s): ${what}.${p.length ? ` Illustrations: ${p.join(", ")}.` : ""}`;
      }),
      "Quality bar: every scene has background, midground and foreground; staggered entrances 0.2-0.5s apart; nothing static for more than 2s; a readable hold of at least 1.5s after the last entrance; text stays inside 5% safe margins and never sits under illustrations.",
    ];
    return { text: lines.join("\n"), analysis: a, plan };
  }

  return { GENRES, CHAPTERS, analyze, build, depthPlan, expandBrief, suggest, label, fit, words };
});
