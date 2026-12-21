import { bridgeHeight, veniceBridges } from '../missions/veniceBridges';
import { pointInFloorZone, pointToSegmentDist } from '../sim/math';
import type { FloorZone, MissionDefinition } from '../sim/types';
import { fbm } from './materials';

/**
 * Seamless authored world outside the playable rectangle.
 * Wide enough that a fully zoomed-out 16:9 view of the mission still lands on sculpted ground.
 */
export const WORLD_MARGIN = 112;

const FIELD_STEP = 1.0;

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export interface TerrainField {
  originX: number;
  originZ: number;
  cols: number;
  rows: number;
  step: number;
  /** Sculpted ground height (water basins dip negative below y=0). */
  height: Float32Array;
  /** Walkable/actor surface height (clamped to water plane y=0.04 over open water). */
  actorHeight: Float32Array;
  /** Signed distance to water shoreline in meters: >0 on land, <0 in water. */
  shoreDist: Float32Array;
  /** 1 where a wooden pier/dock spans over water, else 0. */
  pierMask: Uint8Array;
  /** 1 where water is the top surface (not covered by land or pier). */
  waterMask: Uint8Array;
  /** True if the mission has any water at all. */
  hasWater: boolean;
}

const fieldCache = new WeakMap<MissionDefinition, TerrainField>();

const clampToPlayable = (v: number, max: number): number => Math.min(max - 0.25, Math.max(0.25, v));

/** Tile size for the static floor-zone index. Small enough that a cell rarely holds more than the zones covering that spot. */
const ZONE_CELL = 4;

interface GroundZoneGrid {
  cols: number;
  rows: number;
  cell: number;
  offsets: Uint32Array;
  indices: Uint32Array;
}

/**
 * Floor-0 zones whose rectangle may cover each playable tile, stored in definition order.
 * Margin samples query the clamped inset, which lands in this same grid.
 */
const buildGroundZoneGrid = (
  zones: ReadonlyArray<Omit<FloorZone, 'currentLighting'>>,
  mapWidth: number,
  mapDepth: number,
): GroundZoneGrid => {
  const cell = ZONE_CELL;
  const cols = Math.max(1, Math.floor(mapWidth / cell) + 1);
  const rows = Math.max(1, Math.floor(mapDepth / cell) + 1);
  const cellCount = cols * rows;
  const counts = new Uint32Array(cellCount);
  const spanC0 = new Int32Array(zones.length);
  const spanR0 = new Int32Array(zones.length);
  const spanC1 = new Int32Array(zones.length);
  const spanR1 = new Int32Array(zones.length);
  const listed = new Uint8Array(zones.length);

  for (let i = 0; i < zones.length; i++) {
    const zone = zones[i]!;
    if (zone.floor !== 0) continue;
    const maxX = zone.x + zone.w;
    const maxZ = zone.z + zone.d;
    if (!(maxX >= zone.x) || !(maxZ >= zone.z)) continue;
    let c0 = Math.floor(zone.x / cell);
    let c1 = Math.floor(maxX / cell);
    let r0 = Math.floor(zone.z / cell);
    let r1 = Math.floor(maxZ / cell);
    if (c1 < 0 || r1 < 0 || c0 >= cols || r0 >= rows) continue;
    if (c0 < 0) c0 = 0;
    if (r0 < 0) r0 = 0;
    if (c1 >= cols) c1 = cols - 1;
    if (r1 >= rows) r1 = rows - 1;
    listed[i] = 1;
    spanC0[i] = c0;
    spanR0[i] = r0;
    spanC1[i] = c1;
    spanR1[i] = r1;
    for (let r = r0; r <= r1; r++) {
      const row = r * cols;
      for (let c = c0; c <= c1; c++) counts[row + c]!++;
    }
  }

  const offsets = new Uint32Array(cellCount + 1);
  for (let i = 0; i < cellCount; i++) offsets[i + 1] = offsets[i]! + counts[i]!;
  const indices = new Uint32Array(offsets[cellCount]!);
  // Copy the prefix starts. Filling must not alias `offsets`.
  const cursor = new Uint32Array(offsets.subarray(0, cellCount));

  for (let i = 0; i < zones.length; i++) {
    if (!listed[i]) continue;
    const c0 = spanC0[i]!;
    const c1 = spanC1[i]!;
    const r0 = spanR0[i]!;
    const r1 = spanR1[i]!;
    for (let r = r0; r <= r1; r++) {
      const row = r * cols;
      for (let c = c0; c <= c1; c++) {
        const at = row + c;
        indices[cursor[at]!] = i;
        cursor[at]!++;
      }
    }
  }

  return { cols, rows, cell, offsets, indices };
};

