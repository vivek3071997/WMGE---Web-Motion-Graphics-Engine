/* Motion Forge composer: projects 3D points to stage pixels, matching src/three-renderer.js. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../engine.js"), require("./math.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/project-3d"] = factory(root.MotionForge, parts["composer/math"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (M, { lerp, EASE }) {
  // ---------------- 3D helpers (match src/three-renderer.js: the camera orbits and looks at the origin) ----------------
  const TRANSPARENT = "#00000000";
  const noneColor = (c) => (c === "none" || c === false ? TRANSPARENT : c);
  function projectPoint([px, py, pz], { d, az, el, fov }, [vx, vy, vw, vh]) {
    const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
    const C = [d * Math.cos(E) * Math.sin(A), d * Math.sin(E), d * Math.cos(E) * Math.cos(A)];
    const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
    const f = norm(sub([0, 0, 0], C)), rt = norm(cross(f, [0, 1, 0])), up = cross(rt, f), v = sub([px, py, pz], C);
    const t = Math.tan((fov * Math.PI) / 360), zc = Math.max(1e-3, dot(v, f));
    return [Math.round(vx + ((dot(v, rt) / (zc * t * (vw / vh)) + 1) / 2) * vw), Math.round(vy + ((1 - dot(v, up) / (zc * t)) / 2) * vh)];
  }
  function cameraAt(layer, t) {
    const v = (prop, def) => { const tr = (layer.tracks || []).find((k) => k && k.property === prop); return tr ? M.trackValue(tr, t, {}) : layer[prop] ?? def; };
    return { d: v("cameraDistance", 6), az: v("cameraAzimuth", 25), el: v("cameraElevation", 15), fov: v("fov", 45) };
  }
  // Projects world points (or named device parts) of a scene3d layer declared earlier in the scene to stage pixels.
  function projectorFor(ctx, id, owner) {
    const layer = ctx.layers.find((l) => l.id === id && l.type === "scene3d");
    if (!layer) throw new Error(`${owner}: device "${id}" must be a device3D component or a scene3d backLayer declared earlier in this scene.`);
    const parts = ctx.anchors[id]?.parts || {};
    const world = (item) => {
      if (item.part !== undefined && item.part !== null) {
        if (!parts[item.part]) throw new Error(`${owner}: unknown part "${item.part}" of ${id}. Use ${Object.keys(parts).join(", ") || "point:[x,y,z] world coordinates"}.`);
        return parts[item.part];
      }
      return item.point;
    };
    return { parts, world, at: (pt, t) => projectPoint(pt, cameraAt(layer, t), [layer.x || 0, layer.y || 0, layer.width, layer.height]) };
  }
  // number -> constant; [[t, v, ease?], ...] -> keys.
  const asKeys = (v, dur) => (Array.isArray(v) ? v : [[0, v], [dur, v]]);
  const valueAt = (keys, t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      return lerp(v0, v1, (EASE[e] || EASE.easeInOut)((t - t0) / Math.max(1e-6, t1 - t0)));
    }
    return keys[keys.length - 1][1];
  };

  return { TRANSPARENT, noneColor, projectPoint, cameraAt, projectorFor, asKeys, valueAt };
});
