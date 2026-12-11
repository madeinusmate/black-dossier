import {
  getFloorZoneAt,
  isPointWalkableOnFloor,
  isSegmentBlockedByStaticGeometry,
  isSegmentBlockedForMovement,
} from './collision';
import { dist2D, floorToY, getDoorSegment, pointToSegmentDist, segmentsIntersect } from './math';
import type {
  DoorEntity,
  FloorId,
  FloorLink,
  OperativeRole,
  PathNode,
  Vec3,
  WorldState,
} from './types';

export const NAV_CELL_SIZE = 1.0;
const CELL_CLEARANCE = 0.32;

export interface NavOptions {
  canSwim: boolean;
  /** Boat routing: water cells only, no stairs. */
  waterOnly?: boolean;
  role?: OperativeRole;
  canOpenUnlockedDoors?: boolean;
  maxIterations?: number;
}

interface StaticNavLayer {
  width: number;
  depth: number;
  passable: Uint8Array;
  blockedEdges: Uint8Array;
}

interface NavCacheEntry {
  signature: string;
  layers: Map<string, StaticNavLayer>;
}

// Static geometry only changes when walls are removed (cut fences) or a checkpoint restores them,
// so the layer is keyed on the wall-set signature. Doors are evaluated live per request.
const navCache = new WeakMap<WorldState, NavCacheEntry>();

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

const getStaticLayer = (world: WorldState, floor: FloorId, canSwim: boolean, waterOnly = false): StaticNavLayer => {
  const signature = world.walls.map((w) => w.id).join('|');
  let entry = navCache.get(world);
  if (!entry || entry.signature !== signature) {
    entry = { signature, layers: new Map() };
    navCache.set(world, entry);
  }
  const key = `${floor}_${waterOnly ? 'boat' : canSwim ? 'swim' : 'land'}`;
  const existing = entry.layers.get(key);
  if (existing) return existing;

  const width = Math.ceil(world.missionDef.mapWidth / NAV_CELL_SIZE);
  const depth = Math.ceil(world.missionDef.mapDepth / NAV_CELL_SIZE);
  const passable = new Uint8Array(width * depth);
  for (let gz = 0; gz < depth; gz++) {
    for (let gx = 0; gx < width; gx++) {
      passable[gz * width + gx] = isPointWalkableOnFloor(
        world,
        cellCenterX(gx),
        cellCenterZ(gz),
        floor,
        canSwim,
        CELL_CLEARANCE,
        false,
        waterOnly,
      )
        ? 1
        : 0;
    }
  }

  const blockedEdges = new Uint8Array(width * depth);
  for (let gz = 0; gz < depth; gz++) {
    for (let gx = 0; gx < width; gx++) {
      const idx = gz * width + gx;
      if (!passable[idx]) continue;
      let bits = 0;
      for (let d = 0; d < DIRS.length; d++) {
        const [dx, dz] = DIRS[d]!;
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx < 0 || nz < 0 || nx >= width || nz >= depth || !passable[nz * width + nx]) {
          bits |= 1 << d;
          continue;
        }
        if (dx !== 0 && dz !== 0) {
          if (!passable[gz * width + nx] || !passable[nz * width + gx]) {
            bits |= 1 << d;
            continue;
          }
        }
        if (
          isSegmentBlockedByStaticGeometry(
            world,
            cellCenterX(gx),
            cellCenterZ(gz),
            cellCenterX(nx),
            cellCenterZ(nz),
            floor,
          )
        ) {
          bits |= 1 << d;
        }
      }
      blockedEdges[idx] = bits;
    }
  }

  const layer: StaticNavLayer = { width, depth, passable, blockedEdges };
  entry.layers.set(key, layer);
  return layer;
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

interface FloorContext {
  layer: StaticNavLayer;
  doors: DoorConstraint[];
}

