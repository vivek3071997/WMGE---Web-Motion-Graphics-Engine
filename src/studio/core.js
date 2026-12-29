/* Motion Forge studio: shared state, undo, autosave, messages and small helpers. MIT. */
(() => {
  "use strict";
  // Every studio file shares this object: `state` holds what changes, the rest are functions and constants.
  const Studio = (window.MotionStudio = {}), state = (Studio.state = {});

  const M = window.MotionForge,
    E = window.MotionExamples,
    $ = (id) => document.getElementById(id),
    esc = M.esc;
  const params = new URLSearchParams(location.search),
    exportMode = params.get("export") === "1",
    // ?export=1&alpha=1: frames without the scene background, for transparent overlay video.
    alphaExport = exportMode && params.get("alpha") === "1";
  state.project = E.project();
  state.sceneId = state.project.scenes[0].id;
  state.selected = null;
  state.time = 0;
  state.playing = false;
  state.sequence = params.get("play") === "1";
  state.last = 0;
  state.undo = [];
  state.redo = [];
  let toastTimer;
  state.recordCancel = false;
  const storageKey = "motion-forge-project-v1";
  if (!exportMode) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && !M.validate(saved).length) {
        state.project = saved;
        state.sceneId = state.project.scenes[0].id;
      }
    } catch {}
  }
  const scene = () =>
    state.project.scenes.find((s) => s.id === state.sceneId) || state.project.scenes[0];
  const currentLayer = () => scene().layers.find((l) => l.id === state.selected);
  const uid = (prefix = "layer") =>
    prefix + "-" + Math.random().toString(36).slice(2, 9);
  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("visible"), 4200);
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state.project));
      $("save-status").textContent = "Saved in this browser";
    } catch {
      $("save-status").textContent = "Download JSON to save";
    }
  }
  function snapshot(previous) {
    state.undo.push(previous);
    while (
      state.undo.length > 30 ||
      (state.undo.length > 1 && state.undo.reduce((n, s) => n + s.length, 0) > 32000000)
    )
      state.undo.shift();
    state.redo = [];
  }
  function repairSelection() {
    if (!state.project.scenes.some((s) => s.id === state.sceneId))
      state.sceneId = state.project.scenes[0].id;
    if (!scene().layers.some((l) => l.id === state.selected)) state.selected = null;
    state.time = Math.min(state.time, scene().duration);
  }
  function change(fn) {
    const previous = JSON.stringify(state.project);
    try {
      fn();
      M.assertValid(state.project);
    } catch (e) {
      state.project = JSON.parse(previous);
      toast(e.message);
      Studio.renderUI();
      return false;
    }
    if (JSON.stringify(state.project) === previous) return true;
    snapshot(previous);
    repairSelection();
    save();
    Studio.renderUI();
    return true;
  }
  function select(id) {
    state.selected = id;
    Studio.renderLayers();
    Studio.renderInspector();
    Studio.draw();
    Studio.renderTimeline();
  }
  function formatTime(t) {
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${(t % 60).toFixed(2).padStart(5, "0")}`;
  }
  function download(data, name, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  const slug = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "motion-forge";

  Object.assign(Studio, {
    M, E, $, esc, params, exportMode, alphaExport, scene, currentLayer, uid, toast, save, snapshot,
    repairSelection, change, select, formatTime, download, slug,
  });
})();
