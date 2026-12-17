import * as THREE from "three";
import { COUPLE_CENTER } from "./constants.js";

export const COUPLE_ACTION_EVENT = "lovekarlo:couple-action";
export const COUPLE_ERA_EVENT = "lovekarlo:couple-era";

function buildSculptedHeadGeo(registry, isGirl, headR) {
  // Continuous tapered cranium -> cheekbones -> delicate sculpted chin (no protruding double-chin seam!)
  const wScale = isGirl ? 0.88 : 0.92;
  const pts = [
    new THREE.Vector2(0.001, -headR * 1.02),
    new THREE.Vector2(headR * (isGirl ? 0.36 : 0.44), -headR * 0.94),
    new THREE.Vector2(headR * (isGirl ? 0.72 : 0.78), -headR * 0.62),
    new THREE.Vector2(headR * 0.94, -headR * 0.14),
    new THREE.Vector2(headR * 0.96, headR * 0.28),
    new THREE.Vector2(headR * 0.82, headR * 0.7),
    new THREE.Vector2(headR * 0.5, headR * 0.94),
    new THREE.Vector2(0.001, headR * 1.02),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.scale(wScale, 1.04, 0.92);
  return registry.trackGeo(geo);
}

function buildSmoothTorsoGeo(registry, isGirl) {
  const pts = isGirl
    ? [
        new THREE.Vector2(0.001, -0.02),
        new THREE.Vector2(0.104, 0.015), // Sculpted hip curve aligned flush with skirt/belt
        new THREE.Vector2(0.082, 0.125), // Graceful trim waist
        new THREE.Vector2(0.106, 0.225),
        new THREE.Vector2(0.122, 0.31),  // Refined bust contour
        new THREE.Vector2(0.126, 0.39),  // Balanced shoulders
        new THREE.Vector2(0.064, 0.438),
        new THREE.Vector2(0.042, 0.455),
        new THREE.Vector2(0.001, 0.46),
      ]
    : [
        new THREE.Vector2(0.001, -0.02),
        new THREE.Vector2(0.118, 0.02),  // Tailored waist-hip base
        new THREE.Vector2(0.114, 0.125), // Clean tapered torso
        new THREE.Vector2(0.142, 0.31),  // Athletic upper chest
        new THREE.Vector2(0.162, 0.445), // Broad tailored shoulders
        new THREE.Vector2(0.12, 0.505),
        new THREE.Vector2(0.056, 0.532),
        new THREE.Vector2(0.001, 0.538),
      ];
  return registry.trackGeo(new THREE.LatheGeometry(pts, 16));
}

function buildOpenJacketShellGeo(registry, isGirl) {
  // Generous radial margin over torso prevents coplanar seams while hugging girl's trim waist cleanly
  const offset = isGirl ? 0.018 : 0.022;
  const pts = isGirl
    ? [
        new THREE.Vector2(0.088 + offset, 0.105),
        new THREE.Vector2(0.112 + offset, 0.21),
        new THREE.Vector2(0.124 + offset, 0.31),
        new THREE.Vector2(0.128 + offset, 0.395),
        new THREE.Vector2(0.064 + offset, 0.44),
      ]
    : [
        new THREE.Vector2(0.122 + offset, -0.045),
        new THREE.Vector2(0.118 + offset, 0.125),
        new THREE.Vector2(0.148 + offset, 0.315),
        new THREE.Vector2(0.168 + offset, 0.448),
        new THREE.Vector2(0.138 + offset, 0.502),
        new THREE.Vector2(0.064 + offset, 0.534),
      ];
  const openGap = isGirl ? 0.52 : 0.4;
  return registry.trackGeo(new THREE.LatheGeometry(pts, 16, openGap, Math.PI * 2 - openGap * 2));
}

function buildKurtaSkirtGeo(registry) {
  // Flushes smoothly to torso waist (0.118 at +0.046) then clears both trouser hips cleanly below -0.02
  const pts = [
    new THREE.Vector2(0.145, -0.3),
    new THREE.Vector2(0.16, -0.295),
    new THREE.Vector2(0.156, -0.14),
    new THREE.Vector2(0.146, -0.022),
    new THREE.Vector2(0.118, 0.046),
    new THREE.Vector2(0.106, 0.056),
  ];
  return registry.trackGeo(new THREE.LatheGeometry(pts, 16));
}

function buildExtrudedFootGeo(registry, spec, depth, bevelSize = 0.002, bevelThickness = 0.002) {
  const { heelW, waistW, ballW, tipW, heelZ, midZ, ballZ, tipZ } = spec;
  const s = new THREE.Shape();
  s.moveTo(-heelW * 0.65, heelZ);
  s.quadraticCurveTo(0, heelZ - 0.008, heelW * 0.65, heelZ);
  s.bezierCurveTo(heelW, heelZ + 0.018, waistW, midZ - 0.01, ballW, ballZ);
  s.quadraticCurveTo(ballW * 0.9, tipZ - 0.014, tipW, tipZ);
  s.quadraticCurveTo(0, tipZ + 0.008, -tipW, tipZ);
  s.quadraticCurveTo(-ballW * 0.9, tipZ - 0.014, -ballW, ballZ);
  s.bezierCurveTo(-waistW, midZ - 0.01, -heelW, heelZ + 0.018, -heelW * 0.65, heelZ);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize,
    bevelThickness,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    geo.translate(0, -geo.boundingBox.min.y, 0);
  }
  geo.computeVertexNormals();
  return registry.trackGeo(geo);
}

function buildBellSkirtGeo(registry, topR, botR, height, topY, flareCurve = 0) {
  // Ordered bottom-to-top so Three.js LatheGeometry computes clean outward normals
  const pts = [
    new THREE.Vector2(Math.max(0.04, botR - 0.02), topY - height),
    new THREE.Vector2(botR, topY - height),
    new THREE.Vector2((topR + botR) * 0.5 + flareCurve, topY - height * 0.48),
    new THREE.Vector2(topR, topY),
    new THREE.Vector2(topR * 0.96, topY + 0.014),
  ];
  return registry.trackGeo(new THREE.LatheGeometry(pts, 16));
}

