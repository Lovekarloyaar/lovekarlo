import * as THREE from "three";
import { COUPLE_CENTER } from "./constants.js";
import { createPaletteRegistry } from "./materials.js";
import { createDiorama } from "./diorama.js";
import { createButterflies } from "./butterflies.js";
import { createPets } from "./pets.js";
import { CoupleController } from "./coupleController.js";

/**
 * Mounts the locked-camera low-poly 3D sakura courtyard scene into a host DOM element.
 * Handles ResizeObserver sizing, pixel ratio cap (<= 2), pointer raycast butterflies,
 * autonomous pets, and Option -> CoupleController action state transitions.
 */
export function mountCourtyardScene(container) {
  if (!container) {
    throw new Error("mountCourtyardScene requires a valid DOM container.");
  }

  const registry = createPaletteRegistry();
  const scene = new THREE.Scene();
  // Fresh spring mist blends distant sage hills seamlessly into backlit blush-sky gradient
  scene.fog = new THREE.Fog(0xe2d6e0, 44, 92);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  // Locked elevated front-3/4 isometric perspective camera (zero orbit/zoom/pan)
  const camera = new THREE.PerspectiveCamera(33, 1, 0.5, 110);
  const lookTarget = new THREE.Vector3(0, 2.0, -0.35);

  // Luminous Spring Sky Fill + Sunlit Golden-Afternoon Directional Light + Balanced Hero Highlight
  const hemiLight = new THREE.HemisphereLight(0xdeecff, 0xb89674, 1.2);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffefd0, 2.12);
  sunLight.position.set(11.5, 17.5, 18.0);
  sunLight.target.position.set(0, 0, 8.5);
  scene.add(sunLight.target);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 56;
  const shadowExtent = 19.5;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xd9d2ff, 0.56);
  rimLight.position.set(-11, 8.5, -10);
  scene.add(rimLight);

  // Soft controlled front key light & subtle rim sculpting the couple without washing skin tones
  const coupleKeySpot = new THREE.SpotLight(0xfff9ef, 2.85, 16, Math.PI * 0.22, 0.78, 1.1);
  coupleKeySpot.position.set(0, 4.4, COUPLE_CENTER.z + 4.2);
  coupleKeySpot.target.position.set(COUPLE_CENTER.x, 1.1, COUPLE_CENTER.z);
  scene.add(coupleKeySpot);
  scene.add(coupleKeySpot.target);

  const coupleRimFill = new THREE.PointLight(0xeef6ff, 0.72, 6.2, 1.6);
  coupleRimFill.position.set(0, 2.35, COUPLE_CENTER.z - 1.65);
  scene.add(coupleRimFill);

  // Build modular 3D subsystems
  const diorama = createDiorama(registry);
  scene.add(diorama.group);

  const coupleController = new CoupleController(registry);
  scene.add(coupleController.group);

  const pets = createPets(registry, { obstacles: diorama.obstacles });
  scene.add(pets.group);

  const butterflies = createButterflies(registry, 10);
  scene.add(butterflies.group);

  // Responsive ResizeObserver framing courtyard cleanly in lower-center on desktop & mobile
  const syncCameraAndSize = (width, height) => {
    const safeW = Math.max(width || window.innerWidth || 390, 200);
    const safeH = Math.max(height || window.innerHeight || 640, 200);
    const aspect = safeW / safeH;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(safeW, safeH, false);

    if (aspect < 0.85) {
      // Portrait / mobile distortion-free framing: large centered couple framed by arching Sakura boughs & Moon-Gate
      camera.fov = 42;
      const mobileDist = Math.min(22.0, Math.max(17.8, 9.1 / Math.max(aspect, 0.4)));
      camera.position.set(0, 1.62, mobileDist);
      lookTarget.set(0, 1.34, 8.8);
    } else if (aspect < 1.2) {
      // Tablet / square framing centered smoothly on couple & surrounding courtyard
      camera.fov = 39;
      camera.position.set(0, 1.68, 20.4);
      lookTarget.set(0, 1.35, 7.2);
    } else {
      // Desktop architectural normal-lens waist framing (zero wide-angle stretch, balanced skyline & flanks)
      camera.fov = 34;
      camera.position.set(0, 1.72, 18.8);
      lookTarget.set(0, 1.36, 6.2);
    }

    camera.aspect = aspect;
    camera.lookAt(lookTarget);
    camera.updateProjectionMatrix();
  };

  syncCameraAndSize(container.clientWidth, container.clientHeight);

  const resizeObserver = new ResizeObserver((entries) => {
    for (let i = 0; i < entries.length; i++) {
      const { width, height } = entries[i].contentRect;
      syncCameraAndSize(width, height);
    }
  });
  resizeObserver.observe(container);

  // Pointer & Tap Raycasting for Butterfly Avoidance (zero camera movement)
  const updateFromClientXY = (clientX, clientY, isTap) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      butterflies.clearPointer();
      return;
    }
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    butterflies.updatePointerRay(ndcX, ndcY, camera, isTap);
  };

  const onPointerMove = (e) => updateFromClientXY(e.clientX, e.clientY, false);
  const onPointerDown = (e) => updateFromClientXY(e.clientX, e.clientY, true);
  const onPointerLeave = () => butterflies.clearPointer();

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  renderer.domElement.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave, { passive: true });

  // Fixed-cap 60fps loop with strict non-negative clamped delta-time & offscreen pause
  let rafId = 0;
  let lastTime = null;
  let elapsed = 0;
  let isVisible = true;
  let disposed = false;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const animate = (now) => {
    if (disposed || !isVisible) {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(animate);
    if (lastTime === null) lastTime = now;
    const rawDt = (now - lastTime) * 0.001;
    lastTime = now;
    const dt = Math.max(0, Math.min(rawDt, 0.05)) * (reducedMotion ? 0.25 : 1);
    elapsed += dt;

    diorama.update(dt, elapsed);
    pets.update(dt, elapsed);
    butterflies.update(dt, elapsed);
    coupleController.update(dt, elapsed);

    renderer.render(scene, camera);
  };

  // Render first frame synchronously so canvas is never blank on paint
  renderer.render(scene, camera);
  rafId = window.requestAnimationFrame(animate);

  const visObserver = new IntersectionObserver(
    (entries) => {
      const visibleNow = entries.some((entry) => entry.isIntersecting);
      if (visibleNow && !isVisible && !disposed) {
        isVisible = true;
        lastTime = null;
        if (!rafId) rafId = window.requestAnimationFrame(animate);
      } else if (!visibleNow) {
        isVisible = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    },
    { threshold: 0.02 }
  );
  visObserver.observe(container);

  // Expose reference for clean programmatic integration
  window.__lovekarloCoupleController = coupleController;

  const dispose = () => {
    disposed = true;
    window.cancelAnimationFrame(rafId);
    visObserver.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerleave", onPointerLeave);
    coupleController.dispose();
    registry.disposeAll();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
    if (window.__lovekarloCoupleController === coupleController) {
      delete window.__lovekarloCoupleController;
    }
  };

  return {
    coupleController,
    dispose,
  };
}
