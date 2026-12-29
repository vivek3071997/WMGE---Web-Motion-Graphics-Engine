/* Motion Forge soundtrack: stereo reverb. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/reverb"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Freeverb-style stereo reverb (8 damped combs + 4 all-passes per channel).
  const reverb = (x, SR, spread, size = 0.84, damp = 0.25) => {
    const sc = SR / 44100, y = new Float64Array(x.length);
    for (const c of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
      const D = Math.round((c + spread) * sc), buf = new Float64Array(D);
      let j = 0, f = 0;
      for (let i = 0; i < x.length; i++) { const o = buf[j]; f = o * (1 - damp) + f * damp; buf[j] = x[i] * 0.015 + f * size; y[i] += o; if (++j >= D) j = 0; }
    }
    for (const a of [556, 441, 341, 225]) {
      const D = Math.round((a + spread) * sc), buf = new Float64Array(D);
      let j = 0;
      for (let i = 0; i < y.length; i++) { const b = buf[j], v = y[i]; buf[j] = v + b * 0.5; y[i] = b - v; if (++j >= D) j = 0; }
    }
    return y;
  };

  return { reverb };
});
