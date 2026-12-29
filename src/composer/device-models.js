/* Motion Forge composer: procedural laptop and phone models. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./math.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/device-models"] = factory(parts["composer/math"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ r4, mix, hex6 }) {
  // Original procedural devices. Parts are world-space anchors for labels, cards and connectors.
  const LID_OPEN = -108, HINGE = [0, -1.44, -1.05];
  const rotX = ([x, y, z], deg) => { const a = (deg * Math.PI) / 180; return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; };
  const onLid = (local, deg) => rotX(local, deg).map((v, i) => r4(v + HINGE[i]));
  function laptopModel(p, dur) {
    const o = [], K = (prop, keys, loop) => {
      const kf = keys.filter(([time]) => time <= dur + 1e-9).map(([time, value, easing]) => ({ time: r4(time), value: r4(value), ...(easing ? { easing } : {}) }));
      return kf.length >= 2 ? { property: prop, keyframes: kf, ...(loop ? { loop: true } : {}) } : null;
    };
    const tracks = (list) => list.filter(Boolean);
    const screenAt = p.screenOn === true ? null : p.screenOn, rows = p.keys;
    o.push({ id: "base", geometry: "box", color: p.body, roughness: 0.55, metalness: 0.35, y: -1.52, scaleX: 3.2, scaleY: 0.14, scaleZ: 2.2 });
    o.push({ id: "rearBlock", geometry: "box", color: mix(hex6(p.body) ? p.body : "#14161f", "#000000", 0.35), roughness: 0.6, y: -1.5, z: -1.17, scaleX: 3, scaleY: 0.12, scaleZ: 0.16 });
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((x, i) => o.push({ id: `fin${i}`, geometry: "box", color: "#2a2d3a", metalness: 0.6, roughness: 0.35, x, y: -1.5, z: -1.27, rotationY: 28, scaleX: 0.42, scaleY: 0.1, scaleZ: 0.03 }));
    const vent = { id: "ventGlow", geometry: "box", color: p.screenTop, roughness: 0.2, y: -1.5, z: -1.25, scaleX: 2.8, scaleY: 0.035, scaleZ: 0.03, opacity: 0.9 };
    if (p.shakeAt !== null && p.shakeAt < dur) vent.tracks = tracks([K("scaleY", [[0, 0.035], [p.shakeAt, 0.07, "easeOut"], [Math.min(dur, p.shakeAt + 0.3), 0.05]])]);
    o.push(vent);
    o.push({ id: "deck", geometry: "box", color: "#07080c", roughness: 0.7, y: -1.448, z: -0.1, scaleX: 2.9, scaleY: 0.01, scaleZ: 1.05 });
    rows.forEach((color, i) => {
      const row = { id: `rgb${i}`, geometry: "box", color, roughness: 0.25, y: -1.437, z: -0.5 + i * 0.2, scaleX: 2.75, scaleY: 0.012, scaleZ: 0.12, opacity: 0.95 };
      if (p.screenOn === false && p.rgbAt === null) Object.assign(row, { scaleX: 0.01, opacity: 0 });
      else if (p.rgbAt !== null) {
        const t0 = p.rgbAt + i * 0.08;
        Object.assign(row, { scaleX: 0.01, x: -1.37, opacity: 0, tracks: tracks([K("scaleX", [[t0, 0.01], [t0 + 0.7, 2.75, "easeOut"]]), K("x", [[t0, -1.37], [t0 + 0.7, 0, "easeOut"]]), K("opacity", [[t0, 0], [t0 + 0.15, 0.95]])]) });
      }
      o.push(row);
    });
    o.push({ id: "pad", geometry: "box", color: "#22252f", roughness: 0.4, y: -1.438, z: 0.75, scaleX: 0.9, scaleY: 0.01, scaleZ: 0.45 });
    o.push({ id: "hingeBar", geometry: "cylinder", material: "liquidMetal", color: p.trim, roughness: 0.2, y: HINGE[1], z: HINGE[2] - 0.01, rotationZ: 90, scaleX: 0.12, scaleY: 2.6, scaleZ: 0.12 });
    const lid = { id: "lid", geometry: "group", y: HINGE[1], z: HINGE[2], rotationX: p.lid === "open" ? LID_OPEN : 0 };
    if (p.lid === "opening") lid.physics = { start: p.openAt, impulses: [{ t: p.openAt, spinX: -40 }], springs: { rotationX: { to: LID_OPEN, k: 30, c: 7, from: p.openAt } } };
    o.push(lid);
    o.push({ id: "shell", parent: "lid", geometry: "box", color: p.body, roughness: 0.45, metalness: 0.4, y: 0.045, z: 1.08, scaleX: 3.2, scaleY: 0.06, scaleZ: 2.16 });
    o.push({ id: "trim", parent: "lid", geometry: "box", material: "liquidMetal", color: p.trim, roughness: 0.15, y: 0.045, z: 2.17, scaleX: 3.22, scaleY: 0.066, scaleZ: 0.04 });
    o.push({ id: "stripe", parent: "lid", geometry: "box", color: p.screenLow, roughness: 0.2, y: 0.08, z: 1.95, scaleX: 2.6, scaleY: 0.01, scaleZ: 0.025 });
    o.push({ id: "bezel", parent: "lid", geometry: "box", color: "#05060a", roughness: 0.5, y: 0.009, z: 1.08, scaleX: 3.1, scaleY: 0.01, scaleZ: 2.06 });
    o.push({ id: "screen", parent: "lid", geometry: "box", color: "#0b0f1a", roughness: 0.3, y: -0.002, z: 1.12, scaleX: 2.9, scaleY: 0.01, scaleZ: 1.84 });
    [["scrGlow", 1.12, 1.84, p.screen, 0.9, -0.012], ["scrTop", 1.78, 0.5, p.screenTop, 0.75, -0.022], ["scrLow", 0.45, 0.5, p.screenLow, 0.7, -0.022]].forEach(([id, z, sz, color, op, y], i) => {
      const obj = { id, parent: "lid", geometry: "box", color, roughness: 0.2, y, z, scaleX: 2.9, scaleY: 0.01, scaleZ: sz, opacity: p.screenOn === true ? op : 0 };
      if (typeof screenAt === "number") obj.tracks = tracks([K("opacity", [[screenAt + i * 0.12, 0], [screenAt + 0.1 + i * 0.12, Math.min(1, op * 1.1)], [screenAt + 0.5 + i * 0.12, op]])]);
      o.push(obj);
    });
    [-0.4, -0.12, 0.16].forEach((z, i) => o.push({ id: `port${i}`, geometry: "box", color: "#020203", roughness: 0.8, x: 1.602, y: -1.52, z, scaleX: 0.01, scaleY: 0.05, scaleZ: i === 2 ? 0.1 : 0.16 }));
    o.push({ id: "portLed", geometry: "box", color: p.screenLow, x: 1.603, y: -1.52, z: 0.42, scaleX: 0.01, scaleY: 0.02, scaleZ: 0.05 });
    o.push({ id: "frontBar", geometry: "box", color: p.screenLow, roughness: 0.2, y: -1.555, z: 1.102, scaleX: 2.4, scaleY: 0.012, scaleZ: 0.01 });
    if (p.exhaust) [-1, -0.33, 0.33, 1].forEach((x, i) => {
      const t0 = 0.1 + i * 0.35, per = 1.5;
      o.push({ id: `gas${i}`, geometry: "sphere", material: "gas", color: i % 2 ? p.screenLow : p.trim, seed: 7 + i, x, y: -1.45, z: -1.4, scaleX: 0.4, scaleY: 0.4, scaleZ: 0.4, opacity: 0,
        tracks: tracks([K("z", [[t0, -1.4], [t0 + per, -2.9]], true), K("y", [[t0, -1.45], [t0 + per, -0.75]], true), K("scaleX", [[t0, 0.4], [t0 + per, 1.6]], true),
          K("scaleY", [[t0, 0.4], [t0 + per, 1.3]], true), K("scaleZ", [[t0, 0.4], [t0 + per, 1.6]], true), K("opacity", [[t0, 0], [t0 + 0.4, 0.8], [t0 + per, 0]], true)]) });
    });
    const ang = p.lid === "closed" ? 0 : LID_OPEN;
    const parts = { screen: onLid([0, -0.02, 1.12], ang), lid: onLid([0, 0.08, 1.1], ang), keyboard: [0, -1.437, -0.1], trackpad: [0, -1.437, 0.75], hinge: [0, -1.44, -1.06],
      vents: [0, -1.5, -1.27], ports: [1.6, -1.52, -0.12], front: [0, -1.555, 1.1], base: [0, -1.52, 0.4] };
    return { objects: o, parts, center: p.lid === "closed" ? [0, -1.45, 0] : [0, -0.55, -0.35] };
  }
  function phoneModel(p, dur) {
    const o = [], screenOn = p.screenOn === true;
    o.push({ id: "frame", geometry: "box", material: "liquidMetal", color: p.trim, roughness: 0.2, scaleX: 1.6, scaleY: 3.2, scaleZ: 0.13 });
    o.push({ id: "back", geometry: "box", color: p.body, roughness: 0.35, metalness: 0.3, z: -0.005, scaleX: 1.56, scaleY: 3.16, scaleZ: 0.14 });
    o.push({ id: "glass", geometry: "box", color: "#05060a", roughness: 0.15, z: 0.07, scaleX: 1.54, scaleY: 3.14, scaleZ: 0.01 });
    [["scrGlow", 0, 2.9, p.screen, 0.9, 0.077], ["scrTop", 1.05, 0.8, p.screenTop, 0.75, 0.083], ["scrLow", -1.05, 0.8, p.screenLow, 0.7, 0.083]].forEach(([id, y, sy, color, op, z], i) => {
      const obj = { id, geometry: "box", color, roughness: 0.2, y, z, scaleX: 1.42, scaleY: sy, scaleZ: 0.01, opacity: screenOn ? op : 0 };
      if (typeof p.screenOn === "number" && p.screenOn + 0.5 + i * 0.12 <= dur) obj.tracks = [{ property: "opacity", keyframes: [{ time: r4(p.screenOn + i * 0.12), value: 0 }, { time: r4(p.screenOn + 0.5 + i * 0.12), value: op }] }];
      o.push(obj);
    });
    o.push({ id: "island", geometry: "box", color: "#000000", roughness: 0.3, y: 1.42, z: 0.09, scaleX: 0.36, scaleY: 0.09, scaleZ: 0.01 });
    o.push({ id: "bump", geometry: "box", color: p.body, roughness: 0.3, metalness: 0.4, x: -0.4, y: 1.12, z: -0.1, scaleX: 0.6, scaleY: 0.6, scaleZ: 0.06 });
    [[-0.53, 1.25], [-0.27, 1.25], [-0.53, 0.99]].forEach(([x, y], i) => o.push({ id: `lens${i}`, geometry: "cylinder", material: "glass", color: "#1a1d26", x, y, z: -0.14, rotationX: 90, scaleX: 0.2, scaleY: 0.04, scaleZ: 0.2 }));
    o.push({ id: "flashLed", geometry: "sphere", color: p.screenTop, x: -0.27, y: 0.99, z: -0.14, scaleX: 0.06, scaleY: 0.06, scaleZ: 0.03 });
    o.push({ id: "btnPower", geometry: "box", material: "liquidMetal", color: p.trim, x: 0.81, y: 0.55, scaleX: 0.03, scaleY: 0.4, scaleZ: 0.06 });
    o.push({ id: "btnVol", geometry: "box", material: "liquidMetal", color: p.trim, x: -0.81, y: 0.7, scaleX: 0.03, scaleY: 0.55, scaleZ: 0.06 });
    o.push({ id: "port", geometry: "box", color: "#020203", y: -1.6, scaleX: 0.3, scaleY: 0.02, scaleZ: 0.05 });
    const parts = { screen: [0, 0, 0.09], camera: [-0.4, 1.12, -0.14], island: [0, 1.42, 0.09], buttons: [0.82, 0.55, 0], frame: [0.8, -0.6, 0], port: [0, -1.6, 0], back: [0.3, -0.4, -0.08] };
    return { objects: o, parts, center: [0, 0, 0] };
  }

  return { LID_OPEN, HINGE, rotX, onLid, laptopModel, phoneModel };
});
