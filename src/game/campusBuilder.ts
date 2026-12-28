import * as THREE from 'three';
import {
  CRICKET_FIELD_SPOT,
  HANSRAJ_BENCHES,
  HANSRAJ_BUILDINGS,
  HANSRAJ_NPCS,
  HANSRAJ_PATHS,
  HANSRAJ_TREES,
  SPORTS_COURT_SPOT,
} from './campusData';
import { DEFAULT_PLAYER_PROFILE, GAME_CONFIG, PLAYER_OUTFIT_MAP } from './config';
import {
  createBrickTexture,
  createCourtTexture,
  createGrassTexture,
  createNameplateTexture,
  createSandstoneTexture,
  createShadowTexture,
  createSignTexture,
} from './textures';
import type { CampusBuilding, NpcSpec, PlayerCustomization } from './types';

export interface BuiltStudent {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  shadow: THREE.Mesh;
  compass: THREE.Group;
  nameSprite: THREE.Sprite;
  nameTex: THREE.CanvasTexture;
  torsoMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  pantMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  boyHair: THREE.Mesh;
  girlHairGroup: THREE.Group;
  girlSkirt: THREE.Mesh;
  dupatta: THREE.Mesh;
  bag: THREE.Mesh;
}

export interface BuiltPrincipal {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  shadow: THREE.Mesh;
  browL: THREE.Mesh;
  browR: THREE.Mesh;
  angerRing: THREE.Mesh;
  visionCone: THREE.Mesh;
  visionConeMat: THREE.MeshBasicMaterial;
  visionConeHalfAngle: number;
  nameSprite: THREE.Sprite;
  nameTextures: {
    calm: THREE.CanvasTexture;
    annoyed: THREE.CanvasTexture;
    furious: THREE.CanvasTexture;
  };
  sareeMat: THREE.MeshStandardMaterial;
  auraMat: THREE.MeshBasicMaterial;
}

export interface BuiltTaskBeacon {
  id: string;
  group: THREE.Group;
  ring: THREE.Mesh;
  crystal: THREE.Mesh;
  beam: THREE.Mesh;
  matColor: THREE.Color;
}

export interface BuiltNpc {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  shadow: THREE.Mesh;
  role: 'student' | 'professor';
  waypoints: Array<[number, number]>;
  speed: number;
  targetIdx: number;
  direction: 1 | -1;
  x: number;
  z: number;
  facingAngle: number;
  walkPhase: number;
}

export interface BuiltCampusAssets {
  disposables: Array<{ dispose: () => void }>;
  fountainWaterRings: THREE.Mesh[];
  player: BuiltStudent;
  principal: BuiltPrincipal;
  npcs: BuiltNpc[];
}

