import type { BuildingId } from './config';
import type { BenchSpot, CampusBuilding, TreeSpot, WalkPath } from './types';

/**
 * Spatial blueprint inspired by Hansraj College, University of Delhi (North Campus).
 * World coordinates span X: [-72, 72] and Z: [-54, 54], with Gate 1 on the South side (+Z).
 */
export const HANSRAJ_BUILDINGS: CampusBuilding[] = [
  // Iconic Main Entrance Gate (Gate 1 on Mahatma Hans Raj Marg) — non-solid arch to walk under
  {
    id: 'gate',
    name: 'Gate 1 · Main Entrance',
    shortName: 'Gate 1',
    x: 0,
    z: 50,
    w: 14,
    d: 3.6,
    h: 6.5,
    solid: false,
    style: 'gate_arch',
    roofColor: 0x8b2f26,
    accentHex: '#B91C1C',
    mapColorHex: '#991B1B',
    facing: 'south',
    markerX: 0,
    markerZ: 45,
  },

  // Famous "Lovers Point" (LP) central student hangout plaza — open walkable quad
  {
    id: 'lp',
    name: 'Lovers Point (LP)',
    shortName: 'LP Plaza',
    x: 0,
    z: 10,
    w: 16,
    d: 14,
    h: 0.4,
    solid: false,
    style: 'open_plaza',
    roofColor: 0xe6dac3,
    accentHex: '#D97706',
    mapColorHex: '#FDE68A',
    facing: 'south',
    markerX: 0,
    markerZ: 17.5,
  },

  // Admin Block & Principal's Office (South-West of LP)
  {
    id: 'admin',
    name: 'Admin Block',
    shortName: 'Admin',
    x: -31,
    z: 31,
    w: 22,
    d: 11,
    h: 8.5,
    solid: true,
    style: 'admin_portico',
    roofColor: 0x8f3428,
    accentHex: '#DC2626',
    mapColorHex: '#B94A3B',
    facing: 'east',
    markerX: -17.5,
    markerZ: 31,
  },

  // A-Block (Arts & Commerce Wing, West-Mid)
  {
    id: 'ablock',
    name: 'A-Block (Arts)',
    shortName: 'A-Block',
    x: -44,
    z: 4,
    w: 20,
    d: 13,
    h: 9.5,
    solid: true,
    style: 'brick_academic',
    roofColor: 0x9b3e2e,
    accentHex: '#E76F51',
    mapColorHex: '#C2533D',
    facing: 'east',
    markerX: -31.2,
    markerZ: 4,
  },

  // Science Block & Labs (North-West wing)
  {
    id: 'science',
    name: 'Science Block',
    shortName: 'Science',
    x: -44,
    z: -24,
    w: 22,
    d: 13,
    h: 10.5,
    solid: true,
    style: 'science_lab',
    roofColor: 0x0f766e,
    accentHex: '#0891B2',
    mapColorHex: '#0E7490',
    facing: 'south',
    markerX: -44,
    markerZ: -14.8,
  },

  // Computer Lab Wing (North-West inner)
  {
    id: 'computer',
    name: 'Computer Lab',
    shortName: 'CS Lab',
    x: -22,
    z: -36,
    w: 16,
    d: 10,
    h: 8.0,
    solid: true,
    style: 'computer_wing',
    roofColor: 0x3730a3,
    accentHex: '#4F46E5',
    mapColorHex: '#4338CA',
    facing: 'south',
    markerX: -22,
    markerZ: -28.4,
  },

  // B-Block (Main Academic Classrooms — iconic North-Center hall)
  {
    id: 'bblock',
    name: 'B-Block (Classrooms)',
    shortName: 'B-Block',
    x: 0,
    z: -34,
    w: 22,
    d: 12,
    h: 11.2,
    solid: true,
    style: 'brick_academic',
    roofColor: 0x6d28d9,
    accentHex: '#7C3AED',
    mapColorHex: '#6D28D9',
    facing: 'south',
    markerX: 0,
    markerZ: -25.2,
  },

  // Central Library (RFID Automated — centrally positioned north of LP)
  {
    id: 'library',
    name: 'Central Library',
    shortName: 'Library',
    x: 0,
    z: -11,
    w: 18,
    d: 11,
    h: 8.8,
    solid: true,
    style: 'library_glass',
    roofColor: 0x0d9488,
    accentHex: '#0D9488',
    mapColorHex: '#0F766E',
    facing: 'south',
    markerX: 0,
    markerZ: -2.8,
  },

  // Auditorium (600-seat AC Hall, North-East)
  {
    id: 'auditorium',
    name: 'Auditorium',
    shortName: 'Auditorium',
    x: 26,
    z: -34,
    w: 20,
    d: 13,
    h: 10.8,
    solid: true,
    style: 'auditorium',
    roofColor: 0x9f1239,
    accentHex: '#E11D48',
    mapColorHex: '#BE123C',
    facing: 'south',
    markerX: 26,
    markerZ: -24.8,
  },

  // C-Block (Seminar & Commerce Wing, East-Mid)
  {
    id: 'cblock',
    name: 'C-Block (Commerce)',
    shortName: 'C-Block',
    x: 27,
    z: -2,
    w: 17,
    d: 12,
    h: 9.2,
    solid: true,
    style: 'brick_academic',
    roofColor: 0x1d4ed8,
    accentHex: '#2563EB',
    mapColorHex: '#2563EB',
    facing: 'west',
    markerX: 15.8,
    markerZ: -2,
  },

  // Open-Air Amphitheatre (Right beside Auditorium & LP)
  {
    id: 'amphitheatre',
    name: 'Amphitheatre',
    shortName: 'Amphi',
    x: 26,
    z: 17,
    w: 14,
    d: 12,
    h: 2.2,
    solid: false,
    style: 'open_plaza',
    roofColor: 0xd6c6a8,
    accentHex: '#B45309',
    mapColorHex: '#E7D8B5',
    facing: 'west',
    markerX: 18,
    markerZ: 17,
  },

  // College Canteen & Nescafé (South-East buzzing hub)
  {
    id: 'canteen',
    name: 'Canteen & Nescafé',
    shortName: 'Canteen',
    x: 28,
    z: 36,
    w: 18,
    d: 11,
    h: 6.4,
    solid: true,
    style: 'canteen',
    roofColor: 0xd97706,
    accentHex: '#F59E0B',
    mapColorHex: '#D97706',
    facing: 'north',
    markerX: 28,
    markerZ: 27.6,
  },

  // Hansraj Hostel (North-East residential block)
  {
    id: 'hostel',
    name: 'Hansraj Hostel',
    shortName: 'Hostel',
    x: 54,
    z: -22,
    w: 16,
    d: 18,
    h: 11.0,
    solid: true,
    style: 'hostel',
    roofColor: 0x9a3412,
    accentHex: '#EA580C',
    mapColorHex: '#C2410C',
    facing: 'west',
    markerX: 43.2,
    markerZ: -22,
  },

  // Sports Complex & Electronic Shooting Range (Far East)
  {
    id: 'sports',
    name: 'Shooting Range & Gym',
    shortName: 'Sports',
    x: 54,
    z: 24,
    w: 16,
    d: 16,
    h: 7.4,
    solid: true,
    style: 'sports_range',
    roofColor: 0x15803d,
    accentHex: '#16A34A',
    mapColorHex: '#16A34A',
    facing: 'west',
    markerX: 43.2,
    markerZ: 24,
  },
];

