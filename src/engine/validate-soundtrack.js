/* Motion Forge engine: validates soundtracks. They are data only and synthesised by src/soundtrack.js. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./constants.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/validate-soundtrack"] = factory(parts["engine/constants"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ MUSIC_STYLES, MUSIC_ROLES, SOUNDS }) {
  // Validates a standalone sheet (duration required) or a project soundtrack (projectDuration given).
  function validateSoundtrack(s, projectDuration) {
    const errors = [];
    const fail = (at, msg) => errors.push(`${at}: ${msg}`);
    const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
    const keys = (o, allowed, at) => Object.keys(o).forEach((k) => { if (!allowed.includes(k)) fail(`${at}.${k}`, "unknown field"); });
    const num = (v, lo, hi, at, optional = true) => {
      if (v === undefined && optional) return;
      if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) fail(at, `expected a number from ${lo} to ${hi}`);
    };
    if (!isObj(s)) return ["sheet: expected an object"];
    keys(s, ["version", "name", "duration", "sampleRate", "seed", "music", "cues", "duck", "fadeOut", "volume", "bed"], "sheet");
    if (s.version !== 1) fail("sheet.version", "expected 1");
    if (typeof s.name !== "undefined" && (typeof s.name !== "string" || s.name.length > 160)) fail("sheet.name", "expected text up to 160 characters");
    num(s.duration, 0.1, 600, "sheet.duration", projectDuration !== undefined);
    if (s.sampleRate !== undefined && ![22050, 44100, 48000].includes(s.sampleRate)) fail("sheet.sampleRate", "use 22050, 44100 or 48000");
    if (s.seed !== undefined && (!Number.isInteger(s.seed) || s.seed < 0 || s.seed > 2 ** 31)) fail("sheet.seed", "expected a non-negative integer");
    num(s.fadeOut, 0, 10, "sheet.fadeOut");
    num(s.volume, 0, 1, "sheet.volume");
    // A project soundtrack lasts as long as its scenes; cues past the end are simply not heard,
    // so editing scene durations never invalidates it.
    if (projectDuration !== undefined && s.duration !== undefined) fail("sheet.duration", "omit in a project soundtrack; the scenes set its length");
    const d = projectDuration !== undefined ? 600 : typeof s.duration === "number" ? s.duration : 0;
    // `bed` names a user-supplied music file (resolved by the CLI or loaded in the studio); the sheet stays data-only.
    if (s.bed !== undefined) {
      if (!isObj(s.bed)) fail("sheet.bed", "expected an object");
      else {
        keys(s.bed, ["name", "gain", "offset", "from", "fadeIn", "fadeOut"], "sheet.bed");
        if (typeof s.bed.name !== "string" || !s.bed.name || s.bed.name.length > 260 || /[\\/]|\.\./.test(s.bed.name))
          fail("sheet.bed.name", "expected a plain file name (no folders) up to 260 characters");
        num(s.bed.gain, 0, 2, "sheet.bed.gain"); num(s.bed.offset, 0, 36000, "sheet.bed.offset");
        num(s.bed.from, 0, d, "sheet.bed.from"); num(s.bed.fadeIn, 0, 10, "sheet.bed.fadeIn"); num(s.bed.fadeOut, 0, 10, "sheet.bed.fadeOut");
      }
    }
    const lists = [
      ["music", 50, ["from", "to", "bpm", "transpose", "drums", "lead", "bass", "pad", "style", "role", "energy"], (m, at) => {
        num(m.from, 0, d, `${at}.from`, false); num(m.to, 0, d, `${at}.to`, false);
        if (m.to <= m.from) fail(at, "to must follow from");
        num(m.bpm, 60, 220, `${at}.bpm`); num(m.transpose, -24, 24, `${at}.transpose`);
        num(m.lead, 0, 2, `${at}.lead`); num(m.bass, 0, 2, `${at}.bass`); num(m.pad, 0, 2, `${at}.pad`); num(m.energy, 0, 1, `${at}.energy`);
        if (m.drums !== undefined && typeof m.drums !== "boolean") fail(`${at}.drums`, "expected true or false");
        if (m.style !== undefined && !MUSIC_STYLES.includes(m.style)) fail(`${at}.style`, `use ${MUSIC_STYLES.join(", ")}`);
        if (m.role !== undefined && !MUSIC_ROLES.includes(m.role)) fail(`${at}.role`, `use ${MUSIC_ROLES.join(", ")}`);
      }],
      ["cues", 4000, ["time", "sound", "gain", "pan", "duration", "note", "bus"], (c, at) => {
        num(c.time, 0, d, `${at}.time`, false);
        if (!SOUNDS.includes(c.sound)) fail(`${at}.sound`, `use ${SOUNDS.join(", ")}`);
        num(c.gain, 0, 4, `${at}.gain`); num(c.pan, -1, 1, `${at}.pan`);
        num(c.duration, 0.01, 30, `${at}.duration`); num(c.note, 0, 127, `${at}.note`);
        if (c.bus !== undefined && !["sfx", "music"].includes(c.bus)) fail(`${at}.bus`, "use sfx or music");
      }],
      ["duck", 200, ["time", "depth", "length"], (k, at) => {
        num(k.time, 0, d, `${at}.time`, false); num(k.depth, 0, 1, `${at}.depth`, false); num(k.length, 0.01, 10, `${at}.length`, false);
      }],
    ];
    for (const [field, max, allowed, check] of lists) {
      if (s[field] === undefined) continue;
      if (!Array.isArray(s[field]) || s[field].length > max) { fail(`sheet.${field}`, `expected an array of up to ${max}`); continue; }
      s[field].forEach((item, i) => {
        const at = `sheet.${field}[${i}]`;
        if (!isObj(item)) return fail(at, "expected an object");
        keys(item, allowed, at);
        check(item, at);
      });
    }
    return errors;
  }

  return { validateSoundtrack };
});
