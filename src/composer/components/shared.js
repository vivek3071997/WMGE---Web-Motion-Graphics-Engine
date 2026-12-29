/* Motion Forge composer components: colours shared by several components. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/shared"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const POLE_STYLES = [
    { w: 44, c: "#18e0ff", cap: "#9ff6ff", sh: "#0b98c2" }, { w: 40, c: "#ffd21f", cap: "#fff1a0", sh: "#c79600" },
    { w: 36, c: "#39ff7a", cap: "#b5ffcc", sh: "#17b049" }, { w: 40, c: "#ff8a1f", cap: "#ffd0a0", sh: "#c45d00" },
    { w: 44, c: "#c86bff", cap: "#ecc8ff", sh: "#8a2bd6" },
  ];
  const INK = "#1b0336";

  return { POLE_STYLES, INK };
});
