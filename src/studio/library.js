/* Motion Forge studio: asset, icon and symbol lists, and the full interface refresh. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const {
    state, $, toast, currentLayer, change, M, repairSelection, scene, renderScenes, renderLayers,
    renderTimeline, renderInspector, renderSceneInspector, draw,
  } = Studio;

  function renderAssets() {
    const host = $("asset-library");
    host.replaceChildren();
    for (const [id, a] of Object.entries(state.project.assets)) {
      const card = document.createElement("div");
      card.className = "asset-card";
      const videoAsset = a.src.startsWith("data:video/");
      const img = document.createElement(videoAsset ? "video" : "img");
      img.src = a.src;
      if (videoAsset) { img.muted = true; img.preload = "metadata"; }
      else img.alt = a.name;
      const p = document.createElement("p");
      p.textContent = a.name;
      if (a.credit) p.title = a.credit;
      const add = document.createElement("button");
      add.textContent = "Add";
      add.onclick = () => Studio.addLayer(videoAsset ? "video" : "image", { asset: id, name: a.name });
      const depth = document.createElement("button");
      depth.textContent = "Depth";
      depth.title = "Add with floating motion, drop shadow and ground shadow";
      depth.hidden = videoAsset;
      depth.onclick = () => Studio.addWithDepth(id).catch((e) => toast(e.message));
      const replace = document.createElement("button");
      replace.textContent = "Replace";
      replace.title = "Replace the selected matching media layer";
      replace.onclick = () => {
        if (currentLayer()?.type !== (videoAsset ? "video" : "image"))
          return toast(`Select a ${videoAsset ? "video" : "image"} layer first.`);
        change(() => (currentLayer().asset = id));
      };
      const remove = document.createElement("button");
      remove.textContent = "×";
      remove.title = "Remove unused asset";
      remove.onclick = () => {
        if (state.project.scenes.some((s) => s.layers.some((l) => l.asset === id)))
          return toast(
            "This asset is in use. Delete or replace its media layers first.",
          );
        change(() => delete state.project.assets[id]);
      };
      card.append(img, p, add, depth, replace, remove);
      host.append(card);
    }
    $("asset-count").textContent = Object.keys(state.project.assets).length;
    renderIcons();
  }
  function renderIcons() {
    const lucide = $("icon-library").value === "lucide",
      library = lucide ? M.elements : M.icons,
      query = $("icon-search").value.trim().toLowerCase(),
      names = Object.keys(library).filter((n) =>
        n.replaceAll("_", " ").replaceAll("-", " ").includes(query.replaceAll("_", " ").replaceAll("-", " ")),
      );
    $("icon-count").textContent = `${names.length}`;
    const host = $("icon-grid");
    host.replaceChildren();
    names.forEach((name) => {
      const b = document.createElement("button");
      b.title = name;
      b.setAttribute("aria-label", "Add icon " + name);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" ${lucide ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : ""}>${library[name]}</svg>`;
      b.onclick = () =>
        Studio.addLayer(lucide ? "symbol" : "icon", { [lucide ? "symbol" : "icon"]: name, name: name.replaceAll("_", " ").replaceAll("-", " ") });
      host.append(b);
    });
  }
  function renderUI() {
    repairSelection();
    $("project-name").value = state.project.name;
    $("scene-name").value = scene().name;
    $("resolution").textContent = `${state.project.width} × ${state.project.height}`;
    $("seek").max = scene().duration;
    $("duration-display").textContent = scene().duration.toFixed(1) + "s";
    $("sound-label").hidden = !state.project.soundtrack;
    $("stage").style.aspectRatio = `${state.project.width} / ${state.project.height}`;
    $("scene-summary").textContent =
      `${state.project.scenes.length} scenes · ${state.project.fps} fps`;
    $("undo").disabled = !state.undo.length;
    $("redo").disabled = !state.redo.length;
    renderScenes();
    renderLayers();
    renderTimeline();
    renderInspector();
    renderSceneInspector();
    renderAssets();
    draw();
  }

  Object.assign(Studio, { renderIcons, renderUI });
})();
