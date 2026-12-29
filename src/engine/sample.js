/* Motion Forge engine: keyframes and entrances, sampled at an exact time. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./constants.js"), require("./values.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/sample"] = factory(parts["engine/constants"], parts["engine/values"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ EASINGS, MATERIAL_DEFAULTS }, { color, clamp }) {
  function rgb(c) {
    c = c.replace("#", "");
    if (c.length === 3)
      c = c
        .split("")
        .map((x) => x + x)
        .join("");
    if (c.length === 6) c += "ff";
    return [0, 2, 4, 6].map((i) => parseInt(c.slice(i, i + 2), 16));
  }
  function mix(a, b, t, theme) {
    if (typeof a === "number") return a + (b - a) * t;
    const aa = rgb(color(a, theme)),
      bb = rgb(color(b, theme));
    return (
      "#" +
      aa
        .map((v, i) =>
          Math.round(v + (bb[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  function trackValue(tr, t, theme) {
    const ks = tr.keyframes,
      first = ks[0],
      last = ks.at(-1);
    if (tr.loop && t > last.time)
      t = first.time + ((t - first.time) % (last.time - first.time));
    if (t <= first.time) return first.value;
    if (t >= last.time) return last.value;
    let i = 1;
    while (ks[i].time < t) i++;
    const a = ks[i - 1],
      b = ks[i];
    return mix(
      a.value,
      b.value,
      EASINGS[b.easing || "easeInOut"]((t - a.time) / (b.time - a.time)),
      theme,
    );
  }
  function sample(layer, t, scene, theme) {
    const l = {
      x: 0,
      y: 0,
      width: 180,
      height: 100,
      rotation: 0,
      scale: 1,
      opacity: 1,
      fill: "$accent",
      stroke: "none",
      strokeWidth: 2,
      start: 0,
      end: scene.duration,
      enter: "fade",
      enterDuration: 0.6,
      exitDuration: 0,
      radius: 20,
      fontSize: layer.type === "chart" ? 20 : 40,
      shadowBlur: 0,
      shadowX: 0,
      shadowY: 10,
      ...(layer.type === "scene3d" ? {
        cameraDistance: 6, cameraAzimuth: 25, cameraElevation: 15, fov: 45, lightIntensity: 3,
      } : {}),
      ...(layer.type === "effect" ? { intensity: 0.25, speed: 0.5 } : {}),
      ...layer,
    };
    for (const tr of l.tracks || []) l[tr.property] = trackValue(tr, t, theme);
    const u = clamp((t - l.start) / (l.enterDuration || 0.00001)),
      v = EASINGS.easeOut(u);
    l.progress = l.progress ?? v;
    if (t < l.start || t > l.end || l.hidden) l.opacity = 0;
    else if (l.enter !== "none") l.opacity *= v;
    if (l.exitDuration) l.opacity *= clamp((l.end - t) / l.exitDuration);
    if (l.enter === "rise") l.y += 32 * (1 - v);
    if (l.enter === "slide") l.x -= 60 * (1 - v);
    if (l.enter === "scale") l.scale *= 0.8 + 0.2 * v;
    return l;
  }
  function sampleObject(object, t, theme) {
    const sampled = {
      x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0,
      scaleX: 1, scaleY: 1, scaleZ: 1,
      roughness: 0.25, metalness: 0, transmission: 0, ior: 1.5,
      amplitude: 0.15, frequency: 2, opacity: 1,
      ...(MATERIAL_DEFAULTS[object.material] || MATERIAL_DEFAULTS.standard), ...object,
    };
    for (const track of object.tracks || [])
      sampled[track.property] = trackValue(track, t, theme);
    return sampled;
  }

  return { trackValue, sample, sampleObject };
});
