/* Motion Forge director: genres, beats, colours and moods it recognises. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["director/vocabulary"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const W = 1600, H = 900;
  const STOP = new Set(
    ("a an the and or of for to in on with without about into from by at as is are be this that these those our your my " +
      "their its it we you i me us make create build generate design produce animate want need please video motion graphics " +
      "graphic animation animated clip promo reel scene scenes shot shots second seconds sec secs minute minutes min long short " +
      "using use style show showing explain explaining explainer story simple modern clean cinematic quick nice cool awesome " +
      "high quality detailed some new how what why who where when can will should would could do does get one two three four five " +
      "six seven eight nine ten s x vs per via then also very more most all any each every like just ready").split(" "),
  );
  const stem = (w) =>
    w.length > 5 && w.endsWith("ies") ? w.slice(0, -3) + "y" :
    w.length > 5 && w.endsWith("ing") ? w.slice(0, -3) :
    w.length > 4 && /(ch|sh|x|ss)es$/.test(w) ? w.slice(0, -2) :
    w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
  const words = (s) =>
    String(s || "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round = (v) => Math.round(v);
  // Everyday words mapped to vocabulary that illustration names and genre detection understand.
  const SYNONYMS = {
    pancake: "breakfast food cook", waffle: "breakfast food", egg: "breakfast cook", coffee: "hot cocoa breakfast cafe food",
    cafe: "food breakfast hot cocoa", tea: "hot cocoa breakfast", pizza: "order food delivered", burger: "food truck order",
    sushi: "food order", restaurant: "order food truck", grocery: "online groceries", vegetable: "garden harvest", fruit: "garden harvest",
    bake: "cake birthday", cookie: "cake", dessert: "cake", wine: "special occasion together",
    kyoto: "visiting japan travel", tokyo: "visiting japan travel", japan: "visiting japan travel", paris: "travel destination",
    beach: "vacation travel", hotel: "booking travel", flight: "airplane travel", road: "route planning proud driver", car: "proud driver order ride",
    yoga: "meditation", gym: "personal training fitness", run: "fitness tracker walk", sleep: "starry window", diet: "healthy",
    instagram: "social media post", tiktok: "social media", youtube: "video tutorial social", follower: "followers social",
    birthday: "birthday cake celebrat", wedding: "love together celebrat", party: "online party celebrat",
    password: "biometric login online security", hacker: "online security bug detected", encrypt: "private data online security",
    revenue: "revenue analysis growth", sale: "online shopping revenue", ecommerce: "online shopping add to cart", shop: "online shopping",
    customer: "happy customer customer segments", invoice: "digital invoice printing invoices", payment: "mobile pay online transactions",
    hiring: "recruiter suggestions career", job: "career growth recruiter", interview: "person search recruiter",
    deadline: "tight deadline", email: "work emails mail sent", newsletter: "newsletter subscriber", calendar: "online calendar",
    bug: "bug detected fixing bugs", deploy: "code deployed push to production", website: "web development", chatbot: "ai personal assistant chat",
    kid: "school learning", child: "school learning", science: "studying science", math: "mathematics", book: "open book reading",
    planet: "astronomy", space: "astronomy artemis", star: "counting stars astronomy", energy: "electricity wind turbines", wind: "wind turbines",
    home: "sweet home working at home", dog: "walking the dog", music: "lost in music", movie: "cinema at home",
  };
  const expand = (tokens) => {
    const out = new Set(tokens);
    for (const t of tokens) if (SYNONYMS[t]) for (const w of words(SYNONYMS[t])) out.add(w);
    return out;
  };

  // Genre knowledge: detection words, art direction, beat structure, copy and illustration vocabulary.
  const GENRES = {
    technology: {
      label: "Technology / product", theme: "electric", atmosphere: "particles",
      detect: "app software ai platform api cloud device code coding developer tech saas product feature launch startup robot chip digital automation server agent model machine learning gadget smartphone phone laptop web website plugin tool dashboard",
      beats: ["hook", "cards", "flow", "hero3d", "stats", "closing"],
      eyebrow: "PRODUCT STORY", tagline: (s) => `A clear look at how ${s} works, from the first click to full scale.`,
      cards: "What makes it different", flow: "How it works", hero: "Built to feel solid", stats: "By the numbers",
      steps: "Getting started", quote: "What people notice first",
      heroCaption: "Glass, metal and light show the product as a crafted object, not a flat screenshot.",
      cta: "Try it today", ctaSub: (s) => `${s}, ready when you are.`, button: "Get started",
      items: ["Connect", "Automate", "Scale"],
      symbols: ["cpu", "cloud", "zap", "sparkles", "rocket", "workflow"],
      illus: "app code coding developer software ai assistant server deploy cloud data dashboard system mobile tech engineer launch upload sync interface agent",
      model: [{ geometry: "knot", material: "glass", x: -0.9, s: 0.8 }, { geometry: "sphere", material: "liquidMetal", x: 1.2, y: -0.35, s: 0.62 }], mirror: true,
    },
    data: {
      label: "Data / finance", theme: "cyberteal", atmosphere: "grid",
      detect: "data analytics chart charts metric metrics kpi revenue growth finance financial budget money saving savings invest investment investor portfolio report quarterly sales profit stock crypto bank banking payment payments wallet market",
      beats: ["hook", "stats", "flow", "cards", "hero3d", "closing"],
      eyebrow: "THE NUMBERS", tagline: (s) => `${s}: the signal behind the numbers, made easy to read.`,
      cards: "What drives it", flow: "Where the value flows", hero: "A solid foundation", stats: "Key figures",
      steps: "The plan", quote: "The takeaway",
      heroCaption: "Liquid metal and glass columns turn abstract figures into something you can feel.",
      cta: "Make the next move", ctaSub: (s) => `${s}, measured and clear.`, button: "See the report",
      items: ["Collect", "Analyse", "Decide"],
      symbols: ["trending-up", "chart-column", "wallet", "coins", "piggy-bank", "target"],
      illus: "chart data analytic growth revenue budget saving money financial invest portfolio transaction investor business analysis report dashboard fund wallet",
      model: [{ geometry: "cylinder", material: "glass", x: -1.3, y: -0.4, s: 0.45, sy: 0.6 }, { geometry: "cylinder", material: "glass", x: 0, y: -0.1, s: 0.45, sy: 1 }, { geometry: "cylinder", material: "liquidMetal", x: 1.3, y: 0.25, s: 0.45, sy: 1.4 }], mirror: true,
    },
    food: {
      label: "Food / recipe", theme: "paprika", atmosphere: "steam",
      detect: "food recipe recipes cook cooking kitchen chef bake baking bakery cafe café brunch cuisine menu meal dish breakfast lunch dinner pasta pizza cake dessert soup salad coffee tea restaurant ingredient ingredients delicious taste flavour flavor grill vegan bread cookie",
      beats: ["hook", "steps", "cards", "hero3d", "closing"],
      eyebrow: "FROM THE KITCHEN", tagline: (s) => `${s}, step by step, with every flavour in its place.`,
      cards: "On the table", flow: "From prep to plate", hero: "Plated with care", stats: "At a glance",
      steps: "The method", quote: "Fresh from the kitchen",
      heroCaption: "Warm light, rising steam and a slow turn of the plate set the mood before the first bite.",
      cta: "Bon appetit", ctaSub: (s) => `${s}, made at home.`, button: "Save the recipe",
      items: ["Prep", "Cook", "Plate", "Serve"],
      symbols: ["chef-hat", "utensils", "cooking-pot", "flame", "timer", "soup"],
      illus: "food cook cooking breakfast cake order delivered groceries garden harvest kitchen hot cocoa meal recipe truck birthday together",
      model: [{ geometry: "cylinder", material: "standard", color: "$surface", y: -0.7, s: 1.6, sy: 0.08 }, { geometry: "sphere", material: "standard", color: "$accent", y: -0.25, s: 0.55, sy: 0.4 }, { geometry: "sphere", material: "gas", color: "$secondary", y: 0.9, s: 0.9, sy: 1.1 }],
    },
    meeting: {
      label: "Meeting / business", theme: "ultraviolet", atmosphere: "particles",
      detect: "meeting meetings team teams agenda standup stand-up workshop conference call quarterly review kickoff kick-off onboarding hr company business strategy plan planning presentation pitch board update all-hands office client project roadmap",
      beats: ["hook", "cards", "flow", "stats", "closing"],
      eyebrow: "TEAM BRIEFING", tagline: (s) => `${s}: what we cover, what we decide and who owns the next step.`,
      cards: "Agenda", flow: "From discussion to decision", hero: "Aligned and moving", stats: "Where we stand",
      steps: "Next steps", quote: "The decision",
      heroCaption: "One table, one direction: a calm 3D moment between agenda items.",
      cta: "Thanks, team", ctaSub: (s) => `${s}, see you at the next check-in.`, button: "Action items",
      items: ["Review", "Discuss", "Decide", "Assign"],
      symbols: ["users", "calendar", "presentation", "message-square", "handshake", "list-checks"],
      illus: "meeting team conference call remote collaboration co-worker work business plan pitch decision presentation organizing task schedule calendar meet handshake",
      model: [{ geometry: "cylinder", material: "glass", y: -0.5, s: 1.5, sy: 0.08 }, { geometry: "sphere", material: "liquidMetal", x: -0.9, y: 0, s: 0.3 }, { geometry: "sphere", material: "standard", color: "$secondary", x: 0, y: 0, s: 0.3 }, { geometry: "sphere", material: "standard", color: "$accent", x: 0.9, y: 0, s: 0.3 }], mirror: true,
    },
    social: {
      label: "Social / community", theme: "blockparty", atmosphere: "particles",
      detect: "social media instagram tiktok youtube twitter post posts follower followers like likes share sharing community friends influencer creator viral campaign brand story stories selfie party celebrate celebration birthday wedding event",
      beats: ["hook", "quote", "cards", "stats", "closing"],
      eyebrow: "COMMUNITY", tagline: (s) => `${s}: real people, shared moments, one conversation.`,
      cards: "Why people join in", flow: "How it spreads", hero: "Made to share", stats: "The buzz",
      steps: "Join in", quote: "In their words",
      heroCaption: "Glass bubbles and soft light mirror the way moments ripple through a community.",
      cta: "Join the conversation", ctaSub: (s) => `${s}, together.`, button: "Follow along",
      items: ["Share", "React", "Connect"],
      symbols: ["heart", "message-circle", "share-2", "thumbs-up", "camera", "smile"],
      illus: "social media post follower chat share selfie group together party happy feedback message love online celebrat friend",
      model: [{ geometry: "sphere", material: "glass", x: -1, s: 0.6 }, { geometry: "sphere", material: "glass", x: 0.4, y: 0.5, s: 0.42 }, { geometry: "sphere", material: "liquidMetal", x: 1.1, y: -0.4, s: 0.35 }],
    },
    travel: {
      label: "Travel / scenery", theme: "dusk", atmosphere: "mist",
      detect: "travel trip journey destination adventure holiday vacation tour tourism beach mountain mountains ocean sea lake river forest nature landscape scenery scenic city island hike hiking camping road sunset sunrise explore exploring world flight",
      beats: ["hook", "cards", "hero3d", "steps", "closing"],
      eyebrow: "THE JOURNEY", tagline: (s) => `${s}: slow mornings, wide horizons and the road in between.`,
      cards: "Along the way", flow: "The route", hero: "Where water meets light", stats: "The trip in numbers",
      steps: "Itinerary", quote: "Postcard from the road",
      heroCaption: "A living water surface and drifting mist bring the landscape into the frame.",
      cta: "Your next adventure", ctaSub: (s) => `${s}, waiting for you.`, button: "Plan the trip",
      items: ["Arrive", "Explore", "Unwind"],
      symbols: ["mountain", "plane", "compass", "map", "sun", "trees"],
      illus: "travel airplane destination adventure walk cabin japan world explor mode vacation trip next arriv route navigation village nature sunny winter autumn",
      model: [{ geometry: "plane", material: "water", y: -0.6, s: 2.6, rx: -90 }, { geometry: "sphere", material: "gas", y: 0.7, s: 1.6, sy: 0.9 }],
    },
    education: {
      label: "Education / explainer", theme: "paper", atmosphere: "grid",
      detect: "learn learning lesson course class student students teacher teach teaching school university study tutorial guide science math history explain concept concepts training workshop education knowledge quiz",
      beats: ["hook", "steps", "flow", "cards", "closing"],
      eyebrow: "LESSON", tagline: (s) => `${s}, explained one idea at a time.`,
      cards: "Key ideas", flow: "How it connects", hero: "See it in 3D", stats: "Quick facts",
      steps: "Step by step", quote: "Remember this",
      heroCaption: "A rotating model makes the idea tangible from every angle.",
      cta: "Now you know", ctaSub: (s) => `${s}, ready for the next lesson.`, button: "Keep learning",
      items: ["Observe", "Understand", "Apply"],
      symbols: ["graduation-cap", "book-open", "lightbulb", "brain", "atom", "pencil"],
      illus: "teacher study science reading book learning school knowledge idea question answer note grading mathematic open road research",
      model: [{ geometry: "torus", material: "glass", s: 0.9 }, { geometry: "sphere", material: "liquidMetal", s: 0.38 }],
    },
    health: {
      label: "Health / fitness", theme: "candy", atmosphere: "particles",
      detect: "health healthy fitness workout exercise gym run running yoga meditation wellness sleep diet nutrition doctor medical care heart training habit habits mindfulness",
      beats: ["hook", "steps", "stats", "cards", "closing"],
      eyebrow: "WELLBEING", tagline: (s) => `${s}: small habits, steady progress.`,
      cards: "Why it matters", flow: "The routine", hero: "Balance", stats: "Progress",
      steps: "The routine", quote: "How it feels",
      heroCaption: "Smooth motion and soft reflections echo a calm, balanced routine.",
      cta: "Start today", ctaSub: (s) => `${s}, one day at a time.`, button: "Begin",
      items: ["Warm up", "Move", "Recover"],
      symbols: ["heart-pulse", "activity", "dumbbell", "timer", "sun", "bike"],
      illus: "fitness workout personal training meditation dance bike heavy lifting stat tracker walk happy doctor health",
      model: [{ geometry: "torus", material: "liquidMetal", s: 0.8 }, { geometry: "sphere", material: "glass", x: 1.3, s: 0.45 }],
    },
    security: {
      label: "Security / privacy", theme: "cyberteal", atmosphere: "grid",
      detect: "security secure privacy private password passwords encryption encrypt cyber cybersecurity hacker hack attack protect protection shield safe safety login authentication auth identity fraud compliance vault",
      beats: ["hook", "flow", "hero3d", "cards", "closing"],
      eyebrow: "SECURITY", tagline: (s) => `${s}: protection that works quietly in the background.`,
      cards: "Layers of protection", flow: "How data stays safe", hero: "Sealed in glass", stats: "Protection at a glance",
      steps: "Stay protected", quote: "Peace of mind",
      heroCaption: "A glass vault and a liquid-metal core show protection that is clear but unbreakable.",
      cta: "Stay protected", ctaSub: (s) => `${s}, always on.`, button: "Secure now",
      items: ["Encrypt", "Verify", "Monitor"],
      symbols: ["shield-check", "lock", "key", "fingerprint", "shield", "eye-off"],
      illus: "security secure protection private data biometric login lock usb shield safe online authentication fingerprint",
      model: [{ geometry: "box", material: "glass", s: 1.1 }, { geometry: "sphere", material: "liquidMetal", s: 0.45 }], mirror: true,
    },
    explainer: {
      label: "General explainer", theme: "electric", atmosphere: "particles",
      detect: "",
      beats: ["hook", "cards", "flow", "hero3d", "closing"],
      eyebrow: "THE STORY", tagline: (s) => `${s}, told simply.`,
      cards: "The essentials", flow: "How it fits together", hero: "A closer look", stats: "In numbers",
      steps: "Step by step", quote: "The big idea",
      heroCaption: "Light, glass and reflection add depth to the central idea.",
      cta: "That's the story", ctaSub: (s) => `${s}.`, button: "Learn more",
      items: ["Discover", "Understand", "Act"],
      symbols: ["sparkles", "lightbulb", "target", "star", "compass", "zap"],
      illus: "idea process bright goal success plan solution thinking puzzle explor complete",
      model: [{ geometry: "knot", material: "glass", x: -0.8, s: 0.75 }, { geometry: "sphere", material: "liquidMetal", x: 1.2, y: -0.3, s: 0.55 }], mirror: true,
    },
  };
  const BEAT_WORDS = {
    hook: "hero welcome launch idea start",
    cards: "feature option list choose key point",
    flow: "process flow connect network step transfer sync",
    hero3d: "build design product",
    stats: "chart growth analytic data revenue stat",
    steps: "complete step check task progress list",
    quote: "review feedback chat happy message comment",
    closing: "success celebrat done winner goal happy completed accomplishment",
  };
  const CHAPTERS = { hook: "The idea", cards: "Highlights", flow: "How it works", hero3d: "Up close", stats: "The numbers", steps: "Step by step", quote: "Voices", closing: "Finale" };
  // Colour words: [accent for dark themes, accent for the light paper theme].
  const COLOURS = {
    cyan: ["#22d3ee", "#0e7490"], teal: ["#2dd4bf", "#0f766e"], blue: ["#60a5fa", "#1d4ed8"], navy: ["#6d8cff", "#1e3a8a"],
    purple: ["#a78bfa", "#6d28d9"], violet: ["#a78bfa", "#6d28d9"], indigo: ["#818cf8", "#4338ca"], pink: ["#f472b6", "#be185d"],
    magenta: ["#e879f9", "#a21caf"], red: ["#f87171", "#b91c1c"], coral: ["#ff8a73", "#c2410c"], orange: ["#fb923c", "#c2410c"],
    amber: ["#fbbf24", "#b45309"], gold: ["#fbbf24", "#a16207"], yellow: ["#facc15", "#a16207"], lime: ["#a3e635", "#4d7c0f"],
    green: ["#4ade80", "#15803d"], mint: ["#6ee7b7", "#047857"], emerald: ["#34d399", "#047857"],
  };
  const MOODS = [
    [/\b(light (?:theme|mode|background|look|palette)|bright|white background|paper|minimal|airy|pastel)\b/i, "paper"],
    [/\b(warm|sunset|cozy|cosy|ember|autumn)\b/i, "paprika"],
    [/\b(ocean|sea|calm|aqua|underwater)\b/i, "cyberteal"],
    [/\b(neon|night|futuristic|sci-?fi|space|cyber)\b/i, "electric"],
    [/\b(playful|fun|party|colou?rful|vibrant|candy|pop)\b/i, "candy"],
    [/\b(dark|moody|premium|luxury|elegant|noir)\b/i, "ultraviolet"],
  ];

  return {
    W, H, STOP, stem, words, clamp, round, SYNONYMS, expand, GENRES, BEAT_WORDS, CHAPTERS, COLOURS, MOODS,
  };
});
