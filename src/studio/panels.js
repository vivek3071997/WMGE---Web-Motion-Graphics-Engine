/* Motion Forge studio: scene strip, layer list and timeline. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, $, scene, esc, stop, select, currentLayer } = Studio;

  function renderScenes() {
    const host = $("scenes");
    host.replaceChildren();
    state.project.scenes.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "scene" + (s.id === scene().id ? " active" : "");
      b.innerHTML = `<span class="scene-number">${String(i + 1).padStart(2, "0")}</span>${esc(s.name)}`;
      b.onclick = () => {
        stop();
        state.sceneId = s.id;
        state.selected = null;
        state.time = 0;
        Studio.renderUI();
      };
      host.append(b);
    });
    $("scene-remove").disabled = state.project.scenes.length === 1;
  }
  const symbols = {
    text: "T",
    rect: "▱",
    circle: "○",
    line: "↗",
    chart: "▥",
    counter: "#",
    group: "▧",
    path: "⌁",
    icon: "◇",
    image: "▣",
    symbol: "L",
    scene3d: "3D",
    effect: "FX",
    video: "V",
  };
  function renderLayers() {
    const host = $("layers");
    host.replaceChildren();
    [...scene().layers].reverse().forEach((l) => {
      const b = document.createElement("button");
      b.className =
        "layer-row" +
        (l.id === state.selected ? " active" : "") +
        (l.parentId ? " indent" : "");
      b.innerHTML = `<span class="layer-type">${symbols[l.type]}</span><span class="layer-name">${esc(l.name || l.id)}</span>${l.hidden ? "<span>◌</span>" : ""}`;
      b.title = `${l.id} · ${l.type}${l.parentId ? " · in " + l.parentId : ""}`;
      b.onclick = () => select(l.id);
      host.append(b);
    });
    $("layer-count").textContent = scene().layers.length;
    for (const id of ["layer-copy", "layer-up", "layer-down", "layer-remove"])
      $(id).disabled = !currentLayer();
  }
  function renderTimeline() {
    const s = scene(),
      host = $("timeline");
    host.replaceChildren();
    s.layers
      .filter((l) => !l.parentId)
      .forEach((l) => {
        const row = document.createElement("div");
        row.className = "time-row" + (l.id === state.selected ? " active" : "");
        row.onclick = () => select(l.id);
        const start = ((l.start || 0) / s.duration) * 100,
          end = ((l.end ?? s.duration) / s.duration) * 100;
        row.innerHTML = `<span class="time-label">${esc(l.name || l.id)}</span><div class="time-bar-bg"><div class="time-bar" style="left:${start}%;width:${Math.max(0, end - start)}%"></div>${(
          [...(l.tracks || []), ...(l.objects || []).flatMap((object) => object.tracks || [])]
        )
          .flatMap((tr) => tr.keyframes)
          .map(
            (k) =>
              `<span class="time-key" style="left:${(k.time / s.duration) * 100}%"></span>`,
          )
          .join(
            "",
          )}<div class="time-head" style="left:${(state.time / s.duration) * 100}%"></div></div>`;
        host.append(row);
      });
  }

  Object.assign(Studio, { renderScenes, renderLayers, renderTimeline });
})();
