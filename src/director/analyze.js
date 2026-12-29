/* Motion Forge director: reads a one-line brief. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../flair.js"), require("../engine.js"), require("./vocabulary.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["director/analyze"] = factory(root.MotionFlair, root.MotionForge, parts["director/vocabulary"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (F, M, { COLOURS, MOODS, expand, words, GENRES, clamp }) {
  function titleCase(s) {
    const small = new Set(["a", "an", "the", "and", "or", "of", "for", "to", "in", "on", "with", "at", "by"]);
    return s.split(/\s+/).filter(Boolean).map((w, i) =>
      /[A-Z]/.test(w.slice(1)) || /^\d/.test(w) ? w :
      i && small.has(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1)).join(" ");
  }
  function cleanPhrase(s, maxWords = 5) {
    const out = String(s).replace(/["'“”‘’()[\]]/g, "").replace(/^\s*(the|a|an|our|your|my|some)\s+/i, "")
      .replace(/\s+/g, " ").trim().split(" ").slice(0, maxWords).join(" ");
    return out ? out[0].toUpperCase() + out.slice(1) : "";
  }
  const FORMAT = "(?:motion graphics?|video|animation|animated|explainer|promo|reel|clip|teaser|trailer|ad|advert|commercial|intro|presentation|story|scene|showcase|short|film|piece|graphic)";
  function deriveTitle(brief, genre) {
    const quoted = brief.match(/["“]([^"”]{3,60})["”]/);
    if (quoted) return quoted[1].trim();
    let s = brief.split(/[.!?](?:\s|$)|\n/)[0];
    s = s.replace(/^\s*(please\s+)?(can you\s+)?(make|create|build|generate|design|produce|animate|i want|i need|give me|we need|show)\s+(me\s+|us\s+)?/i, "");
    s = s.replace(/\b\d+(?:\.\d+)?\s*-?\s*(?:seconds?|secs?|s|minutes?|mins?|scenes?|shots?|slides?)\b/gi, " ");
    const lead = new RegExp(`^.*?\\b${FORMAT}\\b\\s*(?:about|for|on|of|showing|explaining|introducing|celebrating|presenting|that shows|that explains|to explain|to show|called|named|titled)?\\s+`, "i");
    if (lead.test(s)) s = s.replace(lead, "");
    else s = s.replace(/^.*?\b(?:about|explaining|showing|introducing|celebrating|presenting)\s+/i, "");
    const colourWords = Object.keys(COLOURS).join("|");
    s = s.split(new RegExp(`[,;:]|\\s[-–—]\\s|\\b(?:with|using|in (?:a |an )?(?:[\\w-]+ ){0,2}(?:style|theme|colou?rs?|palette|tones?|look|mood)|in (?:${colourWords})\\b)\\b`, "i"))[0];
    s = s.replace(/^\s*(?:an?|the|some|our|your|my|their)\s+/i, "").replace(/\s+/g, " ").trim();
    s = s.replace(/^(?:(?:minimal|minimalist|light|dark|warm|calm|bold|neon|premium|elegant|playful|cinematic|bright|airy|pastel|cozy|cosy|moody|sleek|modern|clean)\s+)+(?:(?:look|style|feel|themed?|vibe)\s+)?/i, "") || s;
    const parts = s.split(" ").filter(Boolean).slice(0, 7);
    return parts.length ? titleCase(parts.join(" ")) : genre.label.split(" /")[0];
  }
  function parseItems(brief) {
    const m = brief.match(/(?::|\b(?:with|including|featuring|covering|steps?|agenda|ingredients|features|highlights|topics|stops)\b\s*:?)\s+([^.!?;\n]+)/i);
    if (!m) return [];
    const colourWords = Object.keys(COLOURS).join("|");
    const list = m[1].split(new RegExp(`\\bin (?:a |an )?(?:[\\w-]+ ){0,2}(?:style|theme|colou?rs?|palette|tones?|look|mood)\\b|\\bin (?:${colourWords})\\b`, "i"))[0];
    const parts = list.split(/,|;|\band\b|\bthen\b|->|→|\+|\//i).map((x) => cleanPhrase(x))
      .filter((x) => x.length >= 2 && x.length <= 40 && !/^\d+\s*(s|sec|seconds?|min|minutes?)$/i.test(x))
      .filter((x) => !/\b(colou?rs?|palette|theme|style|tone|mood)\b/i.test(x))
      .filter((x) => !/^(?:(?:very|more|soft)\s+)?(?:warm|cozy|cosy|bright|minimal|airy|pastel|calm|moody|premium|luxury|elegant|noir|dark|neon|futuristic|cinematic|playful|bold)(?:\s+(?:look|feel|vibe))?$/i.test(x))
      .filter((x) => !/^(?:(?:no|with|in)\s+)?(?:3d|glass|glassy|liquid metal|chrome|mirror|reflections?|refraction)(?:\s+(?:and|objects?|effects?))?$/i.test(x))
      .filter((x) => !new RegExp(`^(?:${Object.keys(COLOURS).join("|")})$`, "i").test(x));
    return parts.length >= 2 ? [...new Set(parts)].slice(0, 6) : [];
  }
  function parseNumbers(brief) {
    const text = brief.replace(/\b\d+(?:\.\d+)?\s*-?\s*(?:seconds?|secs?|minutes?|mins?|scenes?|shots?|slides?|fps|p)\b/gi, " ")
      .replace(/\b\d+\s*s\b/gi, " ").replace(/\b\d{3,4}\s*x\s*\d{3,4}\b/gi, " ");
    const out = [], re = /(\$|€|£)?(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:[.,]\d+)?)\s*(%|x|k|m|bn|b|\+)?(?![\w.])\s*([a-z][a-z-]*(?:\s+[a-z][a-z-]*){0,2})?/gi;
    let m;
    const LABEL_STOP = /^(a|an|the|to|of|in|on|at|by|for|and|or|with|from|into|than|is|are|was|were|be|our|your|its|their)$/i;
    const keep = (list) => list.filter((w) => w && !LABEL_STOP.test(w) && !/\d/.test(w));
    let prevEnd = 0;
    while ((m = re.exec(text)) && out.length < 4) {
      const thousands = /^\d{1,3}(,\d{3})+$/.test(m[2]), raw = thousands ? m[2].replace(/,/g, "") : m[2];
      const value = Number(raw.replace(",", "."));
      const before = text.slice(prevEnd, m.index);
      prevEnd = m.index + m[0].length - (m[4] || "").length;
      if (!Number.isFinite(value) || value > 1e12) continue;
      // Label from the words after the figure, else the words since the previous figure ("churn down to 2.1%"),
      // else the start of the clause ("revenue grew 42% to $3.5m").
      let label = keep((m[4] || "").split(/\s+/)).join(" ");
      if (!label) label = keep(before.split(/[,;:]/).pop().split(/[^A-Za-z-]+/)).slice(-2).join(" ");
      if (!label) label = keep(text.slice(0, m.index).split(/[,;:.]/).pop().split(/[^A-Za-z-]+/)).slice(0, 1).join(" ");
      label = cleanPhrase(label || "Key figure", 4);
      if (out.some((o) => o.label.toLowerCase() === label.toLowerCase())) label = cleanPhrase(`${label.split(" ")[0]} total`, 4);
      out.push({ value, prefix: m[1] || "", suffix: (m[3] || "").toUpperCase() === "X" ? "x" : (m[3] || ""), label,
        decimals: /[.,]/.test(raw) ? Math.min(2, raw.split(/[.,]/)[1].length) : 0 });
    }
    return out;
  }
  function pickTheme(brief, genre) {
    let name = genre.theme;
    for (const [re, theme] of MOODS) if (re.test(brief)) { name = theme; break; }
    // Vivid Material palettes (src/flair.js) for every genre; the light "paper" theme stays for bright/minimal briefs.
    const theme = F.PALETTES[name] ? F.tokens(name) : { ...M.THEMES[name] }, light = name === "paper";
    const found = [];
    const re = new RegExp(`\\b(${Object.keys(COLOURS).join("|")})\\b`, "gi");
    let m;
    while ((m = re.exec(brief)) && found.length < 2) if (!found.includes(m[1].toLowerCase())) found.push(m[1].toLowerCase());
    if (found[0]) theme.accent = COLOURS[found[0]][light ? 1 : 0];
    if (found[1]) theme.secondary = COLOURS[found[1]][light ? 1 : 0];
    return { name, theme, colours: found };
  }

  // Reads a short brief and infers everything a motion designer would ask about.
  function analyze(brief, opts = {}) {
    brief = String(brief || "").slice(0, 2000).trim();
    const tokens = expand(words(brief));
    let genreKey = "explainer", best = 0;
    // Generic words ("app", "launch", "review") count half so a specific subject ("security app") wins.
    const GENERIC = new Set(words("app product launch tool feature platform plan project story event review update company business guide post brand campaign class"));
    for (const [key, g] of Object.entries(GENRES)) {
      const hit = new Set(words(g.detect));
      let score = 0;
      for (const t of tokens) if (hit.has(t)) score += GENERIC.has(t) ? 0.5 : 1;
      if (score > best) { best = score; genreKey = key; }
    }
    if (opts.genre && GENRES[opts.genre]) genreKey = opts.genre;
    const genre = GENRES[genreKey], lower = brief.toLowerCase();
    const features = {
      glass: /\b(glass|crystal|transparent|refract\w*|prism)\b/.test(lower),
      metal: /\b(metal|metallic|chrome|liquid metal|mercury|steel|silver)\b/.test(lower),
      water: /\b(water|ocean|sea|wave|waves|lake|river|liquid|rain)\b/.test(lower),
      gas: /\b(gas|smoke|steam|mist|fog|cloud|clouds|vapou?r)\b/.test(lower),
      mirror: /\b(reflect\w*|mirror\w*)\b/.test(lower),
      threeD: /\b(3d|three-?d|model|object|render|product shot)\b/.test(lower),
      no3D: /\b(no 3d|without 3d|flat|2d only)\b/.test(lower),
    };
    const numbers = parseNumbers(brief);
    let items = parseItems(brief);
    const itemsFromBrief = items.length > 0;
    if (!items.length) items = genre.items.slice();
    const sec = brief.match(/(\d+(?:\.\d+)?)\s*-?\s*(?:seconds?|secs?|s)\b/i),
      min = brief.match(/(\d+(?:\.\d+)?)\s*-?\s*(?:minutes?|mins?)\b/i),
      scenesAsked = brief.match(/(\d+)\s*-?\s*(?:scenes?|shots?|slides?|beats?|parts?)\b/i);
    let duration = sec ? Number(sec[1]) : min ? Number(min[1]) * 60 : 0;
    let count = scenesAsked ? clamp(Number(scenesAsked[1]), 2, 10) : 0;
    let beats = genre.beats.filter((b) => (b !== "stats" || numbers.length) && (b !== "hero3d" || !features.no3D));
    if ((features.threeD || features.glass || features.metal || features.water || features.gas || features.mirror) &&
        !features.no3D && !beats.includes("hero3d")) beats.splice(beats.length - 1, 0, "hero3d");
    if (numbers.length && !beats.includes("stats")) beats.splice(Math.min(2, beats.length - 1), 0, "stats");
    if (!count) count = duration ? clamp(Math.round(duration / 6), 2, 8) : beats.length;
    if (!duration) duration = count * 6;
    duration = clamp(duration, 6, 600);
    if (beats.length > count) {
      const middle = beats.slice(1, -1);
      // Keep requested features and real numbers when trimming the beat sheet.
      const keep = middle.filter((b) => (b === "hero3d" && (features.threeD || features.glass || features.metal || features.water || features.gas)) || (b === "stats" && numbers.length));
      const rest = middle.filter((b) => !keep.includes(b));
      const chosen = new Set([...keep, ...rest].slice(0, Math.max(0, count - 2)));
      beats = count >= 2 ? ["hook", ...middle.filter((b) => chosen.has(b)), "closing"] : ["hook"];
    }
    const pool = ["cards", "flow", "steps", "quote"];
    for (let i = 0; beats.length < count; i++) beats.splice(beats.length - 1, 0, pool[i % pool.length]);
    const sceneDuration = clamp(Math.round((duration / count) * 10) / 10, 3, 60);
    const title = deriveTitle(brief, genre);
    const { name: themeName, theme, colours } = pickTheme(brief, genre);
    const quote = (brief.match(/["“]([^"”]{12,140})["”]/g) || []).map((q) => q.slice(1, -1)).find((q) => q !== title);
    return {
      brief, genre: genreKey, genreLabel: genre.label, title, items, itemsFromBrief, numbers, features,
      duration: Math.round(sceneDuration * count * 10) / 10, sceneDuration, beats, themeName, theme, colours,
      quote: quote || "", keywords: [...tokens].slice(0, 40),
    };
  }

  return { analyze };
});
