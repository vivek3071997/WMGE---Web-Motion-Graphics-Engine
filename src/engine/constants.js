/* Motion Forge engine: the names, ranges and defaults that projects may use. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/constants"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const VERSION = "1.1.0";
  // "group" is an invisible pivot: objects with parent:<group id> move, rotate and scale with it (rigid assemblies, hinges).
  const GEOMETRIES = ["box", "sphere", "torus", "knot", "cone", "cylinder", "plane", "group"];
  const MATERIALS = ["standard", "glass", "water", "liquidMetal", "gas"];
  const EFFECTS = ["gas", "water", "liquidMetal", "glass"];
  const MATERIAL_DEFAULTS = {
    standard: { color: "#8d9bff", roughness: 0.55, metalness: 0.05, transmission: 0, ior: 1.5 },
    glass: { color: "#d8e6ff", roughness: 0.04, metalness: 0, transmission: 0.96, ior: 1.5 },
    water: { color: "#79d9ff", roughness: 0.08, metalness: 0.12, transmission: 0.82, ior: 1.33 },
    liquidMetal: { color: "#c5d0df", roughness: 0.16, metalness: 0.92, transmission: 0, ior: 1.5 },
    gas: { color: "#9da8ff", roughness: 0.48, metalness: 0, transmission: 0, ior: 1.2 },
  };
  const OBJECT_RANGES = {
    x: [-50, 50], y: [-50, 50], z: [-50, 50],
    rotationX: [-36000, 36000], rotationY: [-36000, 36000], rotationZ: [-36000, 36000],
    scaleX: [0.01, 50], scaleY: [0.01, 50], scaleZ: [0.01, 50],
    roughness: [0, 1], metalness: [0, 1], transmission: [0, 1],
    ior: [1, 2.5], amplitude: [0, 1], frequency: [0.1, 20], opacity: [0, 1],
  };
  const TYPES = [
    "text",
    "rect",
    "circle",
    "icon",
    "image",
    "line",
    "path",
    "counter",
    "chart",
    "group",
    "symbol",
    "scene3d",
    "effect",
    "video",
  ];
  const THEMES = {
    midnight: {
      background: "#0b1020",
      surface: "#182237",
      accent: "#8d9bff",
      secondary: "#56e0cf",
      text: "#f4f6ff",
      muted: "#91a0b8",
      line: "#34445e",
    },
    graphite: {
      background: "#101214",
      surface: "#23272c",
      accent: "#c4f56b",
      secondary: "#f8bb79",
      text: "#f5f5ef",
      muted: "#a1aaa9",
      line: "#41484b",
    },
    paper: {
      background: "#f0efe9",
      surface: "#ffffff",
      accent: "#4459d4",
      secondary: "#087e78",
      text: "#182033",
      muted: "#667086",
      line: "#c9cddd",
    },
    ember: {
      background: "#190f18",
      surface: "#332031",
      accent: "#ff9c72",
      secondary: "#e6a2ff",
      text: "#fff2ec",
      muted: "#bca0b5",
      line: "#62415a",
    },
    ocean: {
      background: "#041c2a",
      surface: "#0d3342",
      accent: "#42d2ff",
      secondary: "#b0e879",
      text: "#edfbff",
      muted: "#8eb5c5",
      line: "#255468",
    },
  };
  const EASINGS = {
    linear: (t) => t,
    easeIn: (t) => t * t * t,
    easeOut: (t) => 1 - Math.pow(1 - t, 3),
    easeInOut: (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    backOut: (t) =>
      1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
    step: (t) => (t < 1 ? 0 : 1),
  };
  const NUM_PROPS = [
    "x",
    "y",
    "width",
    "height",
    "rotation",
    "scale",
    "opacity",
    "fontSize",
    "strokeWidth",
    "radius",
    "progress",
    "shadowBlur",
    "shadowX",
    "shadowY",
    "intensity",
    "speed",
    "cameraDistance",
    "cameraAzimuth",
    "cameraElevation",
    "fov",
    "lightIntensity",
    "letterSpacing",
    "dashOffset",
  ];
  const COLOR_PROPS = ["fill", "stroke"];
  const COMMON = [
    "id",
    "type",
    "name",
    "x",
    "y",
    "width",
    "height",
    "rotation",
    "scale",
    "opacity",
    "fill",
    "stroke",
    "strokeWidth",
    "radius",
    "start",
    "end",
    "enter",
    "enterDuration",
    "exitDuration",
    "tracks",
    "parentId",
    "hidden",
    "shadowBlur",
    "shadowX",
    "shadowY",
    "shadowColor",
    "clipTo",
  ];
  // Layer types whose outline can be used as a clipping mask (clipTo) and that accept pixel dashes.
  const CLIP_TYPES = ["rect", "circle", "path"];
  const FONT_FAMILIES = ["sans", "mono", "serif"];
  const SPECIFIC = {
    text: [
      "text",
      "fontSize",
      "fontWeight",
      "align",
      "lineHeight",
      "fontFamily",
      "letterSpacing",
      "wrap",
    ],
    rect: ["dash", "dashOffset"],
    circle: ["dash", "dashOffset"],
    icon: ["icon"],
    image: ["asset", "fit"],
    line: [
      "from",
      "to",
      "fromAnchor",
      "toAnchor",
      "x2",
      "y2",
      "curve",
      "arrow",
      "particles",
      "dash",
      "dashOffset",
      "progress",
    ],
    path: ["d", "progress", "dash", "dashOffset"],
    counter: [
      "valueFrom",
      "valueTo",
      "decimals",
      "prefix",
      "suffix",
      "fontSize",
      "fontWeight",
      "align",
      "fontFamily",
      "letterSpacing",
    ],
    chart: [
      "values",
      "labels",
      "colors",
      "maxValue",
      "barGap",
      "fontSize",
      "fontFamily",
      "progress",
    ],
    group: [],
    symbol: ["symbol"],
    scene3d: ["objects", "cameraDistance", "cameraAzimuth", "cameraElevation", "fov", "lightIntensity", "lightColor", "mirror", "ground"],
    effect: ["effect", "intensity", "speed", "seed"],
    video: ["asset", "fit", "trim", "playbackRate", "loop"],
  };
  // Soundtracks are data only: timed preset cues and arranged music sections, synthesised by src/soundtrack.js.
  const SOUNDS = [
    "whoosh", "whooshUp", "powerOn", "gameStart", "pop", "jump", "land", "coin", "bonk", "failNotes",
    "fall", "glitch", "explosion", "tick", "logoHit", "chime", "hum", "arpRiser", "drumFill",
    "kick", "snare", "hat", "click",
  ];
  // Music styles (src/soundtrack.js) and arrangement roles (src/music.js chooses them per scene).
  const MUSIC_STYLES = [
    "chiptune", "cinematic-tech", "synthwave", "epic-trailer", "corporate-uplift", "lofi-chill",
    "ambient-calm", "edm-drop", "hiphop-trap", "acoustic-warm", "data-minimal",
  ];
  const MUSIC_ROLES = ["intro", "build", "main", "drop", "break", "outro"];

  return {
    VERSION, GEOMETRIES, MATERIALS, EFFECTS, MATERIAL_DEFAULTS, OBJECT_RANGES, TYPES, THEMES, EASINGS,
    NUM_PROPS, COLOR_PROPS, COMMON, CLIP_TYPES, FONT_FAMILIES, SPECIFIC, SOUNDS, MUSIC_STYLES, MUSIC_ROLES,
  };
});
