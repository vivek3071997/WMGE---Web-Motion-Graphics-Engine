/* Motion Forge soundtrack: 16-bit stereo WAV files. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["soundtrack/wav"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 16-bit stereo PCM WAV. Returns a Buffer in Node and a Uint8Array in the browser.
  function toWav({ sampleRate, channels }) {
    const n = channels[0].length, bytes = new Uint8Array(44 + n * 4), v = new DataView(bytes.buffer);
    const text = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    text(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); text(8, "WAVE");
    text(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    text(36, "data"); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++)
      v.setInt16(44 + i * 4 + c * 2, Math.max(-32768, Math.min(32767, Math.round(channels[c][i] * 32767))), true);
    return typeof Buffer !== "undefined" ? Buffer.from(bytes.buffer) : bytes;
  }

  return { toWav };
});
