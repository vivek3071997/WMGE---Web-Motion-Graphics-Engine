/* Motion Forge studio: one-line briefs and automatic depth. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, $, illustrationLabel, esc, change, applyIllustrationPlan, toast } = Studio;

  // Smart director: one-line brief -> analysis readout, complete project, illustration depth.
  const D = window.MotionDirector;
  function directorReadout() {
    const brief = $("ai-brief").value.trim(), out = $("director-readout");
    if (!brief) {
      out.replaceChildren();
      return null;
    }
    const r = D.build(brief, { library: state.localIllustrations }), a = r.analysis;
    const labels = [...new Set(r.plan.map((p) => illustrationLabel(p.file)))];
    out.innerHTML =
      `<b>${esc(a.genreLabel)}</b> · “${esc(a.title)}” · ${a.duration}s in ${a.beats.length} scenes · ${esc(a.themeName)} theme` +
      `${a.colours.length ? ` + ${esc(a.colours.join("/"))}` : ""}<br>` +
      `Beats: ${a.beats.map((b) => esc(D.CHAPTERS[b] || b)).join(" → ")}<br>` +
      `Items: ${esc(a.items.join(", "))}${a.numbers.length ? ` · Figures: ${esc(a.numbers.map((n) => `${n.prefix}${n.value}${n.suffix}`).join(", "))}` : ""}<br>` +
      (r.plan.length
        ? `Depth: ${r.plan.length} illustrations, e.g. ${esc(labels.slice(0, 5).join(", "))}`
        : "Depth: no local illustrations found. Import some with npm run import:illustrations to add depth.");
    return r;
  }
  $("ai-brief").oninput = directorReadout;
  for (const b of $("brief-starters").querySelectorAll("button"))
    b.onclick = () => {
      $("ai-brief").value = b.dataset.brief;
      directorReadout();
    };
  async function directProject(brief) {
    brief = String(brief || "").trim();
    if (!brief) throw new Error("Describe your idea in a sentence first.");
    const r = D.build(brief, { library: state.localIllustrations });
    const ok = change(() => {
      state.project = r.project;
      state.sceneId = r.project.scenes[0].id;
      state.selected = null;
      state.time = 0;
    });
    if (!ok) return null;
    const placed = r.plan.length ? await applyIllustrationPlan(r.plan) : 0;
    return { analysis: r.analysis, scenes: r.project.scenes.length, placed };
  }
  async function autoDepth() {
    if (!state.localIllustrations.length) {
      toast("No local illustrations yet. Import your downloads with npm run import:illustrations first.");
      return 0;
    }
    const plan = D.depthPlan(state.project, state.localIllustrations, { brief: $("ai-brief").value });
    const placed = plan.length ? await applyIllustrationPlan(plan) : 0;
    toast(placed
      ? `Added ${placed} matched illustration${placed > 1 ? "s" : ""} with depth across ${new Set(plan.map((p) => p.scene)).size} scene(s).`
      : "Every scene already has illustrations, or nothing matched.");
    return placed;
  }
  $("director-build").onclick = async () => {
    try {
      const r = await directProject($("ai-brief").value);
      if (!r) return;
      $("ai-dialog").close();
      toast(`Built “${r.analysis.title}”: ${r.scenes} scenes, ${r.analysis.duration}s, ${r.placed} illustrations. Press play or refine any layer.`);
    } catch (e) {
      $("json-errors").textContent = e.message;
    }
  };
  $("director-depth").onclick = () => autoDepth().catch((e) => toast(e.message));
  $("auto-depth").onclick = () => autoDepth().catch((e) => toast(e.message));

  Object.assign(Studio, { D, directorReadout, directProject, autoDepth });
})();
