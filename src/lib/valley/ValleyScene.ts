import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ValleyAudioStore } from "./audio";
import {
  ambientFragmentShader,
  ambientVertexShader,
  flowerFragmentShader,
  flowerVertexShader,
  SplitRgbNoiseVignetteShader,
} from "./shaders";
import { createValleyAtlasTexture } from "./textures";

const FLOWER_PALETTE = [
  new THREE.Color("#ff5b3b"), // coral flame
  new THREE.Color("#ff7b47"), // warm tangerine
  new THREE.Color("#ffd24c"), // golden marigold
  new THREE.Color("#f5a623"), // amber glow
  new THREE.Color("#eb4b98"), // vibrant magenta
  new THREE.Color("#c06cf5"), // orchid violet
  new THREE.Color("#8a5cf6"), // night indigo-violet
  new THREE.Color("#f5efe2"), // moonlight cream
  new THREE.Color("#ffd0df"), // blush petal
];

const LEAF_PALETTE = [
  new THREE.Color("#183d25"),
  new THREE.Color("#215433"),
  new THREE.Color("#2e6f40"),
  new THREE.Color("#3b854d"),
];

/**
 * Deterministic PRNG so the flower valley always forms a balanced composition.
 */
function createRng(seed = 4219) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class ValleyScene {
  private container: HTMLElement;
  private onLoaded: () => void;
  private onIntroDone: () => void;
  private audioStore: ValleyAudioStore;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private postPass: ShaderPass;
  private atlasTexture: THREE.CanvasTexture;

  private flowerMaterial: THREE.ShaderMaterial;
  private ambientMaterial: THREE.ShaderMaterial;
  private valleyGeometry: THREE.BufferGeometry;
  private ambientGeometry: THREE.BufferGeometry;
  private curve: THREE.CatmullRomCurve3;

  private rafId: number | null = null;
  private clock = new THREE.Clock();
  private pathProgress = 0.04;
  private scrollVelocity = 0;
  private lastTouchY: number | null = null;
  private isInView = true;
  private isTabVisible = true;
  private io: IntersectionObserver | null = null;
  private lastRenderMs = 0;

  // Reusable scratch vectors to avoid per-frame allocations inside animate()
  private readonly worldUp = new THREE.Vector3(0, 1, 0);
  private readonly tmpForward = new THREE.Vector3();
  private readonly tmpRight = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3();
  private readonly tmpCamPos = new THREE.Vector3();
  private readonly tmpLookTarget = new THREE.Vector3();

  private targetMouse = new THREE.Vector2(0, 0);
  private currentMouse = new THREE.Vector2(0, 0);
  private mouseActive = 0;
  private targetMouseActive = 0;

  private hoverProgress = 0;
  private targetHover = 0;
  private introProgress = 0;
  private loadedFired = false;
  private introFired = false;
  private disposed = false;

  constructor(
    rootEl: HTMLElement,
    onLoaded: () => void,
    onIntroDone: () => void,
    audioStore: ValleyAudioStore
  ) {
    const canvasHost =
      (rootEl.querySelector(".js-canvas-container") as HTMLElement | null) ??
      rootEl;
    this.container = canvasHost;
    this.onLoaded = onLoaded;
    this.onIntroDone = onIntroDone;
    this.audioStore = audioStore;

    const width = window.innerWidth || 1600;
    const height = window.innerHeight || 900;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 140);

    this.atlasTexture = createValleyAtlasTexture();
    this.curve = this.createCameraPath();

    const { geometry: valleyGeo } = this.buildValleyGeometry();
    this.valleyGeometry = valleyGeo;
    this.flowerMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uViewport: { value: new THREE.Vector2(width, height) },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uMouseActive: { value: 0 },
        uHover: { value: 0 },
        uIntro: { value: 0 },
        uAtlas: { value: this.atlasTexture },
      },
      vertexShader: flowerVertexShader,
      fragmentShader: flowerFragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
    });

    const valleyPoints = new THREE.Points(valleyGeo, this.flowerMaterial);
    valleyPoints.frustumCulled = false;
    this.scene.add(valleyPoints);

    const ambientGeo = this.buildAmbientParticles();
    this.ambientGeometry = ambientGeo;
    this.ambientMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uViewportHeight: { value: height },
        uIntro: { value: 0 },
        uAtlas: { value: this.atlasTexture },
      },
      vertexShader: ambientVertexShader,
      fragmentShader: ambientFragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });

    const ambientPoints = new THREE.Points(ambientGeo, this.ambientMaterial);
    ambientPoints.frustumCulled = false;
    this.scene.add(ambientPoints);

    // Post-processing pipeline: Render -> Bloom -> Split-RGB + Noise + Dynamic Vignette
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.floor(width / 2), Math.floor(height / 2)),
      0.68,
      0.55,
      0.38
    );
    this.composer.addPass(this.bloomPass);

    this.postPass = new ShaderPass(SplitRgbNoiseVignetteShader);
    this.composer.addPass(this.postPass);

    this.bindEvents();
    this.isTabVisible = !document.hidden;
    this.io = new IntersectionObserver(
      (entries) => {
        this.isInView = entries[0]?.isIntersecting ?? true;
        this.syncLoop();
      },
      { threshold: 0.01 }
    );
    this.io.observe(this.container);
    this.animate();
  }

  private createCameraPath(): THREE.CatmullRomCurve3 {
    const waypoints: THREE.Vector3[] = [];
    const segments = 16;
    const radiusX = 76;
    const radiusZ = 62;

    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      const x = Math.cos(t) * radiusX + Math.sin(t * 2) * 16;
      const z = Math.sin(t) * radiusZ + Math.cos(t * 3) * 12;
      const y = 3.2 + Math.sin(t * 3) * 1.8 + Math.cos(t * 2) * 1.1;
      waypoints.push(new THREE.Vector3(x, y, z));
    }

    return new THREE.CatmullRomCurve3(waypoints, true, "catmullrom", 0.5);
  }

  private buildValleyGeometry(): { geometry: THREE.BufferGeometry } {
    const rng = createRng(889154);
    const leafCount = 2600;
    const flowerCount = 5800;
    const total = leafCount + flowerCount;

    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const scales = new Float32Array(total);
    const tiles = new Float32Array(total);
    const isLeaf = new Float32Array(total);
    const seeds = new Float32Array(total);
    const disperseDirs = new Float32Array(total * 3);

    const worldUp = new THREE.Vector3(0, 1, 0);
    const point = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const disperse = new THREE.Vector3();

    // Populate leaves first so they layer naturally behind the flowers
    for (let i = 0; i < total; i++) {
      const leaf = i < leafCount;
      const t = rng();
      this.curve.getPointAt(t, point);
      this.curve.getTangentAt(t, tangent).normalize();
      right.crossVectors(tangent, worldUp).normalize();
      up.crossVectors(right, tangent).normalize();

      // Distribute across left and right valley banks, keeping center lane open & readable
      const sideSign = rng() < 0.5 ? -1 : 1;
      const radialBias = Math.pow(rng(), 0.72);
      const lateralDist = 2.4 + radialBias * (leaf ? 22.0 : 19.5);
      const sideOffset = sideSign * lateralDist;

      // Valley walls curve upward from the sunken path floor
      const bankSlope = Math.pow(Math.max(lateralDist - 2.4, 0) / 19.5, 1.38);
      const ridgeHeight = bankSlope * 11.5 - 3.6 + (rng() - 0.5) * 2.2;

      // Scatter some low foreground flowers slightly closer to the floor edges
      const floorSprinkle = !leaf && rng() < 0.14;
      const finalSide = floorSprinkle ? (rng() - 0.5) * 6.5 : sideOffset;
      const finalHeight = floorSprinkle
        ? -3.4 + (rng() - 0.5) * 0.9
        : ridgeHeight + (leaf ? -0.45 : 0.25);

      const posX =
        point.x + right.x * finalSide + up.x * finalHeight + tangent.x * (rng() - 0.5) * 1.5;
      const posY =
        point.y + right.y * finalSide + up.y * finalHeight + tangent.y * (rng() - 0.5) * 1.5;
      const posZ =
        point.z + right.z * finalSide + up.z * finalHeight + tangent.z * (rng() - 0.5) * 1.5;

      positions[i * 3] = posX;
      positions[i * 3 + 1] = posY;
      positions[i * 3 + 2] = posZ;

      // Regional color clustering along the spline so rich color patches appear
      const clusterWave = Math.sin(t * Math.PI * 10 + sideSign * 1.4);
      if (leaf) {
        const c = LEAF_PALETTE[Math.floor(rng() * LEAF_PALETTE.length)];
        const shade = 0.75 + rng() * 0.45;
        colors[i * 3] = c.r * shade;
        colors[i * 3 + 1] = c.g * shade;
        colors[i * 3 + 2] = c.b * shade;
        scales[i] = 1.65 + rng() * 1.9;
        tiles[i] = rng() < 0.5 ? 4 : 5;
        isLeaf[i] = 1.0;
      } else {
        const paletteIdx = Math.floor(
          ((clusterWave * 0.5 + 0.5) * 0.55 + rng() * 0.45) * FLOWER_PALETTE.length
        ) % FLOWER_PALETTE.length;
        const c = FLOWER_PALETTE[paletteIdx];
        const lum = 0.85 + rng() * 0.42;
        colors[i * 3] = Math.min(c.r * lum, 1.35);
        colors[i * 3 + 1] = Math.min(c.g * lum, 1.35);
        colors[i * 3 + 2] = Math.min(c.b * lum, 1.35);
        scales[i] = 1.05 + Math.pow(rng(), 1.4) * 2.15;
        tiles[i] = Math.floor(rng() * 4);
        isLeaf[i] = 0.0;
      }

      seeds[i] = rng();

      // Outward radial dispersion vector for hover transition
      disperse
        .set(
          right.x * sideSign * (0.6 + rng()) + (rng() - 0.5) * 0.8,
          up.y * (0.4 + rng() * 0.9) + (rng() - 0.3) * 0.8,
          right.z * sideSign * (0.6 + rng()) + (rng() - 0.5) * 0.8
        )
        .normalize();
      disperseDirs[i * 3] = disperse.x;
      disperseDirs[i * 3 + 1] = disperse.y;
      disperseDirs[i * 3 + 2] = disperse.z;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aTile", new THREE.BufferAttribute(tiles, 1));
    geometry.setAttribute("aIsLeaf", new THREE.BufferAttribute(isLeaf, 1));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute(
      "aDisperseDir",
      new THREE.BufferAttribute(disperseDirs, 3)
    );

    return { geometry };
  }

  private buildAmbientParticles(): THREE.BufferGeometry {
    const rng = createRng(9931);
    const dustCount = 520;
    const rayCount = 26;
    const total = dustCount + rayCount;

    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const scales = new Float32Array(total);
    const tiles = new Float32Array(total);
    const seeds = new Float32Array(total);

    const point = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < total; i++) {
      const isRay = i >= dustCount;
      const t = rng();
      this.curve.getPointAt(t, point);
      this.curve.getTangentAt(t, tangent).normalize();
      right.crossVectors(tangent, worldUp).normalize();

      const side = (rng() - 0.5) * (isRay ? 26 : 32);
      const height = isRay ? 3 + rng() * 9 : -2 + rng() * 14;

      positions[i * 3] = point.x + right.x * side;
      positions[i * 3 + 1] = point.y + height;
      positions[i * 3 + 2] = point.z + right.z * side;

      if (isRay) {
        colors[i * 3] = 0.22;
        colors[i * 3 + 1] = 0.24;
        colors[i * 3 + 2] = 0.34;
        scales[i] = 16 + rng() * 18;
        tiles[i] = 7;
      } else {
        const warm = rng() < 0.65;
        colors[i * 3] = warm ? 0.96 : 0.72;
        colors[i * 3 + 1] = warm ? 0.88 : 0.68;
        colors[i * 3 + 2] = warm ? 0.74 : 0.98;
        scales[i] = 0.32 + rng() * 0.55;
        tiles[i] = 6;
      }

      seeds[i] = rng();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aTile", new THREE.BufferAttribute(tiles, 1));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    return geometry;
  }

  private handleWheel = (e: WheelEvent) => {
    this.scrollVelocity += e.deltaY * 0.000018;
  };

  private handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      this.lastTouchY = e.touches[0].clientY;
    }
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 0 || this.lastTouchY === null) return;
    const currentY = e.touches[0].clientY;
    const deltaY = this.lastTouchY - currentY;
    this.lastTouchY = currentY;
    // 20x touch multiplier per valley scroller spec
    this.scrollVelocity += deltaY * 0.000018 * 20;
  };

  private handleTouchEnd = () => {
    this.lastTouchY = null;
  };

  private handlePointerMove = (e: PointerEvent) => {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.targetMouse.x = (e.clientX / w) * 2 - 1;
    this.targetMouse.y = -(e.clientY / h) * 2 + 1;
    this.targetMouseActive = 1;
  };

  private handlePointerLeave = () => {
    this.targetMouseActive = 0;
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = window.innerWidth || 1600;
    const height = window.innerHeight || 900;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(Math.floor(width / 2), Math.floor(height / 2));

    this.flowerMaterial.uniforms.uViewport.value.set(width, height);
    this.flowerMaterial.uniforms.uPixelRatio.value = pixelRatio;
    this.ambientMaterial.uniforms.uViewportHeight.value = height;
    this.ambientMaterial.uniforms.uPixelRatio.value = pixelRatio;
  };

  private bindEvents(): void {
    window.addEventListener("wheel", this.handleWheel, { passive: true });
    window.addEventListener("touchstart", this.handleTouchStart, {
      passive: true,
    });
    window.addEventListener("touchmove", this.handleTouchMove, {
      passive: true,
    });
    window.addEventListener("touchend", this.handleTouchEnd, { passive: true });
    window.addEventListener("pointermove", this.handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerleave", this.handlePointerLeave);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("resize", this.handleResize);
  }

  private handleVisibilityChange = () => {
    this.isTabVisible = !document.hidden;
    this.syncLoop();
  };

  private syncLoop(): void {
    if (this.disposed) return;
    const shouldRun = this.isInView && this.isTabVisible;
    if (shouldRun && this.rafId === null) {
      this.clock.getDelta(); // reset delta after pause
      this.lastRenderMs = 0;
      this.animate();
    } else if (!shouldRun && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public startHoverTransition(): void {
    this.targetHover = 1;
    this.audioStore.setHoverMuffled(true);
  }

  public stopHoverTransition(): void {
    this.targetHover = 0;
    this.audioStore.setHoverMuffled(false);
  }

  private animate = (now = performance.now()) => {
    if (this.disposed || !this.isInView || !this.isTabVisible) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);

    // Cap at ~60fps so 120Hz/144Hz displays don't over-render bloom passes
    if (this.lastRenderMs && now - this.lastRenderMs < 15.5) {
      return;
    }
    this.lastRenderMs = now;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Ease hover transition (stops flight and disperses flowers into floating particles)
    this.hoverProgress += (this.targetHover - this.hoverProgress) * Math.min(dt * 3.2, 1);

    // Smooth mouse tracking
    this.currentMouse.lerp(this.targetMouse, Math.min(dt * 6.5, 1));
    this.mouseActive +=
      (this.targetMouseActive - this.mouseActive) * Math.min(dt * 4.5, 1);

    // Intro fade-in
    if (this.introProgress < 1) {
      this.introProgress = Math.min(1, this.introProgress + dt * 1.55);
    }

    // Virtual scroller + idle drift (eased to zero during hover transition)
    const flightFactor = 1 - this.hoverProgress;
    const idleDrift = 0.0082 * flightFactor;
    this.scrollVelocity *= Math.pow(0.06, dt);
    const step = (idleDrift + this.scrollVelocity * 18.0 * flightFactor) * dt;
    this.pathProgress = (((this.pathProgress + step) % 1) + 1) % 1;

    const speedBoost = Math.min(Math.abs(this.scrollVelocity) * 160, 1.0);

    // Position camera along path and look ahead with subtle mouse tilt
    this.curve.getPointAt(this.pathProgress, this.tmpCamPos);
    const lookT = (this.pathProgress + 0.022) % 1;
    this.curve.getPointAt(lookT, this.tmpLookTarget);

    // Subtle mouse tilt toward cursor using pre-allocated vectors
    this.tmpForward.subVectors(this.tmpLookTarget, this.tmpCamPos).normalize();
    this.tmpRight.crossVectors(this.tmpForward, this.worldUp).normalize();
    this.tmpUp.crossVectors(this.tmpRight, this.tmpForward).normalize();

    this.tmpLookTarget.addScaledVector(this.tmpRight, this.currentMouse.x * 1.45);
    this.tmpLookTarget.addScaledVector(this.tmpUp, this.currentMouse.y * 0.95);

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpLookTarget);

    // Update shader uniforms
    this.flowerMaterial.uniforms.uTime.value = elapsed;
    this.flowerMaterial.uniforms.uMouse.value.copy(this.currentMouse);
    this.flowerMaterial.uniforms.uMouseActive.value = this.mouseActive;
    this.flowerMaterial.uniforms.uHover.value = this.hoverProgress;
    this.flowerMaterial.uniforms.uIntro.value = this.introProgress;

    this.ambientMaterial.uniforms.uTime.value = elapsed;
    this.ambientMaterial.uniforms.uIntro.value = this.introProgress;

    this.postPass.uniforms.uTime.value = elapsed;
    this.postPass.uniforms.uSpeedBoost.value = speedBoost;

    this.composer.render();

    if (!this.loadedFired) {
      this.loadedFired = true;
      this.onLoaded();
    }

    if (this.introProgress >= 0.72) {
      if (!this.introFired) {
        this.introFired = true;
      }
      this.onIntroDone();
    }
  };

  public destroy(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }

    window.removeEventListener("wheel", this.handleWheel);
    window.removeEventListener("touchstart", this.handleTouchStart);
    window.removeEventListener("touchmove", this.handleTouchMove);
    window.removeEventListener("touchend", this.handleTouchEnd);
    window.removeEventListener("pointermove", this.handlePointerMove);
    document.removeEventListener("pointerleave", this.handlePointerLeave);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    window.removeEventListener("resize", this.handleResize);
    this.io?.disconnect();

    this.atlasTexture.dispose();
    this.valleyGeometry.dispose();
    this.ambientGeometry.dispose();
    this.flowerMaterial.dispose();
    this.ambientMaterial.dispose();
    this.composer.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
