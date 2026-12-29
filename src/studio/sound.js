/* Motion Forge studio: soundtrack preview, played in sync with the timeline. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, $, toast, scene } = Studio;

  function stop() {
    state.playing = false;
    $("play").textContent = "▶";
    stopSound();
  }
  // Soundtrack preview: synthesised once per soundtrack/scene timing and played in sync with the timeline.
  const sound = { ctx: null, key: "", buffer: null, source: null };
  // Decoded user music files by name (a soundtrack `bed` references one); audio never leaves the browser.
  const musicBeds = new Map();
  let bedWarned = "";
  const sceneOffset = (id) => {
    let offset = 0;
    for (const s of state.project.scenes) { if (s.id === id) return offset; offset += s.duration; }
    return 0;
  };
  const audioContext = () => (sound.ctx ??= new (window.AudioContext || window.webkitAudioContext)());
  function synthBuffer(p) {
    const name = p.soundtrack?.bed?.name, bed = name ? musicBeds.get(name) : null;
    if (name && !bed && bedWarned !== name) { bedWarned = name; toast(`Load "${name}" in ♫ Music to hear your track; playing sound effects only.`); }
    const audio = window.MotionSoundtrack.synthesize(p, { bed });
    const buffer = audioContext().createBuffer(2, audio.channels[0].length, audio.sampleRate);
    audio.channels.forEach((ch, i) => buffer.copyToChannel(Float32Array.from(ch), i));
    return buffer;
  }
  function soundBuffer() {
    if (!state.project.soundtrack || !window.MotionSoundtrack || !(window.AudioContext || window.webkitAudioContext)) return null;
    const bedName = state.project.soundtrack.bed?.name;
    const key = JSON.stringify(state.project.soundtrack) + "|" + state.project.scenes.map((s) => s.duration).join(",") + "|" + (bedName && musicBeds.has(bedName) ? "bed" : "");
    if (sound.key !== key) {
      sound.buffer = synthBuffer(state.project);
      sound.key = key;
    }
    return sound.buffer;
  }
  function stopSound() {
    try { sound.source?.stop(); } catch {}
    sound.source = null;
  }
  function startSound() {
    stopSound();
    if (!$("sound")?.checked) return;
    let buffer;
    try { buffer = soundBuffer(); } catch (e) { toast(`Soundtrack: ${e.message}`); return; }
    if (!buffer) return;
    sound.ctx.resume?.();
    const offset = sceneOffset(state.sceneId) + state.time;
    if (offset >= buffer.duration) return;
    const source = sound.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(sound.ctx.destination);
    // Whole-film playback runs on; single-scene playback stops at the scene end.
    source.start(0, offset, state.sequence ? undefined : Math.max(0.001, scene().duration - state.time));
    sound.source = source;
  }

  Object.assign(Studio, {
    stop, sound, musicBeds, sceneOffset, audioContext, synthBuffer, soundBuffer, stopSound, startSound,
  });
})();
