import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  applyPlayerCustomization,
  buildHansrajCampus,
  buildVisionConeGeometry,
  createTaskBeacon,
  type BuiltCampusAssets,
  type BuiltTaskBeacon,
} from './campusBuilder';
import { HANSRAJ_BUILDINGS, HANSRAJ_TREES } from './campusData';
import {
  DEFAULT_PLAYER_PROFILE,
  DIFFICULTIES,
  GAME_CONFIG,
  PLAYER_OUTFIT_MAP,
  PLAYER_PROFILE_STORAGE_KEY,
  type DifficultyId,
  type PlayerGender,
  type PlayerOutfitId,
} from './config';
import { HANSRAJ_LEVELS, resolveLevelTasks } from './levels';
import { GameAudio } from './sound';
import type {
  ActiveMiniTaskSnapshot,
  CameraMode,
  CaughtPoseSnapshot,
  DirectionVector,
  GamePhase,
  HudSnapshot,
  LoseReason,
  MinimapState,
  PlacedTask3D,
  PlayerCustomization,
  PrincipalAnger,
  ToastNotice,
} from './types';

// Reusable scratch math objects (zero GC allocations per frame)
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _colorTmp = new THREE.Color();

const CAUGHT_LINE_SPEAKERS: Array<'principal' | 'student'> = [
  'principal',
  'student',
  'principal',
  'student',
  'principal',
  'student',
];
const CAUGHT_STAGE_X = 0;
const CAUGHT_STAGE_Z = 26.5;

interface ConfettiParticle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  vrx: number;
  vry: number;
  age: number;
  life: number;
}

interface SolidBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface SolidCircle2D {
  x: number;
  z: number;
  r: number;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class HansrajEngine3D {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onMinimapUpdate: (state: MinimapState) => void;
  private onCaughtPose?: (pose: CaughtPoseSnapshot) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmremEnv: THREE.WebGLRenderTarget;
  private assets: BuiltCampusAssets;
  private audio = new GameAudio();

  private solidBoxes: SolidBox2D[] = [];
  private solidCircles: SolidCircle2D[] = [];
  private beacons: BuiltTaskBeacon[] = [];
  private beaconGroup = new THREE.Group();
  private confettiParticles: ConfettiParticle3D[] = [];
  private confettiGeo = new THREE.BoxGeometry(0.45, 0.08, 0.28);

  private frameId = 0;
  private usingTimeout = false;
  private lastPerf = 0;
  private elapsed = 0;
  private destroyed = false;

  // Game state
  private phase: GamePhase = 'start';
  private loseReason: LoseReason = null;
  private difficulty: DifficultyId = 'normal';
  private levelIndex = 0;
  private currentTasks: PlacedTask3D[] = [];
  private completedTasks = new Set<string>();
  private activeMiniTask: ActiveMiniTaskSnapshot | null = null;
  private miniTaskSeq = 1;
  private toast: ToastNotice | null = null;
  private toastSeq = 1;
  private toastTimer = 0;

  private initialTimeSeconds = 85;
  private timeRemaining = 85;
  private lastWholeSecond = 85;
  private baseScore = 0;
  private timeBonus = 0;
  private secondsLeftOnWin = 0;
  private totalCampaignScore = 0;
  private cameraMode: CameraMode = 'chase';
  private playerProfile: PlayerCustomization = { ...DEFAULT_PLAYER_PROFILE };

  // Principal "Rama Madam" AI state
  private principalX = -24;
  private principalZ = 2.5;
  private principalFacing = Math.PI / 2;
  private principalWaypointIdx = 1;
  private principalWalkPhase = 0;
  private principalAnger: PrincipalAnger = 'calm';
  private principalChasing = false;
  private principalLoseSightTimer = 0;
  private principalAlertPct = 0;
  private principalLastSightRange = 16.5;
  private principalLastHalfAngleRad = Math.PI / 4;
  private principalSpotToastCooldown = 0;
  private dynamicVisionConeGeo: THREE.BufferGeometry | null = null;
  private caughtElapsed = 0;

  // Camera orbit & zoom controls
  private camYaw = 0; // 0 looks straight North (-Z) from Gate 1 toward LP
  private camPitch = 0.36; // Pitch radians (mode-dependent clamped range)
  private chaseZoom = 12.8;
  private overviewZoom = 56;
  private isDraggingCamera = false;
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Player kinematics
  private playerX: number = GAME_CONFIG.playerSpawnX;
  private playerZ: number = GAME_CONFIG.playerSpawnZ;
  private facingAngle = Math.PI; // Facing North (-Z) from Gate 1 toward LP!
  private walkPhase = 0;
  private isMoving = false;
  private currentLookAt = new THREE.Vector3(0, 1.5, 22);
  private cancelCooldown = 0;
  private lockedCooldown = 0;
  private minimapAccum = 0;

  // Input state
  private pressedKeys = new Set<string>();
  private virtualInput: DirectionVector = { x: 0, y: 0 };

  // Bound event listeners
  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onWheelBound: (e: WheelEvent) => void;
  private onContextMenuBound: (e: MouseEvent) => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onMinimapUpdate: (state: MinimapState) => void,
    onCaughtPose?: (pose: CaughtPoseSnapshot) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onMinimapUpdate = onMinimapUpdate;
    this.onCaughtPose = onCaughtPose;
    this.isSoftwareGl = detectSoftwareGl();

    // Renderer configured per modern Three.js standards
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Scene & bright Delhi sunny morning sky + matching fog
    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xcce8fb);
    this.scene.background = skyColor;
    this.scene.fog = new THREE.Fog(0xcce8fb, 70, 195);

    // Procedural RoomEnvironment for crisp metallic/glass PBR highlights
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremEnv = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.pmremEnv.texture;
    pmrem.dispose();

    // Warm/cool outdoor daylight rig
    const hemi = new THREE.HemisphereLight(0xbbe1fa, 0x5c7f47, 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
    sun.position.set(48, 72, 46);
    if (!this.isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -82;
      sun.shadow.camera.right = 82;
      sun.shadow.camera.top = 70;
      sun.shadow.camera.bottom = -70;
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 200;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.03;
    }
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xa5d8ff, 0.48);
    fill.position.set(-42, 28, -36);
    this.scene.add(fill);

