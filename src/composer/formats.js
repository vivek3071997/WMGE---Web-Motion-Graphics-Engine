/* Motion Forge composer: output formats and colour palettes. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/formats"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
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

  return { FORMATS, FORMAT_LABELS, PALETTES, applyPalette };
});