export function buildHansrajCampus(
  scene: THREE.Scene,
  anisotropy: number,
  isSoftwareGl: boolean,
): BuiltCampusAssets {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared procedural PBR textures & materials
  const grassTex = track(createGrassTexture(anisotropy));
  const pathTex = track(createSandstoneTexture(anisotropy, 6, 3));
  const redBrickTex = track(createBrickTexture(anisotropy, '#A33E30', 3, 2));
  const terracottaTex = track(createBrickTexture(anisotropy, '#B24B36', 3, 2));
  const hostelBrickTex = track(createBrickTexture(anisotropy, '#9C4221', 3, 2));
  const shadowTex = track(createShadowTexture());
  const courtTex = track(createCourtTexture(anisotropy));

  const matGrass = track(
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 }),
  );
  const matPath = track(
    new THREE.MeshStandardMaterial({
      map: pathTex,
      roughness: 0.85,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const matCream = track(
    new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.72, metalness: 0.02 }),
  );
  const matPlinth = track(
    new THREE.MeshStandardMaterial({ color: 0xcfc1a7, roughness: 0.86, metalness: 0.0 }),
  );
  const matBrick = track(
    new THREE.MeshStandardMaterial({ map: redBrickTex, roughness: 0.88, metalness: 0.0 }),
  );
  const matBrickAlt = track(
    new THREE.MeshStandardMaterial({ map: terracottaTex, roughness: 0.86, metalness: 0.0 }),
  );
  const matHostelBrick = track(
    new THREE.MeshStandardMaterial({ map: hostelBrickTex, roughness: 0.88, metalness: 0.0 }),
  );
  const matGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.35,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.25,
    }),
  );
  const matDarkWindow = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      roughness: 0.18,
      metalness: 0.45,
    }),
  );
  const matWood = track(
    new THREE.MeshStandardMaterial({ color: 0x9c5d32, roughness: 0.82, metalness: 0.0 }),
  );
  const matIron = track(
    new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.42, metalness: 0.75 }),
  );

  // 1. Extended natural outdoor ground plane (no floating cut-out void!)
  const groundGeo = track(new THREE.PlaneGeometry(340, 280));
  const ground = new THREE.Mesh(groundGeo, matGrass);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 2. Crisp sandstone campus walkways
  for (const p of HANSRAJ_PATHS) {
    const geo = track(new THREE.BoxGeometry(p.w, 0.08, p.d));
    const mesh = new THREE.Mesh(geo, matPath);
    mesh.position.set(p.x, 0.04, p.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // 3. Cricket ground oval on West lawn + Sports Complex Basketball Court on East
  const cricketGeo = track(new THREE.CylinderGeometry(CRICKET_FIELD_SPOT.rx, CRICKET_FIELD_SPOT.rx, 0.06, 28));
  const cricketMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5ca44b, roughness: 0.94, metalness: 0 }),
  );
  const cricket = new THREE.Mesh(cricketGeo, cricketMat);
  cricket.scale.set(1, 1, CRICKET_FIELD_SPOT.rz / CRICKET_FIELD_SPOT.rx);
  cricket.position.set(CRICKET_FIELD_SPOT.x, 0.03, CRICKET_FIELD_SPOT.z);
  cricket.receiveShadow = true;
  scene.add(cricket);

  const pitchGeo = track(new THREE.BoxGeometry(2.4, 0.08, 10));
  const pitchMat = track(new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.92 }));
  const pitch = new THREE.Mesh(pitchGeo, pitchMat);
  pitch.position.set(CRICKET_FIELD_SPOT.x, 0.04, CRICKET_FIELD_SPOT.z);
  pitch.receiveShadow = true;
  scene.add(pitch);

  // Basketball court + hoops
  const courtGeo = track(new THREE.PlaneGeometry(SPORTS_COURT_SPOT.w, SPORTS_COURT_SPOT.d));
  const courtMat = track(new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.72 }));
  const court = new THREE.Mesh(courtGeo, courtMat);
  court.rotation.x = -Math.PI / 2;
  court.position.set(SPORTS_COURT_SPOT.x, 0.06, SPORTS_COURT_SPOT.z);
  court.receiveShadow = true;
  scene.add(court);

  for (const side of [-1, 1]) {
    const hoop = new THREE.Group();
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 3.6, 8)), matIron);
    pole.position.y = 1.8;
    pole.castShadow = !isSoftwareGl;
    const board = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.16, 1.15, 1.6)),
      matCream,
    );
    board.position.set(-side * 0.45, 3.25, 0);
    const rim = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.32, 0.045, 8, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4, metalness: 0.5 })),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-side * 0.85, 2.85, 0);
    hoop.add(pole, board, rim);
    hoop.position.set(
      SPORTS_COURT_SPOT.x + side * (SPORTS_COURT_SPOT.w / 2 - 0.6),
      0,
      SPORTS_COURT_SPOT.z,
    );
    scene.add(hoop);
  }

  // 4. Low brick boundary wall & decorative iron railing posts around Hansraj campus
  const wallMat = matBrick;
  const hw = GAME_CONFIG.worldHalfW;
  const hd = GAME_CONFIG.worldHalfD;
  const wallSegments: Array<[number, number, number, number]> = [
    [-40, hd, 64, 1.1], // South-West
    [40, hd, 64, 1.1], // South-East (leaving Gate 1 opening centered!)
    [0, -hd, hw * 2, 1.1], // North wall
    [-hw, 0, 1.1, hd * 2], // West wall
    [hw, 0, 1.1, hd * 2], // East wall
  ];
  for (const [wx, wz, ww, wd] of wallSegments) {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(ww, 2.1, wd)), wallMat);
    wall.position.set(wx, 1.05, wz);
    wall.castShadow = !isSoftwareGl;
    wall.receiveShadow = true;
    scene.add(wall);
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(ww + 0.3, 0.25, wd + 0.3)), matCream);
    cap.position.set(wx, 2.2, wz);
    scene.add(cap);
  }

  // 5. Build all 14 iconic Hansraj College landmarks & buildings!
  const fountainWaterRings: THREE.Mesh[] = [];

  for (const b of HANSRAJ_BUILDINGS) {
    if (b.style === 'gate_arch') {
      scene.add(buildMainGate(b, matBrick, matCream, matIron, anisotropy, track, isSoftwareGl));
    } else if (b.id === 'lp') {
      const { group, rings } = buildLoversPoint(
        b,
        matPath,
        matCream,
        matWood,
        anisotropy,
        track,
        isSoftwareGl,
      );
      scene.add(group);
      fountainWaterRings.push(...rings);
    } else if (b.id === 'amphitheatre') {
      scene.add(buildAmphitheatre(b, matPath, matCream, anisotropy, track, isSoftwareGl));
    } else {
      scene.add(
        buildCampusBuilding(
          b,
          b.id === 'hostel' ? matHostelBrick : b.style === 'science_lab' ? matBrickAlt : matBrick,
          matCream,
          matPlinth,
          matGlass,
          matDarkWindow,
          anisotropy,
          track,
          isSoftwareGl,
        ),
      );
    }
  }

  // 6. Benches across LP, Gate, Library, Canteen, Hostel
  const seatGeo = track(new THREE.BoxGeometry(2.8, 0.16, 0.9));
  const backGeo = track(new THREE.BoxGeometry(2.8, 0.65, 0.14));
  const legGeo = track(new THREE.BoxGeometry(0.14, 0.52, 0.85));
  for (const spot of HANSRAJ_BENCHES) {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(seatGeo, matWood);
    seat.position.y = 0.55;
    seat.castShadow = !isSoftwareGl;
    const back = new THREE.Mesh(backGeo, matWood);
    back.position.set(0, 0.95, -0.38);
    const legL = new THREE.Mesh(legGeo, matIron);
    legL.position.set(-1.15, 0.26, 0);
    const legR = new THREE.Mesh(legGeo, matIron);
    legR.position.set(1.15, 0.26, 0);
    bench.add(seat, back, legL, legR);
    bench.position.set(spot.x, 0, spot.z);
    bench.rotation.y = spot.rotY;
    scene.add(bench);
  }

  // 7. Instanced neem/ashoka campus trees (high performance + subtle per-tree tint!)
  const treeCount = HANSRAJ_TREES.length;
  const trunkGeo = track(new THREE.CylinderGeometry(0.32, 0.5, 3.6, 8));
  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.92 }));
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunkInst.castShadow = !isSoftwareGl;
  trunkInst.receiveShadow = true;

  const crownGeo = track(new THREE.IcosahedronGeometry(2.4, 1));
  const crownMat = track(new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 }));
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  crownInst.castShadow = !isSoftwareGl;

  const crownTopGeo = track(new THREE.IcosahedronGeometry(1.75, 1));
  const crownTopInst = new THREE.InstancedMesh(crownTopGeo, crownMat, treeCount);

  const dummy = new THREE.Object3D();
  const foliagePalette = [0x2e7d32, 0x388e3c, 0x43a047, 0x2d6a4f, 0x4f772d];
  const color = new THREE.Color();

  HANSRAJ_TREES.forEach((t, i) => {
    const s = t.scale;
    dummy.position.set(t.x, 1.8 * s, t.z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, (i * 1.37) % Math.PI, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, 4.4 * s, t.z);
    dummy.scale.set(s * 1.1, s * 0.92, s * 1.1);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x + 0.45 * s, 5.75 * s, t.z - 0.35 * s);
    dummy.scale.set(s * 0.85, s * 0.8, s * 0.85);
    dummy.updateMatrix();
    crownTopInst.setMatrixAt(i, dummy.matrix);

    color.setHex(foliagePalette[i % foliagePalette.length]);
    crownInst.setColorAt(i, color);
    color.offsetHSL(0.02, 0.04, 0.06);
    crownTopInst.setColorAt(i, color);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  crownTopInst.computeBoundingSphere();
  scene.add(trunkInst, crownInst, crownTopInst);

  // 8. Warm decorative campus lampposts flanking main axial walk
  const poleGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 4.6, 8));
  const globeGeo = track(new THREE.SphereGeometry(0.32, 10, 10));
  const globeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xfde68a,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    }),
  );
  const lampCoords: Array<[number, number]> = [
    [-5.8, 30], [5.8, 30],
    [-5.8, 22], [5.8, 22],
    [-16, 5.5], [16, 5.5],
    [-16, -20], [16, -20],
    [-34, -20], [34, -20],
  ];
  for (const [lx, lz] of lampCoords) {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(poleGeo, matIron);
    pole.position.y = 2.3;
    const globe = new THREE.Mesh(globeGeo, globeMat);
    globe.position.y = 4.75;
    lamp.add(pole, globe);
    lamp.position.set(lx, 0, lz);
    scene.add(lamp);
  }

  // 9. Composite multi-part customizable 3D student character
  const player = buildStudentCharacter(shadowTex, track, isSoftwareGl);
  player.root.position.set(GAME_CONFIG.playerSpawnX, 0, GAME_CONFIG.playerSpawnZ);
  scene.add(player.root);

  // 10. Principal "Rama Madam" wearing a saree, sports shoes, vision cone & floating nameplate
  const principal = buildPrincipalCharacter(shadowTex, track, isSoftwareGl);
  principal.root.position.set(-24, 0, 2.5);
  scene.add(principal.root);

  // 11. Walking students and professors around campus walkways
  const npcs = buildCampusNpcs(HANSRAJ_NPCS, shadowTex, scene, track, isSoftwareGl);

  return {
    disposables,
    fountainWaterRings,
    player,
    principal,
    npcs,
  };
}

