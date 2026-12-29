/* Motion Forge studio - MIT. Start-up and the MotionForgeApp API; the parts live in src/studio/. All processing stays in this browser. */
(() => {
  "use strict";
  const {
    state, M, stop, renderUI, scene, draw, previewCanvas, importImage, addWithDepth, addLocalIllustration,
    applyIllustrationPlan, loadLocalIllustrations, importVideo, agentPrompt, directProject, autoDepth,
    directorReadout, $, select, sound, musicTracks, change, loadMusicFiles, exportMode, params, toast,
    startSound,
  } = window.MotionStudio;

  window.MotionForgeApp = {
    getProject: () => M.clone(state.project),
    setProject: (p) => {
      M.assertValid(p);
      stop();
      state.project = M.clone(p);
      state.sceneId = state.project.scenes[0].id;
      state.selected = null;
      state.time = 0;
      renderUI();
    },
    renderFrame: async (id, t, options = {}) => {
      if (!state.project.scenes.some((s) => s.id === id) || !Number.isFinite(t))
        throw new Error("Render frame requires a valid scene ID and finite time.");
      stop();
      state.sceneId = id;
      state.time = Math.max(0, Math.min(t, scene().duration));
      draw();
      if (state.paintTask) await state.paintTask;
      if (state.frameError) throw state.frameError;
      if (options.image === false) return null;
      return window.MotionCompositor.hasMedia(scene()) ? previewCanvas.toDataURL("image/png") : M.renderSVG(state.project, state.sceneId, state.time);
    },
    importImage,
    addWithDepth,
    addLocalIllustration,
    applyIllustrationPlan,
    loadLocalIllustrations,
    importVideo,
    agentPrompt,
    direct: directProject,
    autoDepth,
    directorReadout: () => {
      const r = directorReadout();
      return r && { analysis: r.analysis, plan: r.plan, text: $("director-readout").textContent };
    },
    select,
    getTime: () => state.time,
    soundState: () => ({ hasSoundtrack: !!state.project.soundtrack, playing: !!sound.source, duration: sound.buffer?.duration ?? null }),
    music: {
      suggest: () => window.MotionMusic.suggest(state.project, { limit: 6, library: musicTracks }),
      apply: (style) => change(() => { state.project = window.MotionMusic.applyToProject(state.project, window.MotionMusic.arrange(state.project, style)); }),
      loadTracks: (files) => loadMusicFiles(files),
      open: () => $("music-open").click(),
    },
  };
  window.renderFrame = window.MotionForgeApp.renderFrame;
  if (exportMode) {
    document.body.classList.add("presentation");
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }
  if (
    params.has("scene") &&
    state.project.scenes.some((s) => s.id === params.get("scene"))
  )
    state.sceneId = params.get("scene");
  if (params.has("t"))
    state.time = Math.max(
      0,
      Math.min(scene().duration, Number(params.get("t")) || 0),
    );
  renderUI();
  const demo = params.get("demo");
  const showcaseKeys = ["technology", "scenery", "food", "meeting", "social"];
  const demoPath = !demo ? Promise.resolve(null) :
    demo === "catalog" ? Promise.resolve("examples/projects/catalog.motion.json") :
    showcaseKeys.includes(demo) ? Promise.resolve(`examples/showcase/${demo}.motion.json`) :
    fetch("examples/demos/manifest.json").then((r) => (r.ok ? r.json() : [])).catch(() => [])
      .then((list) => list.find((d) => d.key === demo)?.project || null);
  demoPath.then((path) => {
    if (path) return loadDemo(path);
    if (demo) toast(`Unknown demo “${demo}”. Open examples/demos/ to browse all demos.`);
    if (params.get("brief")) {
      // ?brief=... builds a project from a one-line idea, e.g. for sharing or scripted previews.
      $("ai-brief").value = params.get("brief").slice(0, 2000);
      return loadLocalIllustrations()
        .then(() => directProject($("ai-brief").value))
        .then((r) => {
          if (r) toast(`Built “${r.analysis.title}”: ${r.scenes} scenes, ${r.placed} illustrations.`);
          if (r && state.sequence) startPlayback();
        })
        .catch((e) => toast(e.message))
        .finally(() => (window.ready = true));
    }
    window.ready = true;
  });
  // Installed extensions (extensions/registry.js) register composer components; tell the user once they load.
  if (window.MotionForgeExtensions)
    window.MotionForgeExtensions.ready.then((list) => {
      const errors = window.MotionForgeExtensions.errors;
      // Export pages are captured as screenshots, so keep notifications off them.
      if (exportMode) return errors.forEach((e) => console.warn(`Extension problem: ${e}`));
      if (list.length) toast(`Extensions: ${list.map((x) => `${x.id} ${x.version}`).join(", ")}`);
      if (errors.length) toast(`Extension problem: ${errors.join("; ")}`);
    });
  function startPlayback() {
    state.sceneId = state.project.scenes[0].id;
    state.time = 0;
    state.playing = true;
    state.last = performance.now();
    $("play").textContent = "Ⅱ";
    renderUI();
    // Browsers may block audio until the first click; the timeline still plays.
    startSound();
  }
  function loadDemo(demoPath) {
    return fetch(demoPath)
      .then((response) => {
        if (!response.ok) throw new Error(`Example load failed (${response.status}).`);
        return response.json();
      })
      .then(async (catalog) => {
        window.MotionForgeApp.setProject(catalog);
        state.time = 0;
        if (params.has("scene") && state.project.scenes.some((s) => s.id === params.get("scene")))
          state.sceneId = params.get("scene");
        renderUI();
        // Story demos add the user's local illustrations (never committed) when the folder is present.
        if (showcaseKeys.includes(demo) && params.get("illustrations") !== "0" && await loadLocalIllustrations()) {
          try {
            const stories = await (await fetch("examples/showcase/manifest.json")).json(),
              plan = stories.find((s) => s.key === demo)?.illustrations || [],
              added = await applyIllustrationPlan(plan);
            if (added) toast(`Added ${added} local illustrations with depth. Undo or open with &illustrations=0 to compare.`);
          } catch (e) {
            console.warn(`Illustration plan skipped: ${e.message}`);
          }
        }
        if (state.sequence) startPlayback();
        window.ready = true;
      })
      .catch((error) => {
        toast(`${error.message} Run npm start to open this example, or import ${demoPath} manually.`);
        window.ready = true;
      });
  }
})();
