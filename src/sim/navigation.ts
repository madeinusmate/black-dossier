import { getFloorZoneAt, isPointWalkableOnFloor, isSegmentBlockedForMovement } from './collision';
import { dist2D, floorToY, getDoorSegment, pointInFloorZone, pointToSegmentDist, segmentsIntersect } from './math';
import { missionObstacles } from './obstacles';
import { propsNear, wallsNear } from './spatial';
import type {
  DoorEntity,
  FloorId,
  FloorLink,
  FloorZone,
  OperativeRole,
  PathNode,
  Vec3,
  WorldState,
} from './types';

export const NAV_CELL_SIZE = 1.0;
const CELL_CLEARANCE = 0.32;
const GEOM_PAD = 2.5;

export interface NavOptions {
  canSwim: boolean;
  /** Boat routing: water cells only, no stairs. */
  waterOnly?: boolean;
  role?: OperativeRole;
  canOpenUnlockedDoors?: boolean;
  /** Probe only: treat locked doors as passable so the caller can name the one in the way. */
  allowLockedDoors?: boolean;
  maxIterations?: number;
  /** Hover previews must not inflate the pathfinding diagnostic. */
  countRequest?: boolean;
}

interface StaticNavLayer {
  width: number;
  depth: number;
  passable: Uint8Array;
  /** 1 when a wall or prop might cross an edge out of this cell. */
  needsGeom: Uint8Array;
  geomEdges: Uint8Array;
  edgeReady: Uint8Array;
  propPad: number;
  gen: number;
  searchStamp: number;
  gScore: Float64Array | null;
  seen: Uint32Array | null;
  closed: Uint32Array | null;
  parent: Int32Array | null;
  parentFloor: Int8Array | null;
  linkEdge: Int16Array | null;
}

interface NavCacheEntry {
  epoch: number;
  walls: WorldState['walls'];
  layers: Map<string, StaticNavLayer>;
}

// Zones, walls and props are rebuilt when a fence is cut (the wall array is replaced) or navEpoch
// bumps (checkpoint restore, surface change). Doors stay live per request. Edge intersections are
// cached only for cells that sit near a blocker, not for every cell on the floor.
const navCache = new WeakMap<WorldState, NavCacheEntry>();
let navSearchSerial = 1;

const DIRS: Array<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.4142],
  [1, -1, 1.4142],
  [-1, 1, 1.4142],
  [-1, -1, 1.4142],
];

/** Ground-floor nav cells in the mission, the yardstick for search budgets. */
export const navCellCount = (world: WorldState): number =>
  Math.ceil(world.missionDef.mapWidth / NAV_CELL_SIZE) * Math.ceil(world.missionDef.mapDepth / NAV_CELL_SIZE);

const cellCenterX = (gx: number): number => gx * NAV_CELL_SIZE + NAV_CELL_SIZE * 0.5;
const cellCenterZ = (gz: number): number => gz * NAV_CELL_SIZE + NAV_CELL_SIZE * 0.5;

const zoneOpensCell = (zone: FloorZone, canSwim: boolean, waterOnly: boolean): boolean => {
  if (waterOnly) return zone.surface === 'water';
  if (zone.surface === 'water' && !canSwim) return false;
  return true;
};

const stampBlocker = (needsGeom: Uint8Array, width: number, depth: number, minX: number, minZ: number, maxX: number, maxZ: number): void => {
  const gx0 = Math.max(0, Math.floor(minX / NAV_CELL_SIZE));
  const gz0 = Math.max(0, Math.floor(minZ / NAV_CELL_SIZE));
  const gx1 = Math.min(width - 1, Math.floor(maxX / NAV_CELL_SIZE));
  const gz1 = Math.min(depth - 1, Math.floor(maxZ / NAV_CELL_SIZE));
  for (let gz = gz0; gz <= gz1; gz++) {
    const row = gz * width;
    for (let gx = gx0; gx <= gx1; gx++) needsGeom[row + gx] = 1;
  }
};

