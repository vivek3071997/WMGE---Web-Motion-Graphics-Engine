/* Motion Forge soundtrack: music styles and arrangement roles, as data. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/styles"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // ---- Music styles. Steps are 16ths in a 4/4 bar (0-15); chord degrees are semitones from the key. ----
  // genres/mood/search feed the music director (src/music.js); the rest drives the arranger below.
  const QUALITIES = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d7: [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14] };
  const STYLES = {
    chiptune: { label: "Chiptune arcade", bpm: [110, 170, 132], energy: 0.85, brightness: 0.9,
      mood: ["playful", "retro", "bouncy"], genres: { gaming: 1, kids: 0.9, retro: 1, celebration: 0.4 },
      description: "8-bit square-wave groove with a hard arcade stop. Game intros, playful stings, pixel art.", search: "8-bit chiptune, retro arcade game" },
    "cinematic-tech": { label: "Cinematic tech", key: 57, prog: [[0, "m"], [-4, "M"], [3, "M"], [-2, "M"]], bars: 1, bpm: [100, 124, 112], swing: 0,
      kit: "punchy", kick: [0, 8, 10], snare: [4, 12], hat: [2, 6, 10, 14], hat16: true, bass: "pulse", harm: "pad", lead: "arp", leadInst: "pluck",
      leadPat: [0, 1, 2, 1, 3, 1, 2, 1], pump: 0.35, reverb: 0.32, bright: 0.65, impact: true, energy: 0.75, brightness: 0.55,
      mood: ["premium", "modern", "driving", "confident"], genres: { tech: 1, product: 1, gaming: 0.55, data: 0.45, corporate: 0.45, cinematic: 0.6, beauty: 0.3 },
      description: "Pulsing synth arps, wide pads, deep sub hits and risers. Product launches, tech reveals, feature tours.", search: "cinematic electronic, tech product launch, pulsing synth" },
    synthwave: { label: "Synthwave neon", key: 50, prog: [[0, "m"], [-2, "M"], [-4, "M"], [-2, "M"]], bars: 1, bpm: [92, 118, 104], swing: 0,
      kit: "gated", kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], bass: "octave16", harm: "pad", lead: "arp", leadInst: "square",
      leadPat: [0, 2, 1, 2, 0, 2, 3, 2], leadRate: 2, pump: 0.3, reverb: 0.42, bright: 0.75, impact: true, energy: 0.7, brightness: 0.6,
      mood: ["retro", "neon", "nostalgic", "night"], genres: { gaming: 1, retro: 1, tech: 0.6, fashion: 0.5, product: 0.4 },
      description: "80s gated drums, rolling octave bass and lush supersaw pads. Gaming hardware, neon looks, night city.", search: "synthwave, retrowave, 80s neon" },
    "epic-trailer": { label: "Epic trailer", key: 50, prog: [[0, "m"], [-4, "M"], [5, "m"], [7, "M"]], bars: 2, bpm: [76, 100, 88], swing: 0,
      kit: "orch", kick: [0, 10], snare: [], hat: [], toms: [0, 3, 6, 8, 11, 14], bass: "braam", harm: "strings", lead: "ostinato", leadInst: "stacc",
      leadPat: [0, 0, 2, 0, 1, 0, 2, 0], pump: 0, reverb: 0.5, bright: 0.55, impact: true, energy: 0.9, brightness: 0.35,
      mood: ["epic", "dramatic", "powerful", "dark"], genres: { cinematic: 1, gaming: 0.7, sport: 0.5, product: 0.35, tech: 0.3 },
      description: "Staccato string ostinatos, braams, taiko toms and booms. Trailers, big reveals, dramatic countdowns.", search: "epic trailer, hybrid orchestral, cinematic percussion" },
    "corporate-uplift": { label: "Corporate uplift", key: 60, prog: [[0, "M"], [7, "M"], [9, "m"], [5, "M"]], bars: 1, bpm: [104, 124, 116], swing: 0,
      kit: "clean", kick: [0, 8], snare: [4, 12], clap: true, hat: [2, 6, 10, 14], shaker: true, bass: "pluck", bassPat: [0, 3, 6, 8, 11, 14],
      harm: "piano", comp: [0, 6, 12], lead: "motif", leadInst: "marimba", leadPat: [0, -1, 2, -1, 1, -1, 2, 3], pump: 0.1, reverb: 0.25, bright: 0.8,
      impact: false, energy: 0.6, brightness: 0.85,
      mood: ["bright", "optimistic", "clean", "friendly"], genres: { corporate: 1, education: 0.8, data: 0.7, product: 0.5, celebration: 0.5, tech: 0.4 },
      description: "Bright piano, marimba plucks, claps and a light four-chord lift. Business results, explainers, onboarding.", search: "upbeat corporate, inspiring piano, positive business" },
    "lofi-chill": { label: "Lo-fi chill", key: 60, prog: [[2, "m7"], [7, "d7"], [0, "M7"], [9, "m7"]], bars: 1, bpm: [70, 90, 82], swing: 0.18,
      kit: "lofi", kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], bass: "sub", bassPat: [0, 7, 10], harm: "ep", comp: [0, 10],
      lead: "sparse", leadInst: "bell", density: 0.22, pump: 0, reverb: 0.3, bright: 0.4, crackle: true, impact: false, energy: 0.35, brightness: 0.3,
      mood: ["relaxed", "warm", "cosy", "laid-back"], genres: { food: 0.9, lifestyle: 1, education: 0.5, wellness: 0.5, travel: 0.4 },
      description: "Dusty swung drums, warm electric piano jazz chords and vinyl crackle. Recipes, vlogs, study, lifestyle.", search: "lofi hip hop, chill beats, jazzy" },
    "ambient-calm": { label: "Ambient calm", key: 53, prog: [[0, "M7"], [5, "add9"], [9, "m7"], [7, "sus4"]], bars: 2, bpm: [60, 80, 70], swing: 0,
      kit: "none", kick: [], snare: [], hat: [], bass: "sub", bassPat: [0], harm: "pad", lead: "sparse", leadInst: "bell", density: 0.12,
      pump: 0, reverb: 0.65, bright: 0.35, impact: false, energy: 0.2, brightness: 0.45,
      mood: ["calm", "airy", "gentle", "spacious"], genres: { wellness: 1, travel: 0.8, beauty: 0.7, education: 0.3, lifestyle: 0.5 },
      description: "Slow evolving pads, soft bells and a warm sub. Wellness, skincare, travel moods, meditation.", search: "ambient, calm piano pads, relaxing" },
    "edm-drop": { label: "EDM drop", key: 57, prog: [[-4, "M"], [-2, "M"], [0, "m"], [3, "M"]], bars: 1, bpm: [120, 128, 126], swing: 0,
      kit: "house", kick: [0, 4, 8, 12], snare: [4, 12], clap: true, hat: [2, 6, 10, 14], hatOpen: true, hat16: true, bass: "offbeat", harm: "stabs", comp: [0, 3, 6, 10, 12],
      lead: "arp", leadInst: "supersaw", leadPat: [0, 1, 2, 3, 2, 1, 2, 3], pump: 0.75, reverb: 0.3, bright: 0.85, impact: true, energy: 1, brightness: 0.8,
      mood: ["hype", "euphoric", "energetic", "party"], genres: { celebration: 1, sport: 0.7, gaming: 0.6, fashion: 0.5, product: 0.3 },
      description: "Four-on-the-floor, pumping supersaw stabs, risers and a big drop. Hype reels, celebrations, events.", search: "edm, future house, festival drop" },
    "hiphop-trap": { label: "Hip-hop trap", key: 53, prog: [[0, "m"], [-4, "M"], [-2, "M"], [-4, "M"]], bars: 2, bpm: [66, 80, 72], swing: 0,
      kit: "trap", kick: [0, 7, 10], snare: [4, 12], clap: true, hat: [0, 2, 4, 6, 8, 10, 12, 14], trapHats: true, bass: "808",
      harm: "pad", lead: "motif", leadInst: "bell", leadPat: [0, -1, -1, 2, -1, -1, 1, -1], pump: 0, reverb: 0.22, bright: 0.45, impact: true, energy: 0.7, brightness: 0.4,
      mood: ["urban", "bold", "dark", "swagger"], genres: { fashion: 1, sport: 0.8, urban: 1, gaming: 0.5, product: 0.35 },
      description: "Rolling hi-hats, gliding 808s and dark bells. Fashion, sneakers, sport, street culture.", search: "trap beat, hip hop instrumental, 808" },
    "acoustic-warm": { label: "Acoustic warm", key: 55, prog: [[0, "M"], [7, "M"], [9, "m"], [5, "M"]], bars: 1, bpm: [88, 112, 100], swing: 0.08,
      kit: "soft", kick: [0, 8], snare: [4, 12], hat: [], shaker: true, bass: "sub", bassPat: [0, 6, 8, 14], harm: "guitar", comp: [0, 3, 6, 8, 10, 12, 14],
      lead: "sparse", leadInst: "marimba", density: 0.15, pump: 0, reverb: 0.25, bright: 0.6, impact: false, energy: 0.5, brightness: 0.7,
      mood: ["warm", "natural", "honest", "homely"], genres: { food: 1, travel: 0.8, lifestyle: 0.9, kids: 0.5, celebration: 0.4, wellness: 0.4 },
      description: "Strummed guitar, claps and shaker with a gentle groove. Food, family, travel, handmade products.", search: "acoustic upbeat, folk guitar, happy ukulele" },
    "data-minimal": { label: "Minimal data pulse", key: 62, prog: [[0, "sus2"], [-4, "M7"], [5, "m7"], [-2, "sus4"]], bars: 1, bpm: [100, 120, 110], swing: 0,
      kit: "minimal", kick: [0, 8], snare: [], rim: [4, 12, 14], hat: [1, 3, 5, 7, 9, 11, 13, 15], bass: "pulse", harm: "pad", lead: "motif", leadInst: "sine",
      leadPat: [0, -1, -1, 2, -1, -1, 1, -1], pump: 0.2, reverb: 0.3, bright: 0.45, impact: false, energy: 0.45, brightness: 0.55,
      mood: ["focused", "clean", "analytical", "neutral"], genres: { data: 1, education: 0.8, tech: 0.6, corporate: 0.6 },
      description: "Clean sine plucks, ticking percussion and a soft pulse that stays out of the way of narration and numbers.", search: "minimal technology, data background, clean pulse" },
  };
  // Arrangement roles: level multipliers and behaviour for a section.
  const ROLES = {
    intro: { drums: 0, bass: 0.7, harm: 1.3, lead: 0.7, energy: 0.4, cutoff: 0.6 },
    build: { drums: 0.85, bass: 0.8, harm: 0.9, lead: 0.7, energy: 0.6, cutoff: 0.6, build: true },
    main: { drums: 1, bass: 1, harm: 0.85, lead: 0.8, energy: 0.75, cutoff: 0.85 },
    drop: { drums: 1.1, bass: 1.1, harm: 1, lead: 1, energy: 1, cutoff: 1, impact: true },
    break: { drums: 0, bass: 0.6, harm: 1.3, lead: 0.8, energy: 0.35, cutoff: 0.55 },
    outro: { drums: 0, bass: 0.6, harm: 1, lead: 0.4, energy: 0.3, cutoff: 0.7, outro: true },
  };

  return { QUALITIES, STYLES, ROLES };
});
