import * as THREE from "three";
import { ROAM_BOUNDS } from "./constants.js";
import { createSeededRandom } from "./materials.js";

function maxCorridorXForZ(z) {
  return Math.max(1.25, Math.min(4.5, 4.5 - Math.max(0, z - 5.2) * 0.34));
}

/**
 * Builds proportionally scaled, beveled low-poly cats and dogs (~1/5th human height)
 * so pets look naturally sized beside the couple and courtyard props.
 */
function buildLowPolyPetMesh(registry, spec) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  const tailPivot = new THREE.Group();

  const primaryMat = registry.mat(spec.primaryHex, { roughness: 0.78 });
  const accentMat = registry.mat(spec.accentHex, { roughness: 0.8 });
  const eyeMat = registry.mat(0x1f181c, { roughness: 0.3 });
  const glintMat = registry.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 });
  const noseMat = registry.mat(spec.noseHex ?? 0x3b2422, { roughness: 0.5 });
  const collarMat = spec.collarHex ? registry.mat(spec.collarHex, { roughness: 0.55 }) : null;

  const isDog = spec.kind === "dog";
  const bodyLen = spec.bodyLen;
  const bodyH = spec.bodyH;
  const bodyW = spec.bodyW;
  const legH = spec.legH;

  // Feet touch y = 0 cleanly in neutral standing pose
  const hipY = legH + bodyH * 0.32;
  bodyPivot.position.set(0, hipY, 0);

  // Softly faceted octagonal low-poly torso instead of sharp harsh crates
  const torsoGeo = registry.trackGeo(new THREE.CylinderGeometry(1, 0.94, 1, 8));
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, primaryMat);
  torso.scale.set(bodyW * 0.54, bodyH * 0.54, bodyLen);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Tapered soft chest bib
  const chest = new THREE.Mesh(
    registry.trackGeo(new THREE.IcosahedronGeometry(bodyW * 0.44, 0)),
    accentMat
  );
  chest.scale.set(0.95, bodyH / bodyW, 0.85);
  chest.position.set(0, -bodyH * 0.08, bodyLen * 0.34);
  chest.castShadow = true;
  bodyPivot.add(chest);

  // Dalmatian ink spots / tabby saddle accents
  if (spec.spotHex) {
    const spotMat = registry.mat(spec.spotHex, { roughness: 0.8 });
    [
      [bodyW * 0.22, bodyH * 0.24, -bodyLen * 0.08, 0.9],
      [-bodyW * 0.24, bodyH * 0.16, bodyLen * 0.12, 0.72],
      [bodyW * 0.16, bodyH * 0.22, -bodyLen * 0.28, 0.65],
    ].forEach(([sx, sy, sz, sc]) => {
      const spot = new THREE.Mesh(
        registry.trackGeo(new THREE.IcosahedronGeometry(bodyW * 0.22 * sc, 0)),
        spotMat
      );
      spot.position.set(sx, sy, sz);
      bodyPivot.add(spot);
    });
  }

  if (collarMat) {
    const collar = new THREE.Mesh(
      registry.trackGeo(new THREE.TorusGeometry(bodyW * 0.42, bodyW * 0.09, 5, 8)),
      collarMat
    );
    collar.position.set(0, bodyH * 0.18, bodyLen * 0.42);
    collar.rotation.x = 0.32;
    bodyPivot.add(collar);
  }

  // Faceted low-poly pet head & muzzle
  headPivot.position.set(0, bodyH * 0.36, bodyLen * 0.46);
  const headSize = spec.headSize;
  const head = new THREE.Mesh(
    registry.trackGeo(new THREE.IcosahedronGeometry(headSize * 0.54, 0)),
    primaryMat
  );
  head.scale.set(1.0, 0.9, 1.05);
  head.position.set(0, headSize * 0.32, headSize * 0.18);
  head.castShadow = true;
  headPivot.add(head);

  const snoutLen = isDog ? headSize * 0.48 : headSize * 0.24;
  const snout = new THREE.Mesh(
    registry.trackGeo(new THREE.BoxGeometry(headSize * 0.46, headSize * 0.34, snoutLen)),
    accentMat
  );
  snout.position.set(0, headSize * 0.2, headSize * 0.62);
  snout.castShadow = true;
  headPivot.add(snout);

  const nose = new THREE.Mesh(
    registry.trackGeo(new THREE.BoxGeometry(0.032, 0.024, 0.024)),
    noseMat
  );
  nose.position.set(0, headSize * 0.31, headSize * 0.62 + snoutLen * 0.48);
  headPivot.add(nose);

  const eyeGeo = registry.trackGeo(new THREE.BoxGeometry(0.022, 0.025, 0.02));
  const glintGeo = registry.trackGeo(new THREE.BoxGeometry(0.008, 0.008, 0.008));
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * headSize * 0.24, headSize * 0.42, headSize * 0.56);
    headPivot.add(eye);

    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(side * headSize * 0.24 + 0.003, headSize * 0.425, headSize * 0.57);
    headPivot.add(glint);
  });

  [-1, 1].forEach((side) => {
    if (spec.floppyEars) {
      const earMat = spec.spotHex ? registry.mat(spec.spotHex, { roughness: 0.82 }) : accentMat;
      const ear = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.042, 0.095, 0.062)),
        earMat
      );
      ear.position.set(side * (headSize * 0.48), headSize * 0.36, headSize * 0.16);
      ear.rotation.z = side * -0.22;
      ear.castShadow = true;
      headPivot.add(ear);
    } else {
      const ear = new THREE.Mesh(
        registry.trackGeo(new THREE.ConeGeometry(0.042, 0.095, 4)),
        spec.earHex ? registry.mat(spec.earHex, { roughness: 0.82 }) : primaryMat
      );
      ear.position.set(side * headSize * 0.25, headSize * 0.78, headSize * 0.14);
      ear.rotation.y = Math.PI / 4;
      ear.rotation.z = -side * 0.15;
      ear.castShadow = true;
      headPivot.add(ear);
    }
  });
  bodyPivot.add(headPivot);

  // Tail assembly
  tailPivot.position.set(0, bodyH * 0.22, -bodyLen * 0.46);
  const tailLen = spec.tailLen;
  const tailGeo = registry.trackGeo(
    new THREE.BoxGeometry(spec.tailWidth, spec.tailWidth, tailLen)
  );
  const tail = new THREE.Mesh(tailGeo, primaryMat);
  tail.position.set(0, tailLen * 0.24, -tailLen * 0.4);
  tail.rotation.x = spec.tailPitch ?? 0.65;
  tail.castShadow = true;
  tailPivot.add(tail);

  if (spec.tailTip) {
    const tip = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(spec.tailWidth * 1.08, spec.tailWidth * 1.08, 0.06)),
      accentMat
    );
    tip.position.set(0, tailLen * 0.46, -tailLen * 0.76);
    tip.rotation.x = spec.tailPitch ?? 0.65;
    tailPivot.add(tip);
  }
  bodyPivot.add(tailPivot);

  // Four slim articulated legs + dainty paws
  const legW = spec.legWidth;
  const legGeo = registry.trackGeo(new THREE.CylinderGeometry(legW * 0.56, legW * 0.46, legH, 6));
  const pawGeo = registry.trackGeo(new THREE.BoxGeometry(legW * 1.05, 0.028, legW * 1.25));
  const legOffsets = [
    { key: "fl", x: bodyW * 0.28, z: bodyLen * 0.31 },
    { key: "fr", x: -bodyW * 0.28, z: bodyLen * 0.31 },
    { key: "bl", x: bodyW * 0.28, z: -bodyLen * 0.31 },
    { key: "br", x: -bodyW * 0.28, z: -bodyLen * 0.31 },
  ];

  const legs = {};
  legOffsets.forEach((lo) => {
    const pivot = new THREE.Group();
    pivot.position.set(lo.x, -bodyH * 0.3, lo.z);

    const legMesh = new THREE.Mesh(legGeo, primaryMat);
    legMesh.position.y = -legH * 0.5;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const pawMesh = new THREE.Mesh(pawGeo, accentMat);
    pawMesh.position.set(0, -legH + 0.014, 0.012);
    pivot.add(pawMesh);

    bodyPivot.add(pivot);
    legs[lo.key] = pivot;
  });

  root.add(bodyPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    tailPivot,
    legs,
    hipY,
  };
}

