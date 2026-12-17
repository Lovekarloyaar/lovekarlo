/**
 * Shared spatial constants & exact original Love Karlo website chapter options.
 */

export const SLAB_WIDTH = 16.4;
export const SLAB_DEPTH = 14.2;
export const SLAB_HEIGHT = 1.05;
export const GROUND_Y = 0;

/** Inner fenced courtyard boundaries where couple, pets, and props live cleanly. */
export const COURTYARD_BOUNDS = {
  minX: -5.85,
  maxX: 5.85,
  minZ: -4.85,
  maxZ: 6.15,
};

/** Extended forward roaming corridor so pets & butterflies travel seamlessly from the couple toward the viewer. */
export const ROAM_BOUNDS = {
  minX: -5.4,
  maxX: 5.4,
  minZ: -4.4,
  maxZ: 18.2,
};

/** Fence rail alignment (leaves +Z front completely open to the camera). */
export const FENCE_RECT = {
  leftX: -6.15,
  rightX: 6.15,
  backZ: -5.15,
  frontZ: 6.35,
};

export const COUPLE_CENTER = { x: 0, z: 11.25, radius: 1.52 };

/** Exact 6 chapters from Love Karlo's original homepage (LanternLanding / romanceStages). */
export const ACTION_OPTIONS = [
  { id: "the-spark", label: "I. The Spark" },
  { id: "dating", label: "II. Dating" },
  { id: "first-year", label: "III. The First Year" },
  { id: "proposal", label: "IV. The Proposal" },
  { id: "marriage", label: "V. Marriage" },
  { id: "lifetime", label: "VI. Lifetime Romance" },
];
