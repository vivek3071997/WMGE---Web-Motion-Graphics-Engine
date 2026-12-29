/* Motion Forge studio: reads, checks and applies project JSON and motion specs. MIT. */
(() => {
  "use strict";
  const { state, $, stop, change, applyIllustrationPlan, toast, M } = window.MotionStudio;

  $("ai-open").onclick = () => {
    stop();
    $("ai-dialog").showModal();
  };
  $("export-open").onclick = () => {
    stop();
    $("export-dialog").showModal();
  };
  $("json-current").onclick = () => {
    $("json-editor").value = JSON.stringify(state.project, null, 2);
    $("json-errors").textContent = "";
  };
  $("json-validate").onclick = () => {
    try {
      jsonValue();
      $("json-errors").textContent = "Valid project. Ready to apply.";
    } catch (e) {
      $("json-errors").textContent = e.message;
    }
  };
  $("json-apply").onclick = async () => {
    try {
      const p = jsonValue(),
        plan = pendingIllustrations;
      if (
        change(() => {
          state.project = p;
          state.sceneId = p.scenes[0].id;
          state.selected = null;
          state.time = 0;
        })
      ) {
        $("ai-dialog").close();
        const placed = plan?.length ? await applyIllustrationPlan(plan) : 0;
        toast(plan?.length
          ? `Project loaded with ${placed} of ${plan.length} planned illustrations. Undo steps back.`
          : "Project loaded. Undo restores the previous project.");
      }
    } catch (e) {
      $("json-errors").textContent = e.message;
    }
  };
  $("json-file").onchange = async (e) => {
    const f = e.target.files[0];
    if (f) {
      if (f.size > 170000000) {
        $("json-errors").textContent =
          "Project exceeds the 170 MB import limit.";
        return;
      }
      $("json-editor").value = await f.text();
      $("json-validate").click();
    }
    e.target.value = "";
  };
  // AI prompts omit large image payloads; only known asset IDs may recover their existing bytes.
  function expandMarkers(p) {
    for (const [id, a] of Object.entries(p.assets || {})) {
      if (a.src === "KEEP_EXISTING_EMBEDDED_ASSET") {
        if (!state.project.assets[id])
          throw new Error(`Missing existing asset ${id}; upload it first.`);
        a.src = state.project.assets[id].src;
      }
    }
    return p;
  }
  let pendingIllustrations = null;
  function jsonValue() {
    const raw = $("json-editor").value;
    if (raw.length > 170000000)
      throw new Error("Project exceeds the 170 MB import limit.");
    let p = JSON.parse(raw);
    pendingIllustrations = null;
    // Agents may return a compact motion spec ({"spec": 1, ...}); the composer expands it to a full project.
    if (p && typeof p === "object" && p.spec === 1) return M.assertValid(window.MotionComposer.compose(p).project);
    // Agents may return {"project": {...}, "illustrations": [placements]} to add local illustration depth.
    if (p && typeof p === "object" && !Array.isArray(p) && p.project && typeof p.project === "object") {
      if (p.illustrations !== undefined && !Array.isArray(p.illustrations))
        throw new Error("illustrations must be an array of placements.");
      pendingIllustrations = p.illustrations || null;
      p = p.project;
    }
    return M.assertValid(expandMarkers(p));
  }
})();