function addSignBoard(
  parent: THREE.Group,
  label: string,
  accentHex: string,
  anisotropy: number,
  x: number,
  y: number,
  z: number,
  rotY: number,
  width: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  subtitle?: string,
): void {
  const tex = track(createSignTexture(label, accentHex, anisotropy, subtitle));
  const mat = track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  const plane = new THREE.Mesh(track(new THREE.PlaneGeometry(width, width * 0.25)), mat);
  plane.position.set(x, y, z);
  plane.rotation.y = rotY;
  parent.add(plane);
}

function buildMainGate(
  b: CampusBuilding,
  matBrick: THREE.Material,
  matCream: THREE.Material,
  matIron: THREE.Material,
  anisotropy: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(b.x, 0, b.z);

  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 6.2, 2.8)), matBrick);
    pillar.position.set(side * 6.2, 3.1, 0);
    pillar.castShadow = !isSoftwareGl;
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.5, 3.4)), matCream);
    cap.position.set(side * 6.2, 6.3, 0);
    const gateLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 3.2, 0.25)), matIron);
    gateLeaf.position.set(side * 4.2, 1.8, -1.6);
    gateLeaf.rotation.y = side * 0.85;
    g.add(pillar, cap, gateLeaf);
  }

  // Grand overhead arch lintel
  const beam = new THREE.Mesh(track(new THREE.BoxGeometry(15.6, 2.4, 2.2)), matBrick);
  beam.position.set(0, 6.9, 0);
  beam.castShadow = !isSoftwareGl;
  const trim = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.4, 2.6)), matCream);
  trim.position.set(0, 8.2, 0);
  g.add(beam, trim);

  addSignBoard(
    g,
    'Hansraj College',
    '#991B1B',
    anisotropy,
    0,
    6.9,
    1.18,
    0,
    11.5,
    track,
    'University of Delhi · Gate 1',
  );
  addSignBoard(
    g,
    'Hansraj College',
    '#991B1B',
    anisotropy,
    0,
    6.9,
    -1.18,
    Math.PI,
    11.5,
    track,
    'University of Delhi · Gate 1',
  );
  return g;
}

function buildLoversPoint(
  b: CampusBuilding,
  matPath: THREE.Material,
  matCream: THREE.Material,
  matWood: THREE.Material,
  anisotropy: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): { group: THREE.Group; rings: THREE.Mesh[] } {
  const g = new THREE.Group();
  g.position.set(b.x, 0, b.z);

  // Circular sandstone Lovers Point quad plaza
  const plaza = new THREE.Mesh(track(new THREE.CylinderGeometry(8.6, 8.9, 0.22, 32)), matPath);
  plaza.position.y = 0.11;
  plaza.receiveShadow = true;
  g.add(plaza);

  const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.4, 0.72, 24)), matCream);
  rim.position.y = 0.36;
  rim.castShadow = !isSoftwareGl;
  rim.receiveShadow = true;
  g.add(rim);

  const water = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.75, 2.75, 0.62, 24)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.12,
        metalness: 0.15,
        emissive: 0x0369a1,
        emissiveIntensity: 0.22,
      }),
    ),
  );
  water.position.y = 0.42;
  g.add(water);

  // Animated water ripple rings
  const rings: THREE.Mesh[] = [];
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    }),
  );
  for (let i = 0; i < 2; i++) {
    const rMesh = new THREE.Mesh(track(new THREE.RingGeometry(0.6, 0.85, 24)), ringMat.clone());
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.y = 0.76;
    g.add(rMesh);
    rings.push(rMesh);
  }

  // Central pedestal fountain
  const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.65, 1.9, 12)), matCream);
  ped.position.y = 1.2;
  const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 0.4, 0.35, 16)), matCream);
  bowl.position.y = 2.0;
  g.add(ped, bowl);

  // Iconic LP red hangout umbrellas around corners
  const umbMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 }));
  const umbPositions: Array<[number, number]> = [
    [-5.4, -4.6],
    [5.4, -4.6],
    [-5.4, 4.6],
    [5.4, 4.6],
  ];
  for (const [ux, uz] of umbPositions) {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 6)), matWood);
    pole.position.set(ux, 1.35, uz);
    const top = new THREE.Mesh(track(new THREE.ConeGeometry(1.85, 0.65, 8)), umbMat);
    top.position.set(ux, 2.8, uz);
    top.castShadow = !isSoftwareGl;
    const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 12)), matCream);
    tbl.position.set(ux, 0.85, uz);
    g.add(pole, top, tbl);
  }

  addSignBoard(g, 'Lovers Point', '#D97706', anisotropy, 0, 3.6, 0, 0, 5.2, track, 'LP Quad');
  return { group: g, rings };
}

