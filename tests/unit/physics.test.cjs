"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  M = require("../../src/engine.js"),
  P = require("../../src/physics.js"),
  C = require("../../src/composer.js");

const channel = (r, p) => r.tracks.find((t) => t.property === p)?.keyframes || [];
const at = (keys, t) => keys.find((k) => Math.abs(k.time - t) < 1e-6)?.value;

test("gravity and impulses follow ballistic motion and are deterministic", () => {
  const spec = { start: 0, gravity: 9.8, impulses: [{ t: 0, vy: 4.9 }] };
  const a = P.simulate(spec, { y: 0 }, { fps: 30, duration: 1 }), b = P.simulate(spec, { y: 0 }, { fps: 30, duration: 1 });
  assert.deepEqual(a, b);
  const y = channel(a, "y");
  assert.ok(Math.abs(at(y, 0.5) - 1.225) < 0.03, `apex ${at(y, 0.5)}`); // vy*t - g t^2 / 2
  assert.ok(Math.abs(at(y, 1)) < 0.03, "lands back at the start height after 1 s");
});

test("a floor stops the body and bounces it with restitution", () => {
  const r = P.simulate({ start: 0, gravity: 9.8, floor: { y: -1, restitution: 0.5 } }, { y: 1 }, { fps: 60, duration: 3 });
  const y = channel(r, "y").map((k) => k.value);
  assert.ok(Math.min(...y) >= -1 - 1e-9, "never passes through the floor");
  // First impact = first local minimum; a 2 m drop at restitution 0.5 rebounds 0.5 m (to y = -0.5).
  const impact = y.findIndex((v, i) => i > 0 && v < y[i - 1] && v <= y[i + 1]);
  const rebound = Math.max(...y.slice(impact, impact + 40));
  assert.ok(rebound > -0.6 && rebound < -0.4, `rebound peak ${rebound}`);
});

test("damped springs overshoot and settle on their target", () => {
  const r = P.simulate({ start: 0, springs: { rotationZ: { to: 26, k: 50, c: 7.5 } }, impulses: [{ t: 0, spinZ: 70 }] }, {}, { fps: 30, duration: 3 });
  const rz = channel(r, "rotationZ").map((k) => k.value);
  assert.ok(Math.max(...rz) > 26.5, "overshoots");
  assert.ok(Math.abs(rz.at(-1) - 26) < 0.2, "settles");
  assert.ok(channel(r, "rotationZ").length <= 100, "stays within the engine's key limit");
});

test("physics input is validated with actionable messages", () => {
  assert.match(P.validatePhysics({ bounce: 1 }).join(), /unknown field/);
  assert.match(P.validatePhysics({ springs: { scale: { to: 1 } } }).join(), /unknown channel/);
  assert.match(P.validatePhysics({ impulses: [{ t: 0, vw: 1 }] }).join(), /unknown field/);
  assert.match(P.validatePhysics({ floor: {} }).join(), /needs a numeric y/);
});

test("rigid groups: children must name a group parent, without cycles", () => {
  const project = (objects) => ({ version: 1, name: "p", width: 640, height: 360, fps: 30, theme: M.THEMES.midnight, assets: {},
    scenes: [{ id: "s", name: "s", duration: 1, background: { type: "solid" }, layers: [{ id: "v", type: "scene3d", objects }] }] });
  assert.deepEqual(M.validate(project([{ id: "cap", geometry: "group" }, { id: "lid", geometry: "cylinder", parent: "cap" }])), []);
  assert.match(M.validate(project([{ id: "box", geometry: "box" }, { id: "lid", geometry: "cylinder", parent: "box" }])).join(), /geometry:"group"/);
  assert.match(M.validate(project([{ id: "a", geometry: "group", parent: "b" }, { id: "b", geometry: "group", parent: "a" }])).join(), /cycle/);
});

test("the composer bakes physics on raw scene3d objects and the jar cap is one rigid assembly", () => {
  const { project } = C.compose({ spec: 1, format: "1:1", scenes: [{ id: "s", duration: 2,
    backLayers: [{ id: "v", type: "scene3d", objects: [{ id: "ball", geometry: "sphere", y: 1, physics: { start: 0, gravity: 9.8, floor: { y: -1 } } }] }],
    components: [{ use: "productJar", openAt: 0.5 }] }] });
  const ball = project.scenes[0].layers.find((l) => l.id === "v").objects[0];
  assert.equal(ball.physics, undefined);
  assert.ok(ball.tracks.some((t) => t.property === "y"));
  const jar = project.scenes[0].layers.find((l) => l.id === "jar").objects;
  const cap = jar.find((o) => o.id === "cap");
  assert.equal(cap.geometry, "group");
  assert.deepEqual(jar.filter((o) => o.parent === "cap").map((o) => o.id), ["lid", "lip", "inset"]);
  assert.ok(["y", "rotationZ"].every((p) => cap.tracks.some((t) => t.property === p)), "the cap pops via physics tracks");
  assert.ok(jar.filter((o) => o.parent === "cap").every((o) => !o.tracks), "parts never animate on their own");
});