export const HANSRAJ_BUILDING_MAP: Record<BuildingId, CampusBuilding> =
  HANSRAJ_BUILDINGS.reduce(
    (acc, b) => {
      acc[b.id] = b;
      return acc;
    },
    {} as Record<BuildingId, CampusBuilding>,
  );

export const HANSRAJ_PATHS: WalkPath[] = [
  // Central axial spine: Gate 1 -> LP -> Library -> B-Block
  { x: 0, z: 27, w: 9, d: 46 },
  { x: 0, z: -18, w: 9, d: 18 },

  // Grand cross avenue south of Library connecting A-Block <-> LP <-> C-Block <-> Sports/Hostel
  { x: 0, z: 2.5, w: 86, d: 6.5 },

  // North academic boulevard connecting Science Block <-> Computer Lab <-> B-Block <-> Auditorium <-> Hostel
  { x: 4, z: -22.5, w: 98, d: 6.5 },

  // South avenue connecting Admin <-> Gate <-> Canteen <-> Sports
  { x: 4, z: 33, w: 90, d: 6.0 },

  // West avenue connecting Science <-> A-Block <-> Admin
  { x: -24, z: 6, w: 6.5, d: 58 },
  { x: -44, z: -12, w: 6.5, d: 24 },

  // East avenue connecting Hostel <-> C-Block <-> Amphitheatre <-> Canteen <-> Sports
  { x: 41.5, z: 4, w: 6.5, d: 64 },
  { x: 16, z: 2, w: 6.5, d: 62 },

  // Connecting shortcut spurs
  { x: -34, z: 4, w: 18, d: 5.5 },
  { x: -13, z: 10, w: 28, d: 5.5 },
  { x: 15, z: 17, w: 18, d: 5.5 },
  { x: 26, z: -18, w: 6, d: 16 },
  { x: 28, z: 28, w: 12, d: 5.5 },
];

