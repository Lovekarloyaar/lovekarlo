import * as THREE from "three";

/**
 * Shared procedural MeshStandardMaterial helper (flatShading: true for faceted look).
 * Tracks created materials/geometries cleanly for disposal.
 */
export function createPaletteRegistry() {
  const materials = [];
  const geometries = [];

  const mat = (hex, opts = {}) => {
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      flatShading: opts.flatShading ?? true,
      roughness: opts.roughness ?? 0.85,
      metalness: opts.metalness ?? 0.04,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
    });
    materials.push(m);
    return m;
  };

  const trackGeo = (geo) => {
    geometries.push(geo);
    return geo;
  };

  const disposeAll = () => {
    for (let i = 0; i < geometries.length; i++) geometries[i].dispose();
    for (let i = 0; i < materials.length; i++) materials[i].dispose();
  };

  return { mat, trackGeo, disposeAll };
}

/** Deterministic pseudo-random generator for reproducible garden layouts. */
export function createSeededRandom(seed = 4201) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