function buildAmphitheatre(
  b: CampusBuilding,
  matPath: THREE.Material,
  matCream: THREE.Material,
  anisotropy: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(b.x, 0, b.z);

  // Open semicircular stepped stage
  const stage = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.6, 0.55, 24)), matPath);
  stage.position.set(-2.5, 0.28, 0);
  stage.receiveShadow = true;
  g.add(stage);

  // 3 curved ascending seating tiers
  for (let i = 0; i < 3; i++) {
    const radius = 4.6 + i * 1.65;
    const arcGeo = track(new THREE.CylinderGeometry(radius, radius, 0.45 + i * 0.42, 20, 1, false, -0.2, Math.PI + 0.4));
    const step = new THREE.Mesh(arcGeo, i % 2 === 0 ? matCream : matPath);
    step.position.set(-2.5, (0.45 + i * 0.42) / 2, 0);
    step.castShadow = !isSoftwareGl;
    step.receiveShadow = true;
    g.add(step);
  }

  addSignBoard(g, 'Amphitheatre', '#B45309', anisotropy, -2.5, 3.2, 0, -Math.PI / 2, 5.6, track, 'Nukkad Stage');
  return g;
}

function buildCampusBuilding(
  b: CampusBuilding,
  matWall: THREE.Material,
  matCream: THREE.Material,
  matPlinth: THREE.Material,
  matGlass: THREE.Material,
  matDarkWindow: THREE.Material,
  anisotropy: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(b.x, 0, b.z);

  // Sandstone plinth base
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(b.w + 1.0, 0.85, b.d + 1.0)), matPlinth);
  plinth.position.y = 0.425;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main red-brick architectural mass
  const body = new THREE.Mesh(track(new THREE.BoxGeometry(b.w, b.h, b.d)), matWall);
  body.position.y = 0.85 + b.h / 2;
  body.castShadow = !isSoftwareGl;
  body.receiveShadow = true;
  g.add(body);

  // Cream sandstone mid-band & stepped parapet cornice
  const band = new THREE.Mesh(track(new THREE.BoxGeometry(b.w + 0.35, 0.45, b.d + 0.35)), matCream);
  band.position.y = 0.85 + b.h * 0.5;
  g.add(band);

  const parapet = new THREE.Mesh(track(new THREE.BoxGeometry(b.w + 0.65, 0.72, b.d + 0.65)), matCream);
  parapet.position.y = 0.85 + b.h + 0.36;
  parapet.castShadow = !isSoftwareGl;
  g.add(parapet);

  // Accent roof cap matching building identity
  const roofMat = track(
    new THREE.MeshStandardMaterial({ color: b.roofColor, roughness: 0.72, metalness: 0.08 }),
  );
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(b.w - 0.8, 0.4, b.d - 0.8)), roofMat);
  roof.position.y = 0.85 + b.h + 0.8;
  g.add(roof);

  // Windows arranged around front & back facades
  const winCountX = Math.max(2, Math.floor(b.w / 3.8));
  const winGeo = track(new THREE.BoxGeometry(1.75, 1.9, 0.16));
  for (let row = 0; row < 2; row++) {
    const wy = 2.6 + row * (b.h * 0.48);
    for (let i = 0; i < winCountX; i++) {
      const wx = -b.w / 2 + ((i + 0.5) / winCountX) * b.w;
      const matW = b.style === 'library_glass' || b.style === 'science_lab' ? matGlass : matDarkWindow;
      const fWin = new THREE.Mesh(winGeo, matW);
      fWin.position.set(wx, wy, b.d / 2 + 0.06);
      const bWin = new THREE.Mesh(winGeo, matW);
      bWin.position.set(wx, wy, -b.d / 2 - 0.06);
      g.add(fWin, bWin);
    }
  }

  // Unique composite silhouette details per Hansraj building style
  const topY = 0.85 + b.h + 1.0;

  if (b.style === 'library_glass') {
    // Wide arched sunlit glass skylight atrium on Library roof
    const atrium = new THREE.Mesh(
      track(new THREE.CylinderGeometry(3.2, 3.2, b.w * 0.55, 16, 1, false, 0, Math.PI)),
      matGlass,
    );
    atrium.rotation.z = Math.PI / 2;
    atrium.rotation.y = Math.PI / 2;
    atrium.position.y = topY + 0.2;
    g.add(atrium);
  } else if (b.style === 'admin_portico') {
    // Grand classical cream colonnade pillars on front + clock pediment
    const ped = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 2.2, 4)), matCream);
    ped.rotation.y = Math.PI / 4;
    ped.position.set(b.w / 2 - 1.5, topY + 0.8, 0);
    g.add(ped);
    for (let i = -2; i <= 2; i++) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 5.2, 10)), matCream);
      col.position.set(b.w / 2 + 1.2, 3.2, i * 1.9);
      col.castShadow = !isSoftwareGl;
      g.add(col);
    }
  } else if (b.style === 'auditorium') {
    // Vaulted curved auditorium roof shell
    const vault = new THREE.Mesh(
      track(new THREE.CylinderGeometry(b.d * 0.42, b.d * 0.42, b.w - 2, 16, 1, false, 0, Math.PI)),
      roofMat,
    );
    vault.rotation.z = Math.PI / 2;
    vault.position.y = topY;
    g.add(vault);
  } else if (b.style === 'science_lab') {
    // Rooftop observatory glass domes
    for (const dx of [-5.2, 5.2]) {
      const dome = new THREE.Mesh(track(new THREE.SphereGeometry(2.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)), matGlass);
      dome.position.set(dx, topY, 0);
      g.add(dome);
    }
  } else if (b.style === 'canteen') {
    // Festive red-and-cream striped awning facing north walkway
    const stripes = 8;
    const sw = (b.w - 2) / stripes;
    for (let i = 0; i < stripes; i++) {
      const stripe = new THREE.Mesh(
        track(new THREE.BoxGeometry(sw + 0.05, 0.25, 2.4)),
        track(
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xef4444 : 0xfffbeb,
            roughness: 0.7,
          }),
        ),
      );
      stripe.position.set(-(b.w - 2) / 2 + sw * (i + 0.5), 3.6, -b.d / 2 - 1.15);
      stripe.rotation.x = -0.22;
      g.add(stripe);
    }
  } else if (b.id === 'bblock') {
    // Iconic clock / bell tower cupola crowning B-Block!
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 4.2, 4.4)), matCream);
    tower.position.y = topY + 2.1;
    tower.castShadow = !isSoftwareGl;
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(3.2, 2.8, 4)), roofMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = topY + 5.6;
    g.add(tower, spire);
  } else if (b.style === 'computer_wing') {
    // Roof server cooling ducts
    for (const cx of [-4, 0, 4]) {
      const unit = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.3, 2.6)), matCream);
      unit.position.set(cx, topY + 0.65, 0);
      g.add(unit);
    }
  } else if (b.style === 'hostel') {
    // Residential balcony strips
    for (const by of [3.8, 7.6]) {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.9, b.d - 2.4)), matCream);
      rail.position.set(-b.w / 2 - 0.35, by, 0);
      g.add(rail);
    }
  } else if (b.style === 'sports_range') {
    // Crisp rooftop target emblem ring
    const targetOuter = new THREE.Mesh(
      track(new THREE.CylinderGeometry(3.6, 3.6, 0.25, 24)),
      matCream,
    );
    targetOuter.position.y = topY + 0.15;
    const targetMid = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.3, 2.3, 0.32, 24)),
      track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })),
    );
    targetMid.position.y = topY + 0.18;
    const bull = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.0, 1.0, 0.38, 20)),
      track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })),
    );
    bull.position.y = topY + 0.2;
    g.add(targetOuter, targetMid, bull);
  }

  // Prominent readable signboard mounted facing the campus walkway!
  let sx = 0;
  let sz = b.d / 2 + 0.32;
  let sRot = 0;
  if (b.facing === 'north') {
    sz = -b.d / 2 - 0.32;
    sRot = Math.PI;
  } else if (b.facing === 'east') {
    sx = b.w / 2 + 0.32;
    sz = 0;
    sRot = Math.PI / 2;
  } else if (b.facing === 'west') {
    sx = -b.w / 2 - 0.32;
    sz = 0;
    sRot = -Math.PI / 2;
  }
  addSignBoard(
    g,
    b.name,
    b.accentHex,
    anisotropy,
    sx,
    b.h * 0.72 + 1.4,
    sz,
    sRot,
    Math.min(b.w * 0.85, 11.2),
    track,
  );

  // Also add an elevated roof-facing angled sign so the player reads it from afar!
  addSignBoard(
    g,
    b.shortName,
    b.accentHex,
    anisotropy,
    0,
    topY + (b.id === 'bblock' ? 7.8 : 2.3),
    b.d / 2 * 0.15,
    0,
    7.8,
    track,
  );

  return g;
}