/** Scratch for the hot sample loop so a ground resolve does not allocate. */
let resolvedZone: Omit<FloorZone, 'currentLighting'> | null = null;
let resolvedElevation: number | null = null;

/**
 * Highest floor-0 zone at (x, z). When `needElevation` is set, also the highest
 * authored elevation there (a later zone may own the surface and not the height).
 */
const resolveGroundAt = (
  zones: ReadonlyArray<Omit<FloorZone, 'currentLighting'>>,
  grid: GroundZoneGrid,
  x: number,
  z: number,
  needElevation: boolean,
): void => {
  const c = Math.min(grid.cols - 1, Math.max(0, Math.floor(x / grid.cell)));
  const r = Math.min(grid.rows - 1, Math.max(0, Math.floor(z / grid.cell)));
  const at = r * grid.cols + c;
  const start = grid.offsets[at]!;
  const end = grid.offsets[at + 1]!;
  const ids = grid.indices;
  resolvedZone = null;
  resolvedElevation = null;
  for (let i = end - 1; i >= start; i--) {
    const zone = zones[ids[i]!]!;
    if (!pointInFloorZone(x, z, zone)) continue;
    if (resolvedZone === null) resolvedZone = zone;
    if (!needElevation) return;
    if (resolvedElevation === null && zone.elevation !== undefined) resolvedElevation = zone.elevation;
    if (resolvedElevation !== null) return;
  }
};

