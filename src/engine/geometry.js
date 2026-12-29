/* Motion Forge engine: 2D transform matrices. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/geometry"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const mul = (a, b) => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  function matrix(l) {
    const a = (l.rotation * Math.PI) / 180,
      c = Math.cos(a) * l.scale,
      s = Math.sin(a) * l.scale,
      cx = l.width / 2,
      cy = l.height / 2;
    return [
      c,
      s,
      -s,
      c,
      l.x + cx - c * cx + s * cy,
      l.y + cy - s * cx - c * cy,
    ];
  }
  const invert = (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    if (!det) return null;
    return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det,
      (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
  };
  const point = (m, x, y) => ({
    x: m[0] * x + m[2] * y + m[4],
    y: m[1] * x + m[3] * y + m[5],
  });

  return { mul, matrix, invert, point };
});
