/* Motion Forge composer components: end card and product jar. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../math.js"),
      require("../project-3d.js"),
      require("./titles.js"),
      require("./atmosphere.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/finale"] = factory(
      parts["composer/math"],
      parts["composer/project-3d"],
      parts["composer/components/titles"],
      parts["composer/components/atmosphere"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ mix }, { TRANSPARENT, noneColor }, { TITLES }, { ATMOSPHERE }) {
  const FINALE = {
    ctaFinale: {
      doc: "End card: brand slams in at `at`, then tagline and call to action rise, with sparkles around the brand. Clean flat type by default with a soft `shadow` (\"none\" to remove; use a light tint on light backgrounds; flat:false = outline + glow). Positions default to brand/tagline in the top third and the CTA at the bottom (leave the middle for a device3D); override with brandAt/taglineAt/ctaAt [x,y] design px. Keep a still hold of 1.5 s after the last entrance.",
      params: { id: "end", brand: null, tagline: null, cta: null, at: 0.4, flat: true, shadow: "#00000059", brandSize: null, color: "$text", accent: "$glow", brandAt: null, taglineAt: null, ctaAt: null, sparkles: true },
      required: ["brand"],
      build(ctx, p) {
        const { g } = ctx, portrait = g.DH > g.DW * 1.2, W = g.DW, H = g.DH, tt = TITLES.textTitle;
        const style = p.flat ? { glow: TRANSPARENT, outline: TRANSPARENT, extrude: noneColor(p.shadow) } : { glow: p.accent, outline: "#000000", extrude: "#000000" };
        const bs = p.brandSize ?? Math.round(Math.min(Math.min(W, H) * (portrait ? 0.17 : 0.16), (W * 0.86) / Math.max(1, String(p.brand).length * 0.68)));
        const brandAt = p.brandAt || [W / 2, Math.round(H * (portrait ? 0.16 : 0.14))], tagAt = p.taglineAt || [W / 2, Math.round(brandAt[1] + bs * 0.85)];
        const ctaAt = p.ctaAt || [W / 2, Math.round(H * (portrait ? 0.88 : 0.925))];
        tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-brand`, text: p.brand, at: p.at, entrance: "slam", fontSize: bs, weight: 800, color: p.color, center: brandAt });
        if (p.tagline) tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-tag`, text: p.tagline, at: p.at + 0.65, entrance: "rise", fontSize: Math.round(bs * 0.38), weight: 800, color: p.accent, center: tagAt });
        if (p.cta) tt.build(ctx, { ...tt.params, ...style, id: `${p.id}-cta`, text: p.cta, at: p.at + 1.35, entrance: "rise", fontSize: Math.round(bs * 0.25), weight: 700, color: p.color, center: ctaAt });
        if (p.sparkles) ATMOSPHERE.sparkles.build(ctx, { ...ATMOSPHERE.sparkles.params, id: `${p.id}-spark`, area: [brandAt[0] - bs * 1.6, brandAt[1] - bs * 0.6, bs * 3.2, bs * 1.2],
          at: p.at + 0.1, count: 10, colors: [p.color, p.accent], size: 26 });
      },
    },

    productJar: {
      doc: "Original 3D cosmetic jar behind the camera rig: glass body, coloured fill, threaded neck and a rigid cap assembly (lid + metal lip + top inset, hinged on its back edge) on a mirror floor, slow spin, camera push-in + orbit. openAt pops the cap open with real physics (impulse, hinge spin, damped-spring settle to a hover) plus a warm glow and pop/chime sounds; open:true starts with the cap hovering. area [x,y,w,h] is a STAGE-px viewport.",
      params: { id: "jar", area: null, body: "#f2f8ff", fill: "$highlight", lid: "$accent", rim: "$muted", glow: "$highlight", thread: "#dfe8f5",
        openAt: null, open: false, distance: [7, 5.6], orbit: [-35, 20], elevation: [20, 10], mirror: true, spin: 0.25 },
      build(ctx, p) {
        const { g } = ctx, [x, y, w, h] = p.area || [0, 0, g.W, g.H], d = ctx.dur;
        const kf = (prop, k) => ctx.trk(prop, k);
        // The cap is one rigid body pivoting on its back edge (hinge at x = -1.1, the lid radius).
        const hinge = -1.1, rest = { x: hinge, y: 0.05, rotationZ: 0 }, hover = { x: hinge + 0.5, y: 0.8, rotationZ: 26 }, o = p.openAt;
        const cap = { id: "cap", geometry: "group", ...(p.open ? hover : rest) };
        // Pop: upward + spin impulse, then damped springs settle the cap into its hover pose (~13% overshoot).
        if (o !== null) cap.physics = { start: o, impulses: [{ t: o, vy: 2.4, vx: 0.6, spinZ: 70 }],
          springs: { y: { to: hover.y, k: 55, c: 8, from: o + 0.06 }, rotationZ: { to: hover.rotationZ, k: 50, c: 7.5, from: o + 0.06 }, x: { to: hover.x, k: 40, c: 8, from: o + 0.06 } } };
        else if (p.open) cap.tracks = [kf("y", [[0, hover.y], [d / 2, hover.y + 0.1], [d, hover.y]]), kf("rotationZ", [[0, hover.rotationZ], [d / 2, hover.rotationZ - 3], [d, hover.rotationZ]])];
        const objects = [
          { id: "body", geometry: "cylinder", material: "glass", color: p.body, transmission: 0.96, ior: 1.45, y: -0.775, scaleX: 2, scaleY: 1.5, scaleZ: 2, speed: p.spin },
          { id: "fill", geometry: "cylinder", material: "standard", color: p.fill, roughness: 0.15, metalness: 0.05, y: -0.835, scaleX: 1.82, scaleY: 1.32, scaleZ: 1.82, speed: p.spin },
          { id: "thread", geometry: "cylinder", material: "standard", color: p.thread, roughness: 0.45, y: -0.02, scaleX: 1.92, scaleY: 0.14, scaleZ: 1.92, speed: p.spin },
          cap,
          { id: "lid", parent: "cap", geometry: "cylinder", material: "standard", color: p.lid, roughness: 0.3, x: 1.1, y: 0.25, scaleX: 2.12, scaleY: 0.45, scaleZ: 2.12 },
          { id: "lip", parent: "cap", geometry: "cylinder", material: "liquidMetal", color: p.rim, roughness: 0.2, x: 1.1, y: 0.06, scaleX: 2.2, scaleY: 0.08, scaleZ: 2.2 },
          { id: "inset", parent: "cap", geometry: "cylinder", material: "standard", color: mix(p.lid, "#ffffff", 0.18), roughness: 0.25, x: 1.1, y: 0.515, scaleX: 1.7, scaleY: 0.02, scaleZ: 1.7 },
        ];
        if (o !== null || p.open) objects.push({ id: "glow", geometry: "sphere", material: "gas", color: p.glow, y: p.open ? 0.55 : 0.1, opacity: p.open ? 0.18 : 0,
          scaleX: p.open ? 1.3 : 0.6, scaleY: p.open ? 1.3 : 0.6, scaleZ: p.open ? 1.3 : 0.6,
          tracks: p.open ? [kf("opacity", [[0, 0.18], [d / 2, 0.12], [d, 0.18]])]
            : [kf("opacity", [[o + 0.1, 0], [o + 0.8, 0.32, "easeOut"]]), kf("y", [[o + 0.1, 0.1], [o + 1.4, 0.55, "easeOut"]]),
              ...["scaleX", "scaleY", "scaleZ"].map((s) => kf(s, [[o + 0.1, 0.6], [o + 1.1, 1.3, "easeOut"]]))] });
        ctx.back({ id: p.id, type: "scene3d", x, y, width: w, height: h, mirror: p.mirror, ground: true, lightIntensity: 4, lightColor: "#f7fbff", fov: 45,
          cameraDistance: p.distance[0], cameraAzimuth: p.orbit[0], cameraElevation: p.elevation[0],
          tracks: [kf("cameraDistance", [[0, p.distance[0]], [d, p.distance[1], "easeInOut"]]), kf("cameraAzimuth", [[0, p.orbit[0]], [d, p.orbit[1], "easeInOut"]]),
            kf("cameraElevation", [[0, p.elevation[0]], [d, p.elevation[1], "easeInOut"]])], objects });
        if (o !== null) { ctx.cue(o + 0.05, "pop"); ctx.cue(o + 0.3, "chime", { note: 91 }); ctx.cue(o + 0.5, "chime", { note: 96 }); ctx.cue(o + 0.4, "hum", { duration: 1 }); }
      },
    },
  };

  return { FINALE };
});
