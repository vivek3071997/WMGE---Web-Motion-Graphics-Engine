/* Motion Forge studio: add, copy, remove and reorder layers and scenes; undo and tabs. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, uid, change, scene, currentLayer, M, $, E, toast, save, renderUI, renderIcons, options } = Studio;

  function addLayer(type, extra = {}) {
    const id = uid(type);
    return change(() => {
      const common = {
        id,
        type,
        name: type[0].toUpperCase() + type.slice(1),
        x: state.project.width * 0.35,
        y: state.project.height * 0.4,
        width: 300,
        height: 150,
        fill: "$accent",
        enter: "rise",
        enterDuration: 0.6,
        start: 0,
      };
      const defaults = {
        text: {
          text: "Your headline",
          fontSize: 56,
          width: 650,
          height: 90,
          fill: "$text",
        },
        rect: { radius: 22 },
        circle: { width: 160, height: 160 },
        icon: { icon: "memory", width: 120, height: 120 },
        image: { width: 500, height: 300, fit: "contain", radius: 0 },
        line: {
          x: 300,
          y: 400,
          x2: 1100,
          y2: 400,
          curve: "bezier",
          arrow: true,
          stroke: "$secondary",
          strokeWidth: 4,
          particles: 2,
          enter: "draw",
          width: 800,
          height: 0,
        },
        path: {
          d: "M 0 100 Q 150 -70 300 100 T 600 100",
          width: 600,
          height: 200,
          fill: "none",
          stroke: "$secondary",
          strokeWidth: 4,
          enter: "draw",
          enterDuration: 2,
        },
        counter: {
          valueFrom: 0,
          valueTo: 100,
          suffix: "%",
          fontSize: 120,
          width: 450,
        },
        chart: {
          values: [20, 45, 65, 90],
          labels: ["A", "B", "C", "D"],
          width: 650,
          height: 350,
          fontSize: 24,
          enterDuration: 1.7,
        },
        group: { fill: "none", width: 500, height: 300, enter: "none" },
        symbol: { symbol: "box", width: 120, height: 120 },
        scene3d: {
          x: state.project.width * 0.1, y: state.project.height * 0.12,
          width: state.project.width * 0.8, height: state.project.height * 0.76,
          enter: "fade", cameraDistance: 6, mirror: false,
          objects: [{ id: uid("object"), geometry: "knot", material: "standard", color: "$accent", speed: 0.4 }],
        },
        effect: {
          effect: "gas", width: 600, height: 500, enter: "fade",
          x: state.project.width * 0.25, y: state.project.height * 0.2,
          intensity: 0.25, speed: 0.5, seed: 1,
        },
        video: { x: 0, y: 0, width: state.project.width, height: state.project.height, fit: "cover", enter: "none", trim: 0, playbackRate: 1, loop: false },
      };
      scene().layers[type === "video" ? "unshift" : "push"]({ ...common, ...defaults[type], ...extra });
      state.selected = id;
    });
  }
  function duplicateLayer() {
    const l = currentLayer();
    if (!l) return;
    change(() => {
      const descendants = new Set([l.id]);
      let n;
      do {
        n = descendants.size;
        scene().layers.forEach((x) => {
          if (descendants.has(x.parentId)) descendants.add(x.id);
        });
      } while (n !== descendants.size);
      const ids = new Map([...descendants].map((id) => [id, uid("copy")]));
      const copies = scene()
        .layers.filter((x) => descendants.has(x.id))
        .map((x) => {
          const c = M.clone(x);
          c.id = ids.get(x.id);
          c.name = (x.name || x.id) + " copy";
          if (c.id === ids.get(l.id)) {
            c.x = (c.x || 0) + 30;
            c.y = (c.y || 0) + 30;
          }
          if (ids.has(c.parentId)) c.parentId = ids.get(c.parentId);
          if (ids.has(c.from)) c.from = ids.get(c.from);
          if (ids.has(c.to)) c.to = ids.get(c.to);
          return c;
        });
      scene().layers.push(...copies);
      state.selected = ids.get(l.id);
    });
  }
  function removeLayer() {
    if (!currentLayer()) return;
    change(() => {
      const removed = new Set([state.selected]);
      let n;
      do {
        n = removed.size;
        scene().layers.forEach((l) => {
          if (removed.has(l.parentId)) removed.add(l.id);
        });
      } while (n !== removed.size);
      scene().layers = scene().layers.filter(
        (l) => !removed.has(l.id) && !removed.has(l.from) && !removed.has(l.to),
      );
      state.selected = null;
    });
  }
  document
    .querySelectorAll("[data-add]")
    .forEach((b) => (b.onclick = () => addLayer(b.dataset.add)));
  $("layer-copy").onclick = duplicateLayer;
  $("layer-remove").onclick = removeLayer;
  for (const [id, delta] of [
    ["layer-up", 1],
    ["layer-down", -1],
  ])
    $(id).onclick = () =>
      change(() => {
        const a = scene().layers,
          i = a.findIndex((l) => l.id === state.selected),
          j = i + delta;
        if (i >= 0 && j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]];
      });
  $("scene-add").onclick = () =>
    change(() => {
      const s = {
        id: uid("scene"),
        name: "Untitled scene",
        duration: 10,
        background: { type: "solid", color: "$background", grid: false },
        layers: [],
      };
      state.project.scenes.push(s);
      state.sceneId = s.id;
      state.selected = null;
      state.time = 0;
    });
  $("scene-copy").onclick = () =>
    change(() => {
      const s = M.clone(scene());
      s.id = uid("scene");
      s.name += " copy";
      state.project.scenes.splice(state.project.scenes.indexOf(scene()) + 1, 0, s);
      state.sceneId = s.id;
      state.selected = null;
    });
  $("scene-remove").onclick = () => {
    if (state.project.scenes.length > 1)
      change(() => {
        state.project.scenes = state.project.scenes.filter((s) => s.id !== state.sceneId);
        state.selected = null;
      });
  };
  E.templates().forEach((s, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = s.name;
    $("template-select").append(o);
  });
  $("template-add").onclick = () => {
    if ($("template-select").value === "")
      return toast("Choose a template first.");
    change(() => {
      const s = E.templates()[Number($("template-select").value)];
      s.id = uid("scene");
      state.project.scenes.push(s);
      state.sceneId = s.id;
      state.selected = null;
      state.time = 0;
    });
  };
  $("project-name").onchange = () =>
    change(() => (state.project.name = $("project-name").value));
  $("scene-name").onchange = () =>
    change(() => (scene().name = $("scene-name").value));
  $("undo").onclick = () => {
    if (!state.undo.length) return;
    state.redo.push(JSON.stringify(state.project));
    state.project = JSON.parse(state.undo.pop());
    save();
    renderUI();
  };
  $("redo").onclick = () => {
    if (!state.redo.length) return;
    state.undo.push(JSON.stringify(state.project));
    state.project = JSON.parse(state.redo.pop());
    save();
    renderUI();
  };
  function tabs(name) {
    const assets = name === "assets";
    $("layers-panel").hidden = assets;
    $("assets-panel").hidden = !assets;
    for (const id of ["layers", "assets"]) {
      $("tab-" + id).classList.toggle("active", name === id);
      $("tab-" + id).setAttribute("aria-selected", String(name === id));
    }
  }
  $("tab-layers").onclick = () => tabs("layers");
  $("tab-assets").onclick = () => tabs("assets");
  for (const name of ["element", "scene"])
    $("tab-" + name).onclick = () => {
      for (const n of ["element", "scene"]) {
        $(n + "-inspector").hidden = n !== name;
        $("tab-" + n).classList.toggle("active", n === name);
      }
    };
  $("icon-search").oninput = renderIcons;
  $("icon-library").onchange = renderIcons;
  document.querySelectorAll("[data-effect]").forEach((button) => {
    button.onclick = () => addLayer("effect", { effect: button.dataset.effect, name: button.dataset.effect });
  });
  $("advanced-select").innerHTML = options(window.MotionPresets.names, window.MotionPresets.names[0]);
  $("advanced-add").onclick = () => change(() => {
    const s = window.MotionPresets.scene($("advanced-select").value, state.project.width, state.project.height);
    s.id = uid("advanced");
    state.project.scenes.push(s);
    state.sceneId = s.id;
    state.selected = null;
    state.time = 0;
  });

  Object.assign(Studio, { addLayer, removeLayer });
})();
