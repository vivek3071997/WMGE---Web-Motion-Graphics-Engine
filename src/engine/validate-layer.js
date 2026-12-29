/* Motion Forge engine: validates one layer. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../generated/icons.js"),
      require("../generated/elements.js"),
      require("./constants.js"),
      require("./values.js"),
      require("./checks.js"),
      require("./validate-scene3d.js"),
      require("./validate-tracks.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/validate-layer"] = factory(
      root.MotionIcons,
      root.MotionElements,
      parts["engine/constants"],
      parts["engine/values"],
      parts["engine/checks"],
      parts["engine/validate-scene3d"],
      parts["engine/validate-tracks"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (icons, elements, { TYPES, COMMON, SPECIFIC, FONT_FAMILIES, CLIP_TYPES, EFFECTS }, { colorValid }, { hint }, { validateScene3d }, { validateTracks }) {
  // l: the layer; a: its path in the project; s: its scene; ids: every layer in the scene by id.
  function validateLayer(checks, l, a, { s, ids, assets }) {
    const { fail, obj, keys, number, string, id } = checks;
    if (!obj(l)) {
      fail(a, "expected an object");
      return;
    }
    if (l.use !== undefined && l.type === undefined) {
      fail(a, `component "${l.use}" comes from a series style; inline the style first (scripts/validate.cjs file --inline out.json)`);
      return;
    }
    if (!TYPES.includes(l.type)) {
      fail(`${a}.type`, `use ${TYPES.join(", ")}`);
      return;
    }
    keys(l, [...COMMON, ...SPECIFIC[l.type]], a);
    id(l.id, `${a}.id`);
    string(l.name, 160, `${a}.name`);
    for (const k of ["x", "y", "x2", "y2"])
      number(l[k], -20000, 20000, `${a}.${k}`);
    for (const k of ["width", "height", "radius"])
      number(l[k], 0, 20000, `${a}.${k}`);
    number(l.rotation, -36000, 36000, `${a}.rotation`);
    number(l.scale, 0, 100, `${a}.scale`);
    number(l.opacity, 0, 1, `${a}.opacity`);
    number(l.strokeWidth, 0, 100, `${a}.strokeWidth`);
    number(l.shadowBlur, 0, 100, `${a}.shadowBlur`);
    number(l.shadowX, -500, 500, `${a}.shadowX`);
    number(l.shadowY, -500, 500, `${a}.shadowY`);
    if (l.shadowColor !== undefined && !colorValid(l.shadowColor))
      fail(`${a}.shadowColor`, "invalid shadow colour");
    number(l.start, 0, s.duration, `${a}.start`);
    number(l.end, 0, s.duration, `${a}.end`);
    if (l.end !== undefined && l.end < (l.start || 0))
      fail(a, "end must follow start");
    number(l.enterDuration, 0, 60, `${a}.enterDuration`);
    number(l.exitDuration, 0, 60, `${a}.exitDuration`);
    if (
      l.enter !== undefined &&
      !["none", "fade", "rise", "slide", "scale", "draw"].includes(l.enter)
    )
      fail(`${a}.enter`, "unknown entrance");
    for (const k of ["fill", "stroke"])
      if (l[k] !== undefined && !colorValid(l[k]))
        fail(`${a}.${k}`, "use hex, none or a theme token");
    if (l.hidden !== undefined && typeof l.hidden !== "boolean")
      fail(`${a}.hidden`, "expected true or false");
    if (l.parentId !== undefined) {
      if (!ids.has(l.parentId) || ids.get(l.parentId).type !== "group")
        fail(`${a}.parentId`, "must reference a group in this scene");
      let q = l;
      const seen = new Set([l.id]);
      let depth = 0;
      while (q.parentId && ids.has(q.parentId)) {
        if (seen.has(q.parentId)) {
          fail(a, "parent cycle");
          break;
        }
        seen.add(q.parentId);
        q = ids.get(q.parentId);
        if (++depth > 8) {
          fail(a, "maximum group depth is 8");
          break;
        }
      }
    }
    if (l.type === "text") {
      string(l.text, 5000, `${a}.text`, true);
      number(l.lineHeight, 0.5, 3, `${a}.lineHeight`);
      if (l.wrap !== undefined && typeof l.wrap !== "boolean")
        fail(`${a}.wrap`, "expected true or false");
    }
    if (["text", "counter", "chart"].includes(l.type) &&
        l.fontFamily !== undefined && !FONT_FAMILIES.includes(l.fontFamily))
      fail(`${a}.fontFamily`, "use sans, mono or serif");
    number(l.letterSpacing, -50, 200, `${a}.letterSpacing`);
    if (l.dash !== undefined) {
      string(l.dash, 80, `${a}.dash`);
      if (typeof l.dash === "string" &&
          (!/^\s*\d*\.?\d+([\s,]+\d*\.?\d+)*\s*$/.test(l.dash) ||
           !l.dash.split(/[\s,]+/).filter(Boolean).some((v) => Number(v) > 0)))
        fail(`${a}.dash`, "use pixel dash lengths such as \"10 8\" (at least one above 0)");
    }
    number(l.dashOffset, -100000, 100000, `${a}.dashOffset`);
    if (l.clipTo !== undefined) {
      const target = ids.get(l.clipTo);
      if (l.clipTo === l.id) fail(`${a}.clipTo`, "a layer cannot clip itself");
      else if (!target || !CLIP_TYPES.includes(target.type))
        fail(`${a}.clipTo`, "must reference a rect, circle or path layer in this scene");
      if (["scene3d", "effect", "video"].includes(l.type))
        fail(`${a}.clipTo`, "composited layers cannot be clipped; clip SVG layers or groups");
    }
    if (["text", "counter", "chart"].includes(l.type)) {
      number(l.fontSize, 1, 500, `${a}.fontSize`);
      number(l.fontWeight, 100, 900, `${a}.fontWeight`);
      if (
        l.align !== undefined &&
        !["left", "center", "right"].includes(l.align)
      )
        fail(`${a}.align`, "use left, center or right");
    }
    if (l.type === "icon" && !Object.hasOwn(icons, l.icon))
      fail(
        `${a}.icon`,
        typeof l.icon === "string" && Object.hasOwn(elements, l.icon)
          ? `"${l.icon}" is a Lucide symbol, not a Material icon: use {"type":"symbol","symbol":"${l.icon}"}`
          : `unknown Material icon${hint(l.icon, Object.keys(icons))}; see assets/material-icons/catalog.json, or assets/lucide/catalog.json for type symbol`,
      );
    if (l.type === "symbol" && !Object.hasOwn(elements, l.symbol))
      fail(
        `${a}.symbol`,
        typeof l.symbol === "string" && Object.hasOwn(icons, l.symbol)
          ? `"${l.symbol}" is a Material icon, not a Lucide symbol: use {"type":"icon","icon":"${l.symbol}"}`
          : `unknown Lucide symbol${hint(l.symbol, Object.keys(elements))}; see assets/lucide/catalog.json`,
      );
    if (["image", "video"].includes(l.type)) {
      if (!Object.hasOwn(assets, l.asset))
        fail(`${a}.asset`, "missing asset id");
      else if (!assets[l.asset]?.src?.startsWith(`data:${l.type === "image" ? "image" : "video"}/`))
        fail(`${a}.asset`, `expected a ${l.type} asset`);
      if (
        l.fit !== undefined &&
        !["contain", "cover", "stretch"].includes(l.fit)
      )
        fail(`${a}.fit`, "use contain, cover or stretch");
    }
    if (l.type === "video") {
      number(l.trim, 0, 36000, `${a}.trim`);
      number(l.playbackRate, 0.1, 8, `${a}.playbackRate`);
      if (l.loop !== undefined && typeof l.loop !== "boolean")
        fail(`${a}.loop`, "expected true or false");
    }
    if (["scene3d", "effect", "video"].includes(l.type) && l.parentId !== undefined)
      fail(`${a}.parentId`, "composited layers must be root layers; group objects inside a 3D scene");
    if (l.type === "effect") {
      if (!EFFECTS.includes(l.effect)) fail(`${a}.effect`, "unknown effect preset");
      number(l.intensity, 0, 1, `${a}.intensity`);
      number(l.speed, -10, 10, `${a}.speed`);
      number(l.seed, 0, 65535, `${a}.seed`);
      if (l.seed !== undefined && !Number.isInteger(l.seed)) fail(`${a}.seed`, "expected an integer");
    }
    if (l.type === "scene3d") validateScene3d(checks, l, a, s.duration);
    if (l.type === "line") {
      // Free-endpoint lines live in their parent group's space; connectors stay in stage space.
      if (l.parentId !== undefined && (l.from !== undefined || l.to !== undefined))
        fail(
          `${a}.parentId`,
          "connectors (from/to) must be root layers in stage coordinates; free-endpoint lines may have a parent group",
        );
      for (const k of ["from", "to"])
        if (
          l[k] !== undefined &&
          (!ids.has(l[k]) || ids.get(l[k]).type === "line")
        )
          fail(`${a}.${k}`, "must reference a non-line layer");
      for (const k of ["fromAnchor", "toAnchor"])
        if (
          l[k] !== undefined &&
          !["left", "right", "top", "bottom", "center"].includes(l[k])
        )
          fail(`${a}.${k}`, "unknown anchor");
      if (
        l.curve !== undefined &&
        !["straight", "bezier", "step"].includes(l.curve)
      )
        fail(`${a}.curve`, "use straight, bezier or step");
      number(l.particles, 0, 20, `${a}.particles`);
      if (l.arrow !== undefined && typeof l.arrow !== "boolean")
        fail(`${a}.arrow`, "expected true or false");
    }
    if (
      l.type === "path" &&
      (typeof l.d !== "string" ||
        l.d.length > 30000 ||
        !/^[MmZzLlHhVvCcSsQqTtAaEe\d.,+\s-]+$/.test(l.d))
    )
      fail(`${a}.d`, "use SVG path commands and numbers only");
    number(l.progress, 0, 1, `${a}.progress`);
    if (l.type === "counter") {
      for (const k of ["valueFrom", "valueTo"])
        number(l[k], -1e12, 1e12, `${a}.${k}`);
      number(l.decimals, 0, 6, `${a}.decimals`);
      string(l.prefix, 80, `${a}.prefix`);
      string(l.suffix, 80, `${a}.suffix`);
    }
    if (l.type === "chart") {
      if (
        !Array.isArray(l.values) ||
        !l.values.length ||
        l.values.length > 50 ||
        l.values.some((v) => !Number.isFinite(v) || v < 0 || v > 1e12)
      )
        fail(`${a}.values`, "provide 1–50 non-negative numbers");
      if (
        l.labels !== undefined &&
        (!Array.isArray(l.labels) ||
          l.labels.length !== l.values?.length ||
          l.labels.some((v) => typeof v !== "string" || v.length > 80))
      )
        fail(`${a}.labels`, "one short text label per value");
      if (
        l.colors !== undefined &&
        (!Array.isArray(l.colors) ||
          l.colors.length > 50 ||
          l.colors.some((v) => !colorValid(v)))
      )
        fail(`${a}.colors`, "provide colour values");
      number(l.maxValue, 0.001, 1e12, `${a}.maxValue`);
      number(l.barGap, 0, 0.9, `${a}.barGap`);
    }
    if (l.tracks !== undefined) validateTracks(checks, l, a, s.duration);
  }

  return { validateLayer };
});
