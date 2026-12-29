/* Motion Forge director: builds the scene for each beat. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../flair.js"), require("./vocabulary.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["director/scenes"] = factory(root.MotionFlair, parts["director/vocabulary"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (F, { W, GENRES, H, BEAT_WORDS, clamp, CHAPTERS }) {
  // Text measurement is approximate (no DOM); wrapping keeps every line inside its box.
  function wrap(str, maxWidth, size, bold) {
    const per = size * (bold ? 0.56 : 0.5), lines = [];
    let line = "";
    for (const word of String(str).split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (next.length * per > maxWidth && line) { lines.push(line); line = word; }
      else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  function fit(str, maxWidth, size, maxLines, bold = true, minSize = 18) {
    let s = size, lines = wrap(str, maxWidth, s, bold);
    while ((lines.length > maxLines || lines.some((l) => l.length * s * (bold ? 0.56 : 0.5) > maxWidth)) && s > minSize) {
      s -= 2;
      lines = wrap(str, maxWidth, s, bold);
    }
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    }
    return { text: lines.join("\n"), size: s, lines: lines.length, height: Math.ceil(lines.length * s * 1.25) };
  }

  function builders(ctx) {
    let serial = 0;
    const id = (p) => `${p}-${ctx.scene}-${++serial}`;
    const kf = (pairs, easing = "easeInOut") => pairs.map(([time, value], i) => ({ time, value, easing: i ? easing : "linear" }));
    const track = (property, pairs, easing, loop = false) => ({ property, loop, keyframes: kf(pairs, easing) });
    const text = (value, x, y, size, extra = {}) => {
      const lines = String(value).split("\n").length;
      return { id: id("text"), type: "text", text: value, x, y, width: extra.width || W - x - 80, height: Math.ceil(size * 1.25 * lines),
        fontSize: size, fill: "$text", enter: "rise", enterDuration: 0.8, ...extra };
    };
    const rect = (x, y, width, height, fill, extra = {}) => ({ id: id("rect"), type: "rect", x, y, width, height, fill, radius: 18, enter: "fade", enterDuration: 0.7, ...extra });
    const circle = (x, y, size, fill, extra = {}) => ({ id: id("circle"), type: "circle", x, y, width: size, height: size, fill, enter: "scale", enterDuration: 0.8, ...extra });
    const symbol = (name, x, y, size, extra = {}) => ({ id: id("symbol"), type: "symbol", symbol: name, x, y, width: size, height: size, fill: "$accent", enter: "scale", enterDuration: 0.6, ...extra });
    const group = (x, y, width, height, extra = {}) => ({ id: id("group"), type: "group", x, y, width, height, enter: "rise", enterDuration: 0.7, ...extra });
    return { id, track, text, rect, circle, symbol, group };
  }

  // Each beat returns layers plus illustration slots that are kept clear of text and other content.
  function buildScene(beat, index, a, ctx) {
    const g = GENRES[a.genre], d = a.sceneDuration, b = builders({ scene: index + 1 });
    const { text, rect, circle, symbol, group, track } = b;
    const atmosphere = [], content = [], slots = [];
    const sym = (i) => g.symbols[i % g.symbols.length];
    const light = a.themeName === "paper", spectrum = (F.PALETTES[a.themeName] || {}).spectrum || ["$accent", "$secondary"];
    const seed = 7 + index * 13 + a.title.length;
    const glowText = light ? { shadowBlur: 18, shadowY: 6, shadowColor: "#00000033" } : { shadowBlur: 30, shadowX: 0, shadowY: 0, shadowColor: "$accent" };
    // Background atmosphere: breathing aurora light, spring-wandering glow motes and an optional procedural effect.
    atmosphere.push(...F.aurora({ d, colors: ["$accent", "$secondary", spectrum[2] || "$accent"], opacity: light ? 0.08 : 0.11, seed, prefix: `aurora-${index + 1}` }));
    if (beat === "hook" || beat === "closing")
      atmosphere.push(...F.beams({ d, x: beat === "hook" ? 1180 : 800, y: -60, count: 5, colors: ["$accent", "$secondary"], opacity: light ? 0.04 : 0.055, seed: seed + 1, prefix: `beam-${index + 1}` }));
    if (g.atmosphere === "steam" || g.atmosphere === "mist") {
      atmosphere.push({ id: b.id("effect"), type: "effect", name: g.atmosphere === "steam" ? "Rising steam" : "Drifting mist", effect: "gas",
        x: 0, y: g.atmosphere === "steam" ? 0 : 420, width: W, height: g.atmosphere === "steam" ? H : 480, fill: "$secondary",
        intensity: 0.32, speed: 0.4, seed: 100 + index, opacity: 0.28, enter: "fade", enterDuration: 1.5 });
    }
    atmosphere.push(...F.fireflies({ d, fps: 30, count: 14, box: { x: 90, y: 150, width: 1420, height: 580 }, colors: ["$accent", "$secondary", spectrum[3] || "$accent"],
      size: [3, 8], seed: seed + 2, prefix: `mote-${index + 1}` }));
    // Foreground finish (above content, below the rails): bursts, rings and sparkles timed to each beat.
    const finish = [];
    const heading = (value, maxWidth = 980) => {
      const f = fit(value, maxWidth, 62, 2);
      content.push(text(f.text, 70, 112, f.size, { name: "Heading", fontWeight: 700, width: maxWidth, height: f.height, ...glowText }));
      return 112 + f.height;
    };
    const item = (i) => a.items[i % a.items.length];
    if (beat === "hook") {
      const t = fit(a.title, 760, 96, 3, true, 44);
      const top = t.lines === 1 ? 300 : t.lines === 2 ? 250 : 200;
      content.push(text(t.text, 76, top, t.size, { name: "Title", fontWeight: 800, width: 780, height: t.height, enterDuration: 1, ...glowText }));
      const under = top + t.height + 18;
      content.push(rect(80, under, 0, 6, "$accent", { name: "Accent underline", radius: 3, enter: "none", start: 0.6,
        tracks: [track("width", [[0.6, 0], [1.6, 220]], "easeOut")] }));
      const sub = fit(g.tagline(a.title), 700, 28, 3, false, 20);
      content.push(text(sub.text, 80, under + 34, sub.size, { name: "Subtitle", fill: "$muted", width: 720, height: sub.height, start: 0.7, enter: "fade" }));
      let cx = 80;
      const chipY = under + 34 + sub.height + 30;
      a.items.slice(0, 3).forEach((label, i) => {
        const w = Math.min(260, Math.round(label.length * 18 * 0.56 + 44));
        if (cx + w > 860 || chipY + 44 > 770) return;
        const chip = group(cx, chipY, w, 44, { name: `Chip ${label}`, start: 1.2 + i * 0.2, enter: "scale" });
        content.push(chip, rect(0, 0, w, 44, "$surface", { parentId: chip.id, radius: 22, stroke: "$line", strokeWidth: 1, enter: "none" }),
          text(fit(label, w - 36, 18, 1).text, 18, 11, 18, { parentId: chip.id, width: w - 30, enter: "none", fontWeight: 600 }));
        cx += w + 14;
      });
      content.push(circle(930, 180, 560, "$accent", { name: "Halo", opacity: 0.07, enter: "fade", enterDuration: 1.2,
        tracks: [track("scale", [[0, 0.9], [d / 2, 1.04], [d, 0.9]])] }));
      [[905, 200], [1468, 330], [930, 690]].forEach(([x, y], i) =>
        content.push(symbol(sym(i), x, y, 44, { name: "Floating element", start: 0.8 + i * 0.25, opacity: 0.9, fill: i % 2 ? "$secondary" : "$accent",
          tracks: [track("y", [[0, y], [d / 2, y - 16], [d, y]])] })));
      finish.push(...F.shockwave({ x: 1210, y: 460, t0: 0.5, d, size: 720, color: "$accent", prefix: `ring-${index + 1}` }),
        ...F.sparkles({ d, count: 9, box: { x: 900, y: 170, width: 620, height: 580 }, colors: ["#ffffff", ...spectrum], seed: seed + 3, prefix: `spark-${index + 1}`, start: 0.6 }));
      slots.push({ layer: "front", box: { x: 960, y: 220, width: 500, height: 500 }, motion: "float", start: 0.3, words: `${BEAT_WORDS.hook} ${a.title}` });
    } else if (beat === "cards") {
      const after = heading(g.cards, 900);
      const n = Math.min(4, Math.max(3, a.items.length)), h = n === 4 ? 92 : 104, gap = 18;
      const y0 = Math.max(after + 30, 290);
      for (let i = 0; i < n; i++) {
        const y = y0 + i * (h + gap), card = F.spring(group(80, y, 600, h, { name: `Card ${item(i)}`, start: 0.5 + i * 0.3, enter: "fade", enterDuration: 0.35 }),
          { property: "x", from: -80, to: 80, t0: 0.5 + i * 0.3, d, fps: 30, k: 120, c: 10 });
        const label = fit(item(i), 430, 28, 1);
        content.push(card,
          rect(0, 0, 600, h, "$surface", { parentId: card.id, stroke: light ? "$line" : "$accent", strokeWidth: 1.5, enter: "none", ...(light ? { shadowBlur: 22, shadowY: 10, shadowColor: "#00000040" } : { shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) }),
          rect(0, 18, 5, h - 36, "$accent", { parentId: card.id, radius: 3, enter: "none" }),
          circle(28, (h - 56) / 2, 56, "$accent", { parentId: card.id, opacity: 0.16, enter: "none" }),
          symbol(sym(i), 42, (h - 28) / 2, 28, { parentId: card.id, enter: "none" }),
          text(String(i + 1).padStart(2, "0"), 108, h / 2 - 32, 16, { parentId: card.id, width: 60, fill: "$accent", fontFamily: "mono", enter: "none" }),
          text(label.text, 108, h / 2 - 10, label.size, { parentId: card.id, width: 460, fontWeight: 700, enter: "none" }));
      }
      slots.push({ layer: "front", box: { x: 780, y: 230, width: 700, height: 520 }, motion: "float", start: 0.4, words: `${BEAT_WORDS.cards} ${a.items.join(" ")}` });
    } else if (beat === "flow") {
      heading(g.flow, 900);
      const n = clamp(a.items.length, 3, 4), w = 260, gap = (1440 - n * w) / (n - 1), ids = [];
      for (let i = 0; i < n; i++) {
        const x = 80 + i * (w + gap), node = F.spring(group(x, 600, w, 150, { name: `Node ${item(i)}`, start: 0.5 + i * 0.45, enter: "fade", enterDuration: 0.3 }),
          { property: "scale", from: 0.4, to: 1, t0: 0.5 + i * 0.45, d, fps: 30, k: 170, c: 10 });
        if (i) finish.push(...F.burst({ x: x + w / 2, y: 640, t0: 0.5 + i * 0.45, d, fps: 30, count: 10, shape: "spark", size: [4, 7], speed: [200, 480], angle: [-170, -10],
          gravity: 900, life: 1.1, glowBlur: 10, colors: ["#ffffff", spectrum[i % spectrum.length]], seed: seed + 10 + i, prefix: `node-spark-${index + 1}-${i}` }));
        const label = fit(item(i), w - 40, 24, 2);
        ids.push(node.id);
        content.push(node,
          rect(0, 0, w, 150, "$surface", { parentId: node.id, stroke: light ? "$line" : "$accent", strokeWidth: 1.5, enter: "none", radius: 22, ...(light ? { shadowBlur: 20, shadowY: 8, shadowColor: "#00000040" } : { shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) }),
          circle(w / 2 - 26, 16, 52, "$accent", { parentId: node.id, opacity: 0.18, enter: "none" }),
          symbol(sym(i), w / 2 - 14, 28, 28, { parentId: node.id, enter: "none" }),
          text(label.text, 20, 82, label.size, { parentId: node.id, width: w - 40, align: "center", fontWeight: 700, enter: "none" }));
      }
      for (let i = 0; i < n - 1; i++)
        content.push({ id: b.id("link"), type: "line", name: "Connector", from: ids[i], to: ids[i + 1], fromAnchor: "right", toAnchor: "left",
          curve: "bezier", arrow: true, particles: 5, stroke: "$accent", strokeWidth: 3, enter: "draw", start: 0.9 + i * 0.45, enterDuration: 0.6,
          ...(light ? {} : { shadowBlur: 12, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) });
      slots.push({ layer: "front", box: { x: 560, y: 270, width: 480, height: 300 }, motion: "float", start: 0.3, words: `${BEAT_WORDS.flow} ${a.items.join(" ")}` });
      slots.push({ layer: "back", box: { x: 1150, y: 120, width: 330, height: 250 }, opacity: 0.16, words: g.illus });
    } else if (beat === "hero3d") {
      const t = fit(g.hero, 600, 60, 3);
      content.push(text(t.text, 70, 112, t.size, { name: "Heading", fontWeight: 700, width: 620, height: t.height, ...glowText }));
      const cap = fit(g.heroCaption, 560, 24, 4, false);
      content.push(text(cap.text, 74, 112 + t.height + 22, cap.size, { name: "Caption", fill: "$muted", width: 580, height: cap.height, enter: "fade", start: 0.5 }));
      const f = a.features, spec = g.model.map((o) => ({ ...o }));
      if (f.water && !spec.some((o) => o.material === "water")) spec.push({ geometry: "plane", material: "water", y: -0.9, s: 2.4, rx: -90 });
      if (f.gas && !spec.some((o) => o.material === "gas")) spec.push({ geometry: "sphere", material: "gas", y: 0.9, x: -1.2, s: 0.8 });
      if (f.metal && !spec.some((o) => o.material === "liquidMetal")) spec.push({ geometry: "sphere", material: "liquidMetal", x: 1.5, y: 0.5, s: 0.4 });
      if (f.glass && !spec.some((o) => o.material === "glass")) spec.push({ geometry: "knot", material: "glass", x: -1.5, y: 0.4, s: 0.5 });
      const objects = spec.slice(0, 6).map((o, i) => {
        const obj = { id: `obj${i + 1}`, geometry: o.geometry, material: o.material, color: o.color || (o.material === "liquidMetal" ? "$accent" : o.material === "glass" ? "#dbe7ff" : "$secondary"),
          x: o.x || 0, y: o.y || 0, scaleX: o.s, scaleY: o.sy ? o.s * o.sy : o.s, scaleZ: o.s };
        if (o.rx) obj.rotationX = o.rx;
        if (o.material === "glass") Object.assign(obj, { roughness: 0.05, transmission: 0.95, ior: 1.5, speed: 0.3 });
        if (o.material === "liquidMetal") Object.assign(obj, { amplitude: 0.14, frequency: 3, speed: 0.4 });
        if (o.material === "water") Object.assign(obj, { amplitude: 0.18, frequency: 5 });
        if (o.material === "gas") Object.assign(obj, { amplitude: 0.3, seed: 7 + i, opacity: 0.85 });
        if (o.material === "standard") obj.roughness = 0.3;
        if (o.geometry !== "plane" && o.material !== "gas" && !o.rx)
          obj.tracks = [{ property: "y", loop: false, keyframes: [{ time: 0, value: obj.y - 0.25 }, { time: Math.min(1.4, d), value: obj.y, easing: "backOut" }] }];
        return obj;
      });
      content.push({ id: b.id("stage"), type: "scene3d", name: "3D hero", x: 680, y: 150, width: 860, height: 620, enter: "fade", enterDuration: 0.9,
        cameraDistance: 6, cameraAzimuth: -18, cameraElevation: 16, fov: 40, lightIntensity: 4.5, ground: false,
        mirror: Boolean(g.mirror || f.mirror) && !spec.some((o) => o.material === "water"), objects,
        tracks: [track("cameraAzimuth", [[0, -22], [d, 22]], "easeInOut"), track("cameraDistance", [[0, 6.8], [d, 5.8]], "easeInOut")] });
      const capBottom = 112 + t.height + 22 + cap.height;
      if (capBottom < 520) slots.push({ layer: "mid", box: { x: 80, y: Math.max(capBottom + 30, 470), width: 540, height: 760 - Math.max(capBottom + 30, 470) }, motion: "float", start: 0.6, words: `${BEAT_WORDS.hero3d} ${g.illus}` });
    } else if (beat === "stats") {
      heading(g.stats, 900);
      const nums = a.numbers.slice(0, 4), cw = nums.length > 3 ? 205 : 270, step = cw + (nums.length > 3 ? 20 : 30);
      nums.forEach((n, i) => {
        const x = 80 + i * step, label = fit(n.label, cw - 40, 22, 2, false);
        const digits = `${n.prefix}${n.value.toFixed(n.decimals)}${n.suffix}`.length, fs = Math.min(70, Math.floor((cw - 44) / (digits * 0.62)));
        content.push(rect(x, 330, cw, 250, "$surface", { name: "Stat card", stroke: light ? "$line" : "$accent", strokeWidth: 1.5, start: 0.4 + i * 0.3, enter: "rise",
          ...(light ? { shadowBlur: 22, shadowY: 10, shadowColor: "#00000040" } : { shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) }),
          { id: b.id("counter"), type: "counter", name: `Counter ${n.label}`, x: x + 24, y: 360, width: cw - 40, height: 100, valueFrom: 0, valueTo: n.value,
            decimals: n.decimals, prefix: n.prefix, suffix: n.suffix, fontSize: fs, fontWeight: 800, fill: "$accent", ...(light ? {} : { shadowBlur: 22, shadowX: 0, shadowY: 0, shadowColor: "$accent" }),
            start: 0.5 + i * 0.3, enter: "fade", tracks: [track("progress", [[0.5 + i * 0.3, 0], [2.6 + i * 0.3, 1]], "easeOut")] },
          rect(x + 24, 470, 60, 4, "$secondary", { radius: 2, start: 0.8 + i * 0.3 }),
          text(label.text, x + 24, 490, label.size, { width: cw - 40, fill: "$muted", height: label.height, start: 0.9 + i * 0.3, enter: "fade" }));
      });
      if (nums.length >= 2 && nums.every((n) => n.suffix === nums[0].suffix && n.prefix === nums[0].prefix))
        content.push({ id: b.id("chart"), type: "chart", name: "Comparison", x: 80, y: 610, width: 860, height: 150, values: nums.map((n) => n.value),
          labels: nums.map((n) => n.label.slice(0, 20)), fontSize: 16, fill: "$accent", start: 1.4, enter: "fade",
          tracks: [track("progress", [[1.4, 0], [3.2, 1]], "easeOut")] });
      if (nums.length) finish.push(...F.burst({ x: 80 + ((nums.length - 1) * step + cw) / 2, y: 330, t0: Math.min(d - 0.5, 2.6 + (nums.length - 1) * 0.3), d, fps: 30, count: 36, colors: spectrum,
        speed: [450, 950], angle: [-160, -20], gravity: 1600, floorY: 790, restitution: 0.38, seed: seed + 20, prefix: `stat-confetti-${index + 1}` }));
      slots.push({ layer: "front", box: { x: 1000, y: 240, width: 520, height: 510 }, motion: "float", start: 0.4, words: `${BEAT_WORDS.stats} ${nums.map((n) => n.label).join(" ")}` });
    } else if (beat === "steps") {
      const after = heading(g.steps, 900);
      const n = Math.min(5, Math.max(3, a.items.length)), row = n === 5 ? 82 : 96, y0 = Math.max(after + 30, 280);
      content.push(rect(105, y0 + 26, 3, 0, "$line", { name: "Timeline", radius: 0, enter: "none",
        tracks: [track("height", [[0.3, 0], [0.3 + n * 0.5, (n - 1) * row]], "linear")] }));
      for (let i = 0; i < n; i++) {
        const y = y0 + i * row, at = 0.4 + i * 0.5, label = fit(item(i), 520, 28, 1);
        content.push(...F.drops({ items: [circle(80, y, 52, "$accent", { name: `Step ${i + 1}`, start: at, ...(light ? { shadowBlur: 16, shadowY: 6, shadowColor: "#00000050" } : { shadowBlur: 18, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) })],
            floorY: y + 52, t0: at, d, fps: 30, gravity: 2600, restitution: 0.45, height: 220, spin: 0, seed: seed + 30 + i }),
          text(String(i + 1), 80, y + 12, 22, { width: 52, align: "center", fill: "$background", fontWeight: 800, start: at + 0.45, enter: "fade" }),
          text(label.text, 156, y + 10, label.size, { width: 540, fontWeight: 700, start: at + 0.1, enter: "slide" }),
          symbol("circle-check", 700, y + 12, 28, { name: "Done", fill: "$secondary", start: at + 1.2 }));
      }
      slots.push({ layer: "front", box: { x: 790, y: 230, width: 720, height: 520 }, motion: "float", start: 0.4, words: `${BEAT_WORDS.steps} ${a.items.join(" ")}` });
    } else if (beat === "quote") {
      heading(g.quote, 900);
      const q = fit(`"${a.quote || `${a.title}: shared, loved and remembered.`}"`, 660, 40, 4, false, 24);
      const card = group(80, 290, 760, 400, { name: "Quote card", start: 0.4 });
      content.push(card, rect(0, 0, 760, 400, "$surface", { parentId: card.id, radius: 28, stroke: "$line", strokeWidth: 1, enter: "none", shadowBlur: 30, shadowY: 14, shadowColor: "#00000050" }),
        symbol("quote", 44, 40, 52, { parentId: card.id, enter: "none" }),
        text(q.text, 48, 112, q.size, { parentId: card.id, width: 680, height: q.height, fontFamily: "serif", enter: "none" }),
        text(g.eyebrow.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()), 48, 340, 20, { parentId: card.id, width: 600, fill: "$muted", enter: "none" }));
      ["heart", "thumbs-up", "message-circle", "heart", "sparkles"].forEach((s, i) => {
        const x = 700 + (i % 3) * 52, y0 = 700;
        content.push(symbol(s, x, y0, 34, { name: "Reaction", enter: "none", fill: i % 2 ? "$secondary" : "$accent", start: 1 + i * 0.5,
          tracks: [track("y", [[1 + i * 0.5, y0], [Math.min(d, 3 + i * 0.5), y0 - 380]], "easeOut"), track("opacity", [[1 + i * 0.5, 1], [Math.min(d, 3 + i * 0.5), 0]], "easeIn")] }));
      });
      finish.push(...F.sparkles({ d, count: 8, box: { x: 80, y: 280, width: 780, height: 420 }, colors: ["#ffffff", ...spectrum], seed: seed + 50, prefix: `quote-spark-${index + 1}`, start: 0.8 }));
      slots.push({ layer: "front", box: { x: 900, y: 230, width: 620, height: 520 }, motion: "sway", start: 0.4, words: `${BEAT_WORDS.quote} ${g.illus}` });
    } else {
      const cta = fit(g.cta, 1200, 92, 2, true, 48);
      content.push(text(cta.text, 200, 140, cta.size, { name: "Call to action", width: 1200, height: cta.height, align: "center", fontWeight: 800, enterDuration: 1, ...glowText }));
      const sub = fit(g.ctaSub(a.title), 1000, 28, 1, false, 20), subY = 140 + cta.height + 18;
      content.push(text(sub.text, 300, subY, sub.size, { name: "Sign-off", width: 1000, align: "center", fill: "$muted", start: 0.6, enter: "fade" }));
      const bw = Math.max(220, Math.round(g.button.length * 22 * 0.56 + 80)), by = subY + sub.height + 26;
      const button = group(800 - bw / 2, by, bw, 60, { name: "Button", start: 1.1, enter: "scale",
        tracks: [track("scale", [[1.8, 1], [2.4, 1.06], [3, 1]])] });
      finish.push(...F.shockwave({ x: 800, y: by + 30, t0: 1.1, d, size: 640, color: "$accent", prefix: `cta-ring-${index + 1}` }),
        ...F.burst({ x: 140, y: 790, t0: 1.3, d, fps: 30, count: 30, colors: spectrum, speed: [900, 1350], angle: [-82, -50], gravity: 1500, floorY: 792, restitution: 0.35, seed: seed + 40, prefix: `cannon-l-${index + 1}` }),
        ...F.burst({ x: 1460, y: 790, t0: 1.45, d, fps: 30, count: 30, colors: spectrum, speed: [900, 1350], angle: [-130, -98], gravity: 1500, floorY: 792, restitution: 0.35, seed: seed + 41, prefix: `cannon-r-${index + 1}` }));
      content.push(button, rect(0, 0, bw, 60, "$accent", { parentId: button.id, radius: 30, enter: "none", ...(light ? { shadowBlur: 24, shadowY: 8, shadowColor: "#00000055" } : { shadowBlur: 28, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) }),
        text(g.button, 0, 17, 22, { parentId: button.id, width: bw, align: "center", fill: "$background", fontWeight: 800, enter: "none" }));
      const top = by + 60 + 26;
      slots.push({ layer: "front", box: { x: 560, y: top, width: 480, height: 770 - top }, motion: "float", start: 0.8, words: `${BEAT_WORDS.closing} ${a.title}` });
      slots.push({ layer: "back", box: { x: 110, y: 400, width: 380, height: 340 }, opacity: 0.16, words: g.illus });
      slots.push({ layer: "back", box: { x: 1110, y: 400, width: 380, height: 340 }, opacity: 0.16, words: g.illus });
    }
    // Rails: chapter eyebrow, scene counter and a progress bar, matching the showcase style.
    const total = a.beats.length, chapter = `${String(index + 1).padStart(2, "0")} · ${CHAPTERS[beat] || "Scene"}`;
    const rails = [
      rect(64, 54, 42, 4, "$accent", { name: "Rail accent", radius: 0, enter: "none" }),
      text((index === 0 ? g.eyebrow : chapter).toUpperCase(), 122, 41, 17, { name: "Chapter", fill: "$accent", fontWeight: 700, width: 900, enter: "fade" }),
      text(`${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, 1450, 43, 17, { name: "Counter", fill: "$muted", width: 80, fontFamily: "mono", align: "right", enter: "fade" }),
      rect(74, 800, 1452, 1, "$line", { name: "Timeline rule", radius: 0, opacity: 0.7 }),
      rect(74, 799, 0, 3, "$accent", { name: "Progress", radius: 0, enter: "none", tracks: [track("width", [[0, 0], [d, 1452]], "linear")], ...(light ? {} : { shadowBlur: 12, shadowX: 0, shadowY: 0, shadowColor: "$accent" }) }),
      rect(0, 0, W, H, "$accent", { name: "Transition wipe", radius: 0, enter: "none", end: Math.min(d, 0.6), exitDuration: 0,
        tracks: [track("x", [[0, 0], [0.55, W]], "easeIn")] }),
    ];
    if (index === 0) rails.pop();
    return {
      scene: { id: `scene-${index + 1}`, name: `${String(index + 1).padStart(2, "0")} ${CHAPTERS[beat] || beat}`, duration: d,
        background: { type: "radial", color: "$background", color2: "$surface", grid: g.atmosphere === "grid", gridSize: 48, gridOpacity: 0.05 },
        layers: [...atmosphere, ...content, ...finish, ...rails] },
      backIndex: atmosphere.length,
      slots,
    };
  }

  return { wrap, fit, builders, buildScene };
});