export const HANSRAJ_BENCHES: BenchSpot[] = [
  // Around Lovers Point
  { x: -9.5, z: 13.5, rotY: Math.PI / 2 },
  { x: 9.5, z: 13.5, rotY: Math.PI / 2 },
  { x: -7, z: 5, rotY: 0 },
  { x: 7, z: 5, rotY: 0 },
  // Near Gate 1 walkway
  { x: -6.8, z: 39, rotY: Math.PI / 2 },
  { x: 6.8, z: 39, rotY: Math.PI / 2 },
  // Near Library courtyard
  { x: -12, z: -7, rotY: 0 },
  { x: 12, z: -7, rotY: 0 },
  // Near Canteen
  { x: 22, z: 25.5, rotY: 0 },
  { x: 34, z: 25.5, rotY: 0 },
  // Near Science Block lawn
  { x: -33, z: -14, rotY: 0 },
  // Near Hostel garden
  { x: 44, z: -8, rotY: Math.PI / 2 },
];

/** Placed around open lawns & perimeter to frame Hansraj's lush green North Campus canopy */
export const HANSRAJ_TREES: TreeSpot[] = [
  // Perimeter neem / ashoka grove (North)
  { x: -64, z: -46, scale: 1.25, solidRadius: 0.9 },
  { x: -50, z: -45, scale: 1.1, solidRadius: 0.9 },
  { x: -34, z: -46, scale: 1.2, solidRadius: 0.9 },
  { x: -10, z: -46, scale: 1.15, solidRadius: 0.9 },
  { x: 12, z: -46, scale: 1.25, solidRadius: 0.9 },
  { x: 41, z: -46, scale: 1.15, solidRadius: 0.9 },
  { x: 60, z: -44, scale: 1.25, solidRadius: 0.9 },

  // Perimeter West
  { x: -64, z: -28, scale: 1.2, solidRadius: 0.9 },
  { x: -64, z: -6, scale: 1.1, solidRadius: 0.9 },
  { x: -63, z: 16, scale: 1.25, solidRadius: 0.9 },
  { x: -62, z: 36, scale: 1.15, solidRadius: 0.9 },
  { x: -52, z: 46, scale: 1.05, solidRadius: 0.9 },

  // Perimeter South
  { x: -34, z: 46, scale: 1.15, solidRadius: 0.9 },
  { x: -18, z: 45, scale: 1.1, solidRadius: 0.9 },
  { x: 18, z: 46, scale: 1.2, solidRadius: 0.9 },
  { x: 40, z: 46, scale: 1.15, solidRadius: 0.9 },
  { x: 60, z: 45, scale: 1.25, solidRadius: 0.9 },

  // Perimeter East
  { x: 66, z: -4, scale: 1.1, solidRadius: 0.9 },
  { x: 66, z: 6, scale: 1.2, solidRadius: 0.9 },
  { x: 66, z: 38, scale: 1.15, solidRadius: 0.9 },

  // Inner campus shade trees (carefully clear of walkways & markers)
  { x: -13, z: 22, scale: 1.15, solidRadius: 0.85 },
  { x: -36, z: -8, scale: 1.0, solidRadius: 0.85 },
  { x: -33, z: 18, scale: 1.05, solidRadius: 0.85 },
  { x: -53, z: 24, scale: 1.15, solidRadius: 0.85 },
  { x: -13, z: -16, scale: 1.05, solidRadius: 0.85 },
  { x: 13, z: -16, scale: 1.05, solidRadius: 0.85 },
  { x: 35, z: -12, scale: 1.1, solidRadius: 0.85 },
  { x: 54, z: -7, scale: 1.1, solidRadius: 0.85 },
  { x: 54, z: 11, scale: 1.05, solidRadius: 0.85 },
  { x: -54, z: 6, scale: 1.0, solidRadius: 0.85 },
  { x: 36, z: 12, scale: 0.95, solidRadius: 0.8 },
];

