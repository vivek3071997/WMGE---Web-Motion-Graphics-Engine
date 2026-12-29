/* Motion Forge studio: play, seek and presentation mode. MIT. */
(() => {
  "use strict";
  const { state, $, draw, scene, startSound, stopSound, stop, params, renderUI, toast } = window.MotionStudio;

  $("safe-area").onchange = draw;
  $("play").onclick = () => {
    state.playing = !state.playing;
    if (state.playing && state.time >= scene().duration) state.time = 0;
    state.last = performance.now();
    $("play").textContent = state.playing ? "Ⅱ" : "▶";
    if (state.playing) startSound();
    else stopSound();
  };
  $("sound").onchange = () => { if (state.playing) startSound(); else stopSound(); };
  $("restart").onclick = () => {
    stop();
    state.time = 0;
    draw();
  };
  $("seek").oninput = () => {
    stop();
    state.time = Number($("seek").value);
    draw();
    if ($("kf-time")) $("kf-time").value = state.time.toFixed(2);
  };
  function tick(now) {
    if (state.playing) {
      state.time += Math.max(0, now - state.last) / 1000;
      const d = scene().duration;
      const next = state.project.scenes.findIndex((s) => s.id === state.sceneId) + 1;
      if (state.time >= d && state.sequence && (next < state.project.scenes.length || params.get("loop") === "1")) {
        // Demo playback runs the whole film: continue into the next scene from zero.
        state.sceneId = state.project.scenes[next % state.project.scenes.length].id;
        state.time = 0;
        state.selected = null;
        renderUI();
        if (next >= state.project.scenes.length) startSound();
      } else if (state.time >= d) {
        if ($("loop").checked) {
          state.time %= d;
          startSound();
        } else {
          state.time = d;
          stop();
        }
      }
      draw();
    }
    state.last = now;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  $("presentation").onclick = () => {
    document.body.classList.add("presentation");
    draw();
    toast("Clean preview · Escape to return");
  };
})();