    // Camera
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.35, 320);
    this.camera.position.set(0, 34, 62);
    this.camera.lookAt(0, 2, 10);

    // Build authentic 3D Hansraj College campus!
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.assets = buildHansrajCampus(this.scene, maxAniso, this.isSoftwareGl);
    this.scene.add(this.beaconGroup);

    // Load saved player customization profile (name, gender, outfit) & apply live
    this.playerProfile = this.loadPlayerProfile();
    applyPlayerCustomization(this.assets.player, this.playerProfile);

    // Build collision primitives
    for (const b of HANSRAJ_BUILDINGS) {
      if (!b.solid) continue;
      this.solidBoxes.push({
        minX: b.x - b.w / 2 - 0.5,
        maxX: b.x + b.w / 2 + 0.5,
        minZ: b.z - b.d / 2 - 0.5,
        maxZ: b.z + b.d / 2 + 0.5,
      });
    }
    // Lovers Point central fountain planter collision
    this.solidCircles.push({ x: 0, z: 10, r: 3.45 });
    for (const t of HANSRAJ_TREES) {
      this.solidCircles.push({ x: t.x, z: t.z, r: t.solidRadius });
    }

    // Load initial level beacons & Rama Madam patrol for live preview behind Start Screen
    this.loadLevelBeacons(0);
    this.resetPrincipalForLevel();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.onResizeBound = this.handleResize.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onBlurBound = this.handleBlur.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
    };
    this.onContextRestoredBound = () => {
      this.scheduleNextTick();
    };
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onWheelBound = this.handleWheel.bind(this);
    this.onContextMenuBound = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound, { passive: false });
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);
    canvas.addEventListener('pointerdown', this.onPointerDownBound);
    canvas.addEventListener('pointermove', this.onPointerMoveBound);
    canvas.addEventListener('pointerup', this.onPointerUpBound);
    canvas.addEventListener('pointercancel', this.onPointerUpBound);
    canvas.addEventListener('wheel', this.onWheelBound, { passive: false });
    canvas.addEventListener('contextmenu', this.onContextMenuBound);

    this.emitHud();
    this.emitMinimap();
    this.lastPerf = performance.now();
    this.tick();
  }

  private loadLevelBeacons(levelIdx: number): void {
    // Dispose existing beacons cleanly
    for (const b of this.beacons) {
      this.beaconGroup.remove(b.group);
      b.ring.geometry.dispose();
      (b.ring.material as THREE.Material).dispose();
      b.crystal.geometry.dispose();
      (b.crystal.material as THREE.Material).dispose();
      b.beam.geometry.dispose();
      (b.beam.material as THREE.Material).dispose();
    }
    this.beacons = [];

    const level = HANSRAJ_LEVELS[levelIdx];
    this.currentTasks = resolveLevelTasks(level);
    for (const t of this.currentTasks) {
      const beacon = createTaskBeacon(t.id, t.x, t.z, t.accentColor, Boolean(t.requiresOthers));
      this.beaconGroup.add(beacon.group);
      this.beacons.push(beacon);
    }
  }

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    if (code === 'Escape' && this.activeMiniTask) {
      e.preventDefault();
      this.cancelActiveMiniTask();
      return;
    }
    if (code === 'KeyC' && this.phase === 'playing' && !this.activeMiniTask) {
      this.toggleCameraMode();
      return;
    }
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }
    if (
      !this.activeMiniTask &&
      (code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD')
    ) {
      this.pressedKeys.add(code);
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.pressedKeys.delete(e.code);
  }

  private handleBlur(): void {
    this.pressedKeys.clear();
    this.virtualInput = { x: 0, y: 0 };
    this.isDraggingCamera = false;
    this.activePointerId = null;
    this.renderer.domElement.style.cursor = this.phase === 'playing' ? 'grab' : 'default';
  }

  private handlePointerDown(e: PointerEvent): void {
    if (this.phase !== 'playing' || this.activeMiniTask) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    this.isDraggingCamera = true;
    this.activePointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor = 'grabbing';
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture failures on synthetic events
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.isDraggingCamera || e.pointerId !== this.activePointerId) return;
    if (this.phase !== 'playing' || this.activeMiniTask) return;

    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    const sensitivity = this.cameraMode === 'first' ? 0.0052 : 0.0062;
    this.camYaw -= dx * sensitivity;

    if (this.cameraMode === 'first') {
      // Natural look-up when dragging up
      this.camPitch = Math.max(-0.55, Math.min(0.68, this.camPitch - dy * sensitivity * 0.85));
    } else if (this.cameraMode === 'overview') {
      this.camPitch = Math.max(0.52, Math.min(1.36, this.camPitch + dy * sensitivity * 0.75));
    } else {
      // Professional 3rd-person orbit pitch range
      this.camPitch = Math.max(0.1, Math.min(1.02, this.camPitch + dy * sensitivity * 0.82));
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;
    this.isDraggingCamera = false;
    this.activePointerId = null;
    this.renderer.domElement.style.cursor =
      this.phase === 'playing' && !this.activeMiniTask ? 'grab' : 'default';
    try {
      this.renderer.domElement.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release failures
    }
  }

  private handleWheel(e: WheelEvent): void {
    if (this.phase !== 'playing' || this.activeMiniTask) return;
    e.preventDefault();
    const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.032;
    if (this.cameraMode === 'chase') {
      this.chaseZoom = Math.max(6.2, Math.min(30, this.chaseZoom + delta));
    } else if (this.cameraMode === 'overview') {
      this.overviewZoom = Math.max(32, Math.min(86, this.overviewZoom + delta * 1.45));
    }
  }

  public setVirtualInput(dir: DirectionVector): void {
    this.virtualInput = this.activeMiniTask ? { x: 0, y: 0 } : dir;
  }

  public toggleCameraMode(): void {
    if (this.cameraMode === 'chase') {
      this.cameraMode = 'first';
      this.camPitch = 0.0;
    } else if (this.cameraMode === 'first') {
      this.cameraMode = 'overview';
      this.camPitch = 0.96;
    } else {
      this.cameraMode = 'chase';
      this.camPitch = 0.36;
    }
    this.applyCameraFovAndVisibility();
    this.emitHud();
  }

  private applyCameraFovAndVisibility(): void {
    const targetFov = this.cameraMode === 'first' ? 56 : 48;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
    const hideSelf = this.phase === 'playing' && this.cameraMode === 'first';
    this.assets.player.body.visible = !hideSelf;
    this.assets.player.shadow.visible = !hideSelf;
    this.assets.player.nameSprite.visible = !hideSelf;
    if (hideSelf) {
      this.assets.player.compass.visible = false;
    }
  }

  private loadPlayerProfile(): PlayerCustomization {
    try {
      const raw = window.localStorage.getItem(PLAYER_PROFILE_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PLAYER_PROFILE };
      const parsed = JSON.parse(raw) as Partial<PlayerCustomization>;
      const gender: PlayerGender = parsed.gender === 'girl' ? 'girl' : 'boy';
      const outfitId: PlayerOutfitId =
        parsed.outfitId && parsed.outfitId in PLAYER_OUTFIT_MAP
          ? parsed.outfitId
          : DEFAULT_PLAYER_PROFILE.outfitId;
      const name =
        typeof parsed.name === 'string'
          ? parsed.name.trim().slice(0, 18) || DEFAULT_PLAYER_PROFILE.name
          : DEFAULT_PLAYER_PROFILE.name;
      return { name, gender, outfitId };
    } catch {
      return { ...DEFAULT_PLAYER_PROFILE };
    }
  }

  public setPlayerProfile(profile: PlayerCustomization): void {
    const clean: PlayerCustomization = {
      name: (profile.name || 'Student').trim().slice(0, 18) || 'Student',
      gender: profile.gender === 'girl' ? 'girl' : 'boy',
      outfitId: profile.outfitId in PLAYER_OUTFIT_MAP ? profile.outfitId : 'varsity',
    };
    this.playerProfile = clean;
    try {
      window.localStorage.setItem(PLAYER_PROFILE_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    applyPlayerCustomization(this.assets.player, clean);
    this.emitHud();
  }

  private resetPrincipalForLevel(): void {
    const level = HANSRAJ_LEVELS[this.levelIndex];
    const diff = DIFFICULTIES[this.difficulty].principal;
    const pts = level.principal.waypoints;
    const startPt = pts[0] ?? [-24, 2.5];
    const nextPt = pts[1] ?? [0, 2.5];

    this.principalX = startPt[0];
    this.principalZ = startPt[1];
    this.principalWaypointIdx = Math.min(1, pts.length - 1);
    this.principalFacing = Math.atan2(nextPt[0] - startPt[0], nextPt[1] - startPt[1]);
    this.principalWalkPhase = 0;
    this.principalAnger = 'calm';
    this.principalChasing = false;
    this.principalLoseSightTimer = 0;
    this.principalAlertPct = 0;
    this.principalSpotToastCooldown = 0;

    const sightRange = diff.sightRange + level.principal.sightBonus;
    const halfAngleRad = THREE.MathUtils.degToRad(diff.sightHalfAngleDeg);
    this.principalLastSightRange = sightRange;
    this.principalLastHalfAngleRad = halfAngleRad;

    const p = this.assets.principal;
    if (Math.abs(p.visionConeHalfAngle - halfAngleRad) > 0.01) {
      const nextGeo = buildVisionConeGeometry(halfAngleRad);
      p.visionCone.geometry = nextGeo;
      if (this.dynamicVisionConeGeo) {
        this.dynamicVisionConeGeo.dispose();
      }
      this.dynamicVisionConeGeo = nextGeo;
      p.visionConeHalfAngle = halfAngleRad;
    }

    p.root.position.set(this.principalX, 0, this.principalZ);
    p.body.rotation.set(0, this.principalFacing, 0);
    p.body.position.y = 0;
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(0, 0, 0);
    p.rightArm.rotation.set(0, 0, 0);
    p.visionCone.visible = true;
    p.visionCone.rotation.y = this.principalFacing;
    p.visionCone.scale.set(sightRange, 1, sightRange);
    p.visionConeMat.color.setHex(0xf59e0b);
    p.visionConeMat.opacity = 0.16;
    p.browL.rotation.z = 0;
    p.browR.rotation.z = 0;
    p.sareeMat.emissive.setHex(0x000000);
    p.sareeMat.emissiveIntensity = 0;
    p.auraMat.color.setHex(0xf59e0b);
    p.auraMat.opacity = 0.35;
    p.nameSprite.visible = true;
    p.nameSprite.position.set(0, 3.42, 0);
    p.nameSprite.material.map = p.nameTextures.calm;
    p.nameSprite.material.needsUpdate = true;
  }

  public toggleMuted(): void {
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public playTap(): void {
    this.audio.playTap();
  }

  public playWireSnap(): void {
    this.audio.playWireSnap();
  }

  public playCardSuccess(): void {
    this.audio.playCardSuccess();
  }

  public playSimonTone(idx: number): void {
    this.audio.playSimonTone(idx);
  }

  public playError(): void {
    this.audio.playError();
  }

  public startGame(levelIndex: number, difficulty: DifficultyId): void {
    this.levelIndex = Math.max(0, Math.min(HANSRAJ_LEVELS.length - 1, levelIndex));
    this.difficulty = difficulty;
    this.totalCampaignScore = 0;
    this.resetLevelState('playing');
    this.audio.playStart();
    this.emitHud();
  }

  public restartLevel(): void {
    this.resetLevelState('playing');
    this.audio.playStart();
    this.emitHud();
  }

  public nextLevel(): void {
    if (this.levelIndex + 1 < HANSRAJ_LEVELS.length) {
      this.levelIndex += 1;
      this.resetLevelState('playing');
      this.audio.playStart();
      this.emitHud();
    } else {
      this.startGame(0, this.difficulty);
    }
  }

  public returnToMenu(): void {
    this.totalCampaignScore = 0;
    this.resetLevelState('start');
    this.emitHud();
  }

  private resetLevelState(nextPhase: GamePhase): void {
    const level = HANSRAJ_LEVELS[this.levelIndex];
    const diff = DIFFICULTIES[this.difficulty];
    this.phase = nextPhase;
    this.loseReason = null;
    this.loadLevelBeacons(this.levelIndex);
    this.completedTasks.clear();
    this.activeMiniTask = null;
    this.toast = null;
    this.toastTimer = 0;
    this.initialTimeSeconds = Math.round(level.baseTimeSeconds * diff.timeMultiplier);
    this.timeRemaining = this.initialTimeSeconds;
    this.lastWholeSecond = this.timeRemaining;
    this.baseScore = 0;
    this.timeBonus = 0;
    this.secondsLeftOnWin = 0;
    this.playerX = GAME_CONFIG.playerSpawnX;
    this.playerZ = GAME_CONFIG.playerSpawnZ;
    this.facingAngle = Math.PI;
    this.camYaw = 0;
    this.camPitch =
      this.cameraMode === 'first' ? 0.0 : this.cameraMode === 'overview' ? 0.96 : 0.36;
    this.chaseZoom = 12.8;
    this.overviewZoom = 56;
    this.isDraggingCamera = false;
    this.activePointerId = null;
    this.isMoving = false;
    this.walkPhase = 0;
    this.caughtElapsed = 0;
    this.cancelCooldown = 0;
    this.lockedCooldown = 0;
    this.pressedKeys.clear();
    this.virtualInput = { x: 0, y: 0 };

    // Fully restore student pose & limbs from any prior uthak-baithak cutscene
    const st = this.assets.player;
    st.root.position.set(this.playerX, 0, this.playerZ);
    st.body.position.set(0, 0, 0);
    st.body.rotation.set(0, this.facingAngle, 0);
    st.leftLeg.position.set(-0.22, 0.45, 0);
    st.leftLeg.rotation.set(0, 0, 0);
    st.rightLeg.position.set(0.22, 0.45, 0);
    st.rightLeg.rotation.set(0, 0, 0);
    st.leftArm.position.set(-0.56, 1.24, 0);
    st.leftArm.rotation.set(0, 0, 0);
    st.rightArm.position.set(0.56, 1.24, 0);
    st.rightArm.rotation.set(0, 0, 0);
    st.shadow.scale.set(1, 1, 1);
    st.nameSprite.position.set(0, 3.02, 0);

    this.resetPrincipalForLevel();
    this.applyCameraFovAndVisibility();
    this.renderer.domElement.style.cursor = nextPhase === 'playing' ? 'grab' : 'default';
    if (nextPhase === 'playing') {
      this.camera.position.set(this.playerX + 1.0, 7.2, this.playerZ + 12.5);
      this.currentLookAt.set(this.playerX + 1.0, 2.0, this.playerZ - 2.5);
      this.camera.lookAt(this.currentLookAt);
    }
    this.emitMinimap();
  }

  public completeActiveMiniTask(): void {
    if (!this.activeMiniTask || this.phase !== 'playing') return;
    const task = this.currentTasks.find((t) => t.id === this.activeMiniTask?.id);
    this.activeMiniTask = null;
    if (!task || this.completedTasks.has(task.id)) {
      this.emitHud();
      return;
    }

    this.completedTasks.add(task.id);
    this.baseScore += task.points;
    this.cancelCooldown = 0.5;
    this.spawnConfetti(task.x, 3.2, task.z, task.accentColor, 26);
    this.audio.playTaskComplete();

    const prereqCount = this.currentTasks.filter((t) => !t.requiresOthers).length;
    const donePrereqs = this.currentTasks.filter(
      (t) => !t.requiresOthers && this.completedTasks.has(t.id),
    ).length;

    if (donePrereqs === prereqCount) {
      const finalTask = this.currentTasks.find((t) => t.requiresOthers);
      this.showToast(
        `+${task.points} ${task.completedText} · Head to ${finalTask?.locationName ?? 'Class'}!`,
        '#7C3AED',
      );
      if (finalTask) {
        this.spawnConfetti(finalTask.x, 4.0, finalTask.z, '#F59E0B', 30);
      }
      this.audio.playUnlockFinal();
    } else {
      this.showToast(`+${task.points} ${task.completedText}`, task.accentColor);
    }

    this.emitHud();
    this.emitMinimap();
  }

  public cancelActiveMiniTask(): void {
    if (!this.activeMiniTask) return;
    this.activeMiniTask = null;
    this.cancelCooldown = GAME_CONFIG.cancelCooldownSeconds;
    this.pressedKeys.clear();
    this.virtualInput = { x: 0, y: 0 };
    this.emitHud();
  }

  private showToast(text: string, accentColor: string): void {
    this.toast = { id: this.toastSeq++, text, accentColor };
    this.toastTimer = GAME_CONFIG.popupDurationSeconds;
  }

  private spawnConfetti(x: number, y: number, z: number, accentHex: string, count: number): void {
    const palette = [accentHex, '#FACC15', '#FFFFFF', '#10B981', '#38BDF8'];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.confettiGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6.5;
      this.confettiParticles.push({
        mesh,
        vx: Math.cos(a) * spd,
        vy: 5.5 + Math.random() * 6.5,
        vz: Math.sin(a) * spd,
        vrx: (Math.random() - 0.5) * 10,
        vry: (Math.random() - 0.5) * 10,
        age: 0,
        life: 0.9 + Math.random() * 0.6,
      });
    }
  }

  private scheduleNextTick(): void {
    if (this.destroyed) return;
    if (this.isSoftwareGl) {
      this.usingTimeout = true;
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (this.destroyed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(() => this.tick(), 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.usingTimeout = false;
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.destroyed) return;
    const now = performance.now();
    const rawDt = (now - this.lastPerf) / 1000;
    this.lastPerf = now;
    const dt = Math.max(0.001, Math.min(GAME_CONFIG.maxDeltaTime, rawDt));
    this.elapsed += dt;

    this.updateSimulation(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextTick();
  }

  private updateSimulation(dt: number): void {
    // Animate LP fountain ripples
    this.assets.fountainWaterRings.forEach((ring, i) => {
      const p = (this.elapsed * 0.55 + i * 0.5) % 1;
      const scale = 0.8 + p * 2.5;
      ring.scale.set(scale, scale, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.72;
    });

    // Animate walking students and professors along campus walkways
    this.updateCampusNpcs(dt);

    // Update Principal Rama Madam (patrols live even on start screen!)
    if (this.phase === 'start') {
      this.updatePrincipalRama(dt, false);
    }

    // Update confetti bursts
    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const p = this.confettiParticles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.confettiParticles.splice(i, 1);
        continue;
      }
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.15, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.vrx * dt;
      p.mesh.rotation.y += p.vry * dt;
    }

    // Toast fade timeout
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0 && this.toast) {
        this.toast = null;
        this.emitHud();
      }
    }

    if (this.cancelCooldown > 0) this.cancelCooldown -= dt;
    if (this.lockedCooldown > 0) this.lockedCooldown -= dt;

    // Update 3D task beacons
    const prereqCount = this.currentTasks.filter((t) => !t.requiresOthers).length;
    const donePrereqs = this.currentTasks.filter(
      (t) => !t.requiresOthers && this.completedTasks.has(t.id),
    ).length;

    let closestTask: PlacedTask3D | null = null;
    let closestDist = Infinity;

    for (let i = 0; i < this.currentTasks.length; i++) {
      const task = this.currentTasks[i];
      const beacon = this.beacons[i];
      if (!beacon) continue;

      const done = this.completedTasks.has(task.id);
      const locked = Boolean(task.requiresOthers) && donePrereqs < prereqCount;

      if (done) {
        beacon.crystal.visible = false;
        beacon.beam.visible = false;
        beacon.ring.scale.set(0.8, 0.8, 1);
        _colorTmp.setHex(0x10b981);
        (beacon.ring.material as THREE.MeshBasicMaterial).color.copy(_colorTmp);
        (beacon.ring.material as THREE.MeshBasicMaterial).opacity = 0.65;
        continue;
      }

      beacon.crystal.visible = true;
      beacon.beam.visible = !locked;
      beacon.crystal.rotation.y = this.elapsed * (locked ? 0.6 : 2.1);
      beacon.crystal.position.y = (locked ? 2.1 : 2.65) + Math.sin(this.elapsed * 3.8 + i) * 0.35;

      const pulse = 1 + Math.sin(this.elapsed * (locked ? 2 : 5.2) + i) * 0.16;
      beacon.ring.scale.set(pulse, pulse, 1);

      if (locked) {
        _colorTmp.setHex(0x64748b);
        (beacon.ring.material as THREE.MeshBasicMaterial).color.copy(_colorTmp);
        (beacon.ring.material as THREE.MeshBasicMaterial).opacity = 0.55;
        (beacon.crystal.material as THREE.MeshStandardMaterial).color.copy(_colorTmp);
        (beacon.crystal.material as THREE.MeshStandardMaterial).emissive.copy(_colorTmp);
        (beacon.crystal.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.15;
      } else {
        const useGold = Boolean(task.requiresOthers);
        _colorTmp.set(useGold ? '#F59E0B' : task.accentColor);
        (beacon.ring.material as THREE.MeshBasicMaterial).color.copy(_colorTmp);
        (beacon.ring.material as THREE.MeshBasicMaterial).opacity = 0.88;
        (beacon.crystal.material as THREE.MeshStandardMaterial).color.copy(_colorTmp);
        (beacon.crystal.material as THREE.MeshStandardMaterial).emissive.copy(_colorTmp);
        (beacon.crystal.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7;
        (beacon.beam.material as THREE.MeshBasicMaterial).color.copy(_colorTmp);

        const d = Math.hypot(task.x - this.playerX, task.z - this.playerZ);
        if (d < closestDist) {
          closestDist = d;
          closestTask = task;
        }
      }
    }

    // Orbit gently over sunny Hansraj College on the start screen!
    if (this.phase === 'start') {
      const a = this.elapsed * 0.12;
      _camGoal.set(Math.sin(a) * 52, 28 + Math.sin(a * 0.5) * 3, Math.cos(a) * 48 + 4);
      _lookGoal.set(0, 2, 0);
      this.camera.position.lerp(_camGoal, 1 - Math.exp(-3 * dt));
      this.currentLookAt.lerp(_lookGoal, 1 - Math.exp(-3 * dt));
      this.camera.lookAt(this.currentLookAt);
      this.assets.player.compass.visible = false;
      return;
    }

    if (this.phase === 'lose' && this.loseReason === 'caught') {
      this.updateCaughtCutscene(dt);
      return;
    }

    if (this.phase !== 'playing') {
      this.assets.player.compass.visible = false;
      return;
    }

    // Countdown timer
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    const whole = Math.ceil(this.timeRemaining);
    if (whole !== this.lastWholeSecond) {
      this.lastWholeSecond = whole;
      if (whole > 0 && whole <= GAME_CONFIG.urgentTimeSeconds) {
        this.audio.playUrgentTick();
      }
      this.emitHud();
    }

    if (this.timeRemaining <= 0) {
      this.activeMiniTask = null;
      this.loseReason = 'time';
      this.phase = 'lose';
      this.isMoving = false;
      this.pressedKeys.clear();
      this.virtualInput = { x: 0, y: 0 };
      this.audio.playLose();
      this.emitHud();
      return;
    }

    // Camera-relative movement input (normalized diagonals!)
    let inRight = 0;
    let inFwd = 0;
    if (!this.activeMiniTask) {
      inRight += this.virtualInput.x;
      inFwd -= this.virtualInput.y;
      if (this.pressedKeys.has('ArrowLeft') || this.pressedKeys.has('KeyA')) inRight -= 1;
      if (this.pressedKeys.has('ArrowRight') || this.pressedKeys.has('KeyD')) inRight += 1;
      if (this.pressedKeys.has('ArrowUp') || this.pressedKeys.has('KeyW')) inFwd += 1;
      if (this.pressedKeys.has('ArrowDown') || this.pressedKeys.has('KeyS')) inFwd -= 1;
    }
    const camFwdX = -Math.sin(this.camYaw);
    const camFwdZ = -Math.cos(this.camYaw);
    const camRightX = Math.cos(this.camYaw);
    const camRightZ = -Math.sin(this.camYaw);

    let ix = camFwdX * inFwd + camRightX * inRight;
    let iz = camFwdZ * inFwd + camRightZ * inRight;
    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }

    const diff = DIFFICULTIES[this.difficulty];
    const spd = GAME_CONFIG.basePlayerSpeed * diff.speedMultiplier;
    this.playerX += ix * spd * dt;
    this.playerZ += iz * spd * dt;

    this.isMoving = len > 0.05;
    if (this.cameraMode === 'first') {
      // Keep player heading aligned with first-person gaze for accurate minimap arrow
      this.facingAngle = Math.atan2(camFwdX, camFwdZ);
      if (this.isMoving) {
        this.walkPhase += dt * 13.5;
      }
    } else if (this.isMoving) {
      const targetAngle = Math.atan2(ix, iz);
      let deltaA = targetAngle - this.facingAngle;
      while (deltaA > Math.PI) deltaA -= Math.PI * 2;
      while (deltaA < -Math.PI) deltaA += Math.PI * 2;
      this.facingAngle += deltaA * (1 - Math.exp(-14 * dt));
      this.walkPhase += dt * 13.5;
    }

    // Gentle non-blocking personal space against strolling NPCs
    for (const npc of this.assets.npcs) {
      const dx = this.playerX - npc.x;
      const dz = this.playerZ - npc.z;
      const minD = 0.95;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = Math.min(0.14, (minD - d) * 0.55);
        this.playerX += (dx / d) * push;
        this.playerZ += (dz / d) * push;
      }
    }

    // Collision resolution (2 smooth passes)
    const r = GAME_CONFIG.playerRadius;
    const limX = GAME_CONFIG.worldHalfW - GAME_CONFIG.worldBorder - r;
    const limZ = GAME_CONFIG.worldHalfD - GAME_CONFIG.worldBorder - r;
    for (let pass = 0; pass < 2; pass++) {
      for (const box of this.solidBoxes) {
        const cx = Math.max(box.minX, Math.min(this.playerX, box.maxX));
        const cz = Math.max(box.minZ, Math.min(this.playerZ, box.maxZ));
        const dx = this.playerX - cx;
        const dz = this.playerZ - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const push = r - d;
            this.playerX += (dx / d) * push;
            this.playerZ += (dz / d) * push;
          } else {
            this.playerZ = box.maxZ + r;
          }
        }
      }
      for (const circ of this.solidCircles) {
        const dx = this.playerX - circ.x;
        const dz = this.playerZ - circ.z;
        const minD = r + circ.r;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = minD - d;
          this.playerX += (dx / d) * push;
          this.playerZ += (dz / d) * push;
        }
      }
      this.playerX = Math.max(-limX, Math.min(limX, this.playerX));
      this.playerZ = Math.max(-limZ, Math.min(limZ, this.playerZ));
    }

    // Update articulated 3D student pose with lively walking bounce!
    const st = this.assets.player;
    st.root.position.set(this.playerX, 0, this.playerZ);
    st.body.rotation.y = this.facingAngle;
    const bounce = this.isMoving ? Math.abs(Math.sin(this.walkPhase)) * 0.28 : 0;
    st.body.position.y = bounce;
    const swing = this.isMoving ? Math.sin(this.walkPhase) * 0.65 : 0;
    st.leftLeg.rotation.x = swing;
    st.rightLeg.rotation.x = -swing;
    st.leftArm.rotation.x = -swing * 0.75;
    st.rightArm.rotation.x = swing * 0.75;
    const shScale = 1 - bounce * 0.4;
    st.shadow.scale.set(shScale, shScale, 1);

    // Floating compass pointing to nearest active task (hidden in 1st-person POV)
    if (this.cameraMode !== 'first' && closestTask && closestDist > 4.2) {
      st.compass.visible = true;
      st.compass.rotation.y = Math.atan2(
        closestTask.x - this.playerX,
        closestTask.z - this.playerZ,
      );
    } else {
      st.compass.visible = false;
    }

    // Update professional POV camera (orbitable 3rd-person shoulder, 1st-person eye-level, or aerial)
    if (this.cameraMode === 'first') {
      const eyeY = 2.18 + (this.isMoving ? Math.abs(Math.sin(this.walkPhase)) * 0.11 : 0);
      const lookDist = 12;
      const cosP = Math.cos(this.camPitch);
      _camGoal.set(this.playerX, eyeY, this.playerZ);
      _lookGoal.set(
        this.playerX + camFwdX * cosP * lookDist,
        eyeY + Math.sin(this.camPitch) * lookDist,
        this.playerZ + camFwdZ * cosP * lookDist,
      );
      this.camera.position.copy(_camGoal);
      this.currentLookAt.copy(_lookGoal);
      this.camera.lookAt(this.currentLookAt);
    } else if (this.cameraMode === 'overview') {
      const dist = this.overviewZoom;
      const cosP = Math.cos(this.camPitch);
      const focusX = this.playerX * 0.55;
      const focusZ = this.playerZ * 0.55;
      _camGoal.set(
        focusX - camFwdX * dist * cosP,
        Math.max(12, Math.sin(this.camPitch) * dist),
        focusZ - camFwdZ * dist * cosP,
      );
      _lookGoal.set(focusX, 0, focusZ);
      const camAlpha = 1 - Math.exp(-8.5 * dt);
      this.camera.position.lerp(_camGoal, camAlpha);
      this.currentLookAt.lerp(_lookGoal, camAlpha);
      this.camera.lookAt(this.currentLookAt);
    } else {
      // Professional over-the-shoulder 3rd-person orbit camera
      const dist = this.chaseZoom;
      const cosP = Math.cos(this.camPitch);
      const shoulder = 1.05 * Math.min(1, 14 / dist);
      const shX = camRightX * shoulder;
      const shZ = camRightZ * shoulder;
      _camGoal.set(
        this.playerX + shX - camFwdX * dist * cosP,
        Math.max(1.5, 2.2 + Math.sin(this.camPitch) * dist),
        this.playerZ + shZ - camFwdZ * dist * cosP,
      );
      _lookGoal.set(
        this.playerX + shX + camFwdX * 2.4,
        2.0,
        this.playerZ + shZ + camFwdZ * 2.4,
      );
      const camAlpha = 1 - Math.exp((this.isDraggingCamera ? -22 : -9.5) * dt);
      this.camera.position.lerp(_camGoal, camAlpha);
      this.currentLookAt.lerp(_lookGoal, camAlpha);
      this.camera.lookAt(this.currentLookAt);
    }

    // Update Principal Rama Madam patrol, anger ramp, sneak detection & catch logic!
    if (this.principalSpotToastCooldown > 0) this.principalSpotToastCooldown -= dt;
    if (this.phase === 'playing' && !this.activeMiniTask) {
      const caught = this.updatePrincipalRama(dt, true);
      if (caught) return;
    }

    // Check task markers
    if (!this.activeMiniTask) {
      this.checkTaskMarkers(prereqCount, donePrereqs);
    }

    // Throttled minimap updates (~18 Hz keeps React silky fast)
    this.minimapAccum += dt;
    if (this.minimapAccum >= 0.055) {
      this.minimapAccum = 0;
      this.emitMinimap();
    }
  }

  /** Fast 2D segment-vs-AABB intersection check so solid buildings block Rama Madam's sight */
  private hasLineOfSight(x1: number, z1: number, x2: number, z2: number): boolean {
    const dx = x2 - x1;
    const dz = z2 - z1;
    for (const b of this.solidBoxes) {
      let tMin = 0;
      let tMax = 1;
      if (Math.abs(dx) < 0.0001) {
        if (x1 < b.minX || x1 > b.maxX) continue;
      } else {
        const inv = 1 / dx;
        let t1 = (b.minX - x1) * inv;
        let t2 = (b.maxX - x1) * inv;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }
      if (Math.abs(dz) < 0.0001) {
        if (z1 < b.minZ || z1 > b.maxZ) continue;
      } else {
        const inv = 1 / dz;
        let t1 = (b.minZ - z1) * inv;
        let t2 = (b.maxZ - z1) * inv;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }
      // Hit a solid building between Rama Madam and player!
      return false;
    }
    return true;
  }

  private updatePrincipalRama(dt: number, activePlay: boolean): boolean {
    const level = HANSRAJ_LEVELS[this.levelIndex];
    const diff = DIFFICULTIES[this.difficulty].principal;
    const pCfg = level.principal;
    const p = this.assets.principal;

    // Less time remaining -> angrier & faster Principal Rama Madam!
    const urgency = activePlay
      ? Math.max(0, Math.min(1, 1 - this.timeRemaining / Math.max(1, this.initialTimeSeconds)))
      : 0;
    const angerScore = Math.min(1, urgency + pCfg.angerBoost * 0.35);
    const nextAnger: PrincipalAnger =
      angerScore >= 0.68 ? 'furious' : angerScore >= 0.35 ? 'annoyed' : 'calm';
    const angerChanged = nextAnger !== this.principalAnger;
    this.principalAnger = nextAnger;
    this.principalAlertPct = Math.round(angerScore * 100);

    const speedBoost = 1 + urgency * (diff.maxAngerSpeedBonus + pCfg.angerBoost * 0.65);
    const patrolSpeed = diff.basePatrolSpeed * pCfg.speedMultiplier * speedBoost;
    const chaseSpeed = diff.baseChaseSpeed * pCfg.speedMultiplier * speedBoost;
    const sightRange = (diff.sightRange + pCfg.sightBonus) * (1 + urgency * 0.2);
    const halfAngleRad = THREE.MathUtils.degToRad(diff.sightHalfAngleDeg);
    this.principalLastSightRange = sightRange;
    this.principalLastHalfAngleRad = halfAngleRad;

    // Check stealth detection against player
    if (activePlay) {
      const toPX = this.playerX - this.principalX;
      const toPZ = this.playerZ - this.principalZ;
      const distP = Math.hypot(toPX, toPZ);
      const fwdX = Math.sin(this.principalFacing);
      const fwdZ = Math.cos(this.principalFacing);

      let seesPlayer = false;
      if (distP <= diff.proximitySenseRange && this.hasLineOfSight(this.principalX, this.principalZ, this.playerX, this.playerZ)) {
        seesPlayer = true;
      } else if (distP <= sightRange && distP > 0.01) {
        const dot = (toPX * fwdX + toPZ * fwdZ) / distP;
        const cosHalf = Math.cos(halfAngleRad);
        if (dot >= cosHalf && this.hasLineOfSight(this.principalX, this.principalZ, this.playerX, this.playerZ)) {
          seesPlayer = true;
        }
      }

      if (seesPlayer) {
        const wasChasing = this.principalChasing;
        this.principalChasing = true;
        this.principalLoseSightTimer = diff.chaseLoseSightSeconds;
        if (!wasChasing && this.principalSpotToastCooldown <= 0) {
          this.principalSpotToastCooldown = 2.6;
          this.audio.playPrincipalSpot();
          this.showToast('Rama Madam spotted you! Sneak behind a building!', '#DC2626');
          this.emitHud();
        }
      } else if (this.principalChasing) {
        this.principalLoseSightTimer -= dt;
        if (this.principalLoseSightTimer <= 0) {
          this.principalChasing = false;
          this.showToast('You slipped past Rama Madam!', '#059669');
          this.emitHud();
        }
      }

      // Check caught condition -> launch looping Caught by the Principal scene!
      if (distP <= diff.catchRadius) {
        this.enterCaughtScene();
        return true;
      }
    }

    // Move either directly toward player (chasing) or along patrol waypoints
    let moveX = 0;
    let moveZ = 0;
    let moveSpeed = patrolSpeed;
    if (this.principalChasing && activePlay) {
      moveX = this.playerX - this.principalX;
      moveZ = this.playerZ - this.principalZ;
      moveSpeed = chaseSpeed;
    } else {
      const pts = pCfg.waypoints;
      const target = pts[this.principalWaypointIdx] ?? pts[0];
      moveX = target[0] - this.principalX;
      moveZ = target[1] - this.principalZ;
      if (Math.hypot(moveX, moveZ) < 0.85) {
        this.principalWaypointIdx = (this.principalWaypointIdx + 1) % pts.length;
      }
    }

    const moveDist = Math.hypot(moveX, moveZ);
    if (moveDist > 0.05) {
      const nx = moveX / moveDist;
      const nz = moveZ / moveDist;
      const step = Math.min(moveDist, moveSpeed * dt);
      this.principalX += nx * step;
      this.principalZ += nz * step;

      const targetAngle = Math.atan2(nx, nz);
      let deltaA = targetAngle - this.principalFacing;
      while (deltaA > Math.PI) deltaA -= Math.PI * 2;
      while (deltaA < -Math.PI) deltaA += Math.PI * 2;
      this.principalFacing += deltaA * (1 - Math.exp((this.principalChasing ? -12 : -7.5) * dt));
    }

    // Smooth sliding collision against buildings/trees so Rama Madam never ghosts through walls
    const pr = 0.88;
    const limX = GAME_CONFIG.worldHalfW - GAME_CONFIG.worldBorder - pr;
    const limZ = GAME_CONFIG.worldHalfD - GAME_CONFIG.worldBorder - pr;
    for (let pass = 0; pass < 2; pass++) {
      for (const box of this.solidBoxes) {
        const cx = Math.max(box.minX, Math.min(this.principalX, box.maxX));
        const cz = Math.max(box.minZ, Math.min(this.principalZ, box.maxZ));
        const dx = this.principalX - cx;
        const dz = this.principalZ - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < pr * pr && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = pr - d;
          this.principalX += (dx / d) * push;
          this.principalZ += (dz / d) * push;
        }
      }
      for (const circ of this.solidCircles) {
        const dx = this.principalX - circ.x;
        const dz = this.principalZ - circ.z;
        const minD = pr + circ.r;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = minD - d;
          this.principalX += (dx / d) * push;
          this.principalZ += (dz / d) * push;
        }
      }
      this.principalX = Math.max(-limX, Math.min(limX, this.principalX));
      this.principalZ = Math.max(-limZ, Math.min(limZ, this.principalZ));
    }

    // Brisk athletic sports-shoe stride animation (gets noticeably faster as anger grows!)
    const cadence = (this.principalChasing ? 15.5 : 8.5) + urgency * 5.2;
    this.principalWalkPhase += dt * cadence;
    const swing = Math.sin(this.principalWalkPhase) * (this.principalChasing ? 0.78 : 0.56);
    const bounce = Math.abs(Math.sin(this.principalWalkPhase)) * (this.principalChasing ? 0.28 : 0.16);

    p.root.position.set(this.principalX, 0, this.principalZ);
    p.body.rotation.y = this.principalFacing;
    p.body.position.y = bounce;
    p.leftLeg.rotation.x = swing;
    p.rightLeg.rotation.x = -swing;
    p.leftArm.rotation.x = -swing * 0.68;
    p.rightArm.rotation.x = swing * 0.72;
    const shScale = 1 - bounce * 0.35;
    p.shadow.scale.set(shScale, shScale, 1);

    // Update vision cone, angry brows, saree emissive heat, aura ring & nameplate sprite
    p.visionCone.rotation.y = this.principalFacing;
    p.visionCone.scale.set(sightRange, 1, sightRange);

    const visualFurious = this.principalChasing || this.principalAnger === 'furious';
    const visualAnnoyed = !visualFurious && this.principalAnger === 'annoyed';

    if (visualFurious) {
      p.visionConeMat.color.setHex(0xdc2626);
      p.visionConeMat.opacity = this.principalChasing ? 0.34 : 0.24;
      p.browL.rotation.z = -0.44;
      p.browR.rotation.z = 0.44;
      p.sareeMat.emissive.setHex(0xdc2626);
      p.sareeMat.emissiveIntensity = this.principalChasing
        ? 0.28 + Math.sin(this.elapsed * 12) * 0.08
        : 0.16;
      p.auraMat.color.setHex(0xef4444);
      p.auraMat.opacity = 0.55 + Math.sin(this.elapsed * 9) * 0.16;
      if (p.nameSprite.material.map !== p.nameTextures.furious) {
        p.nameSprite.material.map = p.nameTextures.furious;
        p.nameSprite.material.needsUpdate = true;
      }
    } else if (visualAnnoyed) {
      p.visionConeMat.color.setHex(0xf97316);
      p.visionConeMat.opacity = 0.2;
      p.browL.rotation.z = -0.22;
      p.browR.rotation.z = 0.22;
      p.sareeMat.emissive.setHex(0x9a3412);
      p.sareeMat.emissiveIntensity = 0.09;
      p.auraMat.color.setHex(0xf97316);
      p.auraMat.opacity = 0.42;
      if (p.nameSprite.material.map !== p.nameTextures.annoyed) {
        p.nameSprite.material.map = p.nameTextures.annoyed;
        p.nameSprite.material.needsUpdate = true;
      }
    } else {
      p.visionConeMat.color.setHex(0xf59e0b);
      p.visionConeMat.opacity = 0.15;
      p.browL.rotation.z = 0;
      p.browR.rotation.z = 0;
      p.sareeMat.emissive.setHex(0x000000);
      p.sareeMat.emissiveIntensity = 0;
      p.auraMat.color.setHex(0xf59e0b);
      p.auraMat.opacity = 0.32;
      if (p.nameSprite.material.map !== p.nameTextures.calm) {
        p.nameSprite.material.map = p.nameTextures.calm;
        p.nameSprite.material.needsUpdate = true;
      }
    }

    if (angerChanged && activePlay) {
      if (nextAnger === 'furious') {
        this.showToast('Rama Madam is FURIOUS and speeding up!', '#DC2626');
      }
      this.emitHud();
    }

    return false;
  }

  private enterCaughtScene(): void {
    // Freeze timer, score, and all player controls immediately
    this.activeMiniTask = null;
    this.loseReason = 'caught';
    this.phase = 'lose';
    this.isMoving = false;
    this.isDraggingCamera = false;
    this.activePointerId = null;
    this.pressedKeys.clear();
    this.virtualInput = { x: 0, y: 0 };
    this.toast = null;
    this.toastTimer = 0;
    this.caughtElapsed = 0;
    this.renderer.domElement.style.cursor = 'default';

    // Stage Principal Rama Madam and Student large and clearly visible facing each other
    const p = this.assets.principal;
    p.root.position.set(CAUGHT_STAGE_X - 1.75, 0, CAUGHT_STAGE_Z);
    p.body.position.set(0, 0, 0);
    p.body.rotation.set(0, Math.PI / 2, 0); // Facing East (+X) toward student
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(0, 0, 0);
    p.rightArm.rotation.set(-0.6, 0, -0.25);
    p.browL.rotation.z = -0.46;
    p.browR.rotation.z = 0.46;
    p.sareeMat.emissive.setHex(0xdc2626);
    p.sareeMat.emissiveIntensity = 0.18;
    p.auraMat.color.setHex(0xef4444);
    p.auraMat.opacity = 0.38;
    p.visionCone.visible = false;
    p.nameSprite.visible = true;
    p.nameSprite.position.set(0, 3.38, 0);
    p.nameSprite.material.map = p.nameTextures.furious;
    p.nameSprite.material.needsUpdate = true;

    const st = this.assets.player;
    st.body.visible = true;
    st.shadow.visible = true;
    st.nameSprite.visible = true;
    st.compass.visible = false;
    st.root.position.set(CAUGHT_STAGE_X + 1.75, 0, CAUGHT_STAGE_Z);
    st.body.position.set(0, 0, 0);
    st.body.rotation.set(0, -Math.PI / 2, 0); // Facing West (-X) toward Rama Madam

    // Frame portrait camera so both characters appear large, centered, with clean space above/below
    this.camera.fov = 44;
    this.camera.updateProjectionMatrix();
    this.positionCaughtCamera();
    this.emitCaughtPose(0, 0);

    this.audio.playCaught();
    this.emitHud();
    this.emitMinimap();
  }

  private positionCaughtCamera(): void {
    const aspect = Math.max(0.5, this.camera.aspect || 1.6);
    const dist = 10.2 * Math.max(1, 0.92 / aspect);
    this.camera.position.set(CAUGHT_STAGE_X, 2.55, CAUGHT_STAGE_Z + dist);
    this.currentLookAt.set(CAUGHT_STAGE_X, 2.42, CAUGHT_STAGE_Z);
    this.camera.lookAt(this.currentLookAt);
  }

  private updateCaughtCutscene(dt: number): void {
    this.caughtElapsed += dt;
    const lineIndex = Math.floor(this.caughtElapsed / 2.5) % CAUGHT_LINE_SPEAKERS.length;
    const speaker = CAUGHT_LINE_SPEAKERS[lineIndex];

    // Indian school-style uthak-baithak: upright standing <-> squatting while holding ears with crossed arms!
    const squatPhase = this.caughtElapsed * 3.1;
    const squatT = (1 - Math.cos(squatPhase)) * 0.5; // 0 = standing, 1 = deep squat

    const st = this.assets.player;
    st.root.position.set(CAUGHT_STAGE_X + 1.75, 0, CAUGHT_STAGE_Z);
    st.body.rotation.set(squatT * 0.14, -Math.PI / 2, 0);
    st.body.position.y = -squatT * 0.56;

    // Bend knees forward & slightly outward keeping sneakers grounded on paving
    st.leftLeg.position.set(-0.22 - squatT * 0.06, 0.45 + squatT * 0.34, squatT * 0.27);
    st.leftLeg.rotation.set(-squatT * 1.15, 0, -squatT * 0.24);
    st.rightLeg.position.set(0.22 + squatT * 0.06, 0.45 + squatT * 0.34, squatT * 0.27);
    st.rightLeg.rotation.set(-squatT * 1.15, 0, squatT * 0.24);

    // Crossed arms raised across chest holding opposite ears!
    const earBob = Math.sin(squatPhase) * 0.04;
    st.leftArm.position.set(-0.34, 1.58 + earBob, 0.24);
    st.leftArm.rotation.set(-2.36, -0.35, 0.64);
    st.rightArm.position.set(0.34, 1.58 + earBob, 0.33);
    st.rightArm.rotation.set(-2.36, 0.35, -0.64);

    const shScale = 1 + squatT * 0.16;
    st.shadow.scale.set(shScale, shScale, 1);
    st.nameSprite.position.set(0, 3.02 - squatT * 0.56, 0);

    // Principal Rama Madam scolding sternly (wagging right arm on her speaking lines!)
    const p = this.assets.principal;
    p.root.position.set(CAUGHT_STAGE_X - 1.75, 0, CAUGHT_STAGE_Z);
    p.body.rotation.set(0, Math.PI / 2, 0);
    if (speaker === 'principal') {
      p.body.position.y = Math.abs(Math.sin(this.caughtElapsed * 6.5)) * 0.05;
      p.rightArm.rotation.set(
        -1.22 + Math.sin(this.caughtElapsed * 10) * 0.22,
        0.15,
        -0.14 + Math.cos(this.caughtElapsed * 8) * 0.08,
      );
      p.leftArm.rotation.set(-0.18, 0, 0.08);
    } else {
      p.body.position.y = 0;
      p.rightArm.rotation.set(-0.55, 0.25, -0.32);
      p.leftArm.rotation.set(-0.12, 0, 0.06);
    }
    p.auraMat.opacity = 0.36 + Math.sin(this.caughtElapsed * 5.5) * 0.12;

    this.positionCaughtCamera();
    this.emitCaughtPose(squatT, lineIndex);
  }

  private emitCaughtPose(squatT: number, lineIndex: number): void {
    if (!this.onCaughtPose) return;

    // Project Principal head X
    _projVec.set(CAUGHT_STAGE_X - 1.75, 2.35, CAUGHT_STAGE_Z).project(this.camera);
    const principalX = (_projVec.x * 0.5 + 0.5) * 100;

    // Project Student head X
    _projVec.set(CAUGHT_STAGE_X + 1.75, 2.35, CAUGHT_STAGE_Z).project(this.camera);
    const studentX = (_projVec.x * 0.5 + 0.5) * 100;

    // Project bobbing "Sorry!" bubble cleanly above the student's moving nameplate
    _projVec
      .set(CAUGHT_STAGE_X + 1.75, 3.68 - squatT * 0.56, CAUGHT_STAGE_Z)
      .project(this.camera);
    const sorryX = (_projVec.x * 0.5 + 0.5) * 100;
    const sorryY = (-_projVec.y * 0.5 + 0.5) * 100;

    this.onCaughtPose({
      sorryX,
      sorryY,
      principalX,
      studentX,
      lineIndex,
    });
  }

  private updateCampusNpcs(dt: number): void {
    for (const npc of this.assets.npcs) {
      const target = npc.waypoints[npc.targetIdx];
      const dx = target[0] - npc.x;
      const dz = target[1] - npc.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.45) {
        let nextIdx = npc.targetIdx + npc.direction;
        if (nextIdx >= npc.waypoints.length) {
          npc.direction = -1;
          nextIdx = Math.max(0, npc.waypoints.length - 2);
        } else if (nextIdx < 0) {
          npc.direction = 1;
          nextIdx = Math.min(npc.waypoints.length - 1, 1);
        }
        npc.targetIdx = nextIdx;
      } else {
        const step = Math.min(dist, npc.speed * dt);
        const nx = dx / dist;
        const nz = dz / dist;
        npc.x += nx * step;
        npc.z += nz * step;

        const targetAngle = Math.atan2(nx, nz);
        let deltaA = targetAngle - npc.facingAngle;
        while (deltaA > Math.PI) deltaA -= Math.PI * 2;
        while (deltaA < -Math.PI) deltaA += Math.PI * 2;
        npc.facingAngle += deltaA * (1 - Math.exp(-10 * dt));
      }

      const cadence = npc.role === 'professor' ? 6.8 : 9.8;
      npc.walkPhase += dt * cadence;
      const swingAmp = npc.role === 'professor' ? 0.46 : 0.62;
      const bounceAmp = npc.role === 'professor' ? 0.14 : 0.22;
      const bounce = Math.abs(Math.sin(npc.walkPhase)) * bounceAmp;
      const swing = Math.sin(npc.walkPhase) * swingAmp;

      npc.root.position.set(npc.x, 0, npc.z);
      npc.body.rotation.y = npc.facingAngle;
      npc.body.position.y = bounce;
      npc.leftLeg.rotation.x = swing;
      npc.rightLeg.rotation.x = -swing;
      npc.leftArm.rotation.x = -swing * (npc.role === 'professor' ? 0.42 : 0.72);
      npc.rightArm.rotation.x = swing * (npc.role === 'professor' ? 0.24 : 0.72);
      const shScale = 1 - bounce * 0.4;
      npc.shadow.scale.set(shScale, shScale, 1);
    }
  }

  private checkTaskMarkers(prereqCount: number, donePrereqs: number): void {
    for (const task of this.currentTasks) {
      if (this.completedTasks.has(task.id)) continue;
      const dist = Math.hypot(this.playerX - task.x, this.playerZ - task.z);
      if (dist > task.radius) continue;

      if (task.requiresOthers && donePrereqs < prereqCount) {
        if (this.lockedCooldown <= 0) {
          this.lockedCooldown = GAME_CONFIG.lockedCooldownSeconds;
          const rem = prereqCount - donePrereqs;
          this.showToast(`Finish ${rem} other ${rem === 1 ? 'task' : 'tasks'} first!`, '#64748B');
          this.audio.playLockedBump();
          this.emitHud();
        }
        continue;
      }

      if (task.requiresOthers) {
        // Level complete!
        this.completedTasks.add(task.id);
        this.baseScore += task.points;
        const diff = DIFFICULTIES[this.difficulty];
        this.secondsLeftOnWin = Math.floor(this.timeRemaining);
        this.timeBonus = this.secondsLeftOnWin * diff.bonusPointsPerSecond;
        this.totalCampaignScore += this.baseScore + this.timeBonus;
        this.phase = this.levelIndex + 1 >= HANSRAJ_LEVELS.length ? 'campaign_win' : 'level_win';
        this.isMoving = false;
        this.pressedKeys.clear();
        this.virtualInput = { x: 0, y: 0 };
        this.spawnConfetti(this.playerX, 3.5, this.playerZ, '#FACC15', 48);
        this.audio.playWin();
        this.emitHud();
        this.emitMinimap();
        return;
      }

      if (this.cancelCooldown > 0) continue;

      this.pressedKeys.clear();
      this.virtualInput = { x: 0, y: 0 };
      this.isMoving = false;
      this.activeMiniTask = {
        id: task.id,
        buildingId: task.buildingId,
        miniTask: task.miniTask,
        title: task.title,
        instruction: task.instruction,
        locationName: task.locationName,
        emoji: task.emoji,
        points: task.points,
        accentColor: task.accentColor,
        taskTier: DIFFICULTIES[this.difficulty].taskTier,
        instanceKey: this.miniTaskSeq++,
      };
      this.audio.playOpenTask();
      this.emitHud();
      return;
    }
  }

  private emitMinimap(): void {
    const prereqCount = this.currentTasks.filter((t) => !t.requiresOthers).length;
    const donePrereqs = this.currentTasks.filter(
      (t) => !t.requiresOthers && this.completedTasks.has(t.id),
    ).length;

    this.onMinimapUpdate({
      playerX: this.playerX,
      playerZ: this.playerZ,
      facingX: Math.sin(this.facingAngle),
      facingZ: Math.cos(this.facingAngle),
      principalX: this.principalX,
      principalZ: this.principalZ,
      principalFacingX: Math.sin(this.principalFacing),
      principalFacingZ: Math.cos(this.principalFacing),
      principalSightRange: this.principalLastSightRange,
      principalHalfAngleRad: this.principalLastHalfAngleRad,
      principalAnger: this.principalAnger,
      principalChasing: this.principalChasing,
      tasks: this.currentTasks.map((t) => ({
        id: t.id,
        x: t.x,
        z: t.z,
        completed: this.completedTasks.has(t.id),
        locked: Boolean(t.requiresOthers) && donePrereqs < prereqCount,
        accentColor: t.accentColor,
        isFinal: Boolean(t.requiresOthers),
      })),
    });
  }

  private emitHud(): void {
    const level = HANSRAJ_LEVELS[this.levelIndex];
    const diff = DIFFICULTIES[this.difficulty];
    const prereqCount = this.currentTasks.filter((t) => !t.requiresOthers).length;
    const donePrereqs = this.currentTasks.filter(
      (t) => !t.requiresOthers && this.completedTasks.has(t.id),
    ).length;

    this.onHudUpdate({
      phase: this.phase,
      loseReason: this.loseReason,
      difficulty: this.difficulty,
      levelIndex: this.levelIndex,
      levelNumber: level.id,
      totalLevels: HANSRAJ_LEVELS.length,
      levelTitle: level.title,
      timeRemaining: Math.ceil(this.timeRemaining),
      levelScore: this.baseScore + this.timeBonus,
      baseScore: this.baseScore,
      timeBonus: this.timeBonus,
      secondsLeftOnWin: this.secondsLeftOnWin,
      bonusRate: diff.bonusPointsPerSecond,
      totalCampaignScore: this.totalCampaignScore,
      completedCount: this.completedTasks.size,
      totalTasks: this.currentTasks.length,
      activeMiniTask: this.activeMiniTask,
      toast: this.toast,
      muted: this.audio.isMuted(),
      cameraMode: this.cameraMode,
      principalAnger: this.principalAnger,
      principalChasing: this.principalChasing,
      principalAlertPct: this.principalAlertPct,
      playerProfile: { ...this.playerProfile },
      tasks: this.currentTasks.map((t) => ({
        id: t.id,
        buildingId: t.buildingId,
        title: t.title,
        locationName: t.locationName,
        emoji: t.emoji,
        points: t.points,
        completed: this.completedTasks.has(t.id),
        locked: Boolean(t.requiresOthers) && donePrereqs < prereqCount,
        accentColor: t.accentColor,
      })),
    });
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.usingTimeout) {
      window.clearTimeout(this.frameId);
    } else {
      cancelAnimationFrame(this.frameId);
    }
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    canvas.removeEventListener('pointermove', this.onPointerMoveBound);
    canvas.removeEventListener('pointerup', this.onPointerUpBound);
    canvas.removeEventListener('pointercancel', this.onPointerUpBound);
    canvas.removeEventListener('wheel', this.onWheelBound);
    canvas.removeEventListener('contextmenu', this.onContextMenuBound);

    for (const d of this.assets.disposables) d.dispose();
    this.assets.player.nameTex.dispose();
    if (this.dynamicVisionConeGeo) {
      this.dynamicVisionConeGeo.dispose();
      this.dynamicVisionConeGeo = null;
    }
    for (const b of this.beacons) {
      b.ring.geometry.dispose();
      (b.ring.material as THREE.Material).dispose();
      b.crystal.geometry.dispose();
      (b.crystal.material as THREE.Material).dispose();
      b.beam.geometry.dispose();
      (b.beam.material as THREE.Material).dispose();
    }
    for (const p of this.confettiParticles) {
      (p.mesh.material as THREE.Material).dispose();
    }
    this.confettiGeo.dispose();
    this.pmremEnv.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
