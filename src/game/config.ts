export type DifficultyId = 'easy' | 'normal' | 'hard';
export type PlayerGender = 'boy' | 'girl';
export type PlayerOutfitId = 'varsity' | 'kurta' | 'blazer' | 'denim' | 'sports' | 'bomber';

export interface PrincipalDifficultyTuning {
  basePatrolSpeed: number;
  baseChaseSpeed: number;
  sightRange: number;
  sightHalfAngleDeg: number;
  proximitySenseRange: number;
  maxAngerSpeedBonus: number; // fraction added at 0s remaining (e.g. 0.72 = +72% faster)
  catchRadius: number;
  chaseLoseSightSeconds: number;
}

export interface DifficultySettings {
  id: DifficultyId;
  label: string;
  description: string;
  timeMultiplier: number;
  speedMultiplier: number;
  bonusPointsPerSecond: number;
  taskTier: 0 | 1 | 2;
  principal: PrincipalDifficultyTuning;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultySettings> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description: 'More time · calmer Rama Madam',
    timeMultiplier: 1.35,
    speedMultiplier: 1.15,
    bonusPointsPerSecond: 8,
    taskTier: 0,
    principal: {
      basePatrolSpeed: 5.0,
      baseChaseSpeed: 7.4,
      sightRange: 13.0,
      sightHalfAngleDeg: 38,
      proximitySenseRange: 3.4,
      maxAngerSpeedBonus: 0.48,
      catchRadius: 1.4,
      chaseLoseSightSeconds: 2.2,
    },
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    description: 'Balanced rush & active patrol',
    timeMultiplier: 1.0,
    speedMultiplier: 1.0,
    bonusPointsPerSecond: 10,
    taskTier: 1,
    principal: {
      basePatrolSpeed: 6.3,
      baseChaseSpeed: 9.6,
      sightRange: 16.5,
      sightHalfAngleDeg: 45,
      proximitySenseRange: 4.2,
      maxAngerSpeedBonus: 0.68,
      catchRadius: 1.55,
      chaseLoseSightSeconds: 3.0,
    },
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description: 'Tight bell · sharp, fast principal',
    timeMultiplier: 0.78,
    speedMultiplier: 1.08,
    bonusPointsPerSecond: 15,
    taskTier: 2,
    principal: {
      basePatrolSpeed: 7.8,
      baseChaseSpeed: 12.1,
      sightRange: 20.5,
      sightHalfAngleDeg: 54,
      proximitySenseRange: 5.2,
      maxAngerSpeedBonus: 0.88,
      catchRadius: 1.7,
      chaseLoseSightSeconds: 3.8,
    },
  },
};

export const DIFFICULTY_LIST: DifficultySettings[] = [
  DIFFICULTIES.easy,
  DIFFICULTIES.normal,
  DIFFICULTIES.hard,
];

export interface OutfitPreset {
  id: PlayerOutfitId;
  label: string;
  topColor: number;
  topHex: string;
  accentColor: number;
  accentHex: string;
  bottomColor: number;
  shoeColor: number;
  style: 'hoodie' | 'kurta' | 'blazer' | 'jacket' | 'jersey';
}

export const PLAYER_OUTFITS: OutfitPreset[] = [
  {
    id: 'varsity',
    label: 'Varsity Hoodie',
    topColor: 0x0284c7,
    topHex: '#0284C7',
    accentColor: 0xf59e0b,
    accentHex: '#F59E0B',
    bottomColor: 0x1e293b,
    shoeColor: 0xffffff,
    style: 'hoodie',
  },
  {
    id: 'kurta',
    label: 'Fest Kurta',
    topColor: 0xe11d48,
    topHex: '#E11D48',
    accentColor: 0xfbbf24,
    accentHex: '#FBBF24',
    bottomColor: 0xfef3c7,
    shoeColor: 0x7c2d12,
    style: 'kurta',
  },
  {
    id: 'blazer',
    label: 'DU Blazer',
    topColor: 0x1e3a5f,
    topHex: '#1E3A5F',
    accentColor: 0x991b1b,
    accentHex: '#991B1B',
    bottomColor: 0x334155,
    shoeColor: 0x1f2937,
    style: 'blazer',
  },
  {
    id: 'denim',
    label: 'Denim Jacket',
    topColor: 0x2563eb,
    topHex: '#2563EB',
    accentColor: 0xf8fafc,
    accentHex: '#F8FAFC',
    bottomColor: 0x0f172a,
    shoeColor: 0xef4444,
    style: 'jacket',
  },
  {
    id: 'sports',
    label: 'Sports Jersey',
    topColor: 0x16a34a,
    topHex: '#16A34A',
    accentColor: 0xfacc15,
    accentHex: '#FACC15',
    bottomColor: 0x1f2937,
    shoeColor: 0x38bdf8,
    style: 'jersey',
  },
  {
    id: 'bomber',
    label: 'Street Bomber',
    topColor: 0x7c3aed,
    topHex: '#7C3AED',
    accentColor: 0x2dd4bf,
    accentHex: '#2DD4BF',
    bottomColor: 0x18181b,
    shoeColor: 0xffffff,
    style: 'jacket',
  },
];

export const PLAYER_OUTFIT_MAP: Record<PlayerOutfitId, OutfitPreset> = PLAYER_OUTFITS.reduce(
  (acc, o) => {
    acc[o.id] = o;
    return acc;
  },
  {} as Record<PlayerOutfitId, OutfitPreset>,
);

export const DEFAULT_PLAYER_PROFILE = {
  name: 'Student',
  gender: 'boy' as PlayerGender,
  outfitId: 'varsity' as PlayerOutfitId,
};

export const PLAYER_PROFILE_STORAGE_KEY = 'hansraj_player_profile_v1';

export const GAME_CONFIG = {
  /** 3D World playable bounds (centered at 0,0; in meters-like units) */
  worldHalfW: 72,
  worldHalfD: 54,
  worldBorder: 2.2,

  /** Player physics & kinematics */
  basePlayerSpeed: 15.5,
  playerRadius: 0.85,
  playerSpawnX: 0,
  playerSpawnZ: 44.5,

  /** Timer */
  urgentTimeSeconds: 15,

  /** Task trigger radius & cooldowns */
  taskTriggerRadius: 3.1,
  popupDurationSeconds: 2.1,
  lockedCooldownSeconds: 1.5,
  cancelCooldownSeconds: 1.2,
  maxDeltaTime: 0.05,
} as const;

export type BuildingId =
  | 'gate'
  | 'admin'
  | 'ablock'
  | 'bblock'
  | 'cblock'
  | 'library'
  | 'science'
  | 'computer'
  | 'auditorium'
  | 'amphitheatre'
  | 'canteen'
  | 'sports'
  | 'hostel'
  | 'lp';
