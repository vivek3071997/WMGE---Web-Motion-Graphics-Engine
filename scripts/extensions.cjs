#!/usr/bin/env node
"use strict";
// Motion Forge extensions: install, link, list, check and scaffold add-on packages (for example the
// Character Builder Engine) without growing the core engine.
//   node scripts/extensions.cjs list
//   node scripts/extensions.cjs install <folder> [--link] [--force]   copy (or link, for development) into extensions/<id>
//   node scripts/extensions.cjs uninstall <id>
//   node scripts/extensions.cjs check [id]                           load, validate and compile each extension's example spec
//   node scripts/extensions.cjs new <id> --subject <noun> [--out folder]  scaffold a single-subject extension from the template
//   node scripts/extensions.cjs preview <spec> [--format F] [--palette P] [--out dir]  draw a PNG model sheet per extension model
//   node scripts/extensions.cjs approve <spec> [--format F] [--palette P]  record the user's approval of the previewed models
//   node scripts/extensions.cjs approvals <spec>                     show which models in a spec are approved
// Approval gate (docs/extensions/EXTENSION_GUIDELINES.md): every model an extension builds is shown to the user as a PNG
// and approved before full development. compose.cjs refuses specs whose extension models are not approved.
// An extension folder holds motion-extension.json {id, name, subject, version, api, main, license, description?, example?}
// and one UMD script (main) that registers in the browser and exports the extension object in Node.
// Extensions are code the user installs on purpose; specs and projects only name them.
const fs = require("node:fs");
const path = require("node:path");
const Ext = require("../src/extensions.js");

const ROOT = path.join(__dirname, "..");
const DEFAULT_DIR = path.join(ROOT, "extensions");
const ID = /^[a-z][a-z0-9-]{1,31}$/;
const RESERVED = new Set(["README.md", "registry.js", "installed.js", ".gitignore"]);

function readManifest(folder) {
  const file = path.join(folder, "motion-extension.json");
  if (!fs.existsSync(file)) throw new Error(`${folder}: no motion-extension.json (see docs/extensions/EXTENSIONS.md).`);
  let m;
  try { m = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`${file}: invalid JSON (${e.message}).`); }
  const bad = (msg) => { throw new Error(`${file}: ${msg}`); };
  if (!ID.test(m.id || "")) bad('"id" must be 2–32 lowercase letters, digits or "-".');
  if (typeof m.name !== "string" || !m.name.trim()) bad('"name" is required.');
  if (typeof m.subject !== "string" || !m.subject.trim()) bad('"subject" is required: the one kind of thing the extension builds, e.g. "character", "tree", "fire".');
  if (!/^\d+\.\d+\.\d+/.test(m.version || "")) bad('"version" must be semver.');
  if (m.api !== Ext.API) bad(`"api" is ${m.api}; this Motion Forge implements extension API ${Ext.API}.`);
  if (typeof m.license !== "string" || !m.license.trim()) bad('"license" is required (for example "MIT").');
  const inside = (rel, what) => {
    if (typeof rel !== "string" || path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) bad(`"${what}" must be a relative path inside the extension folder.`);
    if (!fs.existsSync(path.join(folder, rel))) bad(`"${what}" file ${rel} does not exist.`);
  };
  inside(m.main, "main");
  if (!/\.c?js$/.test(m.main)) bad('"main" must be a .js or .cjs file.');
  if (m.example !== undefined) inside(m.example, "example");
  return m;
}

// Loads one extension folder into the registry and checks it matches its manifest.
function loadFolder(folder, { registry = Ext } = {}) {
  const m = readManifest(folder), file = path.join(folder, m.main);
  delete require.cache[require.resolve(file)];
  const ext = require(file);
  if (!ext || ext.id !== m.id || ext.version !== m.version || ext.api !== m.api || ext.subject !== m.subject)
    throw new Error(`${file}: the exported extension (${ext && ext.id}@${ext && ext.version}, api ${ext && ext.api}, subject ${ext && ext.subject}) does not match motion-extension.json (${m.id}@${m.version}, api ${m.api}, subject ${m.subject}).`);
  if (registry.get(m.id)) registry.unregister(m.id);
  return { manifest: m, record: registry.register(ext) };
}

