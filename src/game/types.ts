import type { BuildingId, DifficultyId, PlayerGender, PlayerOutfitId } from './config';

export type GamePhase = 'start' | 'playing' | 'level_win' | 'campaign_win' | 'lose';

export type CameraMode = 'chase' | 'first' | 'overview';

export type PrincipalAnger = 'calm' | 'annoyed' | 'furious';
export type LoseReason = 'time' | 'caught' | null;

export interface PlayerCustomization {
  name: string;
  gender: PlayerGender;
  outfitId: PlayerOutfitId;
}

export interface PrincipalLevelConfig {
  speedMultiplier: number;
  sightBonus: number;
  angerBoost: number;
  waypoints: Array<[number, number]>;
}

export type MiniTaskKind =
  | 'wires'
  | 'cardSwipe'
  | 'keypad'
  | 'calibrate'
  | 'upload'
  | 'simon'
  | 'chart'
  | 'trash'
  | 'manifolds'
  | 'scan'
  | 'finish';

export interface CampusBuilding {
  id: BuildingId;
  name: string;
  shortName: string;
  /** Center position in 3D world space (X, Z) */
  x: number;
  z: number;
  /** Footprint dimensions (width along X, depth along Z) */
  w: number;
  d: number;
  /** Building wall height */
  h: number;
  /** Whether building blocks walking through it */
  solid: boolean;
  /** Architectural style preset for 3D composite builder */
  style:
    | 'brick_academic'
    | 'admin_portico'
    | 'library_glass'
    | 'science_lab'
    | 'computer_wing'
    | 'auditorium'
    | 'canteen'
    | 'sports_range'
    | 'hostel'
    | 'gate_arch'
    | 'open_plaza';
  roofColor: number;
  accentHex: string;
  mapColorHex: string;
  /** Facing direction of entrance / signboard */
  facing: 'south' | 'north' | 'east' | 'west';
  /** World coordinates where task beacon sits outside the entrance */
  markerX: number;
  markerZ: number;
}

export interface WalkPath {
  x: number;
  z: number;
  w: number;
  d: number;
  colorHex?: string;
}

export interface TreeSpot {
  x: number;
  z: number;
  scale: number;
  solidRadius: number;
}

export interface BenchSpot {
  x: number;
  z: number;
  rotY: number;
}

export interface NpcSpec {
  id: string;
  role: 'student' | 'professor';
  waypoints: Array<[number, number]>;
  speed: number;
  startIndex: number;
  direction: 1 | -1;
  primaryColor: number;
  secondaryColor: number;
  skinColor: number;
}

export interface LevelTaskDef {
  id: string;
  buildingId: BuildingId;
  miniTask: MiniTaskKind;
  title: string;
  instruction: string;
  completedText: string;
  emoji: string;
  points: number;
  accentColor: string;
  requiresOthers?: boolean;
}

export interface PlacedTask3D extends LevelTaskDef {
  locationName: string;
  x: number;
  z: number;
  radius: number;
}

export interface LevelDefinition {
  id: number;
  title: string;
  subtitle: string;
  baseTimeSeconds: number;
  principal: PrincipalLevelConfig;
  tasks: LevelTaskDef[];
}

export interface TaskSnapshot {
  id: string;
  buildingId: BuildingId;
  title: string;
  locationName: string;
  emoji: string;
  points: number;
  completed: boolean;
  locked: boolean;
  accentColor: string;
}

export interface ActiveMiniTaskSnapshot {
  id: string;
  buildingId: BuildingId;
  miniTask: MiniTaskKind;
  title: string;
  instruction: string;
  locationName: string;
  emoji: string;
  points: number;
  accentColor: string;
  taskTier: 0 | 1 | 2;
  instanceKey: number;
}

export interface ToastNotice {
  id: number;
  text: string;
  accentColor: string;
}

export interface DirectionVector {
  x: number;
  y: number;
}

export interface MinimapState {
  playerX: number;
  playerZ: number;
  facingX: number;
  facingZ: number;
  principalX: number;
  principalZ: number;
  principalFacingX: number;
  principalFacingZ: number;
  principalSightRange: number;
  principalHalfAngleRad: number;
  principalAnger: PrincipalAnger;
  principalChasing: boolean;
  tasks: {
    id: string;
    x: number;
    z: number;
    completed: boolean;
    locked: boolean;
    accentColor: string;
    isFinal: boolean;
  }[];
}

export interface HudSnapshot {
  phase: GamePhase;
  loseReason: LoseReason;
  difficulty: DifficultyId;
  levelIndex: number;
  levelNumber: number;
  totalLevels: number;
  levelTitle: string;
  timeRemaining: number;
  levelScore: number;
  baseScore: number;
  timeBonus: number;
  secondsLeftOnWin: number;
  bonusRate: number;
  totalCampaignScore: number;
  tasks: TaskSnapshot[];
  completedCount: number;
  totalTasks: number;
  activeMiniTask: ActiveMiniTaskSnapshot | null;
  toast: ToastNotice | null;
  muted: boolean;
  cameraMode: CameraMode;
  principalAnger: PrincipalAnger;
  principalChasing: boolean;
  principalAlertPct: number; // 0..100 urgency meter
  playerProfile: PlayerCustomization;
}

export interface CaughtPoseSnapshot {
  sorryX: number; // percentage 0..100
  sorryY: number; // percentage 0..100
  principalX: number; // percentage 0..100
  studentX: number; // percentage 0..100
  lineIndex: number; // 0..5 looping every 2.5s
}