const buildStaticLayer = (world: WorldState, floor: FloorId, canSwim: boolean, waterOnly: boolean): StaticNavLayer => {
  const width = Math.ceil(world.missionDef.mapWidth / NAV_CELL_SIZE);
  const depth = Math.ceil(world.missionDef.mapDepth / NAV_CELL_SIZE);
  const passable = new Uint8Array(width * depth);
  const needsGeom = new Uint8Array(width * depth);
  const zones = world.floorZones;
  for (let i = 0; i < zones.length; i++) {
    const zone = zones[i]!;
    if (zone.floor !== floor) continue;
    const allow = zoneOpensCell(zone, canSwim, waterOnly) ? 1 : 0;
    const shaped = (zone.polygon && zone.polygon.length >= 3) || (zone.cornerRadius ?? 0) > 0;
    if (!shaped) {
      const gx0 = Math.max(0, Math.ceil(zone.x - NAV_CELL_SIZE * 0.5 - 1e-8));
      const gx1 = Math.min(width - 1, Math.floor(zone.x + zone.w - NAV_CELL_SIZE * 0.5 + 1e-8));
      const gz0 = Math.max(0, Math.ceil(zone.z - NAV_CELL_SIZE * 0.5 - 1e-8));
      const gz1 = Math.min(depth - 1, Math.floor(zone.z + zone.d - NAV_CELL_SIZE * 0.5 + 1e-8));
      if (gx0 <= gx1 && gz0 <= gz1) {
        for (let gz = gz0; gz <= gz1; gz++) passable.fill(allow, gz * width + gx0, gz * width + gx1 + 1);
      }
      continue;
    }
    const gx0 = Math.max(0, Math.floor((zone.x - NAV_CELL_SIZE) / NAV_CELL_SIZE));
    const gx1 = Math.min(width - 1, Math.floor((zone.x + zone.w + NAV_CELL_SIZE) / NAV_CELL_SIZE));
    const gz0 = Math.max(0, Math.floor((zone.z - NAV_CELL_SIZE) / NAV_CELL_SIZE));
    const gz1 = Math.min(depth - 1, Math.floor((zone.z + zone.d + NAV_CELL_SIZE) / NAV_CELL_SIZE));
    for (let gz = gz0; gz <= gz1; gz++) {
      const cz = cellCenterZ(gz);
      const row = gz * width;
      for (let gx = gx0; gx <= gx1; gx++) {
        if (pointInFloorZone(cellCenterX(gx), cz, zone)) passable[row + gx] = allow;
      }
    }
  }

  const maxX = world.missionDef.mapWidth - 0.6;
  const maxZ = world.missionDef.mapDepth - 0.6;
  for (let gx = 0; gx < width; gx++) {
    const cx = cellCenterX(gx);
    if (cx >= 0.6 && cx <= maxX) continue;
    for (let gz = 0; gz < depth; gz++) passable[gz * width + gx] = 0;
  }
  for (let gz = 0; gz < depth; gz++) {
    const cz = cellCenterZ(gz);
    if (cz >= 0.6 && cz <= maxZ) continue;
    passable.fill(0, gz * width, (gz + 1) * width);
  }

  const walls = world.walls;
  for (let i = 0; i < walls.length; i++) {
    const wall = walls[i]!;
    if (wall.floor !== floor || !wall.blocksMovement) continue;
    const reach = CELL_CLEARANCE + wall.thickness * 0.5;
    const minX = Math.min(wall.x1, wall.x2);
    const maxWX = Math.max(wall.x1, wall.x2);
    const minZ = Math.min(wall.z1, wall.z2);
    const maxWZ = Math.max(wall.z1, wall.z2);
    stampBlocker(needsGeom, width, depth, minX - GEOM_PAD, minZ - GEOM_PAD, maxWX + GEOM_PAD, maxWZ + GEOM_PAD);
    const gx0 = Math.max(0, Math.floor((minX - reach) / NAV_CELL_SIZE));
    const gx1 = Math.min(width - 1, Math.floor((maxWX + reach) / NAV_CELL_SIZE));
    const gz0 = Math.max(0, Math.floor((minZ - reach) / NAV_CELL_SIZE));
    const gz1 = Math.min(depth - 1, Math.floor((maxWZ + reach) / NAV_CELL_SIZE));
    for (let gz = gz0; gz <= gz1; gz++) {
      const cz = cellCenterZ(gz);
      const row = gz * width;
      for (let gx = gx0; gx <= gx1; gx++) {
        if (pointToSegmentDist(cellCenterX(gx), cz, wall.x1, wall.z1, wall.x2, wall.z2) < reach) passable[row + gx] = 0;
      }
    }
  }

  let propPad = 2;
  const props = missionObstacles(world.missionDef);
  for (let i = 0; i < props.length; i++) {
    const prop = props[i]!;
    if (prop.floor !== floor || prop.collisionRadius <= 0) continue;
    propPad = Math.max(propPad, prop.collisionRadius + 2);
    const reach = prop.collisionRadius + CELL_CLEARANCE;
    stampBlocker(
      needsGeom,
      width,
      depth,
      prop.x - prop.collisionRadius - GEOM_PAD,
      prop.z - prop.collisionRadius - GEOM_PAD,
      prop.x + prop.collisionRadius + GEOM_PAD,
      prop.z + prop.collisionRadius + GEOM_PAD,
    );
    const gx0 = Math.max(0, Math.floor((prop.x - reach) / NAV_CELL_SIZE));
    const gx1 = Math.min(width - 1, Math.floor((prop.x + reach) / NAV_CELL_SIZE));
    const gz0 = Math.max(0, Math.floor((prop.z - reach) / NAV_CELL_SIZE));
    const gz1 = Math.min(depth - 1, Math.floor((prop.z + reach) / NAV_CELL_SIZE));
    const reachSq = reach * reach;
    for (let gz = gz0; gz <= gz1; gz++) {
      const dz = cellCenterZ(gz) - prop.z;
      const row = gz * width;
      for (let gx = gx0; gx <= gx1; gx++) {
        const dx = cellCenterX(gx) - prop.x;
        if (dx * dx + dz * dz < reachSq) passable[row + gx] = 0;
      }
    }
  }

  return {
    width,
    depth,
    passable,
    needsGeom,
    geomEdges: new Uint8Array(width * depth),
    edgeReady: new Uint8Array(width * depth),
    propPad,
    gen: 0,
    searchStamp: 0,
    gScore: null,
    seen: null,
    closed: null,
    parent: null,
    parentFloor: null,
    linkEdge: null,
  };
};

const getStaticLayer = (world: WorldState, floor: FloorId, canSwim: boolean, waterOnly = false): StaticNavLayer => {
  let entry = navCache.get(world);
  if (!entry || entry.epoch !== world.navEpoch || entry.walls !== world.walls) {
    entry = { epoch: world.navEpoch, walls: world.walls, layers: new Map() };
    navCache.set(world, entry);
  }
  const key = `${floor}_${waterOnly ? 'boat' : canSwim ? 'swim' : 'land'}`;
  const existing = entry.layers.get(key);
  if (existing) return existing;
  const layer = buildStaticLayer(world, floor, canSwim, waterOnly);
  entry.layers.set(key, layer);
  return layer;
};

const edgeStructurallyOpen = (layer: StaticNavLayer, gx: number, gz: number, dx: number, dz: number): boolean => {
  const nx = gx + dx;
  const nz = gz + dz;
  if (nx < 0 || nz < 0 || nx >= layer.width || nz >= layer.depth) return false;
  if (!layer.passable[nz * layer.width + nx]) return false;
  if (dx !== 0 && dz !== 0) {
    if (!layer.passable[gz * layer.width + nx] || !layer.passable[nz * layer.width + gx]) return false;
  }
  return true;
};