export const SPORTS_COURT_SPOT = { x: 55, z: 3, w: 14, d: 8.5 };
export const CRICKET_FIELD_SPOT = { x: -49, z: 27, rx: 9.5, rz: 10.5 };

const ROUTE_SPINE: Array<[number, number]> = [
  [0, 44],
  [0, 21.5],
  [10.2, 16],
  [10.2, 2.5],
  [0, -2.5],
];

const ROUTE_LP_WEST: Array<[number, number]> = [
  [-10.2, 16],
  [-10.2, 2.5],
  [-24, 2.5],
  [-24, 33],
];

const ROUTE_NORTH_BLVD: Array<[number, number]> = [
  [-42, -22.5],
  [-22, -22.5],
  [0, -22.5],
  [26, -22.5],
  [41.5, -22.5],
];

const ROUTE_EAST_AVE: Array<[number, number]> = [
  [41.5, -22.5],
  [41.5, 2.5],
  [41.5, 33],
];

const ROUTE_SOUTH_AVE: Array<[number, number]> = [
  [-24, 33],
  [0, 33],
  [28, 33],
  [41.5, 33],
];

const ROUTE_INNER_EAST: Array<[number, number]> = [
  [16, -22.5],
  [16, 2.5],
  [16, 17],
  [16, 33],
];

const ROUTE_WEST_WING: Array<[number, number]> = [
  [-24, -22.5],
  [-24, 2.5],
  [-38, 2.5],
  [-44, -12],
];

const ROUTE_AMPHI_CANTEEN: Array<[number, number]> = [
  [16, 17],
  [16, 28],
  [28, 28],
  [41.5, 28],
];

