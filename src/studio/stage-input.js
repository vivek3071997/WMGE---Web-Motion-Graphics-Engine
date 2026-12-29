/* Motion Forge studio: keyboard shortcuts and dragging on the stage. MIT. */
(() => {
  "use strict";
  const {
    state, draw, $, removeLayer, currentLayer, change, exportMode, scene, stop, select, M, toast, snapshot,
    save, renderUI,
  } = window.MotionStudio;

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.body.classList.remove("presentation");
      draw();
    }
    if (
      ["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement.tagName,
      ) ||
      document.querySelector("dialog[open]")
    )
      return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      $(e.shiftKey ? "redo" : "undo").click();
    }
    if (e.code === "Space") {
      e.preventDefault();
      $("play").click();
    }
    if (["Delete", "Backspace"].includes(e.key)) {
      e.preventDefault();
      removeLayer();
    }
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key) &&
      currentLayer()
    ) {
      e.preventDefault();
      const d = e.shiftKey ? 10 : 1;
      change(() => {
        const l = currentLayer();
        if (e.key === "ArrowLeft") l.x = (l.x || 0) - d;
        if (e.key === "ArrowRight") l.x = (l.x || 0) + d;
        if (e.key === "ArrowUp") l.y = (l.y || 0) - d;
        if (e.key === "ArrowDown") l.y = (l.y || 0) + d;
      });
    }
  });
  let drag = null;
  $("stage").addEventListener("pointerdown", (e) => {
    if (
      exportMode ||
      document.body.classList.contains("presentation") ||
      e.button !== 0
    )
      return;
    const node = e.target.closest("[data-layer]");
    if (!node) return;
    let id = node.dataset.layer;
    const clicked = scene().layers.find((l) => l.id === id);
    if (e.altKey && clicked.parentId) id = clicked.parentId;
    const chosen = scene().layers.find((l) => l.id === id);
    stop();
    select(id);
    if (chosen.type === "line") return;
    const dom = $("stage").querySelector(`[data-layer="${id}"]`);
    const inv = dom.parentNode.getScreenCTM().inverse();
    const start = new DOMPoint(e.clientX, e.clientY).matrixTransform(inv);
    drag = {
      id,
      inv,
      start,
      x: chosen.x || 0,
      y: chosen.y || 0,
      before: JSON.stringify(state.project),
      moved: false,
    };
    $("stage").setPointerCapture(e.pointerId);
  });
  $("stage").addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(drag.inv),
      l = scene().layers.find((l) => l.id === drag.id);
    l.x = Math.round((drag.x + p.x - drag.start.x) * 10) / 10;
    l.y = Math.round((drag.y + p.y - drag.start.y) * 10) / 10;
    drag.moved = true;
    draw();
  });
  function endDrag() {
    if (!drag) return;
    if (drag.moved) {
      const errors = M.validate(state.project);
      if (errors.length) {
        state.project = JSON.parse(drag.before);
        toast(errors[0]);
      } else if (JSON.stringify(state.project) !== drag.before) {
        snapshot(drag.before);
        save();
      }
    }
    drag = null;
    renderUI();
  }
  $("stage").addEventListener("pointerup", endDrag);
  $("stage").addEventListener("pointercancel", endDrag);
})();
