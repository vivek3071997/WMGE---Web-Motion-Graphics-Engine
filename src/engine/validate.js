/* Motion Forge engine: validates a whole project and returns readable errors. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./constants.js"),
      require("./values.js"),
      require("./checks.js"),
      require("./validate-layer.js"),
      require("./validate-soundtrack.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/validate"] = factory(
      parts["engine/constants"],
      parts["engine/values"],
      parts["engine/checks"],
      parts["engine/validate-layer"],
      parts["engine/validate-soundtrack"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ THEMES }, { colorValid }, { createChecks }, { validateLayer }, { validateSoundtrack }) {
  function validate(p) {
    const checks = createChecks();
    const { errors, fail, obj, keys, number, string, id } = checks;
    if (!obj(p)) return ["project: expected an object"];
    keys(
      p,
      [
        "version",
        "name",
        "width",
        "height",
        "fps",
        "theme",
        "assets",
        "scenes",
        "soundtrack",
        "style",
      ],
      "project",
    );
    if (p.style !== undefined)
      fail("style", "series style is not inlined yet; validate or render with the CLI (scripts/validate.cjs file --inline out.json writes a self-contained project)");
    if (p.version !== 1) fail("version", "expected 1");
    string(p.name, 160, "name", true);
    number(p.width, 256, 4096, "width", false);
    number(p.height, 256, 4096, "height", false);
    number(p.fps, 1, 60, "fps", false);
    if (!obj(p.theme)) fail("theme", "expected a palette object");
    else {
      keys(p.theme, Object.keys(THEMES.midnight), "theme");
      for (const k of Object.keys(THEMES.midnight))
        if (!/^#[\da-f]{6}$/i.test(p.theme[k] || ""))
          fail(`theme.${k}`, "use a six-digit hex colour");
    }
    if (!obj(p.assets)) fail("assets", "expected an object");
    else {
      if (Object.keys(p.assets).length > 100)
        fail("assets", "maximum 100 assets");
      let bytes = 0;
      for (const [k, a] of Object.entries(p.assets)) {
        id(k, `assets.${k}`);
        if (!obj(a)) {
          fail(`assets.${k}`, "expected an object");
          continue;
        }
        keys(a, ["name", "src", "credit", "source"], `assets.${k}`);
        string(a.name, 200, `assets.${k}.name`, true);
        string(a.credit, 1000, `assets.${k}.credit`);
        string(a.source, 2048, `assets.${k}.source`);
        const video = typeof a.src === "string" && a.src.startsWith("data:video/");
        if (typeof a.src !== "string" ||
          !/^data:(image\/(png|jpeg|webp)|video\/(mp4|webm));base64,[A-Za-z0-9+/]+={0,2}$/.test(a.src) ||
          a.src.length > (video ? 140000000 : 14000000))
          fail(
            `assets.${k}.src`,
            "embed PNG/JPEG/WebP (10 MB) or MP4/WebM (100 MB) as a base64 data URI",
          );
        bytes += a.src?.length || 0;
      }
      if (bytes > 160000000)
        fail("assets", "combined embedded assets exceed 160 MB encoded");
    }
    if (!Array.isArray(p.scenes) || p.scenes.length < 1 || p.scenes.length > 60)
      return [...errors, "scenes: provide 1–60 scenes"];
    const sceneIds = new Set();
    p.scenes.forEach((s, si) => {
      const at = `scenes[${si}]`;
      if (!obj(s)) {
        fail(at, "expected an object");
        return;
      }
      keys(s, ["id", "name", "duration", "background", "layers"], at);
      id(s.id, `${at}.id`);
      if (sceneIds.has(s.id)) fail(`${at}.id`, "duplicate scene id");
      sceneIds.add(s.id);
      string(s.name, 160, `${at}.name`, true);
      number(s.duration, 0.1, 600, `${at}.duration`, false);
      if (!obj(s.background)) fail(`${at}.background`, "expected an object");
      else {
        keys(
          s.background,
          [
            "type",
            "color",
            "color2",
            "angle",
            "grid",
            "gridSize",
            "gridOpacity",
          ],
          `${at}.background`,
        );
        if (
          !["solid", "linear", "radial", "transparent"].includes(
            s.background.type,
          )
        )
          fail(
            `${at}.background.type`,
            "use solid, linear, radial or transparent",
          );
        for (const k of ["color", "color2"])
          if (s.background[k] !== undefined && !colorValid(s.background[k]))
            fail(`${at}.background.${k}`, "invalid colour");
        number(s.background.angle, -360, 360, `${at}.background.angle`);
        number(s.background.gridSize, 10, 400, `${at}.background.gridSize`);
        number(s.background.gridOpacity, 0, 1, `${at}.background.gridOpacity`);
        if (
          s.background.grid !== undefined &&
          typeof s.background.grid !== "boolean"
        )
          fail(`${at}.background.grid`, "expected true or false");
      }
      if (!Array.isArray(s.layers) || s.layers.length > 400) {
        fail(`${at}.layers`, "expected up to 400 layers");
        return;
      }
      const ids = new Map();
      s.layers.forEach((l) => {
        if (obj(l)) {
          if (ids.has(l.id)) fail(at, `duplicate layer id ${l.id}`);
          ids.set(l.id, l);
        }
      });
      s.layers.forEach((l, li) => validateLayer(checks, l, `${at}.layers[${li}]`, { s, ids, assets: p.assets || {} }));
    });
    if (p.soundtrack !== undefined) {
      const total = p.scenes.reduce((sum, s) => sum + (Number.isFinite(s?.duration) ? s.duration : 0), 0);
      errors.push(...validateSoundtrack(p.soundtrack, total).map((e) => e.replace(/^sheet/, "soundtrack")));
    }
    return errors;
  }
  function assertValid(p) {
    const e = validate(p);
    if (e.length) throw new Error(e.slice(0, 15).join("\n"));
    return p;
  }

  return { validate, assertValid };
});
