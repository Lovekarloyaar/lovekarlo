import * as THREE from "three";
import { COURTYARD_BOUNDS, COUPLE_CENTER, ROAM_BOUNDS } from "./constants.js";
import { createSeededRandom } from "./materials.js";

function corridorHalfWidth(z) {
  return Math.max(1.5, Math.min(ROAM_BOUNDS.maxX - 0.35, 5.2 - Math.max(0, z - 5.2) * 0.24));
}

/**
 * Dainty low-poly garden butterflies (true insect scale, rounded swallowtail wings, tiny antennae,
 * quick flutter-and-glide rhythm hovering near flowers & shrubs — clearly distinct from falling petals and never bird-sized).
 */
export function createButterflies(registry, count = 10) {
  const root = new THREE.Group();
  root.name = "GardenButterflies";
  const rng = createSeededRandom(9081);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const flightPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.95);
  const pointerWorld = new THREE.Vector3();
  const scratchDelta = new THREE.Vector3();
  const scratchLook = new THREE.Vector3();

  let pointerActive = false;
  let tapBoostTimer = 0;

  // Rounded delicate butterfly forewing + scalloped hindwing hinged along x = 0 thorax
  const upperWingShape = new THREE.Shape();
  upperWingShape.moveTo(0, 0.01);
  upperWingShape.quadraticCurveTo(0.08, 0.14, 0.17, 0.09);
  upperWingShape.quadraticCurveTo(0.19, 0.02, 0.09, -0.015);
  upperWingShape.lineTo(0.015, -0.01);
  upperWingShape.closePath();

  const lowerWingShape = new THREE.Shape();
  lowerWingShape.moveTo(0.01, -0.01);
  lowerWingShape.quadraticCurveTo(0.14, -0.025, 0.125, -0.11);
  lowerWingShape.quadraticCurveTo(0.06, -0.14, 0.01, -0.065);
  lowerWingShape.closePath();

  const upperGeo = registry.trackGeo(new THREE.ShapeGeometry(upperWingShape, 5));
  upperGeo.rotateX(-Math.PI / 2);
  const lowerGeo = registry.trackGeo(new THREE.ShapeGeometry(lowerWingShape, 5));
  lowerGeo.rotateX(-Math.PI / 2);

  // Tiny compact thorax & abdomen (zero long bird beak/tail) + hair-thin antennae
  const bodyGeo = registry.trackGeo(new THREE.CylinderGeometry(0.011, 0.009, 0.09, 5));
  bodyGeo.rotateX(Math.PI / 2);
  const antennaGeo = registry.trackGeo(new THREE.CylinderGeometry(0.002, 0.002, 0.048, 4));

  const bodyMat = registry.mat(0x231d26, { roughness: 0.6, flatShading: false });
  // Vivid jewel-bright Monarch/Morpho colors completely distinct from pink/white sakura petals
  const jewelColors = [0xf59e0b, 0x0284c7, 0x9333ea, 0x0d9488, 0xf97316];
  const wingMats = jewelColors.map((hex) =>
    registry.mat(hex, {
      roughness: 0.36,
      emissive: hex,
      emissiveIntensity: 0.2,
      side: THREE.DoubleSide,
    })
  );

  // Distribute dainty butterflies hovering over side planters, azalea beds, pond, & path shrubs
  const flowerAnchors = [
    [-3.15, 4.95],
    [3.15, 4.95],
    [-3.85, -2.1],
    [3.65, 1.4],
    [-2.75, 8.75],
    [2.75, 8.75],
    [-2.45, 11.2],
    [2.45, 11.2],
    [-2.15, 13.0],
    [2.15, 13.0],
  ];

  const butterflies = [];
  for (let i = 0; i < count; i++) {
    const mat = wingMats[i % wingMats.length];
    const holder = new THREE.Group();

    const body = new THREE.Mesh(bodyGeo, bodyMat);
    holder.add(body);

    [-1, 1].forEach((side) => {
      const ant = new THREE.Mesh(antennaGeo, bodyMat);
      ant.position.set(side * 0.012, 0.015, 0.052);
      ant.rotation.set(0.65, 0, side * -0.35);
      holder.add(ant);
    });

    const rightWing = new THREE.Group();
    const rUpper = new THREE.Mesh(upperGeo, mat);
    const rLower = new THREE.Mesh(lowerGeo, mat);
    rightWing.add(rUpper, rLower);
    holder.add(rightWing);

    const leftWing = new THREE.Group();
    const lUpper = new THREE.Mesh(upperGeo, mat);
    const lLower = new THREE.Mesh(lowerGeo, mat);
    lUpper.scale.x = -1;
    lLower.scale.x = -1;
    leftWing.add(lUpper, lLower);
    holder.add(leftWing);

    // True dainty butterfly insect proportions (~0.16..0.22 total wingspan)
    const scale = 0.44 + rng() * 0.14;
    holder.scale.setScalar(scale);

    const [anchorX, anchorZ] = flowerAnchors[i % flowerAnchors.length];
    const centerX = anchorX + (rng() - 0.5) * 0.55;
    const centerZ = anchorZ + (rng() - 0.5) * 0.65;

    const data = {
      holder,
      leftWing,
      rightWing,
      centerX,
      centerZ,
      baseY: 0.48 + rng() * 0.68, // Low gentle hover near planters, blossoms, & path stones
      ampX: 0.45 + rng() * 0.55,
      ampZ: 0.45 + rng() * 0.55,
      ampY: 0.16 + rng() * 0.14,
      freqX: 0.55 + rng() * 0.45,
      freqZ: 0.48 + rng() * 0.4,
      freqY: 1.5 + rng() * 0.9,
      phase: rng() * Math.PI * 2,
      flapSpeed: 21.0 + rng() * 6.5, // Quick crisp butterfly flutter bursts
      repelOffset: new THREE.Vector3(),
      repelVel: new THREE.Vector3(),
      startle: 0,
    };

    holder.position.set(centerX, data.baseY, centerZ);
    root.add(holder);
    butterflies.push(data);
  }

  const updatePointerRay = (ndcX, ndcY, camera, isTap = false) => {
    pointerNdc.set(ndcX, ndcY);
    raycaster.setFromCamera(pointerNdc, camera);
    if (raycaster.ray.intersectPlane(flightPlane, pointerWorld)) {
      pointerActive = true;
      if (isTap) tapBoostTimer = 0.65;
    }
  };

  const clearPointer = () => {
    pointerActive = false;
  };

  const update = (dt, elapsed) => {
    if (tapBoostTimer > 0) {
      tapBoostTimer = Math.max(0, tapBoostTimer - dt);
    }
    const interactRadius = tapBoostTimer > 0 ? 2.8 : 2.1;
    const repelStrength = tapBoostTimer > 0 ? 8.5 : 5.5;
    const maxFlightZ = Math.min(ROAM_BOUNDS.maxZ - 0.4, 14.0);

    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies[i];

      // Quick figure-eight flower-hovering motion (distinct from linear bird flight)
      const wobbleX =
        Math.sin(elapsed * b.freqX + b.phase) * b.ampX +
        Math.sin(elapsed * 2.1 + b.phase * 1.7) * 0.14;
      const wobbleZ =
        Math.cos(elapsed * b.freqZ + b.phase * 1.3) * b.ampZ +
        Math.cos(elapsed * 1.85 + b.phase * 0.9) * 0.14;

      const targetZ = THREE.MathUtils.clamp(
        b.centerZ + wobbleZ,
        Math.max(COURTYARD_BOUNDS.minZ + 0.5, ROAM_BOUNDS.minZ + 0.5),
        maxFlightZ
      );
      const xLimTarget = corridorHalfWidth(targetZ);
      let targetX = THREE.MathUtils.clamp(b.centerX + wobbleX, -xLimTarget, xLimTarget);

      // Keep clear of centerpiece couple body & faces
      const dxC = targetX - COUPLE_CENTER.x;
      const dzC = targetZ - COUPLE_CENTER.z;
      if (Math.hypot(dxC, dzC) < 1.35) {
        targetX += dxC >= 0 ? 1.15 : -1.15;
      }

      // Intermittent flutter-and-glide duty cycle (rapid bursts followed by brief open-wing glide)
      const burstEnvelope =
        0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.3 + b.phase * 1.9), 0.75);
      const flutterHop = Math.sin(elapsed * 5.2 + b.phase) * 0.065 * burstEnvelope;
      const targetY = b.baseY + Math.sin(elapsed * b.freqY + b.phase) * b.ampY + flutterHop;

      const vx = Math.cos(elapsed * b.freqX + b.phase) * b.ampX * b.freqX;
      const vz = -Math.sin(elapsed * b.freqZ + b.phase * 1.3) * b.ampZ * b.freqZ;

      if (pointerActive || tapBoostTimer > 0) {
        const curX = targetX + b.repelOffset.x;
        const curZ = targetZ + b.repelOffset.z;
        scratchDelta.set(curX - pointerWorld.x, 0, curZ - pointerWorld.z);
        const dist = scratchDelta.length();
        if (dist < interactRadius && dist > 0.001) {
          const factor = 1 - dist / interactRadius;
          scratchDelta.normalize();
          b.repelVel.x += scratchDelta.x * factor * repelStrength * dt;
          b.repelVel.z += scratchDelta.z * factor * repelStrength * dt;
          b.repelVel.y += factor * 3.2 * dt;
          b.startle = Math.min(1, b.startle + factor * dt * 6);
        }
      }

      const spring = 2.8;
      const damping = Math.exp(-3.6 * dt);
      b.repelVel.x = (b.repelVel.x - b.repelOffset.x * spring * dt) * damping;
      b.repelVel.y = (b.repelVel.y - b.repelOffset.y * spring * dt) * damping;
      b.repelVel.z = (b.repelVel.z - b.repelOffset.z * spring * dt) * damping;

      b.repelOffset.addScaledVector(b.repelVel, dt);
      b.startle = Math.max(0, b.startle - dt * 1.8);

      const finalZ = THREE.MathUtils.clamp(targetZ + b.repelOffset.z, ROAM_BOUNDS.minZ + 0.3, maxFlightZ);
      const xLimFinal = corridorHalfWidth(finalZ);
      const finalX = THREE.MathUtils.clamp(targetX + b.repelOffset.x, -xLimFinal, xLimFinal);
      const finalY = Math.max(0.42, targetY + b.repelOffset.y);

      b.holder.position.set(finalX, finalY, finalZ);

      scratchLook.set(
        finalX + vx + b.repelVel.x * 1.4,
        finalY + flutterHop * 0.8 + b.repelVel.y * 0.25,
        finalZ + vz + b.repelVel.z * 1.4
      );
      b.holder.lookAt(scratchLook);

      // Quick fluttering bursts with crisp butterfly stroke bias (wings beat upward tightly, glide open!)
      const activeBeat = Math.min(1, burstEnvelope + b.startle);
      const flapAngle =
        0.18 +
        Math.sin(elapsed * (b.flapSpeed + b.startle * 14.0) + b.phase) * (0.95 * activeBeat);
      b.rightWing.rotation.z = flapAngle;
      b.leftWing.rotation.z = -flapAngle;
    }
  };

  return {
    group: root,
    updatePointerRay,
    clearPointer,
    update,
  };
}
