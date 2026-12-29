/* comic-burst - example Motion Forge extension (MIT).
   Subject: impact bursts. One component, "comic-burst.burst": an ink-outlined pop-art starburst with optional text that
   pops in with an overshoot and a sound cue. It is also the template for real extensions such as
   the Character Builder Engine: one UMD file that registers itself in the browser and exports the
   extension object in Node. Everything it builds is ordinary engine layers. */
(function (root, factory) {
  const ext = factory();
  if (typeof module === "object" && module.exports) module.exports = ext;
  else if (root.MotionForgeExtensions) root.MotionForgeExtensions.register(ext);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const r2 = (v) => Math.round(v * 100) / 100;
  // Seeded jitter so the same spec always produces the same outline.
  function jaggedStar(cx, cy, rOut, rIn, n, sx, sy, jitter, seed) {
    let s = seed >>> 0;
    const rnd = () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return s / 4294967296; };
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (-90 + (i * 180) / n) * (Math.PI / 180), r = (i % 2 ? rIn : rOut) * (1 + (rnd() * 2 - 1) * jitter);
      pts.push(`${r2(cx + Math.cos(a) * r * sx)} ${r2(cy + Math.sin(a) * r * sy)}`);
    }
    return `M ${pts.join(" L ")} Z`;
  }
  return {
    id: "comic-burst",
    name: "Comic burst (example)",
    subject: "impact-burst",
    version: "1.0.0",
    api: 1,
    license: "MIT",
    description: "Example extension: a pop-art impact burst with optional text.",
    guide: "Use comic-burst.burst for impact moments in comic or pop-art clips; keep text to one or two short words.",
    components: {
      burst: {
        doc: "Ink-outlined pop-art starburst (outer colour, inner colour, optional bold text) centred on `center` (design px) that pops in at `at` with overshoot, wobbles, and emits a logoHit cue.",
        params: { id: "burst", at: 0.2, center: null, size: 420, rays: 14, color: "#ff2d95", inner: "#ffe600", ink: "#111111", jitter: 0.12, seed: 7,
          text: null, textColor: "#ffffff", fontSize: 120 },
        // The params that define the look; changing any of them needs a new approved model sheet.
        model: ["size", "rays", "color", "inner", "ink", "jitter", "seed", "text", "textColor", "fontSize"],
        // Views in the PNG model sheet the user approves: mid-pop (overshoot) and settled.
        sheet: () => [{ label: "pop", params: { at: 0.1 }, time: 0.26 }, { label: "settled", params: { at: 0.1 }, time: 1.2 }],
        build(ctx, p, children, parent) {
          const { g } = ctx, [cx, cy] = p.center || [g.DW / 2, g.DH / 2], S = p.size, box = S * 2.4;
          const at = p.at, P = (s) => `${p.id}-${s}`;
          ctx.add({ id: p.id, type: "group", name: "Comic burst", parentId: parent, x: cx - box / 2, y: cy - box / 2, width: box, height: box,
            tracks: [ctx.trk("scale", [[at, 0], [at + 0.14, 1.15, "easeOut"], [at + 0.26, 0.95, "easeInOut"], [at + 0.38, 1]]),
              ctx.trk("opacity", [[0, 0], [at, 1, "step"]]),
              ctx.sampled("rotation", (t) => (t < at ? 0 : -3 + 1.5 * Math.sin((t - at) * 3)), at, ctx.dur, 30)] });
          const c = box / 2;
          ctx.add({ id: P("outer"), parentId: p.id, type: "path", x: 0, y: 0, width: box, height: box,
            d: jaggedStar(c, c, S, S * 0.72, p.rays, 1.3, 0.92, p.jitter, p.seed), fill: p.color, stroke: p.ink, strokeWidth: Math.max(4, S / 40) });
          ctx.add({ id: P("inner"), parentId: p.id, type: "path", x: 0, y: 0, width: box, height: box,
            d: jaggedStar(c, c, S * 0.7, S * 0.52, p.rays, 1.3, 0.92, p.jitter, p.seed + 1), fill: p.inner });
          if (p.text) {
            const w = box, h = p.fontSize * 1.4, base = { type: "text", parentId: p.id, x: 0, y: c - h * 0.55, width: w, height: h, text: String(p.text),
              fontSize: p.fontSize, fontWeight: 900, align: "center" };
            ctx.add({ id: P("textInk"), ...base, x: 6, y: base.y + 8, fill: p.ink, stroke: p.ink, strokeWidth: p.fontSize / 6 });
            ctx.add({ id: P("text"), ...base, fill: p.textColor, stroke: p.ink, strokeWidth: p.fontSize / 9 });
          }
          ctx.cue(at, "logoHit");
        },
      },
    },
  };
});