export function createPets(registry, { obstacles }) {
  const root = new THREE.Group();
  root.name = "CourtyardPets";
  const rng = createSeededRandom(3319);

  // Authentic petite courtyard cat & small-to-medium dog scales (~0.28m–0.44m tall vs 1.8m humans)
  const petConfigs = [
    {
      name: "SiameseCreamCat",
      kind: "cat",
      primaryHex: 0xf4ece1, // Pearl Ivory Cream
      accentHex: 0x4b352e,  // Seal Cocoa Points
      earHex: 0x442f28,
      collarHex: 0x0ea5e9,
      bodyW: 0.15,
      bodyH: 0.135,
      bodyLen: 0.34,
      legH: 0.13,
      legWidth: 0.04,
      headSize: 0.135,
      tailLen: 0.26,
      tailWidth: 0.032,
      tailPitch: 0.85,
      tailTip: true,
      speed: 0.92,
      startX: -1.35,
      startZ: 10.2,
      roamMinZ: 5.8,
      roamMaxZ: 13.6,
    },
    {
      name: "BlueGreyCat",
      kind: "cat",
      primaryHex: 0x798ba1, // Soft Chartreux Blue-Slate
      accentHex: 0xe6edf4,  // Mist Chest & Paws
      earHex: 0x5c6d82,
      collarHex: 0x10b981,
      bodyW: 0.145,
      bodyH: 0.13,
      bodyLen: 0.33,
      legH: 0.125,
      legWidth: 0.038,
      headSize: 0.13,
      tailLen: 0.25,
      tailWidth: 0.03,
      tailPitch: 0.92,
      tailTip: true,
      speed: 0.98,
      startX: 1.38,
      startZ: 10.0,
      roamMinZ: 5.8,
      roamMaxZ: 13.6,
    },
    {
      name: "GingerCorgiDog",
      kind: "dog",
      primaryHex: 0xc06229, // Warm Honey-Russet Coat
      accentHex: 0xfdfaf4,
      earHex: 0x9b481b,
      collarHex: 0x2563eb,
      bodyW: 0.2,
      bodyH: 0.165,
      bodyLen: 0.44,
      legH: 0.11,
      legWidth: 0.056,
      headSize: 0.17,
      tailLen: 0.1,
      tailWidth: 0.048,
      tailPitch: 0.95,
      tailTip: true,
      speed: 1.15,
      startX: -0.94,
      startZ: 12.15,
      roamMinZ: 7.4,
      roamMaxZ: 13.7,
    },
    {
      name: "SpotDalmatian",
      kind: "dog",
      primaryHex: 0xf8fafe, // Porcelain White + Charcoal Ink Spots
      accentHex: 0xffffff,
      spotHex: 0x232733,
      floppyEars: true,
      collarHex: 0xb91c1c,
      bodyW: 0.18,
      bodyH: 0.17,
      bodyLen: 0.45,
      legH: 0.165,
      legWidth: 0.05,
      headSize: 0.155,
      tailLen: 0.22,
      tailWidth: 0.038,
      tailPitch: 0.75,
      tailTip: true,
      speed: 1.2,
      startX: 0.96,
      startZ: 12.35,
      roamMinZ: 7.8,
      roamMaxZ: 13.8,
    },
  ];

  const isPositionClear = (x, z, clearance = 0.46) => {
    const xLim = maxCorridorXForZ(z);
    if (
      x < -xLim + 0.3 ||
      x > xLim - 0.3 ||
      z < ROAM_BOUNDS.minZ + 0.4 ||
      z > ROAM_BOUNDS.maxZ - 0.4
    ) {
      return false;
    }
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      const dx = x - ob.x;
      const dz = z - ob.z;
      if (dx * dx + dz * dz < (ob.radius + clearance) * (ob.radius + clearance)) {
        return false;
      }
    }
    return true;
  };

  const pickWaypoint = (cfg) => {
    for (let tries = 0; tries < 32; tries++) {
      const wz = cfg.roamMinZ + rng() * (cfg.roamMaxZ - cfg.roamMinZ);
      const xLim = maxCorridorXForZ(wz) * 0.82;
      const wx = (rng() - 0.5) * 2 * xLim;
      if (isPositionClear(wx, wz, 0.48)) {
        return { x: wx, z: wz };
      }
    }
    return { x: cfg.startX, z: cfg.startZ };
  };

  const pets = petConfigs.map((cfg, idx) => {
    const rig = buildLowPolyPetMesh(registry, cfg);
    rig.root.position.set(cfg.startX, 0, cfg.startZ);
    root.add(rig.root);

    const wp = pickWaypoint(cfg);
    const initialTargetZ =
      cfg.kind === "dog"
        ? THREE.MathUtils.clamp(cfg.startZ + (idx === 2 ? 1.35 : 1.55), cfg.roamMinZ, cfg.roamMaxZ)
        : wp.z;
    const initialTargetX = cfg.kind === "dog" ? cfg.startX * 0.85 : wp.x;
    const startYaw = cfg.kind === "dog" ? (idx === 2 ? 0.18 : -0.22) : rng() * Math.PI * 2;

    return {
      cfg,
      rig,
      state: cfg.kind === "dog" || idx === 0 ? "roam" : "sit",
      timer: cfg.kind === "dog" || idx === 0 ? 4.5 + rng() * 3.5 : 1.5 + rng() * 2,
      targetX: initialTargetX,
      targetZ: initialTargetZ,
      yaw: startYaw,
      phase: rng() * Math.PI * 2,
      walkCycle: 0,
      sitBlend: cfg.kind === "dog" || idx === 0 ? 0 : 1,
      sniffBlend: 0,
      moveBlend: 0,
    };
  });

  const steerVec = new THREE.Vector2();

  const update = (dt, elapsed) => {
    const damp = 1 - Math.exp(-7.5 * dt);

    for (let i = 0; i < pets.length; i++) {
      const p = pets[i];
      p.timer -= dt;

      if (p.state === "roam") {
        const dx = p.targetX - p.rig.root.position.x;
        const dz = p.targetZ - p.rig.root.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.3 || p.timer <= 0) {
          p.state = "pause_sniff";
          p.timer = 1.6 + rng() * 1.4;
        }
      } else if (p.state === "pause_sniff") {
        if (p.timer <= 0) {
          if (rng() < 0.65) {
            p.state = "sit";
            p.timer = 2.4 + rng() * 2.4;
          } else {
            const nextWp = pickWaypoint(p.cfg);
            p.targetX = nextWp.x;
            p.targetZ = nextWp.z;
            p.state = "roam";
            p.timer = 5.0 + rng() * 4.5;
          }
        }
      } else if (p.state === "sit") {
        if (p.timer <= 0) {
          const nextWp = pickWaypoint(p.cfg);
          p.targetX = nextWp.x;
          p.targetZ = nextWp.z;
          p.state = "roam";
          p.timer = 5.5 + rng() * 4.5;
        }
      }

      let speedNow = 0;
      if (p.state === "roam") {
        const px = p.rig.root.position.x;
        const pz = p.rig.root.position.z;

        steerVec.set(p.targetX - px, p.targetZ - pz);
        if (steerVec.lengthSq() > 0.0001) steerVec.normalize();

        for (let k = 0; k < obstacles.length; k++) {
          const ob = obstacles[k];
          const ox = px - ob.x;
          const oz = pz - ob.z;
          const d = Math.hypot(ox, oz);
          const avoidR = ob.radius + 0.58;
          if (d < avoidR && d > 0.001) {
            const push = ((avoidR - d) / avoidR) * 2.4;
            steerVec.x += (ox / d) * push;
            steerVec.y += (oz / d) * push;
          }
        }

        for (let j = 0; j < pets.length; j++) {
          if (i === j) continue;
          const other = pets[j].rig.root.position;
          const ox = px - other.x;
          const oz = pz - other.z;
          const d = Math.hypot(ox, oz);
          if (d < 0.85 && d > 0.001) {
            const push = ((0.85 - d) / 0.85) * 1.9;
            steerVec.x += (ox / d) * push;
            steerVec.y += (oz / d) * push;
          }
        }

        if (steerVec.lengthSq() > 0.0001) {
          steerVec.normalize();
          const targetYaw = Math.atan2(steerVec.x, steerVec.y);
          let angleDiff = targetYaw - p.yaw;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          p.yaw += angleDiff * Math.min(1, dt * 6.0);

          const step = p.cfg.speed * dt;
          const nextZ = THREE.MathUtils.clamp(
            pz + Math.cos(p.yaw) * step,
            p.cfg.roamMinZ,
            p.cfg.roamMaxZ
          );
          const xBound = maxCorridorXForZ(nextZ) - 0.3;
          const nextX = THREE.MathUtils.clamp(px + Math.sin(p.yaw) * step, -xBound, xBound);
          p.rig.root.position.set(nextX, 0, nextZ);
          speedNow = p.cfg.speed;
        }
      }

      p.rig.root.rotation.y = p.yaw;

      p.sitBlend += ((p.state === "sit" ? 1 : 0) - p.sitBlend) * damp;
      p.sniffBlend += ((p.state === "pause_sniff" ? 1 : 0) - p.sniffBlend) * damp;
      p.moveBlend += ((p.state === "roam" ? 1 : 0) - p.moveBlend) * damp;

      p.walkCycle += speedNow * dt * 8.4;

      p.rig.bodyPivot.rotation.x = -0.32 * p.sitBlend;
      p.rig.bodyPivot.position.y =
        p.rig.hipY -
        0.03 * p.sitBlend +
        Math.abs(Math.sin(p.walkCycle)) * 0.016 * p.moveBlend;

      p.rig.headPivot.rotation.x =
        0.42 * p.sniffBlend + 0.22 * p.sitBlend + Math.sin(elapsed * 2.5 + p.phase) * 0.06;
      p.rig.headPivot.rotation.y =
        p.sniffBlend * Math.sin(elapsed * 4.2 + p.phase) * 0.35 +
        p.sitBlend * Math.sin(elapsed * 1.4 + p.phase) * 0.22;

      const tailRate = p.cfg.kind === "dog" ? 11.5 : 3.2;
      const tailAmp = p.cfg.kind === "dog" ? 0.55 : 0.32;
      p.rig.tailPivot.rotation.y = Math.sin(elapsed * tailRate + p.phase) * tailAmp;
      p.rig.tailPivot.rotation.x = 0.22 * p.sitBlend;

      const stride = Math.sin(p.walkCycle) * 0.45 * p.moveBlend;
      p.rig.legs.fl.rotation.x = stride - 0.14 * p.sitBlend;
      p.rig.legs.br.rotation.x = stride + 0.82 * p.sitBlend;
      p.rig.legs.fr.rotation.x = -stride - 0.14 * p.sitBlend;
      p.rig.legs.bl.rotation.x = -stride + 0.82 * p.sitBlend;
    }
  };

  return {
    group: root,
    update,
  };
}
