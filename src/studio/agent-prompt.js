/* Motion Forge studio: builds the prompt for any AI model. MIT. */
(() => {
  "use strict";
  const Studio = window.MotionStudio;
  const { state, M, $, illustrationLabel, toast, download } = Studio;

  function agentPrompt() {
    const compact = M.clone(state.project);
    for (const a of Object.values(compact.assets))
      a.src = "KEEP_EXISTING_EMBEDDED_ASSET";
    const brief = $("ai-brief").value.trim(),
      director = brief ? Studio.D.expandBrief(brief, { library: state.localIllustrations }) : null,
      draft = director && $("prompt-draft").checked ? Studio.D.build(brief, { library: state.localIllustrations }) : null,
      hasLibrary = state.localIllustrations.length > 0,
      picks = hasLibrary
        ? [...new Map([...(director?.plan || []), ...Studio.D.suggest(state.localIllustrations, `${brief} ${state.project.name} ${state.project.scenes.map((s) => s.name).join(" ")}`, 30)]
            .map((e) => [`${e.library || "undraw"}/${e.file}`, e])).values()].slice(0, 40)
        : [];
    const directorSection = director ? `
DIRECTOR'S EXPANDED BRIEF (inferred automatically from the short brief above; anything the user wrote explicitly wins)
${director.text}
` : "";
    const illustrationSection = hasLibrary ? `
ILLUSTRATION DEPTH (the user's local library: ${state.localIllustrations.length} files; never embed, fetch or invent illustration bytes)
To add illustrations return {"project": <complete project>, "illustrations": [placements]} instead of the bare project. The editor imports each file, recolours its accent to theme.accent, adds credit and builds depth layers.
Placement: {scene:"<scene id>",file:"<exact filename below>",library:"undraw",x,y,width,height,start?,end?,opacity?,layer?:"front"|"mid"|"back",index?,motion?:"float"|"sway"|"drift"|"none",distant?,enter?}. The box is in stage pixels; the image is fitted inside it, bottom-centred. front/mid get a drop shadow, a ground shadow and a gentle float; back/distant become faded plates (opacity about 0.16) with slow drift; index inserts at that layer position (back plates go just after background atmosphere layers; front placements just before rails/overlays).
Depth rules: at most one front illustration and two back plates per scene; boxes never overlap text, cards, charts or 3D viewports; keep 5% margins; vary files across scenes; match the scene's subject.
Matching files: ${picks.map((e) => `${e.file} (${illustrationLabel(e.file)})`).join("; ")}
` : "";
    const base = draft
      ? `DIRECTOR DRAFT PROJECT (valid, generated from the brief; refine copy, timing and motion rather than starting over; keep scene ids and the free areas reserved for illustrations)
${JSON.stringify(draft.project)}${hasLibrary ? `
DRAFT ILLUSTRATION PLAN (return it, improved if needed, as "illustrations")
${JSON.stringify(draft.plan)}` : ""}`
      : `CURRENT PROJECT (embedded media bytes replaced by preservation markers)
${JSON.stringify(compact, null, 2)}`;
    return `You are a Motion Forge technical motion designer and procedural 3D art director.
BRIEF: ${brief || "Improve this project while preserving its subject."}
Return JSON only, no fences, scripts, HTML, expressions or remote URLs: ${hasLibrary ? 'a complete version-1 project, or {"project": <project>, "illustrations": [placements]}' : "a complete version-1 project"}, or (preferred for punchy intros, logo reveals and short social clips with sound) a compact MOTION SPEC as described below.
Short briefs are normal: infer the missing decisions (genre, audience, beats, copy, palette, pacing, 3D, depth) like a senior motion designer instead of asking questions, and stay within what the user said. Never invent factual claims, statistics, quotes or asset bytes.
Plan a clear shot progression with foreground typography, midground subjects, background atmosphere and readable holds. Use nested 2D components and multiple 3D objects, staggered keyframes, camera choreography and controlled lighting when useful; do not add effects without purpose.
Canvas ${state.project.width}x${state.project.height}, ${state.project.fps} fps. Use 5% safe margins. All tracks use scene-relative seconds; no accumulated simulation. Preserve existing asset IDs and KEEP_EXISTING_EMBEDDED_ASSET markers; the editor restores image/video bytes. Request missing video rather than inventing it.
${directorSection}
QUALITY CHECKLIST
Every scene: background atmosphere (light orbs, particles, grid, mist or effect), midground subject (illustration, 3D or diagram) and foreground typography with soft shadows. Stagger entrances 0.2-0.5s apart; nothing static for more than 2s (float, drift, camera orbit, counters, drawn connectors); hold the final composition at least 1.5s. One idea per scene, short headlines (at most 8 words), body copy at least 20px; give captions and long labels wrap:true and a width instead of manual \\n breaks. Recurring rails (chapter label, scene counter, progress bar) and a quick accent transition wipe at scene starts give a produced feel.
${illustrationSection}
SCHEMA GUIDE
Project: {version:1,name,width,height,fps,theme:{background,surface,accent,secondary,text,muted,line},assets:{id:{name,src,credit?,source?}},scenes:[{id,name,duration,background:{type:"solid|linear|radial|transparent",color,color2?,angle?,grid?,gridSize?,gridOpacity?},layers:[]}]}
Palette: six-digit hex. Layer colours: hex, none or $themeToken. IDs: letter then letters/digits/_/-. Limits: 60 scenes, 400 layers/scene, 40 objects/3D layer. Layers back-to-front.
Common fields: id,type,name,x,y,width,height,rotation,scale,opacity,fill,stroke,strokeWidth,radius,start,end,enter,enterDuration,exitDuration,parentId,hidden,tracks,shadowBlur(0..100),shadowX/shadowY(-500..500),shadowColor,clipTo(id of a rect|circle|path layer whose current shape masks this layer or group; the mask layer may be hidden and keyframed: magnifiers, window reveals, wipes).
Stage positions: pixels, top-left. Text y is line-box top; text wraps only with wrap:true. Groups: local coordinates; transform about declared width/height centre. Connectors (lines with from/to), video, scene3d and effect must be root layers; free-endpoint lines may have a parentId and then rotate/scale with their group.
Entrances: none,fade,rise,slide,scale,draw. Use enter:none for entirely keyframed motion.
Types:
text: text,fontSize,fontWeight,align(left|center|right),lineHeight,fontFamily(sans|mono|serif),letterSpacing(px, -50..200, keyframeable),wrap(boolean: break at word boundaries within width).
rect,circle: dash("10 8" in pixels),dashOffset(keyframeable for marching ants). group: common fields.
icon: icon (one of ${Object.keys(M.icons).length} Material names). symbol: symbol (one of ${Object.keys(M.elements).length} Lucide names, e.g. sun, cloud-rain, moon, flame, trophy; catalog assets/lucide/catalog.json). Prefer symbol when Material lacks the shape.
image: asset,fit(contain|cover|stretch).
line: from,to,fromAnchor,toAnchor(left|right|top|bottom|center),x2,y2,curve(straight|bezier|step),arrow,particles,dash(px),dashOffset,progress.
path: d(SVG commands),progress,dash(px),dashOffset.
counter: valueFrom,valueTo,decimals,prefix,suffix,fontSize,fontWeight,align,fontFamily,letterSpacing.
chart: values,labels,colors,maxValue,barGap,fontSize,fontFamily,progress.
video: asset(MP4/WebM),fit,trim(source seconds),playbackRate(0.1..8),loop(boolean). Place before graphic layers for overlays. Source audio is not mixed. Hold last frame unless loop:true.
effect: effect(${M.EFFECTS.join("|")}),intensity(0..1),speed(-10..10),seed(integer0..65535). Fill sets colour. These are stylized WebGL effects, not fluid simulations.
scene3d: objects,cameraDistance(2..30),cameraAzimuth(degrees),cameraElevation(-85..85),fov(15..100),lightIntensity(0..20),lightColor,mirror(boolean single horizontal planar reflection). Its x/y/width/height is a pixel viewport; objects inside use world units around origin. Camera looks at origin.
3D object: id,geometry(${M.GEOMETRIES.join("|")}),material(${M.MATERIALS.join("|")}),color,speed(Y rad/sec),seed,tracks,${Object.keys(M.OBJECT_RANGES).join(",")}. Object range map: ${JSON.stringify(M.OBJECT_RANGES)}.
Glass uses physical transmission/IOR and procedural environment highlights, not ray-traced recursive glass. Water/metal deform from absolute time; gas is a procedural shader. Modeling is procedural primitives, not arbitrary mesh editing.
Layer tracks: [{property:"x",loop:false,keyframes:[{time:0,value:100},{time:2,value:400,easing:"easeOut"}]}].
Layer numeric properties: ${M.NUM_PROPS.join(",")}; colours fill,stroke. Camera/light properties apply to scene3d, intensity/speed to effects. Object tracks use only keys from the object range map; rotations are degrees, scale defaults1.
2..100 strictly increasing keys per track, one track/property, <=20 tracks/layer and <=18/object. Easings: ${Object.keys(M.EASINGS).join(",")}. Destination key controls easing. Seeded effects and exact seeking must remain deterministic.
DELIVERY: validate schema AND semantic references/timing. Preview start, reveals, middle and end; revisit a timestamp. Check text contrast, occlusion, 3D framing, video trim and loop boundaries. Mixed 3D/video scenes export to PNG/MP4/WebM, not editable SVG. High-quality deterministic MP4/WebM requires the included CLI plus local FFmpeg; browser recording is best effort. Sound: an optional project "soundtrack" {version:1,seed?,volume?,fadeOut?,music:[{from,to,bpm?,style?:${M.MUSIC_STYLES.join("|")},role?:${M.MUSIC_ROLES.join("|")},energy?}],cues:[{time,sound,gain?,pan?,duration?,note?,bus?}],duck:[{time,depth,length}]} (absolute video seconds; sounds: ${M.SOUNDS.join(",")}) plays in preview and is muxed by the CLI; the user can pick fitting music in ♫ Music. No external model loading.
${window.MotionComposer ? `${window.MotionComposer.guide()}
SPEC EXAMPLE (6 s arcade intro, 9:16 with 16:9 overrides)
${JSON.stringify(window.MotionComposer.EXAMPLE)}` : ""}
AVAILABLE MATERIAL ICONS
${Object.keys(M.icons).join(", ")}
AVAILABLE LUCIDE SYMBOLS
${Object.keys(M.elements).join(", ")}
ADVANCED COMPOSITION EXAMPLE
${JSON.stringify(window.MotionPresets.scene("Glass & mirror", state.project.width, state.project.height))}
${base}
For repository authoring read agent/motion-forge/SKILL.md and references/scene-format.md. Validate: node scripts/validate.cjs project.json. Return only complete JSON.`;
  }
  $("copy-prompt").onclick = async () => {
    const text = agentPrompt();
    try {
      await navigator.clipboard.writeText(text);
      toast("Prompt copied. Paste it into your preferred LLM.");
    } catch {
      download(text, "motion-forge-agent-prompt.txt", "text/plain");
      toast("Clipboard unavailable. Prompt downloaded instead.");
    }
  };
  $("download-prompt").onclick = () =>
    download(agentPrompt(), "motion-forge-agent-prompt.txt", "text/plain");

  Object.assign(Studio, { agentPrompt });
})();