function buildTaperedLockGeo(registry, curvePts, radiusStart, radiusEnd, tubularSegs = 14) {
  const curve = new THREE.CatmullRomCurve3(curvePts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radiusStart, 8, false);
  // Taper lock smoothly toward delicate silky tip
  const pos = geo.attributes.position;
  const ringVerts = 9;
  const rings = tubularSegs + 1;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let r = 0; r < rings; r++) {
    const t = r / tubularSegs;
    curve.getPointAt(t, center);
    const scaleFactor = THREE.MathUtils.lerp(1, radiusEnd / radiusStart, Math.pow(t, 0.85));
    for (let s = 0; s < ringVerts; s++) {
      const idx = r * ringVerts + s;
      if (idx >= pos.count) break;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(scaleFactor).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return registry.trackGeo(geo);
}

function buildRibbonLockGeo(
  registry,
  curvePts,
  widthSpec,
  thickness = 0.014,
  tubularSegs = 16,
  facingCenter = [0, 0.18, 0]
) {
  const curve = new THREE.CatmullRomCurve3(curvePts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const centerVec = new THREE.Vector3(facingCenter[0], facingCenter[1], facingCenter[2]);
  const radialSegs = 8;
  const stride = radialSegs + 1;
  const positions = [];
  const indices = [];

  const widths = Array.isArray(widthSpec)
    ? widthSpec
    : [widthSpec, (widthSpec + thickness) * 0.55, thickness * 0.4];

  const pt = new THREE.Vector3();
  const T = new THREE.Vector3();
  const desiredOut = new THREE.Vector3();
  const side = new THREE.Vector3();
  const depth = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let r = 0; r <= tubularSegs; r++) {
    const t = r / tubularSegs;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, T).normalize();

    desiredOut.copy(pt).sub(centerVec);
    if (desiredOut.lengthSq() < 1e-6) desiredOut.set(0, 0, 1);
    desiredOut.normalize();

    if (r === 0) {
      depth.copy(desiredOut);
    } else {
      // Smoothly parallel-transport prior frame and gently steer toward radial outward direction (prevents twists!)
      depth.lerp(desiredOut, 0.28);
    }
    depth.addScaledVector(T, -depth.dot(T));
    if (depth.lengthSq() < 1e-6) depth.set(0, 0, 1).addScaledVector(T, -T.z);
    depth.normalize();

    side.crossVectors(T, depth);
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    depth.crossVectors(side, T).normalize();

    // Smooth quadratic Bezier interpolation for [start, midFlare, taperedTip]
    const omt = 1 - t;
    const w = omt * omt * widths[0] + 2 * omt * t * widths[1] + t * t * widths[2];
    const d = thickness * THREE.MathUtils.lerp(1, 0.25, Math.pow(t, 0.85));

    for (let s = 0; s <= radialSegs; s++) {
      const theta = (s / radialSegs) * Math.PI * 2;
      v.copy(pt)
        .addScaledVector(side, w * Math.cos(theta))
        .addScaledVector(depth, d * Math.sin(theta));
      positions.push(v.x, v.y, v.z);
    }
  }

  for (let r = 0; r < tubularSegs; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = (r + 1) * stride + s;
      const c = r * stride + (s + 1);
      const dIdx = (r + 1) * stride + (s + 1);
      indices.push(a, b, dIdx, a, dIdx, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return registry.trackGeo(geo);
}

function buildCouplePartner(registry, opts) {
  const isGirl = opts.variant === "B";
  const root = new THREE.Group();
  const hipsBaseY = isGirl ? 0.85 : 0.88;
  const hipsPivot = new THREE.Group();
  hipsPivot.position.y = hipsBaseY;
  root.add(hipsPivot);

  // Luminous Fair Warm Porcelain Complexion (radiant light skin without flat gray pallor)
  const skinMat = registry.mat(0xffe5d8, {
    roughness: 0.48,
    emissive: 0xffcbb6,
    emissiveIntensity: 0.15,
    flatShading: false,
  });
  const blushMat = registry.mat(0xf48494, {
    roughness: 0.68,
    flatShading: false,
    transparent: true,
    opacity: 0.32,
  });
  const coatMat = registry.mat(opts.coatHex, {
    roughness: 0.48,
    metalness: 0.06,
    emissive: opts.coatHex,
    emissiveIntensity: 0.05,
    flatShading: false,
  });
  const bodiceMat = registry.mat(opts.bodiceHex ?? opts.coatHex, {
    roughness: 0.48,
    metalness: 0.05,
    emissive: opts.bodiceHex ?? opts.coatHex,
    emissiveIntensity: 0.05,
    flatShading: false,
  });
  const jacketMat = registry.mat(opts.jacketHex ?? 0xfbf9f5, {
    roughness: 0.44,
    metalness: 0.05,
    emissive: opts.jacketHex ?? 0xfbf9f5,
    emissiveIntensity: 0.04,
    flatShading: false,
    side: THREE.DoubleSide,
  });
  const innerMat = registry.mat(opts.innerHex, {
    roughness: 0.52,
    metalness: 0.03,
    emissive: opts.innerHex,
    emissiveIntensity: 0.04,
    flatShading: false,
  });
  const bottomMat = registry.mat(opts.bottomHex, {
    roughness: 0.48,
    metalness: 0.05,
    emissive: opts.bottomHex,
    emissiveIntensity: 0.04,
    flatShading: false,
    side: THREE.DoubleSide,
  });
  const shoeMat = registry.mat(opts.shoeHex ?? 0xf8fafc, {
    roughness: 0.34,
    metalness: 0.12,
    flatShading: false,
  });
  const soleMat = registry.mat(0xf8fafc, { roughness: 0.44, flatShading: false });
  const hairHex = isGirl ? 0x342724 : 0x221a18;
  const hairMat = registry.mat(hairHex, {
    roughness: isGirl ? 0.64 : 0.66,
    metalness: 0.02,
    emissive: isGirl ? 0x160e0c : 0x0d0807,
    emissiveIntensity: 0.07,
    flatShading: false,
  });
  const fadeHairMat = registry.mat(0x3b2e2a, {
    roughness: 0.72,
    metalness: 0.02,
    emissive: 0x18110f,
    emissiveIntensity: 0.05,
    flatShading: false,
  });
  const lipMat = registry.mat(0xd63358, {
    roughness: 0.24,
    metalness: 0.14,
    emissive: 0xb02242,
    emissiveIntensity: 0.14,
    flatShading: false,
  });
  const nailMat = registry.mat(0xe11d48, {
    roughness: 0.15,
    metalness: 0.24,
    emissive: 0xc81d45,
    emissiveIntensity: 0.2,
    flatShading: false,
  });
  const boyLipMat = registry.mat(0xe6a89c, { roughness: 0.54, flatShading: false });
  const eyeMat = registry.mat(0x191214, { roughness: 0.16, metalness: 0.16, flatShading: false });
  const catchlightMat = registry.mat(0xffffff, {
    roughness: 0.1,
    emissive: 0xffffff,
    emissiveIntensity: 0.92,
    flatShading: false,
  });
  const bagMat = registry.mat(opts.bagHex ?? 0xc0723e, { roughness: 0.4, metalness: 0.12, flatShading: false });
  const accentMat = registry.mat(opts.accentHex ?? 0xd9a74a, {
    roughness: 0.28,
    metalness: 0.58,
    emissive: 0xc28a26,
    emissiveIntensity: 0.12,
    flatShading: false,
  });
  const stoleMat = registry.mat(opts.stoleHex ?? 0xf8fafc, {
    roughness: 0.46,
    metalness: 0.05,
    emissive: opts.stoleHex ?? 0xf8fafc,
    emissiveIntensity: 0.05,
    flatShading: false,
  });
  const veilMat = registry.mat(0xb91c1c, {
    roughness: 0.44,
    emissive: 0x991b1b,
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide,
    flatShading: false,
  });
  const shadeMat = registry.mat(0x111827, { roughness: 0.16, metalness: 0.5, flatShading: false });
  const jasmineMat = registry.mat(0xfdfcfb, { roughness: 0.56, emissive: 0xfefefe, emissiveIntensity: 0.08 });
  const emeraldGarlandMat = registry.mat(0x059669, { roughness: 0.5, emissive: 0x059669, emissiveIntensity: 0.08 });
  const varmalaRubyMat = registry.mat(0xb91c1c, { roughness: 0.5, emissive: 0x991b1b, emissiveIntensity: 0.1 });

  // ---- Clean Layered Torso (Inner Shirt/Bodice + Non-Overlapping Tailored Jacket Shell!) ----
  const torsoPivot = new THREE.Group();
  hipsPivot.add(torsoPivot);

  const torsoH = isGirl ? 0.45 : 0.53;
  const torsoGeo = buildSmoothTorsoGeo(registry, isGirl);
  // Base torso always reads as inner shirt/tee when open blazer is visible, or solid couture bodice/sherwani when closed!
  const torsoBaseMat = isGirl ? bodiceMat : innerMat;
  const torso = new THREE.Mesh(torsoGeo, torsoBaseMat);
  torso.scale.set(isGirl ? 1.12 : 1.18, 1, isGirl ? 0.75 : 0.74);
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoPivot.add(torso);

  let blazerShell = null;
  let lapelsGroup = null;
  let chicJacketGroup = null;
  let pelvisBridge = null;
  let kurtaHem = null;
  let boyBelt = null;
  let goldButtons = null;
  let safaGroup = null;
  let boyHairTopGroup = null;
  let miniSkirt = null;
  let longGownSkirt = null;
  let zariHem = null;
  let sash = null;
  let bridalVeil = null;
  let maangTikka = null;
  let choker = null;
  let gajra = null;
  let toteClutch = null;
  const peepToes = [];

  if (!isGirl) {
    // Open Blazer Shell wrapping clean outside inner shirt (+0.022 margin -> zero stripes/clipping!)
    blazerShell = new THREE.Mesh(buildOpenJacketShellGeo(registry, false), coatMat);
    blazerShell.scale.set(1.18, 1, 0.74);
    blazerShell.castShadow = true;
    torsoPivot.add(blazerShell);

    lapelsGroup = new THREE.Group();
    const collar = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.068, 0.094, 0.056, 16, 1, false, 0.36, Math.PI * 2 - 0.72)),
      coatMat
    );
    collar.position.set(0, 0.512, 0.0);
    lapelsGroup.add(collar);
    torsoPivot.add(lapelsGroup);

    // Tailored trouser pelvis seamlessly bridging both hip sockets & waist (hidden under kurta!)
    pelvisBridge = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.114, 0.122, 0.1, 16)),
      bottomMat
    );
    pelvisBridge.scale.set(1.14, 1, 0.72);
    pelvisBridge.position.y = -0.032;
    pelvisBridge.castShadow = true;
    hipsPivot.add(pelvisBridge);

    // Crisp leather waistband belt + metallic buckle for casual/formal tucked trousers
    boyBelt = new THREE.Group();
    const beltStrap = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.122, 0.122, 0.024, 16)),
      shoeMat
    );
    beltStrap.scale.set(1.18, 1, 0.75);
    beltStrap.position.y = 0.028;
    boyBelt.add(beltStrap);
    const beltBuckle = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.03, 0.026, 0.012)),
      accentMat
    );
    beltBuckle.position.set(0, 0.028, 0.092);
    boyBelt.add(beltBuckle);
    hipsPivot.add(boyBelt);

    // Seamless sherwani/kurta flare matched identically to torso waist then clearing trouser hips cleanly
    kurtaHem = new THREE.Mesh(buildKurtaSkirtGeo(registry), coatMat);
    kurtaHem.scale.set(1.2, 1, 0.76);
    kurtaHem.castShadow = true;
    kurtaHem.visible = false;
    hipsPivot.add(kurtaHem);

    goldButtons = new THREE.Group();
    [
      [0.41, 0.116],
      [0.31, 0.108],
      [0.21, 0.098],
    ].forEach(([by, bz]) => {
      const btn = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.015, 10)),
        accentMat
      );
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, bz);
      goldButtons.add(btn);
    });
    goldButtons.visible = false;
    torsoPivot.add(goldButtons);
  } else {
    // Open-front tailored cropped jacket cleanly hugging slim waist & bodice!
    chicJacketGroup = new THREE.Group();
    const jacketShell = new THREE.Mesh(buildOpenJacketShellGeo(registry, true), jacketMat);
    jacketShell.scale.set(1.12, 1, 0.78);
    jacketShell.castShadow = true;
    chicJacketGroup.add(jacketShell);
    torsoPivot.add(chicJacketGroup);

    // Unified slim-waist skirts + sleek 16-seg couture waistband belt & zari hem (zero Z-fighting!)
    miniSkirt = new THREE.Mesh(buildBellSkirtGeo(registry, 0.104, 0.184, 0.316, 0.026, 0.012), bottomMat);
    miniSkirt.scale.set(1.12, 1, 0.79);
    miniSkirt.castShadow = true;
    miniSkirt.receiveShadow = true;
    hipsPivot.add(miniSkirt);

    longGownSkirt = new THREE.Mesh(buildBellSkirtGeo(registry, 0.104, 0.302, 0.791, 0.026, 0.016), bottomMat);
    longGownSkirt.scale.set(1.12, 1, 0.81);
    longGownSkirt.castShadow = true;
    longGownSkirt.receiveShadow = true;
    longGownSkirt.visible = false;
    hipsPivot.add(longGownSkirt);

    zariHem = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.296, 0.312, 0.044, 16)),
      accentMat
    );
    zariHem.scale.set(1.12, 1, 0.81);
    zariHem.position.y = -0.743;
    zariHem.visible = false;
    hipsPivot.add(zariHem);

    sash = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.107, 0.11, 0.028, 16)),
      accentMat
    );
    sash.scale.set(1.13, 1, 0.83);
    sash.position.y = 0.02;
    hipsPivot.add(sash);

    choker = new THREE.Mesh(
      registry.trackGeo(new THREE.TorusGeometry(0.054, 0.01, 8, 16)),
      accentMat
    );
    choker.rotation.x = Math.PI / 2;
    choker.position.set(0, 0.448, 0.008);
    torsoPivot.add(choker);

    // Structured Designer Handbag angled seamlessly outside skirt hip flare (clears wrist!)
    toteClutch = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.056, 0.1, 0.112)),
      bagMat
    );
    toteClutch.position.set(0.172, -0.105, -0.026);
    toteClutch.rotation.set(0, 0.06, -0.16);
    toteClutch.castShadow = true;
    const bagClasp = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.058, 0.014, 0.026)),
      accentMat
    );
    bagClasp.position.set(0.004, 0.018, 0.014);
    toteClutch.add(bagClasp);
    hipsPivot.add(toteClutch);
  }

  // Contoured Silk Stole / Pallu Ribbon hugging chest & shoulder smoothly (zero rigid box slab!)
  const stoleCurvePts = isGirl
    ? [
        [0.095, 0.07, 0.104],
        [0.016, 0.24, 0.124],
        [-0.038, 0.375, 0.106],
        [-0.076, 0.404, 0.028],
        [-0.056, 0.22, -0.102],
      ]
    : [
        [-0.082, 0.085, 0.12],
        [0.008, 0.28, 0.138],
        [0.052, 0.435, 0.118],
        [0.072, 0.502, 0.022],
        [0.058, 0.25, -0.116],
      ];
  const stoleDrape = new THREE.Mesh(
    buildTaperedLockGeo(registry, stoleCurvePts, 0.022, 0.02, 20),
    stoleMat
  );
  stoleDrape.castShadow = true;
  stoleDrape.visible = false;
  torsoPivot.add(stoleDrape);

  // Ceremonial Varmala floral wedding garland hugged closely against upper chest
  const varmala = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI - Math.PI * 0.5;
    const bead = new THREE.Mesh(
      registry.trackGeo(new THREE.IcosahedronGeometry(0.03, 1)),
      i % 3 === 0 ? varmalaRubyMat : i % 3 === 1 ? jasmineMat : emeraldGarlandMat
    );
    bead.position.set(Math.sin(a) * 0.095, 0.39 - Math.cos(a) * 0.145, 0.095);
    varmala.add(bead);
  }
  varmala.visible = false;
  torsoPivot.add(varmala);

  // ---- Refined Expressive Head & Facial Sculpt (Chiseled Boy / Delicate Classy Girl) ----
  const headPivot = new THREE.Group();
  headPivot.position.set(0, torsoH - 0.015, 0);
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(
    registry.trackGeo(
      new THREE.CylinderGeometry(isGirl ? 0.042 : 0.052, isGirl ? 0.046 : 0.056, 0.08, 12)
    ),
    skinMat
  );
  neck.position.y = 0.036;
  headPivot.add(neck);

  const headR = isGirl ? 0.136 : 0.144;
  const headCenterY = isGirl ? 0.184 : 0.192;
  const head = new THREE.Mesh(buildSculptedHeadGeo(registry, isGirl, headR), skinMat);
  head.position.y = headCenterY;
  head.castShadow = true;
  headPivot.add(head);

  const faceZ = headR * 0.87;
  const eyeY = headCenterY - 0.008;
  const eyeX = isGirl ? 0.039 : 0.042;

  const eyeGeo = registry.trackGeo(new THREE.SphereGeometry(0.0145, 14, 12));
  const catchGeo = registry.trackGeo(new THREE.SphereGeometry(0.0046, 8, 8));
  const subCatchGeo = registry.trackGeo(new THREE.SphereGeometry(0.0023, 6, 6));
  const browGeo = registry.trackGeo(
    new THREE.CylinderGeometry(isGirl ? 0.0022 : 0.0032, isGirl ? 0.0015 : 0.0024, isGirl ? 0.032 : 0.036, 8)
  );
  browGeo.rotateZ(Math.PI / 2);
  const lashGeo = registry.trackGeo(new THREE.TorusGeometry(0.0155, 0.0024, 6, 12, Math.PI * 0.68));
  const cheekGeo = registry.trackGeo(new THREE.SphereGeometry(0.02, 8, 8));
  const earGeo = registry.trackGeo(new THREE.SphereGeometry(isGirl ? 0.016 : 0.019, 8, 8));

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.scale.set(0.48, 1.28, 0.72);
    ear.position.set(side * (headR * 0.87), eyeY - 0.012, -0.004);
    headPivot.add(ear);

    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * eyeX, eyeY, faceZ);
    eye.scale.set(1.06, isGirl ? 1.18 : 0.96, 0.45);
    headPivot.add(eye);

    if (isGirl) {
      // Glamorous slender upper lash wing
      const lash = new THREE.Mesh(lashGeo, hairMat);
      lash.position.set(side * eyeX, eyeY + 0.002, faceZ + 0.001);
      lash.rotation.z = Math.PI * 0.16 + side * -0.06;
      headPivot.add(lash);
    }

    const catchlight = new THREE.Mesh(catchGeo, catchlightMat);
    catchlight.position.set(side * eyeX + 0.0038, eyeY + 0.0042, faceZ + 0.0072);
    headPivot.add(catchlight);

    const subCatch = new THREE.Mesh(subCatchGeo, catchlightMat);
    subCatch.position.set(side * eyeX - 0.0032, eyeY - 0.0036, faceZ + 0.0068);
    headPivot.add(subCatch);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(side * eyeX, eyeY + (isGirl ? 0.026 : 0.024), faceZ + 0.003);
    // Serene calm gently arched expression (negative outer left / positive outer right lifts tails!)
    brow.rotation.z = side * (isGirl ? 0.06 : 0.04);
    headPivot.add(brow);

    if (isGirl) {
      const blush = new THREE.Mesh(cheekGeo, blushMat);
      blush.position.set(side * 0.056, eyeY - 0.024, faceZ - 0.014);
      blush.scale.set(1.05, 0.62, 0.42);
      headPivot.add(blush);
    }
  });

  // Delicate refined nose tip & Sculpted Cupid's Bow Glossy Lipstick
  const nose = new THREE.Mesh(
    registry.trackGeo(new THREE.SphereGeometry(0.0068, 8, 6)),
    skinMat
  );
  nose.position.set(0, eyeY - 0.024, faceZ + 0.0075);
  nose.scale.set(0.75, 1.05, 0.85);
  headPivot.add(nose);

  if (isGirl) {
    const lipGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const upperLobe = new THREE.Mesh(
        registry.trackGeo(new THREE.SphereGeometry(0.0092, 10, 8)),
        lipMat
      );
      upperLobe.scale.set(1.22, 0.54, 0.58);
      upperLobe.position.set(side * 0.0068, eyeY - 0.052, faceZ - 0.002);
      lipGroup.add(upperLobe);
    });
    const lowerLip = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(0.0138, 12, 8)),
      lipMat
    );
    lowerLip.scale.set(1.48, 0.5, 0.56);
    lowerLip.position.set(0, eyeY - 0.0568, faceZ - 0.003);
    lipGroup.add(lowerLip);
    headPivot.add(lipGroup);
  } else {
    const lip = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(0.014, 8, 6)),
      boyLipMat
    );
    lip.position.set(0, eyeY - 0.056, faceZ - 0.004);
    lip.scale.set(1.28, 0.36, 0.42);
    headPivot.add(lip);
  }

  // Designer Rounded Wayfarer Sunglasses (Dating)
  const shades = new THREE.Group();
  [-1, 1].forEach((side) => {
    const lens = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 12)),
      shadeMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.scale.set(1.36, 1.0, 0.84);
    lens.position.set(side * (eyeX + 0.002), eyeY, faceZ + 0.013);
    shades.add(lens);
  });
  const bridge = new THREE.Mesh(
    registry.trackGeo(new THREE.BoxGeometry(0.032, 0.007, 0.012)),
    accentMat
  );
  bridge.position.set(0, eyeY + 0.006, faceZ + 0.015);
  shades.add(bridge);
  shades.visible = false;
  headPivot.add(shades);

  if (!isGirl) {
    // Boy: Indian Men's Full Tapered Fade Sides + Crisp Open Rectangular Forehead + Swept-Up Textured Quiff
    // 1. Sealed upper crown cap strictly ABOVE forehead hairline (y >= headCenterY + 0.045) -> balanced open forehead!
    const crownCapPts = [
      new THREE.Vector2(headR * 0.945, headR * 0.31),
      new THREE.Vector2(headR * 0.985, headR * 0.54),
      new THREE.Vector2(headR * 0.87, headR * 0.78),
      new THREE.Vector2(headR * 0.56, headR * 0.97),
      new THREE.Vector2(0.001, headR * 1.055),
    ];
    const hairCrown = new THREE.Mesh(
      registry.trackGeo(new THREE.LatheGeometry(crownCapPts, 20)),
      hairMat
    );
    hairCrown.position.set(0, headCenterY, 0);
    hairCrown.scale.set(0.92, 1.04, 0.92);
    hairCrown.castShadow = true;
    headPivot.add(hairCrown);

    // 2. Precision Tapered Fade Wrapping Sides & Back Cranium (+4% clear of skull -> zero skin poke-through!)
    const fadePts = [
      new THREE.Vector2(headR * 0.85, -headR * 0.42),
      new THREE.Vector2(headR * 0.97, -headR * 0.14),
      new THREE.Vector2(headR * 0.995, headR * 0.24),
      new THREE.Vector2(headR * 0.965, headR * 0.38),
    ];
    const fadeBand = new THREE.Mesh(
      registry.trackGeo(new THREE.LatheGeometry(fadePts, 18, Math.PI * 0.34, Math.PI * 1.32)),
      fadeHairMat
    );
    fadeBand.position.set(0, headCenterY, 0);
    fadeBand.scale.set(0.92, 1.04, 0.92);
    fadeBand.castShadow = true;
    headPivot.add(fadeBand);

    [-1, 1].forEach((side) => {
      // Sleek tapered sideburn hugging cheekbone right ahead of each ear (zero boxy notch!)
      const sideburn = new THREE.Mesh(
        buildRibbonLockGeo(
          registry,
          [
            [side * 0.112, headCenterY + 0.048, 0.056],
            [side * 0.116, eyeY + 0.012, 0.042],
            [side * 0.109, eyeY - 0.024, 0.032],
          ],
          [0.011, 0.008, 0.002],
          0.004,
          10,
          [0, eyeY, 0]
        ),
        fadeHairMat
      );
      headPivot.add(sideburn);
    });

    // 3. Full-Width Volumetric Brushed-Up Swept Quiff on TOP (cleanly above open forehead, hides under Groom Safa)
    boyHairTopGroup = new THREE.Group();
    const quiffCore = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(1, 18, 12)),
      hairMat
    );
    quiffCore.position.set(-0.004, headCenterY + 0.106, 0.008);
    quiffCore.scale.set(0.108, 0.038, 0.1);
    quiffCore.rotation.set(-0.26, 0, -0.06);
    quiffCore.castShadow = true;
    boyHairTopGroup.add(quiffCore);

    const boyFacingCenter = [0, headCenterY + 0.02, 0];
    [
      // Front hairline quiff wave lifting cleanly UP & slightly diagonal across open hairline
      [[-0.096, headCenterY + 0.052, 0.078], [-0.018, headCenterY + 0.104, 0.112], [0.09, headCenterY + 0.084, 0.068], [0.022, 0.034, 0.014], 0.02],
      // Main brushed-up textured diagonal quiff ridge
      [[-0.1, headCenterY + 0.072, 0.052], [-0.012, headCenterY + 0.136, 0.086], [0.09, headCenterY + 0.112, 0.036], [0.024, 0.038, 0.016], 0.02],
      // Asymmetric tall swept crown wave adding layered relief
      [[-0.088, headCenterY + 0.094, 0.016], [-0.004, headCenterY + 0.158, 0.044], [0.084, headCenterY + 0.13, -0.014], [0.026, 0.038, 0.016], 0.019],
      // Mid-crown layered wave
      [[-0.074, headCenterY + 0.11, -0.022], [0.01, headCenterY + 0.152, -0.01], [0.076, headCenterY + 0.118, -0.062], [0.024, 0.034, 0.015], 0.017],
      // Occiput blend seamlessly joining top sweep into nape
      [[0.004, headCenterY + 0.138, -0.046], [0.012, headCenterY + 0.108, -0.098], [0.008, headCenterY + 0.064, -0.118], [0.034, 0.034, 0.024], 0.016],
    ].forEach(([p0, p1, p2, wSpec, thick]) => {
      const wave = new THREE.Mesh(
        buildRibbonLockGeo(registry, [p0, p1, p2], wSpec, thick, 14, boyFacingCenter),
        hairMat
      );
      wave.castShadow = true;
      boyHairTopGroup.add(wave);
    });
    headPivot.add(boyHairTopGroup);

    // Royal Groom Safa Turban + Golden Kalgi (Marriage)
    safaGroup = new THREE.Group();
    const safaWrap = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.15, 0.144, 0.112, 14)),
      registry.mat(0xb91c1c, { roughness: 0.44, emissive: 0x991b1b, emissiveIntensity: 0.1, flatShading: false })
    );
    safaWrap.position.set(0, headCenterY + 0.105, -0.008);
    safaGroup.add(safaWrap);
    const safaBand = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 14)),
      accentMat
    );
    safaBand.position.set(0, headCenterY + 0.085, 0);
    safaBand.rotation.z = -0.14;
    safaGroup.add(safaBand);
    const kalgi = new THREE.Mesh(
      registry.trackGeo(new THREE.ConeGeometry(0.024, 0.13, 8)),
      accentMat
    );
    kalgi.position.set(0.085, headCenterY + 0.188, 0.052);
    kalgi.rotation.z = -0.3;
    safaGroup.add(kalgi);
    safaGroup.visible = false;
    headPivot.add(safaGroup);
  } else {
    // Girl: Soft Sculpted Center-Part Butterfly Cut — Cheek Curtain Bangs & Slender Inward Bust Layers
    const hairCrown = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(headR * 1.04, 20, 14)),
      hairMat
    );
    hairCrown.position.set(0, headCenterY + 0.04, -0.018);
    hairCrown.scale.set(0.92, 0.94, 0.95);
    hairCrown.castShadow = true;
    headPivot.add(hairCrown);

    // Gentle S-curve side & nape wrap tapering cleanly into neck collar (zero horizontal bob ledge!)
    const headNapePts = [
      new THREE.Vector2(headR * 0.94, 0.095),
      new THREE.Vector2(headR * 1.03, 0.005),
      new THREE.Vector2(headR * 0.96, -0.09),
      new THREE.Vector2(headR * 0.8, -0.165),
    ];
    const headNapeDrape = new THREE.Mesh(
      registry.trackGeo(new THREE.LatheGeometry(headNapePts, 18, Math.PI * 0.44, Math.PI * 1.12)),
      hairMat
    );
    headNapeDrape.position.set(0, headCenterY - 0.006, -0.014);
    headNapeDrape.scale.set(0.91, 1, 0.93);
    headNapeDrape.castShadow = true;
    headPivot.add(headNapeDrape);

    // Spine-hugging V-tapered mid-back cascade (stays flush against back in profile views!)
    const longBackPts = [
      new THREE.Vector2(0.088, 0.04),
      new THREE.Vector2(0.126, 0.14),
      new THREE.Vector2(0.152, 0.3),
      new THREE.Vector2(0.146, 0.39),
      new THREE.Vector2(0.122, 0.445),
    ];
    const longBackHair = new THREE.Mesh(
      registry.trackGeo(new THREE.LatheGeometry(longBackPts, 18, Math.PI * 0.56, Math.PI * 0.88)),
      hairMat
    );
    longBackHair.position.set(0, 0.0, -0.014);
    longBackHair.scale.set(0.88, 1, 0.76);
    longBackHair.castShadow = true;
    longBackHair.receiveShadow = true;
    torsoPivot.add(longBackHair);

    // Airy whisper-thin center forehead wisps skimming gently between parted curtain bangs
    const girlHeadCenter = [0, headCenterY, 0];
    [
      [[-0.014, headCenterY + 0.114, 0.072], [-0.018, headCenterY + 0.068, 0.109], [-0.02, eyeY + 0.024, 0.116]],
      [[0.001, headCenterY + 0.118, 0.074], [0.003, headCenterY + 0.07, 0.112], [0.005, eyeY + 0.022, 0.118]],
      [[0.016, headCenterY + 0.112, 0.07], [0.02, headCenterY + 0.066, 0.107], [0.023, eyeY + 0.025, 0.114]],
    ].forEach((pts) => {
      const wisp = new THREE.Mesh(
        buildRibbonLockGeo(registry, pts, [0.004, 0.0028, 0.0009], 0.002, 10, girlHeadCenter),
        hairMat
      );
      headPivot.add(wisp);
    });

    const girlTorsoCenter = [0, 0.24, -0.02];
    [-1, 1].forEach((side) => {
      // Soft Center-Parted Curtain Bang sweeping outward over temple & framing cheekbone
      const curtainWing = new THREE.Mesh(
        buildRibbonLockGeo(
          registry,
          [
            [side * 0.007, headCenterY + 0.13, 0.062],
            [side * 0.064, headCenterY + 0.094, 0.102],
            [side * 0.104, eyeY + 0.015, 0.08],
            [side * 0.11, eyeY - 0.056, 0.054],
          ],
          [0.015, 0.028, 0.006],
          0.009,
          16,
          girlHeadCenter
        ),
        hairMat
      );
      curtainWing.castShadow = true;
      headPivot.add(curtainWing);

      // Cheek-to-Jaw Feathered Butterfly Flick cupping jawline delicately
      const jawFeather = new THREE.Mesh(
        buildRibbonLockGeo(
          registry,
          [
            [side * 0.048, headCenterY + 0.104, 0.048],
            [side * 0.104, headCenterY + 0.032, 0.064],
            [side * 0.11, headCenterY - 0.058, 0.058],
            [side * 0.088, headCenterY - 0.142, 0.064],
          ],
          [0.016, 0.025, 0.005],
          0.0085,
          16,
          [0, headCenterY - 0.02, 0]
        ),
        hairMat
      );
      jawFeather.castShadow = true;
      headPivot.add(jawFeather);

      // Slender Layered Collarbone Strand flowing continuously from jawline over shoulder/jacket toward neckline
      const collarCascade = new THREE.Mesh(
        buildRibbonLockGeo(
          registry,
          [
            [side * 0.092, 0.486, 0.058],
            [side * 0.112, 0.39, 0.108],
            [side * 0.098, 0.285, 0.132],
            [side * 0.068, 0.215, 0.122],
          ],
          [0.02, 0.026, 0.0045],
          0.009,
          16,
          girlTorsoCenter
        ),
        hairMat
      );
      collarCascade.castShadow = true;
      torsoPivot.add(collarCascade);

      // Cohesive Longer Bust Butterfly Tier tucked smoothly from cheek-level behind collarbone layer
      const bustCascade = new THREE.Mesh(
        buildRibbonLockGeo(
          registry,
          [
            [side * 0.106, 0.478, 0.042],
            [side * 0.128, 0.365, 0.098],
            [side * 0.114, 0.235, 0.128],
            [side * 0.078, 0.142, 0.116],
          ],
          [0.022, 0.028, 0.005],
          0.009,
          18,
          girlTorsoCenter
        ),
        hairMat
      );
      bustCascade.castShadow = true;
      torsoPivot.add(bustCascade);

      const earDrop = new THREE.Mesh(
        registry.trackGeo(new THREE.SphereGeometry(0.012, 8, 8)),
        accentMat
      );
      earDrop.position.set(side * 0.112, eyeY - 0.034, 0.008);
      headPivot.add(earDrop);
    });

    // Golden Maang Tikka (Marriage)
    maangTikka = new THREE.Group();
    const tikkaDrop = new THREE.Mesh(
      registry.trackGeo(new THREE.OctahedronGeometry(0.02, 0)),
      accentMat
    );
    tikkaDrop.position.set(0, headCenterY + 0.052, faceZ + 0.008);
    maangTikka.add(tikkaDrop);
    const tikkaChain = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.008, 0.052, 0.009)),
      accentMat
    );
    tikkaChain.position.set(0, headCenterY + 0.086, faceZ - 0.008);
    maangTikka.add(tikkaChain);
    maangTikka.visible = false;
    headPivot.add(maangTikka);

    // Sheer Curved Bridal Sindoor-Gold Chiffon Odhni Veil
    bridalVeil = new THREE.Group();
    const veilTop = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.148, 0.195, 0.17, 14, 1, false, Math.PI * 0.36, Math.PI * 1.28)),
      veilMat
    );
    veilTop.position.set(0, headCenterY + 0.035, -0.032);
    bridalVeil.add(veilTop);
    const veilBack = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.148, 0.22, 0.42, 14, 1, false, Math.PI * 0.48, Math.PI * 1.04)),
      veilMat
    );
    veilBack.position.set(0, headCenterY - 0.17, -0.052);
    bridalVeil.add(veilBack);
    bridalVeil.visible = false;
    headPivot.add(bridalVeil);

    gajra = new THREE.Group();
    for (let g = 0; g < 6; g++) {
      const ang = (g / 6) * Math.PI + Math.PI;
      const bud = new THREE.Mesh(
        registry.trackGeo(new THREE.IcosahedronGeometry(0.022, 0)),
        jasmineMat
      );
      bud.position.set(Math.cos(ang) * 0.136, headCenterY - 0.04, Math.sin(ang) * 0.11 - 0.024);
      gajra.add(bud);
    }
    gajra.visible = false;
    headPivot.add(gajra);
  }

  // ---- Seamless Sculpted Arms Seated Flush in Tailored Shoulders (Zero Protruding Balls!) ----
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (isGirl ? 0.136 : 0.176), isGirl ? torsoH - 0.068 : torsoH - 0.072, 0);
    torsoPivot.add(shoulder);

    const shoulderCap = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(isGirl ? 0.038 : 0.05, 10, 8)),
      isGirl ? bodiceMat : coatMat
    );
    shoulderCap.scale.set(0.92, 0.9, 0.9);
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const upperLen = isGirl ? 0.23 : 0.265;
    const upperArm = new THREE.Mesh(
      registry.trackGeo(
        new THREE.CylinderGeometry(isGirl ? 0.039 : 0.05, isGirl ? 0.035 : 0.043, upperLen, 10)
      ),
      isGirl ? bodiceMat : coatMat
    );
    upperArm.position.y = -upperLen * 0.48;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen + 0.015;
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(isGirl ? 0.0295 : 0.04, 10, 8)),
      isGirl ? skinMat : coatMat
    );
    elbow.add(elbowCap);

    const foreLen = isGirl ? 0.21 : 0.25;
    const forearm = new THREE.Mesh(
      registry.trackGeo(
        new THREE.CylinderGeometry(isGirl ? 0.03 : 0.0405, isGirl ? 0.025 : 0.034, foreLen, 10)
      ),
      isGirl ? skinMat : coatMat
    );
    forearm.position.y = -foreLen * 0.48;
    forearm.castShadow = true;
    elbow.add(forearm);

    let cuff = null;
    if (!isGirl) {
      cuff = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.032, 10)),
        innerMat
      );
      cuff.position.y = -foreLen + 0.018;
      elbow.add(cuff);
    }

    const hand = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(isGirl ? 0.022 : 0.032, 10, 8)),
      skinMat
    );
    hand.scale.set(0.84, 1.24, 0.65);
    hand.position.y = -foreLen - 0.02;
    elbow.add(hand);

    if (isGirl) {
      // Dainty slender manicured fingers + vibrant cherry-rose glossy nail polish tips!
      const fingerGeo = registry.trackGeo(new THREE.CylinderGeometry(0.0036, 0.0026, 0.02, 6));
      const nailGeo = registry.trackGeo(new THREE.SphereGeometry(0.0042, 6, 6));
      [-0.01, -0.0032, 0.0036, 0.0102].forEach((fx, fIdx) => {
        const lenScale = fIdx === 1 || fIdx === 2 ? 1.12 : 0.92;
        const finger = new THREE.Mesh(fingerGeo, skinMat);
        finger.scale.set(1, lenScale, 1);
        finger.position.set(fx, -foreLen - 0.042, 0.002);
        elbow.add(finger);

        const nail = new THREE.Mesh(nailGeo, nailMat);
        nail.scale.set(0.85, 1.4, 0.55);
        nail.position.set(fx, -foreLen - 0.042 - 0.01 * lenScale, 0.0042);
        elbow.add(nail);
      });
    }

    const handAnchor = new THREE.Group();
    handAnchor.position.y = -foreLen - 0.04;
    elbow.add(handAnchor);

    let bangle = null;
    if (isGirl) {
      bangle = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.027, 0.027, 0.028, 10)),
        accentMat
      );
      bangle.position.y = -foreLen + 0.024;
      elbow.add(bangle);
    }

    return { shoulder, elbow, handAnchor, bangle, shoulderCap, elbowCap, upperArm, forearm, cuff };
  };

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // ---- Ground-Accurate Contoured Legs & Sculpted Couture Footwear (Zero Ground Sink!) ----
  const boySoleGeo = !isGirl
    ? buildExtrudedFootGeo(
        registry,
        { heelW: 0.036, waistW: 0.033, ballW: 0.044, tipW: 0.022, heelZ: -0.034, midZ: 0.025, ballZ: 0.082, tipZ: 0.144 },
        0.012,
        0.002,
        0.002
      )
    : null;
  const boyUpperGeo = !isGirl
    ? buildExtrudedFootGeo(
        registry,
        { heelW: 0.034, waistW: 0.031, ballW: 0.042, tipW: 0.02, heelZ: -0.032, midZ: 0.025, ballZ: 0.082, tipZ: 0.14 },
        0.024,
        0.001,
        0.008
      )
    : null;
  const girlVampGeo = isGirl
    ? buildExtrudedFootGeo(
        registry,
        { heelW: 0.022, waistW: 0.024, ballW: 0.031, tipW: 0.009, heelZ: 0.028, midZ: 0.046, ballZ: 0.074, tipZ: 0.122 },
        0.015,
        0.001,
        0.005
      )
    : null;

  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * (isGirl ? 0.064 : 0.078), 0, 0);
    hipsPivot.add(hip);

    const thighLen = isGirl ? 0.4 : 0.43;
    const calfLen = isGirl ? 0.395 : 0.405;

    const thigh = new THREE.Mesh(
      registry.trackGeo(
        new THREE.CylinderGeometry(isGirl ? 0.065 : 0.076, isGirl ? 0.05 : 0.07, thighLen, 12)
      ),
      isGirl ? skinMat : bottomMat
    );
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    hip.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -thighLen;
    hip.add(kneePivot);

    const knee = new THREE.Mesh(
      registry.trackGeo(new THREE.SphereGeometry(isGirl ? 0.0485 : 0.0685, 10, 8)),
      isGirl ? skinMat : bottomMat
    );
    kneePivot.add(knee);

    const calf = new THREE.Mesh(
      registry.trackGeo(
        new THREE.CylinderGeometry(isGirl ? 0.0492 : 0.0692, isGirl ? 0.031 : 0.054, calfLen, 12)
      ),
      isGirl ? skinMat : bottomMat
    );
    calf.position.y = -calfLen * 0.48;
    calf.castShadow = true;
    kneePivot.add(calf);

    let soleMesh = null;
    if (isGirl) {
      // Exposed fair foot instep curving naturally from ankle into pointed almond pump
      const footArchSkin = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.023, 0.021, 0.088, 10)),
        skinMat
      );
      footArchSkin.position.set(0, -0.41, 0.036);
      footArchSkin.rotation.x = -1.08;
      kneePivot.add(footArchSkin);

      // Sleek curved heel cup hugging ankle smoothly (zero ankle gap!)
      const heelCup = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.031, 0.025, 0.038, 12, 1, false, Math.PI * 0.5, Math.PI * 1.0)),
        shoeMat
      );
      heelCup.position.set(0, -0.39, -0.004);
      heelCup.castShadow = true;
      kneePivot.add(heelCup);

      const heelSeat = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.027, 0.023, 0.016, 12)),
        shoeMat
      );
      heelSeat.position.set(0, -0.406, -0.008);
      kneePivot.add(heelSeat);

      // Swept arch shank bridging heel seat cleanly down to pointed ball sole
      const archShank = new THREE.Mesh(
        registry.trackGeo(new THREE.BoxGeometry(0.032, 0.01, 0.074)),
        shoeMat
      );
      archShank.position.set(0, -0.426, 0.024);
      archShank.rotation.x = 0.48;
      kneePivot.add(archShank);

      // Pointed almond pump vamp & sole planted cleanly at y = -0.450 (0.000 ground!)
      const pumpVamp = new THREE.Mesh(girlVampGeo, shoeMat);
      pumpVamp.position.set(0, -0.45, 0);
      pumpVamp.castShadow = true;
      kneePivot.add(pumpVamp);

      // Flush chic red pedicure accent subtly visible at front slit in casual/party pumps
      const peepToe = new THREE.Mesh(
        registry.trackGeo(new THREE.SphereGeometry(0.01, 8, 6)),
        nailMat
      );
      peepToe.scale.set(1.0, 0.42, 0.72);
      peepToe.position.set(0, -0.436, 0.116);
      kneePivot.add(peepToe);
      peepToes.push(peepToe);

      // Slender stiletto heel touching exact y = -0.450 ground plane
      const stilettoHeel = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.009, 0.0045, 0.048, 8)),
        shoeMat
      );
      stilettoHeel.position.set(0, -0.426, -0.016);
      stilettoHeel.castShadow = true;
      kneePivot.add(stilettoHeel);
    } else {
      // Sculpted 1-piece contoured wrap-around outsole planted flat at y = -0.450
      const sole = new THREE.Mesh(boySoleGeo, soleMat);
      sole.position.set(0, -0.45, 0);
      sole.castShadow = true;
      kneePivot.add(sole);
      soleMesh = sole;

      // Beveled contoured leather/sneaker upper seamlessly overlapping sole & ankle collar
      const upperShoe = new THREE.Mesh(boyUpperGeo, shoeMat);
      upperShoe.position.set(0, -0.436, 0);
      upperShoe.castShadow = true;
      kneePivot.add(upperShoe);

      const shoeCollar = new THREE.Mesh(
        registry.trackGeo(new THREE.CylinderGeometry(0.047, 0.049, 0.028, 12)),
        shoeMat
      );
      shoeCollar.position.set(0, -0.396, -0.002);
      shoeCollar.castShadow = true;
      kneePivot.add(shoeCollar);
    }

    return { hip, knee: kneePivot, thigh, calf, sole: soleMesh };
  };

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  return {
    root,
    hipsPivot,
    hipsBaseY,
    torsoPivot,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    mats: { coatMat, bodiceMat, jacketMat, innerMat, bottomMat, accentMat, stoleMat, shoeMat, soleMat, bagMat, skinMat, lipMat, nailMat },
    accessories: {
      blazerShell,
      lapelsGroup,
      chicJacketGroup,
      pelvisBridge,
      kurtaHem,
      boyBelt,
      goldButtons,
      safaGroup,
      boyHairTopGroup,
      stoleDrape,
      varmala,
      shades,
      miniSkirt,
      longGownSkirt,
      zariHem,
      sash,
      bridalVeil,
      maangTikka,
      choker,
      gajra,
      toteClutch,
      peepToes,
    },
  };
}

