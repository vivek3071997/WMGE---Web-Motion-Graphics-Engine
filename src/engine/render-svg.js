/* Motion Forge engine: draws one frame of a 2D scene as SVG. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("../generated/icons.js"),
      require("../generated/elements.js"),
      require("./constants.js"),
      require("./values.js"),
      require("./sample.js"),
      require("./geometry.js"),
      require("./text.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["engine/render-svg"] = factory(
      root.MotionIcons,
      root.MotionElements,
      parts["engine/constants"],
      parts["engine/values"],
      parts["engine/sample"],
      parts["engine/geometry"],
      parts["engine/text"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (icons, elements, { CLIP_TYPES }, { clamp, color, num, round, esc }, { sample }, { matrix, mul, point, invert }, { FONT_STACKS, wrapText }) {
  function renderSVG(project, sceneId, t, options = {}) {
    const p = project,
      s = p.scenes.find((s) => s.id === sceneId) || p.scenes[0],
      theme = p.theme;
    if (!options.placeholders && !options.hitOnly && s.layers.some((l) => ["scene3d", "effect", "video"].includes(l.type)))
      throw new Error("This scene contains WebGL/video layers. Use PNG/video export instead of SVG.");
    t = clamp(t, 0, s.duration);
    const layers = s.layers.map((l) => sample(l, t, s, theme)),
      map = new Map(layers.map((l) => [l.id, l])),
      matrices = new Map();
    function world(l) {
      if (matrices.has(l.id)) return matrices.get(l.id);
      let m = matrix(l);
      if (l.parentId && map.has(l.parentId))
        m = mul(world(map.get(l.parentId)), m);
      matrices.set(l.id, m);
      return m;
    }
    function anchor(id, side) {
      const l = map.get(id),
        m = world(l);
      const coords = {
        left: [0, l.height / 2],
        right: [l.width, l.height / 2],
        top: [l.width / 2, 0],
        bottom: [l.width / 2, l.height],
        center: [l.width / 2, l.height / 2],
      };
      return point(m, ...(coords[side] || coords.center));
    }
    const defs = [];
    let body = "";
    const bg = s.background;
    if (bg.type !== "transparent" && options.background !== false && !options.hitOnly) {
      let fill = color(bg.color || "$background", theme);
      if (["linear", "radial"].includes(bg.type)) {
        const c2 = color(bg.color2 || "$surface", theme);
        if (bg.type === "linear") {
          const a = ((bg.angle ?? 45) * Math.PI) / 180;
          defs.push(
            `<linearGradient id="mf-bg" x1="${50 - Math.cos(a) * 50}%" y1="${50 - Math.sin(a) * 50}%" x2="${50 + Math.cos(a) * 50}%" y2="${50 + Math.sin(a) * 50}%"><stop stop-color="${fill}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`,
          );
        } else
          defs.push(
            `<radialGradient id="mf-bg" cx="65%" cy="25%" r="90%"><stop stop-color="${c2}"/><stop offset="1" stop-color="${fill}"/></radialGradient>`,
          );
        fill = "url(#mf-bg)";
      }
      body += `<rect width="${p.width}" height="${p.height}" fill="${fill}"/>`;
    }
    if (bg.grid && options.background !== false && !options.hitOnly) {
      const size = bg.gridSize || 60;
      defs.push(
        `<pattern id="mf-grid" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M ${size} 0 H 0 V ${size}" fill="none" stroke="${theme.muted}" stroke-width="1"/></pattern>`,
      );
      body += `<rect width="100%" height="100%" fill="url(#mf-grid)" opacity="${bg.gridOpacity ?? 0.1}"/>`;
    }
    function textSVG(l, txt) {
      const fs = l.fontSize || 40,
        a = l.align || "left",
        ls = num(l.letterSpacing),
        family = FONT_STACKS[l.fontFamily] ? l.fontFamily : "sans",
        // SVG adds letter-spacing after every glyph, the last included; shift so alignment stays optical.
        x = (a === "center" ? l.width / 2 : a === "right" ? l.width : 0) +
          (a === "center" ? ls / 2 : a === "right" ? ls : 0);
      const lines = l.wrap && l.width > 0
        ? wrapText(txt, l.width, fs, family, l.fontWeight || 500, ls)
        : String(txt).split("\n");
      return `<text x="${x}" y="${fs}" font-family="${FONT_STACKS[family]}" font-size="${fs}" font-weight="${l.fontWeight || 500}"${ls ? ` letter-spacing="${round(ls)}"` : ""} text-anchor="${{ left: "start", center: "middle", right: "end" }[a]}">${lines
        .map(
          (line, i) =>
            `<tspan x="${x}" dy="${i ? fs * (l.lineHeight || 1.2) : 0}">${esc(line)}</tspan>`,
        )
        .join("")}</text>`;
    }
    function shadowFilter(l) {
      if (!l.shadowBlur || options.hitOnly) return "";
      const shadowId = `mf-shadow-${l.id}`;
      defs.push(`<filter id="${shadowId}" x="-100%" y="-100%" width="300%" height="300%"><feDropShadow dx="${l.shadowX ?? 0}" dy="${l.shadowY ?? 10}" stdDeviation="${l.shadowBlur / 2}" flood-color="${color(l.shadowColor || "#00000080", theme)}"/></filter>`);
      return ` filter="url(#${shadowId})"`;
    }
    // Pixel dashes (layer units, so they follow the layer's own scale like strokeWidth).
    const dashAttrs = (l) =>
      l.dash ? ` stroke-dasharray="${esc(l.dash.trim())}" stroke-dashoffset="${round(num(l.dashOffset))}"` : "";
    // "draw" entrance for dashed strokes: reveal through a mask so the dash pattern stays in pixels.
    function drawMask(l, d, width) {
      const id = `mf-draw-${l.id}`;
      defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${round(width)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${round(1 - clamp(l.progress))}"/></mask>`);
      return ` mask="url(#${id})"`;
    }
    // The outline of a rect, circle or path layer, placed in the coordinate space given by m.
    function clipShape(target, m) {
      const tf = ` transform="matrix(${m.map(round).join(" ")})"`;
      if (target.type === "rect")
        return `<rect width="${target.width}" height="${target.height}" rx="${target.radius ?? 20}"${tf}/>`;
      if (target.type === "circle")
        return `<ellipse cx="${target.width / 2}" cy="${target.height / 2}" rx="${target.width / 2}" ry="${target.height / 2}"${tf}/>`;
      return `<path d="${esc(target.d)}"${tf}/>`;
    }
    // clipTo: wrap the layer in a clip path made from another layer's current (keyframed) shape.
    function draw(l) {
      const out = drawLayer(l);
      if (!l.clipTo || options.hitOnly) return out;
      const target = map.get(l.clipTo);
      if (!target || !CLIP_TYPES.includes(target.type)) return out;
      const id = `mf-clipto-${l.id}`,
        inv = invert(l.parentId && map.has(l.parentId) ? world(map.get(l.parentId)) : [1, 0, 0, 1, 0, 0]);
      defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse">${inv ? clipShape(target, mul(inv, world(target))) : ""}</clipPath>`);
      return `<g clip-path="url(#${id})">${out}</g>`;
    }
    function drawLayer(l) {
      let content = "",
        fill = color(l.fill, theme),
        stroke = color(l.stroke, theme),
        r = l.radius ?? 20;
      if (l.type === "rect")
        content = `<rect width="${l.width}" height="${l.height}" rx="${r}"${dashAttrs(l)}/>`;
      if (l.type === "circle")
        content = `<ellipse cx="${l.width / 2}" cy="${l.height / 2}" rx="${l.width / 2}" ry="${l.height / 2}"${dashAttrs(l)}/>`;
      if (l.type === "text") content = textSVG(l, l.text);
      if (l.type === "counter") {
        const v =
          num(l.valueFrom) +
          (num(l.valueTo, 100) - num(l.valueFrom)) * clamp(l.progress);
        content = textSVG(
          l,
          `${l.prefix || ""}${v.toFixed(Math.floor(l.decimals || 0))}${l.suffix || ""}`,
        );
      }
      if (l.type === "icon") {
        const side = Math.min(l.width, l.height);
        content = `<g transform="translate(${(l.width - side) / 2} ${(l.height - side) / 2}) scale(${side / 24})">${icons[l.icon] || ""}</g>`;
      }
      if (l.type === "symbol") {
        const side = Math.min(l.width, l.height);
        content = `<g transform="translate(${(l.width - side) / 2} ${(l.height - side) / 2}) scale(${side / 24})" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${elements[l.symbol] || ""}</g>`;
      }
      if (l.type === "image") {
        const asset = p.assets[l.asset];
        if (asset) {
          const clip = `mf-clip-${l.id}`;
          defs.push(
            `<clipPath id="${clip}"><rect width="${l.width}" height="${l.height}" rx="${r}"/></clipPath>`,
          );
          content = `<image href="${esc(asset.src)}" width="${l.width}" height="${l.height}" preserveAspectRatio="${l.fit === "stretch" ? "none" : l.fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"}" clip-path="url(#${clip})"/>`;
        }
      }
      if (l.type === "path") {
        if (!l.dash)
          content = `<path d="${esc(l.d)}" pathLength="1" ${l.enter === "draw" ? `stroke-dasharray="1" stroke-dashoffset="${1 - clamp(l.progress)}"` : ""}/>`;
        else if (l.enter === "draw")
          content = `<path d="${esc(l.d)}" stroke="none"/><path d="${esc(l.d)}" fill="none"${dashAttrs(l)}${drawMask(l, esc(l.d), num(l.strokeWidth, 2) + 4)}/>`;
        else content = `<path d="${esc(l.d)}"${dashAttrs(l)}/>`;
      }
      if (l.type === "chart") {
        const vals = l.values,
          max = l.maxValue || Math.max(...vals, 1),
          step = l.width / vals.length,
          gap = l.barGap ?? 0.25,
          fs = l.fontSize || 20,
          h = l.height - fs * 2;
        content = vals
          .map((v, i) => {
            const bh = h * clamp(v / max) * clamp(l.progress);
            return `<g><rect x="${i * step + (step * gap) / 2}" y="${h - bh}" width="${step * (1 - gap)}" height="${bh}" rx="${Math.min(r, step / 4, bh / 2)}" fill="${color(l.colors?.[i % l.colors.length] || l.fill, theme)}"/><text x="${i * step + step / 2}" y="${h + fs * 1.4}" font-family="${FONT_STACKS[l.fontFamily] || FONT_STACKS.sans}" font-size="${fs}" fill="${theme.muted}" stroke="none" text-anchor="middle">${esc(l.labels?.[i] ?? String(i + 1))}</text></g>`;
          })
          .join("");
      }
      if (l.type === "group")
        content = layers
          .filter((c) => c.parentId === l.id)
          .map(draw)
          .join("");
      if (l.type === "line") {
        // Connectors (from/to) are rendered in stage space. A free-endpoint line with a parentId is drawn
        // inside its group's transform, so its x/y/x2/y2 are local to that group.
        const a = l.from
            ? anchor(l.from, l.fromAnchor || "right")
            : { x: l.x, y: l.y },
          b = l.to
            ? anchor(l.to, l.toAnchor || "left")
            : { x: l.x2 ?? l.x + l.width, y: l.y2 ?? l.y + l.height };
        const dx = b.x - a.x;
        let d = `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
          pos = (u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
        if (l.curve === "bezier") {
          const c = { x: a.x + dx * 0.5, y: a.y },
            e = { x: b.x - dx * 0.5, y: b.y };
          d = `M ${a.x} ${a.y} C ${c.x} ${c.y} ${e.x} ${e.y} ${b.x} ${b.y}`;
          pos = (u) => ({
            x:
              (1 - u) ** 3 * a.x +
              3 * (1 - u) ** 2 * u * c.x +
              3 * (1 - u) * u * u * e.x +
              u ** 3 * b.x,
            y:
              (1 - u) ** 3 * a.y +
              3 * (1 - u) ** 2 * u * c.y +
              3 * (1 - u) * u * u * e.y +
              u ** 3 * b.y,
          });
        }
        if (l.curve === "step") {
          const mid = (a.x + b.x) / 2;
          d = `M ${a.x} ${a.y} H ${mid} V ${b.y} H ${b.x}`;
          const lengths = [
              Math.abs(mid - a.x),
              Math.abs(b.y - a.y),
              Math.abs(b.x - mid),
            ],
            total = lengths.reduce((a, b) => a + b, 0);
          pos = (u) => {
            let dist = u * total;
            if (dist <= lengths[0])
              return { x: a.x + Math.sign(mid - a.x) * dist, y: a.y };
            dist -= lengths[0];
            if (dist <= lengths[1])
              return { x: mid, y: a.y + Math.sign(b.y - a.y) * dist };
            dist -= lengths[1];
            return { x: mid + Math.sign(b.x - mid) * dist, y: b.y };
          };
        }
        const marker = `mf-arrow-${l.id}`;
        if (l.arrow)
          defs.push(
            `<marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="${stroke === "none" ? fill : stroke}" stroke-width="1.5"/></marker>`,
          );
        const lineColour = stroke === "none" ? fill : stroke,
          arrowAttr = l.arrow ? ` marker-end="url(#${marker})"` : "";
        if (!l.dash)
          content = `<path d="${d}" fill="none" stroke="${lineColour}" stroke-width="${l.strokeWidth}" pathLength="1" stroke-dasharray="${l.enter === "draw" ? "1" : "none"}" stroke-dashoffset="${l.enter === "draw" ? 1 - clamp(l.progress) : 0}"${arrowAttr}/>`;
        else if (l.enter === "draw")
          // The arrowhead rides on an unstroked copy so the reveal mask never crops it.
          content = `<path d="${d}" fill="none" stroke="${lineColour}" stroke-width="${l.strokeWidth}"${dashAttrs(l)}${drawMask(l, d, l.strokeWidth + 4)}/>` +
            (l.arrow ? `<path d="${d}" fill="none" stroke="none" stroke-width="${l.strokeWidth}"${arrowAttr}/>` : "");
        else
          content = `<path d="${d}" fill="none" stroke="${lineColour}" stroke-width="${l.strokeWidth}"${dashAttrs(l)}${arrowAttr}/>`;
        for (let i = 0; i < (l.particles || 0); i++) {
          const u = ((t - l.start) * 0.22 + i / l.particles) % 1;
          if (u < 0 || u > l.progress) continue;
          const q = pos(u);
          content += `<circle cx="${q.x}" cy="${q.y}" r="${Math.max(3, l.strokeWidth * 1.6)}" fill="${fill}" stroke="none"/>`;
        }
        return `<g data-layer="${esc(l.id)}" opacity="${options.hitOnly ? 0 : round(l.opacity)}"${shadowFilter(l)}>${content}</g>`;
      }
      if (options.hitOnly && l.type !== "group")
        content = `<rect width="${l.width}" height="${l.height}" fill="transparent" stroke="none" pointer-events="all"/>`;
      const filter = shadowFilter(l);
      return `<g data-layer="${esc(l.id)}" transform="matrix(${matrix(l).map(round).join(" ")})" opacity="${round(l.opacity)}" fill="${fill}" stroke="${stroke}" stroke-width="${l.strokeWidth}"${filter}>${content}</g>`;
    }
    body += layers
      .filter((l) => !l.parentId && (!options.rootIds || options.rootIds.includes(l.id)))
      .map(draw)
      .join("");
    if (options.safeArea)
      body += `<rect x="${p.width * 0.05}" y="${p.height * 0.05}" width="${p.width * 0.9}" height="${p.height * 0.9}" rx="0" fill="none" stroke="#ffca66" stroke-width="2" stroke-dasharray="10 10" pointer-events="none"/>`;
    if (options.selected) {
      const l = map.get(options.selected);
      if (l && l.type !== "line")
        body += `<g transform="matrix(${world(l).map(round).join(" ")})" pointer-events="none"><rect x="-6" y="-6" width="${l.width + 12}" height="${l.height + 12}" rx="2" fill="none" stroke="#b4bdff" stroke-width="2" stroke-dasharray="8 4"/></g>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}" role="img" aria-label="${esc(s.name)}"><defs>${defs.join("")}</defs>${body}</svg>`;
  }

  return { renderSVG };
});