function installedFolders(dir = DEFAULT_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((n) => !RESERVED.has(n)).map((n) => path.join(dir, n))
    .filter((f) => { try { return fs.statSync(f).isDirectory() && fs.existsSync(path.join(f, "motion-extension.json")); } catch { return false; } });
}

// Called by compose.cjs, music.cjs and the connector before compiling specs. Broken extensions are
// reported and skipped so they cannot block unrelated clips; a spec that needs one still fails clearly.
function loadInstalled({ dir = DEFAULT_DIR, registry = Ext, quiet = false } = {}) {
  const loaded = [], failed = [];
  for (const folder of installedFolders(dir)) {
    try { loaded.push(loadFolder(folder, { registry }).record); }
    catch (e) { failed.push({ folder, error: e.message }); if (!quiet) console.warn(`[extensions] skipped ${path.basename(folder)}: ${e.message}`); }
  }
  return { loaded, failed };
}

// extensions/installed.js tells the studio (index.html → extensions/registry.js) which scripts to load.
function writeBrowserIndex(dir = DEFAULT_DIR) {
  const entries = installedFolders(dir).map((f) => {
    const m = readManifest(f);
    return { id: m.id, version: m.version, src: path.relative(ROOT, path.join(dir, path.basename(f), m.main)).split(path.sep).join("/") };
  });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "installed.js"),
    `// Generated by scripts/extensions.cjs - do not edit. Lists the extensions the studio loads.\nwindow.MotionForgeInstalledExtensions = ${JSON.stringify(entries, null, 2)};\n`);
  return entries;
}

function isLink(p) { try { return fs.lstatSync(p).isSymbolicLink(); } catch { return false; } }

function install(src, { dir = DEFAULT_DIR, link = false, force = false } = {}) {
  const from = path.resolve(src), m = readManifest(from);
  // Validate the code before touching the install folder (loadFolder replaces any copy already loaded).
  const was = Ext.get(m.id);
  try { loadFolder(from); } finally { Ext.unregister(m.id); }
  const dest = path.join(dir, m.id);
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(dest) || isLink(dest)) {
    const old = fs.existsSync(path.join(dest, "motion-extension.json")) ? readManifest(dest) : null;
    if (!force && old && old.version === m.version && !link) throw new Error(`${m.id}@${m.version} is already installed (use --force to reinstall).`);
    removeInstalled(dest);
  }
  if (link) fs.symlinkSync(from, dest, process.platform === "win32" ? "junction" : "dir");
  else fs.cpSync(from, dest, { recursive: true, filter: (p) => !path.relative(from, p).split(path.sep).some((x) => x === "node_modules" || x === ".git") });
  writeBrowserIndex(dir);
  if (was) loadFolder(dest);
  return { manifest: m, dest, link };
}

// Removes an installed copy, or only the link for a linked development folder (never its target).
function removeInstalled(dest) {
  if (isLink(dest)) fs.unlinkSync(dest);
  else fs.rmSync(dest, { recursive: true, force: true });
}

function uninstall(id, { dir = DEFAULT_DIR } = {}) {
  if (!ID.test(id || "")) throw new Error(`"${id}" is not an extension id.`);
  const dest = path.join(dir, id);
  if (!fs.existsSync(dest) && !isLink(dest)) throw new Error(`${id} is not installed.`);
  removeInstalled(dest);
  Ext.unregister(id);
  writeBrowserIndex(dir);
}

// Loads every installed extension (or one) and compiles its example spec in each declared format.
function check(id, { dir = DEFAULT_DIR } = {}) {
  const C = require("../src/composer.js"), M = require("../src/engine.js");
  const results = [];
  for (const folder of installedFolders(dir)) {
    const name = path.basename(folder);
    if (id && name !== id) continue;
    const r = { id: name, ok: true, notes: [] };
    try {
      const { manifest, record } = loadFolder(folder);
      r.version = manifest.version;
      r.notes.push(`${record.components.length} component(s): ${record.components.join(", ")}`);
      if (manifest.example) {
        const spec = JSON.parse(fs.readFileSync(path.join(folder, manifest.example), "utf8"));
        const { project, report } = C.compose(spec);
        M.assertValid(project);
        r.notes.push(`example compiles: ${report.scenes.length} scene(s), ${report.scenes.reduce((s, x) => s + x.layers, 0)} layers, ${report.cues} cues`);
      } else r.notes.push("no example spec (add \"example\" to motion-extension.json)");
    } catch (e) { r.ok = false; r.notes.push(e.message); }
    results.push(r);
  }
  if (id && !results.length) throw new Error(`${id} is not installed.`);
  return results;
}

