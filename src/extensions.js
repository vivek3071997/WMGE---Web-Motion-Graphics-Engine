/* Motion Forge extension registry - MIT. Works in Node and the browser (no DOM access).
   An extension is code the user installs on purpose (scripts/extensions.cjs install). It adds
   composer components that expand into ordinary engine layers at build time, so compiled
   projects stay plain data and render without the extension. Projects and specs never carry
   code, paths or URLs: a spec may only *name* the extensions it needs ("extensions": ["cbe"]).
   Rules (docs/extensions/EXTENSION_GUIDELINES.md): one extension = one subject (characters, trees, water, fire...),
   and every model an extension builds is approved by the user from a PNG model sheet before full
   development (scripts/extensions.cjs preview/approve; compose.cjs refuses unapproved models). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MotionForgeExtensions = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const API = 1; // extension API major version this engine implements
  const SUBJECT = /^[a-z][a-z-]{1,31}$/;
  // A subject names one kind of thing. Catch-all subjects are refused: extensions are specialists.
  const GENERIC = new Set(["any", "all", "general", "generic", "misc", "miscellaneous", "object", "objects", "thing", "things", "element", "elements",
    "model", "models", "asset", "assets", "scene", "scenes", "everything", "stuff", "utility", "utilities", "tools", "toolkit", "kit", "components", "graphics", "effects"]);
  const MAX_COMPONENTS = 12;
  const ID = /^[a-z][a-z0-9-]{1,31}$/, NAME = /^[a-zA-Z][a-zA-Z0-9]{0,47}$/, SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
  const registry = new Map(); // id -> frozen extension record
  const components = new Map(); // "id.name" -> component definition
  let builtins = new Set();
  const listeners = [];

  function fail(at, msg) { throw new Error(`Extension ${at}: ${msg}`); }
  // Built-in component names are reserved (set by the composer once it loads).
  function reserve(names) { builtins = new Set(names); }

  function checkComponent(id, name, def) {
    const at = `${id}.${name}`;
    if (!NAME.test(name)) fail(id, `component name "${name}" must be letters and digits (start with a letter, max 48).`);
    if (!def || typeof def !== "object") fail(at, "component must be an object.");
    if (typeof def.build !== "function") fail(at, "component needs build(ctx, params, children, parent, box).");
    if (typeof def.doc !== "string" || def.doc.length < 10) fail(at, "component needs a doc string (one or two sentences for agents).");
    if (!def.params || typeof def.params !== "object" || Array.isArray(def.params)) fail(at, "component needs a params object with defaults.");
    for (const k of Object.keys(def.params)) if (k === "use" || k === "in") fail(at, `param "${k}" is reserved.`);
    if (def.required && (!Array.isArray(def.required) || def.required.some((r) => !(r in def.params)))) fail(at, "required must list names that appear in params.");
    // model: the params that define what the model looks like (not timing or placement). Their values are
    // hashed for the approval gate, so changing any of them needs a new approved PNG.
    if (!Array.isArray(def.model) || !def.model.length || def.model.some((m) => typeof m !== "string" || !(m in def.params) || m === "id"))
      fail(at, 'component needs model: the list of params (from params, not "id") that define how the model looks, for PNG approval.');
    if (def.sheet !== undefined && typeof def.sheet !== "function") fail(at, "sheet must be a function returning 1–6 views [{label, params?, time?, duration?}].");
  }

  // ext: {id, name, version, api, description?, license?, components: {name: {doc, params, required?, build}}, guide?}
  function register(ext) {
    if (!ext || typeof ext !== "object") fail("?", "register() needs an extension object.");
    const id = ext.id;
    if (typeof id !== "string" || !ID.test(id)) fail(String(id), 'id must be 2–32 lowercase letters, digits or "-" and start with a letter.');
    if (registry.has(id)) fail(id, "is already registered (uninstall the other copy or rename it).");
    if (ext.api !== API) fail(id, `targets extension API ${ext.api}; this Motion Forge implements API ${API}. Update the extension or the engine.`);
    if (typeof ext.name !== "string" || !ext.name.trim()) fail(id, "needs a display name.");
    if (typeof ext.subject !== "string" || !SUBJECT.test(ext.subject)) fail(id, 'needs subject: the one kind of thing it builds, lowercase, e.g. "character", "tree", "water", "fire".');
    if (GENERIC.has(ext.subject)) fail(id, `subject "${ext.subject}" is a catch-all; an extension specialises in one subject (e.g. "character", "tree", "fire").`);
    if (typeof ext.version !== "string" || !SEMVER.test(ext.version)) fail(id, "version must be semver, e.g. 0.1.0.");
    if (!ext.components || typeof ext.components !== "object" || !Object.keys(ext.components).length) fail(id, "must provide at least one component.");
    if (Object.keys(ext.components).length > MAX_COMPONENTS) fail(id, `has more than ${MAX_COMPONENTS} components; keep one subject per extension and split the rest out.`);
    for (const [name, def] of Object.entries(ext.components)) {
      checkComponent(id, name, def);
      if (builtins.has(`${id}.${name}`)) fail(id, `component ${id}.${name} clashes with a built-in.`);
    }
    if (ext.guide !== undefined && typeof ext.guide !== "string") fail(id, "guide must be a string.");
    const record = Object.freeze({ id, name: ext.name, subject: ext.subject, version: ext.version, api: ext.api, description: ext.description || "", license: ext.license || "",
      guide: ext.guide || "", components: Object.freeze(Object.keys(ext.components).map((n) => `${id}.${n}`)) });
    registry.set(id, record);
    for (const [name, def] of Object.entries(ext.components)) components.set(`${id}.${name}`, Object.freeze({ ...def, extension: id }));
    listeners.forEach((fn) => fn(record));
    return record;
  }
  function unregister(id) {
    const rec = registry.get(id);
    if (!rec) return false;
    rec.components.forEach((n) => components.delete(n));
    registry.delete(id);
    return true;
  }
  const reset = () => { [...registry.keys()].forEach(unregister); };
  const list = () => [...registry.values()];
  const get = (id) => registry.get(id) || null;
  const component = (name) => components.get(name) || null;
  const componentNames = () => [...components.keys()];
  const onRegister = (fn) => { listeners.push(fn); };

  // Stable 53-bit hash (cyrb53) of JSON with sorted keys.
  function stable(v) {
    if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
    if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
    return JSON.stringify(v === undefined ? null : v);
  }
  function hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
  }
  // The approval identity of one model: extension, its major.minor version, component and model params.
  // (A patch release keeps approvals; a minor or major release asks for a fresh look.)
  function model(use, p) {
    const def = components.get(use);
    if (!def) return null;
    const rec = registry.get(def.extension), params = {};
    for (const k of def.model) params[k] = p[k];
    const ver = rec.version.split(/[-+]/)[0].split(".").slice(0, 2).join(".");
    return { use, id: p.id, extension: rec.id, subject: rec.subject, params, key: hash(stable({ x: rec.id, v: ver, use, params })) };
  }

  // Spec requirement strings: "id" or "id@>=1.2.0" / "id@^1" / "id@1.2.3".
  function satisfies(version, range) {
    if (!range) return true;
    const v = version.split(/[-+]/)[0].split(".").map(Number);
    const m = /^(\^|>=|~)?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(range);
    if (!m) return false;
    const r = [Number(m[2]), Number(m[3] || 0), Number(m[4] || 0)], cmp = v[0] - r[0] || v[1] - r[1] || v[2] - r[2];
    if (m[1] === ">=") return cmp >= 0;
    if (m[1] === "^") return v[0] === r[0] && cmp >= 0;
    if (m[1] === "~") return v[0] === r[0] && v[1] === r[1] && cmp >= 0;
    return cmp === 0 || (m[3] === undefined && v[0] === r[0]);
  }
  function requireAll(reqs, at = "spec") {
    if (reqs === undefined) return;
    if (!Array.isArray(reqs) || reqs.some((r) => typeof r !== "string")) throw new Error(`${at}.extensions must be an array of names like "cbe" or "cbe@^1".`);
    for (const r of reqs) {
      const [id, range] = r.split("@"), rec = registry.get(id);
      if (!ID.test(id || "")) throw new Error(`${at}.extensions: "${r}" is not an extension name.`);
      if (!rec) throw new Error(`This spec needs the "${id}" extension, which is not installed. Install it with: node scripts/extensions.cjs install <folder> (then reload the studio).`);
      if (!satisfies(rec.version, range)) throw new Error(`This spec needs ${id}@${range}; version ${rec.version} is installed.`);
    }
  }
  // Prompt-sized reference of extension components (appended to the composer guide).
  function reference() {
    const fmt = (v) => JSON.stringify(v);
    return list().map((x) => [`EXTENSION ${x.id} ${x.version} [subject: ${x.subject}] – ${x.name}${x.description ? `: ${x.description}` : ""}`, ...(x.guide ? [x.guide.trim()] : []),
      ...x.components.map((n) => { const d = components.get(n); return `- ${n}: ${d.doc}\n  params: ${Object.entries(d.params).map(([k, v]) => `${k}${(d.required || []).includes(k) ? "*" : ""}=${fmt(v)}`).join(", ")}`; })].join("\n")).join("\n");
  }

  // Browser: scripts/extensions.cjs writes extensions/installed.js, which calls MotionForgeExtensions.install([...]).
  // load() injects each extension script and resolves `ready` when all have run (missing ones are reported, not fatal).
  let resolveReady;
  const ready = new Promise((r) => (resolveReady = r));
  const errors = [];
  function install(entries, loadScript) {
    if (!Array.isArray(entries) || !entries.length || typeof loadScript !== "function") { resolveReady(list()); return ready; }
    Promise.all(entries.map((e) => loadScript(e.src).catch(() => errors.push(`${e.id}: could not load ${e.src}`))))
      .then(() => resolveReady(list()));
    return ready;
  }
  const done = () => resolveReady(list());

  return { API, model, stable, hash, register, unregister, reset, list, get, component, componentNames, reference, requireAll, satisfies, reserve, onRegister, install, ready, done, errors };
});