/** Continuous scenic biome rule outside the playable rectangle so no edge ever shows. */
const sampleExtendedSurface = (
  mission: MissionDefinition,
  zones: ReadonlyArray<Omit<FloorZone, 'currentLighting'>>,
  grid: GroundZoneGrid,
  x: number,
  z: number,
): { surface: FloorZone['surface']; elevation: number; isPier: boolean; isBuilding: boolean } => {
  // A polygon excludes its far edge. Continue the open lagoon across that
  // last grid column as well, otherwise a thin bank appears at the map seam.
  if (mission.weather === 'lagoon_night' && x >= mission.mapWidth) {
    return { surface: 'water', elevation: -1.4, isPier: false, isBuilding: false };
  }
  if (mission.weather === 'lagoon_night' && z < 0 && x >= 422) {
    return z > -12 || x >= 574
      ? { surface: 'water', elevation: -1.4, isPier: false, isBuilding: false }
      : { surface: 'cobble', elevation: 0.44, isPier: false, isBuilding: false };
  }
  // A canal ribbon is clipped to the map, and a polygon excludes its far edge.
  // Carry the Lichtenberg canal across that last row so the south seam stays wet.
  if (mission.id === 'm1_berlin_1952' && Math.abs(x - 388) <= 7 && (z <= 0.6 || z >= mission.mapDepth - 0.6)) {
    return { surface: 'water', elevation: -1.4, isPier: false, isBuilding: false };
  }
  const inside = x >= 0 && z >= 0 && x <= mission.mapWidth && z <= mission.mapDepth;
  if (inside) {
    resolveGroundAt(zones, grid, x, z, true);
    const zTop = resolvedZone;
    const surface = zTop?.surface ?? (mission.weather === 'arctic_snow' ? 'snow' : 'grass');
    let elevation = resolvedElevation ?? 0;
    const hasAuthoredElev = resolvedElevation !== null;
    if (!hasAuthoredElev) {
      if (surface === 'wood') elevation = 0.52;
      else if (surface === 'water') elevation = -1.6;
      else if (surface === 'ice') elevation = 0.04;
      else if (surface === 'concrete' || surface === 'cobble' || surface === 'asphalt') elevation = 0.35;
      else elevation = 0.25;
    }
    return {
      surface,
      elevation,
      isPier: surface === 'wood',
      isBuilding: Boolean(zTop?.buildingId),
    };
  }

  // Outside playable bounds: continue the boundary zone naturally into scenic mountains/harbour/fjord
  const cx = clampToPlayable(x, mission.mapWidth);
  const cz = clampToPlayable(z, mission.mapDepth);
  resolveGroundAt(zones, grid, cx, cz, false);
  const edgeZone = resolvedZone;
  const edgeSurface = edgeZone?.surface ?? (mission.weather === 'arctic_snow' ? 'snow' : 'grass');

  if (mission.weather === 'harbour_mist') {
    // Open Victoria Harbour continues to the south, east (past the eastern quay), and southwest;
    // Kowloon hills rise behind the north/northwest!
    const inHarbour = edgeSurface === 'water' || z > 41 || (x > mission.mapWidth && z > 18);
    if (inHarbour) {
      // Distant scenic rocky islets far offshore for horizon richness
      const d1 = Math.hypot(x - (mission.mapWidth + 36), z - (mission.mapDepth + 24));
      const d2 = Math.hypot(x - -38, z - (mission.mapDepth + 18));
      const d3 = Math.hypot(x - 84, z - (mission.mapDepth + 44));
      const islet = Math.min(d1, d2, d3);
      if (islet < 12 + fbm(x * 0.1, z * 0.1, 71, 3) * 5) {
        const h = (1 - smoothstep(4, 15, islet)) * 4.2 + 0.3;
        return { surface: 'grass', elevation: h, isPier: false, isBuilding: false };
      }
      return { surface: 'water', elevation: -2.2, isPier: false, isBuilding: false };
    }
    const northRise = Math.max(0, -z) * 0.12 + Math.max(0, -x) * 0.11;
    const hillNoise = fbm(x * 0.035, z * 0.035, 29, 4) * 3.4;
    return {
      surface: edgeSurface === 'asphalt' || edgeSurface === 'concrete' ? edgeSurface : 'grass',
      elevation: 0.45 + northRise + (z < 0 || x < 0 ? hillNoise : hillNoise * 0.3),
      isPier: false,
      isBuilding: false,
    };
  }

  if (mission.weather === 'arctic_snow') {
    const inFjord = edgeSurface === 'ice' || edgeSurface === 'water' || x > mission.mapWidth;
    if (inFjord) {
      // Distant open-water icy leads far out on the fjord
      const lead = fbm(x * 0.04, z * 0.04, 88, 3);
      if (x > mission.mapWidth + 24 && lead > 0.64) {
        return { surface: 'water', elevation: -1.4, isPier: false, isBuilding: false };
      }
      return { surface: 'ice', elevation: 0.04, isPier: false, isBuilding: false };
    }
    const westRise = Math.max(0, -x) * 0.16 + Math.max(0, -z) * 0.1;
    const southRise = Math.max(0, z - mission.mapDepth) * 0.07;
    const ridgeNoise = fbm(x * 0.04, z * 0.04, 41, 4) * 3.8;
    return {
      surface: 'snow',
      elevation: (edgeZone?.elevation ?? 0.5) + westRise + southRise + ridgeNoise * 0.7,
      isPier: false,
      isBuilding: false,
    };
  }

  // Berlin: rolling suburban parkland & continuation of north road / east ditch
  const distOut = Math.max(0, -x, -z, x - mission.mapWidth, z - mission.mapDepth);
  const gentleHill = fbm(x * 0.03, z * 0.03, 17, 4) * 2.2 * smoothstep(2, 26, distOut);
  const keepRoad = edgeSurface === 'asphalt' && z >= 2 && z <= 17;
  return {
    surface: keepRoad ? 'asphalt' : edgeSurface === 'water' ? 'water' : 'grass',
    elevation: (edgeZone?.elevation ?? 0.35) + (keepRoad ? 0 : gentleHill),
    isPier: false,
    isBuilding: false,
  };
};

/** Two-pass Chamfer distance transform in meters (fast, exact to <2%). */
const chamferDistance = (mask: Uint8Array, targetVal: number, cols: number, rows: number, step: number): Float32Array => {
  const n = cols * rows;
  const dist = new Float32Array(n);
  for (let i = 0; i < n; i++) dist[i] = mask[i] === targetVal ? 0 : 1e5;
  const d1 = step;
  const d2 = step * Math.SQRT2;
  for (let r = 0; r < rows; r++) {
    const row = r * cols;
    for (let c = 0; c < cols; c++) {
      let v = dist[row + c]!;
      if (c > 0) v = Math.min(v, dist[row + c - 1]! + d1);
      if (r > 0) v = Math.min(v, dist[row - cols + c]! + d1);
      if (c > 0 && r > 0) v = Math.min(v, dist[row - cols + c - 1]! + d2);
      if (c < cols - 1 && r > 0) v = Math.min(v, dist[row - cols + c + 1]! + d2);
      dist[row + c] = v;
    }
  }
  for (let r = rows - 1; r >= 0; r--) {
    const row = r * cols;
    for (let c = cols - 1; c >= 0; c--) {
      let v = dist[row + c]!;
      if (c < cols - 1) v = Math.min(v, dist[row + c + 1]! + d1);
      if (r < rows - 1) v = Math.min(v, dist[row + cols + c]! + d1);
      if (c < cols - 1 && r < rows - 1) v = Math.min(v, dist[row + cols + c + 1]! + d2);
      if (c > 0 && r < rows - 1) v = Math.min(v, dist[row + cols + c - 1]! + d2);
      dist[row + c] = v;
    }
  }
  return dist;
};

