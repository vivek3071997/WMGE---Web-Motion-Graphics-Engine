/* Motion Forge engine: validates scene3d layers, their objects and object tracks. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./constants.js"), require("./values.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/validate-scene3d"] = factory(parts["engine/constants"], parts["engine/values"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ OBJECT_RANGES, EASINGS, GEOMETRIES, MATERIALS }, { colorValid }) {
  function validateObjectTracks({ fail, obj, keys, number }, o, oa, duration) {
    if (!Array.isArray(o.tracks) || o.tracks.length > 18) { fail(`${oa}.tracks`, "maximum 18 tracks"); return; }
    const seen = new Set();
    o.tracks.forEach((tr, ti) => {
      const ta = `${oa}.tracks[${ti}]`;
      if (!obj(tr)) { fail(ta, "expected an object"); return; }
      keys(tr, ["property", "loop", "keyframes"], ta);
      const range = OBJECT_RANGES[tr.property];
      if (!range) fail(`${ta}.property`, "unsupported 3D animated property");
      if (seen.has(tr.property)) fail(ta, "one track per property");
      seen.add(tr.property);
      if (tr.loop !== undefined && typeof tr.loop !== "boolean") fail(`${ta}.loop`, "expected true or false");
      if (!Array.isArray(tr.keyframes) || tr.keyframes.length < 2 || tr.keyframes.length > 100) { fail(ta, "provide 2-100 keyframes"); return; }
      let previous = -1;
      for (const kf of tr.keyframes) {
        if (!obj(kf)) { fail(ta, "expected a keyframe object"); continue; }
        keys(kf, ["time", "value", "easing"], ta);
        number(kf.time, 0, duration, `${ta}.time`, false);
        if (kf.time <= previous) fail(ta, "keyframe times must increase strictly");
        previous = kf.time;
        number(kf.value, ...(range || [-1e6, 1e6]), `${ta}.value`, false);
        if (kf.easing !== undefined && !Object.hasOwn(EASINGS, kf.easing)) fail(ta, "unknown easing");
      }
    });
  }
  // l: a scene3d layer; a: its path in the project, for messages.
  function validateScene3d(checks, l, a, duration) {
    const { fail, obj, keys, number, id } = checks;
    for (const [k, lo, hi] of [
      ["cameraDistance", 2, 30], ["cameraAzimuth", -36000, 36000],
      ["cameraElevation", -85, 85], ["fov", 15, 100], ["lightIntensity", 0, 20],
    ]) number(l[k], lo, hi, `${a}.${k}`);
    if (l.lightColor !== undefined && !colorValid(l.lightColor)) fail(`${a}.lightColor`, "invalid colour");
    if (l.mirror !== undefined && typeof l.mirror !== "boolean") fail(`${a}.mirror`, "expected true or false");
    if (l.ground !== undefined && typeof l.ground !== "boolean") fail(`${a}.ground`, "expected true or false");
    if (!Array.isArray(l.objects) || !l.objects.length || l.objects.length > 40)
      fail(`${a}.objects`, "provide 1-40 procedural objects");
    else {
      const objectIds = new Set();
      l.objects.forEach((o, oi) => {
        const oa = `${a}.objects[${oi}]`;
        if (!obj(o)) { fail(oa, "expected an object"); return; }
        keys(o, ["id", "geometry", "material", "color", "speed", "seed", "tracks", "parent", ...Object.keys(OBJECT_RANGES)], oa);
        id(o.id, `${oa}.id`);
        if (objectIds.has(o.id)) fail(`${oa}.id`, "duplicate object id");
        objectIds.add(o.id);
        if (!GEOMETRIES.includes(o.geometry)) fail(`${oa}.geometry`, "unknown geometry");
        if (o.material !== undefined && !MATERIALS.includes(o.material)) fail(`${oa}.material`, "unknown material");
        if (o.color !== undefined && (!colorValid(o.color) || o.color === "none")) fail(`${oa}.color`, "invalid colour");
        for (const [k, [lo, hi]] of Object.entries(OBJECT_RANGES)) number(o[k], lo, hi, `${oa}.${k}`);
        number(o.speed, -10, 10, `${oa}.speed`);
        number(o.seed, 0, 65535, `${oa}.seed`);
        if (o.seed !== undefined && !Number.isInteger(o.seed)) fail(`${oa}.seed`, "expected an integer");
          if (o.tracks !== undefined) validateObjectTracks(checks, o, oa, duration);
      });
      // Rigid hierarchy: parents must be group objects in this layer, without cycles, at most 4 deep.
      const byId = new Map(l.objects.filter(obj).map((o) => [o.id, o]));
      l.objects.forEach((o, oi) => {
        if (!obj(o) || o.parent === undefined) return;
        const oa = `${a}.objects[${oi}].parent`;
        const parent = byId.get(o.parent);
        if (!parent || parent.geometry !== "group") { fail(oa, "must name a geometry:\"group\" object in this layer"); return; }
        let q = o, depth = 0;
        const seen = new Set([o.id]);
        while (q.parent !== undefined && byId.has(q.parent)) {
          if (seen.has(q.parent)) { fail(oa, "parent cycle"); break; }
          seen.add(q.parent);
          q = byId.get(q.parent);
          if (++depth > 4) { fail(oa, "maximum object nesting is 4"); break; }
        }
      });
    }
  }

  return { validateScene3d };
});
