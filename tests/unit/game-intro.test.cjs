"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  M = require("../../src/engine.js"),
  C = require("../../src/composer.js"),
  { buildIntro, introSpec } = require("../../scripts/game-intro.cjs");

test("game intros build valid 6 s projects with embedded sound in both aspects", () => {
  for (const [aspect, w, h] of [["9:16", 1080, 1920], ["16:9", 1920, 1080]]) {
    const { project } = buildIntro({ title: "GAME CONVO", aspect });
    assert.doesNotThrow(() => M.assertValid(project));
    assert.deepEqual([project.width, project.height], [w, h]);
    assert.equal(project.scenes.reduce((s, x) => s + x.duration, 0), 6);
    assert.ok(project.soundtrack.cues.length > 100);
  }
});

test("GAME CONVO from the generator equals the shipped spec", () => {
  assert.deepEqual(introSpec({ title: "game convo" }), C.EXAMPLE);
  assert.equal(JSON.stringify(buildIntro({ title: "GAME CONVO", aspect: "16:9" }).project),
    JSON.stringify(C.compose(C.EXAMPLE, { format: "16:9" }).project));
});

test("titles and colours are customisable and bad input is rejected", () => {
  const custom = buildIntro({ title: "Pixel Party!", aspect: "16:9", background: "#3b1fff", console: "#ff7a1a" });
  assert.deepEqual(custom.lines, ["PIXEL", "PARTY!"]);
  assert.equal(custom.project.scenes[0].background.color, "#3b1fff");
  assert.ok(custom.project.scenes[0].layers.some((l) => l.id === "console-body" && l.fill === "#ff7a1a"));
  assert.deepEqual(C.layoutTitle("GAME CONVO", 1000, 900, 30), { lines: ["GAME", "CONVO"], cell: 30 });
  assert.throws(() => buildIntro({ title: "CAFÉ" }), /unsupported characters/);
  assert.throws(() => buildIntro({ title: "ABCDEFGHIJ KLMNOPQRS TUVW" }), /1-24 characters/);
  assert.throws(() => buildIntro({ title: "OK", aspect: "4:3" }), /aspect/);
  assert.throws(() => buildIntro({ title: "OK", console: "blue" }), /#RRGGBB/);
});
