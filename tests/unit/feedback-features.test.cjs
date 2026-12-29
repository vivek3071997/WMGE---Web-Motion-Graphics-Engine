"use strict";
// Engine features from the RAGE series feedback: pixel dashes, clip masks, lines in groups,
// font/spacing controls and text wrapping.
const test = require("node:test"),
  assert = require("node:assert/strict"),
  M = require("../../src/engine.js"),
  E = require("../../src/studio/examples.js");
const project = (layers, duration = 4) => ({
  ...E.project(),
  scenes: [{ id: "s", name: "S", duration, background: { type: "transparent" }, layers }],
});
const svgAt = (layers, t = 2) => {
  const p = project(layers);
  assert.deepEqual(M.validate(p), []);
  return M.renderSVG(p, "s", t);
};

test("rect, circle and path accept pixel dashes with a keyframeable offset", () => {
  const march = { property: "dashOffset", keyframes: [{ time: 0, value: 0 }, { time: 4, value: -72, easing: "linear" }] };
  for (const type of ["rect", "circle"]) {
    const svg = svgAt([{ id: "a", type, width: 300, height: 120, fill: "none", stroke: "$accent", dash: "10 8", tracks: [march] }]);
    assert.match(svg, /stroke-dasharray="10 8" stroke-dashoffset="-36"/, type);
    assert.ok(!/<(rect|ellipse)[^>]*pathLength/.test(svg), `${type} dashes are not normalised to length`);
  }
  const path = svgAt([{ id: "p", type: "path", d: "M0 0 L200 0", stroke: "$accent", dash: "6, 4" }]);
  assert.match(path, /<path d="M0 0 L200 0" stroke-dasharray="6, 4" stroke-dashoffset="0"\/>/);
  // Same dash on any size: the pattern string does not depend on width or height.
  const big = svgAt([{ id: "a", type: "rect", width: 1600, height: 900, stroke: "#fff", dash: "10 8" }]);
  assert.match(big, /stroke-dasharray="10 8"/);
});

test("line dashes are pixels and survive the draw entrance through a mask", () => {
  const plain = svgAt([{ id: "l", type: "line", x: 0, y: 0, x2: 400, y2: 0, stroke: "#fff", dash: "4 18", enter: "none" }]);
  assert.ok(!plain.includes("pathLength"), "pixel dashes are not scaled by pathLength");
  assert.match(plain, /stroke-dasharray="4 18"/);
  const drawn = svgAt([{ id: "l", type: "line", x: 0, y: 0, x2: 400, y2: 0, stroke: "#fff", dash: "4 18", enter: "draw", enterDuration: 4, arrow: true }], 1);
  assert.match(drawn, /<mask id="mf-draw-l"/);
  assert.match(drawn, /mask="url\(#mf-draw-l\)"/);
  assert.match(drawn, /stroke="none" stroke-width="2" marker-end=/, "arrowhead is outside the mask");
  const undashed = svgAt([{ id: "l", type: "line", x: 0, y: 0, x2: 400, y2: 0, enter: "draw" }], 0.3);
  assert.match(undashed, /pathLength="1" stroke-dasharray="1"/, "undashed draw keeps its original behaviour");
});

test("dash values are validated", () => {
  for (const dash of ["10 px", "0 0", "", "-4 2"])
    assert.ok(M.validate(project([{ id: "a", type: "rect", dash }])).some((e) => e.includes(".dash")), dash);
  assert.ok(M.validate(project([{ id: "a", type: "text", text: "x", dash: "4 4" }])).some((e) => e.includes("unknown field")));
});

test("clipTo masks a group with another layer's keyframed shape", () => {
  const layers = [
    { id: "lens", type: "circle", x: 100, y: 100, width: 200, height: 200, hidden: true,
      tracks: [{ property: "x", keyframes: [{ time: 0, value: 100 }, { time: 4, value: 500 }] }] },
    { id: "zoom", type: "group", x: 0, y: 0, width: 1920, height: 1080, scale: 2, clipTo: "lens" },
    { id: "detail", type: "rect", parentId: "zoom", x: 0, y: 0, width: 50, height: 50 },
  ];
  const at0 = svgAt(layers, 0), at4 = svgAt(layers, 4);
  assert.match(at0, /<clipPath id="mf-clipto-zoom" clipPathUnits="userSpaceOnUse"><ellipse cx="100" cy="100" rx="100" ry="100" transform="matrix\(1 0 0 1 100 100\)"\/><\/clipPath>/);
  assert.match(at4, /transform="matrix\(1 0 0 1 500 100\)"/, "the mask follows its keyframes");
  assert.match(at0, /<g clip-path="url\(#mf-clipto-zoom\)"><g data-layer="zoom"/);
  // A clipped child of a scaled group gets the mask expressed in the group's local space.
  const nested = svgAt([
    { id: "win", type: "rect", x: 200, y: 0, width: 100, height: 100, radius: 0 },
    { id: "g", type: "group", x: 0, y: 0, width: 200, height: 200, scale: 2 },
    { id: "child", type: "rect", parentId: "g", clipTo: "win" },
  ]);
  assert.match(nested, /<rect width="100" height="100" rx="0" transform="matrix\(0.5 0 0 0.5 150 50\)"\/>/);
});