/** Separable box blur (3 passes approximates a clean Gaussian for smooth terrain hills & embankments). */
const blurHeightField = (src: Float32Array, cols: number, rows: number, radius: number, lockMask: Uint8Array): Float32Array => {
  let a = new Float32Array(src);
  let b = new Float32Array(src.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let r = 0; r < rows; r++) {
      const row = r * cols;
      for (let c = 0; c < cols; c++) {
        if (lockMask[row + c]) {
          b[row + c] = a[row + c]!;
          continue;
        }
        let sum = 0;
        let cnt = 0;
        const c0 = Math.max(0, c - radius);
        const c1 = Math.min(cols - 1, c + radius);
        for (let k = c0; k <= c1; k++) {
          sum += a[row + k]!;
          cnt += 1;
        }
        b[row + c] = sum / cnt;
      }
    }
    for (let r = 0; r < rows; r++) {
      const row = r * cols;
      for (let c = 0; c < cols; c++) {
        if (lockMask[row + c]) {
          a[row + c] = b[row + c]!;
          continue;
        }
        let sum = 0;
        let cnt = 0;
        const r0 = Math.max(0, r - radius);
        const r1 = Math.min(rows - 1, r + radius);
        for (let k = r0; k <= r1; k++) {
          sum += b[k * cols + c]!;
          cnt += 1;
        }
        a[row + c] = sum / cnt;
      }
    }
  }
  return a;
};

