/* Motion Forge studio: the layer and scene inspectors. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, esc, M, currentLayer, $, scene, change, uid } = Studio;

  function input(label, key, value, type = "number", extra = "") {
    return `<label>${esc(label)}<input data-key="${key}" type="${type}" value="${esc(value ?? "")}" ${extra}></label>`;
  }
  function options(values, value) {
    return values
      .map((v) => {
        const [k, l] = Array.isArray(v) ? v : [v, v];
        return `<option value="${esc(k)}" ${String(k) === String(value) ? "selected" : ""}>${esc(l)}</option>`;
      })
      .join("");
  }
  function dropdown(label, key, value, values) {
    return `<label>${esc(label)}<select data-key="${key}">${options(values, value)}</select></label>`;
  }
  function colour(label, key, value) {
    const resolved = M.color(value || "$accent", state.project.theme),
      hex = /^#[a-f\d]{6}$/i.test(resolved) ? resolved : "#ffffff";
    return `<label>${esc(label)}<div class="colour-control"><input type="color" data-colour="${key}" aria-label="${esc(label)} colour picker" value="${hex}"><input type="text" data-key="${key}" aria-label="${esc(label)} colour value" value="${esc(value ?? "none")}" placeholder="$accent or #aabbcc"></div></label>`;
  }
  function renderInspector() {
    const l = currentLayer(),
      host = $("element-inspector");
    if (!l) {
      host.innerHTML =
        '<h2>Choose an element</h2><p class="field-help">Select a layer or click on the stage. Use Assets to add icons and custom images.</p><h3>QUICK START</h3><p class="field-help">1. Choose a template.<br>2. Change the palette in Scene &amp; theme.<br>3. Add images or icons.<br>4. Set entrances and keyframes.<br>5. Export the scene.</p>';
      return;
    }
    let html = `<h2>${esc(l.name || l.id)}</h2><p class="micro">${esc(l.type.toUpperCase())} · ${esc(l.id)}</p><h3>CONTENT</h3>${input("Layer name", "name", l.name || l.id, "text")}`;
    if (l.type === "text")
      html += `<label>Text<textarea data-key="text" rows="3">${esc(l.text)}</textarea></label>`;
    if (["text", "counter"].includes(l.type))
      html += `<div class="row">${input("Font size", "fontSize", l.fontSize || 40, "number", 'min="1" max="500"')}${dropdown(
        "Weight",
        "fontWeight",
        l.fontWeight || 500,
        [
          [400, "Regular"],
          [500, "Medium"],
          [700, "Bold"],
          [900, "Heavy"],
        ],
      )}</div>${dropdown("Alignment", "align", l.align || "left", ["left", "center", "right"])}`;
    if (["text", "counter", "chart"].includes(l.type))
      html += dropdown("Typeface", "fontFamily", l.fontFamily || "sans", M.FONT_FAMILIES);
    if (["text", "counter"].includes(l.type))
      html += input("Letter spacing (px)", "letterSpacing", l.letterSpacing ?? 0, "number", 'min="-50" max="200" step="0.5"');
    if (l.type === "text")
      html += `<label><input type="checkbox" data-key="wrap" ${l.wrap ? "checked" : ""}> Wrap lines to layer width</label>`;
    if (["rect", "circle", "path", "line"].includes(l.type))
      html += `<div class="row">${input("Dash (px)", "dash", l.dash || "", "text", 'placeholder="10 8"')}${input("Dash offset", "dashOffset", l.dashOffset ?? 0)}</div>`;
    if (l.type === "icon")
      html += dropdown(
        "Material icon",
        "icon",
        l.icon,
        Object.keys(M.icons).sort(),
      );
    if (l.type === "image")
      html +=
        dropdown(
          "Image asset",
          "asset",
          l.asset,
          Object.entries(state.project.assets).map(([id, a]) => [id, a.name]),
        ) +
        dropdown("Image fit", "fit", l.fit || "contain", [
          "contain",
          "cover",
          "stretch",
        ]);
    if (l.type === "counter")
      html += `<div class="row">${input("From", "valueFrom", l.valueFrom || 0)}${input("To", "valueTo", l.valueTo ?? 100)}</div><div class="row">${input("Decimals", "decimals", l.decimals || 0, "number", 'min="0" max="6"')}${input("Suffix", "suffix", l.suffix || "", "text")}</div>${input("Prefix", "prefix", l.prefix || "", "text")}`;
    if (l.type === "chart")
      html += `<label>Values (comma separated)<input data-list="values" value="${esc(l.values.join(", "))}"></label><label>Labels (comma separated)<input data-list="labels" value="${esc((l.labels || []).join(", "))}"></label>${input("Axis maximum", "maxValue", l.maxValue || Math.max(...l.values, 1), "number", 'min="0.001"')}`;
    if (l.type === "path")
      html += `<label>SVG path commands<textarea data-key="d" rows="3">${esc(l.d)}</textarea></label>`;
    if (l.type === "line") {
      const choices = [
        ["", "Free endpoint"],
        ...scene()
          .layers.filter((n) => n.type !== "line" && !n.parentId)
          .map((n) => [n.id, n.name || n.id]),
      ];
      html +=
        dropdown("From layer", "from", l.from || "", choices) +
        dropdown("To layer", "to", l.to || "", choices) +
        `<div class="row">${dropdown("From side", "fromAnchor", l.fromAnchor || "right", ["left", "right", "top", "bottom", "center"])}${dropdown("To side", "toAnchor", l.toAnchor || "left", ["left", "right", "top", "bottom", "center"])}</div>` +
        dropdown("Connection style", "curve", l.curve || "straight", [
          "straight",
          "bezier",
          "step",
        ]) +
        `<div class="row">${input("End X", "x2", l.x2 ?? (l.x || 0) + (l.width || 180))}${input("End Y", "y2", l.y2 ?? (l.y || 0) + (l.height || 100))}</div>${input("Travelling particles", "particles", l.particles || 0, "number", 'min="0" max="20"')}<label><input type="checkbox" data-key="arrow" ${l.arrow ? "checked" : ""}> Arrowhead</label>`;
    }
    if (l.type === "video")
      html += dropdown("Fit", "fit", l.fit || "contain", ["contain", "cover", "stretch"]) +
        input("Source trim (s)", "trim", l.trim ?? 0, "number", 'min="0" step="0.1"') +
        input("Playback rate", "playbackRate", l.playbackRate ?? 1, "number", 'min="0.1" max="8" step="0.1"') +
        `<label><input data-key="loop" type="checkbox" ${l.loop ? "checked" : ""}> Loop source video</label><p class="micro">Video is composited silently. Add graphic layers above it.</p>`;
    if (l.type === "effect")
      html += dropdown("Effect", "effect", l.effect, M.EFFECTS) +
        input("Intensity", "intensity", l.intensity ?? 0.25, "number", 'min="0" max="1" step="0.05"') +
        input("Speed", "speed", l.speed ?? 0.5, "number", 'min="-10" max="10" step="0.1"') +
        input("Seed", "seed", l.seed ?? 1, "number", 'min="0" max="65535" step="1"');
    if (l.type === "scene3d") {
      html += `<h3>CAMERA &amp; LIGHT</h3>` +
        input("Camera distance", "cameraDistance", l.cameraDistance ?? 6, "number", 'min="2" max="30" step="0.1"') +
        input("Camera azimuth", "cameraAzimuth", l.cameraAzimuth ?? 25) +
        input("Camera elevation", "cameraElevation", l.cameraElevation ?? 15, "number", 'min="-85" max="85"') +
        input("Field of view", "fov", l.fov ?? 45, "number", 'min="15" max="100"') +
        input("Light intensity", "lightIntensity", l.lightIntensity ?? 3, "number", 'min="0" max="20" step="0.1"') +
        colour("Light", "lightColor", l.lightColor || "#ffffff") +
        `<label><input data-key="mirror" type="checkbox" ${l.mirror ? "checked" : ""}> Single planar mirror reflection</label><label><input data-key="ground" type="checkbox" ${l.ground !== false ? "checked" : ""}> Shadow-receiving ground</label><h3>PROCEDURAL OBJECTS</h3>`;
      l.objects.forEach((object, i) => {
        const sampled = M.sampleObject({ ...object, tracks: [] }, state.time, state.project.theme);
        const objectInput = (label, key, value, type = "number", extra = "") =>
          input(label, key, value, type, extra).replace('data-key=', `data-object="${i}" data-object-key=`);
        const objectDropdown = (label, key, value, values) =>
          dropdown(label, key, value, values).replace('data-key=', `data-object="${i}" data-object-key=`);
        html += `<details class="object-controls" ${i === 0 ? "open" : ""}><summary>${esc(object.id)}</summary>` +
          objectDropdown("Geometry", "geometry", object.geometry, M.GEOMETRIES) +
          objectDropdown("Material", "material", object.material || "standard", M.MATERIALS) +
          objectInput("Colour", "color", object.color || "$accent", "text") +
          Object.keys(M.OBJECT_RANGES).map((key) => objectInput(key, key, sampled[key], "number",
            `min="${M.OBJECT_RANGES[key][0]}" max="${M.OBJECT_RANGES[key][1]}" step="0.05"`)).join("") +
          objectInput("Rotation speed (rad/s)", "speed", object.speed ?? 0, "number", 'min="-10" max="10" step="0.1"') +
          objectInput("Seed", "seed", object.seed ?? 1, "number", 'min="0" max="65535"') +
          `<label>Animated property<select data-object-property="${i}">${options(Object.keys(M.OBJECT_RANGES), "rotationY")}</select></label>` +
          `<label>Value at playhead<input data-object-value="${i}" type="number" value="180" step="0.05"></label>` +
          `<button data-object-key-add="${i}">Add / update key at ${state.time.toFixed(2)}s</button>` +
          `<p class="micro">${(object.tracks || []).map((track) => `${esc(track.property)}: ${track.keyframes.length} keys`).join(" / ") || "No object keyframes"}</p>` +
          `<button data-object-tracks-clear="${i}">Clear object keyframes</button> <button data-object-remove="${i}" ${l.objects.length === 1 ? "disabled" : ""}>Remove object</button></details>`;
      });
      html += `<button id="object-add" ${l.objects.length === 40 ? "disabled" : ""}>Add 3D object</button>`;
    }
    html += `<h3>TRANSFORM</h3><div class="row">${input("X", "x", l.x || 0)}${input("Y", "y", l.y || 0)}</div><div class="row">${input("Width", "width", l.width ?? 180, "number", 'min="0"')}${input("Height", "height", l.height ?? 100, "number", 'min="0"')}</div><div class="row">${input("Rotation °", "rotation", l.rotation || 0)}${input("Scale", "scale", l.scale ?? 1, "number", 'min="0" step="0.05"')}</div>${dropdown(
      "Parent group",
      "parentId",
      l.parentId || "",
      [
        ["", "Stage (no parent)"],
        ...scene()
          .layers.filter((n) => n.type === "group" && n.id !== l.id)
          .map((n) => [n.id, n.name || n.id]),
      ],
    )}${["scene3d", "effect", "video"].includes(l.type) ? "" : dropdown(
      "Clip to shape",
      "clipTo",
      l.clipTo || "",
      [
        ["", "No clipping"],
        ...scene()
          .layers.filter((n) => M.CLIP_TYPES.includes(n.type) && n.id !== l.id)
          .map((n) => [n.id, n.name || n.id]),
      ],
    )}<label><input type="checkbox" data-key="hidden" ${l.hidden ? "checked" : ""}> Hide layer</label><h3>APPEARANCE</h3>${colour("Fill", "fill", l.fill || "$accent")}${colour("Stroke", "stroke", l.stroke || "none")}<div class="swatch-row">${Object.entries(
      state.project.theme,
    )
      .map(
        ([k, v]) =>
          `<button data-token="${k}" style="background:${v}" title="Use $${k} for fill"></button>`,
      )
      .join(
        "",
      )}</div><div class="row">${input("Stroke width", "strokeWidth", l.strokeWidth ?? 2, "number", 'min="0" max="100"')}${input("Corner radius", "radius", l.radius ?? 20, "number", 'min="0"')}</div>${input("Opacity", "opacity", l.opacity ?? 1, "number", 'min="0" max="1" step="0.05"')}<h3>MOTION</h3><div class="row">${input("Start (s)", "start", l.start || 0, "number", `min="0" max="${scene().duration}" step="0.1"`)}${input("End (s)", "end", l.end ?? scene().duration, "number", `min="0" max="${scene().duration}" step="0.1"`)}</div>${dropdown("Entrance", "enter", l.enter || "fade", ["none", "fade", "rise", "slide", "scale", "draw"])}<div class="row">${input("Entrance (s)", "enterDuration", l.enterDuration ?? 0.6, "number", 'min="0" step="0.1"')}${input("Exit fade (s)", "exitDuration", l.exitDuration || 0, "number", 'min="0" step="0.1"')}</div><h3>KEYFRAMES</h3><p class="field-help">Seek to a time, choose a property and value, then add a key. Times are relative to this scene.</p><div class="row"><label>Property<select id="kf-property">${options(["x", "y", "rotation", "scale", "opacity", "width", "height", "fill", "stroke", "progress"], "x")}</select></label><label>Value<input id="kf-value" value="${l.x || 0}"></label></div><div class="row"><label>At time (s)<input id="kf-time" type="number" min="0" max="${scene().duration}" step="0.1" value="${state.time.toFixed(2)}"></label><label>Easing<select id="kf-easing">${options(Object.keys(M.EASINGS), "easeInOut")}</select></label></div><button id="key-add" class="keyframe-action">＋ Add / update keyframe</button><div id="tracks">${(l.tracks || []).map((tr, i) => `<div class="track-item"><span>${esc(tr.property)} · ${tr.keyframes.length} keys ${tr.loop ? "↻" : ""}<br><small>${tr.keyframes.map((k) => k.time + "s").join(" · ")}</small></span><button data-track-loop="${i}" title="Toggle looping">↻</button><button data-track-remove="${i}" title="Remove track">×</button></div>`).join("")}</div><p class="micro">Edit individual keyframes in AI workspace → current JSON. Destination keyframes set the easing.</p>`;
    html += `<h3>SHADOW</h3>${input("Blur", "shadowBlur", l.shadowBlur ?? 0, "number", 'min="0" max="100"')}<div class="row">${input("Offset X", "shadowX", l.shadowX ?? 0)}${input("Offset Y", "shadowY", l.shadowY ?? 10)}</div>${colour("Shadow colour", "shadowColor", l.shadowColor || "#00000080")}`;
    host.innerHTML = html;
    $("kf-property").innerHTML = options(
      [...M.NUM_PROPS.filter((property) =>
        (!["intensity", "speed"].includes(property) || l.type === "effect") &&
        (!["cameraDistance", "cameraAzimuth", "cameraElevation", "fov", "lightIntensity"].includes(property) || l.type === "scene3d") &&
        (property !== "letterSpacing" || ["text", "counter"].includes(l.type)) &&
        (property !== "dashOffset" || ["rect", "circle", "path", "line"].includes(l.type))),
      "fill", "stroke"], "x");
    // Connectors stay in stage space; free-endpoint lines can ride on a group.
    if (["video", "scene3d", "effect"].includes(l.type) || (l.type === "line" && (l.from || l.to))) {
      host.querySelector('[data-key="parentId"]').disabled = true;
    }
    if (l.type === "scene3d") {
      $("object-add").onclick = () => change(() => currentLayer().objects.push({
        id: uid("object"), geometry: "sphere", material: "standard", color: "$secondary", x: 1.5,
      }));
      host.querySelectorAll("[data-object-key]").forEach((el) => {
        el.onchange = () => change(() => {
          currentLayer().objects[Number(el.dataset.object)][el.dataset.objectKey] =
            el.type === "number" ? Number(el.value) : el.value;
        });
      });
      host.querySelectorAll("[data-object-remove]").forEach((el) => {
        el.onclick = () => change(() => currentLayer().objects.splice(Number(el.dataset.objectRemove), 1));
      });
      host.querySelectorAll("[data-object-tracks-clear]").forEach((el) => {
        el.onclick = () => change(() => { delete currentLayer().objects[Number(el.dataset.objectTracksClear)].tracks; });
      });
      host.querySelectorAll("[data-object-key-add]").forEach((el) => {
        el.onclick = () => change(() => {
          const i = Number(el.dataset.objectKeyAdd);
          const object = currentLayer().objects[i];
          const property = host.querySelector(`[data-object-property="${i}"]`).value;
          const value = Number(host.querySelector(`[data-object-value="${i}"]`).value);
          object.tracks ??= [];
          let track = object.tracks.find((track) => track.property === property);
          if (!track) {
            track = { property, keyframes: [{
              time: state.time === 0 ? scene().duration : 0,
              value: M.sampleObject({ ...object, tracks: [] }, 0, state.project.theme)[property],
            }] };
            object.tracks.push(track);
          }
          track.keyframes = track.keyframes.filter((key) => key.time !== state.time);
          track.keyframes.push({ time: state.time, value, easing: "easeInOut" });
          track.keyframes.sort((a, b) => a.time - b.time);
        });
      });
    }
    host.querySelectorAll("[data-key]").forEach(
      (el) =>
        (el.onchange = () =>
          change(() => {
            const key = el.dataset.key;
            if (
              ["parentId", "from", "to", "clipTo", "dash"].includes(key) &&
              !el.value.trim()
            )
              delete currentLayer()[key];
            else
              currentLayer()[key] =
                el.type === "checkbox"
                  ? el.checked
                  : el.type === "number" || key === "fontWeight"
                    ? Number(el.value)
                    : el.value;
          })),
    );
    host
      .querySelectorAll("[data-colour]")
      .forEach(
        (el) =>
          (el.onchange = () =>
            change(() => (currentLayer()[el.dataset.colour] = el.value))),
      );
    host
      .querySelectorAll("[data-token]")
      .forEach(
        (el) =>
          (el.onclick = () =>
            change(() => (currentLayer().fill = "$" + el.dataset.token))),
      );
    host.querySelectorAll("[data-list]").forEach(
      (el) =>
        (el.onchange = () =>
          change(() => {
            currentLayer()[el.dataset.list] = el.value
              .split(",")
              .map((x) =>
                el.dataset.list === "values" ? Number(x.trim()) : x.trim(),
              );
          })),
    );
    host
      .querySelectorAll("[data-track-remove]")
      .forEach(
        (el) =>
          (el.onclick = () =>
            change(() =>
              currentLayer().tracks.splice(Number(el.dataset.trackRemove), 1),
            )),
      );
    host.querySelectorAll("[data-track-loop]").forEach(
      (el) =>
        (el.onclick = () =>
          change(() => {
            const tr = currentLayer().tracks[Number(el.dataset.trackLoop)];
            tr.loop = !tr.loop;
          })),
    );
    $("kf-property").onchange = () => {
      const k = $("kf-property").value;
      $("kf-value").value =
        M.sample(currentLayer(), state.time, scene(), state.project.theme)[k] ?? 0;
    };
    $("key-add").onclick = () =>
      change(() => {
        const prop = $("kf-property").value,
          at = Number($("kf-time").value),
          value = ["fill", "stroke"].includes(prop)
            ? $("kf-value").value
            : Number($("kf-value").value),
          ease = $("kf-easing").value,
          layer = currentLayer();
        layer.tracks ??= [];
        let tr = layer.tracks.find((t) => t.property === prop);
        if (!tr) {
          tr = { property: prop, keyframes: [] };
          layer.tracks.push(tr);
          const base =
            M.sample({ ...layer, tracks: [] }, 0, scene(), state.project.theme)[
              prop
            ] ?? 0;
          tr.keyframes.push({
            time: at === 0 ? scene().duration : 0,
            value: base,
            easing: "linear",
          });
        }
        tr.keyframes = tr.keyframes.filter((k) => k.time !== at);
        tr.keyframes.push({ time: at, value, easing: ease });
        tr.keyframes.sort((a, b) => a.time - b.time);
      });
  }
  function renderSceneInspector() {
    const s = scene(),
      bg = s.background,
      host = $("scene-inspector");
    host.innerHTML = `<h2>Scene &amp; palette</h2><p class="micro">Theme tokens update linked elements across every scene.</p><h3>PROJECT</h3><div class="row">${input("Width", "width", state.project.width, "number", 'min="256" max="4096"')}${input("Height", "height", state.project.height, "number", 'min="256" max="4096"')}</div>${input("Frame rate", "fps", state.project.fps, "number", 'min="1" max="60"')}${input("Scene duration (s)", "duration", s.duration, "number", 'min="0.1" max="600" step="0.1"')}<p class="micro">Changing canvas size does not rescale layers. Shortening a scene trims out-of-range keys and layer timings.</p><h3>BACKGROUND</h3>${dropdown("Style", "bg-type", bg.type, ["solid", "linear", "radial", "transparent"])}${colour("Background", "bg-color", bg.color || "$background")}${colour("Gradient end", "bg-color2", bg.color2 || "$surface")}${input("Gradient angle °", "bg-angle", bg.angle ?? 45)}<label><input type="checkbox" data-key="bg-grid" ${bg.grid ? "checked" : ""}> Technical grid</label><div class="row">${input("Grid size", "bg-gridSize", bg.gridSize || 60, "number", 'min="10" max="400"')}${input("Grid opacity", "bg-gridOpacity", bg.gridOpacity ?? 0.1, "number", 'min="0" max="1" step="0.01"')}</div><h3>COLOUR THEMES</h3><div class="theme-buttons">${Object.keys(
      M.THEMES,
    )
      .map((k) => `<button data-theme="${k}">${esc(k)}</button>`)
      .join("")}</div><h3>CUSTOM PALETTE</h3>${Object.entries(state.project.theme)
      .map(([k, v]) => colour(k, "theme-" + k, v))
      .join(
        "",
      )}<p class="field-help">Use $accent, $secondary, $text and other palette tokens on layers to keep them linked. A custom hex colour overrides the theme.</p>`;
    function edit(key, value) {
      change(() => {
        if (key.startsWith("bg-")) s.background[key.slice(3)] = value;
        else if (key.startsWith("theme-")) state.project.theme[key.slice(6)] = value;
        else if (key === "duration") {
          s.duration = value;
          for (const l of s.layers) {
            if (l.start > value) l.start = value;
            if (l.end > value) l.end = value;
            for (const target of [l, ...(l.objects || [])]) {
              for (const tr of target.tracks || []) {
                tr.keyframes = tr.keyframes.filter((k) => k.time <= value);
                if (tr.keyframes.length === 1 && tr.keyframes[0].time < value)
                  tr.keyframes.push({ time: value, value: tr.keyframes[0].value });
              }
              if (target.tracks)
                target.tracks = target.tracks.filter((tr) => tr.keyframes.length > 1);
            }
          }
        } else state.project[key] = value;
      });
    }
    host
      .querySelectorAll("[data-key]")
      .forEach(
        (el) =>
          (el.onchange = () =>
            edit(
              el.dataset.key,
              el.type === "checkbox"
                ? el.checked
                : el.type === "number"
                  ? Number(el.value)
                  : el.value,
            )),
      );
    host
      .querySelectorAll("[data-colour]")
      .forEach((el) => (el.onchange = () => edit(el.dataset.colour, el.value)));
    host
      .querySelectorAll("[data-theme]")
      .forEach(
        (el) =>
          (el.onclick = () =>
            change(
              () => (state.project.theme = M.clone(M.THEMES[el.dataset.theme])),
            )),
      );
  }

  Object.assign(Studio, { options, renderInspector, renderSceneInspector });
})();