// Scaffolds a new extension (outside the engine repo by default) from the comic-burst template.
function scaffold(id, { out, subject } = {}) {
  if (!ID.test(id || "")) throw new Error('Extension id must be 2–32 lowercase letters, digits or "-", starting with a letter.');
  if (!/^[a-z][a-z-]{1,31}$/.test(subject || "")) throw new Error('Give the one subject the extension builds: --subject character (or tree, table, ball, water, fire, ...).');
  const dest = path.resolve(out || path.join(ROOT, "..", `motion-forge-${id}`));
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(`${dest} already exists and is not empty.`);
  const tpl = path.join(ROOT, "examples", "extensions", "comic-burst");
  fs.mkdirSync(dest, { recursive: true });
  const sub = (s) => s.replace(/impact-burst/g, subject).replace(/comic-burst@\^1/g, `${id}@^0`).replace(/comic-burst/g, id).replace(/Comic burst \(example\)/g, id)
    .replace(/"version": "1\.0\.0"|version: "1\.0\.0"/g, (x) => x.replace("1.0.0", "0.1.0"));
  for (const f of ["index.js", "motion-extension.json", "example.spec.json"]) fs.writeFileSync(path.join(dest, f), sub(fs.readFileSync(path.join(tpl, f), "utf8")));
  fs.writeFileSync(path.join(dest, "README.md"), `# ${id}\n\nA Motion Forge detail extension for one subject: **${subject}** (extension API ${Ext.API}).\n` +
    "Follow docs/extensions/EXTENSION_GUIDELINES.md in the engine repository: one subject, detail beyond the core engine, and a PNG model sheet the user approves before full development.\n\n" +
    "```sh\n# from the engine repository\nnode scripts/extensions.cjs install " + dest.split(path.sep).join("/") + " --link\nnode scripts/extensions.cjs check " + id + "\n```\n");
  return dest;
}

function main(argv = process.argv.slice(2)) {
  const [cmd, arg] = argv, flag = (f) => argv.includes(`--${f}`), opt = (f) => { const i = argv.indexOf(`--${f}`); return i >= 0 ? argv[i + 1] : undefined; };
  if (cmd === "list" || !cmd) {
    const { loaded, failed } = loadInstalled({ quiet: true });
    if (!loaded.length && !failed.length) console.log("No extensions installed. Install one with: node scripts/extensions.cjs install <folder>");
    for (const r of loaded) console.log(`${r.id}@${r.version}  [${r.subject}]  ${r.name}${isLink(path.join(DEFAULT_DIR, r.id)) ? "  (linked)" : ""}\n  components: ${r.components.join(", ")}`);
    for (const f of failed) console.log(`BROKEN ${path.basename(f.folder)}: ${f.error}`);
    return;
  }
  if (cmd === "install") {
    if (!arg) throw new Error("Usage: node scripts/extensions.cjs install <folder> [--link] [--force]");
    const r = install(arg, { link: flag("link"), force: flag("force") });
    console.log(`Installed ${r.manifest.id}@${r.manifest.version} ${r.link ? "(linked to " + path.resolve(arg) + ")" : "into " + r.dest}. Reload the studio to use it.`);
    return;
  }
  if (cmd === "uninstall") { uninstall(arg); console.log(`Uninstalled ${arg}.`); return; }
  if (cmd === "check") {
    const res = check(arg);
    if (!res.length) console.log("No extensions installed.");
    for (const r of res) console.log(`${r.ok ? "OK " : "FAIL"} ${r.id}${r.version ? "@" + r.version : ""}\n  ${r.notes.join("\n  ")}`);
    if (res.some((r) => !r.ok)) process.exitCode = 1;
    return;
  }
  if (cmd === "new") { const d = scaffold(arg, { out: opt("out"), subject: opt("subject") }); console.log(`Scaffolded ${arg} (subject: ${opt("subject")}) in ${d}`); return; }
  if (cmd === "preview") return preview(arg, { format: opt("format"), palette: opt("palette"), out: opt("out"), browser: opt("browser") }).then((r) => {
    if (!r.models.length) { console.log("This spec uses no extension models; nothing to approve."); return; }
    for (const m of r.models) console.log(`model sheet: ${m.png}\n  ${m.use} "${m.id}" (${m.subject}, ${m.views.join(" / ")})`);
    console.log(`Show these PNGs to the user and ask for approval. On approval run: node scripts/extensions.cjs approve ${arg}${opt("format") ? ` --format ${opt("format")}` : ""}`);
  });
  if (cmd === "approve") {
    const r = approve(arg, { format: opt("format"), palette: opt("palette") });
    console.log(`Approved ${r.approved.map((m) => `${m.use} "${m.id}"`).join(", ")}. Recorded in ${r.file}. Full development can continue.`);
    return;
  }
  if (cmd === "approvals") {
    const { models, missing, file } = status(arg, { format: opt("format"), palette: opt("palette") });
    if (!models.length) console.log("This spec uses no extension models.");
    for (const m of models) console.log(`${missing.includes(m) ? "NEEDS APPROVAL" : "approved      "}  ${m.use} "${m.id}" (${m.subject})`);
    console.log(`approvals file: ${file}`);
    return;
  }
  throw new Error(`Unknown command "${cmd}". Use list, install, uninstall, check, new, preview, approve or approvals.`);
}