function buildStudentCharacter(
  shadowTex: THREE.Texture,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): BuiltStudent {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const defaultOutfit = PLAYER_OUTFIT_MAP[DEFAULT_PLAYER_PROFILE.outfitId];
  const torsoMat = track(
    new THREE.MeshStandardMaterial({ color: defaultOutfit.topColor, roughness: 0.56 }),
  );
  const pantMat = track(
    new THREE.MeshStandardMaterial({ color: defaultOutfit.bottomColor, roughness: 0.8 }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({ color: defaultOutfit.shoeColor, roughness: 0.45 }),
  );
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xebb989, roughness: 0.65 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x24160f, roughness: 0.85 }));
  const accentMat = track(
    new THREE.MeshStandardMaterial({ color: defaultOutfit.accentColor, roughness: 0.55 }),
  );

  // Articulated legs + sneakers
  const legGeo = track(new THREE.BoxGeometry(0.32, 0.72, 0.34));
  const shoeGeo = track(new THREE.BoxGeometry(0.35, 0.22, 0.54));

  const leftLeg = new THREE.Mesh(legGeo, pantMat);
  leftLeg.position.set(-0.22, 0.45, 0);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.34, 0.09);
  leftLeg.add(leftShoe);

  const rightLeg = new THREE.Mesh(legGeo, pantMat);
  rightLeg.position.set(0.22, 0.45, 0);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.34, 0.09);
  rightLeg.add(rightShoe);

  // Main torso + accent front pocket/strip
  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.92, 0.52)), torsoMat);
  torso.position.y = 1.24;
  torso.castShadow = !isSoftwareGl;

  // Optional flared kurta / skirt overlay for girl customization
  const girlSkirt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.41, 0.54, 0.64, 14)),
    torsoMat,
  );
  girlSkirt.position.y = 0.76;
  girlSkirt.castShadow = !isSoftwareGl;
  girlSkirt.visible = false;

  // Optional draped dupatta scarf for girl + kurta look
  const dupatta = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.96, 0.58)), accentMat);
  dupatta.position.set(-0.28, 1.24, 0.02);
  dupatta.rotation.z = 0.25;
  dupatta.visible = false;

  // Backpack
  const bag = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.74, 0.3)), accentMat);
  bag.position.set(0, 1.24, -0.37);
  bag.castShadow = !isSoftwareGl;

  // Arms
  const armGeo = track(new THREE.BoxGeometry(0.24, 0.7, 0.26));
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.56, 1.24, 0);
  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.56, 1.24, 0);

  // Head + customizable hair styles + eyes
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 16, 14)), skinMat);
  head.position.y = 2.08;
  head.castShadow = !isSoftwareGl;

  const boyHair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.44, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat,
  );
  boyHair.position.set(0, 2.12, -0.02);

  // Girl hair: top crown + flowing shoulder hair + tied ponytail + hair clip
  const girlHairGroup = new THREE.Group();
  const gCrown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65)),
    hairMat,
  );
  gCrown.position.set(0, 2.12, -0.02);
  const gBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.62, 0.28)), hairMat);
  gBack.position.set(0, 1.82, -0.3);
  const gTail = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.58, 10)), hairMat);
  gTail.rotation.x = 2.6;
  gTail.position.set(0, 1.78, -0.52);
  const gClip = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.1, 0.12)), accentMat);
  gClip.position.set(0, 2.02, -0.45);
  girlHairGroup.add(gCrown, gBack, gTail, gClip);
  girlHairGroup.visible = false;

  const eyeMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const eyeGeo = track(new THREE.SphereGeometry(0.055, 8, 8));
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.14, 2.08, 0.37);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.14, 2.08, 0.37);

  body.add(
    leftLeg,
    rightLeg,
    torso,
    girlSkirt,
    dupatta,
    bag,
    leftArm,
    rightArm,
    head,
    boyHair,
    girlHairGroup,
    eyeL,
    eyeR,
  );

  // Floating player nameplate sprite above head
  const nameTex = createNameplateTexture(
    DEFAULT_PLAYER_PROFILE.name,
    'rgba(255, 255, 255, 0.96)',
    '#0284C7',
    '#0F172A',
  );
  const nameSpriteMat = track(
    new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthWrite: false }),
  );
  const nameSprite = new THREE.Sprite(nameSpriteMat);
  nameSprite.position.set(0, 3.02, 0);
  nameSprite.scale.set(2.8, 0.7, 1);
  root.add(nameSprite);

  // Ground contact shadow plane
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.1, 2.1)),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.09;
  root.add(shadow);

  // Floating 3D compass arrow hovering near feet pointing toward nearest task
  const compass = new THREE.Group();
  const arrowShape = new THREE.ConeGeometry(0.42, 1.15, 4);
  arrowShape.rotateX(Math.PI / 2);
  const arrowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    }),
  );
  const arrowMesh = new THREE.Mesh(track(arrowShape), arrowMat);
  arrowMesh.position.set(0, 0.55, 2.2);
  compass.add(arrowMesh);
  root.add(compass);

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    shadow,
    compass,
    nameSprite,
    nameTex,
    torsoMat,
    accentMat,
    pantMat,
    shoeMat,
    boyHair,
    girlHairGroup,
    girlSkirt,
    dupatta,
    bag,
  };
}

