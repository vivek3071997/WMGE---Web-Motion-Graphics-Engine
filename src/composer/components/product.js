/* Motion Forge composer components: 3D devices, feature cards, labels and bars. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../math.js"), require("../project-3d.js"), require("../device-models.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/product"] = factory(parts["composer/math"], parts["composer/project-3d"], parts["composer/device-models"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ clamp }, { asKeys, valueAt, projectPoint, projectorFor }, { laptopModel, phoneModel }) {
  const PRODUCT = {
    device3D: {
      doc: "Original procedural 3D product behind the camera rig: kind laptop (lid opening on a damped spring, screen power-on, RGB keyboard sweep, rear vents with optional gas exhaust) or phone (upright, camera bump, buttons). center [x,y] = stage px where the device sits; size scales the 3D viewport (bigger = larger device). distance/azimuth/elevation are numbers or keys [[t,v,ease?],...] (camera orbits the device; azimuth 0 = front, 90 = right side, 180 = back). shakeAt jitters the camera on a hit. Parts for specCard/leaderLabels: laptop screen, lid, keyboard, trackpad, hinge, vents, ports, front, base; phone screen, camera, island, buttons, frame, port, back. Emits click+hum (lid), powerOn (screen), arpRiser (RGB).",
      params: { id: "hero", kind: "laptop", center: null, size: 1.3, lid: "open", openAt: 0.5, screenOn: true, rgbAt: null, exhaust: false, shakeAt: null,
        distance: 8, azimuth: 25, elevation: 14, fov: 40, light: 3.5, mirror: true,
        body: "#14161f", screen: "$accent", screenTop: "$highlight", screenLow: "$glow", trim: "$muted", keys: ["$highlight", "$accent", "$accent", "$glow", "$glow"] },
      build(ctx, p) {
        const { g } = ctx, d = ctx.dur;
        if (!["laptop", "phone"].includes(p.kind)) throw new Error("device3D.kind must be laptop or phone.");
        if (!["open", "closed", "opening"].includes(p.lid)) throw new Error("device3D.lid must be open, closed or opening.");
        const model = p.kind === "laptop" ? laptopModel(p, d) : phoneModel(p, d);
        const dist = asKeys(p.distance, d).map(([t, v, e]) => [t, clamp(v, 2, 30), e]);
        let az = asKeys(p.azimuth, d), el = asKeys(p.elevation, d), light = asKeys(p.light, d);
        if (p.shakeAt !== null && p.shakeAt < d) {
          const s = p.shakeAt, jitter = (keys, offs) => {
            const base = valueAt(keys, s), before = keys.filter((k) => k[0] < s), after = keys.filter((k) => k[0] > s + 0.35);
            return [...before, [s, base, "linear"], ...offs.map(([dt, dv]) => [s + dt, base + dv]), ...after].filter((k) => k[0] <= d);
          };
          az = jitter(az, [[0.05, 3], [0.12, -3], [0.2, 2], [0.3, -0.5]]);
          el = jitter(el, [[0.06, 2], [0.14, -1.5], [0.24, 0.8]]);
          light = jitter(light, [[0.05, 6], [0.35, 0]]);
        }
        const trk = (prop, keys) => ctx.trk(prop, keys);
        // Size the viewport, then shift it so the device's visual centre lands on `center` at mid-scene.
        const VW = Math.round(g.W * p.size), VH = Math.round(g.H * p.size), [cx, cy] = p.center || [g.W / 2, g.H / 2];
        const mid = { d: valueAt(dist, d / 2), az: valueAt(az, d / 2), el: valueAt(el, d / 2), fov: p.fov };
        const [px, py] = projectPoint(model.center, mid, [0, 0, VW, VH]);
        ctx.back({ id: p.id, type: "scene3d", x: Math.round(cx - px), y: Math.round(cy - py), width: VW, height: VH, mirror: p.mirror, ground: true, fov: p.fov,
          lightColor: "#f7fbff", lightIntensity: light[0][1], cameraDistance: dist[0][1], cameraAzimuth: az[0][1], cameraElevation: el[0][1],
          tracks: [trk("cameraDistance", dist), trk("cameraAzimuth", az), trk("cameraElevation", el), Array.isArray(p.light) || p.shakeAt !== null ? trk("lightIntensity", light) : null],
          objects: model.objects });
        ctx.anchors[p.id] = { parts: model.parts };
        if (p.kind === "laptop" && p.lid === "opening") { ctx.cue(p.openAt, "click"); ctx.cue(p.openAt + 0.05, "hum", { duration: 1.3 }); }
        if (typeof p.screenOn === "number") ctx.cue(p.screenOn, "powerOn");
        if (p.rgbAt !== null && p.kind === "laptop") ctx.cue(p.rgbAt, "arpRiser");
      },
    },

    specCard: {
      doc: "Glass feature card (Material icon + one line of text) that slides in at `at` from left|right|bottom and holds until `end` (fade). Optional connector + pulsing dot to the device: device (device3D/scene3d id) with part or point:[x,y,z], or target:[x,y] stage px. x/y/width default to a left card (landscape) or a full-width card near the bottom (portrait). Stage px. Emits a tick when the line lands.",
      params: { id: "card", text: null, icon: null, at: 0.2, end: null, x: null, y: null, width: null, from: null, device: null, part: null, point: null, target: null,
        fontSize: 42, fill: "$surface", border: "$glow", textColor: "$text", iconColor: "$glow" },
      required: ["text"],
      build(ctx, p) {
        const { g } = ctx, portrait = g.H > g.W * 1.2, P = (s) => `${p.id}-${s}`, fs = p.fontSize, t0 = p.at, t1 = Math.min(ctx.dur, p.end ?? ctx.dur);
        const iconW = p.icon ? fs * 3.2 : fs * 0.8, H = Math.round(fs * 3.5);
        const W = Math.round(p.width ?? Math.min(g.W - 120, iconW + String(p.text).length * fs * 0.62 + fs));
        const x = p.x ?? (portrait ? Math.round((g.W - W) / 2) : 96), y = p.y ?? (portrait ? Math.round(g.H * 0.74) : 300);
        const from = p.from || (portrait ? "bottom" : "left");
        const life = p.end !== null ? { end: t1, exitDuration: 0.35 } : {};
        const slide = from === "bottom" ? ["y", g.H + 40, y] : ["x", from === "right" ? g.W + 40 : -W - 40, x];
        ctx.overlay({ id: P("g"), type: "group", x, y, width: W, height: H, start: t0, ...life,
          tracks: [ctx.trk(slide[0], [[t0, slide[1]], [t0 + 0.55, slide[2], "easeOut"]]), ctx.trk("opacity", [[t0, 0], [t0 + 0.3, 1]])] });
        ctx.overlay({ id: P("bg"), type: "rect", parentId: P("g"), x: 0, y: 0, width: W, height: H, radius: Math.round(fs * 0.66), fill: p.fill, opacity: 0.82,
          stroke: p.border, strokeWidth: 2, shadowBlur: 40, shadowY: 14, shadowColor: "#00000099" });
        if (p.icon) ctx.overlay({ id: P("ic"), type: "icon", parentId: P("g"), icon: p.icon, x: Math.round(fs * 0.85), y: Math.round((H - fs * 2) / 2), width: fs * 2, height: fs * 2, fill: p.iconColor });
        ctx.overlay({ id: P("tx"), type: "text", parentId: P("g"), text: p.text, x: Math.round(iconW), y: Math.round((H - fs * 1.3) / 2), width: Math.round(W - iconW - fs * 0.5), height: Math.round(fs * 1.3),
          fontSize: fs, fontWeight: 800, fill: p.textColor });
        let target = p.target;
        if (!target && p.device) { const pr = projectorFor(ctx, p.device, `specCard ${p.id}`); target = pr.at(pr.world(p), t0 + 0.6); }
        if (!target) return;
        const [tx, ty] = target, anchor = portrait ? (ty < y ? "top" : "bottom") : tx > x + W ? "right" : tx < x ? "left" : ty < y ? "top" : "bottom";
        ctx.overlay({ id: P("dot"), type: "circle", x: tx - 9, y: ty - 9, width: 18, height: 18, fill: p.border, stroke: p.textColor, strokeWidth: 2, start: t0 + 0.55, ...life,
          enter: "scale", enterDuration: 0.3, shadowBlur: 20, shadowY: 0, shadowColor: "#00000080", tracks: [ctx.trk("scale", [[t0 + 0.9, 1], [t0 + 1.3, 1.5], [t0 + 1.7, 1]], true)] });
        ctx.overlay({ id: P("ln"), type: "line", from: P("g"), to: P("dot"), fromAnchor: anchor, toAnchor: "center", curve: "bezier", stroke: p.border, strokeWidth: 2.5, particles: 3,
          start: t0 + 0.55, ...life, tracks: [ctx.trk("progress", [[t0 + 0.55, 0], [t0 + 0.95, 1, "easeOut"]])] });
        ctx.cue(t0 + 0.65, "tick", { gain: 0.7 });
      },
    },

    leaderLabels: {
      doc: "Callout labels pointing at parts of a 3D product (exploded views, anatomy, feature tours). items: [{text, part | point:[x,y,z] | target:[x,y] stage px, side?: L|R, t?}] with device = device3D/scene3d id. Landscape: two side columns with leader lines, rows follow their anchors; portrait (mode auto): numbered markers on the parts plus a numbered legend below. Labels appear from `at`, `stagger` apart; hold the camera still while they show. Emits a tick per label.",
      params: { id: "labels", device: null, items: null, at: 1, stagger: 0.22, end: null, mode: "auto", fontSize: 30, color: "$text", line: "$glow", fill: "$surface", legendY: null },
      required: ["items"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, t1 = Math.min(ctx.dur, p.end ?? ctx.dur);
        const mode = p.mode === "auto" ? (g.H > g.W * 1.2 ? "numbered" : "columns") : p.mode;
        if (!["columns", "numbered"].includes(mode)) throw new Error("leaderLabels.mode must be auto, columns or numbered.");
        const pr = p.device ? projectorFor(ctx, p.device, `leaderLabels ${p.id}`) : null, tLast = p.at + p.stagger * p.items.length + 0.5;
        const items = p.items.map((it, i) => {
          const pt = it.target || (pr ? pr.at(pr.world(it), Math.min(ctx.dur, tLast)) : null);
          if (!pt) throw new Error(`leaderLabels ${p.id}: item ${i} needs target:[x,y], or part/point with a device.`);
          return { ...it, i, pt, t: it.t ?? p.at + i * p.stagger, side: it.side || (pt[0] < g.W / 2 ? "L" : "R") };
        });
        const fs = p.fontSize, life = (t) => ({ start: t, end: t1 });
        if (mode === "columns") {
          const cols = { L: [60, Math.round(g.W * 0.21)], R: [Math.round(g.W * 0.79), g.W - 60] }, gap = fs * 2, top = 150, bottom = g.H - 120;
          for (const side of ["L", "R"]) {
            const rows = items.filter((it) => it.side === side).sort((a, b) => a.pt[1] - b.pt[1]);
            let y = top;
            rows.forEach((r) => { y = Math.max(y, Math.min(bottom, r.pt[1])); r.y = y; y += gap; });
            const over = y - gap - bottom;
            if (over > 0) rows.forEach((r) => (r.y -= over));
          }
          for (const it of items) {
            const [c0, c1] = cols[it.side], L = it.side === "L", h = Math.round(fs * 1.25);
            ctx.overlay({ id: P(`t${it.i}`), type: "text", text: it.text, x: c0, y: Math.round(it.y - h / 2), width: c1 - c0, height: h, fontSize: fs, fontWeight: 700, align: L ? "right" : "left",
              fill: it.color || p.color, ...life(it.t), enter: "fade", enterDuration: 0.35 });
            ctx.overlay({ id: P(`l${it.i}`), type: "line", x: L ? c1 + 14 : c0 - 14, y: Math.round(it.y), x2: it.pt[0], y2: it.pt[1], stroke: p.line, strokeWidth: 2, opacity: 0.85,
              ...life(it.t + 0.1), enter: "draw", enterDuration: 0.4 });
            ctx.overlay({ id: P(`d${it.i}`), type: "circle", x: it.pt[0] - 7, y: it.pt[1] - 7, width: 14, height: 14, fill: p.line, stroke: p.color, strokeWidth: 2, ...life(it.t + 0.4), enter: "scale", enterDuration: 0.25 });
            ctx.cue(it.t, "tick", { gain: 0.45 });
          }
          return;
        }
        const ordered = [...items].sort((a, b) => a.t - b.t), half = Math.ceil(ordered.length / 2);
        const legendY = p.legendY ?? Math.min(g.H - 80 - half * fs * 2.2, Math.max(...items.map((it) => it.pt[1])) + 150);
        ordered.forEach((it, k) => {
          const n = k + 1, col = n <= half ? 0 : 1, row = (n - 1) % half, colW = Math.round((g.W - 140) / 2);
          ctx.overlay({ id: P(`d${it.i}`), type: "circle", x: it.pt[0] - 19, y: it.pt[1] - 19, width: 38, height: 38, fill: p.fill, stroke: p.line, strokeWidth: 3, ...life(it.t), enter: "scale", enterDuration: 0.25 });
          ctx.overlay({ id: P(`n${it.i}`), type: "text", text: String(n), x: it.pt[0] - 19, y: it.pt[1] - 14, width: 38, height: 30, align: "center", fontSize: 24, fontWeight: 800, fill: p.color, ...life(it.t + 0.1), enter: "fade", enterDuration: 0.25 });
          ctx.overlay({ id: P(`t${it.i}`), type: "text", text: `${n}  ${it.text}`, x: 70 + col * colW, y: Math.round(legendY + row * fs * 2.2), width: colW - 20, height: Math.round(fs * 1.5),
            fontSize: Math.round(fs * 1.13), fontWeight: 700, fill: it.color || p.color, ...life(it.t), enter: "fade", enterDuration: 0.35 });
          ctx.cue(it.t, "tick", { gain: 0.45 });
        });
      },
    },

    barCompare: {
      doc: "Animated horizontal bar comparison WITHOUT invented numbers: rows [{label, values:[...]}] (one value per series), series [{label, color}], and a required `note` shown above the bars (e.g. \"Illustrative – not measured data. Higher is better.\" or a real source). Bars grow from zero from `at`, rows `stagger` apart; legend below. area [x,y,w,h] stage px (defaults fill the frame under a title). Emits ticks per row and a chime.",
      params: { id: "bars", rows: null, series: [{ label: "Before", color: "$muted" }, { label: "After", color: "$glow" }], note: null, at: 0.8, stagger: 0.35, area: null, max: null,
        fontSize: 38, labelColor: "$text", noteColor: "$highlight" },
      required: ["rows", "note"],
      build(ctx, p) {
        const { g } = ctx, P = (s) => `${p.id}-${s}`, portrait = g.H > g.W * 1.2, fs = p.fontSize, ns = p.series.length;
        const [ax, ay, aw, ah] = p.area || (portrait ? [80, Math.round(g.H * 0.3), g.W - 160, Math.round(g.H * 0.52)] : [140, 300, g.W - 280, g.H - 440]);
        const max = p.max ?? Math.max(...p.rows.flatMap((r) => r.values), 1e-9);
        p.rows.forEach((r, i) => { if (!Array.isArray(r.values) || r.values.length !== ns) throw new Error(`barCompare ${p.id}: rows[${i}].values needs ${ns} numbers (one per series).`); });
        ctx.overlay({ id: P("note"), type: "text", text: p.note, x: ax, y: ay - fs * 2.4, width: aw, height: Math.round(fs * 2), align: "center", fontSize: Math.round(fs * 0.78), fontWeight: 600,
          fill: p.noteColor, start: Math.max(0, p.at - 0.4), enter: "fade" });
        const rowH = ah / p.rows.length, labelW = portrait ? 0 : Math.round(aw * 0.28), barX = ax + (portrait ? 0 : labelW + 20), barMax = aw - (portrait ? 0 : labelW + 20);
        const barH = Math.round(Math.min(fs * 1.25, (rowH * (portrait ? 0.55 : 0.75)) / ns - 10));
        p.rows.forEach((r, i) => {
          const y0 = Math.round(ay + i * rowH + (portrait ? fs * 1.5 : 0)), t0 = p.at + i * p.stagger;
          ctx.overlay({ id: P(`l${i}`), type: "text", text: r.label, x: ax, y: portrait ? Math.round(ay + i * rowH) : y0 + Math.round((ns * (barH + 12) - fs * 1.3) / 2), width: portrait ? aw : labelW, height: Math.round(fs * 1.3),
            fontSize: fs, fontWeight: 800, fill: p.labelColor, start: t0 - 0.2, enter: "slide" });
          r.values.forEach((v, j) => {
            const w = Math.max(2, Math.round((barMax * clamp(v / max, 0, 1)))), ts = t0 + j * 0.15;
            ctx.overlay({ id: P(`b${i}-${j}`), type: "rect", x: barX, y: y0 + j * (barH + 12), width: w, height: barH, radius: Math.round(barH / 4), fill: p.series[j].color,
              opacity: j === ns - 1 ? 1 : 0.55, start: ts, shadowBlur: j === ns - 1 ? 18 : 0, shadowY: 0, shadowColor: "#00000066",
              tracks: [ctx.trk("width", [[ts, 1], [ts + 0.9, w, "easeOut"]])] });
          });
          ctx.cue(t0 + 0.1, "tick", { gain: 0.6 });
        });
        const ly = Math.round(ay + ah + fs * 0.6);
        p.series.forEach((s, j) => {
          const lx = portrait ? ax : barX + j * Math.round(barMax / ns), lyj = portrait ? ly + j * Math.round(fs * 1.4) : ly;
          ctx.overlay({ id: P(`k${j}`), type: "rect", x: lx, y: lyj + 6, width: 34, height: 22, radius: 6, fill: s.color, opacity: j === ns - 1 ? 1 : 0.55, start: p.at - 0.2 });
          ctx.overlay({ id: P(`kt${j}`), type: "text", text: s.label, x: lx + 48, y: lyj, width: Math.round(barMax / ns) - 60, height: 36, fontSize: Math.round(fs * 0.74), fontWeight: 600, fill: p.labelColor, start: p.at - 0.2 });
        });
        ctx.cue(p.at + p.stagger * p.rows.length + 0.6, "chime", { note: 96 });
      },
    },

  };

  return { PRODUCT };
});
