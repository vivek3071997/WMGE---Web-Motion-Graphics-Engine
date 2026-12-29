/* Motion Forge — MIT. Series styles: one shared style file inlined into each project at build time.
   Pure data transform (no DOM, file access or expressions); scripts/lib/tools.cjs reads the files. */
(function (root, factory) {
  const api = factory(typeof module === "object" && module.exports ? require("./engine.js") : root.MotionForge);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MotionSeries = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
  "use strict";
  const STYLE_KEYS = ["$comment", "version", "name", "width", "height", "fps", "theme", "background", "assets", "typeScale", "components"];
  const TYPE_KEYS = ["fontSize", "fontWeight", "fontFamily", "lineHeight", "letterSpacing", "align", "wrap", "fill", "stroke", "strokeWidth",
    "shadowBlur", "shadowX", "shadowY", "shadowColor", "opacity"];
  const COMPONENT_KEYS = ["$comment", "params", "layer", "layers", "width", "height"];
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const NAME = /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/;

  function validateStyle(style) {
    const errors = [], fail = (at, msg) => errors.push(`style${at}: ${msg}`);
    if (!isObj(style)) return ["style: expected an object"];
    for (const k of Object.keys(style)) if (!STYLE_KEYS.includes(k)) fail(`.${k}`, "unknown field");
    if (style.version !== undefined && style.version !== 1) fail(".version", "expected 1");
    if (style.theme !== undefined && !(typeof style.theme === "string" ? Object.hasOwn(M.THEMES, style.theme) : isObj(style.theme)))
      fail(".theme", `use a palette object or ${Object.keys(M.THEMES).join(", ")}`);
    for (const k of ["background", "assets", "typeScale", "components"])
      if (style[k] !== undefined && !isObj(style[k])) fail(`.${k}`, "expected an object");
    for (const [name, t] of Object.entries(isObj(style.typeScale) ? style.typeScale : {})) {
      if (!NAME.test(name)) fail(`.typeScale.${name}`, "use a letter followed by letters, digits, _ or -");
      if (!isObj(t)) { fail(`.typeScale.${name}`, "expected an object"); continue; }
      for (const k of Object.keys(t)) if (!TYPE_KEYS.includes(k)) fail(`.typeScale.${name}.${k}`, `unknown field; use ${TYPE_KEYS.join(", ")}`);
    }
    for (const [name, c] of Object.entries(isObj(style.components) ? style.components : {})) {
      const at = `.components.${name}`;
      if (!NAME.test(name)) fail(at, "use a letter followed by letters, digits, _ or -");
      if (!isObj(c)) { fail(at, "expected an object"); continue; }
      for (const k of Object.keys(c)) if (!COMPONENT_KEYS.includes(k)) fail(`${at}.${k}`, "unknown field");
      if ((c.layer === undefined) === (c.layers === undefined)) fail(at, "give exactly one of layer (one layer) or layers (a group)");
      if (c.layer !== undefined && !isObj(c.layer)) fail(`${at}.layer`, "expected a layer object");
      if (c.layers !== undefined && (!Array.isArray(c.layers) || !c.layers.length || c.layers.length > 100 || c.layers.some((l) => !isObj(l) || typeof l.id !== "string")))
        fail(`${at}.layers`, "expected 1-100 layer objects, each with an id");
      if (c.params !== undefined && !isObj(c.params)) fail(`${at}.params`, "expected an object of default values");
      for (const l of [c.layer, ...(Array.isArray(c.layers) ? c.layers : [])])
        if (isObj(l) && l.use !== undefined) fail(at, "components cannot use other components");
    }
    return errors;
  }

  // "{{name}}" alone keeps the parameter's type (numbers stay numbers); inside text it is substituted as text.
  function fill(value, params, at, errors) {
    if (typeof value === "string") {
      const whole = /^\{\{([a-zA-Z][\w-]*)\}\}$/.exec(value);
      if (whole) {
        if (!Object.hasOwn(params, whole[1])) { errors.push(`${at}: unknown parameter ${whole[1]}`); return value; }
        return params[whole[1]];
      }
      return value.replace(/\{\{([a-zA-Z][\w-]*)\}\}/g, (m, k) => {
        if (!Object.hasOwn(params, k)) { errors.push(`${at}: unknown parameter ${k}`); return m; }
        return String(params[k]);
      });
    }
    if (Array.isArray(value)) return value.map((v) => fill(v, params, at, errors));
    if (isObj(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v, params, at, errors)]));
    return value;
  }

  function applyTextStyle(layer, style, at, errors) {
    if (layer.textStyle === undefined) return layer;
    const { textStyle, ...rest } = layer;
    const preset = style.typeScale?.[textStyle];
    if (!preset) { errors.push(`${at}.textStyle: unknown type style ${textStyle}; use ${Object.keys(style.typeScale || {}).join(", ") || "a typeScale entry"}`); return rest; }
    return { ...clone(preset), ...rest };
  }

  // Expands one layer of a project: text styles and component instances ({"use": "card", "id": ..., "with": {...}}).
  function expand(layer, style, at, errors) {
    if (!isObj(layer) || layer.use === undefined) return [isObj(layer) ? applyTextStyle(layer, style, at, errors) : layer];
    const { use, with: given = {}, ...instance } = layer;
    const c = style.components?.[use];
    if (!c) { errors.push(`${at}.use: unknown component ${use}; use ${Object.keys(style.components || {}).join(", ") || "a components entry"}`); return []; }
    if (!isObj(given)) { errors.push(`${at}.with: expected an object of parameter values`); return []; }
    if (typeof instance.id !== "string") { errors.push(`${at}.id: a component instance needs an id`); return []; }
    const params = { ...(c.params || {}), ...given };
    for (const k of Object.keys(given)) if (!Object.hasOwn(c.params || {}, k)) errors.push(`${at}.with.${k}: unknown parameter; use ${Object.keys(c.params || {}).join(", ") || "none"}`);
    if (c.layer) {
      const base = applyTextStyle(fill(clone(c.layer), params, at, errors), style, at, errors);
      return [applyTextStyle({ ...base, ...instance }, style, at, errors)];
    }
    // A multi-layer component becomes a group named by the instance id; its layers become children with prefixed ids.
    const local = new Set(c.layers.map((l) => l.id)), prefix = (id) => (local.has(id) ? `${instance.id}-${id}` : id);
    const group = { type: "group", width: c.width ?? 100, height: c.height ?? 100, ...instance };
    const children = c.layers.map((raw) => {
      const l = applyTextStyle(fill(clone(raw), params, at, errors), style, at, errors);
      l.id = prefix(l.id);
      for (const k of ["from", "to", "clipTo"]) if (typeof l[k] === "string") l[k] = prefix(l[k]);
      if (l.parentId !== undefined) l.parentId = prefix(l.parentId);
      // Connectors stay in stage space; every other layer rides on the instance group.
      else if (!(l.type === "line" && (l.from !== undefined || l.to !== undefined))) l.parentId = instance.id;
      return l;
    });
    return [group, ...children];
  }

  const themeOf = (t) => (typeof t === "string" ? M.THEMES[t] : isObj(t) ? t : undefined);

  // Returns { project, errors }: a self-contained version-1 project with the style merged in and `style` removed.
  function inline(project, style) {
    const errors = validateStyle(style);
    if (!isObj(project)) return { project, errors: [...errors, "project: expected an object"] };
    if (errors.length) return { project, errors };
    const { style: _ref, ...p } = clone(project);
    const out = { version: 1, ...p };
    for (const k of ["width", "height", "fps"]) if (out[k] === undefined && style[k] !== undefined) out[k] = style[k];
    out.theme = { ...(themeOf(style.theme) || {}), ...(themeOf(p.theme) || {}) };
    out.assets = { ...clone(style.assets || {}), ...(isObj(p.assets) ? p.assets : {}) };
    if (Array.isArray(out.scenes))
      out.scenes = out.scenes.map((s, si) => {
        if (!isObj(s)) return s;
        const scene = { ...s, background: { ...clone(style.background || {}), ...(isObj(s.background) ? s.background : {}) } };
        if (Array.isArray(s.layers)) scene.layers = s.layers.flatMap((l, li) => expand(l, style, `scenes[${si}].layers[${li}]`, errors));
        return scene;
      });
    return { project: out, errors };
  }

  return { inline, validateStyle, TYPE_KEYS };
});