export function applyPlayerCustomization(
  student: BuiltStudent,
  profile: PlayerCustomization,
): void {
  const outfit = PLAYER_OUTFIT_MAP[profile.outfitId] ?? PLAYER_OUTFIT_MAP.varsity;
  const isGirl = profile.gender === 'girl';

  student.torsoMat.color.setHex(outfit.topColor);
  student.accentMat.color.setHex(outfit.accentColor);
  student.pantMat.color.setHex(outfit.bottomColor);
  student.shoeMat.color.setHex(outfit.shoeColor);

  student.boyHair.visible = !isGirl;
  student.girlHairGroup.visible = isGirl;
  student.girlSkirt.visible = isGirl && (outfit.style === 'kurta' || outfit.style === 'blazer');
  student.dupatta.visible = isGirl && outfit.style === 'kurta';
  student.bag.visible = outfit.style !== 'kurta' || !isGirl;

  // Refresh floating head nameplate texture cleanly
  const safeName = (profile.name || 'Student').trim().slice(0, 18) || 'Student';
  const newTex = createNameplateTexture(
    safeName,
    'rgba(255, 255, 255, 0.96)',
    outfit.topHex,
    '#0F172A',
  );
  const oldTex = student.nameTex;
  student.nameTex = newTex;
  student.nameSprite.material.map = newTex;
  student.nameSprite.material.needsUpdate = true;
  oldTex.dispose();
}

