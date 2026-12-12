/* Motion Forge music director - MIT. Dependency-free, deterministic, works in Node and the browser.
   analyse(project)          -> what kind of clip this is: genre keywords, pacing, impacts, palette mood, scene energy
   suggest(project, opts)    -> ranked music styles (with reasons, bpm and a ready arrangement) and ranked library tracks
   arrange(analysis, style)  -> soundtrack music sections fitted to the scenes (intro/build/drop/break/outro, hard stops on hits)
   analyseAudio(ch, rate)    -> tempo, energy, brightness and drop time of a user's music file (decoded PCM)
   Nothing is fetched from the network; library tracks are the user's own files. */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./engine.js") : root.MotionForge, node ? require("./soundtrack.js") : root.MotionSoundtrack);
  if (node) module.exports = api;
  else root.MotionMusic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M, S) {
  "use strict";
  const STYLES = S.STYLES;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const r2 = (v) => Math.round(v * 100) / 100;

  // Keyword families -> genres. Weights let strong words count more than generic ones.
  const GENRE_WORDS = {
    tech: { tech: 2, technology: 2, ai: 2, software: 2, app: 1.5, cloud: 1.5, data: 0.5, digital: 1, device: 1.5, chip: 2, cpu: 2, gpu: 2, processor: 2, memory: 1, ssd: 1.5,
      laptop: 2, phone: 1.5, smartphone: 2, computer: 2, code: 1.5, developer: 1.5, platform: 1, api: 1.5, network: 1, security: 1, encryption: 1.5, robot: 1.5, future: 1, innovation: 1.5 },
    product: { launch: 2, product: 2, new: 0.5, introducing: 2, meet: 1, available: 1.5, buy: 1.5, order: 1, shop: 1.5, price: 1, features: 1.5, feature: 1, specs: 1.5, design: 1, built: 1, premium: 1.5, now: 0.3 },
    gaming: { game: 2, gaming: 2.5, gamer: 2.5, play: 1, player: 1.5, level: 1.5, esports: 2.5, fps: 2, rtx: 2, geforce: 2, omen: 1.5, arcade: 2.5, console: 2, controller: 1.5, boss: 1, win: 1, quest: 1.5, convo: 1, respawn: 2 },
    corporate: { business: 2, company: 1.5, team: 1, revenue: 2.5, growth: 2, customers: 1.5, quarterly: 2.5, results: 1.5, strategy: 2, enterprise: 2, solution: 1.5, partners: 1.5, investors: 2, annual: 1.5, report: 1.5, kpi: 2, roadmap: 1.5, mission: 1 },
    education: { how: 1, learn: 2, lesson: 2.5, explain: 2, explained: 2, students: 2, student: 2, course: 2, guide: 1.5, step: 1, steps: 1, tutorial: 2.5, why: 1, understand: 1.5, science: 1.5, photosynthesis: 2.5, inside: 0.5, works: 1 },
    data: { chart: 2, graph: 2, "%": 1.5, percent: 1.5, statistics: 2, stats: 2, metrics: 2, numbers: 1.5, analytics: 2, dashboard: 2, survey: 1.5, performance: 0.7, benchmark: 1, timeline: 1, comparison: 1.5, results: 0.8 },
    food: { recipe: 2.5, cook: 2, cooking: 2, kitchen: 2, flour: 2, eggs: 2, butter: 2, sugar: 1.5, delicious: 2, taste: 1.5, food: 2, bake: 2, coffee: 1.5, chef: 2, pancakes: 2.5, dinner: 1.5, breakfast: 1.5, syrup: 1.5 },
    travel: { travel: 2.5, trip: 2, journey: 2, explore: 1.5, city: 1, beach: 2, mountains: 2, weekend: 1, vacation: 2.5, hotel: 1.5, kyoto: 2, paris: 2, adventure: 1.5, destination: 2, flight: 1.5 },
    wellness: { yoga: 2.5, breathe: 2.5, calm: 2, relax: 2, meditation: 2.5, sleep: 2, wellness: 2.5, healing: 2, health: 1.5, care: 1, mindful: 2, balance: 1.5, stretch: 2, rest: 1.5, spa: 2 },
    beauty: { skin: 2, skincare: 2.5, beauty: 2.5, cream: 2, jelly: 1.5, lotion: 2, glow: 1, makeup: 2.5, hair: 1.5, fragrance: 2, cosmetic: 2.5, vaseline: 2, moisture: 2, soft: 0.7 },
    celebration: { celebrate: 2.5, celebration: 2.5, followers: 2, thank: 1.5, thanks: 1.5, anniversary: 2.5, party: 2, birthday: 2.5, congrats: 2.5, congratulations: 2.5, milestone: 2, festival: 2, event: 1, winner: 1.5 },
    fashion: { fashion: 2.5, style: 1, outfit: 2, sneakers: 2.5, streetwear: 2.5, collection: 1.5, drop: 1, wear: 1, look: 0.7, runway: 2.5, brand: 0.5 },
    sport: { sport: 2, sports: 2, training: 2, fitness: 2, run: 1.5, running: 2, gym: 2, workout: 2, match: 1.5, goal: 1.5, team: 0.5, athlete: 2, champion: 2, speed: 1, power: 0.7 },
    urban: { street: 2, urban: 2.5, city: 0.7, hiphop: 2.5, rap: 2.5, culture: 1, night: 1 },
    cinematic: { epic: 2.5, trailer: 2.5, coming: 1, soon: 1, legend: 2, rise: 1.5, battle: 2, story: 1, saga: 2, hero: 1.5, dark: 1, war: 2, destiny: 2, unleash: 2, reveal: 1 },
    kids: { kids: 2.5, children: 2.5, fun: 1.5, toy: 2, toys: 2, cartoon: 2, family: 1.5, school: 1.5, play: 0.5 },
    lifestyle: { vlog: 2.5, day: 0.7, life: 1, lifestyle: 2.5, home: 1.5, morning: 1.5, routine: 1.5, cozy: 2, diy: 2, handmade: 2, garden: 2 },
    retro: { retro: 2.5, pixel: 2, "8-bit": 2.5, vintage: 2, neon: 1.5, synthwave: 2.5, "80s": 2.5, nostalgia: 2 },
  };
  const GENRE_LABELS = { tech: "technology", product: "product launch", gaming: "gaming", corporate: "business", education: "explainer", data: "data", food: "food",
    travel: "travel", wellness: "wellness", beauty: "beauty", celebration: "celebration", fashion: "fashion", sport: "sport", urban: "urban", cinematic: "cinematic",
    kids: "kids", lifestyle: "lifestyle", retro: "retro" };
  // How hard each sound cue hits, for the energy and impact maps.
  const CUE_WEIGHT = { explosion: 3, logoHit: 2.2, kick: 1.2, drumFill: 1, glitch: 1, bonk: 0.8, whooshUp: 0.8, whoosh: 0.6, powerOn: 0.5, arpRiser: 0.6, snare: 0.6,
    jump: 0.4, land: 0.4, coin: 0.3, pop: 0.3, gameStart: 0.6, failNotes: 0.4, fall: 0.4, hum: 0.2, chime: 0.15, tick: 0.1, click: 0.1, hat: 0.1 };
  const IMPACTS = new Set(["explosion", "logoHit", "kick"]);

  const hexRgb = (h) => {
    const c = String(h || "#000").replace("#", "").padEnd(6, "0");
    return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  };
  const hsl = (h) => {
    const [r, g, b] = hexRgb(h), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let hue = 0;
    if (d) hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (hue * 60 + 360) % 360, s, l };
  };
  const tokenize = (text) => String(text || "").toLowerCase().replace(/%/g, " % ").replace(/[^a-z0-9%\-\s]+/g, " ").split(/[\s\-]+/).filter((w) => w.length > 1 || w === "%");

  function walkLayers(project, fn) {
    for (const scene of project.scenes || []) for (const layer of scene.layers || []) fn(layer, scene);
  }

  // ---------------- clip analysis ----------------
  function analyse(project) {
    if (!project || !Array.isArray(project.scenes)) throw new Error("analyse() needs a project with scenes (compile a motion spec first).");
    const scenes = [], cuts = [];
    let t = 0;
    for (const s of project.scenes) { scenes.push({ id: s.id, name: s.name || s.id, start: r2(t), duration: s.duration, end: r2(t + s.duration) }); t += s.duration; if (t < 1e9) cuts.push(r2(t)); }
    const duration = r2(t);
    cuts.pop();

    // Words: project/scene names, text, icons, symbols, layer names and asset names. Layer ids are weaker hints.
    const words = [], weak = [], counts = { text: 0, scene3d: 0, chart: 0, counter: 0, line: 0, video: 0, image: 0, effect: 0, icon: 0, animated: 0, layers: 0 };
    words.push(...tokenize(project.name));
    const perScene = Object.fromEntries(scenes.map((s) => [s.id, { animated: 0, layers: 0 }]));
    walkLayers(project, (l, scene) => {
      counts.layers++; perScene[scene.id].layers++;
      if (counts[l.type] !== undefined) counts[l.type]++;
      if (Array.isArray(l.tracks) && l.tracks.length) { counts.animated++; perScene[scene.id].animated++; }
      if (l.type === "text") words.push(...tokenize(l.text));
      if (l.type === "counter") words.push(...tokenize(`${l.prefix || ""} ${l.suffix || ""}`));
      if (l.type === "icon") words.push(...tokenize(l.icon));
      if (l.type === "symbol") words.push(...tokenize(l.symbol));
      if (l.name) words.push(...tokenize(l.name));
      weak.push(...tokenize(l.id));
    });
    for (const s of project.scenes) words.push(...tokenize(s.name), ...tokenize(s.id));
    for (const a of Object.values(project.assets || {})) words.push(...tokenize(a.name));

    const genres = {}, matched = {};
    const score = (list, w) => list.forEach((word) => {
      for (const [g, dict] of Object.entries(GENRE_WORDS)) if (dict[word]) { genres[g] = (genres[g] || 0) + dict[word] * w; (matched[g] ||= new Set()).add(word); }
    });
    score(words, 1); score(weak, 0.25);
    // Visual evidence complements the words.
    if (counts.chart + counts.counter) genres.data = (genres.data || 0) + 2 * (counts.chart + counts.counter);
    if (counts.line > 4) genres.education = (genres.education || 0) + 1.5;
    if (counts.scene3d) { genres.product = (genres.product || 0) + 1.5; genres.tech = (genres.tech || 0) + 1; }
    const total = Object.values(genres).reduce((a, b) => a + b, 0) || 1;
    const genreShare = Object.fromEntries(Object.entries(genres).sort((a, b) => b[1] - a[1]).map(([g, v]) => [g, r2(v / total)]));

    // Sound cues tell us where the hits are and how busy each scene is.
    const cues = project.soundtrack?.cues || [];
    const impacts = cues.filter((c) => IMPACTS.has(c.sound)).map((c) => ({ time: r2(c.time), sound: c.sound, weight: CUE_WEIGHT[c.sound] }));
    const ducks = (project.soundtrack?.duck || []).map((d) => r2(d.time));
    for (const s of scenes) {
      const inScene = cues.filter((c) => c.time >= s.start && c.time < s.end);
      const hit = inScene.reduce((a, c) => a + (CUE_WEIGHT[c.sound] ?? 0.3), 0);
      s.raw = (hit / Math.max(1, s.duration)) * 1.2 + (perScene[s.id].animated / Math.max(1, s.duration)) * 0.08 + (s.duration < 3 ? 0.4 : 0);
      s.impacts = impacts.filter((i) => i.time >= s.start && i.time < s.end && i.weight >= 2).map((i) => i.time);
      s.text = (project.scenes.find((x) => x.id === s.id)?.layers || []).filter((l) => l.type === "text").map((l) => l.text).join(" ").slice(0, 120);
    }
    const maxRaw = Math.max(...scenes.map((s) => s.raw), 1e-6);
    scenes.forEach((s) => { s.energy = r2(clamp(0.15 + 0.85 * s.raw / maxRaw)); delete s.raw; });

    const avgShot = duration / scenes.length, cutsPerMin = (scenes.length - 1) / Math.max(duration / 60, 1e-6);
    const bigHits = impacts.filter((i) => i.weight >= 2).length;
    const energy = r2(clamp(0.25 + Math.min(0.35, cutsPerMin / 40) + Math.min(0.3, bigHits * 0.1) + (duration < 10 ? 0.1 : 0)));

    // Palette mood: light/dark, saturation, warmth.
    const th = project.theme || {};
    const bg = hsl(th.background), ac = hsl(th.accent), se = hsl(th.secondary);
    const warmHue = (h) => (h < 70 || h > 320 ? 1 : h > 160 && h < 280 ? 0 : 0.5);
    const palette = { lightness: r2(bg.l), saturation: r2((ac.s + se.s) / 2), warmth: r2((warmHue(ac.h) + warmHue(se.h)) / 2), dark: bg.l < 0.35 };
    const brightness = r2(clamp(bg.l * 0.7 + (palette.warmth * 0.2) + (palette.dark ? 0 : 0.15) + (palette.saturation > 0.7 && palette.dark ? 0.05 : 0)));

    return {
      name: project.name, duration, scenes, cuts, impacts, ducks,
      genres: genreShare, keywords: Object.fromEntries(Object.entries(matched).map(([g, s]) => [g, [...s].slice(0, 8)])),
      pacing: { avgShot: r2(avgShot), cutsPerMin: r2(cutsPerMin), energy },
      palette: { ...palette, brightness },
      visuals: counts,
      current: (project.soundtrack?.music || []).map((m) => m.style || "chiptune"),
    };
  }

  // ---------------- arrangement ----------------
  // Picks roles per scene from energy and position, merges neighbours, adds hard stops on big hits.
  function roleFor(analysis, i) {
    const s = analysis.scenes[i], n = analysis.scenes.length, next = analysis.scenes[i + 1];
    if (n === 1) return analysis.duration < 8 ? "drop" : "main";
    if (i === n - 1) {
      const payoff = s.impacts.some((t) => t - s.start < 0.8) || s.energy >= 0.8;
      return s.duration >= 1.5 && !(analysis.duration < 15 && payoff) ? "outro" : "drop";
    }
    if (i === 0) return s.duration >= 1.2 ? "intro" : "build";
    if (s.energy >= 0.8 || s.impacts.some((t) => t - s.start < 0.6)) return "drop";
    if (next && (next.energy >= 0.8 || next.impacts.some((t) => t - next.start < 0.6)) && s.energy < 0.8) return "build";
    if (s.energy <= 0.3 && s.duration <= 8) return "break";
    return "main";
  }

  function chooseBpm(style, analysis, sections) {
    const st = STYLES[style], [lo, hi, def] = st.bpm;
    // Faster cutting leans to the top of the style's range.
    const target = lo + (hi - lo) * clamp((analysis.pacing.cutsPerMin - 4) / 20);
    const marks = [];
    for (const sec of sections) {
      for (const c of analysis.cuts) if (c > sec.from + 0.2 && c < sec.to - 0.2) marks.push([sec.from, c, 1]);
      for (const h of analysis.impacts) if (h.weight >= 2 && h.time > sec.from + 0.2 && h.time < sec.to) marks.push([sec.from, h.time, 1.5]);
    }
    let best = def, bestScore = Infinity;
    for (let bpm = lo; bpm <= hi; bpm++) {
      const beat = 60 / bpm;
      let miss = 0;
      for (const [from, t, w] of marks) { const ph = ((t - from) / beat) % 1; miss += w * Math.min(ph, 1 - ph); }
      const s = miss + Math.abs(bpm - target) / (hi - lo + 1) * 0.6 + Math.abs(bpm - def) / (hi - lo + 1) * 0.3;
      if (s < bestScore) { bestScore = s; best = bpm; }
    }
    return best;
  }

  function arrange(input, style, opts = {}) {
    const analysis = input && input.scenes && input.pacing ? input : analyse(input);
    if (!STYLES[style]) throw new Error(`Unknown music style "${style}". Use ${Object.keys(STYLES).join(", ")}.`);
    const roles = analysis.scenes.map((_, i) => roleFor(analysis, i));
    let sections = [];
    analysis.scenes.forEach((s, i) => {
      const prev = sections[sections.length - 1];
      if (prev && prev.role === roles[i] && roles[i] !== "drop") prev.to = s.end;
      else sections.push({ from: s.start, to: s.end, role: roles[i] });
    });
    // A long build keeps the groove going and only builds over its last ~6 s.
    sections = sections.flatMap((s) => (s.role === "build" && s.to - s.from > 8 ? [{ ...s, to: s.to - 6, role: "main" }, { ...s, from: s.to - 6 }] : [s]))
      .reduce((acc, s) => { const prev = acc[acc.length - 1]; if (prev && prev.role === s.role && s.role !== "drop" && prev.to === s.from) prev.to = s.to; else acc.push({ ...s }); return acc; }, []);
    // A big hit in the last second of a section stops the music dead; the next section re-enters on its cut.
    for (const sec of sections) {
      const hit = analysis.impacts.filter((h) => h.weight >= 2.5 && h.time > sec.from + 0.5 && sec.to - h.time <= 1.2 && sec.to - h.time > 0.05).pop();
      if (hit && sec !== sections[sections.length - 1]) sec.to = hit.time;
    }
    if (sections.length) sections[0].from = Math.min(sections[0].from + 0.05, sections[0].to - 0.1);
    if (style === "chiptune") {
      const bpm = opts.bpm || chooseBpm(style, analysis, sections);
      return sections.filter((s) => s.role !== "outro" || s.to - s.from > 0.5).map((s) => ({ from: r2(s.from), to: r2(s.to), bpm, ...(s.role === "intro" || s.role === "break" ? { drums: false, lead: 0.4 } : {}) }));
    }
    const bpm = opts.bpm || chooseBpm(style, analysis, sections);
    const energyOf = (sec) => {
      const sc = analysis.scenes.filter((s) => s.start < sec.to && s.end > sec.from);
      return sc.length ? Math.max(...sc.map((s) => s.energy)) : 0.6;
    };
    sections = sections.map((s) => {
      const e = s.role === "drop" ? 1 : s.role === "outro" ? 0.35 : clamp(0.35 + energyOf(s) * 0.55, 0.3, 0.9);
      return { from: r2(s.from), to: r2(s.to), style, role: s.role, bpm, energy: r2(e), ...(opts.transpose ? { transpose: opts.transpose } : {}) };
    });
    return sections.filter((s) => s.to - s.from >= 0.25);
  }

  // ---------------- style ranking ----------------
  function rankStyles(analysis, limit = 5) {
    const gShare = analysis.genres, hasWords = Object.keys(gShare).length > 0;
    const out = Object.entries(STYLES).map(([id, st]) => {
      let genreFit = 0;
      for (const [g, share] of Object.entries(gShare)) genreFit += share * (st.genres[g] || 0);
      if (!hasWords) genreFit = 0.35;
      const energyFit = 1 - Math.abs(analysis.pacing.energy - st.energy);
      const moodFit = 1 - Math.abs(analysis.palette.brightness - st.brightness);
      const d = analysis.duration;
      const durFit = d < 10 ? st.energy : d > 45 ? (id === "chiptune" ? 0.4 : 0.85) : 0.8;
      const score = Math.round(100 * clamp(0.55 * clamp(genreFit) + 0.2 * energyFit + 0.15 * moodFit + 0.1 * durFit));
      const reasons = [];
      const top = Object.entries(gShare).filter(([g]) => (st.genres[g] || 0) >= 0.5).slice(0, 2);
      if (top.length) reasons.push(`Fits ${top.map(([g]) => GENRE_LABELS[g]).join(" + ")} content${analysis.keywords[top[0][0]] ? ` (${analysis.keywords[top[0][0]].slice(0, 4).join(", ")})` : ""}`);
      if (energyFit > 0.8) reasons.push(`Energy matches the pacing (${analysis.pacing.cutsPerMin} cuts/min, ${analysis.impacts.filter((i) => i.weight >= 2).length} big hits)`);
      else if (st.energy < analysis.pacing.energy - 0.25) reasons.push("Calmer than the edit – good under narration or to contrast fast cuts");
      else if (st.energy > analysis.pacing.energy + 0.25) reasons.push("More driving than the edit – adds urgency");
      if (moodFit > 0.8) reasons.push(analysis.palette.dark ? "Suits the dark, high-contrast palette" : "Suits the bright, clean palette");
      return { id, label: st.label, score, description: st.description, mood: st.mood, search: st.search, reasons };
    }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return out.slice(0, limit);
  }

  // ---------------- user music files ----------------
  // channels: Float32Array/Float64Array per channel. Uses the first ~4 minutes.
  function analyseAudio(channels, sampleRate, name = "") {
    const n = Math.min(channels[0].length, Math.round(sampleRate * 240)), mono = new Float64Array(n);
    for (const ch of channels) for (let i = 0; i < n; i++) mono[i] += ch[i] / channels.length;
    const hop = Math.max(64, Math.round(sampleRate / 86)), frames = Math.floor(n / hop), fps = sampleRate / hop;
    const rms = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
      let s = 0;
      for (let i = f * hop, e = i + hop; i < e; i++) s += mono[i] * mono[i];
      rms[f] = Math.sqrt(s / hop);
    }
    // Onset strength: positive change of log energy. Its mean (spectral flux) measures rhythmic activity.
    const onset = new Float64Array(frames);
    for (let f = 1; f < frames; f++) onset[f] = Math.max(0, Math.log(1e-4 + rms[f]) - Math.log(1e-4 + rms[f - 1]));
    const mean = onset.reduce((a, b) => a + b, 0) / Math.max(1, frames);
    // Spectral tilt (first-difference energy / energy) separates dark from bright mixes without an FFT.
    let e2 = 1e-12, d2 = 0;
    for (let i = 1; i < n; i++) { e2 += mono[i] * mono[i]; d2 += (mono[i] - mono[i - 1]) ** 2; }
    const tilt = d2 / e2;
    for (let f = 0; f < frames; f++) onset[f] -= mean;
    let bpm = 0, best = -Infinity, total = 0;
    const acAt = (lag) => { let s = 0; for (let f = lag; f < frames; f++) s += onset[f] * onset[f - lag]; return s; };
    for (let b = 60; b <= 180; b++) {
      const lag = Math.round((60 / b) * fps);
      if (lag < 2 || lag >= frames / 2) continue;
      const ac = acAt(lag) + 0.5 * acAt(lag * 2) - 0, w = Math.exp(-0.5 * (Math.log2(b / 115) / 0.9) ** 2), v = ac * w;
      total += Math.max(0, ac);
      if (v > best) { best = v; bpm = b; }
    }
    const loud = rms.reduce((a, b) => a + b, 0) / Math.max(1, frames), db = 20 * Math.log10(loud + 1e-9);
    const sorted = [...rms].sort((a, b) => a - b), p10 = sorted[Math.floor(frames * 0.1)] || 1e-9, p95 = sorted[Math.floor(frames * 0.95)] || 1e-9;
    // Drop: biggest rise of the 2-second smoothed level after the first 4 seconds.
    const win = Math.max(1, Math.round(fps * 2)), smooth = new Float64Array(frames);
    let acc = 0;
    for (let f = 0; f < frames; f++) { acc += rms[f]; if (f >= win) acc -= rms[f - win]; smooth[f] = acc / Math.min(f + 1, win); }
    let drop = null, rise = 0;
    for (let f = Math.round(fps * 4); f + win < frames; f++) { const d = smooth[f + win] - smooth[f]; if (d > rise) { rise = d; drop = (f + win / 2) / fps; } }
    // Mastered tracks are all loud, so energy leans on rhythmic activity and tempo; loudness only nudges it.
    const energy = clamp(0.7 * clamp((mean - 0.03) / 0.08) + 0.3 * clamp((bpm - 60) / 100) + 0.1 * clamp((db + 24) / 14) - 0.05);
    return {
      name, duration: r2(channels[0].length / sampleRate), bpm, tempoConfidence: r2(clamp(best / (total / 120 + 1e-9) / 4)),
      energy: r2(energy), loudnessDb: r2(db), dynamics: r2(20 * Math.log10(p95 / p10)), brightness: r2(clamp((Math.log10(tilt + 1e-9) + 2.6) / 1.4)),
      drop: drop !== null && rise > loud * 0.25 ? r2(drop) : null,
    };
  }

  const STYLE_WORDS = { cinematic: "cinematic-tech", epic: "epic-trailer", trailer: "epic-trailer", orchestral: "epic-trailer", synthwave: "synthwave", retrowave: "synthwave", "80s": "synthwave",
    corporate: "corporate-uplift", inspiring: "corporate-uplift", uplifting: "corporate-uplift", upbeat: "corporate-uplift", lofi: "lofi-chill", chill: "lofi-chill", jazz: "lofi-chill",
    ambient: "ambient-calm", calm: "ambient-calm", relaxing: "ambient-calm", piano: "ambient-calm", edm: "edm-drop", house: "edm-drop", dance: "edm-drop", festival: "edm-drop",
    trap: "hiphop-trap", hiphop: "hiphop-trap", rap: "hiphop-trap", beat: "hiphop-trap", acoustic: "acoustic-warm", folk: "acoustic-warm", guitar: "acoustic-warm", ukulele: "acoustic-warm",
    minimal: "data-minimal", tech: "cinematic-tech", electronic: "cinematic-tech", chiptune: "chiptune", "8bit": "chiptune", "8-bit": "chiptune", arcade: "chiptune" };

  function rankTracks(analysis, tracks, styles) {
    const want = styles && styles.length ? styles : rankStyles(analysis, 3);
    const topStyle = STYLES[want[0].id], targetBpm = (topStyle.bpm[0] + topStyle.bpm[1]) / 2, clipDrop = dropTime(analysis);
    return tracks.map((t) => {
      const words = tokenize(t.name);
      const styleHit = want.findIndex((w) => words.some((x) => STYLE_WORDS[x] === w.id));
      const genreHit = words.filter((x) => Object.entries(analysis.genres).some(([g, share]) => share > 0.1 && GENRE_WORDS[g][x]));
      const bpmFit = t.bpm ? Math.max(...[t.bpm, t.bpm * 2, t.bpm / 2].map((b) => 1 - Math.min(1, Math.abs(b - targetBpm) / 40))) : 0.5;
      const energyFit = 1 - Math.abs((t.energy ?? 0.5) - analysis.pacing.energy);
      const brightFit = 1 - Math.abs((t.brightness ?? 0.5) - analysis.palette.brightness);
      const lengthFit = t.duration >= analysis.duration ? 1 : t.duration / analysis.duration;
      const kw = styleHit >= 0 ? 1 - styleHit * 0.25 : genreHit.length ? 0.6 : 0;
      const score = Math.round(100 * clamp(0.3 * kw + 0.2 * bpmFit + 0.25 * energyFit + 0.1 * brightFit + 0.15 * lengthFit));
      const reasons = [];
      if (styleHit >= 0) reasons.push(`Name suggests ${STYLES[want[styleHit].id].label.toLowerCase()}`);
      else if (genreHit.length) reasons.push(`Name mentions ${genreHit.slice(0, 3).join(", ")}`);
      if (t.bpm) reasons.push(`${t.bpm} bpm${bpmFit > 0.75 ? " – fits the pacing" : ""}`);
      if (energyFit > 0.8) reasons.push("Energy matches the edit");
      if (t.duration < analysis.duration) reasons.push(`Shorter than the clip (${t.duration}s < ${analysis.duration}s)`);
      // Line the track's drop up with the clip's biggest moment when the track is long enough.
      const offset = t.drop !== null && t.drop !== undefined && clipDrop !== null && t.drop > clipDrop && t.duration - (t.drop - clipDrop) >= analysis.duration ? r2(t.drop - clipDrop) : 0;
      if (offset) reasons.push(`Start ${offset}s in so its drop lands on ${clipDrop}s`);
      return { ...t, score, reasons, bed: { name: t.name, gain: 0.9, offset, fadeIn: offset ? 0.6 : 0.2, fadeOut: 1.5 } };
    }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }
  function dropTime(analysis) {
    const roles = analysis.scenes.map((_, i) => roleFor(analysis, i));
    const i = roles.indexOf("drop");
    return i >= 0 ? analysis.scenes[i].start : null;
  }

  // ---------------- suggestions and applying them ----------------
  function suggest(input, opts = {}) {
    const analysis = input && input.pacing ? input : analyse(input);
    const styles = rankStyles(analysis, opts.limit || 5).map((s) => {
      const music = arrange(analysis, s.id);
      return { ...s, bpm: music[0]?.bpm ?? STYLES[s.id].bpm[2], music, arrangement: music.map((m) => `${m.role || "groove"} ${m.from}-${m.to}s`).join(" · ") };
    });
    const tracks = opts.library && opts.library.length ? rankTracks(analysis, opts.library, styles).slice(0, opts.trackLimit || 5) : [];
    return { analysis, summary: summarise(analysis), styles, tracks };
  }
  function summarise(a) {
    const g = Object.keys(a.genres).slice(0, 2).map((k) => GENRE_LABELS[k]);
    const hits = a.impacts.filter((i) => i.weight >= 2).length;
    return `${a.duration}s ${g.length ? g.join(" / ") : "general"} clip, ${a.scenes.length} scenes (${a.pacing.cutsPerMin} cuts/min), ${hits} big hit${hits === 1 ? "" : "s"}, ${a.palette.dark ? "dark" : "light"} palette, energy ${a.pacing.energy}.`;
  }
  // Puts music sections (and optionally a library bed) on a project soundtrack. Returns a new project.
  function applyToProject(project, music, bed = null) {
    const p = JSON.parse(JSON.stringify(project));
    p.soundtrack = p.soundtrack ? { ...p.soundtrack } : { version: 1, seed: 1, cues: [] };
    if (bed) { p.soundtrack.bed = bed; delete p.soundtrack.music; }
    else { p.soundtrack.music = music; delete p.soundtrack.bed; }
    M.assertValid(p);
    return p;
  }
  // Same for a motion spec: top-level `music`, or a `bed` (user track) instead of synthesised music.
  function applyToSpec(spec, music, bed = null) {
    const s = JSON.parse(JSON.stringify(spec));
    if (bed) { s.bed = bed; delete s.music; }
    else { s.music = music; delete s.bed; }
    return s;
  }

  return { STYLES, GENRE_WORDS, analyse, arrange, rankStyles, rankTracks, analyseAudio, suggest, summarise, applyToProject, applyToSpec };
});