const geomEdgeBits = (world: WorldState, layer: StaticNavLayer, floor: FloorId, gx: number, gz: number): number => {
  const idx = gz * layer.width + gx;
  if (layer.edgeReady[idx]) return layer.geomEdges[idx]!;
  let bits = 0;
  if (layer.passable[idx]) {
    const ax = cellCenterX(gx);
    const az = cellCenterZ(gz);
    const wallHits = wallsNear(world, ax - GEOM_PAD, az - GEOM_PAD, ax + GEOM_PAD, az + GEOM_PAD);
    if (wallHits.length > 0) {
      for (let d = 0; d < DIRS.length; d++) {
        const dx = DIRS[d]![0]!;
        const dz = DIRS[d]![1]!;
        if (!edgeStructurallyOpen(layer, gx, gz, dx, dz)) continue;
        const bx = cellCenterX(gx + dx);
        const bz = cellCenterZ(gz + dz);
        for (let i = 0; i < wallHits.length; i++) {
          const wall = wallHits[i]!;
          if (wall.floor !== floor || !wall.blocksMovement) continue;
          if (segmentsIntersect(ax, az, bx, bz, wall.x1, wall.z1, wall.x2, wall.z2)) {
            bits |= 1 << d;
            break;
          }
        }
      }
    }
    const pad = layer.propPad;
    const propHits = propsNear(world, ax - pad, az - pad, ax + pad, az + pad);
    if (propHits.length > 0 && bits !== 0xff) {
      for (let d = 0; d < DIRS.length; d++) {
        if (bits & (1 << d)) continue;
        const dx = DIRS[d]![0]!;
        const dz = DIRS[d]![1]!;
        if (!edgeStructurallyOpen(layer, gx, gz, dx, dz)) continue;
        const bx = cellCenterX(gx + dx);
        const bz = cellCenterZ(gz + dz);
        for (let i = 0; i < propHits.length; i++) {
          const prop = propHits[i]!;
          if (prop.floor !== floor || prop.collisionRadius <= 0) continue;
          if (pointToSegmentDist(prop.x, prop.z, ax, az, bx, bz) < prop.collisionRadius + 0.22) {
            bits |= 1 << d;
            break;
          }
        }
      }
    }
  }
  layer.geomEdges[idx] = bits;
  layer.edgeReady[idx] = 1;
  return bits;
};

interface DoorConstraint {
  door: DoorEntity;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

const getBlockingDoors = (world: WorldState, floor: FloorId, opts: NavOptions): DoorConstraint[] => {
  const result: DoorConstraint[] = [];
  for (let i = 0; i < world.doors.length; i++) {
    const door = world.doors[i]!;
    if (door.floor !== floor || door.state === 'open') continue;
    if (opts.allowLockedDoors && door.state === 'locked') continue;
    if (opts.canOpenUnlockedDoors && door.state === 'closed') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    result.push({ door, ...seg });
  }
  return result;
};

const isCellBlockedByDoor = (doors: DoorConstraint[], gx: number, gz: number): boolean => {
  const x = cellCenterX(gx);
  const z = cellCenterZ(gz);
  for (let i = 0; i < doors.length; i++) {
    const d = doors[i]!;
    const reach = d.door.width * 0.5 + CELL_CLEARANCE + 0.16;
    if (Math.abs(d.door.x - x) > reach && Math.abs(d.door.z - z) > reach) continue;
    if (pointToSegmentDist(x, z, d.x1, d.z1, d.x2, d.z2) < CELL_CLEARANCE + 0.16) return true;
  }
  return false;
};

const isEdgeBlockedByDoor = (
  doors: DoorConstraint[],
  gx: number,
  gz: number,
  nx: number,
  nz: number,
): boolean => {
  const ax = cellCenterX(gx);
  const az = cellCenterZ(gz);
  const bx = cellCenterX(nx);
  const bz = cellCenterZ(nz);
  for (let i = 0; i < doors.length; i++) {
    const d = doors[i]!;
    if (Math.abs(d.door.x - ax) > 3 || Math.abs(d.door.z - az) > 3) continue;
    if (segmentsIntersect(ax, az, bx, bz, d.x1, d.z1, d.x2, d.z2)) return true;
  }
  return false;
};

const canUseLink = (link: FloorLink, role?: OperativeRole): boolean => {
  if (!link.requiredRoles || link.requiredRoles.length === 0) return true;
  if (!role) return false;
  return link.requiredRoles.includes(role);
};

export interface FloorChange {
  link: FloorLink;
  landing: Vec3;
  landingFloor: FloorId;
  upward: boolean;
  allowed: boolean;
}

/** A click on a stair, ladder, or climb. The landing is the other end. */
export const floorChangeAt = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
  role?: OperativeRole,
  radius = 1.8,
): FloorChange | null => {
  let best: FloorChange | null = null;
  let bestDist = radius;
  for (const link of world.missionDef.floorLinks) {
    const ends = [
      { pos: link.fromPos, floor: link.fromFloor, landing: link.toPos, landingFloor: link.toFloor },
      { pos: link.toPos, floor: link.toFloor, landing: link.fromPos, landingFloor: link.fromFloor },
    ];
    for (const end of ends) {
      if (end.floor !== floor) continue;
      const dist = Math.hypot(end.pos.x - x, end.pos.z - z);
      if (dist > bestDist) continue;
      bestDist = dist;
      best = {
        link,
        landing: end.landing,
        landingFloor: end.landingFloor,
        upward: end.landingFloor > end.floor,
        allowed: canUseLink(link, role) || !link.requiredRoles?.length,
      };
    }
  }
  return best;
};

interface FloorContext {
  layer: StaticNavLayer;
  doors: DoorConstraint[];
  doorCache: Uint8Array | null;
}

const cellBlockedByDoor = (ctx: FloorContext, gx: number, gz: number): boolean => {
  if (ctx.doors.length === 0) return false;
  const count = ctx.layer.width * ctx.layer.depth;
  if (count < 8000) return isCellBlockedByDoor(ctx.doors, gx, gz);
  let cache = ctx.doorCache;
  if (!cache) {
    cache = new Uint8Array(count);
    ctx.doorCache = cache;
  }
  const idx = gz * ctx.layer.width + gx;
  const flag = cache[idx]!;
  if (flag !== 0) return flag === 1;
  const blocked = isCellBlockedByDoor(ctx.doors, gx, gz);
  cache[idx] = blocked ? 1 : 2;
  return blocked;
};

const isCellOpen = (ctx: FloorContext, gx: number, gz: number): boolean => {
  const { layer } = ctx;
  if (gx < 0 || gz < 0 || gx >= layer.width || gz >= layer.depth) return false;
  if (!layer.passable[gz * layer.width + gx]) return false;
  return !cellBlockedByDoor(ctx, gx, gz);
};

