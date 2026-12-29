/* Motion Forge composer: the spec language reference, generated for prompts and docs. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../extensions.js"),
      require("../engine.js"),
      require("./formats.js"),
      require("./components.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/guide"] = factory(
      root.MotionForgeExtensions,
      root.MotionForge,
      parts["composer/formats"],
      parts["composer/components"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Ext, M, { PALETTES }, { COMPONENTS }) {
  // Compact, generated reference for prompts and docs.
  function reference() {
    const fmt = (v) => JSON.stringify(v);
    return Object.entries(COMPONENTS).map(([name, d]) =>
      `- ${name}: ${d.doc}\n  params: ${Object.entries(d.params).map(([k, v]) => `${k}${(d.required || []).includes(k) ? "*" : ""}=${fmt(v)}`).join(", ")}`).join("\n");
  }
  // The whole spec language in one prompt-sized block (shared by the studio prompt, CLI and COMPOSER.md).
  // Installed extensions append their own components (names are "<extension>.<component>").
  function guide() {
    const ext = Ext && Ext.list().length ? `\nINSTALLED EXTENSIONS (one subject each; add "extensions":["<id>"] to the spec and use their components by full name. Before full development, show the user the PNG model sheet from "node scripts/extensions.cjs preview <spec>" and run "approve" only after they approve):\n${Ext.reference()}` : "";
    return baseGuide() + ext;
  }
  function baseGuide() {
    return `MOTION SPEC v1 - compact JSON that compiles to a full project with an embedded synced soundtrack.
{spec:1, name, format:"9:16"|"16:9"|"1:1"|"4:5", palette?: ${Object.keys(PALETTES).map((k) => `"${k}"`).join("|")} | {colours}, fps?:30, seed?, design?:[w,h] (default: the format's size), fit?: camera base scale,
 theme?:{background,surface,accent,secondary,text,muted,line}, extensions?:["<id>" | "<id>@^1"] (installed extensions the spec needs), music?:[{from,to,style?:${M.MUSIC_STYLES.join("|")},role?:${M.MUSIC_ROLES.join("|")},bpm?,energy?:0-1,transpose?,drums?,lead?,bass?,pad?}] (absolute s; "to" is a hard cut; no style = 8-bit chiptune; easiest: node scripts/music.cjs apply spec.json --style auto --write picks, arranges and fits it to the scenes), bed?:{name,gain?,offset?,fadeIn?,fadeOut?} (user music file next to the spec instead of music),
 sounds?:[{time,sound,gain?,pan?,duration?,note?,bus?}] (extra absolute cues), duck?:[{time,depth,length}] (extra music dips), autoSound?:true, volume?:0-1,
 scenes:[{id, name?, duration, background?: {type:"burst",color,rays?,spin?,confetti?,center?,parallax?} | engine background,
   camera?:{keys:[{t,zoom?,focus?:[x,y] design px,at?:[x,y] stage px,rotate?,ease?}], shakes:[{t,dur,amp}]},
   backLayers?: raw engine layers behind everything (mist, effect, scene3d products), components:[{use, id?, in?: device id, ...params}],
   layers?: raw engine layers on top (parentId "cam" = camera space, none = fixed stage px)}]}
Rules: write colours as palette tokens ($background $surface $accent $secondary $text $muted $line $glow $highlight) so the user's palette choice (--palette) restyles the clip without edits; hex is fine for fixed colours. Component times are scene seconds; music/sounds/duck use absolute video seconds. Components sit in a camera group ("cam") in design px; camera keys inherit missing fields and interpolate with the destination key's ease (linear|easeIn|easeOut|easeInOut|backOut). focus is the design point placed at stage point "at" with zoom. Any object may carry "@16:9" (or another format) overrides that are merged for that format, so one spec serves several aspects (for a different-shaped format also override design, e.g. "@9:16":{"design":[1080,1920]}). scene3d/effect layers must be root layers (no parentId) and ignore the camera rig: move them with their own tracks. Components emit their own sound cues (whoosh on fast push-ins); music is the only thing to time by hand. Give repeated components unique ids. Split hard cuts (e.g. an explosion) into separate scenes and redeclare persistent elements.
COMPONENTS (* required)
${reference()}
PHYSICS LAYER (scene3d objects in raw layers/backLayers): add "physics" to an object and the composer simulates it at build time and bakes keyframe tracks (deterministic):
 {"physics":{"start":s,"gravity":9.8,"drag":0,"impulses":[{"t":s,"vx","vy","vz","spinX","spinY","spinZ"}],"springs":{"y":{"to":0.8,"k":55,"c":8,"from":s},...},"floor":{"y":-1.6,"restitution":0.3,"friction":0.2}}}
 channels x y z rotationX rotationY rotationZ (degrees); springs with c < 2*sqrt(k) overshoot then settle. Rigid assemblies: {"id":"cap","geometry":"group",...pivot at the hinge, "physics":{...}} plus parts with "parent":"cap" in local coordinates, so parts never drift apart. Prefer productJar for jars and caps.`;
  }

  // Worked example (kept identical to examples/specs/game-convo.spec.json by tests).
  const EXAMPLE = {
    spec: 1, name: "GAME CONVO – arcade game intro", format: "9:16", palette: "arcade-pink", seed: 20261212, "@16:9": { fit: 0.8 },
    music: [{ from: 0.5, to: 2.85, bpm: 120 }, { from: 5.125, to: 6, bpm: 120 }],
    scenes: [
      { id: "console-game", name: "Console power-on and arcade run", duration: 3.5, background: { type: "burst", color: "$background" },
        camera: { keys: [{ t: 0, zoom: 1, rotate: -4 }, { t: 0.75, zoom: 1.75, rotate: 0, focus: [540, 730], at: [540, 820], "@16:9": { at: [960, 560] } }, { t: 3.5, zoom: 1.85, ease: "linear" }],
          shakes: [{ t: 2.85, dur: 0.22, amp: 9 }, { t: 3.36, dur: 0.2, amp: 7 }] },
        components: [{ use: "device", id: "console" }, { use: "platformer", in: "console" }] },
      { id: "explode-title", name: "Pixel explosion and GAME CONVO reveal", duration: 2.5, background: { type: "burst", color: "$background" },
        camera: { keys: [{ t: 0, zoom: 1.85, focus: [540, 730], at: [540, 820], "@16:9": { at: [960, 560] } }, { t: 0.08, zoom: 2.1, ease: "easeOut" },
          { t: 0.9, zoom: 1, focus: [540, 960], at: [540, 960], "@16:9": { at: [960, 540] } }, { t: 2.5, zoom: 1.05 }],
          shakes: [{ t: 0, dur: 0.55, amp: 42 }, { t: 1.56, dur: 0.18, amp: 9 }] },
        components: [{ use: "device", id: "console", powerOn: null, explodeAt: 0 }, { use: "explosion", at: 0, source: "console" },
          { use: "blockTitle", text: "GAME CONVO", at: 0.95, "@16:9": { maxCell: 44, maxWidth: 1500, center: [540, 960] } }] },
    ],
  };

  return { reference, guide, EXAMPLE };
});
