/* Motion Forge 3D: geometries, materials, shaders and the studio environment. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory();
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["three/materials"] = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const GEOMETRIES = Object.freeze([
    "box",
    "sphere",
    "torus",
    "knot",
    "cone",
    "cylinder",
    "plane",
    "group",
  ]);
  const MATERIALS = Object.freeze([
    "standard",
    "glass",
    "water",
    "liquidMetal",
    "gas",
  ]);
  const DEFAULT_THEME = Object.freeze({
    accent: "#8d9bff",
    secondary: "#56e0cf",
    text: "#f4f6ff",
    surface: "#182237",
    background: "#0b1020",
    muted: "#91a0b8",
    line: "#34445e",
  });
  const TRACKED_PROPERTIES = Object.freeze([
    "x",
    "y",
    "z",
    "rotationX",
    "rotationY",
    "rotationZ",
    "scaleX",
    "scaleY",
    "scaleZ",
    "roughness",
    "metalness",
    "transmission",
    "ior",
    "amplitude",
    "frequency",
    "opacity",
  ]);

  const clamp = (value, min, max, fallback) =>
    Number.isFinite(Number(value))
      ? Math.min(max, Math.max(min, Number(value)))
      : fallback;
  const degrees = (value) => (value * Math.PI) / 180;

  function resolveColor(value, theme) {
    let color = typeof value === "string" ? value : "";
    if (/^\$[a-z]+$/i.test(color)) {
      color = theme[color.slice(1)] || DEFAULT_THEME[color.slice(1)] || "";
    }
    if (/^#[\da-f]{3}$/i.test(color)) {
      color =
        "#" +
        color
          .slice(1)
          .split("")
          .map((digit) => digit + digit)
          .join("");
    }
    if (/^#[\da-f]{8}$/i.test(color)) {
      return {
        color: color.slice(0, 7),
        alpha: parseInt(color.slice(7, 9), 16) / 255,
      };
    }
    if (!/^#[\da-f]{6}$/i.test(color)) color = theme.accent || DEFAULT_THEME.accent;
    return { color, alpha: 1 };
  }

  function createEnvironment(THREE) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create the procedural reflection environment.");

    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#253552");
    gradient.addColorStop(0.48, "#98a9c1");
    gradient.addColorStop(1, "#243248");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "#dbe6f5";
    context.fillRect(32, 38, 105, 54);
    context.fillRect(203, 24, 66, 104);
    context.fillRect(392, 48, 82, 50);
    context.fillStyle = "rgba(255,255,255,0.42)";
    context.fillRect(0, 150, canvas.width, 12);
    context.fillRect(0, 184, canvas.width, 5);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function createGeometry(THREE, type) {
    switch (type) {
      case "sphere":
        return new THREE.SphereGeometry(0.65, 36, 28);
      case "torus":
        return new THREE.TorusGeometry(0.52, 0.19, 20, 40);
      case "knot":
        return new THREE.TorusKnotGeometry(0.48, 0.16, 96, 16);
      case "cone":
        return new THREE.ConeGeometry(0.62, 1.25, 32);
      case "cylinder":
        return new THREE.CylinderGeometry(0.52, 0.52, 1.1, 32);
      case "plane":
        return new THREE.PlaneGeometry(1.35, 1.1, 32, 24);
      default:
        return new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);
    }
  }

  function materialDefaults(type) {
    if (typeof window !== "undefined" && window.MotionForge?.MATERIAL_DEFAULTS)
      return window.MotionForge.MATERIAL_DEFAULTS[type] || window.MotionForge.MATERIAL_DEFAULTS.standard;
    switch (type) {
      case "glass":
        return { color: "#d8e6ff", roughness: 0.04, metalness: 0, transmission: 0.96, ior: 1.5 };
      case "water":
        return { color: "#79d9ff", roughness: 0.08, metalness: 0.12, transmission: 0.82, ior: 1.33 };
      case "liquidMetal":
        return { color: "#c5d0df", roughness: 0.16, metalness: 0.92, transmission: 0, ior: 1.5 };
      case "gas":
        return { color: "#9da8ff", roughness: 0.48, metalness: 0, transmission: 0, ior: 1.2 };
      default:
        return { color: "#8d9bff", roughness: 0.55, metalness: 0.05, transmission: 0, ior: 1.5 };
    }
  }

  function installMaterialShaders(material, kind) {
    if (!["water", "liquidMetal", "gas"].includes(kind)) return;
    material.userData.motionShaderKind = kind;
    material.userData.motionValues = {
      time: 0,
      amplitude: 0.15,
      frequency: 2,
      phase: 0,
    };
    const uniforms = {
      uMotionTime: { value: 0 },
      uMotionAmplitude: { value: 0.15 },
      uMotionFrequency: { value: 2 },
      uMotionPhase: { value: 0 },
    };
    material.userData.motionUniforms = uniforms;
    material.onBeforeCompile = function (shader) {
      Object.assign(shader.uniforms, uniforms);

      shader.vertexShader = shader.vertexShader.replace(
        "#include <common>",
        "#include <common>\nuniform float uMotionTime;\nuniform float uMotionAmplitude;\nuniform float uMotionFrequency;\nuniform float uMotionPhase;\n" +
          (kind === "gas" ? "varying vec3 vMotionPosition;\n" : ""),
      );
      const displacement =
        kind === "liquidMetal"
          ? "transformed += normal * (sin(position.x * uMotionFrequency + uMotionTime + uMotionPhase) * cos(position.z * uMotionFrequency * 0.73 - uMotionTime * 0.7) + sin(position.y * uMotionFrequency * 0.61 + uMotionTime * 0.4 + uMotionPhase)) * uMotionAmplitude * 0.34;"
          : "transformed += normal * sin(position.x * uMotionFrequency + uMotionTime + uMotionPhase) * cos(position.y * uMotionFrequency * 0.8 - uMotionTime * 0.7 + uMotionPhase) * uMotionAmplitude;";
      if (kind !== "gas") {
        const gradient = kind === "liquidMetal"
          ? "vec3 motionGradient = vec3(cos(position.x*uMotionFrequency+uMotionTime+uMotionPhase)*cos(position.z*uMotionFrequency*0.73-uMotionTime*0.7), 0.61*cos(position.y*uMotionFrequency*0.61+uMotionTime*0.4+uMotionPhase), -0.73*sin(position.x*uMotionFrequency+uMotionTime+uMotionPhase)*sin(position.z*uMotionFrequency*0.73-uMotionTime*0.7))*uMotionFrequency*uMotionAmplitude*0.34;"
          : "vec3 motionGradient = vec3(cos(position.x*uMotionFrequency+uMotionTime+uMotionPhase)*cos(position.y*uMotionFrequency*0.8-uMotionTime*0.7+uMotionPhase), -0.8*sin(position.x*uMotionFrequency+uMotionTime+uMotionPhase)*sin(position.y*uMotionFrequency*0.8-uMotionTime*0.7+uMotionPhase), 0.0)*uMotionFrequency*uMotionAmplitude;";
        shader.vertexShader = shader.vertexShader.replace("#include <beginnormal_vertex>",
          "#include <beginnormal_vertex>\n" + gradient +
          "\nobjectNormal = normalize(objectNormal - motionGradient + objectNormal * dot(motionGradient, objectNormal));");
      }
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n" +
          (kind === "gas" ? "vMotionPosition = position;\n" : "") +
          (kind === "gas" ? "" : displacement),
      );
      if (kind === "gas") {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <common>",
          "#include <common>\nuniform float uMotionTime;\nuniform float uMotionAmplitude;\nuniform float uMotionFrequency;\nuniform float uMotionPhase;\nvarying vec3 vMotionPosition;\n" +
          "float gasHash(vec3 p) { return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }\n" +
          "float gasNoise(vec3 p) { vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(gasHash(i),gasHash(i+vec3(1,0,0)),f.x),mix(gasHash(i+vec3(0,1,0)),gasHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(gasHash(i+vec3(0,0,1)),gasHash(i+vec3(1,0,1)),f.x),mix(gasHash(i+vec3(0,1,1)),gasHash(i+vec3(1,1,1)),f.x),f.y),f.z); }\n",
        );
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <color_fragment>",
          "#include <color_fragment>\n" +
            "vec3 gasP = vMotionPosition * uMotionFrequency * 3.0 + vec3(uMotionPhase, -uMotionTime * 0.3, uMotionTime * 0.12);\n" +
            "float density = gasNoise(gasP) * 0.6 + gasNoise(gasP * 2.1) * 0.28 + gasNoise(gasP * 4.3) * 0.12;\n" +
            "float edge = 1.0 - smoothstep(0.15, 0.67, length(vMotionPosition.xy));\n" +
            "diffuseColor.rgb *= 0.65 + density * 0.8;\n" +
            "diffuseColor.a *= clamp((density - 0.22) * (1.0 + uMotionAmplitude * 3.0), 0.0, 0.75) * edge;\n",
        );
      }
    };
    material.customProgramCacheKey = () => `motion-${kind}-v1`;
  }

  function makeMaterial(THREE, type, environment) {
    const defaults = materialDefaults(type);
    const material = new THREE.MeshPhysicalMaterial({
      color: defaults.color,
      roughness: defaults.roughness,
      metalness: defaults.metalness,
      transmission: defaults.transmission,
      ior: defaults.ior,
      envMap: environment,
      envMapIntensity: type === "glass" || type === "water" ? 1.35 : 1,
      side: THREE.DoubleSide,
    });
    // Blending the back and front of the gas in two passes under anti-aliasing rounds differently from draw to
    // draw on some GPUs. One pass repeats exactly, so seeking back to a time gives the same frame.
    if (type === "gas") material.forceSinglePass = true;
    installMaterialShaders(material, type);
    return material;
  }

  return {
    GEOMETRIES, MATERIALS, DEFAULT_THEME, TRACKED_PROPERTIES, clamp, degrees, resolveColor,
    createEnvironment, createGeometry, materialDefaults, installMaterialShaders, makeMaterial,
  };
});