const findNearestOpenCell = (
  ctx: FloorContext,
  x: number,
  z: number,
  maxRadius: number,
): { gx: number; gz: number } | null => {
  const bx = Math.floor(x / NAV_CELL_SIZE);
  const bz = Math.floor(z / NAV_CELL_SIZE);
  if (isCellOpen(ctx, bx, bz)) return { gx: bx, gz: bz };
  for (let r = 1; r <= maxRadius; r++) {
    let best: { gx: number; gz: number } | null = null;
    let bestD = Infinity;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        if (!isCellOpen(ctx, gx, gz)) continue;
        const d = dist2D(x, z, cellCenterX(gx), cellCenterZ(gz));
        if (d < bestD) {
          bestD = d;
          best = { gx, gz };
        }
      }
    }
    if (best) return best;
  }
  return null;
};

const CORRIDOR_CLEARANCE = 0.34;
const CORRIDOR_SAMPLE = 0.55;
const CENTRE_SNAP = 0.16;

const segmentCrossesBlockedCell = (
  ctx: FloorContext,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
): boolean => {
  const scale = 1 / NAV_CELL_SIZE;
  const startGridX = fromX * scale;
  const startGridZ = fromZ * scale;
  const endGridX = toX * scale;
  const endGridZ = toZ * scale;
  let cellX = Math.floor(startGridX);
  let cellZ = Math.floor(startGridZ);
  const goalCellX = Math.floor(endGridX);
  const goalCellZ = Math.floor(endGridZ);
  const deltaX = endGridX - startGridX;
  const deltaZ = endGridZ - startGridZ;
  if (deltaX === 0 && deltaZ === 0) return false;

  const stepX = Math.sign(deltaX);
  const stepZ = Math.sign(deltaZ);
  const deltaTAlongX = stepX === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / deltaX);
  const deltaTAlongZ = stepZ === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / deltaZ);
  const offsetX = startGridX - cellX;
  const offsetZ = startGridZ - cellZ;
  let maxTAlongX =
    stepX === 0 ? Number.POSITIVE_INFINITY : stepX > 0 ? (1 - offsetX) * deltaTAlongX : offsetX * deltaTAlongX;
  let maxTAlongZ =
    stepZ === 0 ? Number.POSITIVE_INFINITY : stepZ > 0 ? (1 - offsetZ) * deltaTAlongZ : offsetZ * deltaTAlongZ;

  const hopLimit = Math.abs(goalCellX - cellX) + Math.abs(goalCellZ - cellZ) + 3;
  for (let hop = 0; hop < hopLimit; hop++) {
    if (cellX === goalCellX && cellZ === goalCellZ) return false;
    const throughCorner = Math.abs(maxTAlongX - maxTAlongZ) <= 1e-8;
    if (throughCorner) {
      if (!isCellOpen(ctx, cellX + stepX, cellZ) || !isCellOpen(ctx, cellX, cellZ + stepZ)) return true;
      cellX += stepX;
      cellZ += stepZ;
      maxTAlongX += deltaTAlongX;
      maxTAlongZ += deltaTAlongZ;
    } else if (maxTAlongX < maxTAlongZ) {
      cellX += stepX;
      maxTAlongX += deltaTAlongX;
    } else {
      cellZ += stepZ;
      maxTAlongZ += deltaTAlongZ;
    }
    if (cellX === goalCellX && cellZ === goalCellZ) return false;
    if (!isCellOpen(ctx, cellX, cellZ)) return true;
  }
  return true;
};

const segmentSegmentDist = (
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number,
): number => {
  if (segmentsIntersect(ax, az, bx, bz, cx, cz, dx, dz)) return 0;
  return Math.min(
    pointToSegmentDist(ax, az, cx, cz, dx, dz),
    pointToSegmentDist(bx, bz, cx, cz, dx, dz),
    pointToSegmentDist(cx, cz, ax, az, bx, bz),
    pointToSegmentDist(dx, dz, ax, az, bx, bz),
  );
};

const rectProvenClear = (
  world: WorldState,
  minX: number,
  minZ: number,
  maxX: number,
  maxZ: number,
  floor: FloorId,
  opts: NavOptions,
): boolean => {
  const mapW = world.missionDef.mapWidth;
  const mapD = world.missionDef.mapDepth;
  if (minX < 0.601 || minZ < 0.601 || maxX > mapW - 0.601 || maxZ > mapD - 0.601) return false;
  const zones = world.floorZones;
  let covered = false;
  for (let i = zones.length - 1; i >= 0; i--) {
    const zone = zones[i]!;
    if (zone.floor !== floor) continue;
    if (maxX < zone.x || minX > zone.x + zone.w || maxZ < zone.z || minZ > zone.z + zone.d) continue;
    if ((zone.polygon && zone.polygon.length >= 3) || (zone.cornerRadius ?? 0) > 0) return false;
    if (minX < zone.x + 1e-4 || maxX > zone.x + zone.w - 1e-4 || minZ < zone.z + 1e-4 || maxZ > zone.z + zone.d - 1e-4) {
      return false;
    }
    if (opts.waterOnly) covered = zone.surface === 'water';
    else covered = !(zone.surface === 'water' && !opts.canSwim);
    break;
  }
  if (!covered) return false;
  const overlaps = (x0: number, z0: number, x1: number, z1: number): boolean =>
    minX <= x1 && maxX >= x0 && minZ <= z1 && maxZ >= z0;
  const walls = world.walls;
  for (let i = 0; i < walls.length; i++) {
    const wall = walls[i]!;
    if (wall.floor !== floor || !wall.blocksMovement) continue;
    const thresh = CORRIDOR_CLEARANCE + wall.thickness * 0.5;
    if (
      overlaps(
        Math.min(wall.x1, wall.x2) - thresh,
        Math.min(wall.z1, wall.z2) - thresh,
        Math.max(wall.x1, wall.x2) + thresh,
        Math.max(wall.z1, wall.z2) + thresh,
      )
    ) {
      return false;
    }
  }
  const props = missionObstacles(world.missionDef);
  for (let i = 0; i < props.length; i++) {
    const prop = props[i]!;
    if (prop.floor !== floor || prop.collisionRadius <= 0) continue;
    const thresh = prop.collisionRadius + CORRIDOR_CLEARANCE;
    if (overlaps(prop.x - thresh, prop.z - thresh, prop.x + thresh, prop.z + thresh)) return false;
  }
  const doors = world.doors;
  for (let i = 0; i < doors.length; i++) {
    const door = doors[i]!;
    if (door.floor !== floor || door.state === 'open') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    const thresh = CORRIDOR_CLEARANCE + 0.16;
    if (
      overlaps(
        Math.min(seg.x1, seg.x2) - thresh,
        Math.min(seg.z1, seg.z2) - thresh,
        Math.max(seg.x1, seg.x2) + thresh,
        Math.max(seg.z1, seg.z2) + thresh,
      )
    ) {
      return false;
    }
  }
  return true;
};

