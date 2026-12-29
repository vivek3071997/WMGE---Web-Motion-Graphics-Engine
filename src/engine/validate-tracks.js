/* Motion Forge engine: validates the keyframe tracks of a layer. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./constants.js"), require("./values.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/validate-tracks"] = factory(parts["engine/constants"], parts["engine/values"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ NUM_PROPS, COLOR_PROPS, EASINGS }, { colorValid }) {
  function validateTracks({ fail, obj, keys, number }, l, a, duration) {
    if (!Array.isArray(l.tracks) || l.tracks.length > 20) {
      fail(`${a}.tracks`, "maximum 20 animation tracks");
      return;
    }
    const props = new Set();
    l.tracks.forEach((tr, ti) => {
      const ta = `${a}.tracks[${ti}]`;
      if (!obj(tr)) {
        fail(ta, "expected an object");
        return;
      }
      keys(tr, ["property", "keyframes", "loop"], ta);
      if (![...NUM_PROPS, ...COLOR_PROPS].includes(tr.property))
        fail(`${ta}.property`, "unsupported animated property");
      if (props.has(tr.property)) fail(ta, "one track per property");
      props.add(tr.property);
      if (tr.loop !== undefined && typeof tr.loop !== "boolean")
        fail(`${ta}.loop`, "expected true or false");
      if (
        !Array.isArray(tr.keyframes) ||
        tr.keyframes.length < 2 ||
        tr.keyframes.length > 100
      ) {
        fail(`${ta}.keyframes`, "provide 2–100 keyframes");
        return;
      }
      let last = -1;
      tr.keyframes.forEach((kf, ki) => {
        const ka = `${ta}.keyframes[${ki}]`;
        if (!obj(kf)) {
          fail(ka, "expected an object");
          return;
        }
        keys(kf, ["time", "value", "easing"], ka);
        number(kf.time, 0, duration, `${ka}.time`, false);
        if (kf.time <= last)
          fail(ka, "keyframe times must increase strictly");
        last = kf.time;
        if (kf.easing !== undefined && !Object.hasOwn(EASINGS, kf.easing))
          fail(`${ka}.easing`, "unknown easing");
        if (COLOR_PROPS.includes(tr.property)) {
          if (!colorValid(kf.value) || kf.value === "none")
            fail(`${ka}.value`, "use a colour or theme token");
        } else {
          number(kf.value, -1e6, 1e6, `${ka}.value`, false);
          if (["opacity", "progress", "intensity"].includes(tr.property))
            number(kf.value, 0, 1, `${ka}.value`, false);
          const range = {
            letterSpacing: [-50, 200], dashOffset: [-100000, 100000],
            speed: [-10, 10], shadowBlur: [0, 100], shadowX: [-500, 500], shadowY: [-500, 500],
            cameraDistance: [2, 30], cameraAzimuth: [-36000, 36000],
            cameraElevation: [-85, 85], fov: [15, 100], lightIntensity: [0, 20],
          }[tr.property];
          if (range) number(kf.value, ...range, `${ka}.value`, false);
          if (
            [
              "width",
              "height",
              "radius",
              "scale",
              "strokeWidth",
              "fontSize",
              "shadowBlur",
            ].includes(tr.property) &&
            kf.value < 0
          )
            fail(`${ka}.value`, "must not be negative");
        }
      });
    });
  }

  return { validateTracks };
});