export const HANSRAJ_NPCS: Array<{
  id: string;
  role: 'student' | 'professor';
  waypoints: Array<[number, number]>;
  speed: number;
  startIndex: number;
  direction: 1 | -1;
  primaryColor: number;
  secondaryColor: number;
  skinColor: number;
}> = [
  // Students (vibrant hoodies/kurtas + backpacks)
  { id: 'stu-1', role: 'student', waypoints: ROUTE_SPINE, speed: 4.8, startIndex: 0, direction: 1, primaryColor: 0xe11d48, secondaryColor: 0xfde047, skinColor: 0xdca574 },
  { id: 'stu-2', role: 'student', waypoints: ROUTE_SPINE, speed: 5.3, startIndex: 3, direction: -1, primaryColor: 0x0d9488, secondaryColor: 0xfb923c, skinColor: 0xe8bc94 },
  { id: 'stu-3', role: 'student', waypoints: ROUTE_LP_WEST, speed: 4.6, startIndex: 1, direction: 1, primaryColor: 0x7c3aed, secondaryColor: 0xf472b6, skinColor: 0xc98f61 },
  { id: 'stu-4', role: 'student', waypoints: ROUTE_LP_WEST, speed: 5.1, startIndex: 3, direction: -1, primaryColor: 0xea580c, secondaryColor: 0x38bdf8, skinColor: 0xf0c9a3 },
  { id: 'stu-5', role: 'student', waypoints: ROUTE_NORTH_BLVD, speed: 5.2, startIndex: 1, direction: 1, primaryColor: 0x2563eb, secondaryColor: 0xfacc15, skinColor: 0xd69e70 },
  { id: 'stu-6', role: 'student', waypoints: ROUTE_NORTH_BLVD, speed: 4.9, startIndex: 3, direction: -1, primaryColor: 0x16a34a, secondaryColor: 0xfef08a, skinColor: 0xc48b5e },
  { id: 'stu-7', role: 'student', waypoints: ROUTE_EAST_AVE, speed: 5.0, startIndex: 0, direction: 1, primaryColor: 0xdb2777, secondaryColor: 0x67e8f9, skinColor: 0xe4b58b },
  { id: 'stu-8', role: 'student', waypoints: ROUTE_EAST_AVE, speed: 4.5, startIndex: 2, direction: -1, primaryColor: 0xd97706, secondaryColor: 0x4f46e5, skinColor: 0xd1986a },
  { id: 'stu-9', role: 'student', waypoints: ROUTE_SOUTH_AVE, speed: 5.4, startIndex: 0, direction: 1, primaryColor: 0x0891b2, secondaryColor: 0xfb7185, skinColor: 0xebc29d },
  { id: 'stu-10', role: 'student', waypoints: ROUTE_SOUTH_AVE, speed: 4.7, startIndex: 2, direction: -1, primaryColor: 0x4f46e5, secondaryColor: 0x34d399, skinColor: 0xc68e63 },
  { id: 'stu-11', role: 'student', waypoints: ROUTE_INNER_EAST, speed: 4.8, startIndex: 1, direction: 1, primaryColor: 0xbe123c, secondaryColor: 0xfcd34d, skinColor: 0xdead80 },
  { id: 'stu-12', role: 'student', waypoints: ROUTE_WEST_WING, speed: 5.0, startIndex: 0, direction: 1, primaryColor: 0x059669, secondaryColor: 0xc084fc, skinColor: 0xd29c70 },
  { id: 'stu-13', role: 'student', waypoints: ROUTE_AMPHI_CANTEEN, speed: 4.9, startIndex: 1, direction: 1, primaryColor: 0xf59e0b, secondaryColor: 0x0ea5e9, skinColor: 0xe6b992 },
  { id: 'stu-14', role: 'student', waypoints: ROUTE_AMPHI_CANTEEN, speed: 4.4, startIndex: 3, direction: -1, primaryColor: 0x9333ea, secondaryColor: 0xfde68a, skinColor: 0xc99267 },
  { id: 'stu-15', role: 'student', waypoints: ROUTE_SPINE, speed: 4.3, startIndex: 2, direction: -1, primaryColor: 0x0284c7, secondaryColor: 0xf97316, skinColor: 0xe2b188 },
  { id: 'stu-16', role: 'student', waypoints: ROUTE_INNER_EAST, speed: 5.1, startIndex: 3, direction: -1, primaryColor: 0x65a30d, secondaryColor: 0xfb7185, skinColor: 0xcf976a },

  // Professors (formal blazers, spectacles, leather briefcases, calm stroll pace)
  { id: 'prof-1', role: 'professor', waypoints: ROUTE_NORTH_BLVD, speed: 3.1, startIndex: 0, direction: 1, primaryColor: 0x1e293b, secondaryColor: 0x991b1b, skinColor: 0xdba778 },
  { id: 'prof-2', role: 'professor', waypoints: ROUTE_NORTH_BLVD, speed: 2.9, startIndex: 4, direction: -1, primaryColor: 0x5b4636, secondaryColor: 0x0f766e, skinColor: 0xc89265 },
  { id: 'prof-3', role: 'professor', waypoints: ROUTE_SPINE, speed: 3.2, startIndex: 4, direction: -1, primaryColor: 0x1e3a5f, secondaryColor: 0xb45309, skinColor: 0xe2b58e },
  { id: 'prof-4', role: 'professor', waypoints: ROUTE_LP_WEST, speed: 2.8, startIndex: 2, direction: 1, primaryColor: 0x4c1d3d, secondaryColor: 0xfde68a, skinColor: 0xd19c70 },
  { id: 'prof-5', role: 'professor', waypoints: ROUTE_EAST_AVE, speed: 3.0, startIndex: 1, direction: 1, primaryColor: 0x334155, secondaryColor: 0x1d4ed8, skinColor: 0xc68e62 },
  { id: 'prof-6', role: 'professor', waypoints: ROUTE_WEST_WING, speed: 2.9, startIndex: 2, direction: -1, primaryColor: 0x3f3f46, secondaryColor: 0x7c2d12, skinColor: 0xe0b289 },
  { id: 'prof-7', role: 'professor', waypoints: ROUTE_INNER_EAST, speed: 3.1, startIndex: 0, direction: 1, primaryColor: 0x264653, secondaryColor: 0xe9c46a, skinColor: 0xd49d70 },
];
