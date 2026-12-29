/* Motion Forge engine: the checks shared by every validator. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/checks"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Up to three close names for an unknown icon or symbol, so errors point at a real choice.
  function hint(name, names) {
    if (typeof name !== "string" || !name) return "";
    const q = name.toLowerCase().replace(/[\s_]+/g, "-");
    const distance = (a, b) => {
      if (Math.abs(a.length - b.length) > 2) return 9;
      let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++)
          row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = row;
      }
      return prev[b.length];
    };
    const scored = names
      .map((n) => {
        const k = n.toLowerCase().replace(/_/g, "-");
        return [n, k === q ? 0 : k.startsWith(q) || k.split("-").includes(q) ? 1 : distance(q, k) <= 2 ? 2 : 9];
      })
      .filter(([, d]) => d < 9)
      .sort((x, y) => x[1] - y[1] || x[0].length - y[0].length || (x[0] < y[0] ? -1 : 1))
      .slice(0, 3);
    return scored.length ? ` (did you mean ${scored.map(([n]) => n).join(", ")}?)` : "";
  }

  // Collects "path: problem" messages. Every validator below reports through one of these.
  function createChecks() {
    const errors = [];
    const fail = (at, msg) => errors.push(`${at}: ${msg}`);
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    const keys = (v, allowed, at) => {
      for (const k of Object.keys(v))
        if (!allowed.includes(k)) fail(`${at}.${k}`, "unknown field");
    };
    const number = (v, lo, hi, at, optional = true) => {
      if (v === undefined && optional) return;
      if (!Number.isFinite(v) || v < lo || v > hi)
        fail(at, `expected a number from ${lo} to ${hi}`);
    };
    const string = (v, max, at, required = false) => {
      if (v === undefined && !required) return;
      if (typeof v !== "string" || v.length > max)
        fail(at, `expected text up to ${max} characters`);
    };
    const id = (v, at) => {
      if (typeof v !== "string" || !/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(v))
        fail(at, "use a letter followed by up to 63 letters, digits, _ or -");
    };
    return { errors, fail, obj, keys, number, string, id };
  }

  return { hint, createChecks };
});
