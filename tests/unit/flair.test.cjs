"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../../src/flair.js");
const M = require("../../src/engine.js");

const valueAt = (track, t) => {
  const k = track.keyframes;
  if (t <= k[0].time) return k[0].value;
  for (let i = 1; i < k.length; i++) if (t <= k[i].time) {
    const u = (t - k[i - 1].time) / (k[i].time - k[i - 1].time);
    return k[i - 1].value + (k[i].value - k[i - 1].value) * u;
  }
  return k[k.length - 1].value;
};
const scene = (layers, d = 6) => ({ version: 1, name: "f", width: 1600, height: 900, fps: 30, theme: F.tokens("electric"), assets: {},
  scenes: [{ id: "s", name: "s", duration: d, background: { type: "solid", color: "$background" }, layers }] });

test("drops fall under gravity, touch the floor on impact and rest there level", () => {
  const [l] = F.drops({ items: [{ id: "a", type: "rect", x: 100, y: 0, width: 80, height: 60, rotation: 0 }], floorY: 700, t0: 0.5, d: 6, gravity: 2400, spin: 90, upright: true });
  const y = l.tracks.find((t) => t.property === "y"), r = l.tracks.find((t) => t.property === "rotation");
  const k = y.keyframes;
  assert.ok(k.every((key, i) => !i || key.time - k[i - 1].time <= 1 / 30 + 1e-3), "a key on every frame while moving (no clipped bounces)");
  const firstPeak = k.findIndex((key, i) => i && i < k.length - 1 && key.value >= k[i - 1].value && key.value > k[i + 1].value);
  assert.ok(k[firstPeak].value >= 640 - 2400 * 1.2 / 30, "first impact lands within one frame of travel of the floor");
  assert.ok(k.every((key) => key.value <= 640 + 1e-6), "never sinks below the floor");
  assert.ok(Math.min(...k.slice(firstPeak).map((key) => key.value)) < 600, "bounces back up after the first impact");
  assert.equal(valueAt(y, 6), 640);
  assert.ok(Math.abs(valueAt(r, 6)) < 0.5, "upright spring levels the body");
  assert.ok(y.keyframes.length <= 100 && r.keyframes.length <= 100);
});

test("springs overshoot then settle on the target; pendulums decay to rest", () => {
  const s = F.spring({ id: "c", type: "rect", x: 80, y: 0, width: 10, height: 10 }, { property: "x", from: -60, to: 80, t0: 0.2, d: 6, k: 120, c: 10 });
  const x = s.tracks[0].keyframes.map((k) => k.value);
  assert.ok(Math.max(...x) > 80.5, "overshoots");
  assert.ok(Math.abs(x[x.length - 1] - 80) < 0.5, "settles");
  const p = F.pendulum({ id: "p", type: "group", x: 0, y: 0, width: 10, height: 10, rotation: -4 }, { amp: 12, period: 1.5, damping: 0.6, d: 6 });
  const rot = p.tracks[0].keyframes;
  assert.equal(rot[0].value, 8);
  assert.ok(Math.abs(rot[rot.length - 1].value + 4) < 0.5);
});

test("bursts are deterministic, respect the floor and fade out within the scene", () => {
  const opts = { x: 800, y: 400, t0: 1, d: 6, count: 20, floorY: 780, seed: 9 };
  const a = F.burst(opts), b = F.burst(opts);
  assert.deepEqual(a, b);
  for (const l of a) {
    const y = l.tracks.find((t) => t.property === "y");
    assert.ok(y.keyframes.every((k) => k.value <= 780 - l.width + 1e-6), `${l.id} stays above the floor`);
    const o = l.tracks.find((t) => t.property === "opacity").keyframes;
    assert.equal(o[o.length - 1].value, 0);
    assert.ok(l.end <= 6);
  }
});

test("every helper produces layers the engine accepts, with strong gravity and late starts", () => {
  const layers = [
    ...F.aurora({ d: 6 }), ...F.beams({ d: 6 }), ...F.sparkles({ d: 6, start: 5 }), ...F.fireflies({ d: 6, fps: 30 }),
    ...F.burst({ x: 400, y: 400, t0: 5.5, d: 6, gravity: 2600, floorY: 800, shape: "spark", life: 2 }),
    ...F.shockwave({ x: 800, y: 450, t0: 5.8, d: 6 }),
    ...F.drops({ items: [{ id: "q", type: "circle", x: 10, y: 0, width: 40, height: 40 }], floorY: 800, t0: 5, d: 6, gravity: 3000 }),
  ];
  assert.doesNotThrow(() => M.assertValid(scene(layers)));
});
