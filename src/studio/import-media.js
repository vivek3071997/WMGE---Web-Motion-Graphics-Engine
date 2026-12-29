/* Motion Forge studio: imports images, SVG and video. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, $, uid, change, addLayer, toast } = Studio;

  async function imageFrom(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Unable to decode this image."));
      img.src = src;
    });
  }
  async function dataURI(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error("Could not read image."));
      r.readAsDataURL(file);
    });
  }
  const UNDRAW_ACCENT = "#6c63ff";
  const UNDRAW_CREDIT = "Illustration from unDraw (https://undraw.co), used under the unDraw License";
  // SVG imports use a deliberately small allowlist and are rasterised once, never inserted into the DOM.
  // options.recolor = {from, to} swaps one exact hex colour (e.g. unDraw's accent) before rasterising.
  async function importImage(file, options = {}) {
    if (file.size > 10000000)
      throw new Error(`${file.name}: maximum image size is 10 MB.`);
    let src;
    if (
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg")
    ) {
      const raw = await file.text();
      if (raw.length > 2000000 || /<!DOCTYPE|<!ENTITY/i.test(raw))
        throw new Error(
          "SVG too large or contains a document type. Export a PNG instead.",
        );
      const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
      if (
        doc.querySelector("parsererror") ||
        doc.documentElement.localName !== "svg"
      )
        throw new Error("Invalid SVG.");
      const tags = new Set([
        "svg",
        "g",
        "path",
        "rect",
        "circle",
        "ellipse",
        "line",
        "polyline",
        "polygon",
        "defs",
        "linearGradient",
        "radialGradient",
        "stop",
        "clipPath",
        "title",
        "desc",
      ]);
      const attrs = new Set([
        "xmlns",
        "width",
        "height",
        "viewBox",
        "x",
        "y",
        "x1",
        "y1",
        "x2",
        "y2",
        "cx",
        "cy",
        "r",
        "rx",
        "ry",
        "d",
        "points",
        "fill",
        "stroke",
        "stroke-width",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "stroke-dasharray",
        "stroke-dashoffset",
        "fill-rule",
        "clip-rule",
        "opacity",
        "fill-opacity",
        "stroke-opacity",
        "transform",
        "id",
        "gradientUnits",
        "gradientTransform",
        "offset",
        "stop-color",
        "stop-opacity",
        "clip-path",
        "preserveAspectRatio",
        "href",
      ]);
      // Inline style declarations commonly emitted by illustration tools; converted to attributes.
      const styleProps = new Set([
        "fill",
        "stroke",
        "stroke-width",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "fill-rule",
        "clip-rule",
        "opacity",
        "fill-opacity",
        "stroke-opacity",
        "stop-color",
        "stop-opacity",
      ]);
      const declarations = (text) => {
        const out = [];
        for (const decl of text.split(";")) {
          if (!decl.trim()) continue;
          const i = decl.indexOf(":"),
            prop = decl.slice(0, i).trim().toLowerCase(),
            value = decl.slice(i + 1).trim();
          if (i < 1 || ["isolation", "mix-blend-mode"].includes(prop)) continue;
          if (
            !styleProps.has(prop) ||
            /[<>"'\\]/.test(value) ||
            (/url\(/i.test(value) && !/^url\(#[a-zA-Z][\w-]*\)$/.test(value))
          )
            throw new Error(
              `Unsupported SVG style ${prop || decl.trim()}. Export a flattened PNG instead.`,
            );
          out.push([prop, value]);
        }
        return out;
      };
      // Simple ".class { fill: … }" rules from illustration tools become attributes; other CSS is rejected.
      const classRules = new Map();
      for (const st of [...doc.querySelectorAll("style")]) {
        const css = st.textContent.replace(/\/\*[\s\S]*?\*\//g, ""),
          rule = /([^{}]+)\{([^{}]*)\}/g;
        if (css.replace(rule, "").trim())
          throw new Error("Unsupported SVG style block. Export a flattened PNG instead.");
        for (const m of css.matchAll(rule)) {
          const selectors = m[1].split(",").map((s) => s.trim());
          if (!selectors.every((s) => /^\.[A-Za-z_][\w-]*$/.test(s)))
            throw new Error(
              `Unsupported SVG style selector ${m[1].trim()}. Export a flattened PNG instead.`,
            );
          const decls = declarations(m[2]);
          for (const s of selectors)
            classRules.set(s.slice(1), [...(classRules.get(s.slice(1)) || []), ...decls]);
        }
        st.remove();
      }
      if (classRules.size)
        for (const el of doc.querySelectorAll("[class]"))
          for (const c of el.getAttribute("class").trim().split(/\s+/))
            for (const [prop, value] of classRules.get(c) || []) el.setAttribute(prop, value);
      const recolor =
        options.recolor &&
        /^#[\da-f]{6}$/i.test(options.recolor.from) &&
        /^#[\da-f]{6}$/i.test(options.recolor.to)
          ? {
              from: options.recolor.from.toLowerCase(),
              to: options.recolor.to.toLowerCase(),
            }
          : null;
      for (const el of doc.querySelectorAll("*")) {
        if (!tags.has(el.localName))
          throw new Error(
            `SVG ${el.localName} is unsupported. Convert text to paths and export a simple SVG or PNG.`,
          );
        for (const a of [...el.attributes]) {
          // Inert metadata from design tools (data-name="Layer 1", xlink namespace, class names, unDraw role/artist/source).
          if (
            a.name.startsWith("data-") ||
            ["xmlns:xlink", "xml:space", "class", "isolation", "version", "role", "artist", "source"].includes(a.name)
          ) {
            el.removeAttribute(a.name);
            continue;
          }
          // Gradient inheritance: only same-document fragment references are kept.
          if (a.name === "xlink:href" || a.name === "href") {
            el.removeAttribute(a.name);
            if (el.localName !== "linearGradient" && el.localName !== "radialGradient")
              throw new Error(`Unsupported SVG link on ${el.localName}. Export a flattened PNG instead.`);
            if (!/^#[a-zA-Z][\w-]*$/.test(a.value))
              throw new Error("SVG gradients may only reference gradients in the same file.");
            el.setAttribute("href", a.value);
            continue;
          }
          if (a.name === "style") {
            el.removeAttribute("style");
            for (const [prop, value] of declarations(a.value)) el.setAttribute(prop, value);
          }
        }
        for (const a of [...el.attributes]) {
          if (
            recolor &&
            ["fill", "stroke", "stop-color"].includes(a.name) &&
            a.value.trim().toLowerCase() === recolor.from
          )
            el.setAttribute(a.name, recolor.to);
          if (
            !attrs.has(a.name) ||
            (/javascript:|data:|https?:|\/\//i.test(a.value) &&
              a.name !== "xmlns") ||
            (/url\(/i.test(a.value) &&
              !/^url\(#[a-zA-Z][\w-]*\)$/.test(a.value))
          )
            throw new Error(
              `Unsupported SVG attribute ${a.name}. Export a flattened PNG instead.`,
            );
        }
      }
      const svg = doc.documentElement,
        vb = (svg.getAttribute("viewBox") || "")
          .trim()
          .split(/[ ,]+/)
          .map(Number);
      let w = parseFloat(svg.getAttribute("width")),
        h = parseFloat(svg.getAttribute("height"));
      if (!w || !h) {
        if (
          vb.length !== 4 ||
          !vb.every(Number.isFinite) ||
          vb[2] <= 0 ||
          vb[3] <= 0
        )
          throw new Error("SVG needs a valid width/height or viewBox.");
        w = vb[2];
        h = vb[3];
      }
      // Vectors are resolution-independent: rasterise at a 2048 px long side for crisp 1080p/4K export,
      // or at options.rasterSide (256-2048) when the caller knows the placement is small.
      const side = Number.isFinite(options.rasterSide)
          ? Math.max(256, Math.min(2048, Math.round(options.rasterSide)))
          : 2048,
        scale = side / Math.max(w, h);
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      const safe = new XMLSerializer().serializeToString(svg),
        url = URL.createObjectURL(new Blob([safe], { type: "image/svg+xml" }));
      try {
        const img = await imageFrom(url),
          canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        src = canvas.toDataURL("image/png");
      } finally {
        URL.revokeObjectURL(url);
      }
    } else {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
        throw new Error("Use PNG, JPEG, WebP or a simple SVG.");
      src = await dataURI(file);
    }
    const img = await imageFrom(src);
    if (
      img.naturalWidth > 8192 ||
      img.naturalHeight > 8192 ||
      img.naturalWidth * img.naturalHeight > 32000000
    )
      throw new Error(
        "Resize the image to at most 8192 px per side and 32 megapixels.",
      );
    const asset = { name: file.name, src };
    if (options.credit) asset.credit = String(options.credit).slice(0, 1000);
    if (options.source) asset.source = String(options.source).slice(0, 2048);
    return asset;
  }
  function importOptions() {
    if ($("image-source").value !== "undraw") return {};
    return {
      recolor: $("undraw-recolor").checked
        ? { from: UNDRAW_ACCENT, to: state.project.theme.accent }
        : null,
      credit: UNDRAW_CREDIT,
      source: "https://undraw.co/illustrations",
    };
  }
  async function importVideo(file) {
    if (file.size > 100000000) throw new Error("Maximum video size is 100 MB.");
    const mime = /\.webm$/i.test(file.name) ? "video/webm" :
      /\.mp4$/i.test(file.name) ? "video/mp4" : file.type;
    if (!["video/mp4", "video/webm"].includes(mime))
      throw new Error("Use an MP4 or WebM video.");
    const src = await dataURI(new Blob([file], { type: mime }));
    const probe = document.createElement("video");
    probe.muted = true;
    const url = URL.createObjectURL(file);
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Timed out reading video.")), 15000);
        probe.onloadeddata = () => { clearTimeout(timer); resolve(); };
        probe.onerror = () => { clearTimeout(timer); reject(new Error("The browser could not decode this video. Convert it to H.264 MP4 or VP9 WebM.")); };
        probe.src = url;
      });
      if (!Number.isFinite(probe.duration) || probe.duration <= 0 ||
          probe.videoWidth > 8192 || probe.videoHeight > 8192)
        throw new Error("Use a finite-duration video up to 8192 pixels per side.");
      return { name: file.name, src };
    } finally { probe.removeAttribute("src"); probe.load(); URL.revokeObjectURL(url); }
  }
  $("video-upload").onchange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const asset = await importVideo(file), id = uid("video");
        if (change(() => { state.project.assets[id] = asset; }) &&
            addLayer("video", { asset: id, name: asset.name }))
          toast("Video added behind your graphics. Export JSON to save large media.");
      } catch (error) { toast(error.message); }
    }
    e.target.value = "";
  };

  Object.assign(Studio, { imageFrom, UNDRAW_ACCENT, UNDRAW_CREDIT, importImage, importOptions, importVideo });
})();
