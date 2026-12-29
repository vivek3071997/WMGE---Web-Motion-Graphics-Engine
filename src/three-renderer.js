/* Motion Forge - deterministic, browser-only WebGL renderer for scene3d layers.
   Materials and shaders live in src/three/. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = root.Motion3D = factory(require("./three/materials.js"));
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    root.Motion3D = factory(parts["three/materials"]);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({
    createEnvironment, GEOMETRIES, MATERIALS, createGeometry, makeMaterial, clamp, materialDefaults,
    TRACKED_PROPERTIES, resolveColor, degrees, DEFAULT_THEME,
  }) {
  class Renderer {
    constructor() {
      this._renderer = null;
      this._scene = null;
      this._camera = null;
      this._reflectionCamera = null;
      this._reflectionTarget = null;
      this._environment = null;
      this._environmentTarget = null;
      this._ground = null;
      this._groundBaseMaterial = null;
      this._objects = new Map();
      this._width = 0;
      this._height = 0;
      this._disposed = false;
      this._THREE = null;
      this._reflectionMaterial = null;
    }

    _initialize() {
      if (this._renderer) return;
      if (typeof window === "undefined" || !window.THREE) {
        throw new Error("Motion3D requires the locally bundled window.THREE library.");
      }
      if (typeof document === "undefined") {
        throw new Error("Motion3D requires a browser document with WebGL support.");
      }
      const THREE = window.THREE;
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch (error) {
        throw new Error(`WebGL is unavailable; unable to create Motion3D renderer: ${error.message}`);
      }
      if (!renderer.getContext()) {
        renderer.dispose();
        throw new Error("WebGL is unavailable; unable to create a WebGL context.");
      }
      this._THREE = THREE;
      this._renderer = renderer;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setClearColor(0x000000, 0);

      this._scene = new THREE.Scene();
      this._scene.background = null;
      const environmentSource = createEnvironment(THREE);
      const environmentGenerator = new THREE.PMREMGenerator(renderer);
      try {
        this._environmentTarget = environmentGenerator.fromEquirectangular(environmentSource);
        this._environment = this._environmentTarget.texture;
      } finally {
        environmentSource.dispose();
        environmentGenerator.dispose();
      }
      this._scene.environment = this._environment;
      this._camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
      this._reflectionCamera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);

      const hemisphere = new THREE.HemisphereLight(0xe9f0ff, 0x253047, 0.75);
      this._scene.add(hemisphere);
      const keyLight = new THREE.DirectionalLight(0xffffff, 3);
      keyLight.position.set(-4, 7, 6);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.1;
      keyLight.shadow.camera.far = 80;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.00015;
      keyLight.shadow.normalBias = 0.02;
      this._scene.add(keyLight);

      const groundGeometry = new THREE.PlaneGeometry(80, 80);
      this._groundBaseMaterial = new THREE.MeshStandardMaterial({
        color: 0x263249,
        roughness: 0.38,
        metalness: 0.3,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
      });
      this._ground = new THREE.Mesh(groundGeometry, this._groundBaseMaterial);
      this._ground.rotation.x = -Math.PI / 2;
      this._ground.position.y = -1.6;
      this._ground.receiveShadow = true;
      this._scene.add(this._ground);

      this._reflectionTarget = new THREE.WebGLRenderTarget(1, 1, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false,
      });
      this._reflectionMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this._reflectionTarget.texture,
        roughness: 0.18,
        metalness: 0.5,
        transparent: true,
        opacity: 0.46,
        side: THREE.DoubleSide,
      });
      this._reflectionMatrix = new THREE.Matrix4();
      this._reflectionClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.6);
      this._reflectionMaterial.onBeforeCompile = (shader) => {
        shader.uniforms.uReflectionMatrix = { value: this._reflectionMatrix };
        shader.vertexShader = shader.vertexShader.replace(
          "#include <common>",
          "#include <common>\nuniform mat4 uReflectionMatrix;\nvarying vec4 vReflectionCoord;",
        ).replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvReflectionCoord = uReflectionMatrix * vec4(position, 1.0);",
        );
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <common>",
          "#include <common>\nvarying vec4 vReflectionCoord;",
        ).replace(
          "#include <map_fragment>",
          "vec4 reflectedColor = texture2DProj(map, vReflectionCoord);\n" +
          "diffuseColor *= vec4(reflectedColor.rgb, reflectedColor.a);",
        );
      };
      this._reflectionMaterial.customProgramCacheKey = () => "motion-planar-mirror-v1";
    }

    _removeObject(record) {
      record.mesh.parent?.remove(record.mesh);
      // Children of a removed group return to the scene on the next reparenting pass.
      for (const child of [...record.mesh.children]) this._scene.add(child);
      record.geometry?.dispose();
      record.material?.dispose();
    }

    _syncObjects(layer, time, theme) {
      const THREE = this._THREE;
      const source = Array.isArray(layer.objects) ? layer.objects.slice(0, 40) : [];
      const seen = new Set();
      for (let index = 0; index < source.length; index++) {
        const object = source[index] || {};
        const id = String(object.id === undefined ? index : object.id);
        const geometryType = GEOMETRIES.includes(object.geometry) ? object.geometry : "box";
        const materialType = MATERIALS.includes(object.material) ? object.material : "standard";
        const structure = `${geometryType}/${materialType}`;
        seen.add(id);
        let record = this._objects.get(id);
        if (record && record.structure !== structure) {
          this._removeObject(record);
          this._objects.delete(id);
          record = null;
        }
        if (!record) {
          if (geometryType === "group") {
            const mesh = new THREE.Group();
            this._scene.add(mesh);
            record = { id, structure, geometry: null, material: null, mesh, alpha: 1, transparent: false, group: true };
          } else {
            const geometry = createGeometry(THREE, geometryType);
            const material = makeMaterial(THREE, materialType, this._environment);
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = materialType !== "gas";
            material.depthWrite = materialType !== "gas";
            mesh.receiveShadow = true;
            this._scene.add(mesh);
            record = { id, structure, geometry, material, mesh, alpha: 1, transparent: false };
          }
          this._objects.set(id, record);
        }
        record.parentId = object.parent === undefined ? null : String(object.parent);

        const values = {
          x: clamp(object.x, -50, 50, 0),
          y: clamp(object.y, -50, 50, 0),
          z: clamp(object.z, -50, 50, 0),
          rotationX: clamp(object.rotationX, -36000, 36000, 0),
          rotationY: clamp(object.rotationY, -36000, 36000, 0),
          rotationZ: clamp(object.rotationZ, -36000, 36000, 0),
          scaleX: clamp(object.scaleX, 0.001, 100, 1),
          scaleY: clamp(object.scaleY, 0.001, 100, 1),
          scaleZ: clamp(object.scaleZ, 0.001, 100, 1),
          speed: clamp(object.speed, -10, 10, 0),
          roughness: clamp(object.roughness, 0, 1, materialDefaults(materialType).roughness),
          metalness: clamp(object.metalness, 0, 1, materialDefaults(materialType).metalness),
          transmission: clamp(object.transmission, 0, 1, materialDefaults(materialType).transmission),
          ior: clamp(object.ior, 1, 2.5, materialDefaults(materialType).ior),
          amplitude: clamp(object.amplitude, 0, 1, 0.15),
          frequency: clamp(object.frequency, 0.1, 20, 2),
          seed: clamp(object.seed, 0, 65535, 1),
          opacity: clamp(object.opacity, 0, 1, 1),
        };
        if (Array.isArray(object.tracks) && object.tracks.length) {
          const engine =
            (typeof window !== "undefined" && window.MotionForge) ||
            (typeof globalThis !== "undefined" && globalThis.MotionForge);
          if (!engine || typeof engine.trackValue !== "function") {
            throw new Error("Motion3D animation tracks require MotionForge.trackValue.");
          }
          for (const track of object.tracks) {
            if (!track || !TRACKED_PROPERTIES.includes(track.property)) continue;
            values[track.property] = engine.trackValue(track, time, theme);
          }
        }
        for (const [property, min, max, fallback] of [
          ["x", -50, 50, 0],
          ["y", -50, 50, 0],
          ["z", -50, 50, 0],
          ["rotationX", -36000, 36000, 0],
          ["rotationY", -36000, 36000, 0],
          ["rotationZ", -36000, 36000, 0],
          ["scaleX", 0.001, 100, 1],
          ["scaleY", 0.001, 100, 1],
          ["scaleZ", 0.001, 100, 1],
          ["roughness", 0, 1, materialDefaults(materialType).roughness],
          ["metalness", 0, 1, materialDefaults(materialType).metalness],
          ["transmission", 0, 1, materialDefaults(materialType).transmission],
          ["ior", 1, 2.5, materialDefaults(materialType).ior],
          ["amplitude", 0, 1, 0.15],
          ["frequency", 0.1, 20, 2],
          ["opacity", 0, 1, 1],
        ]) {
          values[property] = clamp(values[property], min, max, fallback);
        }
        const resolved = resolveColor(object.color || materialDefaults(materialType).color, theme);
        const alpha = clamp(values.opacity * resolved.alpha, 0, 1, 1);
        const material = record.material;
        if (record.group) {
          record.mesh.position.set(values.x, values.y, values.z);
          record.mesh.rotation.set(degrees(values.rotationX), degrees(values.rotationY) + time * values.speed, degrees(values.rotationZ));
          record.mesh.scale.set(values.scaleX, values.scaleY, values.scaleZ);
          continue;
        }
        material.color.set(resolved.color);
        material.roughness = values.roughness;
        material.metalness = values.metalness;
        material.transmission = values.transmission;
        material.ior = values.ior;
        const transparent = alpha < 1 || materialType === "gas";
        const transmissionEnabled = values.transmission > 0;
        if (
          record.transparent !== transparent ||
          record.transmissionEnabled !== transmissionEnabled
        ) {
          material.transparent = transparent;
          material.needsUpdate = true;
          record.transparent = transparent;
          record.transmissionEnabled = transmissionEnabled;
        }
        record.alpha = alpha;
        material.opacity = alpha;

        const mesh = record.mesh;
        mesh.position.set(values.x, values.y, values.z);
        mesh.rotation.set(
          degrees(values.rotationX),
          degrees(values.rotationY) + time * values.speed,
          degrees(values.rotationZ),
        );
        mesh.scale.set(values.scaleX, values.scaleY, values.scaleZ);
        const shaderValues = material.userData.motionValues;
        if (shaderValues) {
          shaderValues.time = time * (layer.effectTimeScale ?? 1);
          shaderValues.amplitude = values.amplitude;
          shaderValues.frequency = values.frequency;
          shaderValues.phase = values.seed * 2.399963229728653;
          const uniforms = material.userData.motionUniforms;
          if (uniforms) {
            uniforms.uMotionTime.value = shaderValues.time;
            uniforms.uMotionAmplitude.value = shaderValues.amplitude;
            uniforms.uMotionFrequency.value = shaderValues.frequency;
            uniforms.uMotionPhase.value = shaderValues.phase;
          }
        }
      }
      for (const [id, record] of this._objects) {
        if (!seen.has(id)) {
          this._removeObject(record);
          this._objects.delete(id);
        }
      }
      // Attach children to their group pivots (validated: parents are groups, no cycles).
      for (const record of this._objects.values()) {
        const parent = record.parentId ? this._objects.get(record.parentId) : null;
        const target = parent && parent.group ? parent.mesh : this._scene;
        if (record.mesh.parent !== target) target.add(record.mesh);
      }
    }

    _setCamera(layer, width, height, theme) {
      const THREE = this._THREE;
      const distance = clamp(layer.cameraDistance, 2, 30, 6);
      const azimuth = degrees(clamp(layer.cameraAzimuth, -36000, 36000, 25));
      const elevation = degrees(clamp(layer.cameraElevation, -85, 85, 15));
      const fov = clamp(layer.fov, 15, 100, 45);
      const camera = this._camera;
      camera.fov = fov;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      camera.position.set(
        distance * Math.cos(elevation) * Math.sin(azimuth),
        distance * Math.sin(elevation),
        distance * Math.cos(elevation) * Math.cos(azimuth),
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld(true);

      const lightColor = resolveColor(layer.lightColor || "$text", theme);
      for (const child of this._scene.children) {
        if (child.isDirectionalLight) {
          child.intensity = clamp(layer.lightIntensity, 0, 20, 3);
          child.color.set(lightColor.color);
        }
      }
      this._reflectionCamera.fov = fov;
      this._reflectionCamera.aspect = width / height;
      this._reflectionCamera.near = camera.near;
      this._reflectionCamera.far = camera.far;
      this._reflectionCamera.updateProjectionMatrix();
      return THREE;
    }

    render(layer, time, width, height, theme) {
      if (this._disposed) throw new Error("Cannot render with a disposed Motion3D renderer.");
      this._initialize();
      const THREE = this._THREE;
      const w = Math.max(1, Math.floor(clamp(width, 1, 16384, 1)));
      const h = Math.max(1, Math.floor(clamp(height, 1, 16384, 1)));
      const t = Number.isFinite(Number(time)) ? Number(time) : 0;
      const palette = theme && typeof theme === "object" ? { ...DEFAULT_THEME, ...theme } : DEFAULT_THEME;
      const input = layer && typeof layer === "object" ? layer : {};
      if (w !== this._width || h !== this._height) {
        this._renderer.setSize(w, h, false);
        this._reflectionTarget.setSize(w, h);
        this._width = w;
        this._height = h;
      }
      this._syncObjects(input, t, palette);
      this._setCamera(input, w, h, palette);

      const mirror = input.mirror === true;
      this._ground.visible = input.ground !== false || mirror;
      const groundMaterial = mirror ? this._reflectionMaterial : this._groundBaseMaterial;
      if (this._ground.material !== groundMaterial) this._ground.material = groundMaterial;
      if (mirror) {
        const groundY = this._ground.position.y;
        const source = this._camera;
        const reflected = this._reflectionCamera;
        const target = new THREE.Vector3(0, 0, 0);
        source.getWorldDirection(target);
        target.add(source.position);
        reflected.position.set(source.position.x, 2 * groundY - source.position.y, source.position.z);
        reflected.up.set(source.up.x, -source.up.y, source.up.z);
        target.y = 2 * groundY - target.y;
        reflected.lookAt(target);
        reflected.updateMatrixWorld(true);
        this._ground.updateMatrixWorld(true);
        this._reflectionMatrix.set(
          0.5, 0, 0, 0.5,
          0, 0.5, 0, 0.5,
          0, 0, 0.5, 0.5,
          0, 0, 0, 1,
        );
        this._reflectionMatrix
          .multiply(reflected.projectionMatrix)
          .multiply(reflected.matrixWorldInverse)
          .multiply(this._ground.matrixWorld);

        const visible = this._ground.visible;
        const clippingPlanes = this._renderer.clippingPlanes;
        this._ground.visible = false;
        try {
          this._renderer.clippingPlanes = [this._reflectionClip];
          this._renderer.setRenderTarget(this._reflectionTarget);
          this._renderer.clear(true, true, true);
          this._renderer.render(this._scene, reflected);
        } finally {
          this._ground.visible = visible;
          this._renderer.clippingPlanes = clippingPlanes;
          this._renderer.setRenderTarget(null);
        }
      }
      this._renderer.setRenderTarget(null);
      this._renderer.clear(true, true, true);
      this._renderer.render(this._scene, this._camera);
      return this._renderer.domElement;
    }

    dispose() {
      if (this._disposed) return;
      this._disposed = true;
      if (!this._renderer) return;
      for (const record of this._objects.values()) this._removeObject(record);
      this._objects.clear();
      this._scene.remove(this._ground);
      this._ground.geometry.dispose();
      this._groundBaseMaterial.dispose();
      this._reflectionMaterial.dispose();
      this._reflectionTarget.dispose();
      this._environmentTarget.dispose();
      for (const child of this._scene.children) {
        if (child.shadow && typeof child.shadow.dispose === "function") child.shadow.dispose();
      }
      this._renderer.dispose();
      this._renderer = null;
      this._scene = null;
      this._camera = null;
      this._reflectionCamera = null;
      this._reflectionTarget = null;
      this._environment = null;
      this._environmentTarget = null;
      this._ground = null;
      this._groundBaseMaterial = null;
      this._reflectionMaterial = null;
    }
  }

  return {
    Renderer,
    GEOMETRIES,
    MATERIALS,
    TRACKED_PROPERTIES,
    resolveColor,
  };
});