const samplesProvenClear = (
  world: WorldState,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  floor: FloorId,
  opts: NavOptions,
): boolean => {
  const minX = Math.min(fromX, toX);
  const maxX = Math.max(fromX, toX);
  const minZ = Math.min(fromZ, toZ);
  const maxZ = Math.max(fromZ, toZ);
  const mapW = world.missionDef.mapWidth;
  const mapD = world.missionDef.mapDepth;
  if (minX < 0.601 || minZ < 0.601 || maxX > mapW - 0.601 || maxZ > mapD - 0.601) return false;
  const zones = world.floorZones;
  let sawZone = false;
  const hitsRect = (x: number, z: number, w: number, d: number): boolean => {
    const x2 = x + w;
    const z2 = z + d;
    if (fromX >= x && fromX <= x2 && fromZ >= z && fromZ <= z2) return true;
    if (toX >= x && toX <= x2 && toZ >= z && toZ <= z2) return true;
    return (
      segmentsIntersect(fromX, fromZ, toX, toZ, x, z, x2, z) ||
      segmentsIntersect(fromX, fromZ, toX, toZ, x2, z, x2, z2) ||
      segmentsIntersect(fromX, fromZ, toX, toZ, x2, z2, x, z2) ||
      segmentsIntersect(fromX, fromZ, toX, toZ, x, z2, x, z)
    );
  };
  for (let i = zones.length - 1; i >= 0; i--) {
    const zone = zones[i]!;
    if (zone.floor !== floor || !hitsRect(zone.x, zone.z, zone.w, zone.d)) continue;
    if ((zone.polygon && zone.polygon.length >= 3) || (zone.cornerRadius ?? 0) > 0) return false;
    sawZone = true;
    const allowed = opts.waterOnly ? zone.surface === 'water' : !(zone.surface === 'water' && !opts.canSwim);
    if (!allowed) return false;
  }
  if (!sawZone) return false;
  const catalog = missionObstacles(world.missionDef);
  for (let i = 0; i < catalog.length; i++) {
    const prop = catalog[i]!;
    if (prop.floor === floor && prop.collisionRadius > 12) return false;
  }
  const distance = dist2D(fromX, fromZ, toX, toZ);
  const steps = Math.max(1, Math.ceil(distance / 4));
  for (let step = 0; step <= steps; step++) {
    const along = step / steps;
    const x = fromX + (toX - fromX) * along;
    const z = fromZ + (toZ - fromZ) * along;
    const wallHits = wallsNear(world, x - 5, z - 5, x + 5, z + 5);
    for (let i = 0; i < wallHits.length; i++) {
      const wall = wallHits[i]!;
      if (wall.floor !== floor || !wall.blocksMovement) continue;
      if (segmentSegmentDist(fromX, fromZ, toX, toZ, wall.x1, wall.z1, wall.x2, wall.z2) < CORRIDOR_CLEARANCE + wall.thickness * 0.5) {
        return false;
      }
    }
    const propHits = propsNear(world, x - 16, z - 16, x + 16, z + 16);
    for (let i = 0; i < propHits.length; i++) {
      const prop = propHits[i]!;
      if (prop.floor !== floor || prop.collisionRadius <= 0) continue;
      if (prop.collisionRadius > 12) return false;
      if (pointToSegmentDist(prop.x, prop.z, fromX, fromZ, toX, toZ) < prop.collisionRadius + CORRIDOR_CLEARANCE) return false;
    }
  }
  const doors = world.doors;
  for (let i = 0; i < doors.length; i++) {
    const door = doors[i]!;
    if (door.floor !== floor || door.state === 'open') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    if (segmentSegmentDist(fromX, fromZ, toX, toZ, seg.x1, seg.z1, seg.x2, seg.z2) < CORRIDOR_CLEARANCE + 0.16) return false;
  }
  return true;
};

const movementCorridorClear = (
  world: WorldState,
  ctx: FloorContext,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  floor: FloorId,
  opts: NavOptions,
): boolean => {
  if (isSegmentBlockedForMovement(world, fromX, fromZ, toX, toZ, floor, false)) return false;
  if (segmentCrossesBlockedCell(ctx, fromX, fromZ, toX, toZ)) return false;
  const distance = dist2D(fromX, fromZ, toX, toZ);
  if (distance > 12 && samplesProvenClear(world, fromX, fromZ, toX, toZ, floor, opts)) return true;
  const steps = Math.max(2, Math.ceil(distance / CORRIDOR_SAMPLE));
  for (let stepIndex = 1; stepIndex < steps; stepIndex++) {
    const along = stepIndex / steps;
    const sampleX = fromX + (toX - fromX) * along;
    const sampleZ = fromZ + (toZ - fromZ) * along;
    if (
      !isPointWalkableOnFloor(
        world,
        sampleX,
        sampleZ,
        floor,
        opts.canSwim,
        CORRIDOR_CLEARANCE,
        true,
        Boolean(opts.waterOnly),
      )
    ) {
      return false;
    }
  }
  return true;
};

