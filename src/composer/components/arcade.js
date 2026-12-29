/* Motion Forge composer components: arcade device, platformer and explosion. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("../math.js"), require("./shared.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components/arcade"] = factory(parts["composer/math"], parts["composer/components/shared"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ lerp, EASE, clamp, mix, roundRect, r2 }, { POLE_STYLES, INK }) {
  // Runner timeline for the platformer: positions are the hero group's top-left in screen px.
  function runnerPlan(p, SH) {
    const HS = 1.45, poles = p.poles.map(([cx, top], i) => ({ cx, top, ...POLE_STYLES[i % POLE_STYLES.length] }));
    if (p.jumps.length > poles.length - 1) throw new Error(`platformer needs at least ${p.jumps.length + 1} poles for ${p.jumps.length} jumps.`);
    const standY = (i) => poles[i].top - 38, segs = [], lands = [];
    const arc = (u, y0, y1, h) => lerp(y0, y1, u) - h * 4 * u * (1 - u);
    let cur = 0, tRun = p.spawn + 0.14, xRun = poles[0].cx - 20, coin = null, bonk = null, hang = null, fall = null, gone = null, impact = null;
    segs.push({ t0: p.spawn, t1: p.spawn + 0.14, f: (u) => ({ x: xRun, y: standY(0), sc: EASE.backOut(u), mode: "stand" }) });
    p.jumps.forEach((tj, k) => {
      const c = cur, xs = xRun, xe = poles[c].cx - 6, landed = k > 0;
      segs.push({ t0: tRun, t1: tj, f: (u) => ({ x: lerp(xs, xe, u), y: standY(c) + (landed ? 4 * Math.sin(Math.PI * clamp(u * 3)) : 0), mode: landed && u < 0.3 ? "land" : "run" }) });
      const n = c + 1, failing = p.fail && k === p.jumps.length - 1;
      if (!failing) {
        const rise = Math.max(0, poles[c].top - poles[n].top), air = 0.32 + rise / 1800, h = 56 + rise * 0.36, x1 = poles[n].cx - 14;
        segs.push({ t0: tj, t1: tj + air, f: (u) => ({ x: lerp(xe, x1, u), y: arc(u, standY(c), standY(n), h), mode: "air" }) });
        if (p.coin === k) coin = { t: tj + air / 2, x: (xe + x1) / 2 + 4, y: arc(0.5, standY(c), standY(n), h) - 10 };
        lands.push({ t: tj + air, x: x1, top: poles[n].top });
        cur = n; tRun = tj + air; xRun = x1;
      } else {
        const bx = poles[n].cx - poles[n].w / 2 - 40, by = poles[n].top - 20;
        bonk = tj + 0.35; hang = bonk + 0.1; fall = bonk + 0.22; gone = bonk + 0.57; impact = [bx + 32, by + 17];
        segs.push({ t0: tj, t1: bonk, f: (u) => ({ x: lerp(xe, bx, u), y: arc(u, standY(c), by, 64), mode: "air" }) });
        segs.push({ t0: bonk, t1: hang, f: (u) => { const e = EASE.easeOut(u); return { x: lerp(bx, bx - 12, e), y: lerp(by, by - 25, e), rot: -25 * e, mode: "dead" }; } });
        segs.push({ t0: hang, t1: fall, f: (u, t) => ({ x: bx - 12 + 2 * Math.sin(t * 120), y: by - 25, rot: -25, mode: "dead" }) });
        segs.push({ t0: fall, t1: gone, f: (u) => ({ x: lerp(bx - 12, bx - 18, u), y: lerp(by - 25, SH + 15, EASE.easeIn(u) * 0.85 + u * 0.15), rot: lerp(-25, -400, u), mode: "fall" }) });
      }
    });
    if (!(p.fail && p.jumps.length)) { const c = cur, x = xRun; segs.push({ t0: tRun, t1: 1e9, f: () => ({ x, y: standY(c), mode: "stand" }) }); }
    const base = (t) => {
      if (t < segs[0].t0) return { x: xRun, y: standY(0), rot: 0, sc: 0, mode: "stand" };
      const s = segs.find((q) => t >= q.t0 && t < q.t1) || segs[segs.length - 1];
      const u = s.t1 > 1e8 ? 0 : clamp((t - s.t0) / (s.t1 - s.t0));
      return { rot: 0, sc: 1, ...s.f(u, t) };
    };
    const state = (t) => { const s = base(t), sc = s.sc * HS; return { ...s, sc, y: s.y + 18 - 18 * sc }; };
    const limb = (kind, t) => {
      const m = base(t).mode, ph = Math.sin(t * 2 * Math.PI * 6), fl = Math.sin(t * 2 * Math.PI * 9);
      if (m === "run") return { legB: 35 * ph, legF: -35 * ph, armB: -40 * ph, armF: 40 * ph }[kind];
      if (m === "air") return { legB: -30, legF: 35, armB: -120, armF: 50 }[kind];
      if (m === "land") return { legB: -15, legF: 15, armB: 30, armF: -30 }[kind];
      if (m === "dead" || m === "fall") return { legB: 40 * fl, legF: -40 * fl, armB: 170 + 25 * fl, armF: -170 - 25 * fl }[kind];
      return 0;
    };
    return { poles, state, limb, lands, coin, bonk, hang, fall, gone, impact };
  }

  const ARCADE = {
    device: {
      doc: "Floating 3D-styled handheld game console (680×1080 design px) with screen group (520×400) for `in` children, D-pad, A/B buttons, power LED, CRT power-on and bob. explodeAt: swells, flashes white and vanishes (pair with explosion source).",
      params: { id: "console", x: null, y: null, color: "#2e7dff", bezel: "#1b1f4f", buttonA: "#ff3d8b", buttonB: "#ffe81a", screen: "#10132e",
        powerOn: 0.35, bob: true, presses: null, explodeAt: null, shadow: "#7a003f80" },
      build(ctx, p, children) {
        const { g } = ctx, W = 680, H = 1080, x0 = p.x ?? (g.DW - W) / 2, y0 = p.y ?? (g.DH - H) / 2;
        const P = (s) => `${p.id}-${s}`;
        const shades = p.color.toLowerCase() === "#2e7dff"
          ? { mid: "#1d55d6", dark: "#1238a6", hi: "#9cc8ff", sheen: "#6aa8ff" }
          : { mid: mix(p.color, "#000000", 0.3), dark: mix(p.color, "#000000", 0.5), hi: mix(p.color, "#ffffff", 0.55), sheen: mix(p.color, "#ffffff", 0.3) };
        ctx.anchors[p.id] = { rect: [x0, y0, W, H], screen: [x0 + 80, y0 + 110, 520, 400],
          colors: [p.color, p.color, p.color, shades.mid, shades.dark, p.bezel, p.buttonA, p.buttonB, shades.hi] };
        const abs = (t) => ctx.offset + t, e = p.explodeAt;
        const tracks = [];
        if (p.bob) tracks.push(ctx.sampled("y", (t) => y0 + 9 * Math.sin((2 * Math.PI * abs(t)) / 2.2), 0, ctx.dur, 40),
          ctx.sampled("rotation", (t) => 1.3 * Math.sin((2 * Math.PI * abs(t)) / 2.7 + 0.6), 0, ctx.dur, 40));
        if (e !== null) tracks.push(ctx.trk("scale", [[e, 1], [e + 0.05, 1.07, "easeOut"]]), ctx.trk("opacity", [[0, 1], [e + 0.06, 1], [e + 0.067, 0, "step"]]));
        ctx.add({ id: p.id, type: "group", name: "Device", parentId: "cam", x: x0, y: y0, width: W, height: H,
          shadowBlur: 60, shadowX: 0, shadowY: 46, shadowColor: p.shadow, tracks });
        const c = (o) => ctx.add({ parentId: p.id, ...o });
        c({ id: P("back2"), type: "rect", x: 22, y: 26, width: W, height: H, radius: 72, fill: shades.dark });
        c({ id: P("back1"), type: "rect", x: 11, y: 13, width: W, height: H, radius: 72, fill: shades.mid });
        c({ id: P("body"), type: "rect", width: W, height: H, radius: 72, fill: p.color });
        c({ id: P("hiTop"), type: "rect", x: 60, y: 16, width: 560, height: 18, radius: 9, fill: shades.hi, opacity: 0.6 });
        c({ id: P("hiLeft"), type: "rect", x: 16, y: 80, width: 16, height: 880, radius: 8, fill: shades.sheen, opacity: 0.55 });
        c({ id: P("shade"), type: "rect", x: 40, y: 1040, width: 600, height: 18, radius: 9, fill: shades.mid, opacity: 0.8 });
        // Screen: children render in local 520×400 coordinates.
        c({ id: P("screen"), type: "group", name: "Screen", x: 80, y: 110, width: 520, height: 400 });
        const s = (o) => ctx.add({ parentId: P("screen"), ...o });
        s({ id: P("off"), type: "rect", width: 520, height: 400, radius: 4, fill: p.screen });
        for (const child of children) ctx.build(child, P("screen"), [520, 400]);
        let scan = "";
        for (let y = 3; y < 400; y += 6) scan += `M 0 ${y} H 520 `;
        s({ id: P("scan"), type: "path", width: 520, height: 400, d: scan.trim(), fill: "none", stroke: "#000000", strokeWidth: 2, opacity: 0.16 });
        if (p.powerOn !== null) s({ id: P("crt"), type: "rect", width: 520, radius: 0, fill: "#ffffff", start: p.powerOn, end: Math.min(ctx.dur, p.powerOn + 0.25),
          tracks: [ctx.trk("y", [[p.powerOn, 199], [p.powerOn + 0.08, 0, "easeOut"]]), ctx.trk("height", [[p.powerOn, 2], [p.powerOn + 0.08, 400, "easeOut"]]),
            ctx.trk("opacity", [[p.powerOn, 1], [p.powerOn + 0.09, 1], [p.powerOn + 0.25, 0, "easeOut"]])] });
        if (e !== null) s({ id: P("overload"), type: "rect", width: 520, height: 400, radius: 4, fill: "#ffffff", start: Math.max(0, e - 0.05) });
        c({ id: P("glare"), type: "path", width: W, height: H, fill: "#ffffff", opacity: 0.07, d: "M 80 110 L 250 110 L 80 330 Z M 290 110 L 330 110 L 80 434 L 80 382 Z" });
        c({ id: P("bezel"), type: "path", width: W, height: H, fill: p.bezel, d: `${roundRect(40, 60, 600, 520, 36)} M 80 110 V 510 H 600 V 110 Z` });
        c({ id: P("lip"), type: "rect", x: 77, y: 107, width: 526, height: 406, radius: 6, fill: "none", stroke: "#0b0d2a", strokeWidth: 6 });
        const on = p.powerOn ?? -1;
        c({ id: P("led"), type: "circle", x: 51, y: 300, width: 18, height: 18, fill: on < 0 ? "#ff2d55" : "#5a1030", shadowBlur: 0, shadowX: 0, shadowY: 0, shadowColor: "#ff2d55",
          tracks: on < 0 ? [] : [ctx.trk("fill", [[0, "#5a1030"], [on, "#5a1030", "step"], [on + 0.05, "#ff2d55", "linear"]]), ctx.trk("shadowBlur", [[0, 0], [on, 0, "step"], [on + 0.08, 22, "easeOut"], [on + 0.5, 12]])] });
        c({ id: P("dpadS1"), type: "rect", x: 101, y: 748, width: 150, height: 60, radius: 12, fill: "#0c0f30" });
        c({ id: P("dpadS2"), type: "rect", x: 146, y: 703, width: 60, height: 150, radius: 12, fill: "#0c0f30" });
        c({ id: P("dpadH"), type: "rect", x: 95, y: 740, width: 150, height: 60, radius: 12, fill: p.bezel });
        c({ id: P("dpadV"), type: "rect", x: 140, y: 695, width: 60, height: 150, radius: 12, fill: p.bezel });
        c({ id: P("dpadDot"), type: "circle", x: 156, y: 756, width: 28, height: 28, fill: mix(p.bezel, "#ffffff", 0.12) });
        const presses = p.presses ?? children.flatMap((ch) => (ch.use === "platformer" ? ch.jumps || ARCADE.platformer.params.jumps : []));
        const button = (id, x, y, fill, list) => {
          c({ id: P(id + "S"), type: "circle", x: x + 6, y: y + 10, width: 104, height: 104, fill: mix(fill, "#000000", 0.35) });
          c({ id: P(id), type: "group", x, y, width: 104, height: 104,
            tracks: list.length ? [ctx.trk("scale", [[0, 1], ...list.flatMap((t) => [[t - 0.03, 1, "linear"], [t, 0.86, "easeOut"], [t + 0.1, 1, "easeOut"]])])] : [] });
          ctx.add({ id: P(id + "F"), parentId: P(id), type: "circle", width: 104, height: 104, fill });
          ctx.add({ id: P(id + "G"), parentId: P(id), type: "circle", x: 22, y: 14, width: 36, height: 22, fill: "#ffffff", opacity: 0.5 });
        };
        button("btnB", 350, 760, p.buttonB, []);
        button("btnA", 470, 680, p.buttonA, presses);
        c({ id: P("sel"), type: "rect", x: 220, y: 935, width: 92, height: 26, radius: 13, rotation: -25, fill: p.bezel });
        c({ id: P("start"), type: "rect", x: 340, y: 935, width: 92, height: 26, radius: 13, rotation: -25, fill: p.bezel });
        for (let i = 0; i < 5; i++) c({ id: P(`spk${i}`), type: "rect", x: 500 + i * 26, y: 890, width: 11, height: 120, radius: 6, rotation: -25, fill: shades.dark, opacity: 0.85 });
        if (p.powerOn !== null) {
          ctx.cue(p.powerOn, "powerOn");
          if (children.length) ctx.cue(p.powerOn + 0.2, "gameStart");
        }
      },
    },

    platformer: {
      doc: "Pixel platformer for a device screen (put `in` a device; local 520×400): a runner spawns, jumps pole to pole at `jumps` times (heights/gaps from `poles` [[centreX, topY]]), collects a coin; fail:true misses the last pole, bonks, hangs, spins into the spike pit, loses a heart and glitches the screen. Emits pop/jump/land/coin/bonk/failNotes/fall/glitch cues.",
      params: { id: "game", start: 0.42, poles: [[50, 250], [150, 205], [245, 285], [345, 175], [470, 225]], spawn: 0.58, jumps: [0.8, 1.32, 1.86, 2.5],
        fail: true, coin: 2, hearts: 3, sky: "#2b1a78", hills: "#5b35c4", spikes: "#ff4d6d", cap: "#ff3b3b", shirt: "#ff9f1a", skin: "#ffc996", pants: "#3a2c8f" },
      build(ctx, p, _children, parent, box) {
        const [SW, SH] = box || [520, 400], P = (s) => `${p.id}-${s}`;
        const plan = runnerPlan(p, SH);
        const G = (o) => ctx.add({ parentId: P("world"), ...o });
        const glitchT = plan.gone !== null ? plan.gone - 0.06 : null;
        ctx.add({ id: P("world"), parentId: parent, type: "group", name: "Arcade game", width: SW, height: SH, start: p.start, enter: "fade", enterDuration: 0.12,
          tracks: glitchT === null ? [] : [ctx.trk("x", [[0, 0], [glitchT, 0], [glitchT + 0.02, -10, "step"], [glitchT + 0.05, 8, "step"], [glitchT + 0.08, -14, "step"], [glitchT + 0.11, 4, "step"]])] });
        G({ id: P("sky"), type: "rect", width: SW, height: SH, radius: 4, fill: p.sky });
        G({ id: P("sky2"), type: "rect", y: SH * 0.55, width: SW, height: SH * 0.45, radius: 0, fill: mix(p.sky, "#ffffff", 0.08) });
        G({ id: P("sky3"), type: "rect", y: SH * 0.75, width: SW, height: SH * 0.25, radius: 0, fill: mix(p.sky, "#ffffff", 0.16) });
        G({ id: P("moon"), type: "rect", x: SW - 100, y: 36, width: 40, height: 40, radius: 0, fill: "#ffe9a8" });
        G({ id: P("moonBite"), type: "rect", x: SW - 82, y: 30, width: 30, height: 32, radius: 0, fill: p.sky });
        G({ id: P("hills"), type: "path", width: SW, height: SH, fill: p.hills,
          d: `M 0 ${SH} V 330 H 30 V 310 H 60 V 296 H 96 V 316 H 130 V 336 H 170 V 318 H 200 V 300 H 236 V 286 H 270 V 304 H 300 V 326 H 340 V 340 H 380 V 316 H 410 V 296 H 446 V 280 H 480 V 300 H ${SW} V ${SH} Z` });
        [[40, 40], [110, 90], [180, 30], [250, 70], [320, 24], [370, 110], [480, 120], [210, 140], [60, 150], [300, 160]].forEach(([x, y], i) =>
          G({ id: P(`star${i}`), type: "rect", x, y, width: 6, height: 6, radius: 0, fill: "#ffffff", tracks: [ctx.trk("opacity", [[0, 1], [0.3 + (i % 3) * 0.1, 0.25], [0.8, 1]], true)] }));
        [[120, 58, 10], [330, 150, 6]].forEach(([x, y, sp], i) => G({ id: P(`cloud${i}`), type: "path", x, y, width: 90, height: 36, fill: "#ffffff", opacity: 0.85,
          d: "M 12 18 H 24 V 6 H 54 V 12 H 66 V 18 H 84 V 36 H 0 V 24 H 12 Z", tracks: [ctx.trk("x", [[0, x], [ctx.dur, x - sp * ctx.dur, "linear"]])] }));
        let spikes = `M 0 ${SH}`;
        for (let x = 0; x < SW; x += 26) spikes += ` L ${x + 13} ${SH - 20} L ${x + 26} ${SH}`;
        G({ id: P("spikes"), type: "path", width: SW, height: SH, fill: p.spikes, d: spikes + " Z" });
        plan.poles.forEach((q, i) => {
          const x = q.cx - q.w / 2, cw = q.w + 14;
          G({ id: P(`pole${i}`), type: "rect", x, y: q.top + 12, width: q.w, height: SH - q.top, radius: 0, fill: q.c, stroke: INK, strokeWidth: 3 });
          G({ id: P(`poleS${i}`), type: "rect", x: x + q.w - 12, y: q.top + 14, width: 10, height: SH - q.top, radius: 0, fill: q.sh });
          G({ id: P(`cap${i}`), type: "rect", x: q.cx - cw / 2, y: q.top, width: cw, height: 16, radius: 2, fill: q.cap, stroke: INK, strokeWidth: 3 });
        });
        if (plan.coin) {
          const { t, x, y } = plan.coin;
          G({ id: P("coin"), type: "circle", x, y, width: 22, height: 22, fill: "#ffd21f", stroke: "#b37400", strokeWidth: 3, end: Math.min(ctx.dur, t + 0.2),
            tracks: [ctx.trk("width", [[0, 22], [0.25, 6], [0.5, 22]], true), ctx.trk("x", [[0, x], [0.25, x + 8], [0.5, x]], true),
              ctx.trk("y", [[0, y], [t, y, "linear"], [t + 0.2, y - 34, "easeOut"]]), ctx.trk("opacity", [[0, 1], [t, 1, "linear"], [t + 0.2, 0]])] });
          ctx.cue(t, "coin");
        }
        const heart = "M 4 0 H 10 V 4 H 14 V 0 H 20 V 4 H 24 V 12 H 20 V 16 H 16 V 20 H 8 V 16 H 4 V 12 H 0 V 4 H 4 Z";
        for (let i = 0; i < p.hearts; i++) {
          const f = plan.fall;
          G({ id: P(`heart${i}`), type: "path", x: 14 + i * 32, y: 14, width: 24, height: 20, fill: "#ff3b5c", stroke: INK, strokeWidth: 2, d: heart,
            tracks: i === p.hearts - 1 && f !== null ? [ctx.trk("opacity", [[0, 1], [f + 0.03, 1, "step"], [f + 0.09, 0, "step"], [f + 0.15, 1, "step"], [f + 0.21, 0, "step"], [f + 0.27, 1, "step"], [f + 0.33, 0, "step"]])] : [] });
        }
        plan.lands.forEach(({ t, x, top }, i) => [-1, 1].forEach((dir, j) => G({
          id: P(`dust${i}${j}`), type: "rect", x: x + 10, y: top - 8, width: 8, height: 8, radius: 1, fill: "#ffffff", start: t, end: Math.min(ctx.dur, t + 0.3),
          tracks: [ctx.trk("x", [[t, x + 10], [t + 0.3, x + 10 + dir * 26, "easeOut"]]), ctx.trk("y", [[t, top - 8], [t + 0.3, top - 18, "easeOut"]]), ctx.trk("opacity", [[t, 0.9], [t + 0.3, 0]])],
        })));
        const h0 = p.spawn - 0.03, h1 = Math.min(ctx.dur, plan.gone ?? ctx.dur);
        G({ id: P("hero"), type: "group", name: "Pixel runner", width: 28, height: 40, start: h0, end: h1,
          tracks: [ctx.sampled("x", (t) => plan.state(t).x, h0, h1), ctx.sampled("y", (t) => plan.state(t).y, h0, h1),
            ctx.sampled("rotation", (t) => plan.state(t).rot, h0, h1), ctx.sampled("scale", (t) => plan.state(t).sc, h0, h1)] });
        const HERO = (o) => ctx.add({ parentId: P("hero"), stroke: INK, strokeWidth: 2, ...o });
        const limbs = (k) => [ctx.sampled("rotation", (t) => plan.limb(k, t), h0, h1)];
        HERO({ id: P("armB"), type: "rect", x: 3, y: 19, width: 6, height: 11, radius: 1, fill: mix(p.skin, "#000000", 0.12), tracks: limbs("armB") });
        HERO({ id: P("legB"), type: "rect", x: 8, y: 28, width: 7, height: 11, radius: 1, fill: mix(p.pants, "#000000", 0.25), tracks: limbs("legB") });
        HERO({ id: P("torso"), type: "rect", x: 7, y: 18, width: 15, height: 12, radius: 2, fill: p.shirt });
        HERO({ id: P("legF"), type: "rect", x: 14, y: 28, width: 7, height: 11, radius: 1, fill: p.pants, tracks: limbs("legF") });
        HERO({ id: P("head"), type: "rect", x: 6, y: 6, width: 17, height: 13, radius: 2, fill: p.skin });
        HERO({ id: P("cap"), type: "rect", x: 4, y: 0, width: 20, height: 8, radius: 2, fill: p.cap });
        HERO({ id: P("brim"), type: "rect", x: 18, y: 5, width: 10, height: 4, radius: 1, fill: mix(p.cap, "#000000", 0.22) });
        const bonk = plan.bonk ?? ctx.dur + 1;
        HERO({ id: P("eye"), type: "rect", x: 16, y: 10, width: 3, height: 5, radius: 0, fill: INK, stroke: "none", end: Math.min(ctx.dur, bonk) });
        if (plan.bonk !== null) for (const [k, r] of [["x1", 45], ["x2", -45]])
          HERO({ id: P(k), type: "rect", x: 14, y: 11, width: 8, height: 2, radius: 0, rotation: r, fill: INK, stroke: "none", start: bonk });
        HERO({ id: P("armF"), type: "rect", x: 19, y: 19, width: 6, height: 11, radius: 1, fill: p.skin, tracks: limbs("armF") });
        p.jumps.forEach((t) => ctx.cue(t - 0.005, "jump"));
        plan.lands.forEach((l) => ctx.cue(l.t, "land"));
        ctx.cue(p.spawn, "pop");
        if (plan.bonk !== null) {
          const [bx, by] = plan.impact, b = plan.bonk;
          G({ id: P("impact"), type: "rect", x: bx - 14, y: by - 14, width: 28, height: 28, radius: 0, rotation: 45, fill: "#ffffff", start: b, end: Math.min(ctx.dur, b + 0.18),
            tracks: [ctx.trk("scale", [[b, 0.4], [b + 0.06, 1.5, "easeOut"], [b + 0.18, 0.2]]), ctx.trk("opacity", [[b, 1], [b + 0.18, 0]])] });
          for (let i = 0; i < 4; i++) {
            const a = ((-150 + i * 40) * Math.PI) / 180;
            G({ id: P(`spark${i}`), type: "rect", x: bx - 5, y: by - 5, width: 10, height: 10, radius: 0, rotation: 45, fill: "#ffe81a", stroke: INK, strokeWidth: 2, start: b, end: Math.min(ctx.dur, b + 0.4),
              tracks: [ctx.trk("x", [[b, bx - 5], [b + 0.4, bx - 5 + Math.cos(a) * 46, "easeOut"]]), ctx.trk("y", [[b, by - 5], [b + 0.4, by - 5 + Math.sin(a) * 46, "easeOut"]]),
                ctx.trk("opacity", [[b, 1], [b + 0.25, 1], [b + 0.4, 0]])] });
          }
          ctx.cue(b, "bonk"); ctx.duck(b, 0.5, 0.3);
          ctx.cue(plan.hang - 0.03, "failNotes");
          ctx.cue(plan.fall, "fall", { duration: r2(plan.gone - plan.fall + 0.06) });
        }
        if (glitchT !== null) {
          const S = (o) => ctx.add({ parentId: parent, ...o }), gt = glitchT;
          S({ id: P("crash"), type: "rect", width: SW, height: SH, radius: 4, fill: "#ff2d55", start: gt, end: Math.min(ctx.dur, gt + 0.2),
            tracks: [ctx.trk("opacity", [[gt, 0.55], [gt + 0.03, 0.1, "step"], [gt + 0.06, 0.6, "step"], [gt + 0.09, 0.2, "step"], [gt + 0.12, 0.8, "step"]])] });
          [[60, 28, "#18e0ff"], [180, 18, "#ffe81a"], [290, 34, "#ff3ff0"]].forEach(([y, h, col], i) => S({
            id: P(`glitch${i}`), type: "rect", x: 0, y, width: SW, height: h, radius: 0, fill: col, opacity: 0.75, start: gt + 0.01, end: Math.min(ctx.dur, gt + 0.2),
            tracks: [ctx.trk("x", [[gt + 0.01, -40 * (i + 1)], [gt + 0.04, 30, "step"], [gt + 0.07, -60 + i * 20, "step"], [gt + 0.1, 50, "step"]]), ctx.trk("y", [[gt + 0.01, y], [gt + 0.07, y + 70 - i * 50, "step"]])],
          }));
          ctx.cue(gt, "glitch", { duration: 0.14 });
        }
      },
    },

    explosion: {
      doc: "Playful arcade explosion at `at`: white/yellow flash, 3 shockwave rings, console-coloured fragments (`source` device id gives centre, region and colours), pixel sparks, a full-frame flash and real 3D cubes (`cubes`, scene3d). Emits explosion cue + ducks music.",
      params: { id: "boom", at: 0, source: null, center: null, region: null, fragments: 34, sparks: 22, cubes: 28, rings: ["#18e0ff", "#ffe81a", "#8a3bff"], colors: null, screenFlash: true },
      build(ctx, p) {
        const { g } = ctx, a = p.at, R = ctx.rand(p.id), P = (s) => `${p.id}-${s}`;
        const dev = p.source ? ctx.anchors[p.source] : null;
        if (p.source && !dev) throw new Error(`explosion.source "${p.source}" must be a device declared earlier in the scene.`);
        const E = p.center || (dev ? [dev.screen[0] + dev.screen[2] / 2, dev.screen[1] + dev.screen[3] / 2] : [g.DW / 2, g.DH / 2]);
        const region = p.region || (dev ? dev.rect : [E[0] - 300, E[1] - 300, 600, 600]);
        const colors = p.colors || (dev ? dev.colors : ["#2e7dff", "#1d55d6", "#ffe81a", "#ff3d8b", "#1b1f4f"]);
        ctx.anchors[p.id] = { center: E, region, at: a };
        const C = (o) => ctx.add({ parentId: "cam", ...o });
        C({ id: P("glowY"), type: "circle", x: E[0] - 300, y: E[1] - 300, width: 600, height: 600, fill: "#fff27a", start: a,
          tracks: [ctx.trk("scale", [[a, 0.3], [a + 0.25, 3.2, "easeOut"]]), ctx.trk("opacity", [[a, 0.95], [a + 0.12, 0.85], [a + 0.45, 0, "easeOut"]])] });
        C({ id: P("core"), type: "circle", x: E[0] - 250, y: E[1] - 250, width: 500, height: 500, fill: "#ffffff", start: a,
          tracks: [ctx.trk("scale", [[a, 0.5], [a + 0.16, 2.4, "easeOut"]]), ctx.trk("opacity", [[a, 1], [a + 0.08, 1], [a + 0.3, 0, "easeOut"]])] });
        p.rings.forEach((col, i) => {
          const d = a + 0.02 + i * 0.06;
          C({ id: P(`ring${i}`), type: "circle", x: E[0] - 250, y: E[1] - 250, width: 500, height: 500, fill: "none", stroke: col, start: d,
            tracks: [ctx.trk("scale", [[d, 0.25], [d + 0.5, 3.4, "easeOut"]]), ctx.trk("strokeWidth", [[d, 36], [d + 0.5, 3]]), ctx.trk("opacity", [[d, 1], [d + 0.5, 0]])] });
        });
        for (let i = 0; i < p.fragments; i++) {
          const w = R.range(34, 110), h = R.range(30, 90);
          const sx = R.range(region[0] + 20, region[0] + region[2] - 20), sy = R.range(region[1] + 20, region[1] + region[3] - 20);
          const ang = Math.atan2(sy - E[1], sx - E[0]) + R.range(-0.5, 0.5), d = R.range(300, 720);
          const ex = sx + Math.cos(ang) * d, ey = sy + Math.sin(ang) * d, rot = R.range(-540, 540), t1 = a + R.range(0.7, 0.95), t0 = a + 0.05;
          C({ id: P(`frag${i}`), type: "rect", x: sx - w / 2, y: sy - h / 2, width: w, height: h, radius: R.range(4, 14), fill: R.pick(colors), stroke: "#0d0f30", strokeWidth: 4,
            start: t0, end: Math.min(ctx.dur, t1),
            tracks: [ctx.trk("x", [[t0, sx - w / 2], [t1, ex - w / 2, "easeOut"]]), ctx.trk("y", [[t0, sy - h / 2], [t1, ey - h / 2 + 120, "easeOut"]]),
              ctx.trk("rotation", [[t0, 0], [t1, rot, "easeOut"]]), ctx.trk("scale", [[t0, 1], [t1, 0.35]]), ctx.trk("opacity", [[t0, 1], [t1 - 0.3, 1], [t1, 0]])] });
        }
        for (let i = 0; i < p.sparks; i++) {
          const ang = R.range(0, Math.PI * 2), d = R.range(380, 900), s = R.range(10, 22), t1 = a + R.range(0.35, 0.6), t0 = a + 0.02;
          C({ id: P(`spark${i}`), type: "rect", x: E[0] - s / 2, y: E[1] - s / 2, width: s, height: s, radius: 2, fill: R.pick(["#ffffff", "#ffe81a", "#18e0ff", "#ffffff"]),
            start: t0, end: Math.min(ctx.dur, t1),
            tracks: [ctx.trk("x", [[t0, E[0] - s / 2], [t1, E[0] - s / 2 + Math.cos(ang) * d, "easeOut"]]), ctx.trk("y", [[t0, E[1] - s / 2], [t1, E[1] - s / 2 + Math.sin(ang) * d, "easeOut"]]),
              ctx.trk("opacity", [[t0, 1], [a + (t1 - a) * 0.7, 1], [t1, 0]])] });
        }
        if (p.screenFlash) ctx.overlay({ id: P("flash"), type: "rect", x: 0, y: 0, width: g.W, height: g.H, radius: 0, fill: "#ffffff", start: a, end: Math.min(ctx.dur, a + 0.3),
          tracks: [ctx.trk("opacity", [[a, 0.75], [a + 0.3, 0, "easeOut"]])] });
        if (p.cubes > 0) {
          const cols = ["#18e0ff", "#ffe81a", "#8a3bff", "#ff3ff0", "#ffffff", ...colors.slice(0, 1), "#39ff7a"], objects = [];
          for (let i = 0; i < Math.min(40, p.cubes); i++) {
            const ang = R.range(0, Math.PI * 2), d = R.range(2.2, 6.5), z1 = R.range(-2, 6.5), t1 = a + R.range(0.55, 0.95), s = R.range(0.22, 0.48);
            objects.push({ id: `cube${i}`, geometry: "box", material: "standard", color: R.pick(cols), roughness: 0.25, metalness: 0.15, scaleX: s, scaleY: s, scaleZ: s,
              tracks: [ctx.trk("x", [[a, R.range(-0.3, 0.3)], [t1, Math.cos(ang) * d, "easeOut"]]), ctx.trk("y", [[a, R.range(-0.3, 0.3)], [t1, Math.sin(ang) * d * 1.4, "easeOut"]]),
                ctx.trk("z", [[a, 0], [t1, z1, "easeOut"]]), ctx.trk("rotationX", [[a, 0], [t1, R.range(-540, 540), "easeOut"]]),
                ctx.trk("rotationY", [[a, 0], [t1, R.range(-540, 540), "easeOut"]]), ctx.trk("opacity", [[a, 0], [a + 0.04, 1], [a + (t1 - a) * 0.65, 1], [t1, 0]])] });
          }
          const end = Math.min(ctx.dur, a + 1);
          ctx.overlay({ id: P("cubes"), type: "scene3d", name: "3D pixel cubes", x: 0, y: 0, width: g.W, height: g.H, ground: false, start: a, end,
            cameraDistance: 9, cameraAzimuth: 0, cameraElevation: 0, fov: 48, lightIntensity: 4.5, lightColor: "#ffffff",
            // Keeps the 3D origin on the explosion centre while the camera rig moves.
            tracks: [ctx.sampled("x", (t) => ctx.toStage(t, ...E)[0] - g.W / 2, a, end), ctx.sampled("y", (t) => ctx.toStage(t, ...E)[1] - g.H / 2, a, end)], objects });
        }
        ctx.cue(a, "explosion");
        ctx.duck(a, 0.35, 0.4);
      },
    },

  };

  return { ARCADE };
});
