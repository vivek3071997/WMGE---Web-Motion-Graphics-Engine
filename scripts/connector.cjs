#!/usr/bin/env node
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod/v4");
const C = require("../src/composer.js");

const root = path.resolve(__dirname, "..");
const maxBody = 1024 * 1024;
const formats = Object.keys(C.FORMATS);
const palettes = Object.keys(C.PALETTES);
const text = (value) => ({ content: [{ type: "text", text: JSON.stringify(value) }] });

function createConnector({ token, outputDir }) {
  if (typeof token !== "string" || Buffer.byteLength(token) < 32)
    throw new Error("MOTION_CONNECTOR_TOKEN must be at least 32 bytes.");
  if (!outputDir || !path.isAbsolute(outputDir))
    throw new Error("MOTION_CONNECTOR_OUTPUT must be an absolute directory path.");
  fs.mkdirSync(outputDir, { recursive: true, mode: 0o700 });
  let running = null;
  const tokenHash = crypto.createHash("sha256").update(token).digest();
  const jobDir = (id) => path.join(outputDir, id);
  const stateFile = (id) => path.join(jobDir(id), "status.json");
  const validId = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
  const save = (job) => fs.writeFileSync(stateFile(job.id), JSON.stringify(job), { mode: 0o600 });
  function load(id) {
    if (!validId(id)) throw new Error("Invalid job ID.");
    let job;
    try { job = JSON.parse(fs.readFileSync(stateFile(id), "utf8")); }
    catch (error) {
      if (error.code === "ENOENT") throw new Error("Job not found.");
      throw error;
    }
    if (job.status === "running" && running !== id) {
      job.status = "failed";
      job.error = "The connector stopped before the job completed.";
      save(job);
    }
    return job;
  }
  function rejectBeds(value) {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (key === "bed") throw new Error("External music files are not supported by this connector.");
      rejectBeds(child);
    }
  }
  function submit({ spec, format, palette, mode, music }) {
    if (running) throw new Error("Another job is running; retry when it finishes.");
    rejectBeds(spec);
    const resolved = C.resolveVariants(spec, format);
    if (!Array.isArray(resolved.scenes) || resolved.scenes.length < 1 || resolved.scenes.length > 30 ||
        resolved.scenes.some((scene) => !scene || !Number.isFinite(scene.duration) || scene.duration <= 0) ||
        resolved.scenes.reduce((sum, scene) => sum + scene.duration, 0) > 120)
      throw new Error("Use 1-30 scenes with positive durations totalling at most 120 seconds.");
    if (resolved.fps !== undefined && (!Number.isFinite(resolved.fps) || resolved.fps < 1 || resolved.fps > 60))
      throw new Error("fps must be between 1 and 60.");
    const id = crypto.randomUUID(), dir = jobDir(id);
    fs.mkdirSync(dir, { mode: 0o700 });
    const job = { id, status: "running", mode, files: [] };
    fs.writeFileSync(path.join(dir, "clip.spec.json"), JSON.stringify(spec), { mode: 0o600 });
    save(job);
    const args = [path.join(root, "scripts", "compose.cjs"), path.join(dir, "clip.spec.json"),
      "--out", dir, "--name", "clip", "--format", format];
    if (palette) args.push("--palette", palette);
    if (music === "auto") args.push("--music", "auto");
    if (mode !== "project") args.push(mode === "stills" ? "--stills" : "--video");
    running = id;
    const child = spawn(process.execPath, args, { cwd: root, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let log = "";
    const append = (data) => { log = (log + data.toString()).slice(-16000); };
    child.stdout.on("data", append);
    child.stderr.on("data", append);
    let spawnError;
    child.once("error", (error) => { spawnError = error.message; });
    child.once("close", (code) => {
      try {
        job.status = code === 0 && !spawnError ? "completed" : "failed";
        if (job.status === "failed") job.error = spawnError || `Composer exited with code ${code}.`;
        job.log = log;
        const base = `clip-${format.replace(":", "x")}`;
        const names = ["clip.spec.json"];
        if (job.status === "completed") {
          names.push(`${base}.motion.json`);
          if (mode === "stills") names.push(`${base}.stills.png`);
          if (mode === "video") names.push(`${base}.mp4`);
        }
        job.files = names.filter((name) => fs.existsSync(path.join(dir, name)))
          .map((name) => ({ name, download: `/artifacts/${id}/${name}` }));
        save(job);
      } catch (error) {
        console.error("Could not save job status:", error);
      } finally { running = null; }
    });
    return job;
  }
  function serverForRequest() {
    const server = new McpServer({ name: "motion-forge", version: "1.0.0" },
      { instructions: "Use motion_reference first. Ask the user for format, palette and music. Submit stills for approval before submitting a video. Poll motion_job until finished. Downloads require the same bearer token." });
    server.registerTool("motion_reference", {
      description: "Get the motion spec language, formats and colour palettes.",
      inputSchema: {},
    }, async () => text({ formats: C.FORMAT_LABELS, palettes: C.PALETTES, reference: C.guide() }));
    server.registerTool("motion_submit", {
      description: "Compile a motion spec, create approval stills, or render a video. Jobs run asynchronously; poll motion_job. Render only after stills are approved.",
      inputSchema: {
        spec: z.record(z.string(), z.unknown()).describe("Complete data-only Motion Forge motion spec."),
        format: z.enum(formats),
        palette: z.enum(palettes).optional().describe("Omit to use the spec's palette, including custom colours."),
        mode: z.enum(["project", "stills", "video"]),
        music: z.enum(["keep", "auto"]).default("keep").describe("Keep spec music, or automatically arrange a synthesised style."),
      },
    }, async (args) => {
      try { return text(submit(args)); }
      catch (error) { return { isError: true, content: [{ type: "text", text: error.message }] }; }
    });
    server.registerTool("motion_job", {
      description: "Get a job's status, errors, and authenticated download paths.",
      inputSchema: { id: z.string() },
    }, async ({ id }) => {
      try { return text(load(id)); }
      catch (error) { return { isError: true, content: [{ type: "text", text: error.message }] }; }
    });
    return server;
  }
  const server = http.createServer(async (req, res) => {
    const auth = req.headers.authorization || "";
    const match = /^Bearer (.+)$/.exec(auth);
    const supplied = crypto.createHash("sha256").update(match ? match[1] : "").digest();
    if (!match || !crypto.timingSafeEqual(tokenHash, supplied)) {
      res.writeHead(401, { "WWW-Authenticate": "Bearer", "Cache-Control": "no-store" }).end("Unauthorized");
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const url = new URL(req.url, "http://localhost");
    const artifact = /^\/artifacts\/([0-9a-f-]+)\/([^/]+)$/.exec(url.pathname);
    if (artifact && (req.method === "GET" || req.method === "HEAD")) {
      try {
        const job = load(artifact[1]);
        const file = job.files.find((entry) => entry.name === artifact[2]);
        if (!file) throw new Error("File not found.");
        const target = path.join(jobDir(job.id), file.name);
        const stat = fs.statSync(target);
        res.writeHead(200, {
          "Content-Type": file.name.endsWith(".mp4") ? "video/mp4" : file.name.endsWith(".png") ? "image/png" : "application/json",
          "Content-Length": stat.size,
          "Content-Disposition": `attachment; filename="${file.name}"`,
        });
        if (req.method === "HEAD") res.end();
        else fs.createReadStream(target).on("error", (error) => { console.error(error); res.destroy(error); }).pipe(res);
      } catch (error) {
        if (error.message !== "Job not found." && error.message !== "Invalid job ID." && error.message !== "File not found.")
          console.error("Artifact error:", error);
        res.writeHead(404).end("Not found");
      }
      return;
    }
    if (url.pathname !== "/mcp") { res.writeHead(404).end("Not found"); return; }
    if (req.method !== "POST") { res.writeHead(405, { Allow: "POST" }).end(); return; }
    const chunks = [];
    let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBody) { res.writeHead(413).end("Request too large"); return; }
        chunks.push(chunk);
      }
    } catch (error) {
      console.error("Could not read MCP request:", error.message);
      if (!res.headersSent && !res.destroyed) res.writeHead(400).end("Request interrupted");
      return;
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { res.writeHead(400).end("Invalid JSON"); return; }
    const mcp = serverForRequest();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    try {
      await mcp.connect(transport);
      res.on("close", () => { transport.close(); mcp.close(); });
      await transport.handleRequest(req, res, body);
    } catch (error) {
      console.error("MCP request failed:", error);
      if (!res.headersSent) res.writeHead(500).end("MCP request failed");
    }
  });
  return server;
}

if (require.main === module) {
  require("./extensions.cjs").loadInstalled({ quiet: true }); // the reference tool lists installed extension components
  try {
    const server = createConnector({ token: process.env.MOTION_CONNECTOR_TOKEN, outputDir: process.env.MOTION_CONNECTOR_OUTPUT });
    const port = Number(process.env.MOTION_CONNECTOR_PORT || 4174);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("MOTION_CONNECTOR_PORT must be 1-65535.");
    server.listen(port, "127.0.0.1", () => console.log(`Motion Forge connector listening on 127.0.0.1:${port}`));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = { createConnector };