const isCellOpen = (ctx: FloorContext, gx: number, gz: number): boolean => {
  const { layer } = ctx;
  if (gx < 0 || gz < 0 || gx >= layer.width || gz >= layer.depth) return false;
  if (!layer.passable[gz * layer.width + gx]) return false;
  return !isCellBlockedByDoor(ctx.doors, gx, gz);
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

const smoothPathOnSameFloors = (
  world: WorldState,
  raw: PathNode[],
  opts: NavOptions,
): PathNode[] => {
  if (raw.length <= 2) return raw;
  const result: PathNode[] = [raw[0]!];
  let anchorIdx = 0;

  while (anchorIdx < raw.length - 1) {
    const anchor = raw[anchorIdx]!;
    let farthest = anchorIdx + 1;

    // Never skip across floor transitions or link nodes
    if (!anchor.linkId) {
      for (let probe = anchorIdx + 2; probe < raw.length; probe++) {
        const candidate = raw[probe]!;
        if (candidate.floor !== anchor.floor || candidate.linkId) break;
        if (
          isSegmentBlockedForMovement(
            world,
            anchor.x,
            anchor.z,
            candidate.x,
            candidate.z,
            anchor.floor,
            Boolean(opts.canOpenUnlockedDoors),
          )
        ) {
          break;
        }
        const dist = dist2D(anchor.x, anchor.z, candidate.x, candidate.z);
        const steps = Math.max(2, Math.ceil(dist / 0.8));
        let clear = true;
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          const sx = anchor.x + (candidate.x - anchor.x) * t;
          const sz = anchor.z + (candidate.z - anchor.z) * t;
          if (!isPointWalkableOnFloor(world, sx, sz, anchor.floor, opts.canSwim, 0.25, true, Boolean(opts.waterOnly))) {
            clear = false;
            break;
          }
        }
        if (!clear) break;
        farthest = probe;
      }
    }

    result.push(raw[farthest]!);
    anchorIdx = farthest;
  }

  return result;
};

const FLOOR_KEY = 1000000;
const keyOf = (gx: number, gz: number, floor: FloorId): number => floor * FLOOR_KEY + gz * 1000 + gx;

