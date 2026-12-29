/* Motion Forge composer: the build context and camera that every component works with. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./math.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/context"] = factory(parts["composer/math"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ rng, r4, EASE, lerp, hash }) {
  // ---------------- per-scene build context ----------------
  function makeContext(g, scene, offset) {
    const ctx = {
      g, scene, offset, dur: scene.duration, layers: [], overlays: [], cues: [], ducks: [], anchors: {}, ids: new Set(), models: [],
      rand: (key) => rng(`${g.seed}|${scene.id}|${key}`),
      add(layer) {
        if (ctx.ids.has(layer.id)) throw new Error(`Scene ${scene.id}: duplicate layer id ${layer.id}; give components unique ids.`);
        ctx.ids.add(layer.id);
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.layers.push({ enter: "none", ...layer });
        return layer;
      },
      // Embeds an image (PNG/JPEG/WebP data URI) once per project and returns its asset id, for image layers.
      // Used by extensions that ship painted or pre-rasterised art (for example CBE cut-out puppets).
      asset(key, a) {
        if (!/^[A-Za-z][\w-]{0,63}$/.test(key || "")) throw new Error(`asset id "${key}" must be letters, digits, "_" or "-".`);
        if (!a || typeof a.src !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(a.src)) throw new Error(`asset ${key} needs src as a PNG/JPEG/WebP base64 data URI.`);
        const prev = g.assets[key];
        if (prev && prev.src !== a.src) throw new Error(`asset id ${key} is already used by a different image.`);
        if (!prev) g.assets[key] = { name: a.name || key, src: a.src, ...(a.credit ? { credit: a.credit } : {}), ...(a.source ? { source: a.source } : {}) };
        return key;
      },
      overlay(layer) {
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.ids.add(layer.id);
        ctx.overlays.push({ enter: "none", ...layer });
      },
      // Root layer behind the camera rig (after the background and earlier back layers).
      back(layer) {
        if (ctx.ids.has(layer.id)) throw new Error(`Scene ${scene.id}: duplicate layer id ${layer.id}; give components unique ids.`);
        if (layer.tracks) layer.tracks = layer.tracks.filter(Boolean);
        ctx.ids.add(layer.id);
        const cam = ctx.layers.findIndex((l) => l.id === "cam");
        ctx.layers.splice(cam < 0 ? ctx.layers.length : cam, 0, { enter: "none", ...layer });
      },
      cue(t, sound, extra = {}) {
        if (!g.autoSound || t < 0 || t > ctx.dur + 1e-9) return;
        ctx.cues.push({ time: r4(offset + t), sound, ...extra });
      },
      duck(t, depth, length) { if (g.autoSound) ctx.ducks.push({ time: r4(offset + t), depth, length }); },
      // Keyframe track; keys after the scene end are dropped, times snap to 0.1 ms.
      trk(property, keys, loop) {
        const kf = [];
        let last = -1;
        for (const [time, value, easing] of keys) {
          const t = Math.round(time * 10000) / 10000;
          if (t <= last || t < 0 || t > ctx.dur + 1e-9) continue;
          last = t;
          const k = { time: t, value: typeof value === "number" ? Math.round(value * 1000) / 1000 : value };
          if (easing) k.easing = easing;
          kf.push(k);
        }
        if (!kf.length) return null;
        if (kf.length === 1) {
          const k = kf[0];
          if (k.time + 0.001 <= ctx.dur) kf.push({ time: r4(k.time + 0.001), value: k.value });
          else kf.unshift({ time: r4(k.time - 0.001), value: k.value });
        }
        const o = { property, keyframes: kf };
        if (loop) o.loop = true;
        return o;
      },
      // Samples fn at frame times into at most `max` linear keys.
      sampled(property, fn, t0 = 0, t1 = ctx.dur, max = 100) {
        const f0 = Math.round(t0 * g.fps), f1 = Math.round(Math.min(t1, ctx.dur) * g.fps);
        if (f1 <= f0) return null;
        const step = Math.max(1, Math.ceil((f1 - f0) / (max - 1))), keys = [];
        for (let f = f0; f <= f1; f += step) keys.push([f / g.fps, fn(f / g.fps), "linear"]);
        if (keys[keys.length - 1][0] < f1 / g.fps - 1e-9) keys.push([f1 / g.fps, fn(f1 / g.fps), "linear"]);
        return ctx.trk(property, keys);
      },
    };
    ctx.cam = cameraFn(scene.camera || {}, g, scene.id);
    // Design-space point -> stage pixels at scene time t (follows zoom, pan and shake).
    ctx.toStage = (t, x, y) => {
      const c = ctx.cam(t);
      return [c.x + g.DW / 2 + (x - g.DW / 2) * c.s, c.y + g.DH / 2 + (y - g.DH / 2) * c.s];
    };
    return ctx;
  }

  function cameraFn(cam, g, sceneId) {
    const keys = (cam.keys && cam.keys.length ? cam.keys : [{ t: 0 }]).map((k) => ({ ...k })).sort((a, b) => a.t - b.t);
    let prev = { zoom: 1, focus: [g.DW / 2, g.DH / 2], at: [g.W / 2, g.H / 2], rotate: 0 };
    for (const k of keys) {
      for (const f of ["zoom", "focus", "at", "rotate"]) if (k[f] === undefined) k[f] = prev[f];
      prev = k;
    }
    const shakes = cam.shakes || [];
    const seedOff = [...String(sceneId)].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    return (t) => {
      let a = keys[0], b = keys[0], u = 0;
      if (t >= keys[keys.length - 1].t) a = b = keys[keys.length - 1];
      else for (let i = 0; i < keys.length - 1; i++)
        if (t >= keys[i].t && t < keys[i + 1].t) {
          a = keys[i]; b = keys[i + 1];
          u = (EASE[b.ease] || EASE.easeInOut)((t - a.t) / (b.t - a.t));
          break;
        }
      const zoom = lerp(a.zoom, b.zoom, u), S = g.K * zoom;
      const fx = lerp(a.focus[0], b.focus[0], u), fy = lerp(a.focus[1], b.focus[1], u);
      const ax = lerp(a.at[0], b.at[0], u), ay = lerp(a.at[1], b.at[1], u);
      let sx = 0, sy = 0;
      shakes.forEach((sh, i) => {
        const dur = sh.dur ?? 0.2;
        if (t < sh.t || t > sh.t + dur) return;
        const k = (1 - (t - sh.t) / dur) ** 2 * (sh.amp ?? 10), f = Math.round(t * g.fps);
        sx += hash(f + seedOff + i * 13) * k;
        sy += hash(f * 1.7 + seedOff + i * 13 + 50) * k;
      });
      return {
        s: S, zoom, rot: lerp(a.rotate, b.rotate, u), sx, sy,
        x: g.OX + ax - g.W / 2 - (fx - g.DW / 2) * S + sx,
        y: g.OY + ay - g.H / 2 - (fy - g.DH / 2) * S + sy,
      };
    };
  }

  return { makeContext };
});
