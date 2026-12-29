/* Motion Forge composer components: sparkles, flash and mist. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../math.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/atmosphere"] = factory(parts["composer/math"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ r2 }) {
  const ATMOSPHERE = {
    sparkles: {
      doc: "Twinkling 4-point stars inside `area` [x,y,w,h] (design px) from `at`, with chime cues.",
      params: { id: "sparkles", area: null, at: 0, count: 10, colors: ["#ffffff", "#ffe81a"], size: 30, spread: 1.2 },
      required: ["area"],
      build(ctx, p) {
        const R = ctx.rand(p.id), [x0, y0, w, h] = p.area;
        for (let i = 0; i < p.count; i++) {
          const x = x0 + R() * w, y = y0 + R() * h, s = p.size * R.range(0.7, 1.3), t0 = p.at + R() * p.spread, t1 = Math.min(ctx.dur, t0 + 0.42);
          if (t0 > ctx.dur - 0.05) continue;
          ctx.add({ id: `${p.id}-${i}`, type: "path", parentId: "cam", x: x - s / 2, y: y - s / 2, width: s, height: s, scale: 0, start: t0, fill: p.colors[i % p.colors.length],
            d: `M ${s / 2} 0 L ${s * 0.62} ${s * 0.38} L ${s} ${s / 2} L ${s * 0.62} ${s * 0.62} L ${s / 2} ${s} L ${s * 0.38} ${s * 0.62} L 0 ${s / 2} L ${s * 0.38} ${s * 0.38} Z`,
            tracks: [ctx.trk("scale", [[t0, 0], [t0 + 0.14, 1.2, "easeOut"], [t1, 0, "easeIn"]]), ctx.trk("rotation", [[t0, 0], [t1, 90]])] });
          ctx.cue(t0, "chime", { note: 84 + (i % 5) * 3, pan: r2(((x - x0) / Math.max(1, w)) * 1.4 - 0.7) });
        }
      },
    },

    flash: {
      doc: "Full-frame colour flash at `at` fading over `dur`.",
      params: { id: "flash", at: 0, dur: 0.3, color: "#ffffff", opacity: 0.8 },
      build(ctx, p) {
        ctx.overlay({ id: p.id, type: "rect", x: 0, y: 0, width: ctx.g.W, height: ctx.g.H, radius: 0, fill: p.color, start: p.at, end: Math.min(ctx.dur, p.at + p.dur),
          tracks: [ctx.trk("opacity", [[p.at, p.opacity], [p.at + p.dur, 0, "easeOut"]])] });
      },
    },

    mist: {
      doc: "Soft drifting gas mist behind everything (full stage, WebGL).",
      params: { id: "mist", color: "$muted", opacity: 0.3, intensity: 0.18, speed: 0.3, seed: 4 },
      build(ctx, p) {
        ctx.back({ id: p.id, type: "effect", effect: "gas", fill: p.color, intensity: p.intensity, speed: p.speed, seed: p.seed,
          x: 0, y: 0, width: ctx.g.W, height: ctx.g.H, opacity: p.opacity });
      },
    },

  };

  return { ATMOSPHERE };
});
