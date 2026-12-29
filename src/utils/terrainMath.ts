// Deterministic procedural terrain, coastal road, lake basin, and hotel plateau math
// Shared by the 3D terrain mesh, road, props, car physics, and exterior character walk.

export const WORLD_SIZE = 260;
export const WATER_LEVEL = 0.0;

export const HOTEL_PLAZA = { x: -2, z: -48, radius: 16, elevation: 2.6 };
export const PARKING_ZONE = { x: -2, z: -38.5, radius: 8.5 };
export const HOTEL_ENTRANCE = { x: -2, z: -47.2, radius: 3.4 };
export const PIER_POS = { x: -6.5, z: 8 };
export const LAKE_PIN_POS = { x: -25, z: 12 };

export const CAR_START = {
  x: getRoadCenterX(62),
  z: 62,
  rotationY: Math.atan2(getRoadCenterX(58) - getRoadCenterX(62), 58 - 62),
};

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Fast deterministic 2D value noise + FBM + ridged noise for Andean mountain crests
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2D(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.48;
  }
  return value;
}

export function ridgedNoise(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const n = noise2D(x * freq, z * freq) * 2 - 1;
    const ridge = 1 - Math.abs(n);
    value += ridge * ridge * amp;
    freq *= 2.02;
    amp *= 0.48;
  }
  return value;
}

/**
 * Center X coordinate of the coastal road as a function of Z.
 * Road runs from Z = +74 (south entry) to Z = -42 (hotel drop-off).
 */
export function getRoadCenterX(z: number): number {
  return (
    10.5 +
    Math.sin(z * 0.052) * 5.8 -
    Math.exp(-Math.pow((z + 42) / 24, 2)) * 9.5
  );
}

/**
 * Target elevation along the coastal road (gently climbs toward the hotel terrace).
 */
export function getRoadElevation(z: number): number {
  const t = smoothstep(55, -42, z);
  return 1.55 + t * (HOTEL_PLAZA.elevation - 1.55);
}

/**
 * Signed/unsigned distance to the road spine for Z in [-44, 78].
 */
export function getDistanceToRoad(x: number, z: number): number {
  const clampedZ = clamp(z, -43, 82);
  const rx = getRoadCenterX(clampedZ);
  return Math.hypot(x - rx, z - clampedZ);
}

/**
 * Returns 0..1 lake basin depth factor (1 = deep center of lake, 0 = outside lake).
 */
export function getLakeMask(x: number, z: number): number {
  // Organic lake center on the west side of the coastal road
  const lx = (x + 33) / 36;
  const lz = (z - 12) / 48;
  const warp = (fbm(x * 0.035 + 4.1, z * 0.035 - 2.3, 3) - 0.5) * 0.42;
  const dist = Math.hypot(lx, lz) + warp;
  const baseLake = 1 - smoothstep(0.62, 1.04, dist);

  // Keep lake cleanly separated from road and hotel plateau
  const dRoad = getDistanceToRoad(x, z);
  const roadKeepout = smoothstep(6.2, 12.2, dRoad);

  const dPlaza = Math.hypot(x - HOTEL_PLAZA.x, z - HOTEL_PLAZA.z);
  const plazaKeepout = smoothstep(15.5, 24.0, dPlaza);

  // Also ensure lake stays west of the road
  const roadX = getRoadCenterX(clamp(z, -43, 82));
  const westOfRoad = smoothstep(roadX - 4.0, roadX - 11.5, x);

  return baseLake * roadKeepout * plazaKeepout * westOfRoad;
}

/**
 * Computes the exact ground elevation Y at any world coordinate (x, z).
 */
export function getTerrainHeight(x: number, z: number): number {
  // Dramatic Andean/Patagonian mountain backdrop around the valley
  const mountainNoise =
    ridgedNoise(x * 0.017 + 1.4, z * 0.017 - 0.8, 4) * 26 +
    fbm(x * 0.045 - 3.2, z * 0.045 + 2.1, 3) * 6.5;

  // Distance from road and lake valley keeps the central corridor low and scenic
  const dRoad = getDistanceToRoad(x, z);
  const dPlaza = Math.hypot(x - HOTEL_PLAZA.x, z - HOTEL_PLAZA.z);

  // Lake valley bowl keeps mountains pushed back across the far western shore
  const valleyDist = Math.hypot((x + 18) / 48, (z - 4) / 64);
  const mountainEnvelope = smoothstep(0.72, 1.42, valleyDist);

  // Eastern ridge rises right behind the road for that dramatic Valadero-style canyon feel
  const roadX = getRoadCenterX(clamp(z, -43, 82));
  const eastSideLift = smoothstep(roadX + 8, roadX + 42, x) * 0.95;

  // North peaks framing the hotel from behind
  const northBackdrop = smoothstep(-58, -96, z) * 1.15;

  // Combine natural mountain relief
  const ridgeWeight = clamp(
    Math.max(mountainEnvelope, eastSideLift, northBackdrop),
    0,
    1.25
  );
  let h = 1.6 + mountainNoise * ridgeWeight;

  // Carve lake basin below WATER_LEVEL (0.0)
  const lakeMask = getLakeMask(x, z);
  if (lakeMask > 0.001) {
    const lakeBed = -4.6 * lakeMask + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * 0.5;
    h = h * (1 - lakeMask) + lakeBed * lakeMask;
  }

  // Smoothly grade the coastal roadbed
  const roadFlat = 1 - smoothstep(4.2, 10.5, dRoad);
  if (roadFlat > 0.001) {
    const roadH = getRoadElevation(clamp(z, -43, 82));
    h = h * (1 - roadFlat) + roadH * roadFlat;
  }

  // Flatten the hotel plateau & parking plaza
  const plazaFlat = 1 - smoothstep(HOTEL_PLAZA.radius - 2, HOTEL_PLAZA.radius + 9, dPlaza);
  if (plazaFlat > 0.001) {
    h = h * (1 - plazaFlat) + HOTEL_PLAZA.elevation * plazaFlat;
  }

  return h;
}

/**
 * Computes approximate terrain surface normal at (x, z) via finite differences.
 */
export function getTerrainNormal(x: number, z: number): [number, number, number] {
  const eps = 0.6;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);

  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

/**
 * Checks whether a point is valid for the car to drive on (keeps car out of deep water,
 * off steep cliffs, and outside the hotel building footprint).
 */
export function isPositionDriveable(x: number, z: number): boolean {
  if (x < -82 || x > 68 || z < -62 || z > 72) return false;

  // Keep car outside hotel building footprint (building sits around z: -63..-47.5, x: -16..12)
  if (x > -17.2 && x < 13.2 && z < -46.8 && z > -65) return false;

  const h = getTerrainHeight(x, z);
  if (h < WATER_LEVEL + 0.48) return false;
  if (h > 4.6) return false;

  // Prevent climbing super steep slopes
  const [, ny] = getTerrainNormal(x, z);
  if (ny < 0.86) return false;

  return true;
}

/**
 * Checks whether the player on foot can walk at exterior (x, z).
 */
export function isPositionWalkableExterior(x: number, z: number): boolean {
  if (x < -76 || x > 60 || z < -60 || z > 70) return false;
  // Hotel solid walls (allow stepping right up to entrance at z = -47.2, x ∈ [-5, 1])
  if (x > -15.5 && x < 11.5 && z < -47.6 && z > -63) return false;
  const h = getTerrainHeight(x, z);
  if (h < WATER_LEVEL + 0.35) return false;
  if (h > 5.2) return false;
  const [, ny] = getTerrainNormal(x, z);
  if (ny < 0.82) return false;
  return true;
}
