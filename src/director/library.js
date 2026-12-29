/* Motion Forge director: matches local illustrations to a story. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./vocabulary.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["director/library"] = factory(parts["director/vocabulary"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ words, GENRES, expand }) {
  function label(file) {
    const base = String(file).replace(/\.(svg|png|jpe?g|webp)$/i, "").replace(/ \(\d+\)$/, "");
    return /^undraw_/i.test(base)
      ? base.replace(/^undraw_/i, "").replace(/_[a-z0-9]{4}$/i, "").replace(/-/g, " ")
      : base.replace(/[-_]+/g, " ").trim();
  }
  const entryOf = (e) => (typeof e === "string" ? { library: "undraw", file: e } : { library: e.library || "undraw", file: e.file });
  // Scores library entries against weighted words; distinctive matches beat long generic names.
  function rank(library, weights, used = new Set()) {
    const scored = [];
    for (const raw of library || []) {
      const e = entryOf(raw), key = `${e.library}/${e.file}`;
      if (used.has(key) || !/\.(svg|png|jpe?g|webp)$/i.test(e.file)) continue;
      const toks = [...new Set(words(label(e.file)))];
      let score = 0;
      for (const t of toks) {
        if (weights.has(t)) score += weights.get(t);
        else for (const [w, v] of weights) if (t.length >= 4 && w.length >= 4 && (t.startsWith(w) || w.startsWith(t))) { score += v / 2; break; }
      }
      if (score > 0) scored.push({ e, key, score: score / (1 + 0.12 * toks.length) });
    }
    return scored.sort((x, y) => y.score - x.score || x.e.file.localeCompare(y.e.file));
  }
  function weightsFor(a, slotWords) {
    const map = new Map(), add = (list, v) => { for (const t of list) map.set(t, Math.max(map.get(t) || 0, v)); };
    add(words(GENRES[a.genre].illus), 1.5);
    add(words(slotWords), 2.5);
    add(a.keywords || [], 3);
    return map;
  }
  function suggest(library, query, n = 12) {
    const toks = [...expand(words(query))], map = new Map(toks.map((t) => [t, 3]));
    return rank(library, map).slice(0, n).map((r) => ({ ...r.e, label: label(r.e.file), score: Math.round(r.score * 100) / 100 }));
  }

  return { label, entryOf, rank, weightsFor, suggest };
});