/** Build a flat ground fan mesh pointing along +Z for Principal Rama Madam's vision cone */
export function buildVisionConeGeometry(halfAngleRad: number): THREE.BufferGeometry {
  const segments = 20;
  const geo = new THREE.BufferGeometry();
  const vertices: number[] = [0, 0, 0];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const a = -halfAngleRad + (i / segments) * (halfAngleRad * 2);
    vertices.push(Math.sin(a), 0, Math.cos(a));
  }
  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildPrincipalCharacter(
  shadowTex: THREE.Texture,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): BuiltPrincipal {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(1.08);
  root.add(body);

  // Authentic royal silk maroon saree + gleaming golden zari border!
  const sareeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x881337,
      roughness: 0.42,
      metalness: 0.14,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const sareeFoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.46, metalness: 0.1 }),
  );
  const zariGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.72 }),
  );
  const blouseMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6b102d, roughness: 0.55, metalness: 0.08 }),
  );
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xdca574, roughness: 0.65 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.85 }));
  const glassesMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.65 }),
  );
  const browMat = track(new THREE.MeshBasicMaterial({ color: 0x111827 }));

  // Distinctive sporty running sneakers peeking clearly under the saree hem!
  const legSkinGeo = track(new THREE.BoxGeometry(0.24, 0.32, 0.24));
  const shoeUpperMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.05 }),
  );
  const shoeStripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35, metalness: 0.1 }),
  );
  const shoeSoleMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.62, metalness: 0.0 }),
  );

  const makeSportShoeLeg = (lx: number): THREE.Mesh => {
    const leg = new THREE.Mesh(legSkinGeo, skinMat);
    leg.position.set(lx, 0.36, 0);
    // Athletic sneaker upper (bright white)
    const upper = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.2, 0.58)), shoeUpperMat);
    upper.position.set(0, -0.18, 0.14);
    upper.castShadow = !isSoftwareGl;
    // Chunky sporty rubber sole (vibrant red accent)
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.09, 0.64)), shoeSoleMat);
    sole.position.set(0, -0.3, 0.15);
    // Cyan athletic racing stripe on both sides
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.37, 0.06, 0.3)), shoeStripeMat);
    stripe.position.set(0, -0.18, 0.16);
    leg.add(upper, sole, stripe);
    return leg;
  };

  const leftLeg = makeSportShoeLeg(-0.2);
  const rightLeg = makeSportShoeLeg(0.2);

  // Saree pleated lower drape (raised slightly so sports shoes remain vividly visible!)
  const skirt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.38, 0.56, 0.9, 16)),
    sareeMat,
  );
  skirt.position.y = 0.72;
  skirt.castShadow = !isSoftwareGl;

  // Front pleated saree folds
  const pleats = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.88, 0.12)), sareeFoldMat);
  pleats.position.set(0, 0.72, 0.44);

  // Gleaming golden zari border along saree bottom hem
  const hemBorder = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.555, 0.58, 0.11, 16)),
    zariGoldMat,
  );
  hemBorder.position.y = 0.31;

  // Fitted maroon blouse torso + golden waistband trim
  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.66, 0.46)), blouseMat);
  torso.position.y = 1.44;
  torso.castShadow = !isSoftwareGl;

  const waistBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.1, 0.52)), zariGoldMat);
  waistBand.position.y = 1.15;

  // Draped saree pallu crossing diagonally over left shoulder and down the back
  const palluFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.98, 0.09)), sareeMat);
  palluFront.position.set(-0.18, 1.46, 0.25);
  palluFront.rotation.z = -0.34;
  const palluTrimF = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.98, 0.1)), zariGoldMat);
  palluTrimF.position.set(-0.04, 1.46, 0.26);
  palluTrimF.rotation.z = -0.34;

  const palluBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 1.12, 0.09)), sareeMat);
  palluBack.position.set(-0.22, 1.24, -0.27);
  palluBack.rotation.x = 0.12;
  const palluTrimB = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.12, 0.1)), zariGoldMat);
  palluTrimB.position.set(-0.22, 0.72, -0.34);

  // Arms with golden bangles
  const armGeo = track(new THREE.BoxGeometry(0.21, 0.62, 0.22));
  const sleeveGeo = track(new THREE.BoxGeometry(0.24, 0.24, 0.24));
  const bangleGeo = track(new THREE.TorusGeometry(0.11, 0.025, 6, 12));

  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.49, 1.4, 0);
  const leftSleeve = new THREE.Mesh(sleeveGeo, blouseMat);
  leftSleeve.position.y = 0.2;
  const leftBangle = new THREE.Mesh(bangleGeo, zariGoldMat);
  leftBangle.rotation.x = Math.PI / 2;
  leftBangle.position.y = -0.22;
  // Attendance clipboard in left hand
  const board = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, 0.46, 0.36)),
    track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })),
  );
  board.position.set(-0.1, -0.28, 0.18);
  const paper = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.09, 0.36, 0.26)),
    track(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 })),
  );
  paper.position.set(-0.1, -0.28, 0.18);
  leftArm.add(leftSleeve, leftBangle, board, paper);

  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.set(0.49, 1.4, 0);
  const rightSleeve = new THREE.Mesh(sleeveGeo, blouseMat);
  rightSleeve.position.y = 0.2;
  const rightBangle = new THREE.Mesh(bangleGeo, zariGoldMat);
  rightBangle.rotation.x = Math.PI / 2;
  rightBangle.position.y = -0.22;
  rightArm.add(rightSleeve, rightBangle);

  // Head + hair bun + gajra ring + bindi + glasses + articulated angry eyebrows
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.39, 16, 14)), skinMat);
  head.position.y = 2.12;
  head.castShadow = !isSoftwareGl;

  const hairCrown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.41, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)),
    hairMat,
  );
  hairCrown.position.set(0, 2.16, -0.02);

  const hairBun = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), hairMat);
  hairBun.position.set(0, 2.08, -0.44);
  const gajra = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.18, 0.045, 6, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })),
  );
  gajra.position.set(0, 2.08, -0.35);

  const bindi = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.04, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xdc2626 })),
  );
  bindi.position.set(0, 2.2, 0.37);

  // Eyes + spectacles
  const eyeGeo = track(new THREE.SphereGeometry(0.045, 8, 8));
  const eyeL = new THREE.Mesh(eyeGeo, browMat);
  eyeL.position.set(-0.13, 2.11, 0.35);
  const eyeR = new THREE.Mesh(eyeGeo, browMat);
  eyeR.position.set(0.13, 2.11, 0.35);

  const lensGeo = track(new THREE.BoxGeometry(0.18, 0.1, 0.04));
  const lensL = new THREE.Mesh(lensGeo, glassesMat);
  lensL.position.set(-0.13, 2.11, 0.39);
  const lensR = new THREE.Mesh(lensGeo, glassesMat);
  lensR.position.set(0.13, 2.11, 0.39);
  const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.03, 0.04)), glassesMat);
  bridge.position.set(0, 2.12, 0.39);

  // Articulated angry eyebrows (tilted steeply when Rama Madam gets angry!)
  const browGeo = track(new THREE.BoxGeometry(0.17, 0.035, 0.045));
  const browL = new THREE.Mesh(browGeo, browMat);
  browL.position.set(-0.13, 2.2, 0.38);
  const browR = new THREE.Mesh(browGeo, browMat);
  browR.position.set(0.13, 2.2, 0.38);

  body.add(
    leftLeg,
    rightLeg,
    skirt,
    pleats,
    hemBorder,
    torso,
    waistBand,
    palluFront,
    palluTrimF,
    palluBack,
    palluTrimB,
    leftArm,
    rightArm,
    head,
    hairCrown,
    hairBun,
    gajra,
    bindi,
    eyeL,
    eyeR,
    lensL,
    lensR,
    bridge,
    browL,
    browR,
  );

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.3, 2.3)),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.8,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.09;
  root.add(shadow);

  // Anger aura ring under Rama Madam's feet
  const auraMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const angerRing = new THREE.Mesh(track(new THREE.RingGeometry(0.95, 1.38, 28)), auraMat);
  angerRing.rotation.x = -Math.PI / 2;
  angerRing.position.y = 0.12;
  root.add(angerRing);

  // Forward ground vision cone (scaled/replaced per difficulty)
  const initialHalfAngle = THREE.MathUtils.degToRad(45);
  const visionConeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const visionCone = new THREE.Mesh(
    track(buildVisionConeGeometry(initialHalfAngle)),
    visionConeMat,
  );
  visionCone.position.y = 0.11;
  root.add(visionCone);

  // Floating "Rama Madam" nameplate textures (cached for calm / annoyed / furious states)
  const nameTextures = {
    calm: track(
      createNameplateTexture('Rama Madam', 'rgba(255, 251, 235, 0.96)', '#D97706', '#78350F', 'Principal'),
    ),
    annoyed: track(
      createNameplateTexture('Rama Madam', 'rgba(255, 247, 237, 0.97)', '#EA580C', '#7C2D12', 'Watch Out!'),
    ),
    furious: track(
      createNameplateTexture('Rama Madam', 'rgba(254, 242, 242, 0.98)', '#DC2626', '#7F1D1D', 'FURIOUS!'),
    ),
  };
  const nameSpriteMat = track(
    new THREE.SpriteMaterial({
      map: nameTextures.calm,
      transparent: true,
      depthWrite: false,
    }),
  );
  const nameSprite = new THREE.Sprite(nameSpriteMat);
  nameSprite.position.set(0, 3.42, 0);
  nameSprite.scale.set(3.5, 0.88, 1);
  root.add(nameSprite);

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    shadow,
    browL,
    browR,
    angerRing,
    visionCone,
    visionConeMat,
    visionConeHalfAngle: initialHalfAngle,
    nameSprite,
    nameTextures,
    sareeMat,
    auraMat,
  };
}

