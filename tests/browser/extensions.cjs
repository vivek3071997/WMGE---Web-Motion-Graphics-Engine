"use strict";
// Studio extension loading: index.html → extensions/registry.js → extensions/installed.js → extension scripts.
// Requests are intercepted, so nothing is installed on disk. Needs Playwright (BROWSER_PATH may point to Chrome).
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  { spawn } = require("node:child_process"),
  { pathToFileURL } = require("node:url"),
  { chromium } = require("playwright");
const root = path.resolve(__dirname, "../..");
const example = path.join(root, "examples", "extensions", "comic-burst");
const spec = JSON.parse(fs.readFileSync(path.join(example, "example.spec.json"), "utf8"));

function serve() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(root, "scripts", "serve.cjs")], { env: { ...process.env, PORT: String(41000 + Math.floor(Math.random() * 20000)) }, stdio: ["ignore", "pipe", "inherit"] });
    child.stdout.on("data", (d) => { const m = /http:\/\/127\.0\.0\.1:(\d+)/.exec(String(d)); if (m) resolve({ child, url: `http://127.0.0.1:${m[1]}` }); });
    child.on("exit", (c) => reject(new Error(`serve.cjs exited ${c}`)));
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {}) });
  const { child, url } = await serve();
  let checks = 0;
  const ok = (m) => { checks++; console.log("PASS", m); };
  try {
    // 1. Nothing installed (file://): the studio still starts and the registry reports no extensions.
    let page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(root, "index.html")).href);
    await page.waitForFunction(() => window.ready);
    assert.deepEqual(await page.evaluate(() => MotionForgeExtensions.ready.then((l) => l.length)), 0);
    assert.deepEqual(errors, []);
    ok("studio starts with no extensions installed");
    await page.close();

    // 2. One installed extension: it loads, registers, and its component compiles in the studio.
    page = await browser.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/extensions/installed.js", (r) => r.fulfill({ contentType: "text/javascript",
      body: `window.MotionForgeInstalledExtensions = [{"id":"comic-burst","version":"1.0.0","src":"extensions/comic-burst/index.js"},{"id":"evil","version":"1.0.0","src":"https://example.com/x.js"}];` }));
    await page.route("**/extensions/comic-burst/index.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(example, "index.js"), "utf8") }));
    const remote = [];
    page.on("request", (r) => { if (!r.url().startsWith(url)) remote.push(r.url()); });
    await page.goto(`${url}/index.html`);
    await page.waitForFunction(() => window.ready);
    const ids = await page.evaluate(() => MotionForgeExtensions.ready.then((l) => l.map((x) => x.id)));
    assert.deepEqual(ids, ["comic-burst"]);
    assert.deepEqual(remote, [], "remote extension URLs are refused, never requested");
    assert.match(await page.evaluate(() => MotionForgeExtensions.errors.join(";")), /evil: could not load/);
    ok("installed extension registers; a remote URL in the list is refused");
    const res = await page.evaluate((s) => { const { project } = MotionComposer.compose(s); return { n: MotionForge.validate(project).length, ids: project.scenes[0].layers.map((l) => l.id) }; }, spec);
    assert.equal(res.n, 0);
    assert.ok(res.ids.includes("pow-outer"));
    assert.match(await page.evaluate(() => MotionComposer.guide()), /comic-burst\.burst/);
    ok("extension component compiles to a valid project in the studio and appears in the AI guide");
    assert.deepEqual(errors, []);
    ok("no page errors");

    // 3. The PNG model sheet drawn for approval (extensions.cjs preview).
    const os = require("node:os"), X = require("../../src/extensions.js"), CLI = require("../../scripts/extensions.cjs");
    X.register({ ...require(path.join(example, "index.js")) });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mf-sheet-")), file = path.join(dir, "pow.spec.json");
    fs.writeFileSync(file, JSON.stringify(spec));
    const r = await CLI.preview(file, { browser: process.env.BROWSER_PATH, size: 360 });
    assert.equal(r.models.length, 1);
    const png = fs.readFileSync(r.models[0].png);
    assert.equal(png.subarray(1, 4).toString(), "PNG");
    assert.ok(png.readUInt32BE(16) >= 700, "two views side by side");
    assert.ok(fs.existsSync(path.join(dir, "pow.models.pending.json")));
    assert.equal(CLI.approve(file).approved.length, 1);
    ok("preview draws a PNG model sheet that approve accepts");
  } finally {
    await browser.close();
    child.kill();
  }
  console.log(`${checks} extension browser checks passed`);
})().catch((e) => { console.error(e); process.exitCode = 1; });