const smoothPathOnSameFloors = (
  world: WorldState,
  raw: PathNode[],
  opts: NavOptions,
  ctxFor: (floor: FloorId) => FloorContext,
): PathNode[] => {
  if (raw.length <= 1) return raw;
  const result: PathNode[] = [raw[0]!];
  let anchorIndex = 0;

  while (anchorIndex < raw.length - 1) {
    const anchor = raw[anchorIndex]!;
    let farthest = anchorIndex + 1;
    const next = raw[farthest]!;

    // Never skip across floor transitions or link nodes
    if (!anchor.linkId && next.floor === anchor.floor && !next.linkId) {
      let runEnd = farthest;
      for (let probeIndex = anchorIndex + 2; probeIndex < raw.length; probeIndex++) {
        const candidate = raw[probeIndex]!;
        if (candidate.floor !== anchor.floor || candidate.linkId) break;
        let crossesLink = false;
        for (let midIndex = anchorIndex + 1; midIndex < probeIndex; midIndex++) {
          const midpoint = raw[midIndex]!;
          if (midpoint.linkId || midpoint.floor !== anchor.floor) {
            crossesLink = true;
            break;
          }
        }
        if (crossesLink) break;
        runEnd = probeIndex;
      }
      let minX = anchor.x;
      let maxX = anchor.x;
      let minZ = anchor.z;
      let maxZ = anchor.z;
      for (let i = anchorIndex + 1; i <= runEnd; i++) {
        const node = raw[i]!;
        if (node.x < minX) minX = node.x;
        if (node.x > maxX) maxX = node.x;
        if (node.z < minZ) minZ = node.z;
        if (node.z > maxZ) maxZ = node.z;
      }
      const ctx = ctxFor(anchor.floor);
      const gx0 = Math.floor(minX / NAV_CELL_SIZE) - 1;
      const gx1 = Math.floor(maxX / NAV_CELL_SIZE) + 1;
      const gz0 = Math.floor(minZ / NAV_CELL_SIZE) - 1;
      const gz1 = Math.floor(maxZ / NAV_CELL_SIZE) + 1;
      let boxOpen = gx0 >= 0 && gz0 >= 0 && gx1 < ctx.layer.width && gz1 < ctx.layer.depth;
      if (boxOpen && rectProvenClear(world, minX, minZ, maxX, maxZ, anchor.floor, opts)) {
        for (let gz = gz0; gz <= gz1 && boxOpen; gz++) {
          for (let gx = gx0; gx <= gx1; gx++) {
            if (!isCellOpen(ctx, gx, gz)) {
              boxOpen = false;
              break;
            }
          }
        }
      } else {
        boxOpen = false;
      }
      const jumped = runEnd > farthest && boxOpen;
      if (jumped) {
        farthest = runEnd;
      } else {
        for (let probeIndex = anchorIndex + 2; probeIndex < raw.length; probeIndex++) {
          const candidate = raw[probeIndex]!;
          if (candidate.floor !== anchor.floor || candidate.linkId) break;
          let crossesLink = false;
          for (let midIndex = anchorIndex + 1; midIndex < probeIndex; midIndex++) {
            const midpoint = raw[midIndex]!;
            if (midpoint.linkId || midpoint.floor !== anchor.floor) {
              crossesLink = true;
              break;
            }
          }
          if (crossesLink) break;
          if (
            !movementCorridorClear(
              world,
              ctxFor(anchor.floor),
              anchor.x,
              anchor.z,
              candidate.x,
              candidate.z,
              anchor.floor,
              opts,
            )
          ) {
            break;
          }
          farthest = probeIndex;
        }
      }
    }

    result.push(raw[farthest]!);
    anchorIndex = farthest;
  }

  return result;
};

const FLOOR_KEY = 1000000;
const keyOf = (gx: number, gz: number, floor: FloorId): number => floor * FLOOR_KEY + gz * 1000 + gx;

const ensureScratch = (layer: StaticNavLayer): void => {
  if (layer.gScore) return;
  const count = layer.width * layer.depth;
  layer.gScore = new Float64Array(count);
  layer.seen = new Uint32Array(count);
  layer.closed = new Uint32Array(count);
  layer.parent = new Int32Array(count);
  layer.parentFloor = new Int8Array(count);
  layer.linkEdge = new Int16Array(count);
};

