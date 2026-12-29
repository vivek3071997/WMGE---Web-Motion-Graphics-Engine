/* Motion Forge studio: project, SVG, PNG and video export. MIT. */
(() => {
  "use strict";
  const {
    state, $, download, slug, M, scene, toast, exportCompositor, options, stop, soundBuffer, sound,
    sceneOffset,
  } = window.MotionStudio;

  $("save-project").onclick = () =>
    download(
      JSON.stringify(state.project, null, 2),
      slug(state.project.name) + ".motion.json",
      "application/json",
    );
  $("export-svg").onclick = () => {
    try {
      download(M.renderSVG(state.project, state.sceneId, state.time),
        `${slug(scene().name)}-${state.time.toFixed(2)}.svg`, "image/svg+xml");
    } catch (e) { toast(e.message); }
  };
  async function paint(canvas, p, id, t) {
    return exportCompositor.paint(canvas, p, id, t);
  }
  $("export-png").onclick = async () => {
    try {
      const c = document.createElement("canvas");
      c.width = state.project.width;
      c.height = state.project.height;
      await paint(c, state.project, state.sceneId, state.time);
      const blob = await new Promise((r) => c.toBlob(r, "image/png"));
      if (!blob) throw new Error("PNG encoding failed.");
      download(blob, `${slug(scene().name)}-${state.time.toFixed(2)}.png`);
    } catch (e) {
      toast(e.message);
    } finally { exportCompositor.dispose(); }
  };
  $("record-cancel").onclick = () => {
    state.recordCancel = true;
  };
  const videoFormats = window.MotionVideo.supportedFormats();
  $("video-format").innerHTML = options(videoFormats.map((format) => [format.value, format.label]), "webm");
  $("export-video").disabled = !videoFormats.length;
  $("video-support").textContent = videoFormats.some((format) => format.value === "mp4") ?
    "MP4 and WebM are available in this browser. Real-time recording may be slower with complex scenes." :
    "MP4 recording is not supported by this browser. Use the local FFmpeg exporter for MP4.";
  $("export-video").onclick = async () => {
    const p = M.clone(state.project),
      s = p.scenes.find((s) => s.id === state.sceneId);
    if (s.background.type === "transparent")
      s.background = { ...s.background, type: "solid", color: "$background" };
    const c = document.createElement("canvas");
    c.width = p.width;
    c.height = p.height;
    stop();
    state.recordCancel = false;
    $("record-cancel").hidden = false;
    const button = $("export-video");
    button.disabled = true;
    $("export-png").disabled = true;
    try {
      let audio = null;
      if (p.soundtrack && $("sound").checked) {
        try { audio = { buffer: soundBuffer(), context: sound.ctx, offset: sceneOffset(s.id) }; }
        catch (e) { toast(`Soundtrack: ${e.message}`); }
      }
      const result = await window.MotionVideo.record({
        canvas: c, paint: (t) => paint(c, p, s.id, t),
        duration: s.duration, fps: p.fps, format: $("video-format").value,
        bitrate: Number($("video-bitrate").value) * 1000000,
        audio,
        isCancelled: () => state.recordCancel,
        onProgress: (progress) => { $("record-progress").value = progress; },
      });
      download(result.blob, `${slug(s.name)}.${result.extension}`);
      toast("Video exported. Use the CLI exporter for deterministic production output.");
    } catch (e) {
      toast(e.message);
    } finally {
      exportCompositor.dispose();
      button.disabled = false;
      $("export-png").disabled = false;
      $("record-cancel").hidden = true;
    }
  };
})();
