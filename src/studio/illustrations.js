/* Motion Forge studio: illustration depth, placement plans and the local library. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const {
    state, uid, imageFrom, scene, change, toast, $, UNDRAW_CREDIT, importImage, UNDRAW_ACCENT,
    importOptions,
  } = Studio;

  // Builds an illustration with layered depth: a breathing ground shadow plus a floating, drop-shadowed image.
  // The image is fitted inside box (bottom-centred). Background placements skip shadows and float.
  const ENTER_STYLES = ["none", "fade", "rise", "slide", "scale"];
  // Builds an illustration with depth. opts: start, end, opacity, back (faded plate), distant (no shadows,
  // slow parallax), motion ("float" | "sway" | "drift" | "none"), drift (px over the scene), enter.
  function depthLayers(assetId, name, img, box, duration, opts = {}) {
    const k = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight),
      w = Math.max(1, Math.round(img.naturalWidth * k)),
      h = Math.max(1, Math.round(img.naturalHeight * k)),
      x = Math.round(box.x + (box.width - w) / 2),
      y = Math.round(box.y + box.height - h),
      d = duration,
      start = opts.start || 0,
      back = opts.back === true,
      distant = opts.distant === true,
      motion = opts.motion || (back || distant ? "drift" : "float"),
      drift = Number.isFinite(opts.drift) ? opts.drift : back ? 36 : distant ? 22 : 18,
      lift = Math.max(6, Math.round(h * 0.035)),
      imageId = uid("illustration");
    const image = {
      id: imageId,
      type: "image",
      name,
      asset: assetId,
      fit: "contain",
      radius: 0,
      x,
      y,
      width: w,
      height: h,
      start,
      opacity: opts.opacity ?? 1,
      enter: ENTER_STYLES.includes(opts.enter) ? opts.enter : back || distant ? "fade" : "rise",
      enterDuration: back ? 1.2 : distant ? 1 : 0.9,
    };
    if (Number.isFinite(opts.end) && opts.end > start) {
      image.end = Math.min(d, opts.end);
      image.exitDuration = 0.6;
    }
    const ease = (time, value) => ({ time, value, easing: "easeInOut" });
    if (motion === "drift")
      image.tracks = [{ property: "x", keyframes: [{ time: 0, value: x - drift / 2 }, { time: d, value: x + drift / 2, easing: "linear" }] }];
    else if (motion === "sway")
      image.tracks = [{ property: "rotation", keyframes: [{ time: 0, value: -1.6 }, ease(d / 2, 1.6), ease(d, -1.6)] }];
    else if (motion === "float")
      image.tracks = [{ property: "y", keyframes: [{ time: 0, value: y }, ease(d / 2, y - lift), ease(d, y)] }];
    if (back || distant) return { imageId, layers: [image] };
    Object.assign(image, {
      shadowBlur: 28,
      shadowX: 0,
      shadowY: 18,
      shadowColor: "#00000040",
    });
    const ground = {
      id: uid("ground"),
      type: "circle",
      name: `${name} ground shadow`,
      x: Math.round(x + w * 0.15),
      y: y + h - Math.round(h * 0.03),
      width: Math.round(w * 0.7),
      height: Math.max(10, Math.round(h * 0.07)),
      fill: "#0000002e",
      opacity: 0.9,
      start,
      enter: "fade",
      enterDuration: 0.8,
      tracks: motion === "float" ? [
        {
          property: "scale",
          keyframes: [
            { time: 0, value: 1 },
            { time: d / 2, value: 0.86, easing: "easeInOut" },
            { time: d, value: 1, easing: "easeInOut" },
          ],
        },
      ] : [],
    };
    if (image.end) Object.assign(ground, { end: image.end, exitDuration: image.exitDuration });
    return { imageId, layers: [ground, image] };
  }
  async function addWithDepth(id) {
    const a = state.project.assets[id];
    if (!a || !a.src.startsWith("data:image/")) return false;
    const img = await imageFrom(a.src),
      side = Math.min(state.project.width * 0.42, state.project.height * 0.62),
      box = {
        x: state.project.width * 0.62 - side / 2,
        y: state.project.height * 0.48 - side / 2,
        width: side,
        height: side,
      },
      built = depthLayers(id, a.name, img, box, scene().duration);
    const ok = change(() => {
      scene().layers.push(...built.layers);
      state.selected = built.imageId;
    });
    if (ok) toast(`Added ${a.name} with depth: float, drop shadow and ground shadow.`);
    return ok;
  }
  // Applies a placement plan of local illustrations (filenames only) to the open project in one undoable step.
  // Placements: {scene, file, x, y, width, height, start?, end?, opacity?, layer?: "front"|"mid"|"back",
  // index?, distant?, motion?, drift?, enter?}. "front" (default) appends unless an index is given;
  // "mid" keeps full depth styling at a given index; "back" is a faded plate at a given index.
  async function applyIllustrationPlan(plan) {
    if (!Array.isArray(plan)) return 0;
    // Plans may come from an LLM: drop malformed placements before touching the project.
    plan = plan.filter((p) => p && typeof p === "object" && typeof p.file === "string" && typeof p.scene === "string" &&
      [p.x, p.y, p.width, p.height].every(Number.isFinite) && p.width > 0 && p.height > 0 &&
      (p.index === undefined || Number.isInteger(p.index)));
    if (!plan.length) return 0;
    const key = (lib, file) => `${lib || "undraw"}/${file}`,
      available = new Set(state.localIllustrations.map((e) => key(e.library, e.file))),
      imported = new Map(),
      prepared = [];
    for (const p of plan) {
      const k = key(p.library, p.file);
      if (!available.has(k) || !state.project.scenes.some((s) => s.id === p.scene)) continue;
      try {
        if (!imported.has(k)) {
          // Size each file for its largest placement at 4K (3840 px wide output).
          const side = Math.max(...plan.filter((q) => key(q.library, q.file) === k).map((q) => Math.max(q.width, q.height)));
          const asset = await localIllustrationAsset(
            { library: p.library || "undraw", file: p.file },
            { recolor: true, rasterSide: Math.ceil((side * 3840) / (state.project.width || 1600) / 128) * 128 },
          );
          imported.set(k, { asset, img: await imageFrom(asset.src), id: uid("asset") });
        }
        prepared.push({ p, ...imported.get(k) });
      } catch (e) {
        console.warn(`Skipped ${p.file}: ${e.message}`);
      }
    }
    if (!prepared.length) return 0;
    // Insert from the highest index down so earlier placements keep their planned positions.
    prepared.sort((a, b) => (b.p.index ?? 1e9) - (a.p.index ?? 1e9));
    const ok = change(() => {
      for (const { p, asset, img, id } of prepared) {
        const s = state.project.scenes.find((x) => x.id === p.scene);
        state.project.assets[id] = asset;
        const built = depthLayers(id, asset.name, img, p, s.duration, {
          start: p.start,
          end: p.end,
          opacity: p.opacity,
          back: p.layer === "back",
          distant: p.distant === true,
          motion: p.motion,
          drift: p.drift,
          enter: p.enter,
        });
        const at = Math.max(0, Math.min(s.layers.length, p.index ?? s.layers.length));
        s.layers.splice(at, 0, ...built.layers);
      }
    });
    return ok ? prepared.length : 0;
  }
  $("image-source").onchange = () =>
    ($("undraw-options").hidden = $("image-source").value !== "undraw");
  // Optional local folders of the user's own downloads; absent in a clean checkout and never committed.
  const LOCAL_LIBRARIES = {
    undraw: {
      dir: "assets/undraw-local/",
      label: "unDraw",
      credit: UNDRAW_CREDIT,
      source: "https://undraw.co/illustrations",
      recolor: true,
    },
  };
  const IMAGE_TYPES = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
  state.localIllustrations = [];
  function illustrationLabel(file) {
    return window.MotionDirector.label(file);
  }
  const localUrl = (e) => LOCAL_LIBRARIES[e.library].dir + encodeURIComponent(e.file);
  async function localIllustrationAsset(entry, { recolor, rasterSide } = {}) {
    const lib = LOCAL_LIBRARIES[entry.library];
    if (!lib) throw new Error(`Unknown illustration library ${entry.library}.`);
    const res = await fetch(localUrl(entry));
    if (!res.ok) throw new Error(`${entry.file} is missing. Run npm run index:illustrations.`);
    const type = IMAGE_TYPES[entry.file.split(".").pop().toLowerCase()],
      asset = await importImage(new File([await res.blob()], entry.file, { type }), {
        recolor: lib.recolor && recolor ? { from: UNDRAW_ACCENT, to: state.project.theme.accent } : null,
        credit: lib.credit,
        source: lib.source,
        rasterSide,
      });
    asset.name = illustrationLabel(entry.file);
    return asset;
  }
  function renderLocalIllustrations() {
    const host = $("local-illustration-grid"),
      q = $("local-illustration-search").value.trim().toLowerCase(),
      only = $("local-illustration-library").value,
      hits = state.localIllustrations.filter(
        (e) => (only === "all" || e.library === only) && illustrationLabel(e.file).toLowerCase().includes(q),
      );
    host.replaceChildren();
    for (const entry of hits.slice(0, 60)) {
      const b = document.createElement("button"),
        img = document.createElement("img"),
        label = illustrationLabel(entry.file);
      img.src = localUrl(entry);
      img.alt = label;
      img.loading = "lazy";
      b.title = `${label} (${LOCAL_LIBRARIES[entry.library].label}) — add with depth`;
      b.dataset.file = entry.file;
      b.dataset.library = entry.library;
      b.append(img);
      b.onclick = () => addLocalIllustration(entry).catch((e) => toast(e.message));
      host.append(b);
    }
    $("local-illustration-count").textContent =
      hits.length > 60 ? `60 of ${hits.length}` : hits.length;
  }
  async function addLocalIllustration(entry) {
    if (typeof entry === "string") entry = { library: "undraw", file: entry };
    const asset = await localIllustrationAsset(entry, { recolor: $("undraw-recolor").checked }),
      id = uid("asset");
    if (!change(() => (state.project.assets[id] = asset))) return false;
    return addWithDepth(id);
  }
  async function loadLocalIllustrations() {
    const found = [];
    // Browsers block reading folders from a page opened as a file, so only ask when the studio is served (scripts/serve.cjs).
    const libraries = location.protocol === "file:" ? [] : Object.entries(LOCAL_LIBRARIES);
    for (const [library, lib] of libraries) {
      try {
        const res = await fetch(lib.dir + "index.json", { cache: "no-store" });
        const list = res.ok ? await res.json() : [];
        if (Array.isArray(list))
          for (const f of list)
            if (typeof f === "string" && /^[\w .()-]+\.(svg|png|jpe?g|webp)$/i.test(f)) found.push({ library, file: f });
      } catch {
        // Folder absent: nothing to list for this library.
      }
    }
    state.localIllustrations = found;
    const libs = new Set(found.map((e) => e.library)),
      select = $("local-illustration-library");
    for (const o of select.options) o.hidden = o.value !== "all" && !libs.has(o.value);
    if (select.selectedOptions[0]?.hidden) select.value = "all";
    select.hidden = libs.size < 2;
    $("local-illustrations").hidden = !found.length;
    if (found.length) renderLocalIllustrations();
    return found.length;
  }
  $("local-illustration-search").oninput = renderLocalIllustrations;
  $("local-illustration-library").onchange = renderLocalIllustrations;
  loadLocalIllustrations();
  $("image-upload").onchange = async (e) => {
    const opts = importOptions();
    for (const file of e.target.files) {
      try {
        const asset = await importImage(file, opts),
          id = uid("asset");
        if (change(() => (state.project.assets[id] = asset)))
          toast(`Added ${file.name}. Click Add or Depth in your asset library.`);
      } catch (err) {
        toast(`${file.name}: ${err.message}`);
      }
    }
    e.target.value = "";
  };

  Object.assign(Studio, {
    addWithDepth, applyIllustrationPlan, illustrationLabel, addLocalIllustration, loadLocalIllustrations,
  });
})();
