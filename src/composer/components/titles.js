/* Motion Forge composer components: block and text titles. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../math.js"),
      require("../block-font.js"),
      require("../project-3d.js"),
      require("./shared.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/titles"] = factory(
      parts["composer/math"],
      parts["composer/block-font"],
      parts["composer/project-3d"],
      parts["composer/components/shared"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ lerp, r2, clamp }, { layoutTitle, FONT }, { noneColor }, { INK }) {
  const TITLES = {
    blockTitle: {
      doc: "Exact chunky pixel-block title (A-Z 0-9 ! ? - . & ', ≤24 chars, auto 1-3 lines) with dark outline, 2-step extrusion, neon glow pulse, slam ring, sparkles and rising bits. from:'explosion' blocks scatter from the latest explosion then assemble left→right at `at`; from:'edges' they fly in from off-frame. Emits whooshUp, arpRiser, drumFill, a panned tick per block, logoHit, chimes, hum.",
      params: { id: "title", text: null, at: 0.95, from: "explosion", center: null, maxCell: 30, maxWidth: null, maxHeight: null,
        palettes: [["#8a3bff", "#18e0ff", "#ff3ff0", "#ffe81a"], ["#18e0ff", "#ffe81a", "#ff3ff0", "#8a3bff"], ["#ff3ff0", "#ffe81a", "#18e0ff", "#8a3bff"]],
        outline: INK, extrude: ["#4d1590", "#2a0650"], glow: "#18e0ff", finale: true },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, R = ctx.rand(p.id), P = (s) => `${p.id}-${s}`;
        const layout = layoutTitle(p.text, p.maxWidth ?? g.DW * 0.93, p.maxHeight ?? g.DH * 0.47, p.maxCell);
        const CELL = layout.cell, [cx, cy] = p.center || [g.DW / 2, g.DH * 0.47];
        const total = layout.lines.length * 9 - 2, blocks = [];
        layout.lines.forEach((word, j) => {
          const y0 = cy - (total * CELL) / 2 + j * 9 * CELL, x0 = cx - ((word.length * 6 - 1) * CELL) / 2;
          let letter = 0;
          [...word].forEach((ch, li) => {
            if (ch === " ") return;
            const color = p.palettes[j % p.palettes.length][letter++ % p.palettes[j % p.palettes.length].length];
            FONT[ch].forEach((row, r) => [...row].forEach((v, k) => { if (v === "#") blocks.push({ x: x0 + (li * 6 + k) * CELL, y: y0 + r * CELL, color }); }));
          });
        });
        if (blocks.length > 240) throw new Error(`blockTitle "${p.text}" needs ${blocks.length} blocks (max 240). Shorten it.`);
        blocks.sort((a, b) => a.y - b.y || a.x - b.x);
        const minX = Math.min(...blocks.map((b) => b.x)), maxX = Math.max(...blocks.map((b) => b.x)) + CELL;
        const minY = Math.min(...blocks.map((b) => b.y)), maxY = Math.max(...blocks.map((b) => b.y)) + CELL;
        const hw = (maxX - minX) / 2, hh = (maxY - minY) / 2, slam = p.at + 0.63;
        ctx.anchors[p.id] = { bounds: [minX, minY, maxX - minX, maxY - minY], at: slam };
        // Wrappers share a design-sized box centred on the title so scale pulses pivot on it.
        const oy = cy - g.DH / 2, wraps = [
          ["glow", { shadowBlur: 0, shadowX: 0, shadowY: 0, shadowColor: p.glow,
            tracks: [ctx.trk("shadowBlur", [[0, 0], [slam - 0.08, 0, "step"], [slam + 0.04, 95, "easeOut"], [slam + 0.32, 45, "easeInOut"], [slam + 0.57, 62, "easeInOut"], [slam + 0.82, 48, "easeInOut"], [slam + 0.92, 52]]),
              ctx.trk("scale", [[0, 1], [slam - 0.02, 1, "linear"], [slam + 0.06, 1.07, "easeOut"], [slam + 0.28, 1, "backOut"]])] }],
          ["ex2", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL * 0.47, shadowColor: p.extrude[1] }],
          ["ex1", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL * 0.23, shadowColor: p.extrude[0] }],
          ["o4", { shadowBlur: 0.1, shadowX: 0, shadowY: -CELL / 6, shadowColor: p.outline }], ["o3", { shadowBlur: 0.1, shadowX: 0, shadowY: CELL / 6, shadowColor: p.outline }],
          ["o2", { shadowBlur: 0.1, shadowX: -CELL / 6, shadowY: 0, shadowColor: p.outline }], ["o1", { shadowBlur: 0.1, shadowX: CELL / 6, shadowY: 0, shadowColor: p.outline }],
        ];
        if (p.finale) ctx.add({ id: P("ring"), type: "circle", parentId: "cam", x: cx - hw * 0.92, y: cy - hw * 0.92, width: hw * 1.84, height: hw * 1.84, fill: "none", stroke: "#ffffff", start: slam - 0.05,
          tracks: [ctx.trk("scale", [[slam - 0.05, 0.6], [slam + 0.37, 1.5, "easeOut"]]), ctx.trk("strokeWidth", [[slam - 0.05, 22], [slam + 0.37, 2]]), ctx.trk("opacity", [[slam - 0.05, 0.9], [slam + 0.37, 0]])] });
        let parent = "cam";
        wraps.forEach(([k, extra], i) => {
          ctx.add({ id: P(k), type: "group", parentId: parent, x: 0, y: i ? 0 : oy, width: g.DW, height: g.DH, ...extra });
          parent = P(k);
        });
        const ex = ctx.anchors.__lastExplosion;
        const src = p.from === "explosion" && ex ? ex : null;
        if (p.from === "explosion" && !src) throw new Error(`blockTitle "${p.id}" from:"explosion" needs an explosion earlier in the scene (or use from:"edges").`);
        blocks.forEach((b, i) => {
          const ta = p.at + ((b.x - minX) / Math.max(1, maxX - minX - CELL)) * 0.2 + R.range(0, 0.05), tb = ta + 0.42;
          const a = R.range(0, Math.PI * 2), d = R.range(230, 640) * Math.max(1, CELL / 30);
          const a2 = a + R.range(0.12, 0.3), d2 = d * R.range(1.02, 1.1);
          let keysX, keysY, keysR, keysS;
          const r0 = R.range(-180, 180), r1 = r0 + R.range(-400, 400);
          if (src) {
            const [rx, ry, rw, rh] = src.screen || src.region, E = src.center, t0 = src.at + 0.05, tp = src.at + 0.6;
            const sx = R.range(rx + 10, rx + rw - 40), sy = R.range(ry + 10, ry + rh - 40);
            const px = E[0] + Math.cos(a) * d * 0.95, py = E[1] + 120 + Math.sin(a) * d * 1.25;
            const qx = E[0] + Math.cos(a2) * d2 * 0.95, qy = E[1] + 120 + Math.sin(a2) * d2 * 1.25;
            const midX = lerp(qx, b.x, 0.5) + R.range(-60, 60), midY = lerp(qy, b.y, 0.5) - R.range(40, 140);
            keysX = [[t0, sx], [tp, px, "easeOut"], [ta, qx, "easeInOut"], [ta + 0.21, midX, "easeIn"], [tb, b.x, "easeOut"]];
            keysY = [[t0, sy], [tp, py, "easeOut"], [ta, qy, "easeInOut"], [ta + 0.21, midY, "easeIn"], [tb, b.y, "easeOut"]];
            keysR = [[t0, r0], [tp, r1, "easeOut"], [ta, r1 + 40, "linear"], [tb, 0, "easeOut"]];
            keysS = [[t0, 0.45], [tp, 0.85, "easeOut"], [ta, 0.85], [tb - 0.06, 1.18, "easeIn"], [tb + 0.08, 1, "easeOut"]];
          } else {
            const fx = cx + Math.cos(a) * g.DW * 0.9, fy = cy + Math.sin(a) * g.DH * 0.6;
            keysX = [[Math.max(0, ta - 0.01), fx], [tb, b.x, "easeOut"]];
            keysY = [[Math.max(0, ta - 0.01), fy], [ta + 0.21, lerp(fy, b.y, 0.6) - R.range(40, 140), "easeIn"], [tb, b.y, "easeOut"]];
            keysR = [[Math.max(0, ta - 0.01), r1], [tb, 0, "easeOut"]];
            keysS = [[Math.max(0, ta - 0.01), 0.6], [tb - 0.06, 1.18, "easeIn"], [tb + 0.08, 1, "easeOut"]];
          }
          ctx.add({ id: P(`b${i}`), type: "rect", parentId: parent, x: b.x, y: b.y - oy, width: CELL, height: CELL, radius: CELL / 10, fill: b.color, stroke: p.outline,
            strokeWidth: Math.max(2, CELL / 10), start: src ? src.at + 0.05 : Math.max(0, ta - 0.01),
            tracks: [ctx.trk("x", keysX), ctx.trk("y", keysY.map(([t, v, e]) => [t, v - oy, e])), ctx.trk("rotation", keysR), ctx.trk("scale", keysS)] });
          ctx.cue(tb, "tick", { pan: r2(clamp((b.x + CELL / 2 - cx) / Math.max(1, hw), -1, 1) * 0.8) });
        });
        if (p.finale) {
          const NORM = [[-0.9, -1.25], [0.9, -1.17], [-1.06, 0.42], [1.06, 0.25], [-0.55, 1.25], [0.57, 1.29], [0, -1.29], [1.01, 1.04], [-0.99, -0.58], [0.23, 1.31], [-0.28, -1.21], [0.74, -0.08]];
          NORM.forEach(([nx, ny], i) => {
            const x = cx + nx * hw, y = cy + ny * hh, s = (26 + (i % 3) * 8) * Math.max(1, CELL / 30), t0 = slam + 0.02 + (i % 6) * 0.09 + (i > 5 ? 0.22 : 0);
            if (t0 > ctx.dur - 0.05) return;
            const t1 = Math.min(ctx.dur, t0 + 0.42);
            ctx.add({ id: P(`tw${i}`), type: "path", parentId: "cam", x: x - s / 2, y: y - s / 2, width: s, height: s, scale: 0, start: t0, fill: i % 2 ? "#ffe81a" : "#ffffff",
              d: `M ${s / 2} 0 L ${s * 0.62} ${s * 0.38} L ${s} ${s / 2} L ${s * 0.62} ${s * 0.62} L ${s / 2} ${s} L ${s * 0.38} ${s * 0.62} L 0 ${s / 2} L ${s * 0.38} ${s * 0.38} Z`,
              tracks: [ctx.trk("scale", [[t0, 0], [t0 + 0.14, 1.2, "easeOut"], [t1, 0, "easeIn"]]), ctx.trk("rotation", [[t0, 0], [t1, 90]])] });
            ctx.cue(t0, "chime", { note: [84, 88, 91, 96, 91, 96, 100, 103][i % 8], pan: r2(Math.sin((8 + i) * 1.7) * 0.7) });
          });
          for (let i = 0; i < 16; i++) {
            const x = cx + R.range(-0.97, 0.97) * hw, y = cy + R.range(-0.83, 1.04) * hh, s = R.range(7, 14), t0 = slam + R.range(0.04, 0.52), t1 = Math.min(ctx.dur, t0 + R.range(0.35, 0.6));
            if (t0 > ctx.dur - 0.1) continue;
            ctx.add({ id: P(`bit${i}`), type: "rect", parentId: "cam", x, y, width: s, height: s, radius: 1, fill: R.pick(["#18e0ff", "#ffe81a", "#ffffff", "#ff3ff0"]), start: t0, end: t1,
              tracks: [ctx.trk("y", [[t0, y], [t1, y - R.range(110, 220), "easeOut"]]), ctx.trk("opacity", [[t0, 1], [t1, 0, "easeIn"]])] });
          }
        }
        ctx.cue(p.at - 0.45, "arpRiser", { duration: r2(slam - p.at + 0.45), bus: "music" });
        ctx.cue(p.at - 0.35, "drumFill", { duration: 0.4, bus: "music" });
        ctx.cue(p.at - 0.05, "whooshUp", { duration: r2(slam - p.at + 0.05) });
        ctx.cue(slam, "logoHit");
        ctx.duck(slam, 0.55, 0.35);
        if (ctx.dur - slam > 0.15) ctx.cue(slam + 0.05, "hum", { duration: r2(ctx.dur - slam - 0.05) });
      },
    },

    textTitle: {
      doc: "Bold system-font title (any text, \\n for lines) centred on `center` with dark outline, extrusion and glow; entrance slam|rise|pop at `at`; optional `end` with an `exit` fade. glow/outline/extrude \"none\" gives clean flat type (extrude \"#00000059\" = soft drop shadow). Emits logoHit (slam/pop) or whoosh (rise).",
      params: { id: "text", text: null, at: 0.3, end: null, exit: 0.3, center: null, fontSize: 150, weight: 900, color: "#ffffff", outline: INK, extrude: "#2a0650", glow: "#18e0ff", entrance: "slam", font: "sans" },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, [cx, cy] = p.center || [g.DW / 2, g.DH / 2];
        const lines = String(p.text).split("\n").length, h = p.fontSize * 1.1 * lines, a = p.at, ox = cx - g.DW / 2, oy = cy - g.DH / 2;
        const enter = {
          slam: [ctx.trk("scale", [[a, 2.4], [a + 0.18, 0.94, "easeIn"], [a + 0.32, 1, "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.08, 1]])],
          pop: [ctx.trk("scale", [[a, 0.2], [a + 0.35, 1, "backOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.1, 1]])],
          rise: [ctx.trk("y", [[a, oy + 140], [a + 0.5, oy, "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.3, 1]])],
        }[p.entrance];
        if (!enter) throw new Error("textTitle.entrance must be slam, pop or rise.");
        const wraps = [["glow", { shadowBlur: 40, shadowX: 0, shadowY: 0, shadowColor: noneColor(p.glow), tracks: enter }],
          ["ex", { shadowBlur: 0.1, shadowX: 0, shadowY: p.fontSize * 0.08, shadowColor: noneColor(p.extrude) }],
          ["o1", { shadowBlur: 0.1, shadowX: 4, shadowY: 4, shadowColor: noneColor(p.outline) }], ["o2", { shadowBlur: 0.1, shadowX: -4, shadowY: -4, shadowColor: noneColor(p.outline) }]];
        let parent = "cam";
        // The outer wrapper's box is centred on `center`, so slam/pop scale around the text itself.
        const life = p.end !== null ? { end: Math.min(ctx.dur, p.end), exitDuration: p.exit } : {};
        wraps.forEach(([k, extra], i) => { ctx.add({ id: P(k), type: "group", parentId: parent, x: i ? 0 : ox, y: i ? 0 : oy, width: g.DW, height: g.DH, start: a, ...(i ? {} : life), ...extra }); parent = P(k); });
        ctx.add({ id: P("t"), type: "text", parentId: parent, x: 0, y: g.DH / 2 - h / 2, width: g.DW, height: h, text: p.text, fontSize: p.fontSize, fontWeight: p.weight,
          align: "center", lineHeight: 1.1, fontFamily: p.font, fill: p.color, start: a });
        ctx.cue(p.entrance === "rise" ? a : a + 0.18, p.entrance === "rise" ? "whoosh" : "logoHit", p.entrance === "rise" ? { duration: 0.5 } : {});
      },
    },

  };

  return { TITLES };
});
