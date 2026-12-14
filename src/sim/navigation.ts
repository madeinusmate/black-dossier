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
  const signature = `${world.navEpoch}|${world.walls.map((w) => w.id).join('|')}`;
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

    result.push(raw[farthest]!);
    anchorIndex = farthest;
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