/**
 * Stylized 1/24 editorial low-poly couple controller with zero Z-fighting tailoring,
 * natural contrapposto postures, jewel-toned coordinated outfits, and smooth blending.
 */
export class CoupleController {
  constructor(registry) {
    this.registry = registry;
    this.group = new THREE.Group();
    this.group.name = "CenterpieceCouple";
    this.group.position.set(COUPLE_CENTER.x, 0.068, COUPLE_CENTER.z);

    this.currentAction = "idle";
    this.currentEra = "millennial";
    this.actionTime = 0;

    this.partnerA = buildCouplePartner(registry, {
      variant: "A",
      coatHex: 0x202838,
      innerHex: 0xfbfcff,
      bottomHex: 0x283246,
      shoeHex: 0x1c2330,
      accentHex: 0xd9a74a,
      stoleHex: 0xf8fafc,
    });
    this.partnerA.root.position.set(-0.31, 0, 0);
    this.partnerA.root.rotation.y = 0.14;
    this.group.add(this.partnerA.root);

    this.partnerB = buildCouplePartner(registry, {
      variant: "B",
      coatHex: 0xfaf7f2,
      bodiceHex: 0x202838,
      jacketHex: 0xfaf7f2,
      innerHex: 0x202838,
      bottomHex: 0x202838,
      shoeHex: 0xfaf7f2,
      accentHex: 0xd9a74a,
      bagHex: 0xc0723e,
      stoleHex: 0xf8fafc,
    });
    this.partnerB.root.position.set(0.31, 0, 0);
    this.partnerB.root.rotation.y = -0.14;
    this.group.add(this.partnerB.root);

    // ---- Props ----
    this.cameraProp = new THREE.Group();
    const camBody = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.16, 0.11, 0.08)),
      registry.mat(0x1f1d22, { roughness: 0.4, flatShading: false })
    );
    camBody.castShadow = true;
    const camTop = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.16, 0.028, 0.08)),
      registry.mat(0xd4a448, { roughness: 0.34, metalness: 0.45, flatShading: false })
    );
    camTop.position.y = 0.068;
    const camLens = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.04, 0.044, 0.072, 12)),
      registry.mat(0xdcd6d0, { roughness: 0.3, metalness: 0.45, flatShading: false })
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.z = 0.064;
    this.cameraProp.add(camBody, camTop, camLens);
    this.cameraProp.position.set(0, -0.015, 0.062);
    this.cameraProp.scale.setScalar(0.001);
    this.cameraProp.visible = false;
    this.partnerA.rightArm.handAnchor.add(this.cameraProp);

    this.giftProp = new THREE.Group();
    const wrapCone = new THREE.Mesh(
      registry.trackGeo(new THREE.ConeGeometry(0.105, 0.23, 10)),
      registry.mat(0xf1e8dc, { roughness: 0.72, flatShading: false })
    );
    wrapCone.rotation.x = Math.PI + 0.35;
    wrapCone.position.set(0, 0.015, 0.04);
    wrapCone.castShadow = true;
    this.giftProp.add(wrapCone);

    const bloomGeo = registry.trackGeo(new THREE.IcosahedronGeometry(0.056, 1));
    const bloomRubyMat = registry.mat(0xb91c1c, { roughness: 0.46, flatShading: false });
    const bloomJasmineMat = registry.mat(0xfcfcff, { roughness: 0.44, flatShading: false });
    [
      [0, 0.13, 0.09],
      [-0.056, 0.114, 0.052],
      [0.056, 0.114, 0.062],
      [-0.022, 0.148, 0.032],
      [0.038, 0.142, 0.105],
    ].forEach(([bx, by, bz], idx) => {
      const b = new THREE.Mesh(bloomGeo, idx % 2 === 0 ? bloomRubyMat : bloomJasmineMat);
      b.position.set(bx, by, bz);
      b.castShadow = true;
      this.giftProp.add(b);
    });

    const envelope = new THREE.Mesh(
      registry.trackGeo(new THREE.BoxGeometry(0.13, 0.084, 0.02)),
      registry.mat(0xfaf4f5, { roughness: 0.65, flatShading: false })
    );
    envelope.position.set(0.068, 0.048, 0.108);
    envelope.rotation.set(-0.4, 0.3, 0.25);
    const sealDot = new THREE.Mesh(
      registry.trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 10)),
      registry.mat(0x9f1239, { roughness: 0.42, flatShading: false })
    );
    sealDot.rotation.x = Math.PI / 2;
    sealDot.position.z = 0.008;
    envelope.add(sealDot);
    this.giftProp.add(envelope);

    this.giftProp.position.set(0.03, 0.0, 0.062);
    this.giftProp.scale.setScalar(0.001);
    this.giftProp.visible = false;
    this.partnerA.rightArm.handAnchor.add(this.giftProp);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.06);
    heartShape.bezierCurveTo(0.08, 0.01, 0.11, 0.09, 0.05, 0.11);
    heartShape.bezierCurveTo(0.02, 0.12, 0, 0.09, 0, 0.07);
    heartShape.bezierCurveTo(0, 0.09, -0.02, 0.12, -0.05, 0.11);
    heartShape.bezierCurveTo(-0.11, 0.09, -0.08, 0.01, 0, -0.06);

    const heartGeo = registry.trackGeo(
      new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.042,
        bevelEnabled: true,
        bevelSize: 0.014,
        bevelThickness: 0.014,
        bevelSegments: 2,
        curveSegments: 6,
      })
    );
    heartGeo.scale(1.4, 1.4, 1.25);
    const starGeo = registry.trackGeo(new THREE.OctahedronGeometry(0.072, 0));
    const heartMat = registry.mat(0xf27996, {
      roughness: 0.38,
      emissive: 0xd9486b,
      emissiveIntensity: 0.32,
      flatShading: false,
    });
    const sparkleMat = registry.mat(0xf5cf76, {
      roughness: 0.35,
      emissive: 0xe8b54c,
      emissiveIntensity: 0.42,
    });

    this.particles = [];
    for (let i = 0; i < 14; i++) {
      const isHeart = i % 2 === 0;
      const mesh = new THREE.Mesh(isHeart ? heartGeo : starGeo, isHeart ? heartMat : sparkleMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({
        mesh,
        phase: (i / 14) * Math.PI * 2,
        progress: i / 14,
        radiusX: 0.34 + (i % 5) * 0.18,
      });
    }
    this.celebrationIntensity = 0;
    this.cameraPropScale = 0;
    this.giftPropScale = 0;

    this._targetEuler = new THREE.Euler();
    this._targetQuat = new THREE.Quaternion();
    this._targetVec = new THREE.Vector3();

    this._onExternalEvent = (e) => {
      const next = e?.detail?.action;
      if (typeof next === "string" && next !== this.currentAction) {
        this.setAction(next, false);
      }
      const nextEra = e?.detail?.era;
      if (typeof nextEra === "string" && nextEra !== this.currentEra) {
        this.setEra(nextEra, false);
      }
    };
    this._onEraEvent = (e) => {
      const nextEra = e?.detail?.era;
      if (typeof nextEra === "string" && nextEra !== this.currentEra) {
        this.setEra(nextEra, false);
      }
    };
    window.addEventListener(COUPLE_ACTION_EVENT, this._onExternalEvent);
    window.addEventListener(COUPLE_ERA_EVENT, this._onEraEvent);
    this._applyOutfit("idle");
  }

  _setGirlSleevesAndSkirt(B, { blazerOn, sleeveless, shortSleeve = false, gownOn }) {
    const bM = B.mats;
    const bAcc = B.accessories;
    bAcc.chicJacketGroup.visible = blazerOn;
    bAcc.miniSkirt.visible = !gownOn;
    bAcc.longGownSkirt.visible = gownOn;
    bAcc.zariHem.visible = gownOn;
    bAcc.peepToes.forEach((pt) => {
      pt.visible = !gownOn;
    });

    const upperMat = blazerOn ? bM.jacketMat : sleeveless ? bM.skinMat : bM.bodiceMat;
    const foreMat = blazerOn || sleeveless || shortSleeve ? bM.skinMat : bM.bodiceMat;
    B.leftArm.shoulderCap.material = upperMat;
    B.rightArm.shoulderCap.material = upperMat;
    B.leftArm.upperArm.material = upperMat;
    B.rightArm.upperArm.material = upperMat;
    B.leftArm.elbowCap.material = foreMat;
    B.rightArm.elbowCap.material = foreMat;
    B.leftArm.forearm.material = foreMat;
    B.rightArm.forearm.material = foreMat;
  }

  _setBoyTopStyle(A, { closedKurta }) {
    const aM = A.mats;
    const aAcc = A.accessories;
    aAcc.blazerShell.visible = !closedKurta;
    aAcc.lapelsGroup.visible = !closedKurta;
    aAcc.pelvisBridge.visible = !closedKurta;
    aAcc.kurtaHem.visible = closedKurta;
    aAcc.boyBelt.visible = !closedKurta;
    aAcc.goldButtons.visible = closedKurta;
    // Swap base torso between inner shirt (under open blazer) and tailored sherwani/bandhgala fabric
    A.torsoPivot.children[0].material = closedKurta ? aM.coatMat : aM.innerMat;
  }

  _applyOutfit(act) {
    const A = this.partnerA;
    const B = this.partnerB;
    const aM = A.mats;
    const aAcc = A.accessories;
    const bM = B.mats;
    const bAcc = B.accessories;
    const era = this.currentEra || "millennial";

    aAcc.safaGroup.visible = false;
    aAcc.boyHairTopGroup.visible = true;
    aAcc.stoleDrape.visible = false;
    aAcc.varmala.visible = false;
    aAcc.shades.visible = false;
    aAcc.blazerShell.scale.set(1.18, 1, 0.74);
    aAcc.boyBelt.scale.set(1, 1, 1);
    A.leftLeg.thigh.scale.set(1, 1, 1);
    A.rightLeg.thigh.scale.set(1, 1, 1);
    A.leftLeg.calf.scale.set(1, 1, 1);
    A.rightLeg.calf.scale.set(1, 1, 1);
    if (A.leftLeg.sole) A.leftLeg.sole.scale.set(1, 1, 1);
    if (A.rightLeg.sole) A.rightLeg.sole.scale.set(1, 1, 1);
    A.leftArm.cuff.visible = true;
    A.rightArm.cuff.visible = true;

    bM.lipMat.color.setHex(0xd63358);
    bM.nailMat.color.setHex(0xe11d48);
    bAcc.stoleDrape.visible = false;
    bAcc.bridalVeil.visible = false;
    bAcc.maangTikka.visible = false;
    bAcc.choker.visible = true;
    bAcc.gajra.visible = false;
    bAcc.varmala.visible = false;
    bAcc.shades.visible = false;
    bAcc.toteClutch.visible = false;
    bAcc.sash.visible = true;
    bAcc.sash.scale.set(1.13, 1, 0.83);
    bAcc.miniSkirt.scale.set(1.12, 1, 0.79);
    B.leftArm.shoulderCap.scale.set(1, 1, 1);
    B.rightArm.shoulderCap.scale.set(1, 1, 1);
    B.leftArm.upperArm.scale.set(1, 1, 1);
    B.rightArm.upperArm.scale.set(1, 1, 1);
    if (B.leftArm.bangle) B.leftArm.bangle.visible = true;
    if (B.rightArm.bangle) B.rightArm.bangle.visible = true;
    bAcc.longGownSkirt.scale.set(1.12, 1, 0.81);
    bAcc.zariHem.scale.set(1.12, 1, 0.81);

    if (era === "gen-z") {
      // Gen Z Fashion: Boxy overshirts, relaxed wide cargos, chunky sneakers, deconstructed pastels
      aAcc.blazerShell.scale.set(1.26, 1, 0.82);
      if (act !== "marriage" && act !== "proposal" && act !== "lifetime") {
        A.leftLeg.thigh.scale.set(1.1, 1, 1.1);
        A.rightLeg.thigh.scale.set(1.1, 1, 1.1);
        A.leftLeg.calf.scale.set(1.22, 1, 1.22);
        A.rightLeg.calf.scale.set(1.22, 1, 1.22);
        if (A.leftLeg.sole) A.leftLeg.sole.scale.set(1.14, 1.4, 1.1);
        if (A.rightLeg.sole) A.rightLeg.sole.scale.set(1.14, 1.4, 1.1);
      }

      if (act === "the-spark") {
        // Gen Z I. Talking Stage: Latte-Mocha Boxy Overshirt & Dusty-Blue Y2K Skirt + White Sneakers
        aM.coatMat.color.setHex(0x8c5c3c);
        aM.innerMat.color.setHex(0xfbfcff);
        aM.bottomMat.color.setHex(0xf3ede2);
        aM.accentMat.color.setHex(0xd4a448);
        aM.shoeMat.color.setHex(0xf8fafc);
        aM.soleMat.color.setHex(0xe2e8f0);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.jacketMat.color.setHex(0x7d937e);
        bM.bodiceMat.color.setHex(0xfbfcff);
        bM.bottomMat.color.setHex(0x527392);
        bM.accentMat.color.setHex(0x7d937e);
        bM.shoeMat.color.setHex(0xfbfcff);
        bM.bagMat.color.setHex(0x8c5c3c);
        bAcc.miniSkirt.scale.set(1.18, 1, 0.85);
        bAcc.toteClutch.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
      } else if (act === "dating") {
        // Gen Z II. Soft Launch: Y2K Electric Cobalt Boxy Varsity + Pleated Charcoal Mini & Shades
        aM.coatMat.color.setHex(0x2563eb);
        aM.innerMat.color.setHex(0xffffff);
        aM.bottomMat.color.setHex(0x334155);
        aM.shoeMat.color.setHex(0xf8fafc);
        aM.soleMat.color.setHex(0xe2e8f0);
        aAcc.shades.visible = true;
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.jacketMat.color.setHex(0x2563eb);
        bM.bodiceMat.color.setHex(0xfbfcff);
        bM.bottomMat.color.setHex(0x1e293b);
        bM.accentMat.color.setHex(0xe2e8f0);
        bM.shoeMat.color.setHex(0xf8fafc);
        bM.bagMat.color.setHex(0x111827);
        bAcc.shades.visible = true;
        bAcc.miniSkirt.scale.set(1.2, 0.96, 0.86);
        bAcc.toteClutch.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
      } else if (act === "first-year") {
        // Gen Z III. Year One: Butter-Yellow & Sage Pastel Deconstructed Co-ord & Drape
        aM.coatMat.color.setHex(0xb45309);
        aM.innerMat.color.setHex(0xf8fafc);
        aM.bottomMat.color.setHex(0x292524);
        aM.accentMat.color.setHex(0xfbbf24);
        aM.shoeMat.color.setHex(0xfafaf9);
        aM.soleMat.color.setHex(0xe5e7eb);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.bodiceMat.color.setHex(0x557a64);
        bM.bottomMat.color.setHex(0xe9d48b);
        bM.stoleMat.color.setHex(0xf8f6f0);
        bM.accentMat.color.setHex(0xd4a448);
        bM.shoeMat.color.setHex(0xfbfaf8);
        bAcc.stoleDrape.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: true, gownOn: true });
      } else if (act === "proposal") {
        // Gen Z IV. Hard Launch: Quiet-Luxury Charcoal Relaxed Tux & Oyster-Pearl Corset Gown
        aM.coatMat.color.setHex(0x18181b);
        aM.innerMat.color.setHex(0xfafaf9);
        aM.bottomMat.color.setHex(0x18181b);
        aM.accentMat.color.setHex(0xe5e7eb);
        aM.shoeMat.color.setHex(0x18181b);
        aM.soleMat.color.setHex(0x09090b);
        this._setBoyTopStyle(A, { closedKurta: false });
        aAcc.goldButtons.visible = true;

        bM.bodiceMat.color.setHex(0xf3ebe1);
        bM.bottomMat.color.setHex(0xe5d7c6);
        bM.stoleMat.color.setHex(0xfcfaf7);
        bM.accentMat.color.setHex(0xd4a448);
        bM.shoeMat.color.setHex(0xfbf8f3);
        bAcc.stoleDrape.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: true, gownOn: true });
      } else if (act === "marriage") {
        // Gen Z V. Shared Home: Minimalist Pastel Ivory Kurta & Tissue-Organza Dusty-Blush Lehenga
        aM.coatMat.color.setHex(0xfbf5ed);
        aM.innerMat.color.setHex(0xd4a448);
        aM.bottomMat.color.setHex(0xfbf5ed);
        aM.stoleMat.color.setHex(0xc8748a);
        aM.accentMat.color.setHex(0xeab308);
        aM.shoeMat.color.setHex(0xfaf8f5);
        aM.soleMat.color.setHex(0xd6cfc5);
        aAcc.stoleDrape.visible = true;
        aAcc.safaGroup.visible = true;
        aAcc.boyHairTopGroup.visible = false;
        aAcc.varmala.visible = true;
        this._setBoyTopStyle(A, { closedKurta: true });

        bM.lipMat.color.setHex(0xc04664);
        bM.bodiceMat.color.setHex(0xf9f1ea);
        bM.bottomMat.color.setHex(0xe3849c);
        bM.stoleMat.color.setHex(0xf6cdd7);
        bM.accentMat.color.setHex(0xd4a448);
        bM.shoeMat.color.setHex(0xf8fafc);
        bAcc.stoleDrape.visible = true;
        bAcc.bridalVeil.visible = true;
        bAcc.maangTikka.visible = true;
        bAcc.gajra.visible = true;
        bAcc.varmala.visible = true;
        bAcc.longGownSkirt.scale.set(1.14, 1, 0.83);
        bAcc.zariHem.scale.set(1.14, 1, 0.83);
        bAcc.sash.scale.set(1.15, 1, 0.85);
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: true, gownOn: true });
      } else if (act === "lifetime") {
        // Gen Z VI. Living Archive: Earthy Sage-Forest Co-ords & Warm Champagne
        aM.coatMat.color.setHex(0x1f4d3a);
        aM.innerMat.color.setHex(0xfaf8f5);
        aM.bottomMat.color.setHex(0xfaf8f5);
        aM.stoleMat.color.setHex(0xd4a448);
        aM.accentMat.color.setHex(0xfde047);
        aM.shoeMat.color.setHex(0x1f2937);
        aM.soleMat.color.setHex(0xf8fafc);
        aAcc.stoleDrape.visible = true;
        this._setBoyTopStyle(A, { closedKurta: true });

        bM.bodiceMat.color.setHex(0x1f4d3a);
        bM.bottomMat.color.setHex(0x2d664f);
        bM.stoleMat.color.setHex(0xfbf6ee);
        bM.accentMat.color.setHex(0xfde047);
        bM.shoeMat.color.setHex(0xd4a448);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else {
        // Gen Z Default ("idle"): Boxy Olive Streetwear Overshirt + Baggy Sand Cargos + Lavender Cropped Co-ord & White Sneakers
        aM.coatMat.color.setHex(0x415644);
        aM.innerMat.color.setHex(0xfbfcff);
        aM.bottomMat.color.setHex(0xbca88e);
        aM.accentMat.color.setHex(0xd4a448);
        aM.shoeMat.color.setHex(0xf8fafc);
        aM.soleMat.color.setHex(0xe2e8f0);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.jacketMat.color.setHex(0x887bb2);
        bM.bodiceMat.color.setHex(0xfbfcff);
        bM.bottomMat.color.setHex(0x1e293b);
        bM.accentMat.color.setHex(0xe5d3f8);
        bM.shoeMat.color.setHex(0xf8fafc);
        bM.bagMat.color.setHex(0xf5f0e8);
        bAcc.miniSkirt.scale.set(1.18, 1, 0.85);
        bAcc.toteClutch.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
      }
    } else if (era === "80s-ashiq") {
      // 1980s Bollywood Fashion: Flared Retro Trousers + Wide Belts, Puff-Sleeve Saree Blouses, Belted Midis & Chiffon Sarees
      A.leftLeg.calf.scale.set(1.18, 1, 1.15);
      A.rightLeg.calf.scale.set(1.18, 1, 1.15);
      aAcc.boyBelt.scale.set(1.06, 1.4, 1.06);
      B.leftArm.shoulderCap.scale.set(1.36, 1.14, 1.36);
      B.rightArm.shoulderCap.scale.set(1.36, 1.14, 1.36);
      B.leftArm.upperArm.scale.set(1.24, 1, 1.24);
      B.rightArm.upperArm.scale.set(1.24, 1, 1.24);
      bAcc.sash.scale.set(1.16, 1.55, 0.86);

      if (act === "the-spark") {
        // 80s I. Pehli Nigaah: Jeetendra-Style Crisp White Trousers + Retro Indigo Jacket & Sridevi Marigold-Ruby Silk Saree
        aM.coatMat.color.setHex(0x255372);
        aM.innerMat.color.setHex(0xfafaf9);
        aM.bottomMat.color.setHex(0xf8fafc);
        aM.accentMat.color.setHex(0xd97706);
        aM.shoeMat.color.setHex(0x3a2015);
        aM.soleMat.color.setHex(0x271c19);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.bodiceMat.color.setHex(0x9f1239);
        bM.bottomMat.color.setHex(0xd97706);
        bM.stoleMat.color.setHex(0xfef3c7);
        bM.accentMat.color.setHex(0xfde047);
        bM.shoeMat.color.setHex(0xd97706);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else if (act === "dating") {
        // 80s II. Chithhi Aur Chandni: Rishi-Style Burgundy Knit Cardigan Jacket & Iconic Chandni Ivory-Crimson Chiffon Saree
        aM.coatMat.color.setHex(0x881337);
        aM.innerMat.color.setHex(0xfffbeb);
        aM.bottomMat.color.setHex(0x1c1917);
        aM.accentMat.color.setHex(0xeab308);
        aM.shoeMat.color.setHex(0x1c1917);
        aM.soleMat.color.setHex(0x111111);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.bodiceMat.color.setHex(0xb91c1c);
        bM.bottomMat.color.setHex(0xfff8f0);
        bM.stoleMat.color.setHex(0xbe123c);
        bM.accentMat.color.setHex(0xfacc15);
        bM.shoeMat.color.setHex(0xd97706);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        bM.lipMat.color.setHex(0xb91c1c);
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else if (act === "first-year") {
        // 80s III. Roothna-Manana: Amber-Ochre Vintage Bandhgala & Royal Peacock-Blue Kanjeevaram Saree
        aM.coatMat.color.setHex(0xb4691e);
        aM.innerMat.color.setHex(0xfbf7ee);
        aM.bottomMat.color.setHex(0xfbf7ee);
        aM.stoleMat.color.setHex(0x881337);
        aM.accentMat.color.setHex(0xfacc15);
        aM.shoeMat.color.setHex(0x3a2015);
        aM.soleMat.color.setHex(0x28150d);
        aAcc.stoleDrape.visible = true;
        this._setBoyTopStyle(A, { closedKurta: true });

        bM.bodiceMat.color.setHex(0x1e3a8a);
        bM.bottomMat.color.setHex(0x1e40af);
        bM.stoleMat.color.setHex(0xfde047);
        bM.accentMat.color.setHex(0xfacc15);
        bM.shoeMat.color.setHex(0xd4a448);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else if (act === "proposal") {
        // 80s IV. Hamesha Ka Izhaar: Classic Cream Dinner Suit & Scarlet Chiffon Rekha Saree
        aM.coatMat.color.setHex(0xf6efe4);
        aM.innerMat.color.setHex(0x7f1d1d);
        aM.bottomMat.color.setHex(0x18181b);
        aM.accentMat.color.setHex(0xd4a448);
        aM.shoeMat.color.setHex(0x18181b);
        aM.soleMat.color.setHex(0x09090b);
        this._setBoyTopStyle(A, { closedKurta: false });
        aAcc.goldButtons.visible = true;

        bM.bodiceMat.color.setHex(0x991b1b);
        bM.bottomMat.color.setHex(0x7f1d1d);
        bM.stoleMat.color.setHex(0xfde68a);
        bM.accentMat.color.setHex(0xfacc15);
        bM.shoeMat.color.setHex(0xd97706);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        bM.lipMat.color.setHex(0x9f1239);
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else if (act === "marriage") {
        // 80s V. Ghar-Grihasthi: Heritage Champagne Sherwani & Lal-Banarasi Bridal Saree + Puff Sleeves
        aM.coatMat.color.setHex(0xebd8b0);
        aM.innerMat.color.setHex(0x991b1b);
        aM.bottomMat.color.setHex(0xfbf6ea);
        aM.stoleMat.color.setHex(0x991b1b);
        aM.accentMat.color.setHex(0xfacc15);
        aM.shoeMat.color.setHex(0xb45309);
        aM.soleMat.color.setHex(0x92400e);
        aAcc.stoleDrape.visible = true;
        aAcc.safaGroup.visible = true;
        aAcc.boyHairTopGroup.visible = false;
        aAcc.varmala.visible = true;
        this._setBoyTopStyle(A, { closedKurta: true });

        bM.lipMat.color.setHex(0x991b1b);
        bM.nailMat.color.setHex(0x991b1b);
        bM.bodiceMat.color.setHex(0x991b1b);
        bM.bottomMat.color.setHex(0xb91c1c);
        bM.stoleMat.color.setHex(0xfacc15);
        bM.accentMat.color.setHex(0xfde047);
        bM.shoeMat.color.setHex(0xd4a448);
        bAcc.stoleDrape.visible = true;
        bAcc.bridalVeil.visible = true;
        bAcc.maangTikka.visible = true;
        bAcc.gajra.visible = true;
        bAcc.varmala.visible = true;
        bAcc.longGownSkirt.scale.set(1.2, 1, 0.9);
        bAcc.zariHem.scale.set(1.2, 1, 0.9);
        bAcc.sash.scale.set(1.21, 1.4, 0.92);
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else if (act === "lifetime") {
        // 80s VI. Sadiyon Ki Mohabbat: Pearl-Ivory Achkan & Rani-Magenta Zari Saree
        aM.coatMat.color.setHex(0xf5efe6);
        aM.innerMat.color.setHex(0x881337);
        aM.bottomMat.color.setHex(0xf5efe6);
        aM.stoleMat.color.setHex(0x881337);
        aM.accentMat.color.setHex(0xfacc15);
        aM.shoeMat.color.setHex(0x271c19);
        aM.soleMat.color.setHex(0x1f1410);
        aAcc.stoleDrape.visible = true;
        this._setBoyTopStyle(A, { closedKurta: true });

        bM.bodiceMat.color.setHex(0x9d174d);
        bM.bottomMat.color.setHex(0x831843);
        bM.stoleMat.color.setHex(0xfde68a);
        bM.accentMat.color.setHex(0xfde047);
        bM.shoeMat.color.setHex(0xd4a448);
        bAcc.stoleDrape.visible = true;
        bAcc.gajra.visible = true;
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
      } else {
        // 80s Default ("idle"): Caramel-Mustard Safari Blazer + Retro Slacks & Belted Crimson-Rose 80s Flared Midi Dress + Puff Sleeves
        aM.coatMat.color.setHex(0xc48b45);
        aM.innerMat.color.setHex(0x7c2d12);
        aM.bottomMat.color.setHex(0x2e1f18);
        aM.accentMat.color.setHex(0xfacc15);
        aM.shoeMat.color.setHex(0x271c19);
        aM.soleMat.color.setHex(0x1f1410);
        this._setBoyTopStyle(A, { closedKurta: false });

        bM.bodiceMat.color.setHex(0x9f1239);
        bM.bottomMat.color.setHex(0xbe123c);
        bM.accentMat.color.setHex(0xfde68a);
        bM.shoeMat.color.setHex(0xd4a448);
        bAcc.gajra.visible = true;
        bAcc.miniSkirt.scale.set(1.22, 1.32, 0.88);
        this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: false });
      }
    } else if (act === "the-spark") {
      // Millennial I. The Spark: Matching Royal Navy-Indigo Blazers & Crisp Ivory Shirts/Skirt + Champagne Gold
      aM.coatMat.color.setHex(0x1e3a5f);
      aM.innerMat.color.setHex(0xfbfcff);
      aM.bottomMat.color.setHex(0x172554);
      aM.accentMat.color.setHex(0xd9a74a);
      aM.shoeMat.color.setHex(0x1e293b);
      aM.soleMat.color.setHex(0xf8fafc);
      this._setBoyTopStyle(A, { closedKurta: false });

      bM.jacketMat.color.setHex(0x1e3a5f);
      bM.bodiceMat.color.setHex(0xfcfaf7);
      bM.bottomMat.color.setHex(0x1e3a5f);
      bM.accentMat.color.setHex(0xd9a74a);
      bM.shoeMat.color.setHex(0xfaf8f5);
      bM.bagMat.color.setHex(0xc0723e);
      bAcc.toteClutch.visible = true;
      this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
    } else if (act === "dating") {
      // Millennial II. Dating: Electric Cobalt Streetwear Open Jackets, White Knit & Designer Shades
      aM.coatMat.color.setHex(0x1d4ed8);
      aM.innerMat.color.setHex(0xffffff);
      aM.bottomMat.color.setHex(0x1e3a8a);
      aM.shoeMat.color.setHex(0x1e3a8a);
      aM.soleMat.color.setHex(0xf8fafc);
      aAcc.shades.visible = true;
      this._setBoyTopStyle(A, { closedKurta: false });

      bM.jacketMat.color.setHex(0x1d4ed8);
      bM.bodiceMat.color.setHex(0xfbfcff);
      bM.bottomMat.color.setHex(0xfbfcff);
      bM.accentMat.color.setHex(0x1e3a8a);
      bM.shoeMat.color.setHex(0xf8fafc);
      bM.bagMat.color.setHex(0x1e3a8a);
      bAcc.shades.visible = true;
      bAcc.toteClutch.visible = true;
      this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
    } else if (act === "first-year") {
      // Millennial III. The First Year: Deep Emerald-Teal Festive Indo-Western & Antique Gold
      aM.coatMat.color.setHex(0x0f5c5c);
      aM.innerMat.color.setHex(0xf8fafc);
      aM.bottomMat.color.setHex(0xf8fafc);
      aM.stoleMat.color.setHex(0xe5b24c);
      aM.accentMat.color.setHex(0xe5b24c);
      aM.shoeMat.color.setHex(0x2a1b16);
      aM.soleMat.color.setHex(0x221512);
      aAcc.stoleDrape.visible = true;
      this._setBoyTopStyle(A, { closedKurta: true });

      bM.bodiceMat.color.setHex(0x0f5c5c);
      bM.bottomMat.color.setHex(0x115e59);
      bM.stoleMat.color.setHex(0xf8f3e6);
      bM.accentMat.color.setHex(0xe5b24c);
      bM.shoeMat.color.setHex(0xe5b24c);
      bAcc.stoleDrape.visible = true;
      this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, gownOn: true });
    } else if (act === "proposal") {
      // Millennial IV. The Proposal: Midnight Velvet Black-Tie Tux & Gown + Platinum Silver
      aM.coatMat.color.setHex(0x0f172a);
      aM.innerMat.color.setHex(0xf1f5f9);
      aM.bottomMat.color.setHex(0x0f172a);
      aM.stoleMat.color.setHex(0xe2e8f0);
      aM.accentMat.color.setHex(0xe2e8f0);
      aM.shoeMat.color.setHex(0x11151d);
      aM.soleMat.color.setHex(0x0c0e14);
      this._setBoyTopStyle(A, { closedKurta: false });
      aAcc.goldButtons.visible = true;

      bM.bodiceMat.color.setHex(0x0f172a);
      bM.bottomMat.color.setHex(0x1e293b);
      bM.stoleMat.color.setHex(0xe2e8f0);
      bM.accentMat.color.setHex(0xf1f5f9);
      bM.shoeMat.color.setHex(0xe2e8f0);
      bAcc.stoleDrape.visible = true;
      bAcc.longGownSkirt.scale.set(1.15, 1, 0.85);
      bAcc.zariHem.scale.set(1.15, 1, 0.85);
      bAcc.sash.scale.set(1.16, 1, 0.87);
      this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: true, gownOn: true });
    } else if (act === "marriage") {
      // Millennial V. Marriage: Pearl-Ivory Silk Sherwani & Deep Royal Sindoor-Crimson Bridal Couture
      aM.coatMat.color.setHex(0xfaf6ee);
      aM.innerMat.color.setHex(0xd9a74a);
      aM.bottomMat.color.setHex(0xfaf6ee);
      aM.stoleMat.color.setHex(0xb91c1c);
      aM.accentMat.color.setHex(0xeab308);
      aM.shoeMat.color.setHex(0xc99326);
      aM.soleMat.color.setHex(0xb27e1c);
      aAcc.stoleDrape.visible = true;
      aAcc.safaGroup.visible = true;
      aAcc.boyHairTopGroup.visible = false;
      aAcc.varmala.visible = true;
      this._setBoyTopStyle(A, { closedKurta: true });

      bM.lipMat.color.setHex(0xb91c1c);
      bM.nailMat.color.setHex(0xb91c1c);

      bM.bodiceMat.color.setHex(0xfaf6ee);
      bM.bottomMat.color.setHex(0xb91c1c);
      bM.stoleMat.color.setHex(0xb91c1c);
      bM.accentMat.color.setHex(0xeab308);
      bM.shoeMat.color.setHex(0xeab308);
      bAcc.stoleDrape.visible = true;
      bAcc.bridalVeil.visible = true;
      bAcc.maangTikka.visible = true;
      bAcc.gajra.visible = true;
      bAcc.varmala.visible = true;
      bAcc.longGownSkirt.scale.set(1.2, 1, 0.9);
      bAcc.zariHem.scale.set(1.2, 1, 0.9);
      bAcc.sash.scale.set(1.21, 1, 0.92);
      this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
    } else if (act === "lifetime") {
      // Millennial VI. Lifetime Romance: Royal Wine-Aubergine Silk & Champagne Gold Formal Celebration
      aM.coatMat.color.setHex(0x6b1d45);
      aM.innerMat.color.setHex(0xfbf6ee);
      aM.bottomMat.color.setHex(0xfbf6ee);
      aM.stoleMat.color.setHex(0xeab308);
      aM.accentMat.color.setHex(0xfde047);
      aM.shoeMat.color.setHex(0x1f2430);
      aM.soleMat.color.setHex(0x141822);
      aAcc.stoleDrape.visible = true;
      this._setBoyTopStyle(A, { closedKurta: true });

      bM.bodiceMat.color.setHex(0x6b1d45);
      bM.bottomMat.color.setHex(0x832555);
      bM.stoleMat.color.setHex(0xfbf6ee);
      bM.accentMat.color.setHex(0xfde047);
      bM.shoeMat.color.setHex(0xeab308);
      bAcc.stoleDrape.visible = true;
      bAcc.gajra.visible = true;
      bAcc.longGownSkirt.scale.set(1.12, 1, 0.81);
      bAcc.zariHem.scale.set(1.12, 1, 0.81);
      bAcc.sash.scale.set(1.13, 1, 0.83);
      this._setGirlSleevesAndSkirt(B, { blazerOn: false, sleeveless: false, shortSleeve: true, gownOn: true });
    } else {
      // Millennial Default ("idle"): Timeless Charcoal-Slate & Warm Pearl-Ivory Chic Editorial + Cognac Tote
      aM.coatMat.color.setHex(0x202838);
      aM.innerMat.color.setHex(0xfbfcff);
      aM.bottomMat.color.setHex(0x283246);
      aM.stoleMat.color.setHex(0xf8fafc);
      aM.accentMat.color.setHex(0xd9a74a);
      aM.shoeMat.color.setHex(0x1c2330);
      aM.soleMat.color.setHex(0xf8fafc);
      this._setBoyTopStyle(A, { closedKurta: false });

      bM.jacketMat.color.setHex(0xfaf7f2);
      bM.bodiceMat.color.setHex(0x202838);
      bM.bottomMat.color.setHex(0x202838);
      bM.accentMat.color.setHex(0xd9a74a);
      bM.shoeMat.color.setHex(0xfaf7f2);
      bM.bagMat.color.setHex(0xc0723e);
      bAcc.toteClutch.visible = true;
      this._setGirlSleevesAndSkirt(B, { blazerOn: true, sleeveless: false, gownOn: false });
    }

    aM.coatMat.emissive.copy(aM.coatMat.color);
    aM.coatMat.emissiveIntensity = 0.05;
    aM.innerMat.emissive.copy(aM.innerMat.color);
    aM.innerMat.emissiveIntensity = 0.04;
    aM.stoleMat.emissive.copy(aM.stoleMat.color);
    aM.stoleMat.emissiveIntensity = 0.05;

    bM.jacketMat.emissive.copy(bM.jacketMat.color);
    bM.jacketMat.emissiveIntensity = 0.04;
    bM.bodiceMat.emissive.copy(bM.bodiceMat.color);
    bM.bodiceMat.emissiveIntensity = 0.05;
    bM.bottomMat.emissive.copy(bM.bottomMat.color);
    bM.bottomMat.emissiveIntensity = 0.05;
    bM.stoleMat.emissive.copy(bM.stoleMat.color);
    bM.stoleMat.emissiveIntensity = 0.05;
  }

  setAction(actionId = "idle", emitEvent = true) {
    const aliasMap = {
      "our-story": "the-spark",
      memories: "dating",
      "rsvp-letter": "proposal",
      celebration: "lifetime",
    };
    const normalized = aliasMap[actionId] ?? actionId;
    const valid = [
      "idle",
      "the-spark",
      "dating",
      "first-year",
      "proposal",
      "marriage",
      "lifetime",
    ];
    const next = valid.includes(normalized) ? normalized : "idle";
    if (this.currentAction !== next) {
      this.currentAction = next;
      this.actionTime = 0;
      this._applyOutfit(next);
    }
    if (emitEvent) {
      window.dispatchEvent(
        new CustomEvent(COUPLE_ACTION_EVENT, { detail: { action: next, era: this.currentEra } })
      );
    }
  }

  setEra(eraId = "millennial", emitEvent = true) {
    const validEras = ["gen-z", "millennial", "80s-ashiq"];
    const nextEra = validEras.includes(eraId) ? eraId : "millennial";
    if (this.currentEra !== nextEra) {
      this.currentEra = nextEra;
      this._applyOutfit(this.currentAction);
    }
    if (emitEvent) {
      window.dispatchEvent(
        new CustomEvent(COUPLE_ERA_EVENT, { detail: { era: nextEra } })
      );
    }
  }

  getEra() {
    return this.currentEra;
  }

  getAction() {
    return this.currentAction;
  }

  _slerpPart(obj, rx, ry, rz, alpha) {
    this._targetEuler.set(rx, ry, rz, "XYZ");
    this._targetQuat.setFromEuler(this._targetEuler);
    obj.quaternion.slerp(this._targetQuat, alpha);
  }

  _lerpPos(obj, x, y, z, alpha) {
    this._targetVec.set(x, y, z);
    obj.position.lerp(this._targetVec, alpha);
  }

  update(dt, elapsed) {
    this.actionTime += dt;
    const blendAlpha = 1 - Math.exp(-8.5 * dt);
    const legAlpha = 1 - Math.exp(-13.5 * dt);
    const propAlpha = 1 - Math.exp(-9.0 * dt);

    const t = elapsed;
    const breatheA = Math.sin(t * 2.0) * 0.008;
    const breatheB = Math.sin(t * 2.0 + 0.7) * 0.008;

    const act = this.currentAction;
    const era = this.currentEra || "millennial";
    let ax = -0.31;
    let az = 0;
    let ayRot = 0.14;

    let bx = 0.31;
    let bz = 0;
    let byRot = -0.14;

    // Natural relaxed editorial stances (casual contrapposto weight shift & soft elbow angles)
    let aTorso = [0, 0.04, 0];
    let aHead = [0, 0, 0];
    let aLeftShoulder = [0.04, 0, 0.08];
    let aLeftElbow = [-0.18, 0, 0];
    let aRightShoulder = [0.06, 0, -0.18];
    let aRightElbow = [-0.36, 0, 0.18];
    let aRightHip = 0.045;
    let aLeftHip = -0.045;
    let aRightKnee = 0;
    let aLeftKnee = 0;

    let bTorso = [0, -0.05, 0];
    let bHead = [0, 0, 0];
    let bLeftShoulder = [0.06, 0, 0.22];
    let bLeftElbow = [-0.42, 0, -0.18];
    let bRightShoulder = [0.04, 0, -0.08];
    let bRightElbow = [-0.18, 0, 0];
    let bLegWalk = -0.04;

    if (act === "idle") {
      const glance = Math.max(0, Math.sin(t * 0.52) - 0.38) * 0.68;
      ax = -0.31 + Math.sin(t * 1.0) * 0.008;
      bx = 0.31 + Math.sin(t * 1.0) * 0.008;
      aHead = [0.01, -0.24 * glance, 0.02 * glance];
      bHead = [0.01, 0.24 * glance, -0.02 * glance];
    } else if (act === "the-spark") {
      if (era === "80s-ashiq") {
        // Courteous adaab salute & bashful shy saree-pallu glance
        const nod = Math.sin(t * 1.4) * 0.04;
        ax = -0.29;
        bx = 0.29;
        ayRot = 0.28;
        byRot = -0.26;
        aTorso = [0.07, 0.05, 0];
        aHead = [0.06 + nod, 0.28, -0.04];
        aRightShoulder = [-0.95, 0.2, 0.16];
        aRightElbow = [-1.45, 0, 0.25];
        aLeftShoulder = [0.05, 0, 0.08];
        aLeftElbow = [-0.22, 0, 0];

        bTorso = [-0.02, -0.08, -0.02];
        bHead = [0.1, -0.34, 0.08];
        bLeftShoulder = [-0.42, 0.12, 0.18];
        bLeftElbow = [-1.05, 0, 0.2];
        bRightShoulder = [0.06, 0, -0.1];
        bRightElbow = [-0.24, 0, 0];
      } else if (era === "gen-z") {
        // Relaxed talking-stage grin & casual one-hand wave
        const sway = Math.sin(t * 2.0);
        ax = -0.34;
        bx = 0.34;
        ayRot = 0.16;
        byRot = -0.16;
        aTorso = [0, 0.05, sway * 0.03];
        aHead = [-0.02, 0.18, sway * 0.05];
        aRightShoulder = [-0.36, 0, -1.65 - sway * 0.18];
        aRightElbow = [-0.3, 0, -sway * 0.15];
        aLeftShoulder = [0.05, 0, 0.1];
        aLeftElbow = [-0.25, 0, 0];

        bTorso = [0, -0.06, -sway * 0.03];
        bHead = [0.01, -0.22, -0.04];
        bLeftShoulder = [-0.28, 0, 0.55];
        bLeftElbow = [-0.88, 0, -0.16];
        bRightShoulder = [0.05, 0, -0.1];
        bRightElbow = [-0.22, 0, 0];
      } else {
        const sway = Math.sin(t * 1.55);
        ax = -0.24 + sway * 0.03;
        bx = 0.24 + sway * 0.03;
        ayRot = 0.2;
        byRot = -0.2;
        aTorso = [0, 0.06, sway * 0.04];
        bTorso = [0, -0.06, sway * 0.04];
        aHead = [0.02, 0.32, -0.04];
        bHead = [0.02, -0.32, 0.04];
        aLeftShoulder = [-0.28, 0, -0.28];
        aLeftElbow = [-0.45, 0, -0.14];
        bRightShoulder = [-0.28, 0, 0.28];
        bRightElbow = [-0.45, 0, 0.14];
      }
      aRightHip = 0;
      aLeftHip = 0;
      bLegWalk = 0;
    } else if (act === "dating") {
      if (era === "80s-ashiq") {
        // Filmy classic open-arms terrace serenade & graceful saree pallu turn
        const breeze = Math.sin(t * 1.45) * 0.06;
        ax = -0.38;
        az = 0.08;
        ayRot = 0.55;
        aTorso = [-0.04, 0.05, breeze * 0.4];
        aHead = [-0.05, 0.16, -0.05];
        aRightShoulder = [-0.35, 0.18, -1.12];
        aRightElbow = [-0.28, 0, -0.18];
        aLeftShoulder = [-0.35, -0.18, 1.12];
        aLeftElbow = [-0.28, 0, 0.18];
        aRightHip = 0.05;
        aLeftHip = -0.05;

        bx = 0.36;
        bz = -0.04;
        byRot = -0.45;
        bTorso = [0.02, -0.08, 0.05];
        bHead = [0.04, -0.22, 0.08];
        bLeftShoulder = [-0.48, 0.15, 0.32];
        bLeftElbow = [-0.95, 0, 0.22];
        bRightShoulder = [-0.15, 0, -0.42];
        bRightElbow = [-0.42, 0, -0.2];
        bLegWalk = 0.08;
      } else if (era === "gen-z") {
        // High-arm candid selfie / soft-launch photo dump stance together
        ax = -0.24;
        az = 0.12;
        ayRot = 0.22;
        aTorso = [0.04, 0, -0.06];
        aHead = [-0.03, 0.08, -0.08];
        aRightShoulder = [-1.42, -0.24, -0.22];
        aRightElbow = [-0.46, 0, 0.15];
        aLeftShoulder = [-0.28, 0, -0.14];
        aLeftElbow = [-0.52, 0, -0.18];
        aRightHip = 0.04;
        aLeftHip = -0.04;

        bx = 0.22;
        bz = 0.08;
        byRot = -0.22;
        bTorso = [-0.02, 0, 0.07];
        bHead = [-0.03, -0.08, 0.09];
        bLeftShoulder = [-0.52, 0.15, 0.65];
        bLeftElbow = [-1.18, 0, 0.18];
        bRightShoulder = [-0.18, 0, -0.25];
        bRightElbow = [-0.4, 0, -0.1];
        bLegWalk = 0.05;
      } else {
        ax = -0.52;
        az = 0.16;
        ayRot = 1.02;
        aTorso = [0.06, 0, -0.03];
        aHead = [-0.03, 0.05, 0.04];
        aRightShoulder = [-1.22, -0.1, 0.08];
        aRightElbow = [-0.92, 0.14, 0.22];
        aLeftShoulder = [-0.8, 0.3, -0.1];
        aLeftElbow = [-0.72, 0, -0.26];
        aRightHip = 0.07;
        aLeftHip = -0.07;

        bx = 0.4;
        bz = -0.05;
        byRot = -0.38;
        bTorso = [-0.04, 0, 0.05];
        bHead = [-0.04, -0.14, 0.07];
        bLeftShoulder = [-0.22, 0.12, 0.4];
        bLeftElbow = [-0.76, 0, 0.34];
        bRightShoulder = [-0.36, 0, -0.9];
        bRightElbow = [-1.45, -0.2, -0.24];
        bLegWalk = 0.12;
      }
    } else if (act === "first-year") {
      if (era === "80s-ashiq") {
        // Classic Roothna-Manana: she turns playfully away with arms folded, he steps gently to cajole
        const sway = Math.sin(t * 1.9);
        ax = -0.26;
        az = 0.06;
        ayRot = 0.85;
        aTorso = [0.08, 0.04, 0.03 * sway];
        aHead = [0.04, 0.12, -0.06];
        aRightShoulder = [-0.62, -0.1, 0.08];
        aRightElbow = [-0.78, 0, 0.26];
        aLeftShoulder = [-0.45, 0.12, 0.14];
        aLeftElbow = [-0.95, 0, -0.22];

        bx = 0.38;
        bz = -0.04;
        byRot = 0.55;
        bTorso = [-0.02, -0.1, 0];
        bHead = [0.03, 0.22, 0.06];
        bLeftShoulder = [-0.48, 0.28, 0.15];
        bLeftElbow = [-1.15, 0, -0.55];
        bRightShoulder = [-0.48, -0.28, -0.15];
        bRightElbow = [-1.15, 0, 0.55];
      } else if (era === "gen-z") {
        // Year-One celebratory bump & high cheer
        const cheer = Math.sin(t * 2.8);
        ax = -0.26;
        az = 0.04;
        ayRot = 0.36;
        aTorso = [0.02, 0, -0.04];
        aHead = [0, 0.2, -0.05];
        aRightShoulder = [-0.55, 0, -1.35 + cheer * 0.14];
        aRightElbow = [-0.5, 0, -0.2];
        aLeftShoulder = [-0.15, 0, 0.2];

        bx = 0.26;
        bz = 0.04;
        byRot = -0.36;
        bTorso = [0.02, 0, 0.04];
        bHead = [0, -0.2, 0.05];
        bLeftShoulder = [-0.55, 0, 1.35 - cheer * 0.14];
        bLeftElbow = [-0.5, 0, 0.2];
        bRightShoulder = [-0.15, 0, -0.2];
      } else {
        const tease = Math.sin(t * 2.4);
        ax = -0.33;
        az = 0.04;
        ayRot = 0.58;
        aTorso = [0.06, 0, 0.042 * tease];
        aHead = [0.04, 0.18, -0.08];
        aRightShoulder = [-0.52, -0.14, -0.14];
        aRightElbow = [-1.08, 0, 0.34];
        aLeftShoulder = [-0.52, 0.14, 0.14];
        aLeftElbow = [-1.08, 0, -0.34];

        bx = 0.33;
        bz = -0.04;
        byRot = -0.32;
        bTorso = [-0.03, 0, -0.04 * tease];
        bHead = [0.02, -0.36, 0.08];
        bRightShoulder = [-0.36, 0.18, 0.22];
        bRightElbow = [-1.02, 0, 0.4];
        bLeftShoulder = [0.08, 0, 0.18];
      }
      aRightHip = 0;
      aLeftHip = 0;
      bLegWalk = 0;
    } else if (act === "proposal") {
      // Authentic romantic one-knee kneel with back knee & front sole planted exact at y = 0!
      ax = -0.5;
      az = 0.05;
      ayRot = 1.24;
      aTorso = [0.16, 0, 0];
      aHead = [-0.08, 0.04, 0];
      aRightShoulder = [-0.95, -0.08, 0.1];
      aRightElbow = [-0.38, 0, 0.06];
      aLeftShoulder = [-0.52, 0.14, -0.12];
      aLeftElbow = [-0.48, 0, -0.14];
      aLeftHip = -1.49;
      aLeftKnee = 1.49;
      aRightHip = 0.2;
      aRightKnee = 1.34;
      this._lerpPos(this.partnerA.hipsPivot, 0, 0.485, 0, legAlpha);

      bx = 0.4;
      bz = 0.04;
      byRot = -1.2;
      const nod = Math.sin(t * 2.6) * 0.06;
      bTorso = [0.04, 0, 0];
      bHead = [0.08 + nod, 0, 0.04];
      bLeftShoulder = [-0.58, -0.2, -0.16];
      bLeftElbow = [-1.14, 0, -0.3];
      bRightShoulder = [-0.58, 0.2, 0.16];
      bRightElbow = [-1.14, 0, 0.3];
      bLegWalk = 0;
    } else if (act === "marriage") {
      const waltz = Math.sin(t * 1.45);
      ax = -0.29;
      az = 0.02;
      ayRot = 1.24 + waltz * 0.05;
      bx = 0.29;
      bz = 0.02;
      byRot = -1.24 + waltz * 0.05;

      aTorso = [0.03, 0, waltz * 0.04];
      bTorso = [-0.02, 0, -waltz * 0.04];
      aHead = [0.02, 0.08, waltz * 0.04];
      bHead = [0.02, -0.08, -waltz * 0.04];

      aLeftShoulder = [-0.76, -0.12, 0.12];
      aLeftElbow = [-0.44, 0, -0.16];
      aRightShoulder = [-0.76, 0.12, -0.12];
      aRightElbow = [-0.44, 0, 0.16];
      aRightHip = 0;
      aLeftHip = 0;

      bLeftShoulder = [-0.76, -0.12, 0.12];
      bLeftElbow = [-0.44, 0, -0.16];
      bRightShoulder = [-0.76, 0.12, -0.12];
      bRightElbow = [-0.44, 0, 0.16];
      bLegWalk = 0;
    } else if (act === "lifetime") {
      const waveA = Math.sin(t * 6.4) * 0.24;
      const waveB = Math.cos(t * 6.4) * 0.24;
      const hop = Math.abs(Math.sin(t * 3.2)) * 0.042;

      ax = -0.34;
      az = 0.14;
      ayRot = 0.05;
      bx = 0.34;
      bz = 0.14;
      byRot = -0.05;

      aTorso = [-0.03, 0, 0.04];
      bTorso = [-0.03, 0, -0.04];
      aHead = [-0.05, 0.04, 0.05];
      bHead = [-0.05, -0.04, -0.05];

      aRightShoulder = [-0.12, 0, -2.55 - waveA * 0.35];
      aRightElbow = [-0.1, 0, -waveA * 0.4];
      aLeftShoulder = [-0.14, 0, -0.2];
      aRightHip = 0;
      aLeftHip = 0;

      bLeftShoulder = [-0.12, 0, 2.55 + waveB * 0.35];
      bLeftElbow = [-0.1, 0, waveB * 0.4];
      bRightShoulder = [-0.14, 0, 0.2];
      bLegWalk = 0;

      this.partnerA.hipsPivot.position.y = this.partnerA.hipsBaseY + hop;
      this.partnerB.hipsPivot.position.y = this.partnerB.hipsBaseY + hop * 0.9;
    }

    if (act !== "lifetime" && act !== "proposal") {
      this._lerpPos(
        this.partnerA.hipsPivot,
        0,
        this.partnerA.hipsBaseY + breatheA,
        0,
        legAlpha
      );
      this._lerpPos(
        this.partnerB.hipsPivot,
        0,
        this.partnerB.hipsBaseY + breatheB,
        0,
        legAlpha
      );
    } else if (act === "proposal") {
      this._lerpPos(
        this.partnerB.hipsPivot,
        0,
        this.partnerB.hipsBaseY + breatheB,
        0,
        legAlpha
      );
    }

    this._lerpPos(this.partnerA.root, ax, 0, az, blendAlpha);
    this._slerpPart(this.partnerA.root, 0, ayRot, 0, blendAlpha);
    this._slerpPart(this.partnerA.torsoPivot, aTorso[0], aTorso[1], aTorso[2], blendAlpha);
    this._slerpPart(this.partnerA.headPivot, aHead[0], aHead[1], aHead[2], blendAlpha);
    this._slerpPart(this.partnerA.leftArm.shoulder, aLeftShoulder[0], aLeftShoulder[1], aLeftShoulder[2], blendAlpha);
    this._slerpPart(this.partnerA.leftArm.elbow, aLeftElbow[0], aLeftElbow[1], aLeftElbow[2], blendAlpha);
    this._slerpPart(this.partnerA.rightArm.shoulder, aRightShoulder[0], aRightShoulder[1], aRightShoulder[2], blendAlpha);
    this._slerpPart(this.partnerA.rightArm.elbow, aRightElbow[0], aRightElbow[1], aRightElbow[2], blendAlpha);
    this._slerpPart(this.partnerA.leftLeg.hip, aLeftHip, 0, 0, legAlpha);
    this._slerpPart(this.partnerA.leftLeg.knee, aLeftKnee, 0, 0, legAlpha);
    this._slerpPart(this.partnerA.rightLeg.hip, aRightHip, 0, 0, legAlpha);
    this._slerpPart(this.partnerA.rightLeg.knee, aRightKnee, 0, 0, legAlpha);

    // Prevent cosine-vs-linear mid-transition ground penetration during Proposal <-> Standing
    const lHipX = this.partnerA.leftLeg.hip.rotation.x;
    const lKneeX = this.partnerA.leftLeg.knee.rotation.x;
    const rHipX = this.partnerA.rightLeg.hip.rotation.x;
    const rKneeX = this.partnerA.rightLeg.knee.rotation.x;
    const yReqL = 0.43 * Math.cos(lHipX) + 0.45 * Math.cos(lHipX + lKneeX);
    const yReqR =
      act === "proposal"
        ? 0.43 * Math.cos(rHipX) + 0.068
        : 0.43 * Math.cos(rHipX) + 0.45 * Math.cos(rHipX + rKneeX);
    const minGroundHipsY = Math.max(yReqL, yReqR);
    if (this.partnerA.hipsPivot.position.y < minGroundHipsY) {
      this.partnerA.hipsPivot.position.y = minGroundHipsY;
    }

    this._lerpPos(this.partnerB.root, bx, 0, bz, blendAlpha);
    this._slerpPart(this.partnerB.root, 0, byRot, 0, blendAlpha);
    this._slerpPart(this.partnerB.torsoPivot, bTorso[0], bTorso[1], bTorso[2], blendAlpha);
    this._slerpPart(this.partnerB.headPivot, bHead[0], bHead[1], bHead[2], blendAlpha);
    this._slerpPart(this.partnerB.leftArm.shoulder, bLeftShoulder[0], bLeftShoulder[1], bLeftShoulder[2], blendAlpha);
    this._slerpPart(this.partnerB.leftArm.elbow, bLeftElbow[0], bLeftElbow[1], bLeftElbow[2], blendAlpha);
    this._slerpPart(this.partnerB.rightArm.shoulder, bRightShoulder[0], bRightShoulder[1], bRightShoulder[2], blendAlpha);
    this._slerpPart(this.partnerB.rightArm.elbow, bRightElbow[0], bRightElbow[1], bRightElbow[2], blendAlpha);
    this._slerpPart(this.partnerB.leftLeg.hip, bLegWalk, 0, 0, legAlpha);
    this._slerpPart(this.partnerB.leftLeg.knee, 0, 0, 0, legAlpha);
    this._slerpPart(this.partnerB.rightLeg.hip, -bLegWalk, 0, 0, legAlpha);
    this._slerpPart(this.partnerB.rightLeg.knee, 0, 0, 0, legAlpha);

    const camTarget = act === "dating" && era !== "80s-ashiq" ? 1.25 : 0;
    this.cameraPropScale += (camTarget - this.cameraPropScale) * (camTarget === 0 ? 1 : propAlpha);
    this.cameraProp.visible = this.cameraPropScale > 0.04;
    if (this.cameraProp.visible) this.cameraProp.scale.setScalar(this.cameraPropScale);

    const giftTarget =
      act === "proposal" || (era === "80s-ashiq" && act === "first-year") ? 1.2 : 0;
    this.giftPropScale += (giftTarget - this.giftPropScale) * (giftTarget === 0 ? 1 : propAlpha);
    this.giftProp.visible = this.giftPropScale > 0.04;
    if (this.giftProp.visible) this.giftProp.scale.setScalar(this.giftPropScale);

    const particleTarget =
      act === "lifetime" ? 1 : act === "proposal" ? 0.55 : act === "marriage" ? 0.45 : 0;
    this.celebrationIntensity +=
      (particleTarget - this.celebrationIntensity) * (1 - Math.exp(-5.0 * dt));

    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (this.celebrationIntensity < 0.02) {
        pt.mesh.visible = false;
        continue;
      }
      pt.mesh.visible = true;
      pt.progress = (pt.progress + dt * 0.45) % 1;
      const envelope = Math.sin(pt.progress * Math.PI) * this.celebrationIntensity;
      pt.mesh.position.set(
        Math.sin(t * 2.2 + pt.phase) * (pt.radiusX + 0.15),
        1.65 + pt.progress * 2.15,
        Math.cos(t * 1.8 + pt.phase) * 0.45
      );
      pt.mesh.rotation.y = t * 2.4 + pt.phase;
      pt.mesh.scale.setScalar(Math.max(0.01, envelope));
    }
  }

  dispose() {
    window.removeEventListener(COUPLE_ACTION_EVENT, this._onExternalEvent);
    window.removeEventListener(COUPLE_ERA_EVENT, this._onEraEvent);
  }
}