// ---------------- PNG model sheets and the approval gate ----------------
const stemOf = (specPath) => path.basename(specPath).replace(/\.spec\.json$|\.json$/i, "");
const approvalsFile = (specPath) => path.join(path.dirname(path.resolve(specPath)), `${stemOf(specPath)}.models.json`);
const pendingFile = (specPath) => path.join(path.dirname(path.resolve(specPath)), `${stemOf(specPath)}.models.pending.json`);
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return fallback; } };
function compileSpec(specPath, { format, palette } = {}) {
  const C = require("../src/composer.js");
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8").replace(/^\uFEFF/, ""));
  const fmt = format || spec.format || "16:9";
  return { spec, format: fmt, ...C.compose(spec, { format: fmt, palette }) };
}

// Models in a compiled report that the user has not approved (used by compose.cjs before any development output).
function unapproved(specPath, report) {
  if (!report.models || !report.models.length) return [];
  const ok = new Set((readJson(approvalsFile(specPath), { approved: [] }).approved || []).map((m) => m.key));
  return report.models.filter((m) => !ok.has(m.key));
}
function gateMessage(specPath, missing, format) {
  return `Extension models need the user's approval before full development: ${missing.map((m) => `${m.use} "${m.id}"`).join(", ")}.\n` +
    `  1. node scripts/extensions.cjs preview ${specPath}${format ? ` --format ${format}` : ""}   (draws a PNG model sheet per model)\n` +
    "  2. Show the PNGs to the user and ask them to approve or request changes.\n" +
    `  3. On approval: node scripts/extensions.cjs approve ${specPath}${format ? ` --format ${format}` : ""}`;
}
function status(specPath, opts = {}) {
  loadInstalled({ quiet: true });
  const { report } = compileSpec(specPath, opts);
  return { models: report.models, missing: unapproved(specPath, report), file: approvalsFile(specPath) };
}