function buildCampusNpcs(
  specs: NpcSpec[],
  shadowTex: THREE.Texture,
  scene: THREE.Scene,
  track: <T extends { dispose: () => void }>(item: T) => T,
  isSoftwareGl: boolean,
): BuiltNpc[] {
  // Shared reusable geometries keep memory light across all 23 campus characters
  const legGeo = track(new THREE.BoxGeometry(0.28, 0.7, 0.3));
  const shoeGeo = track(new THREE.BoxGeometry(0.3, 0.18, 0.46));
  const torsoGeo = track(new THREE.BoxGeometry(0.8, 0.9, 0.48));
  const bagGeo = track(new THREE.BoxGeometry(0.6, 0.68, 0.28));
  const shirtStripGeo = track(new THREE.BoxGeometry(0.28, 0.56, 0.08));
  const tieGeo = track(new THREE.BoxGeometry(0.11, 0.44, 0.09));
  const armGeo = track(new THREE.BoxGeometry(0.22, 0.66, 0.24));
  const briefcaseGeo = track(new THREE.BoxGeometry(0.14, 0.42, 0.56));
  const handleGeo = track(new THREE.BoxGeometry(0.08, 0.12, 0.24));
  const headGeo = track(new THREE.SphereGeometry(0.39, 12, 10));
  const hairGeo = track(new THREE.SphereGeometry(0.41, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const eyeGeo = track(new THREE.SphereGeometry(0.05, 6, 6));
  const lensGeo = track(new THREE.BoxGeometry(0.18, 0.1, 0.05));
  const bridgeGeo = track(new THREE.BoxGeometry(0.12, 0.03, 0.05));
  const shadowGeo = track(new THREE.PlaneGeometry(1.9, 1.9));

  // Shared materials
  const pantDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 }));
  const pantSlateMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.84 }));
  const whiteShirtMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }));
  const sneakerMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }));
  const leatherShoeMat = track(new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.55 }));
  const briefcaseMat = track(new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.5 }));
  const hairDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1f1410, roughness: 0.85 }));
  const hairGrayMat = track(new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.82 }));
  const eyeMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const glassesMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 }));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    }),
  );

  const npcs: BuiltNpc[] = [];

  specs.forEach((spec, idx) => {
    const isProf = spec.role === 'professor';
    const root = new THREE.Group();
    const body = new THREE.Group();
    const scale = isProf ? 1.06 : 0.94 + (idx % 3) * 0.04;
    body.scale.setScalar(scale);
    root.add(body);

    const primaryMat = track(
      new THREE.MeshStandardMaterial({ color: spec.primaryColor, roughness: isProf ? 0.62 : 0.58 }),
    );
    const secondaryMat = track(
      new THREE.MeshStandardMaterial({ color: spec.secondaryColor, roughness: 0.56 }),
    );
    const skinMat = track(
      new THREE.MeshStandardMaterial({ color: spec.skinColor, roughness: 0.68 }),
    );

    const pantMat = isProf ? pantDarkMat : idx % 2 === 0 ? pantDarkMat : pantSlateMat;
    const shoeMat = isProf ? leatherShoeMat : sneakerMat;

    const leftLeg = new THREE.Mesh(legGeo, pantMat);
    leftLeg.position.set(-0.2, 0.43, 0);
    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(0, -0.34, 0.07);
    leftLeg.add(leftShoe);

    const rightLeg = new THREE.Mesh(legGeo, pantMat);
    rightLeg.position.set(0.2, 0.43, 0);
    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.position.set(0, -0.34, 0.07);
    rightLeg.add(rightShoe);

    const torso = new THREE.Mesh(torsoGeo, primaryMat);
    torso.position.y = 1.2;
    torso.castShadow = !isSoftwareGl;

    const leftArm = new THREE.Mesh(armGeo, primaryMat);
    leftArm.position.set(-0.52, 1.2, 0);
    const rightArm = new THREE.Mesh(armGeo, primaryMat);
    rightArm.position.set(0.52, 1.2, 0);

    if (isProf) {
      // Crisp collared shirt strip + tie/scarf accent + leather briefcase
      const shirt = new THREE.Mesh(shirtStripGeo, whiteShirtMat);
      shirt.position.set(0, 1.32, 0.23);
      const tie = new THREE.Mesh(tieGeo, secondaryMat);
      tie.position.set(0, 1.26, 0.25);
      const caseBody = new THREE.Mesh(briefcaseGeo, briefcaseMat);
      caseBody.position.set(0.11, -0.46, 0.02);
      const caseHandle = new THREE.Mesh(handleGeo, glassesMat);
      caseHandle.position.set(0.11, -0.22, 0.02);
      rightArm.add(caseBody, caseHandle);
      body.add(shirt, tie);
    } else {
      // Student backpack
      const bag = new THREE.Mesh(bagGeo, secondaryMat);
      bag.position.set(0, 1.2, -0.34);
      bag.castShadow = !isSoftwareGl;
      body.add(bag);
    }

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.98;
    head.castShadow = !isSoftwareGl;

    const hair = new THREE.Mesh(hairGeo, isProf && idx % 2 === 0 ? hairGrayMat : hairDarkMat);
    hair.position.set(0, 2.02, -0.02);

    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.13, 1.98, 0.34);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.13, 1.98, 0.34);

    if (isProf) {
      // Classic professor spectacles
      const specL = new THREE.Mesh(lensGeo, glassesMat);
      specL.position.set(-0.13, 1.98, 0.39);
      const specR = new THREE.Mesh(lensGeo, glassesMat);
      specR.position.set(0.13, 1.98, 0.39);
      const bridge = new THREE.Mesh(bridgeGeo, glassesMat);
      bridge.position.set(0, 1.99, 0.39);
      body.add(specL, specR, bridge);
    }

    body.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, hair, eyeL, eyeR);

    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.09;
    root.add(shadow);

    const startPt = spec.waypoints[spec.startIndex];
    let nextIdx = spec.startIndex + spec.direction;
    let direction: 1 | -1 = spec.direction;
    if (nextIdx >= spec.waypoints.length) {
      nextIdx = Math.max(0, spec.waypoints.length - 2);
      direction = -1;
    } else if (nextIdx < 0) {
      nextIdx = Math.min(spec.waypoints.length - 1, 1);
      direction = 1;
    }
    const nextPt = spec.waypoints[nextIdx];
    const facingAngle = Math.atan2(nextPt[0] - startPt[0], nextPt[1] - startPt[1]);

    root.position.set(startPt[0], 0, startPt[1]);
    body.rotation.y = facingAngle;
    scene.add(root);

    npcs.push({
      root,
      body,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      shadow,
      role: spec.role,
      waypoints: spec.waypoints,
      speed: spec.speed,
      targetIdx: nextIdx,
      direction,
      x: startPt[0],
      z: startPt[1],
      facingAngle,
      walkPhase: idx * 0.9,
    });
  });

  return npcs;
}

export function createTaskBeacon(
  id: string,
  x: number,
  z: number,
  hexColor: string,
  isFinal: boolean,
): BuiltTaskBeacon {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const matColor = new THREE.Color(hexColor);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 2.15, 28),
    new THREE.MeshBasicMaterial({
      color: matColor,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(isFinal ? 1.05 : 0.78, 0),
    new THREE.MeshStandardMaterial({
      color: matColor,
      emissive: matColor,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.35,
    }),
  );
  crystal.position.y = 2.6;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 1.35, 10, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: matColor,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.position.y = 5.0;

  group.add(ring, crystal, beam);
  return { id, group, ring, crystal, beam, matColor };
}
