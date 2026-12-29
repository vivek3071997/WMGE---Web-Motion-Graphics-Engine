/* Motion Forge studio: suggests, previews and applies music. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, stop, synthBuffer, toast, audioContext, sound, sceneOffset, esc, $, change, musicBeds } = Studio;

  // ---- Music creator: analyse the clip, suggest arranged styles and the user's own tracks, preview, apply ----
  const musicTracks = [];
  let musicSource = null, musicResult = null;
  function stopMusicPreview() {
    try { musicSource?.stop(); } catch {}
    musicSource = null;
    document.querySelectorAll("[data-music-preview].playing").forEach((b) => { b.classList.remove("playing"); b.textContent = "▶ Preview"; });
  }
  // Plays the whole soundtrack the candidate would give this clip, from the current playhead.
  function previewMusic(candidate, button) {
    stop(); stopMusicPreview();
    let buffer;
    try { buffer = synthBuffer(candidate); } catch (e) { toast(`Music: ${e.message}`); return; }
    audioContext().resume?.();
    const src = sound.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(sound.ctx.destination);
    const offset = Math.min(sceneOffset(state.sceneId) + state.time, Math.max(0, buffer.duration - 0.5));
    src.start(0, offset);
    src.onended = () => { if (musicSource === src) stopMusicPreview(); };
    musicSource = src;
    if (button) { button.classList.add("playing"); button.textContent = "■ Playing"; }
  }
  function musicCard(item, kind, index) {
    const reasons = item.reasons.map((r) => `<li>${esc(r)}</li>`).join("");
    const meta = kind === "style"
      ? `${item.bpm} bpm · ${esc(item.arrangement)}`
      : `${item.duration}s · ${item.bpm || "?"} bpm · energy ${item.energy}${item.bed.offset ? ` · starts ${item.bed.offset}s in` : ""}`;
    const extra = kind === "style" ? `<span class="micro">Licensed alternative: search “${esc(item.search)}”</span>` : "";
    return `<article class="music-card" data-kind="${kind}" data-index="${index}">
      <div class="music-card-head"><strong>${esc(kind === "style" ? item.label : item.name)}</strong>
        <span class="music-score" title="Fit score"><i style="width:${item.score}%"></i></span><em>${item.score}</em></div>
      ${kind === "style" ? `<p>${esc(item.description)}</p>` : ""}
      <ul>${reasons}</ul>
      <p class="micro">${meta}</p>
      <div class="button-row"><button data-music-preview="${kind}:${index}">▶ Preview</button
        ><button class="primary" data-music-apply="${kind}:${index}">Use this</button>${extra}</div>
    </article>`;
  }
  function renderMusic() {
    const MM = window.MotionMusic;
    if (!MM) return;
    try { musicResult = MM.suggest(state.project, { limit: 6, library: musicTracks, trackLimit: 10 }); }
    catch (e) { $("music-summary").textContent = e.message; return; }
    $("music-summary").innerHTML = `<b>This clip:</b> ${esc(musicResult.summary)}`;
    const st = state.project.soundtrack;
    $("music-current").textContent = st?.bed ? `Now: your track ${st.bed.name}` : st?.music?.length
      ? `Now: ${[...new Set(st.music.map((m) => window.MotionSoundtrack.STYLES[m.style || "chiptune"].label))].join(", ")}` : "Now: no music";
    $("music-list").innerHTML = musicResult.styles.map((s, i) => musicCard(s, "style", i)).join("");
    $("music-tracks").innerHTML = musicResult.tracks.length ? musicResult.tracks.map((t, i) => musicCard(t, "track", i)).join("")
      : `<p class="micro">Add MP3, WAV, M4A, FLAC or OGG files to rank them for this clip. The director detects tempo, energy, brightness and the drop, and lines the drop up with your biggest moment.</p>`;
  }
  function candidateFor(ref) {
    const [kind, i] = ref.split(":"), MM = window.MotionMusic;
    if (kind === "style") { const s = musicResult.styles[Number(i)]; return { label: s.label, project: MM.applyToProject(state.project, s.music) }; }
    const t = musicResult.tracks[Number(i)];
    return { label: t.name, project: MM.applyToProject(state.project, null, t.bed) };
  }
  $("music-open").onclick = () => {
    stop();
    renderMusic();
    $("music-dialog").showModal();
  };
  $("music-dialog").addEventListener("close", stopMusicPreview);
  $("music-dialog").addEventListener("click", (e) => {
    const preview = e.target.closest("[data-music-preview]"), apply = e.target.closest("[data-music-apply]");
    if (preview) {
      if (preview.classList.contains("playing")) { stopMusicPreview(); return; }
      try { previewMusic(candidateFor(preview.dataset.musicPreview).project, preview); } catch (err) { toast(err.message); }
    }
    if (apply) {
      stopMusicPreview();
      let c;
      try { c = candidateFor(apply.dataset.musicApply); } catch (err) { toast(err.message); return; }
      if (change(() => { state.project = c.project; })) { toast(`Music set: ${c.label}. Press play to hear it with the picture.`); renderMusic(); }
    }
  });
  $("music-stop").onclick = stopMusicPreview;
  $("music-remove").onclick = () => {
    stopMusicPreview();
    if (!state.project.soundtrack) return;
    if (change(() => { delete state.project.soundtrack.music; delete state.project.soundtrack.bed; })) { toast("Music removed; sound effects kept."); renderMusic(); }
  };
  async function loadMusicFiles(files) {
    const MM = window.MotionMusic;
    for (const file of files) {
      try {
        if (file.size > 200 * 1024 * 1024) throw new Error("larger than 200 MB");
        const decoded = await audioContext().decodeAudioData(await file.arrayBuffer());
        const channels = Array.from({ length: Math.min(2, decoded.numberOfChannels) }, (_, c) => decoded.getChannelData(c).slice());
        const name = file.name.replace(/[\\/]/g, "_").slice(0, 260);
        musicBeds.set(name, { sampleRate: decoded.sampleRate, channels });
        const info = MM.analyseAudio(channels, decoded.sampleRate, name), at = musicTracks.findIndex((t) => t.name === name);
        if (at >= 0) musicTracks[at] = info; else musicTracks.push(info);
        sound.key = "";
      } catch (e) { toast(`Could not use ${file.name}: ${e.message}`); }
    }
    renderMusic();
  }
  $("music-files").onchange = async (e) => {
    await loadMusicFiles([...e.target.files]);
    e.target.value = "";
  };

  Object.assign(Studio, { musicTracks, loadMusicFiles });
})();
