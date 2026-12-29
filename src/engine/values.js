/* Motion Forge engine: small helpers for numbers, colours and escaping. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/values"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[c],
    );
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const num = (n, d = 0) => (Number.isFinite(n) ? n : d);
  const round = (n) => Math.round(n * 10000) / 10000;
  const colorValid = (v) =>
    typeof v === "string" &&
    /^(#[\da-f]{3}|#[\da-f]{6}|#[\da-f]{8}|\$(background|surface|accent|secondary|text|muted|line)|none)$/i.test(
      v,
    );
  const color = (v, theme) =>
    v?.startsWith("$") ? theme[v.slice(1)] || theme.text : v || "none";
  const clone = (o) => JSON.parse(JSON.stringify(o));

  return { esc, clamp, num, round, colorValid, color, clone };
});
