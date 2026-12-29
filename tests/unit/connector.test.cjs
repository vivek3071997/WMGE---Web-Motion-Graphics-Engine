"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { once } = require("node:events");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StreamableHTTPClientTransport } = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
const { createConnector } = require("../../scripts/connector.cjs");

const token = "test-token-with-at-least-32-bytes-long";
const spec = { spec: 1, name: "Connector test", format: "16:9", scenes: [{ id: "one", duration: 1 }] };
const value = (result) => JSON.parse(result.content[0].text);

test("connector requires configuration and authenticates MCP jobs and downloads", { timeout: 30000 }, async () => {
  assert.throws(() => createConnector({ token: "short", outputDir: os.tmpdir() }), /32 bytes/);
  assert.throws(() => createConnector({ token, outputDir: "relative" }), /absolute/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-connector-test-"));
  const server = createConnector({ token, outputDir: dir });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const client = new Client({ name: "connector-test", version: "1.0.0" });
  try {
    assert.equal((await fetch(`${base}/mcp`, { method: "POST" })).status, 401);
    await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`), {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
    }));
    const tools = await client.listTools();
    assert.deepEqual(tools.tools.map((tool) => tool.name).sort(), ["motion_job", "motion_reference", "motion_submit"]);
    assert.ok(value(await client.callTool({ name: "motion_reference", arguments: {} })).reference.includes("MOTION SPEC"));
    const rejected = await client.callTool({ name: "motion_submit", arguments: {
      spec: { ...spec, "@9:16": { bed: { name: "secret.wav" } } }, format: "16:9", mode: "project",
    } });
    assert.equal(rejected.isError, true);
    const oversized = await client.callTool({ name: "motion_submit", arguments: {
      spec: { ...spec, "@16:9": { scenes: [{ id: "long", duration: 121 }] } }, format: "16:9", mode: "project",
    } });
    assert.equal(oversized.isError, true);
    const job = value(await client.callTool({ name: "motion_submit", arguments: { spec, format: "16:9", mode: "project" } }));
    let result;
    for (let i = 0; i < 100; i++) {
      result = value(await client.callTool({ name: "motion_job", arguments: { id: job.id } }));
      if (result.status !== "running") break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.equal(result.status, "completed", result.log);
    const project = result.files.find((file) => file.name.endsWith(".motion.json"));
    assert.ok(project);
    assert.equal((await fetch(base + project.download)).status, 401);
    const downloaded = await fetch(base + project.download, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(downloaded.status, 200);
    assert.equal((await downloaded.json()).name, "Connector test");
    const missing = await fetch(`${base}/artifacts/${job.id}/status.json`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(missing.status, 404);
    const failed = value(await client.callTool({ name: "motion_submit", arguments: {
      spec: { ...spec, spec: 2 }, format: "16:9", mode: "project",
    } }));
    for (let i = 0; i < 100; i++) {
      result = value(await client.callTool({ name: "motion_job", arguments: { id: failed.id } }));
      if (result.status !== "running") break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.equal(result.status, "failed");
    assert.match(result.log, /motion spec needs/);
    assert.equal(value(await client.callTool({ name: "motion_job", arguments: { id: job.id } })).status, "completed");
  } finally {
    await client.close();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("connector renders downloadable stills and video", {
  timeout: 240000,
  skip: process.env.MOTION_CONNECTOR_RENDER_TEST !== "1",
}, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-connector-render-"));
  const server = createConnector({ token, outputDir: dir });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const client = new Client({ name: "connector-render-test", version: "1.0.0" });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`), {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
    }));
    for (const [mode, extension] of [["stills", ".png"], ["video", ".mp4"]]) {
      const job = value(await client.callTool({ name: "motion_submit", arguments: {
        spec: { ...spec, fps: 2 }, format: "16:9", mode,
      } }));
      let result;
      for (let i = 0; i < 400; i++) {
        result = value(await client.callTool({ name: "motion_job", arguments: { id: job.id } }));
        if (result.status !== "running") break;
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      assert.equal(result.status, "completed", result.log);
      const output = result.files.find((file) => file.name.endsWith(extension));
      assert.ok(output);
      const response = await fetch(base + output.download, { headers: { Authorization: `Bearer ${token}` } });
      assert.equal(response.status, 200);
      assert.ok((await response.arrayBuffer()).byteLength > 0);
    }
  } finally {
    await client.close();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