export const findMultiFloorPath = (
  world: WorldState,
  startPos: Vec3,
  startFloor: FloorId,
  goalPos: Vec3,
  goalFloor: FloorId,
  opts: NavOptions,
): PathNode[] | null => {
  world.pathRequestsThisTick += 1;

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
      };
      contexts.set(floor, c);
    }
    return c;
  };

  const startCell = findNearestOpenCell(ctxFor(startFloor), startPos.x, startPos.z, 1);
  const goalCell = findNearestOpenCell(ctxFor(goalFloor), goalPos.x, goalPos.z, 1);
  if (!startCell || !goalCell) return null;

  // Fast direct-line check on same floor
  if (
    startFloor === goalFloor &&
    dist2D(startPos.x, startPos.z, goalPos.x, goalPos.z) < 18 &&
    !isSegmentBlockedForMovement(world, startPos.x, startPos.z, goalPos.x, goalPos.z, startFloor, false)
  ) {
    const steps = Math.max(2, Math.ceil(dist2D(startPos.x, startPos.z, goalPos.x, goalPos.z) / 0.8));
    let clear = true;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const sx = startPos.x + (goalPos.x - startPos.x) * t;
      const sz = startPos.z + (goalPos.z - startPos.z) * t;
      if (!isPointWalkableOnFloor(world, sx, sz, startFloor, opts.canSwim, 0.34, true, Boolean(opts.waterOnly))) {
        clear = false;
        break;
      }
    }
    if (clear) {
      return [{ x: goalPos.x, y: floorToY(goalFloor), z: goalPos.z, floor: goalFloor }];
    }
  }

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

  const startKey = keyOf(startCell.gx, startCell.gz, startFloor);
  const goalKey = keyOf(goalCell.gx, goalCell.gz, goalFloor);

  const gScore = new Map<number, number>([[startKey, 0]]);
  const cameFrom = new Map<number, { prev: number; linkId?: string }>();
  const closed = new Set<number>();

  type HeapItem = { key: number; f: number; gx: number; gz: number; floor: FloorId };
  const heap: HeapItem[] = [];

  const heuristic = (gx: number, gz: number, floor: FloorId): number =>
    Math.hypot(gx - goalCell.gx, gz - goalCell.gz) + Math.abs(floor - goalFloor) * 6.0;

  const heapPush = (item: HeapItem): void => {
    heap.push(item);
    let idx = heap.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (heap[parent]!.f <= heap[idx]!.f) break;
      const tmp = heap[parent]!;
      heap[parent] = heap[idx]!;
      heap[idx] = tmp;
      idx = parent;
    }
  };

  const heapPop = (): HeapItem | undefined => {
    if (heap.length === 0) return undefined;
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let idx = 0;
      while (true) {
        const l = idx * 2 + 1;
        const r = l + 1;
        let smallest = idx;
        if (l < heap.length && heap[l]!.f < heap[smallest]!.f) smallest = l;
        if (r < heap.length && heap[r]!.f < heap[smallest]!.f) smallest = r;
        if (smallest === idx) break;
        const tmp = heap[idx]!;
        heap[idx] = heap[smallest]!;
        heap[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  };

  heapPush({
    key: startKey,
    f: heuristic(startCell.gx, startCell.gz, startFloor),
    gx: startCell.gx,
    gz: startCell.gz,
    floor: startFloor,
  });

  // Enough expansions to cross the whole map around buildings
  const maxIter = opts.maxIterations ?? Math.max(4200, Math.round(navCellCount(world) * 1.25));
  let iterations = 0;
  let found = false;

  while (heap.length > 0 && iterations < maxIter) {
    iterations += 1;
    const current = heapPop()!;
    if (closed.has(current.key)) continue;
    if (current.key === goalKey) {
      found = true;
      break;
    }
    closed.add(current.key);

    const ctx = ctxFor(current.floor);
    const curG = gScore.get(current.key) ?? Infinity;
    const edgeBits = ctx.layer.blockedEdges[current.gz * ctx.layer.width + current.gx] ?? 0xff;

    for (let i = 0; i < DIRS.length; i++) {
      if (edgeBits & (1 << i)) continue;
      const [dx, dz, stepCost] = DIRS[i]!;
      const nx = current.gx + dx;
      const nz = current.gz + dz;
      const nKey = keyOf(nx, nz, current.floor);
      if (closed.has(nKey)) continue;

      if (ctx.doors.length > 0) {
        if (isCellBlockedByDoor(ctx.doors, nx, nz)) continue;
        if (dx !== 0 && dz !== 0) {
          if (
            isCellBlockedByDoor(ctx.doors, current.gx + dx, current.gz) ||
            isCellBlockedByDoor(ctx.doors, current.gx, current.gz + dz)
          ) {
            continue;
          }
        }
        if (isEdgeBlockedByDoor(ctx.doors, current.gx, current.gz, nx, nz)) continue;
      }

      const tentativeG = curG + stepCost;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        gScore.set(nKey, tentativeG);
        cameFrom.set(nKey, { prev: current.key });
        heapPush({ key: nKey, f: tentativeG + heuristic(nx, nz, current.floor), gx: nx, gz: nz, floor: current.floor });
      }
    }

    const links = linksByCell.get(current.key);
    if (links) {
      for (let i = 0; i < links.length; i++) {
        const edge = links[i]!;
        const nKey = keyOf(edge.gx, edge.gz, edge.floor);
        if (closed.has(nKey)) continue;
        const tentativeG = curG + 2.8;
        if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
          gScore.set(nKey, tentativeG);
          cameFrom.set(nKey, { prev: current.key, linkId: edge.linkId });
          heapPush({
            key: nKey,
            f: tentativeG + heuristic(edge.gx, edge.gz, edge.floor),
            gx: edge.gx,
            gz: edge.gz,
            floor: edge.floor,
          });
        }
      }
    }
  }

  if (!found) return null;

  const raw: PathNode[] = [];
  let curKey: number | undefined = goalKey;
  while (curKey !== undefined && curKey !== startKey) {
    const floor = Math.floor(curKey / FLOOR_KEY) as FloorId;
    const rem = curKey % FLOOR_KEY;
    const gz = Math.floor(rem / 1000);
    const gx = rem % 1000;
    const parent = cameFrom.get(curKey);
    raw.push({ x: cellCenterX(gx), y: floorToY(floor), z: cellCenterZ(gz), floor, linkId: parent?.linkId });
    curKey = parent?.prev;
  }
  raw.reverse();

  if (raw.length > 0 && isPointWalkableOnFloor(world, goalPos.x, goalPos.z, goalFloor, opts.canSwim, 0.34, true, Boolean(opts.waterOnly))) {
    const last = raw[raw.length - 1]!;
    if (!last.linkId && last.floor === goalFloor) {
      raw[raw.length - 1] = { x: goalPos.x, y: floorToY(goalFloor), z: goalPos.z, floor: goalFloor };
    }
  }

  return smoothPathOnSameFloors(world, raw, opts);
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
