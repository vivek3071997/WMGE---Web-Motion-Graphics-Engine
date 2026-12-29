/* Motion Forge engine - MIT. Pure, deterministic SVG renderer; no DOM or network required.
   This file is the public API; the parts live in src/engine/. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./generated/elements.js"),
      require("./generated/icons.js"),
      require("./engine/constants.js"),
      require("./engine/values.js"),
      require("./engine/validate-soundtrack.js"),
      require("./engine/validate.js"),
      require("./engine/sample.js"),
      require("./engine/geometry.js"),
      require("./engine/text.js"),
      require("./engine/render-svg.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    root.MotionForge = factory(
      root.MotionElements,
      root.MotionIcons,
      parts["engine/constants"],
      parts["engine/values"],
      parts["engine/validate-soundtrack"],
      parts["engine/validate"],
      parts["engine/sample"],
      parts["engine/geometry"],
      parts["engine/text"],
      parts["engine/render-svg"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (elements, icons, {
    VERSION, TYPES, THEMES, EASINGS, GEOMETRIES, MATERIALS, MATERIAL_DEFAULTS, EFFECTS, OBJECT_RANGES,
    NUM_PROPS, SOUNDS, MUSIC_STYLES, MUSIC_ROLES, FONT_FAMILIES, CLIP_TYPES,
  }, { clone, color, esc }, { validateSoundtrack }, { validate, assertValid }, { sample, sampleObject, trackValue }, { matrix }, { measureText, wrapText }, { renderSVG }) {


  return {
    VERSION,
    TYPES,
    THEMES,
    EASINGS,
    GEOMETRIES,
    MATERIALS,
    MATERIAL_DEFAULTS,
    EFFECTS,
    OBJECT_RANGES,
    NUM_PROPS,
    elements,
    icons,
    clone,
    validate,
    validateSoundtrack,
    SOUNDS,
    MUSIC_STYLES,
    MUSIC_ROLES,
    assertValid,
    renderSVG,
    sample,
    sampleObject,
    measureText,
    wrapText,
    FONT_FAMILIES,
    CLIP_TYPES,
    trackValue,
    color,
    esc,
    matrix,
  };
});
