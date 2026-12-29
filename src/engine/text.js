/* Motion Forge engine: text measuring and wrapping without a browser. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/text"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Deterministic text metrics (no DOM): Arial advance widths in 1/1000 em for printable ASCII.
  // Used for wrap: true so layout is identical in Node, the studio and every export.
  const ARIAL = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const FONT_STACKS = {
    sans: "Arial, Helvetica, sans-serif",
    mono: "monospace",
    serif: "Georgia, serif",
  };
  function measureText(text, fontSize = 40, family = "sans", weight = 500, letterSpacing = 0) {
    let em = 0;
    for (const ch of String(text)) {
      const c = ch.codePointAt(0);
      if (family === "mono") em += c >= 0x2e80 ? 1 : 0.6;
      else em += (c >= 32 && c < 127 ? ARIAL[c - 32] / 1000 : c >= 0x2e80 ? 1 : 0.6) * (family === "serif" ? 1.08 : 1);
    }
    const bold = family !== "mono" && weight >= 600 ? 1.06 : 1;
    return em * fontSize * bold + [...String(text)].length * letterSpacing;
  }
  // Greedy word wrap within width; explicit \n breaks are kept and over-long words are split.
  function wrapText(text, width, fontSize = 40, family = "sans", weight = 500, letterSpacing = 0) {
    const fits = (t) => measureText(t, fontSize, family, weight, letterSpacing) <= width + 0.01;
    const out = [];
    for (const para of String(text).split("\n")) {
      const words = para.split(/ +/).filter((w, i, all) => w || all.length === 1);
      let line = "";
      for (let word of words) {
        const joined = line ? `${line} ${word}` : word;
        if (fits(joined)) { line = joined; continue; }
        if (line) out.push(line);
        line = "";
        while (word.length > 1 && !fits(word)) {
          const chars = [...word];
          let n = chars.length - 1;
          while (n > 1 && !fits(chars.slice(0, n).join(""))) n--;
          out.push(chars.slice(0, n).join(""));
          word = chars.slice(n).join("");
        }
        line = word;
      }
      out.push(line);
    }
    return out;
  }

  return { FONT_STACKS, measureText, wrapText };
});