export const getTerrainField = (mission: MissionDefinition): TerrainField => {
  const cached = fieldCache.get(mission);
  if (cached) return cached;

  const originX = -WORLD_MARGIN;
  const originZ = -WORLD_MARGIN;
  const totalW = mission.mapWidth + WORLD_MARGIN * 2;
  const totalD = mission.mapDepth + WORLD_MARGIN * 2;
  const cols = Math.ceil(totalW / FIELD_STEP) + 1;
  const rows = Math.ceil(totalD / FIELD_STEP) + 1;
  const n = cols * rows;

  const rawHeight = new Float32Array(n);
  const waterMask = new Uint8Array(n);
  const pierMask = new Uint8Array(n);
  const lockMask = new Uint8Array(n);
  let hasWater = false;

  const seed = mission.index * 37 + 11;
  const zones = mission.floorZones;
  const zoneGrid = buildGroundZoneGrid(zones, mission.mapWidth, mission.mapDepth);

  for (let r = 0; r < rows; r++) {
    const z = originZ + r * FIELD_STEP;
    const row = r * cols;
    for (let c = 0; c < cols; c++) {
      const x = originX + c * FIELD_STEP;
      const sample = sampleExtendedSurface(mission, zones, zoneGrid, x, z);
      const isWater = sample.surface === 'water';
      if (isWater) {
        waterMask[row + c] = 1;
        hasWater = true;
      }
      if (sample.isPier) pierMask[row + c] = 1;

      // Subtle organic rolling relief on non-flat surfaces (domain-warped FBM)
      const wx = x * 0.045 + (fbm(x * 0.02, z * 0.02, seed, 2) - 0.5) * 1.4;
      const wz = z * 0.045 + (fbm(x * 0.02 + 9, z * 0.02 - 4, seed + 3, 2) - 0.5) * 1.4;
      const macro = (fbm(wx, wz, seed + 7, 3) - 0.45) * 0.45;
      const micro = (fbm(x * 0.14, z * 0.14, seed + 19, 2) - 0.5) * 0.1;

      // Venice bridge elevations describe the playable deck. The banks under
      // the stair approaches must stay level with the adjoining pavement.
      let h = mission.weather === 'lagoon_night' && sample.surface === 'concrete' &&
        veniceBridges.some(b => Math.abs(b.alongX ? z-b.z : x-b.x) <= b.width/2 &&
          Math.abs(b.alongX ? x-b.x : z-b.z) <= b.run + 18) ? 0.44 : sample.elevation;
      if (sample.surface === 'grass' || sample.surface === 'snow' || sample.surface === 'dirt') {
        h += macro + micro;
      } else if (sample.surface === 'concrete' || sample.surface === 'cobble' || sample.surface === 'asphalt') {
        h += micro * 0.35;
      } else if (sample.surface === 'ice') {
        h += micro * 0.25;
      }

      rawHeight[row + c] = h;
      if (sample.isPier || sample.isBuilding) lockMask[row + c] = 1;
    }
  }

  // Compute unified signed distance to water shoreline (>0 land, <0 water)
  const distToWater = hasWater ? chamferDistance(waterMask, 1, cols, rows, FIELD_STEP) : new Float32Array(n).fill(50);
  const distToLand = hasWater ? chamferDistance(waterMask, 0, cols, rows, FIELD_STEP) : new Float32Array(n).fill(0);
  const shoreDist = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    shoreDist[i] = waterMask[i] ? -distToLand[i]! : distToWater[i]!;
  }

  // Smooth embankments & hillsides while keeping piers/buildings level
  const height = blurHeightField(rawHeight, cols, rows, 2, lockMask);

  // Carve smooth organic seabed under water and crisp seawall step at shoreline
  if (hasWater) {
    const contour = blurHeightField(shoreDist, cols, rows, 1, lockMask);
    for (let i = 0; i < n; i++) {
      const sd = shoreDist[i] = shoreDist[i]! * 0.15 + contour[i]! * 0.85;
      if (pierMask[i]) {
        // Piers sit cleanly above the water plane (water shader renders underneath them via depth/pilings)
        height[i] = 0.68;
      } else if (sd < 0) {
        const depth = Math.min(2.6, (-sd) * 0.32);
        height[i] = -depth;
      } else if (sd < 2.2 && !lockMask[i]) {
        // Gentle sloped rocky/granite seawall transition up from water level
        const t = smoothstep(0, 2.2, sd);
        height[i] = Math.max(0.14, height[i]! * (0.38 + 0.62 * t)) * Math.min(1, sd * 1.7);
      }
    }
  }

  // Flatten each building's exact footprint cleanly onto its center elevation so doors & walls never gap
  for (const b of mission.buildings) {
    const cx = Math.round((b.x + b.w * 0.5 - originX) / FIELD_STEP);
    const cz = Math.round((b.z + b.d * 0.5 - originZ) / FIELD_STEP);
    const padH =
      cx >= 0 && cx < cols && cz >= 0 && cz < rows ? Math.max(0.25, height[cz * cols + cx]!) : 0.35;
    const c0 = Math.max(0, Math.floor((b.x - 2 - originX) / FIELD_STEP));
    const c1 = Math.min(cols - 1, Math.ceil((b.x + b.w + 2 - originX) / FIELD_STEP));
    const r0 = Math.max(0, Math.floor((b.z - 2 - originZ) / FIELD_STEP));
    const r1 = Math.min(rows - 1, Math.ceil((b.z + b.d + 2 - originZ) / FIELD_STEP));
    for (let r = r0; r <= r1; r++) {
      const wz = originZ + r * FIELD_STEP;
      for (let c = c0; c <= c1; c++) {
        const wx = originX + c * FIELD_STEP;
        const idx = r * cols + c;
        if (waterMask[idx]) continue;
        const dx = Math.max(b.x - wx, 0, wx - (b.x + b.w));
        const dz = Math.max(b.z - wz, 0, wz - (b.z + b.d));
        const d = Math.hypot(dx, dz);
        if (d <= 0.01) height[idx] = padH;
        else if (d < 2.2) {
          const t = smoothstep(0, 2.2, d);
          height[idx] = padH * (1 - t) + height[idx]! * t;
        }
      }
    }
  }

  // Actor height matches ground on land/piers, and stays at water surface for swimming operatives
  const actorHeight = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    actorHeight[i] = waterMask[i] && !pierMask[i] ? 0.04 : Math.max(0.04, height[i]!);
  }

  if (mission.weather === 'lagoon_night') {
    // Keep water beneath the span. The bridge deck is a separate rendered mesh.
    for (const b of veniceBridges) {
      const radius = b.run + 2;
      for (let j = Math.floor((b.z - radius - originZ) / FIELD_STEP); j <= (b.z + radius - originZ) / FIELD_STEP; j++) {
        for (let i = Math.floor((b.x - radius - originX) / FIELD_STEP); i <= (b.x + radius - originX) / FIELD_STEP; i++) {
          const dx = originX + i * FIELD_STEP - b.x, dz = originZ + j * FIELD_STEP - b.z;
          const u = b.alongX ? dx : dz, v = b.alongX ? dz : dx;
          if (Math.abs(v) > b.width / 2 + 0.4) continue;
          const k = j * cols + i;
          if (Math.abs(u) < b.run * 0.64) height[k] = -1.2;
          else height[k] = Math.min(0.42, height[k]!);
          if (Math.abs(u) <= b.run) actorHeight[k] = bridgeHeight(b, u);
          else actorHeight[k] = Math.max(0.04, height[k]!);
        }
      }
    }
  }

  const field: TerrainField = {
    originX,
    originZ,
    cols,
    rows,
    step: FIELD_STEP,
    height,
    actorHeight,
    shoreDist,
    pierMask,
    waterMask,
    hasWater,
  };
  fieldCache.set(mission, field);
  return field;
};