// One model sheet per extension model: the model alone, in each view its component's sheet() defines.
function modelSheetSpec(spec, m, format) {
  const def = Ext.component(m.use);
  let views = def.sheet ? def.sheet({ ...m.params, id: m.id }) : [{ label: "model" }];
  if (!Array.isArray(views) || views.length < 1 || views.length > 6) throw new Error(`${m.use}: sheet() must return 1–6 views.`);
  const used = new Set();
  views = views.map((v, i) => {
    let label = String((v && v.label) || `view-${i + 1}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `view-${i + 1}`;
    while (used.has(label)) label += "-b";
    used.add(label);
    const duration = Number.isFinite(v.duration) ? v.duration : 2;
    return { label, duration, time: Math.min(Number.isFinite(v.time) ? v.time : duration * 0.9, duration - 0.02), params: (v && v.params) || {} };
  });
  const sheet = { spec: 1, name: `${m.use} ${m.id} model sheet`, format, palette: spec.palette, extensions: spec.extensions, autoSound: false,
    ...(spec.design ? { design: spec.design } : {}), ...(spec.fit !== undefined ? { fit: spec.fit } : {}), ...(spec.seed !== undefined ? { seed: spec.seed } : {}),
    scenes: views.map((v) => ({ id: v.label, duration: v.duration, components: [{ use: m.use, id: m.id, ...m.params, ...v.params }] })) };
  let t = 0;
  const times = views.map((v) => { const at = t + v.time; t += v.duration; return Math.round(at * 1000) / 1000; });
  return { sheet, times, views: views.map((v) => v.label) };
}

async function preview(specPath, { format, palette, out, browser, size = 720 } = {}) {
  if (!specPath) throw new Error("Usage: node scripts/extensions.cjs preview <spec.json> [--format F] [--palette P] [--out dir]");
  loadInstalled({ quiet: true });
  const C = require("../src/composer.js"), { contactSheet, loadConfig } = require("./compose.cjs");
  const { spec, format: fmt, report } = compileSpec(specPath, { format, palette });
  const outDir = path.resolve(out || path.dirname(path.resolve(specPath)));
  fs.mkdirSync(outDir, { recursive: true });
  const cfg = loadConfig(), models = [];
  for (const m of report.models) {
    const { sheet, times, views } = modelSheetSpec(spec, m, fmt);
    const { project } = C.compose(sheet, { format: fmt, palette });
    const png = path.join(outDir, `${stemOf(specPath)}.${m.id}.model.png`);
    await contactSheet(project, png, times, browser || cfg.browser, { size, cols: Math.min(views.length, project.width >= project.height ? 3 : 4), gpu: !!cfg.render?.gpu });
    models.push({ use: m.use, id: m.id, subject: m.subject, extension: m.extension, key: m.key, png, views });
  }
  if (models.length) fs.writeFileSync(pendingFile(specPath), JSON.stringify({ spec: path.basename(specPath), format: fmt, models }, null, 2) + "\n");
  return { models };
}

// Approves exactly the models that were previewed; if the spec changed since, the user must see a new PNG first.
function approve(specPath, opts = {}) {
  if (!specPath) throw new Error("Usage: node scripts/extensions.cjs approve <spec.json> [--format F]");
  loadInstalled({ quiet: true });
  const { report } = compileSpec(specPath, opts);
  if (!report.models.length) throw new Error("This spec uses no extension models; nothing to approve.");
  const pending = readJson(pendingFile(specPath), null);
  const shown = new Set(((pending && pending.models) || []).map((m) => m.key));
  const notShown = report.models.filter((m) => !shown.has(m.key));
  if (notShown.length)
    throw new Error(`Not previewed in its current form: ${notShown.map((m) => `${m.use} "${m.id}"`).join(", ")}. Run node scripts/extensions.cjs preview ${specPath} and show the PNG first.`);
  const file = approvalsFile(specPath), data = readJson(file, { approved: [] });
  const byKey = new Map((data.approved || []).map((m) => [m.key, m]));
  const approved = report.models.map((m) => { const p = pending.models.find((x) => x.key === m.key);
    const rec = { use: m.use, id: m.id, subject: m.subject, key: m.key, png: path.basename(p.png), approvedAt: new Date().toISOString() };
    byKey.set(m.key, rec); return rec; });
  fs.writeFileSync(file, JSON.stringify({ note: "Models the user approved from PNG model sheets (scripts/extensions.cjs). Delete an entry to require approval again.", approved: [...byKey.values()] }, null, 2) + "\n");
  fs.rmSync(pendingFile(specPath), { force: true });
  return { approved, file };
}

module.exports = { readManifest, loadFolder, loadInstalled, installedFolders, writeBrowserIndex, install, uninstall, check, scaffold,
  preview, approve, status, unapproved, gateMessage, modelSheetSpec, approvalsFile, DEFAULT_DIR };
if (require.main === module) {
  try { Promise.resolve(main()).catch((e) => { console.error(e.message); process.exitCode = 1; }); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
