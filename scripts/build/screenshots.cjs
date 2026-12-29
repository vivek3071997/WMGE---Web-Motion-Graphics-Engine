"use strict";
// Takes the README screenshots of the current studio and clips. Run: npm run build:screenshots
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const out = path.join(root, "docs", "images");
const port = 41000 + Math.floor(Math.random() * 1000), base = `http://127.0.0.1:${port}/`;

// One frame from each clip: [demo, scene number, seconds].
const FRAMES = [["product-film-laptop", 2, 3], ["neon-league", 1, 6], ["arm-architecture", 0, 7], ["flowbench-tour", 2, 6], ["game-convo", 1, 2.5], ["aurora-fjord", 1, 4]];

async function openDemo(page, key) {
  // illustrations=0 keeps the user's own local artwork out of published pictures.
  await page.goto(`${base}?demo=${key}&illustrations=0`);
  await page.waitForFunction(() => window.MotionForgeApp && !document.querySelector("dialog[open]"));
  await page.waitForTimeout(700);
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = spawn(process.execPath, [path.join(root, "scripts", "serve.cjs")], { env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((resolve) => server.stdout.once("data", resolve));
  const browser = await chromium.launch({ headless: true, ...require("../lib/tools.cjs").browserLaunch(undefined, require("playwright")).launch });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    // Leave out extensions installed on this computer: the pictures show the core studio.
    await page.route(/extensions\/installed\.js/, (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
    await page.route(/assets\/undraw-local\//, (route) => route.abort());
    const shot = (name, options = {}) => page.screenshot({ path: path.join(out, name), type: "jpeg", quality: 86, ...options });
    const seek = (t) => page.evaluate((v) => {
      const s = document.getElementById("seek");
      s.value = v;
      s.dispatchEvent(new Event("input", { bubbles: true }));
    }, t);

    await openDemo(page, "technology");
    await seek(3.5);
    await page.evaluate(() => {
      const layer = MotionForgeApp.getProject().scenes[0].layers.find((l) => l.type === "text" && l.fontSize > 60);
      MotionForgeApp.select(layer.id);
    });
    await page.waitForTimeout(500);
    await shot("studio.jpg");
    await page.click("#ai-open");
    await page.fill("#ai-brief", "Launch video for our AI code review app");
    await page.waitForTimeout(500);
    await shot("ai-workspace.jpg");
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
    await page.click("#music-open");
    await page.waitForTimeout(500);
    await shot("music.jpg");

    await page.goto(base + "examples/demos/");
    await page.waitForTimeout(1200);
    await shot("demos.jpg");

    // Six clips on one sheet.
    const frames = [];
    for (const [key, scene, time] of FRAMES) {
      const project = JSON.parse(fs.readFileSync(path.join(root, JSON.parse(fs.readFileSync(path.join(root, "examples/demos/manifest.json"), "utf8")).find((d) => d.key === key).project), "utf8"));
      await page.goto(base + "?export=1");
      await page.waitForFunction(() => window.MotionForgeApp);
      await page.setViewportSize({ width: 960, height: 540 });
      await page.evaluate(async ([p, id, t]) => { MotionForgeApp.setProject(p); await renderFrame(id, t); }, [project, project.scenes[Math.min(scene, project.scenes.length - 1)].id, time]);
      await page.waitForTimeout(300);
      frames.push((await page.screenshot({ type: "png" })).toString("base64"));
    }
    await page.setViewportSize({ width: 1600, height: 602 });
    await page.setContent(`<style>body{margin:0;background:#0b0f1a;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}img{width:100%;display:block}</style>${frames.map((f) => `<img src="data:image/png;base64,${f}">`).join("")}`);
    await page.waitForTimeout(300);
    await shot("clips.jpg");
    console.log(`Wrote studio, ai-workspace, music, demos and clips to ${path.relative(root, out)}`);
  } finally {
    await browser.close();
    server.kill();
  }
})().catch((error) => { console.error(error); process.exit(1); });