const sampleGrid = (arr: Float32Array, field: TerrainField, x: number, z: number): number => {
  const fx = (x - field.originX) / field.step;
  const fz = (z - field.originZ) / field.step;
  const c0 = Math.max(0, Math.min(field.cols - 2, Math.floor(fx)));
  const r0 = Math.max(0, Math.min(field.rows - 2, Math.floor(fz)));
  const tx = Math.max(0, Math.min(1, fx - c0));
  const tz = Math.max(0, Math.min(1, fz - r0));
  const i00 = r0 * field.cols + c0;
  const a = arr[i00]! * (1 - tx) + arr[i00 + 1]! * tx;
  const b = arr[i00 + field.cols]! * (1 - tx) + arr[i00 + field.cols + 1]! * tx;
  return a * (1 - tz) + b * tz;
};

/**
 * Single source of truth for visual terrain elevation across the entire extended world.
 * `actor` keeps swimmers on the water surface (`y = 0.04`) while `ground` dips into the harbour bed.
 */
export const sampleTerrainHeight = (
  mission: MissionDefinition,
  x: number,
  z: number,
  kind: 'ground' | 'actor' = 'ground',
): number => {
  const field = getTerrainField(mission);
  return sampleGrid(kind === 'actor' ? field.actorHeight : field.height, field, x, z);
};

export const sampleShoreDistance = (mission: MissionDefinition, x: number, z: number): number => {
  const field = getTerrainField(mission);
  return sampleGrid(field.shoreDist, field, x, z);
};

export interface ShoreStone {
  x: number;
  z: number;
  scale: number;
  seed: number;
  isIce: boolean;
}

/** Natural coastal boulder clusters along non-pier organic shorelines (clustered, never ant-marched!). */
export const shoreDressing = (mission: MissionDefinition): ShoreStone[] => {
  const field = getTerrainField(mission);
  if (!field.hasWater) return [];
  const stones: ShoreStone[] = [];
  const snowy = mission.weather === 'arctic_snow';
  // Walk the shoreline contour using cluster noise so rocks appear in natural rocky outcrops, not evenly spaced dots
  for (let r = 4; r < field.rows - 4; r += 3) {
    for (let c = 4; c < field.cols - 4; c += 3) {
      const idx = r * field.cols + c;
      if (field.pierMask[idx]) continue;
      const sd = field.shoreDist[idx]!;
      if (sd < -0.3 || sd > 1.5) continue;
      const x = field.originX + c * field.step;
      const z = field.originZ + r * field.step;
      // Keep clear of buildings, walls, and doors
      if (mission.buildings.some((b) => x > b.x - 1.5 && x < b.x + b.w + 1.5 && z > b.z - 1.5 && z < b.z + b.d + 1.5)) continue;
      if (mission.walls.some((w) => pointToSegmentDist(x, z, w.x1, w.z1, w.x2, w.z2) < 1.6)) continue;
      // Low-frequency cluster mask creates natural headlands of 3–5 boulders with open seawall stretches between them
      const cluster = fbm(x * 0.09, z * 0.09, mission.index * 53 + 7, 3);
      if (cluster < 0.56) continue;
      const jx = (fbm(x * 0.4, z * 0.4, 3, 2) - 0.5) * 1.4;
      const jz = (fbm(x * 0.4 + 11, z * 0.4 - 7, 5, 2) - 0.5) * 1.4;
      const scale = 0.45 + (cluster - 0.56) * 2.1;
      stones.push({ x: x + jx, z: z + jz, scale, seed: r * 131 + c, isIce: snowy });
    }
  }
  return stones;
};
