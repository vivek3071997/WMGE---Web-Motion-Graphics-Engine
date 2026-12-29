/* Motion Forge composer - MIT. Compiles a compact, data-only motion spec into a complete
   project with an embedded, synchronised soundtrack. Works in Node and the browser.
   A spec names high-level components (camera, burst background, device, platformer,
   explosion, block title, 3D laptop/phone, feature cards, callout labels, bars, end card, ...);
   each expands into dozens of keyframed layers and emits
   its own sound cues, so an agent writes ~2 KB instead of ~400 KB of project JSON.
   This file is the public API; the parts live in src/composer/. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./extensions.js"),
      require("./composer/formats.js"),
      require("./composer/math.js"),
      require("./composer/block-font.js"),
      require("./composer/components.js"),
      require("./composer/compile.js"),
      require("./composer/guide.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    root.MotionComposer = factory(
      root.MotionForgeExtensions,
      parts["composer/formats"],
      parts["composer/math"],
      parts["composer/block-font"],
      parts["composer/components"],
      parts["composer/compile"],
      parts["composer/guide"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Ext, { applyPalette, FORMATS, FORMAT_LABELS, PALETTES }, { mix, rng, lerp, clamp, EASE, r2, r4 }, { layoutTitle, FONT }, { COMPONENTS }, { compose, resolveVariants }, { EXAMPLE, reference, guide }) {
  // Small, stable helpers for extension authors (extension API v1); extensions may also bundle their own.
  const helpers = Object.freeze({ mix, rng, lerp, clamp, EASE, r2, r4, applyPalette, layoutTitle });

  return { FORMATS, FORMAT_LABELS, PALETTES, FONT, COMPONENTS, EXAMPLE, compose, reference, guide, layoutTitle, resolveVariants, applyPalette, helpers, Extensions: Ext || null };
});