export const findMultiFloorPath = (
  world: WorldState,
  startPos: Vec3,
  startFloor: FloorId,
  goalPos: Vec3,
  goalFloor: FloorId,
  opts: NavOptions,
): PathNode[] | null => {
  if (opts.countRequest !== false) world.pathRequestsThisTick += 1;

  // Reject destinations with no floor, dry ground for a boat, or water for anyone who cannot swim
  const goalZone = getFloorZoneAt(world, goalPos.x, goalPos.z, goalFloor);
  if (!goalZone) return null;
  if (opts.waterOnly) {
    if (goalZone.surface !== 'water') return null;
  } else if (goalZone.surface === 'water' && !opts.canSwim) {
    return null;
  }

  const contexts = new Map<FloorId, FloorContext>();
  const ctxFor = (floor: FloorId): FloorContext => {
    let c = contexts.get(floor);
    if (!c) {
      c = {
        layer: getStaticLayer(world, floor, opts.canSwim, Boolean(opts.waterOnly)),
        doors: getBlockingDoors(world, floor, opts),
        doorCache: null,
      };
      contexts.set(floor, c);
    }
    return c;
  };

  const startCell = findNearestOpenCell(ctxFor(startFloor), startPos.x, startPos.z, 1);
  const goalCell = findNearestOpenCell(ctxFor(goalFloor), goalPos.x, goalPos.z, 1);
  if (!startCell || !goalCell) return null;

  const exactGoal = (): PathNode => ({ x: goalPos.x, y: floorToY(goalFloor), z: goalPos.z, floor: goalFloor });
  const goalIsWalkable = isPointWalkableOnFloor(
    world,
    goalPos.x,
    goalPos.z,
    goalFloor,
    opts.canSwim,
    CORRIDOR_CLEARANCE,
    true,
    Boolean(opts.waterOnly),
  );
  const sameNavCell =
    startFloor === goalFloor && startCell.gx === goalCell.gx && startCell.gz === goalCell.gz;

  if (
    startFloor === goalFloor &&
    dist2D(startPos.x, startPos.z, goalPos.x, goalPos.z) < 18 &&
    movementCorridorClear(world, ctxFor(startFloor), startPos.x, startPos.z, goalPos.x, goalPos.z, startFloor, opts)
  ) {
    return [exactGoal()];
  }

  if (sameNavCell && goalIsWalkable) return [exactGoal()];

  // Index usable floor links by cell
  const linksByCell = new Map<number, Array<{ gx: number; gz: number; floor: FloorId; linkId: string }>>();
  const addLink = (from: Vec3, fromF: FloorId, to: Vec3, toF: FloorId, linkId: string): void => {
    const fc = findNearestOpenCell(ctxFor(fromF), from.x, from.z, 2);
    const tc = findNearestOpenCell(ctxFor(toF), to.x, to.z, 2);
    if (!fc || !tc) return;
    const k = keyOf(fc.gx, fc.gz, fromF);
    const list = linksByCell.get(k) ?? [];
    list.push({ gx: tc.gx, gz: tc.gz, floor: toF, linkId });
    linksByCell.set(k, list);
  };

  if (!opts.waterOnly) {
    for (let i = 0; i < world.missionDef.floorLinks.length; i++) {
      const link = world.missionDef.floorLinks[i];
      if (!link || !canUseLink(link, opts.role)) continue;
      addLink(link.fromPos, link.fromFloor, link.toPos, link.toFloor, link.id);
      addLink(link.toPos, link.toFloor, link.fromPos, link.fromFloor, link.id);
    }
  }

  const searchStamp = navSearchSerial;
  navSearchSerial = (navSearchSerial + 1) | 0;
  if (navSearchSerial === 0) navSearchSerial = 1;
  const touch = (floor: FloorId): StaticNavLayer => {
    const layer = ctxFor(floor).layer;
    if (layer.searchStamp !== searchStamp) {
      ensureScratch(layer);
      layer.searchStamp = searchStamp;
      layer.gen = (layer.gen + 1) >>> 0;
      if (layer.gen === 0) {
        layer.seen!.fill(0);
        layer.closed!.fill(0);
        layer.gen = 1;
      }
    }
    return layer;
  };

  const startLayer = touch(startFloor);
  const width = startLayer.width;
  const startIdx = startCell.gz * width + startCell.gx;
  const goalIdx = goalCell.gz * ctxFor(goalFloor).layer.width + goalCell.gx;
  startLayer.seen![startIdx] = startLayer.gen;
  startLayer.gScore![startIdx] = 0;
  startLayer.linkEdge![startIdx] = 0;

  const linkIds: string[] = [];
  const heapF: number[] = [];
  const heapI: number[] = [];
  const heapFloor: number[] = [];
  const heuristic = (gx: number, gz: number, floor: FloorId): number =>
    Math.hypot(gx - goalCell.gx, gz - goalCell.gz) + Math.abs(floor - goalFloor) * 6.0;

  const heapPush = (f: number, idx: number, floor: FloorId): void => {
    heapF.push(f);
    heapI.push(idx);
    heapFloor.push(floor);
    let i = heapF.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heapF[parent]! <= heapF[i]!) break;
      const swapF = heapF[parent]!;
      const swapI = heapI[parent]!;
      const swapFloor = heapFloor[parent]!;
      heapF[parent] = heapF[i]!;
      heapI[parent] = heapI[i]!;
      heapFloor[parent] = heapFloor[i]!;
      heapF[i] = swapF;
      heapI[i] = swapI;
      heapFloor[i] = swapFloor;
      i = parent;
    }
  };

  const heapPop = (): { idx: number; floor: FloorId } | undefined => {
    if (heapF.length === 0) return undefined;
    const idx = heapI[0]!;
    const floor = heapFloor[0] as FloorId;
    const lastF = heapF.pop()!;
    const lastI = heapI.pop()!;
    const lastFloor = heapFloor.pop()!;
    if (heapF.length > 0) {
      heapF[0] = lastF;
      heapI[0] = lastI;
      heapFloor[0] = lastFloor;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < heapF.length && heapF[l]! < heapF[smallest]!) smallest = l;
        if (r < heapF.length && heapF[r]! < heapF[smallest]!) smallest = r;
        if (smallest === i) break;
        const swapF = heapF[i]!;
        const swapI = heapI[i]!;
        const swapFloor = heapFloor[i]!;
        heapF[i] = heapF[smallest]!;
        heapI[i] = heapI[smallest]!;
        heapFloor[i] = heapFloor[smallest]!;
        heapF[smallest] = swapF;
        heapI[smallest] = swapI;
        heapFloor[smallest] = swapFloor;
        i = smallest;
      }
    }
    return { idx, floor };
  };

  heapPush(heuristic(startCell.gx, startCell.gz, startFloor), startIdx, startFloor);

  // Enough expansions to cross the whole map around buildings
  const maxIter = opts.maxIterations ?? Math.max(4200, Math.round(navCellCount(world) * 1.25));
  let iterations = 0;
  let found = false;

  while (heapF.length > 0 && iterations < maxIter) {
    iterations += 1;
    const current = heapPop()!;
    const layer = touch(current.floor);
    const gen = layer.gen;
    if (layer.closed![current.idx] === gen) continue;
    const gz = (current.idx / layer.width) | 0;
    const gx = current.idx - gz * layer.width;
    if (current.floor === goalFloor && current.idx === goalIdx) {
      found = true;
      break;
    }
    layer.closed![current.idx] = gen;

    const curG = layer.gScore![current.idx]!;
    const geom = layer.needsGeom[current.idx] ? geomEdgeBits(world, layer, current.floor, gx, gz) : 0;
    const passable = layer.passable;
    const row = gz * layer.width;

    for (let i = 0; i < DIRS.length; i++) {
      if (geom & (1 << i)) continue;
      const dx = DIRS[i]![0]!;
      const dz = DIRS[i]![1]!;
      const stepCost = DIRS[i]![2]!;
      const nx = gx + dx;
      const nz = gz + dz;
      if (nx < 0 || nz < 0 || nx >= layer.width || nz >= layer.depth) continue;
      const nIdx = nz * layer.width + nx;
      if (!passable[nIdx]) continue;
      if (dx !== 0 && dz !== 0) {
        if (!passable[row + nx] || !passable[nz * layer.width + gx]) continue;
      }
      if (layer.closed![nIdx] === gen) continue;

      const doors = ctxFor(current.floor).doors;
      if (doors.length > 0) {
        if (cellBlockedByDoor(ctxFor(current.floor), nx, nz)) continue;
        if (dx !== 0 && dz !== 0) {
          if (
            cellBlockedByDoor(ctxFor(current.floor), gx + dx, gz) ||
            cellBlockedByDoor(ctxFor(current.floor), gx, gz + dz)
          ) {
            continue;
          }
        }
        if (isEdgeBlockedByDoor(doors, gx, gz, nx, nz)) continue;
      }

      const tentativeG = curG + stepCost;
      const seen = layer.seen![nIdx] === gen;
      if (seen && tentativeG >= layer.gScore![nIdx]!) continue;
      layer.seen![nIdx] = gen;
      layer.gScore![nIdx] = tentativeG;
      layer.parent![nIdx] = current.idx;
      layer.parentFloor![nIdx] = current.floor;
      layer.linkEdge![nIdx] = 0;
      heapPush(tentativeG + heuristic(nx, nz, current.floor), nIdx, current.floor);
    }

    const links = linksByCell.get(keyOf(gx, gz, current.floor));
    if (links) {
      for (let i = 0; i < links.length; i++) {
        const edge = links[i]!;
        const dest = touch(edge.floor);
        const nIdx = edge.gz * dest.width + edge.gx;
        if (dest.closed![nIdx] === dest.gen) continue;
        const tentativeG = curG + 2.8;
        const seen = dest.seen![nIdx] === dest.gen;
        if (seen && tentativeG >= dest.gScore![nIdx]!) continue;
        dest.seen![nIdx] = dest.gen;
        dest.gScore![nIdx] = tentativeG;
        dest.parent![nIdx] = current.idx;
        dest.parentFloor![nIdx] = current.floor;
        dest.linkEdge![nIdx] = linkIds.push(edge.linkId);
        heapPush(tentativeG + heuristic(edge.gx, edge.gz, edge.floor), nIdx, edge.floor);
      }
    }
  }

  if (!found) return null;

  const raw: PathNode[] = [];
  let floor = goalFloor;
  let idx = goalIdx;
  const hopGuard = startLayer.width * startLayer.depth + 2;
  for (let hop = 0; hop < hopGuard && (floor !== startFloor || idx !== startIdx); hop++) {
    const layer = ctxFor(floor).layer;
    const cellZ = (idx / layer.width) | 0;
    const cellX = idx - cellZ * layer.width;
    const slot = layer.linkEdge![idx]!;
    raw.push({
      x: cellCenterX(cellX),
      y: floorToY(floor),
      z: cellCenterZ(cellZ),
      floor,
      linkId: slot > 0 ? linkIds[slot - 1] : undefined,
    });
    const prevFloor = layer.parentFloor![idx] as FloorId;
    idx = layer.parent![idx]!;
    floor = prevFloor;
  }
  if (floor !== startFloor || idx !== startIdx) return null;
  raw.reverse();

  if (raw.length === 0) return goalIsWalkable ? [exactGoal()] : [];

  const finishOnExactGoal = (nodes: PathNode[]): void => {
    if (!goalIsWalkable) return;
    const last = nodes[nodes.length - 1]!;
    if (last.floor !== goalFloor) return;
    const exact = exactGoal();
    if (last.linkId) {
      if (dist2D(last.x, last.z, exact.x, exact.z) > 0.05) nodes.push(exact);
      return;
    }
    if (dist2D(last.x, last.z, exact.x, exact.z) <= 0.02) {
      nodes[nodes.length - 1] = exact;
      return;
    }
    const approach = nodes.length >= 2 ? nodes[nodes.length - 2] : undefined;
    const fromX = approach && approach.floor === last.floor ? approach.x : startPos.x;
    const fromZ = approach && approach.floor === last.floor ? approach.z : startPos.z;
    const fromFloor = approach && approach.floor === last.floor ? approach.floor : startFloor;
    const canReplace =
      fromFloor !== goalFloor ||
      movementCorridorClear(world, ctxFor(goalFloor), fromX, fromZ, exact.x, exact.z, goalFloor, opts);
    if (!canReplace) {
      nodes.push(exact);
      return;
    }
    nodes[nodes.length - 1] = exact;
  };

  finishOnExactGoal(raw);

  const anchored: PathNode[] = [
    { x: startPos.x, y: floorToY(startFloor), z: startPos.z, floor: startFloor },
    ...raw,
  ];
  let precise = smoothPathOnSameFloors(world, anchored, opts, ctxFor);
  if (
    precise.length > 1 &&
    precise[0]!.floor === startFloor &&
    !precise[0]!.linkId &&
    dist2D(precise[0]!.x, precise[0]!.z, startPos.x, startPos.z) <= 0.08
  ) {
    precise = precise.slice(1);
  }

  const centreX = cellCenterX(startCell.gx);
  const centreZ = cellCenterZ(startCell.gz);
  const moverToCentre = dist2D(startPos.x, startPos.z, centreX, centreZ);
  while (precise.length > 1) {
    const opening = precise[0]!;
    const following = precise[1]!;
    if (opening.linkId || following.linkId || opening.floor !== startFloor || following.floor !== startFloor) break;
    const openingToCentre = dist2D(opening.x, opening.z, centreX, centreZ);
    const pullsToCentre = openingToCentre + 0.05 < moverToCentre && dist2D(opening.x, opening.z, startPos.x, startPos.z) <= NAV_CELL_SIZE * 1.25;
    const sitsOnCentre = openingToCentre <= CENTRE_SNAP && moverToCentre > CENTRE_SNAP;
    if (!pullsToCentre && !sitsOnCentre) break;
    if (
      !movementCorridorClear(
        world,
        ctxFor(startFloor),
        startPos.x,
        startPos.z,
        following.x,
        following.z,
        startFloor,
        opts,
      )
    ) {
      break;
    }
    precise = precise.slice(1);
  }

  return precise.length > 0 ? precise : null;
};

export const computeGroupDestinationOffsets = (
  count: number,
  spacing = 1.4,
): Array<{ dx: number; dz: number }> => {
  if (count <= 1) return [{ dx: 0, dz: 0 }];
  const offsets: Array<{ dx: number; dz: number }> = [];
  // Loose organic cluster spacing (no rigid formation per PRD 8.2)
  const goldenAngle = 2.3999632;
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      offsets.push({ dx: 0, dz: 0 });
    } else {
      const r = spacing * Math.sqrt(i) * 0.88;
      const theta = i * goldenAngle;
      offsets.push({ dx: Math.cos(theta) * r, dz: Math.sin(theta) * r });
    }
  }
  return offsets;
};
