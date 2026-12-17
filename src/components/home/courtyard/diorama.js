import * as THREE from "three";
import { COUPLE_CENTER, FENCE_RECT, GROUND_Y } from "./constants.js";
import { createSeededRandom } from "./materials.js";

function makeRoundedRectShape(w, d, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

/** Delicate notched sakura petal geometry clearly distinct from butterflies. */
function createSakuraPetalGeometry() {
  const petal = new THREE.Shape();
  petal.moveTo(0, -0.026);
  petal.quadraticCurveTo(0.025, -0.006, 0.019, 0.022);
  petal.lineTo(0.006, 0.026);
  petal.lineTo(0, 0.017);
  petal.lineTo(-0.006, 0.026);
  petal.lineTo(-0.019, 0.022);
  petal.quadraticCurveTo(-0.025, -0.006, 0, -0.026);
  const geo = new THREE.ShapeGeometry(petal, 2);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Upward-curved Japanese Kasagi top lintel beam geometry for the park pergola arch. */
function createCurvedKasagiGeometry(width, height, depth) {
  const geo = new THREE.BoxGeometry(width, height, depth, 14, 1, 1);
  const pos = geo.attributes.position;
  const hw = width * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = Math.abs(x) / hw;
    const curveLift = Math.pow(t, 2.2) * 0.24;
    pos.setY(i, pos.getY(i) + curveLift);
    // Subtle traditional tapered outer tip flare
    if (pos.getY(i) > 0 && Math.abs(x) > hw * 0.86) {
      pos.setX(i, x + Math.sign(x) * 0.07);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedurally constructs the seamless open-air low-poly Japanese Sakura park scenery.
 * Features genuine branching cherry-blossom trees with luminous layered floral bouqets
 * and weeping blossom tendrils, Japanese moon-gate pergola, carved Ishidoro lanterns,
 * pond, stepping stones, and proportional courtyard framing with zero box boundaries.
 */
export function createDiorama(registry) {
  const root = new THREE.Group();
  root.name = "JapaneseSakuraCourtyard";
  const rng = createSeededRandom(2026);

  /** Obstacles exported so pets steer cleanly around pond, benches, tables, planters, lanterns, trees & couple. */
  const obstacles = [{ x: COUPLE_CENTER.x, z: COUPLE_CENTER.z, radius: COUPLE_CENTER.radius }];

  // ---- Sunlit Spring Meadow + Warm Sandstone Courtyard Palette ----
  const meadowTurfMat = registry.mat(0x88ad7b, { roughness: 0.94 });
  const distantMeadowMat = registry.mat(0x759b69, { roughness: 0.95 });
  const sandMat = registry.mat(0xe4d5c3, { roughness: 0.91 });
  const terracottaMat = registry.mat(0xb27352, { roughness: 0.9 });
  const earthDeepMat = registry.mat(0x6d4a35, { roughness: 0.94 });
  const creamWoodMat = registry.mat(0xf7efe3, { roughness: 0.78 });
  const postWoodMat = registry.mat(0xeadfce, { roughness: 0.8 });
  const stoneGrayMat = registry.mat(0x8e8784, { roughness: 0.88 });
  const stoneLightMat = registry.mat(0xc6beb6, { roughness: 0.88 });
  const stoneMidMat = registry.mat(0xb0a7a0, { roughness: 0.88 });
  const stoneTrimMat = registry.mat(0x9b928c, { roughness: 0.88 });
  const waterMat = registry.mat(0x3797a4, {
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  const lilyMat = registry.mat(0x679d70, { roughness: 0.82 });
  const reedGreenMat = registry.mat(0x5c8553, { roughness: 0.86 });
  const cattailMat = registry.mat(0x6c4430, { roughness: 0.88 });
  const coralBenchMat = registry.mat(0xbc4b3c, { roughness: 0.76 });
  const tableWoodMat = registry.mat(0x7a4f38, { roughness: 0.82 });
  const hinokiCedarMat = registry.mat(0x723e31, { roughness: 0.82 });
  const hinokiCapMat = registry.mat(0x3a2524, { roughness: 0.84 });
  const cupPorcelainMat = registry.mat(0xfaf3ed, { roughness: 0.45 });
  const waxSealMat = registry.mat(0x8c1d39, { roughness: 0.5 });
  const bookCoverMat = registry.mat(0x85233c, { roughness: 0.72 });
  const wroughtIronMat = registry.mat(0x282329, { roughness: 0.56, metalness: 0.24 });
  const lampGlowMat = registry.mat(0xffe19c, {
    roughness: 0.25,
    emissive: 0xffbf5e,
    emissiveIntensity: 1.35,
  });
  const chochinPaperMat = registry.mat(0xffc982, {
    roughness: 0.42,
    emissive: 0xff8433,
    emissiveIntensity: 0.72,
  });

  // Dark Japanese Smoked-Cherry Bark (sharp contrast against glowing translucent petals)
  const barkDarkMat = registry.mat(0x3e2629, { roughness: 0.9 });
  const barkWarmMat = registry.mat(0x513336, { roughness: 0.88 });

  // Luminous Self-Lit Botanical Canopy & Blossom Palette:
  // 0..4: Classic Somei-Yoshino Cherry Blossoms | 5..9: Sunny Yellow, Tangerine Orange, Coral, Lavender & Gold
  const sakuraMats = [
    registry.mat(0xffeaf2, { roughness: 0.88, side: THREE.DoubleSide, emissive: 0xffc6d9, emissiveIntensity: 0.22 }), // 0: Pale Tip Snow-Pink
    registry.mat(0xffd4e4, { roughness: 0.88, side: THREE.DoubleSide, emissive: 0xff9ec2, emissiveIntensity: 0.2 }),  // 1: Classic Somei-Yoshino Pastel
    registry.mat(0xffb5cf, { roughness: 0.88, side: THREE.DoubleSide, emissive: 0xf47aa7, emissiveIntensity: 0.18 }), // 2: Soft Sakura Pink
    registry.mat(0xffc3d0, { roughness: 0.88, side: THREE.DoubleSide, emissive: 0xf68ba8, emissiveIntensity: 0.18 }), // 3: Warm Coral-Sakura Blush
    registry.mat(0xf58cb3, { roughness: 0.87, side: THREE.DoubleSide, emissive: 0xdd588a, emissiveIntensity: 0.16 }), // 4: Deeper Yaezakura Heart Accent
    registry.mat(0xffdd4a, { roughness: 0.84, side: THREE.DoubleSide, emissive: 0xfbbf24, emissiveIntensity: 0.24 }), // 5: Sunny Marigold Yellow
    registry.mat(0xff8e3c, { roughness: 0.84, side: THREE.DoubleSide, emissive: 0xf97316, emissiveIntensity: 0.22 }), // 6: Vibrant Tangerine Orange
    registry.mat(0xff7e6b, { roughness: 0.85, side: THREE.DoubleSide, emissive: 0xf05242, emissiveIntensity: 0.19 }), // 7: Warm Nasturtium Coral
    registry.mat(0xc69bf7, { roughness: 0.86, side: THREE.DoubleSide, emissive: 0x9b6be8, emissiveIntensity: 0.2 }),  // 8: Wisteria Lavender
    registry.mat(0xffe87a, { roughness: 0.84, side: THREE.DoubleSide, emissive: 0xf59e0b, emissiveIntensity: 0.24 }), // 9: Golden Amaltas Highlight
  ];

  const pebbleMat = registry.mat(0xa0958c, { roughness: 0.92 });
  const mossPadMat = registry.mat(0x769f68, { roughness: 0.92 });
  const planterGoldMat = registry.mat(0xffcb3c, { roughness: 0.82, emissive: 0xf59e0b, emissiveIntensity: 0.16 });
  const planterOrangeMat = registry.mat(0xff7b36, { roughness: 0.82, emissive: 0xea580c, emissiveIntensity: 0.16 });
  const planterLavenderMat = registry.mat(0xb88cf5, { roughness: 0.84, emissive: 0x9333ea, emissiveIntensity: 0.15 });
  const planterSkyMat = registry.mat(0x4fc3f7, { roughness: 0.82, emissive: 0x0284c7, emissiveIntensity: 0.14 });

  // ---- 1. Endless Sage Meadow Terrain + Clean Champagne-Sandstone Walkway ----
  const terrainGeo = registry.trackGeo(new THREE.PlaneGeometry(92, 96, 36, 36));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const distPastBack = Math.max(0, -6.8 - vz);
    const distPastSides = Math.max(0, Math.abs(vx) - 8.2);
    const frontDropGuard = vz > 5.0 ? Math.max(0, Math.abs(vx) - 7.2) : 0;
    const hillWeight = Math.min(
      1,
      Math.hypot(distPastBack, distPastSides + frontDropGuard * 0.5) / 10.5
    );
    if (hillWeight > 0.01) {
      const ripple =
        Math.sin(vx * 0.24 + 0.6) * 0.55 +
        Math.cos(vz * 0.22 - 0.4) * 0.55 +
        Math.sin((vx + vz) * 0.14) * 0.42 +
        1.05;
      posAttr.setY(i, hillWeight * hillWeight * ripple * 1.12);
    }
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, meadowTurfMat);
  terrainMesh.position.set(0, -0.015, -2.5);
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // Inner courtyard sandstone gravel + continuous garden promenade leading smoothly past the couple
  const plazaGeo = registry.trackGeo(new THREE.ShapeGeometry(makeRoundedRectShape(12.0, 12.0, 1.4)));
  plazaGeo.rotateX(-Math.PI / 2);
  const plazaMesh = new THREE.Mesh(plazaGeo, sandMat);
  plazaMesh.position.set(0, -0.002, 0.8);
  plazaMesh.receiveShadow = true;
  root.add(plazaMesh);

  const avenueGeo = registry.trackGeo(new THREE.ShapeGeometry(makeRoundedRectShape(8.4, 19.5, 2.0)));
  avenueGeo.rotateX(-Math.PI / 2);
  const avenueMesh = new THREE.Mesh(avenueGeo, sandMat);
  avenueMesh.position.set(0, -0.003, 14.5);
  avenueMesh.receiveShadow = true;
  root.add(avenueMesh);

  // Subtle low-poly rolling skyline hills behind the garden blending cleanly into spring haze
  const moundGeo = registry.trackGeo(new THREE.IcosahedronGeometry(1, 1));
  [
    [-14.5, -16.8, 6.2, 2.2, 4.6],
    [-4.8, -19.5, 7.6, 2.6, 5.2],
    [6.4, -18.8, 7.2, 2.4, 4.8],
    [16.2, -16.0, 6.4, 2.2, 4.5],
  ].forEach(([mx, mz, sx, sy, sz]) => {
    const hill = new THREE.Mesh(moundGeo, distantMeadowMat);
    hill.position.set(mx, 0.18, mz);
    hill.scale.set(sx, sy, sz);
    hill.receiveShadow = true;
    root.add(hill);
  });

  // ---- 2. Cream/Ivory Perimeter Picket Fence Framing Courtyard Sides & Back ----
  const postCoords = [
    [FENCE_RECT.leftX, FENCE_RECT.backZ],
    [-2.05, FENCE_RECT.backZ],
    [2.05, FENCE_RECT.backZ],
    [FENCE_RECT.rightX, FENCE_RECT.backZ],
    [FENCE_RECT.leftX, -1.3],
    [FENCE_RECT.leftX, 2.55],
    [FENCE_RECT.leftX, FENCE_RECT.frontZ],
    [FENCE_RECT.rightX, -1.3],
    [FENCE_RECT.rightX, 2.55],
    [FENCE_RECT.rightX, FENCE_RECT.frontZ],
  ];
  const postGeo = registry.trackGeo(new THREE.BoxGeometry(0.22, 0.92, 0.22));
  const capGeo = registry.trackGeo(new THREE.ConeGeometry(0.17, 0.14, 4));
  capGeo.rotateY(Math.PI / 4);

  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, postWoodMat);
    post.position.set(px, 0.46, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    root.add(post);

    const cap = new THREE.Mesh(capGeo, creamWoodMat);
    cap.position.set(px, 0.99, pz);
    cap.castShadow = true;
    root.add(cap);
  });

  const backLen = FENCE_RECT.rightX - FENCE_RECT.leftX;
  const sideLen = FENCE_RECT.frontZ - FENCE_RECT.backZ;
  const backRailGeo = registry.trackGeo(new THREE.BoxGeometry(backLen, 0.075, 0.065));
  const sideRailGeo = registry.trackGeo(new THREE.BoxGeometry(0.065, 0.075, sideLen));

  [0.24, 0.64].forEach((ry) => {
    const bRail = new THREE.Mesh(backRailGeo, creamWoodMat);
    bRail.position.set(0, ry, FENCE_RECT.backZ);
    bRail.castShadow = true;
    root.add(bRail);

    const lRail = new THREE.Mesh(sideRailGeo, creamWoodMat);
    lRail.position.set(FENCE_RECT.leftX, ry, (FENCE_RECT.backZ + FENCE_RECT.frontZ) / 2);
    lRail.castShadow = true;
    root.add(lRail);

    const rRail = new THREE.Mesh(sideRailGeo, creamWoodMat);
    rRail.position.set(FENCE_RECT.rightX, ry, (FENCE_RECT.backZ + FENCE_RECT.frontZ) / 2);
    rRail.castShadow = true;
    root.add(rRail);
  });

  const picketPlacements = [];
  for (let x = FENCE_RECT.leftX + 0.42; x <= FENCE_RECT.rightX - 0.42; x += 0.42) {
    picketPlacements.push({ x, z: FENCE_RECT.backZ, rotY: 0 });
  }
  for (let z = FENCE_RECT.backZ + 0.42; z <= FENCE_RECT.frontZ - 0.42; z += 0.42) {
    picketPlacements.push({ x: FENCE_RECT.leftX, z, rotY: Math.PI / 2 });
    picketPlacements.push({ x: FENCE_RECT.rightX, z, rotY: Math.PI / 2 });
  }

  const picketGeo = registry.trackGeo(new THREE.BoxGeometry(0.15, 0.8, 0.05));
  const picketInst = new THREE.InstancedMesh(picketGeo, creamWoodMat, picketPlacements.length);
  picketInst.castShadow = true;
  picketInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  picketPlacements.forEach((p, idx) => {
    dummy.position.set(p.x, 0.42, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    picketInst.setMatrixAt(idx, dummy.matrix);
  });
  picketInst.instanceMatrix.needsUpdate = true;
  root.add(picketInst);

  // ---- 3. Carved Japanese Hinoki-Cedar Kasagi Moon-Gate Archway (Proportioned Framing at z = 2.65!) ----
  const archZ = 2.65;
  const archGroup = new THREE.Group();
  archGroup.position.set(0, GROUND_Y, archZ);
  const archPostGeo = registry.trackGeo(new THREE.CylinderGeometry(0.135, 0.165, 3.35, 8));
  const archPillarPlinthGeo = registry.trackGeo(new THREE.CylinderGeometry(0.24, 0.3, 0.28, 8));
  [-1.95, 1.95].forEach((ax) => {
    const plinth = new THREE.Mesh(archPillarPlinthGeo, stoneGrayMat);
    plinth.position.set(ax, 0.14, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    archGroup.add(plinth);

    const p = new THREE.Mesh(archPostGeo, hinokiCedarMat);
    p.position.set(ax, 1.72, 0);
    p.castShadow = true;
    archGroup.add(p);
    obstacles.push({ x: ax, z: archZ, radius: 0.52 });
  });

  // Authentic upward-curved Kasagi eaves beam + dark cedar cap + lower Nuki cross-tie
  const topKasagi = new THREE.Mesh(
    registry.trackGeo(createCurvedKasagiGeometry(4.9, 0.18, 0.24)),
    hinokiCedarMat
  );
  topKasagi.position.set(0, 3.44, 0);
  topKasagi.castShadow = true;
  archGroup.add(topKasagi);

  const capRidge = new THREE.Mesh(
    registry.trackGeo(createCurvedKasagiGeometry(5.05, 0.09, 0.28)),
    hinokiCapMat
  );
  capRidge.position.set(0, 3.56, 0);
  capRidge.castShadow = true;
  archGroup.add(capRidge);

  const nukiBeam = new THREE.Mesh(
    registry.trackGeo(new THREE.BoxGeometry(4.4, 0.12, 0.14)),
    hinokiCedarMat
  );
  nukiBeam.position.set(0, 2.95, 0);
  nukiBeam.castShadow = true;
  archGroup.add(nukiBeam);

  // Center Gakuzuka strut & decorative Chochin paper lanterns hanging cleanly under the curved beam
  const strut = new THREE.Mesh(
    registry.trackGeo(new THREE.BoxGeometry(0.16, 0.44, 0.14)),
    hinokiCedarMat
  );
  strut.position.set(0, 3.19, 0);
  archGroup.add(strut);

  [-1.28, 1.28].forEach((lx) => {
    const cord = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4)),
      wroughtIronMat
    );
    cord.position.set(lx, 2.75, 0);
    archGroup.add(cord);

    const rimTop = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 8)),
      hinokiCapMat
    );
    rimTop.position.set(lx, 2.61, 0);
    archGroup.add(rimTop);

    const lanternBody = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.15, 0.135, 0.28, 8)),
      chochinPaperMat
    );
    lanternBody.position.set(lx, 2.46, 0);
    archGroup.add(lanternBody);

    const rimBot = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 8)),
      hinokiCapMat
    );
    rimBot.position.set(lx, 2.31, 0);
    archGroup.add(rimBot);
  });

  const festoonBulbMats = [
    registry.mat(0xffe566, { roughness: 0.28, emissive: 0xfbbf24, emissiveIntensity: 1.25 }),
    registry.mat(0xff8e42, { roughness: 0.28, emissive: 0xf97316, emissiveIntensity: 1.25 }),
    registry.mat(0xff7ba8, { roughness: 0.28, emissive: 0xf43f5e, emissiveIntensity: 1.15 }),
    registry.mat(0x6ee7b7, { roughness: 0.28, emissive: 0x10b981, emissiveIntensity: 1.1 }),
  ];

  [-0.78, -0.39, 0.39, 0.78].forEach((bx, idx) => {
    const bulb = new THREE.Mesh(
      registry.trackGeo(new THREE.OctahedronGeometry(0.056, 0)),
      festoonBulbMats[idx % festoonBulbMats.length]
    );
    bulb.position.set(bx, 2.84 - Math.cos(idx - 1.5) * 0.04, 0.08);
    archGroup.add(bulb);
  });

  root.add(archGroup);

  // ---- 4. Carved Japanese Yukimi-doro Stone Lanterns Along the Path (Authentic Knee-High 0.82m Scale!) ----
  const toroBaseGeo = registry.trackGeo(new THREE.CylinderGeometry(0.2, 0.28, 0.14, 6));
  const toroPillarGeo = registry.trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 6));
  const toroPlateGeo = registry.trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.07, 6));
  const toroFireGeo = registry.trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 6));
  const toroKasaGeo = registry.trackGeo(new THREE.ConeGeometry(0.36, 0.19, 6));
  const toroFinialGeo = registry.trackGeo(new THREE.OctahedronGeometry(0.065, 0));

  [
    [-2.45, 5.2],
    [2.45, 5.2],
    [-2.15, 9.45],
    [2.15, 9.45],
  ].forEach(([tx, tz]) => {
    obstacles.push({ x: tx, z: tz, radius: 0.44 });
    const tg = new THREE.Group();
    tg.position.set(tx, GROUND_Y, tz);

    const ped = new THREE.Mesh(toroBaseGeo, stoneGrayMat);
    ped.position.y = 0.07;
    ped.castShadow = true;
    ped.receiveShadow = true;
    tg.add(ped);

    const pillar = new THREE.Mesh(toroPillarGeo, stoneMidMat);
    pillar.position.y = 0.28;
    pillar.castShadow = true;
    tg.add(pillar);

    const plate = new THREE.Mesh(toroPlateGeo, stoneLightMat);
    plate.position.y = 0.45;
    plate.castShadow = true;
    tg.add(plate);

    const fire = new THREE.Mesh(toroFireGeo, lampGlowMat);
    fire.position.y = 0.58;
    tg.add(fire);

    const roof = new THREE.Mesh(toroKasaGeo, stoneGrayMat);
    roof.position.y = 0.77;
    roof.castShadow = true;
    tg.add(roof);

    const finial = new THREE.Mesh(toroFinialGeo, stoneTrimMat);
    finial.position.y = 0.9;
    tg.add(finial);

    root.add(tg);
  });

  // ---- 5. Faceted Stone Pond + Cattail Reeds (Back-Left Corner) ----
  const pondPos = { x: -4.15, z: -2.85 };
  obstacles.push({ x: pondPos.x, z: pondPos.z, radius: 2.1 });

  const pondGroup = new THREE.Group();
  pondGroup.position.set(pondPos.x, GROUND_Y, pondPos.z);

  const waterGeo = registry.trackGeo(new THREE.CircleGeometry(1.42, 13));
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.scale.set(1.16, 1, 0.9);
  waterMesh.position.y = 0.04;
  waterMesh.receiveShadow = true;
  pondGroup.add(waterMesh);

  const rockGeo = registry.trackGeo(new THREE.DodecahedronGeometry(0.4, 0));
  const rockMats = [stoneGrayMat, stoneLightMat, stoneMidMat];
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const rx = Math.cos(angle) * (1.62 + (rng() - 0.5) * 0.15);
    const rz = Math.sin(angle) * (1.28 + (rng() - 0.5) * 0.13);
    const rock = new THREE.Mesh(rockGeo, rockMats[i % rockMats.length]);
    rock.position.set(rx, 0.11, rz);
    rock.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    rock.scale.set(0.78 + rng() * 0.5, 0.45 + rng() * 0.32, 0.76 + rng() * 0.46);
    rock.castShadow = true;
    rock.receiveShadow = true;
    pondGroup.add(rock);
  }

  const lilyGeo = registry.trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 7));
  const lilyA = new THREE.Mesh(lilyGeo, lilyMat);
  lilyA.position.set(-0.42, 0.06, 0.18);
  pondGroup.add(lilyA);
  const lilyB = new THREE.Mesh(lilyGeo, lilyMat);
  lilyB.position.set(0.46, 0.06, -0.22);
  lilyB.scale.setScalar(0.78);
  pondGroup.add(lilyB);

  const pondFlower = new THREE.Mesh(
    registry.trackGeo(new THREE.OctahedronGeometry(0.088, 0)),
    sakuraMats[5]
  );
  pondFlower.position.set(-0.4, 0.1, 0.19);
  pondGroup.add(pondFlower);

  const pondFlowerB = new THREE.Mesh(
    registry.trackGeo(new THREE.OctahedronGeometry(0.072, 0)),
    sakuraMats[6]
  );
  pondFlowerB.position.set(0.45, 0.095, -0.21);
  pondGroup.add(pondFlowerB);

  const reedCoords = [
    [-1.4, -0.74, 0.72, true],
    [-1.25, -0.88, 0.55, false],
    [-1.52, -0.55, 0.64, true],
    [1.34, -0.78, 0.68, true],
    [1.48, -0.58, 0.52, false],
  ];
  const stalkGeo = registry.trackGeo(new THREE.CylinderGeometry(0.02, 0.028, 1, 5));
  const tailGeo = registry.trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 5));
  reedCoords.forEach(([rx, rz, h, hasHead]) => {
    const stalk = new THREE.Mesh(stalkGeo, reedGreenMat);
    stalk.scale.set(1, h, 1);
    stalk.position.set(rx, h * 0.5, rz);
    stalk.rotation.z = (rng() - 0.5) * 0.18;
    stalk.castShadow = true;
    pondGroup.add(stalk);

    if (hasHead) {
      const head = new THREE.Mesh(tailGeo, cattailMat);
      head.position.set(rx, h * 0.88, rz);
      pondGroup.add(head);
    }
  });

  root.add(pondGroup);

  // ---- 6. Proportioned Tobi-ishi Stepping-Stone Path & Center Medallion Plaza ----
  const steppingCoords = [
    { x: -0.3, z: -4.15, rx: 0.54, rz: 0.4, rot: 0.2 },
    { x: -0.62, z: -2.85, rx: 0.58, rz: 0.44, rot: -0.28 },
    { x: -0.38, z: -1.55, rx: 0.56, rz: 0.42, rot: 0.16 },
    { x: -0.05, z: -0.35, rx: 0.6, rz: 0.45, rot: -0.1 },
    { x: 0.12, z: 0.85, rx: 0.6, rz: 0.44, rot: 0.12 },
    { x: 0.38, z: 2.05, rx: 0.58, rz: 0.42, rot: 0.26 },
    { x: 0.0, z: 3.15, rx: 0.64, rz: 0.46, rot: 0.04 },
    { x: -0.38, z: 4.35, rx: 0.58, rz: 0.42, rot: -0.18 },
    { x: -0.12, z: 5.55, rx: 0.62, rz: 0.45, rot: 0.1 },
    { x: 0.32, z: 6.75, rx: 0.58, rz: 0.43, rot: -0.16 },
    { x: 0.2, z: 8.0, rx: 0.56, rz: 0.42, rot: 0.18 },
    { x: -0.12, z: 9.25, rx: 0.58, rz: 0.44, rot: -0.12 },
    // Clean central couple plaza slab at z = 11.25 (1.42m natural pavilion proportion!)
    { x: 0.0, z: 11.25, rx: 1.42, rz: 1.12, rot: 0.02, isMedallion: true },
    { x: 0.12, z: 12.85, rx: 0.54, rz: 0.38, rot: 0.14 },
    { x: -0.22, z: 14.05, rx: 0.52, rz: 0.36, rot: -0.14 },
  ];

  const stepGeo = registry.trackGeo(new THREE.CylinderGeometry(1, 1.07, 0.08, 7));
  steppingCoords.forEach((st, idx) => {
    const mat = st.isMedallion ? stoneLightMat : idx % 2 === 0 ? stoneLightMat : stoneMidMat;
    const mesh = new THREE.Mesh(stepGeo, mat);
    mesh.position.set(st.x, 0.028, st.z);
    mesh.rotation.y = st.rot;
    mesh.scale.set(st.rx, 1, st.rz);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    root.add(mesh);

    if (st.isMedallion) {
      const borderRing = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(1.5, 1.56, 0.055, 12)),
        stoneTrimMat
      );
      borderRing.scale.set(1, 1, 0.79);
      borderRing.position.set(st.x, 0.015, st.z);
      borderRing.receiveShadow = true;
      root.add(borderRing);
    }
  });

  // ---- 7. Benches, Wooden Tea Tables & Floral Planters ----
  const createBench = (bx, bz, rotY) => {
    obstacles.push({ x: bx, z: bz, radius: 1.35 });
    const g = new THREE.Group();
    g.position.set(bx, GROUND_Y, bz);
    g.rotation.y = rotY;

    const legGeo = registry.trackGeo(new THREE.BoxGeometry(0.1, 0.44, 0.6));
    [-0.76, 0.76].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, wroughtIronMat);
      leg.position.set(lx, 0.22, 0);
      leg.castShadow = true;
      g.add(leg);

      const arm = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.08, 0.24, 0.54)),
        wroughtIronMat
      );
      arm.position.set(lx, 0.56, 0.02);
      arm.castShadow = true;
      g.add(arm);
    });

    const slatGeo = registry.trackGeo(new THREE.BoxGeometry(1.74, 0.06, 0.14));
    [-0.18, 0, 0.18].forEach((sz) => {
      const slat = new THREE.Mesh(slatGeo, coralBenchMat);
      slat.position.set(0, 0.44, sz);
      slat.castShadow = true;
      slat.receiveShadow = true;
      g.add(slat);
    });

    const cushion = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.54, 0.055, 0.35)),
      waxSealMat
    );
    cushion.position.set(-0.34, 0.49, 0.02);
    cushion.castShadow = true;
    g.add(cushion);

    [0.64, 0.82].forEach((sy, idx) => {
      const back = new THREE.Mesh(slatGeo, coralBenchMat);
      back.position.set(0, sy, -0.25 - idx * 0.04);
      back.rotation.x = -0.2;
      back.castShadow = true;
      g.add(back);
    });

    root.add(g);
  };

  const createWoodenTable = (tx, tz, propStyle = "letter") => {
    obstacles.push({ x: tx, z: tz, radius: 0.9 });
    const g = new THREE.Group();
    g.position.set(tx, GROUND_Y, tz);

    const top = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.6, 0.56, 0.08, 8)),
      tableWoodMat
    );
    top.position.y = 0.54;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);

    const stem = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 6)),
      tableWoodMat
    );
    stem.position.y = 0.27;
    stem.castShadow = true;
    g.add(stem);

    const foot = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 6)),
      wroughtIronMat
    );
    foot.position.y = 0.04;
    foot.castShadow = true;
    g.add(foot);

    const cupGeo = registry.trackGeo(new THREE.CylinderGeometry(0.062, 0.046, 0.088, 6));
    const cup1 = new THREE.Mesh(cupGeo, cupPorcelainMat);
    cup1.position.set(-0.2, 0.62, 0.08);
    cup1.castShadow = true;
    g.add(cup1);

    const cup2 = new THREE.Mesh(cupGeo, coralBenchMat);
    cup2.position.set(0.18, 0.62, -0.14);
    cup2.castShadow = true;
    g.add(cup2);

    if (propStyle === "letter") {
      const pot = new THREE.Mesh(
        registry.trackGeo(new THREE.IcosahedronGeometry(0.11, 0)),
        cupPorcelainMat
      );
      pot.position.set(-0.02, 0.67, -0.2);
      pot.castShadow = true;
      g.add(pot);

      const note = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.24, 0.022, 0.16)),
        cupPorcelainMat
      );
      note.position.set(0.14, 0.59, 0.16);
      note.rotation.y = 0.35;
      g.add(note);

      const dot = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.018, 6)),
        waxSealMat
      );
      dot.position.set(0.14, 0.605, 0.16);
      g.add(dot);
    } else {
      const bookBase = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.28, 0.03, 0.2)),
        bookCoverMat
      );
      bookBase.position.set(0.08, 0.59, 0.14);
      bookBase.rotation.y = -0.25;
      g.add(bookBase);

      const pages = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.25, 0.032, 0.18)),
        cupPorcelainMat
      );
      pages.position.set(0.08, 0.61, 0.14);
      pages.rotation.y = -0.25;
      g.add(pages);
    }

    root.add(g);
  };

  createBench(-4.35, 1.4, 1.25);
  createWoodenTable(-4.45, 3.35, "letter");

  createBench(4.35, -1.6, -1.15);
  createWoodenTable(4.4, 0.5, "book");
  createBench(4.15, 2.75, -1.8);

  const planterCoords = [
    [-3.15, 4.95],
    [3.15, 4.95],
    [-2.75, 8.75],
    [2.75, 8.75],
  ];
  const planterBoxGeo = registry.trackGeo(new THREE.CylinderGeometry(0.34, 0.26, 0.32, 6));
  const soilDiskGeo = registry.trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 6));
  const flowerBudGeo = registry.trackGeo(new THREE.IcosahedronGeometry(0.118, 0));
  const planterBloomMats = [
    planterGoldMat,
    planterOrangeMat,
    sakuraMats[2],
    planterLavenderMat,
    planterSkyMat,
  ];

  planterCoords.forEach(([px, pz], idx) => {
    obstacles.push({ x: px, z: pz, radius: 0.6 });
    const g = new THREE.Group();
    g.position.set(px, GROUND_Y, pz);

    const pot = new THREE.Mesh(planterBoxGeo, terracottaMat);
    pot.position.y = 0.16;
    pot.castShadow = true;
    pot.receiveShadow = true;
    g.add(pot);

    const soil = new THREE.Mesh(soilDiskGeo, earthDeepMat);
    soil.position.y = 0.31;
    g.add(soil);

    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        flowerBudGeo,
        planterBloomMats[(idx + b) % planterBloomMats.length]
      );
      bloom.position.set(
        b === 0 ? 0 : Math.cos(a) * 0.14,
        0.4 + (b % 2) * 0.05,
        b === 0 ? 0 : Math.sin(a) * 0.14
      );
      bloom.castShadow = true;
      g.add(bloom);
    }
    root.add(g);
  });

  // ---- 8. Vintage Dark Wrought-Iron Streetlamps Framing Courtyard & Avenue ----
  const lampPositions = [
    [-3.95, 5.2],
    [3.95, 5.2],
    [-3.45, 9.7],
    [3.45, 9.7],
  ];

  const poleGeo = registry.trackGeo(new THREE.CylinderGeometry(0.055, 0.088, 2.52, 6));
  const plinthGeo = registry.trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 0.26, 6));
  const collarGeo = registry.trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 6));
  const glassGeo = registry.trackGeo(new THREE.OctahedronGeometry(0.21, 0));
  const hoodGeo = registry.trackGeo(new THREE.ConeGeometry(0.25, 0.2, 6));

  lampPositions.forEach(([lx, lz]) => {
    obstacles.push({ x: lx, z: lz, radius: 0.46 });
    const g = new THREE.Group();
    g.position.set(lx, GROUND_Y, lz);

    const plinth = new THREE.Mesh(plinthGeo, wroughtIronMat);
    plinth.position.y = 0.13;
    plinth.castShadow = true;
    g.add(plinth);

    const pole = new THREE.Mesh(poleGeo, wroughtIronMat);
    pole.position.y = 1.4;
    pole.castShadow = true;
    g.add(pole);

    const collar = new THREE.Mesh(collarGeo, wroughtIronMat);
    collar.position.y = 2.63;
    g.add(collar);

    const lantern = new THREE.Mesh(glassGeo, lampGlowMat);
    lantern.scale.set(0.9, 1.2, 0.9);
    lantern.position.y = 2.85;
    g.add(lantern);

    const hood = new THREE.Mesh(hoodGeo, wroughtIronMat);
    hood.position.y = 3.09;
    hood.castShadow = true;
    g.add(hood);

    root.add(g);
  });

  const warmLampLightA = new THREE.PointLight(0xffcb7a, 0.55, 8.5, 1.8);
  warmLampLightA.position.set(-3.45, 2.85, 9.5);
  root.add(warmLampLightA);

  const warmLampLightB = new THREE.PointLight(0xffcb7a, 0.55, 8.5, 1.8);
  warmLampLightB.position.set(3.45, 2.85, 9.5);
  root.add(warmLampLightB);

  // ---- 9. Authentic Calligraphic Japanese Sakura, Yellow Amaltas, Orange Maple & Wisteria Trees ----
  // Alternating 20-face Icosahedron & 12-face Dodecahedron crystal florets across pink, yellow, orange, coral & lavender
  const icoPlacements = sakuraMats.map(() => []);
  const dodecaPlacements = sakuraMats.map(() => []);
  const treeCanopyCenters = [];

  const rootFlareGeo = registry.trackGeo(new THREE.CylinderGeometry(0.18, 0.36, 0.34, 6));
  const trunkLowerGeo = registry.trackGeo(new THREE.CylinderGeometry(0.13, 0.21, 1, 6));
  const trunkUpperGeo = registry.trackGeo(new THREE.CylinderGeometry(0.082, 0.135, 1, 6));
  const boughGeo = registry.trackGeo(new THREE.CylinderGeometry(0.04, 0.084, 1, 5));
  const twigGeo = registry.trackGeo(new THREE.CylinderGeometry(0.018, 0.042, 1, 5));
  const upAxis = new THREE.Vector3(0, 1, 0);
  const scratchLimbDir = new THREE.Vector3();

  const addLimb = (parent, geo, mat, ax, ay, az, bx, by, bz, radiusScale = 1) => {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.hypot(dx, dy, dz) || 1e-4;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(ax + dx * 0.5, ay + dy * 0.5, az + dz * 0.5);
    scratchLimbDir.set(dx / len, dy / len, dz / len);
    mesh.quaternion.setFromUnitVectors(upAxis, scratchLimbDir);
    mesh.scale.set(radiusScale, len, radiusScale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const DEFAULT_SAKURA_PALETTE = [0, 1, 2, 3, 4];

  const resolvePaletteBucket = (palette, slot) => {
    const len = palette.length;
    return palette[((Math.round(slot) % len) + len) % len];
  };

  const addFloret = (x, y, z, r, bucket, useDodeca = false) => {
    const bIdx = ((Math.round(bucket) % sakuraMats.length) + sakuraMats.length) % sakuraMats.length;
    const target = useDodeca ? dodecaPlacements[bIdx] : icoPlacements[bIdx];
    target.push({
      x,
      y,
      z,
      // Natural airy cloud proportions (0.82..1.05 — NO flat hamburger-bun pancakes!)
      sx: r * (0.96 + rng() * 0.22),
      sy: r * (0.78 + rng() * 0.2),
      sz: r * (0.94 + rng() * 0.22),
      rx: (rng() - 0.5) * 0.65,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.65,
    });
  };

  /** Scatters a fine feathery cluster of 7 smaller blossom puffs + delicate hanging weeping tendril! */
  const addSakuraBouquet = (
    cx,
    cy,
    cz,
    spread,
    baseR,
    bucket,
    withWeep = false,
    palette = DEFAULT_SAKURA_PALETTE
  ) => {
    const airyR = baseR * 0.72;
    addFloret(cx, cy + airyR * 0.16, cz, airyR * 0.92, resolvePaletteBucket(palette, bucket), false);
    const subCount = 7;
    for (let k = 0; k < subCount; k++) {
      const ang = (k / subCount) * Math.PI * 2 + rng() * 0.55;
      const dist = spread * (0.48 + rng() * 0.62);
      const lift = (rng() - 0.35) * spread * 0.58;
      const bkt = resolvePaletteBucket(palette, bucket + (k % 3 === 0 ? 4 : k % 2 === 0 ? 0 : 1));
      addFloret(
        cx + Math.cos(ang) * dist,
        cy + lift,
        cz + Math.sin(ang) * dist,
        airyR * (0.56 + rng() * 0.32),
        bkt,
        k % 3 === 1
      );
    }
    if (withWeep) {
      // Shidarezakura cascading blossom tendril dangling softly beneath outer branch tips
      const dropLen = 3;
      const driftX = (rng() - 0.5) * 0.16;
      const driftZ = (rng() - 0.5) * 0.16;
      for (let d = 1; d <= dropLen; d++) {
        addFloret(
          cx + driftX * d,
          cy - d * (airyR * 0.64),
          cz + driftZ * d,
          airyR * (0.48 - d * 0.08),
          resolvePaletteBucket(palette, bucket + (d % 2)),
          true
        );
      }
    }
  };

  const addSakuraTree = ({
    x,
    z,
    leanX = 0,
    leanZ = 0,
    scale = 1,
    isAccent = false,
    paletteStart = 0,
    trunkH = 1.95,
    palette = DEFAULT_SAKURA_PALETTE,
  }) => {
    const tg = new THREE.Group();
    tg.position.set(x, GROUND_Y, z);
    tg.scale.setScalar(scale);

    const barkA = isAccent ? barkWarmMat : barkDarkMat;
    const barkB = isAccent ? barkDarkMat : barkWarmMat;

    const flare = new THREE.Mesh(rootFlareGeo, barkA);
    flare.position.y = 0.15;
    flare.castShadow = true;
    flare.receiveShadow = true;
    tg.add(flare);

    // Expressive twisting Japanese cherry trunk: bend 1 -> bend 2 -> open fork crown
    const bendY = trunkH * 0.44;
    const forkY = trunkH;
    const bendX = -leanX * 0.14 + (rng() - 0.5) * 0.1;
    const bendZ = -leanZ * 0.12 + (rng() - 0.5) * 0.1;
    const forkX = leanX * 0.56;
    const forkZ = leanZ * 0.46;

    addLimb(tg, trunkLowerGeo, barkA, 0, 0.2, 0, bendX, bendY, bendZ, 1);
    addLimb(tg, trunkUpperGeo, barkB, bendX, bendY - 0.04, bendZ, forkX, forkY, forkZ, 1);

    const worldX = (lx) => x + lx * scale;
    const worldY = (ly) => GROUND_Y + ly * scale;
    const worldZ = (lz) => z + lz * scale;

    const boughAngles = isAccent ? [0.4, 2.2, 4.1, 5.5] : [0.22, 1.48, 2.74, 4.02, 5.26];
    const floretBaseR = isAccent ? 0.34 : 0.42;

    boughAngles.forEach((baseA, idx) => {
      const ang = baseA + (rng() - 0.5) * 0.36 + paletteStart * 0.25;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // Graceful spreading horizontal-arched sakura limbs reaching outward
      const reach = (isAccent ? 0.78 : 1.15) + rng() * 0.36;
      const startY = forkY - 0.12 + (idx % 2) * 0.12;
      const midY = startY + 0.34 + rng() * 0.28;

      const midX = forkX + cosA * reach * 0.72;
      const midZ = forkZ + sinA * reach * 0.72;
      addLimb(tg, boughGeo, barkB, forkX * 0.9, startY, forkZ * 0.9, midX, midY, midZ, 0.92);

      // Fork each main bough into two crooked spreading sakura twigs so branch V-forks show crisply!
      [-0.36, 0.34].forEach((subOffset, sIdx) => {
        const twigAng = ang + subOffset;
        const twigLen = (isAccent ? 0.5 : 0.78) + rng() * 0.28;
        const tipX = midX + Math.cos(twigAng) * twigLen;
        const tipY = midY + 0.22 + sIdx * 0.16 + rng() * 0.16;
        const tipZ = midZ + Math.sin(twigAng) * twigLen;
        addLimb(tg, twigGeo, barkA, midX, midY - 0.02, midZ, tipX, tipY, tipZ, 1);

        addSakuraBouquet(
          worldX(tipX),
          worldY(tipY + 0.08),
          worldZ(tipZ),
          0.34 * scale,
          floretBaseR * scale * (0.78 + sIdx * 0.14),
          paletteStart + idx + sIdx,
          !isAccent && (idx + sIdx) % 2 === 0,
          palette
        );
      });
    });

    // High airy central blossom umbrella crown crowning the tree fork
    addSakuraBouquet(
      worldX(forkX + leanX * 0.15),
      worldY(forkY + 0.98),
      worldZ(forkZ + leanZ * 0.15),
      0.46 * scale,
      (isAccent ? 0.4 : 0.5) * scale,
      paletteStart + 1,
      false,
      palette
    );

    root.add(tg);

    treeCanopyCenters.push({
      x: worldX(forkX),
      y: worldY(forkY + 0.75),
      z: worldZ(forkZ),
      r: Math.max(0.7, scale * 1.35),
    });

    if (z > -2 && Math.abs(x) < 6.0) {
      obstacles.push({ x, z, radius: 0.72 });
    }
  };

  // Tier 1: Framing Mature Japanese Sakura Avenue flanking Courtyard & Foreground Promenade cleanly on BOTH Desktop & Mobile
  [
    // Foreground avenue embrace (arching sakura boughs reaching inward so desktop AND mobile frame blossoms!)
    { x: -4.45, z: 8.65, leanX: 1.08, leanZ: -0.08, scale: 1.04, paletteStart: 1, trunkH: 2.0 },
    { x: 4.45, z: 8.65, leanX: -1.08, leanZ: -0.08, scale: 1.04, paletteStart: 0, trunkH: 2.0 },
    { x: -5.25, z: 5.85, leanX: 0.96, leanZ: 0.08, scale: 1.16, paletteStart: 2, trunkH: 2.15 },
    { x: 5.25, z: 5.85, leanX: -0.96, leanZ: 0.08, scale: 1.16, paletteStart: 3, trunkH: 2.15 },

    // Courtyard flank grove outside picket fences
    { x: -6.75, z: 2.55, leanX: 0.72, leanZ: 0.12, scale: 1.24, paletteStart: 0, trunkH: 2.1 },
    { x: 6.75, z: 2.55, leanX: -0.72, leanZ: 0.12, scale: 1.24, paletteStart: 1, trunkH: 2.1 },
    { x: -6.95, z: -1.35, leanX: 0.68, leanZ: 0.15, scale: 1.32, paletteStart: 3, trunkH: 2.15 },
    { x: 6.95, z: -1.35, leanX: -0.68, leanZ: 0.15, scale: 1.32, paletteStart: 2, trunkH: 2.15 },
    { x: -6.55, z: -4.85, leanX: 0.6, leanZ: 0.2, scale: 1.28, paletteStart: 1, trunkH: 2.1 },
    { x: 6.55, z: -4.85, leanX: -0.6, leanZ: 0.2, scale: 1.28, paletteStart: 4, trunkH: 2.1 },

    // Deep Japanese garden skyline behind pergola (sakura pink blended with golden ginkgo & tangerine maples)
    { x: -10.2, z: -9.5, leanX: 0.26, leanZ: 0.12, scale: 1.38, paletteStart: 2, palette: [9, 5, 6, 5, 9] },
    { x: -6.6, z: -8.6, leanX: 0.22, leanZ: 0.14, scale: 1.32, paletteStart: 0 },
    { x: -3.1, z: -10.4, leanX: 0.14, leanZ: 0.14, scale: 1.36, paletteStart: 1 },
    { x: 3.1, z: -10.4, leanX: -0.14, leanZ: 0.14, scale: 1.36, paletteStart: 3, palette: [8, 8, 1, 8, 2] },
    { x: 6.6, z: -8.6, leanX: -0.22, leanZ: 0.14, scale: 1.32, paletteStart: 0 },
    { x: 10.2, z: -9.5, leanX: -0.26, leanZ: 0.12, scale: 1.38, paletteStart: 2, palette: [6, 7, 5, 6, 9] },
  ].forEach(addSakuraTree);

  // Tier 2: Sculpted Ornamental Mid-Story Trees bringing sunny Yellow, Tangerine Orange & Wisteria Lavender around archway & flanks
  [
    { x: -3.55, z: 1.4, leanX: 0.25, leanZ: 0.06, scale: 0.78, isAccent: true, paletteStart: 0, trunkH: 1.65, palette: [9, 5, 6, 5, 9] },
    { x: 3.55, z: 1.4, leanX: -0.25, leanZ: 0.06, scale: 0.78, isAccent: true, paletteStart: 1, trunkH: 1.65, palette: [6, 7, 5, 6, 9] },
    { x: -5.1, z: -3.5, leanX: 0.3, leanZ: 0.08, scale: 0.84, isAccent: true, paletteStart: 1, trunkH: 1.75, palette: [5, 9, 6, 5, 7] },
    { x: 5.1, z: -3.5, leanX: -0.3, leanZ: 0.08, scale: 0.84, isAccent: true, paletteStart: 2, trunkH: 1.75, palette: [8, 8, 1, 8, 2] },
    { x: -8.35, z: 2.2, leanX: 0.3, leanZ: 0.05, scale: 0.96, isAccent: true, paletteStart: 2, palette: [6, 5, 7, 6, 9] },
    { x: 8.35, z: 2.2, leanX: -0.3, leanZ: 0.05, scale: 0.96, isAccent: true, paletteStart: 1, palette: [9, 5, 6, 5, 9] },
    { x: -5.2, z: 12.8, leanX: 0.48, leanZ: -0.12, scale: 0.84, isAccent: true, paletteStart: 2, trunkH: 1.75, palette: [8, 1, 8, 2, 5] },
    { x: 5.2, z: 12.8, leanX: -0.48, leanZ: -0.12, scale: 0.84, isAccent: true, paletteStart: 0, trunkH: 1.75, palette: [5, 6, 9, 5, 7] },
  ].forEach(addSakuraTree);

  // Airy Blossom Garlands draping organically over the curved Kasagi archway at z = 2.65 (sakura + marigold/tangerine/lavender accents)
  [
    [-2.05, 2.85, archZ, 0.32, 8],
    [-1.85, 3.35, archZ + 0.04, 0.38, 1],
    [-1.25, 3.6, archZ, 0.4, 5],
    [-0.55, 3.55, archZ + 0.03, 0.36, 0],
    [0.05, 3.58, archZ - 0.02, 0.42, 2],
    [0.65, 3.54, archZ + 0.03, 0.35, 6],
    [1.3, 3.62, archZ, 0.4, 2],
    [1.88, 3.32, archZ + 0.04, 0.37, 9],
    [2.05, 2.82, archZ, 0.3, 4],
  ].forEach(([ax, ay, az, r, bkt]) => {
    const pal = bkt >= 5 ? [bkt, 1, bkt, 5, 6] : DEFAULT_SAKURA_PALETTE;
    addSakuraBouquet(ax, ay, az, 0.24, r * 0.56, bkt, true, pal);
  });

  // Vivid Multi-Color Flower Beds (Yellow Marigolds, Tangerine Poppies, Lavender & Sakura Cushions) framing fences & avenue
  const shrubCenters = [
    [-5.85, -3.5], [-5.8, 2.85], [-4.85, 4.9],
    [5.85, -3.5], [5.8, 2.85], [4.85, 4.9],
    [-4.6, -5.6], [-2.4, -5.65], [2.4, -5.65], [4.6, -5.6],
    [-4.1, 7.6], [4.1, 7.6],
    [-3.75, 11.4], [3.75, 11.4],
    [-2.55, 13.4], [2.55, 13.4],
  ];
  const shrubColorCycle = [5, 6, 8, 2, 9, 7, 5, 1];
  shrubCenters.forEach(([sx, sz], idx) => {
    for (let k = 0; k < 4; k++) {
      addFloret(
        sx + (rng() - 0.5) * 0.54,
        0.16 + rng() * 0.14,
        sz + (rng() - 0.5) * 0.48,
        0.17 + rng() * 0.09,
        shrubColorCycle[(idx + k) % shrubColorCycle.length],
        k % 2 === 0
      );
    }
  });

  // Soft detail-1 main cherry clouds + crisp dodecahedral petal sprays (feathery blossom look vs coarse boulders!)
  const icoCanopyGeo = registry.trackGeo(new THREE.IcosahedronGeometry(1, 1));
  const dodecaCanopyGeo = registry.trackGeo(new THREE.DodecahedronGeometry(1, 0));
  const mountCanopyBuckets = (placements, geo) => {
    placements.forEach((items, bucketIdx) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(geo, sakuraMats[bucketIdx], items.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      items.forEach((it, idx) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(it.rx, it.ry, it.rz);
        dummy.scale.set(it.sx, it.sy, it.sz);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      root.add(inst);
    });
  };
  mountCanopyBuckets(icoPlacements, icoCanopyGeo);
  mountCanopyBuckets(dodecaPlacements, dodecaCanopyGeo);

  // ---- 10. Pebbles, Moss Cushions, Fallen Sakura Petals & Soft Spring Breeze Petal Drift ----
  const pebbleGeo = registry.trackGeo(new THREE.IcosahedronGeometry(0.065, 0));
  const pebbleCount = 130;
  const pebbleInst = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
  pebbleInst.receiveShadow = true;
  for (let i = 0; i < pebbleCount; i++) {
    const px = i < 40 ? (i % 2 === 0 ? -1 : 1) * (0.95 + rng() * 0.55) : (rng() - 0.5) * 13.5;
    const pz = i < 40 ? -4.0 + (i / 40) * 21.0 : -5.2 + rng() * 23.0;
    dummy.position.set(px, 0.018, pz);
    dummy.rotation.set(rng() * 0.5, rng() * Math.PI, rng() * 0.5);
    const s = 0.55 + rng() * 0.72;
    dummy.scale.set(s * 1.15, s * 0.5, s);
    dummy.updateMatrix();
    pebbleInst.setMatrixAt(i, dummy.matrix);
  }
  pebbleInst.instanceMatrix.needsUpdate = true;
  root.add(pebbleInst);

  const mossGeo = registry.trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
  const mossCount = 86;
  const mossInst = new THREE.InstancedMesh(mossGeo, mossPadMat, mossCount);
  mossInst.receiveShadow = true;
  const mossBloomGeo = registry.trackGeo(new THREE.OctahedronGeometry(0.058, 0));
  const wildflowerMats = [
    planterGoldMat,
    planterOrangeMat,
    planterLavenderMat,
    planterSkyMat,
    sakuraMats[3],
  ];
  const wildflowerCountPerColor = 18;
  const wildflowerInsts = wildflowerMats.map((wfMat) => {
    const inst = new THREE.InstancedMesh(mossBloomGeo, wfMat, wildflowerCountPerColor);
    inst.castShadow = true;
    return inst;
  });
  const wildflowerSlots = wildflowerMats.map(() => 0);

  for (let i = 0; i < mossCount; i++) {
    const isFront = i >= 54;
    let gx = isFront
      ? (i % 2 === 0 ? -1 : 1) * (3.6 + rng() * 2.0)
      : (rng() - 0.5) * 12.6;
    const gz = isFront ? 5.2 + rng() * 12.5 : -5.0 + rng() * 10.2;
    if (Math.abs(gx) < 3.2 && gz > -4.0 && gz < 18.0) {
      gx = gx >= 0 ? gx + 3.2 : gx - 3.2;
    }
    dummy.position.set(gx, 0.02, gz);
    dummy.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI, (rng() - 0.5) * 0.14);
    const s = 0.75 + rng() * 0.7;
    dummy.scale.set(s * 1.4, s * 0.34, s * 1.2);
    dummy.updateMatrix();
    mossInst.setMatrixAt(i, dummy.matrix);

    const bucketIdx = i % wildflowerMats.length;
    if (wildflowerSlots[bucketIdx] < wildflowerCountPerColor) {
      dummy.position.set(gx + (rng() - 0.5) * 0.16, 0.068, gz + (rng() - 0.5) * 0.16);
      dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, 0);
      dummy.scale.setScalar(0.92 + rng() * 0.58);
      dummy.updateMatrix();
      wildflowerInsts[bucketIdx].setMatrixAt(wildflowerSlots[bucketIdx]++, dummy.matrix);
    }
  }
  mossInst.instanceMatrix.needsUpdate = true;
  root.add(mossInst);
  wildflowerInsts.forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    root.add(inst);
  });

  // Scattered delicate fallen cherry-blossom, marigold-yellow, tangerine-orange & lavender petals
  const petalGeo = registry.trackGeo(createSakuraPetalGeometry());
  const fallenColors = [
    sakuraMats[0],
    sakuraMats[1],
    sakuraMats[2],
    sakuraMats[4],
    sakuraMats[5],
    sakuraMats[6],
    sakuraMats[8],
  ];
  const petalsPerBucket = 290;

  fallenColors.forEach((mat, bIdx) => {
    const inst = new THREE.InstancedMesh(petalGeo, mat, petalsPerBucket);
    inst.receiveShadow = true;
    for (let i = 0; i < petalsPerBucket; i++) {
      let lx;
      let lz;
      if (i < petalsPerBucket * 0.55) {
        const anchor = treeCanopyCenters[(i + bIdx * 3) % treeCanopyCenters.length];
        const ang = rng() * Math.PI * 2;
        const rad = 0.25 + Math.pow(rng(), 0.72) * 2.2;
        lx = THREE.MathUtils.clamp(anchor.x + Math.cos(ang) * rad, -9.8, 9.8);
        lz = THREE.MathUtils.clamp(anchor.z + Math.sin(ang) * rad, -10.5, 18.0);
      } else {
        const sideSign = i % 2 === 0 ? -1 : 1;
        lx = sideSign * (1.2 + Math.pow(rng(), 0.85) * 3.8);
        lz = -4.5 + rng() * 22.0;
      }

      const dPond = Math.hypot(lx - pondPos.x, lz - pondPos.z);
      if (dPond < 1.38) {
        lx = pondPos.x + (lx >= pondPos.x ? 1.65 : -1.65);
      }

      const onCenterStone = Math.abs(lx) < 0.98 && lz > -4.2 && lz < 17.5;
      const ly = (onCenterStone ? 0.062 : 0.015) + rng() * 0.012;

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.16);
      const ls = 1.05 + rng() * 0.65;
      dummy.scale.set(ls, ls, ls);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    root.add(inst);
  });

  // ---- 11. Sakura & Golden Breeze — Slow Gentle Drifting Blossoms (Distinct from Butterflies) ----
  const sheddingGroups = [sakuraMats[0], sakuraMats[1], sakuraMats[2], sakuraMats[5], sakuraMats[6]].map((mat, gIdx) => {
    const count = 24;
    const inst = new THREE.InstancedMesh(petalGeo, mat, count);
    const items = [];
    for (let i = 0; i < count; i++) {
      const source = treeCanopyCenters[(i + gIdx * 5) % treeCanopyCenters.length];
      items.push({
        source,
        x: source.x + (rng() - 0.5) * 1.45 * source.r,
        y: 0.25 + rng() * Math.max(1.4, source.y),
        z: source.z + (rng() - 0.5) * 1.45 * source.r,
        speedY: 0.22 + rng() * 0.16,
        driftPhase: rng() * Math.PI * 2,
        swirlRadius: 0.2 + rng() * 0.26,
        spinSpeed: 1.0 + rng() * 1.2,
        scale: 0.7 + rng() * 0.4,
      });
    }
    root.add(inst);
    return { inst, items };
  });

  const update = (dt, elapsed) => {
    waterMesh.position.y = 0.04 + Math.sin(elapsed * 2.1) * 0.008;
    lilyA.position.y = 0.058 + Math.sin(elapsed * 1.9 + 0.5) * 0.01;
    lilyB.position.y = 0.058 + Math.cos(elapsed * 1.7 + 1.1) * 0.01;

    for (let g = 0; g < sheddingGroups.length; g++) {
      const grp = sheddingGroups[g];
      for (let i = 0; i < grp.items.length; i++) {
        const lf = grp.items[i];
        lf.y -= lf.speedY * dt;
        lf.x += Math.sin(elapsed * 1.4 + lf.driftPhase) * lf.swirlRadius * dt;
        lf.z += Math.cos(elapsed * 1.1 + lf.driftPhase) * (lf.swirlRadius * 0.65) * dt;

        if (lf.y < 0.04) {
          lf.y = lf.source.y + (i % 3) * 0.22 * lf.source.r;
          lf.x = lf.source.x + Math.sin(i * 12.98 + elapsed) * 0.9 * lf.source.r;
          lf.z = lf.source.z + Math.cos(i * 7.23 + elapsed) * 0.9 * lf.source.r;
        }

        dummy.position.set(lf.x, lf.y, lf.z);
        dummy.rotation.set(
          Math.sin(elapsed * lf.spinSpeed + lf.driftPhase) * 0.95,
          elapsed * lf.spinSpeed * 0.8 + lf.driftPhase,
          Math.cos(elapsed * (lf.spinSpeed * 0.85) + lf.driftPhase) * 0.8
        );
        dummy.scale.setScalar(lf.scale);
        dummy.updateMatrix();
        grp.inst.setMatrixAt(i, dummy.matrix);
      }
      grp.inst.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    group: root,
    obstacles,
    update,
  };
}