test("clipTo references are validated", () => {
  const bad = (clipTo, extra = []) => M.validate(project([...extra, { id: "a", type: "rect", clipTo }]));
  assert.ok(bad("missing").some((e) => e.includes("clipTo")));
  assert.ok(bad("a").some((e) => e.includes("cannot clip itself")));
  assert.ok(bad("t", [{ id: "t", type: "text", text: "x" }]).some((e) => e.includes("rect, circle or path")));
  assert.deepEqual(bad("p", [{ id: "p", type: "path", d: "M0 0 L10 0 L10 10 Z" }]), []);
});

test("free-endpoint lines inherit their group's rotation and scale", () => {
  const limbs = Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, type: "line", parentId: "fig", x: 50, y: 20 * i, x2: 80, y2: 20 * i + 15, enter: "none" }));
  const svg = svgAt([{ id: "fig", type: "group", x: 400, y: 300, width: 100, height: 160, rotation: 30, enter: "none" }, ...limbs]);
  const group = svg.slice(svg.indexOf('<g data-layer="fig"'));
  for (const l of limbs) assert.ok(group.includes(`data-layer="${l.id}"`), `${l.id} is drawn inside the rotated group`);
  assert.match(group, /^<g data-layer="fig" transform="matrix\(0.866 0.5 -0.5 0.866/);
  assert.ok(group.includes("M 50 0 L 80 15"), "points stay in group-local coordinates");
});

test("counter and chart take fontFamily; text and counter take keyframeable letterSpacing", () => {
  const counter = svgAt([{ id: "c", type: "counter", fontFamily: "mono", letterSpacing: 4, valueTo: 10 }]);
  assert.match(counter, /font-family="monospace"[^>]*letter-spacing="4"/);
  const chart = svgAt([{ id: "ch", type: "chart", values: [1, 2], fontFamily: "serif" }]);
  assert.match(chart, /font-family="Georgia, serif"/);
  const title = (t) => svgAt([{ id: "t", type: "text", text: "GAME OF THE YEAR", align: "center", width: 800,
    tracks: [{ property: "letterSpacing", keyframes: [{ time: 0, value: 0 }, { time: 4, value: 12, easing: "linear" }] }] }], t);
  assert.ok(!title(0).includes("letter-spacing"));
  assert.match(title(4), /x="406"[^>]*letter-spacing="12"/, "centre shifts by half the trailing spacing");
  assert.ok(M.validate(project([{ id: "t", type: "text", text: "x", letterSpacing: 900 }])).some((e) => e.includes("letterSpacing")));
  assert.ok(M.validate(project([{ id: "c", type: "counter", fontFamily: "comic" }])).some((e) => e.includes("fontFamily")));
});

test("wrap: true breaks at word boundaries within the layer width", () => {
  const text = "Rockstar licensed RenderWare to ship Grand Theft Auto III on time, then built RAGE in house.";
  const lines = (width) => {
    const svg = svgAt([{ id: "t", type: "text", text, width, fontSize: 32, wrap: true }]);
    return [...svg.matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)].map((m) => m[1]);
  };
  const wide = lines(1500), narrow = lines(520);
  assert.equal(wide.length, 1);
  assert.ok(narrow.length >= 3, "narrower width reflows into more lines");
  assert.equal(narrow.join(" "), text, "no words are lost or split");
  for (const line of narrow) assert.ok(M.measureText(line, 32) <= 520);
  assert.deepEqual(M.wrapText("a\nb", 1000), ["a", "b"], "explicit breaks are kept");
  assert.ok(M.wrapText("Supercalifragilistic", 60, 40).length > 1, "over-long words are split");
  const unwrapped = svgAt([{ id: "t", type: "text", text, width: 200 }]);
  assert.equal((unwrapped.match(/<tspan/g) || []).length, 1, "default stays unwrapped");
  assert.equal(M.measureText("iiii", 10), M.measureText("iiii", 10), "metrics are deterministic");
  assert.ok(M.measureText("WWWW", 10) > M.measureText("iiii", 10));
});

test("icon and symbol errors point to the other catalog and close names", () => {
  const e = M.validate(project([{ id: "i", type: "icon", icon: "sun" }])).join("\n");
  assert.match(e, /Lucide symbol, not a Material icon/);
  const s = M.validate(project([{ id: "s", type: "symbol", symbol: "sunn" }])).join("\n");
  assert.match(s, /did you mean sun/);
  assert.match(s, /assets\/lucide\/catalog.json/);
});
