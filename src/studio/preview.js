/* Motion Forge studio: draws the current frame on the stage. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, toast, exportMode, alphaExport, scene, $, M, formatTime } = Studio;

  const skippedVideos = new Set();
  const previewCompositor = new window.MotionCompositor.Compositor({
    skipFailedVideo: true,
    onVideoSkipped: (layer, e) => {
      if (skippedVideos.has(layer.asset)) return;
      skippedVideos.add(layer.asset);
      console.warn(`Preview skipped video ${layer.asset}: ${e.message}`);
      toast(`This browser cannot decode the video "${state.project.assets[layer.asset]?.name || layer.asset}"; the preview shows the scene without it. Export still requires a decodable video.`);
    },
  });
  const exportCompositor = new window.MotionCompositor.Compositor();
  let pendingFrame = null;
  state.paintTask = null;
  state.frameError = null;
  let frameVersion = 0;
  const previewCanvas = document.createElement("canvas");
  const previewBuffer = document.createElement("canvas");
  const overlay = document.createElement("div");
  overlay.className = "stage-overlay";
  function queueFrame(p, id, t) {
    pendingFrame = { p, id, t, version: ++frameVersion };
    if (state.paintTask) return state.paintTask;
    state.paintTask = (async () => {
      while (pendingFrame) {
        const job = pendingFrame;
        pendingFrame = null;
        try {
          previewBuffer.width = exportMode ? window.innerWidth : job.p.width;
          previewBuffer.height = exportMode ? window.innerHeight : job.p.height;
          await previewCompositor.paint(previewBuffer, job.p, job.id, job.t, { background: !alphaExport });
          if (job.p === state.project && job.id === scene().id && $("stage").contains(previewCanvas)) {
            previewCanvas.width = previewBuffer.width;
            previewCanvas.height = previewBuffer.height;
            previewCanvas.getContext("2d").drawImage(previewBuffer, 0, 0);
            $("stage").querySelector(".stage-error")?.remove();
          }
          if (job.version === frameVersion) state.frameError = null;
        } catch (e) {
          if (job.version === frameVersion) state.frameError = e;
          if (job.version === frameVersion && $("stage").contains(previewCanvas)) {
            previewCanvas.getContext("2d").clearRect(0, 0, previewCanvas.width, previewCanvas.height);
            let error = $("stage").querySelector(".stage-error");
            if (!error) { error = document.createElement("div"); error.className = "stage-error"; $("stage").append(error); }
            if (error.textContent !== e.message) toast(e.message);
            error.textContent = e.message;
          }
        }
      }
    })().finally(() => { state.paintTask = null; });
    return state.paintTask;
  }
  function draw() {
    const s = scene();
    const renderOptions = {
      selected:
        exportMode || document.body.classList.contains("presentation")
          ? null
          : state.selected,
      safeArea:
        !exportMode &&
        !document.body.classList.contains("presentation") &&
        $("safe-area").checked,
      background: !alphaExport,
    };
    const hybrid = window.MotionCompositor.hasMedia(s);
    $("stage").classList.toggle("hybrid-stage", hybrid);
    if (hybrid) {
      if (!$("stage").contains(previewCanvas)) $("stage").replaceChildren(previewCanvas, overlay);
      overlay.innerHTML = M.renderSVG(state.project, s.id, state.time, { ...renderOptions, hitOnly: true });
      queueFrame(state.project, s.id, state.time);
    } else {
      frameVersion++;
      pendingFrame = null;
      state.frameError = null;
      $("stage").innerHTML = M.renderSVG(state.project, s.id, state.time, renderOptions);
    }
    $("seek").value = state.time;
    $("clock").textContent = formatTime(state.time);
    document.querySelectorAll("[data-object-key-add]").forEach((button) => {
      button.textContent = `Add / update key at ${state.time.toFixed(2)}s`;
    });
    document
      .querySelectorAll(".time-head")
      .forEach((h) => (h.style.left = `${(state.time / s.duration) * 100}%`));
  }

  Object.assign(Studio, { exportCompositor, previewCanvas, draw });
})();
