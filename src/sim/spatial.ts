import { missionObstacles, type Obstacle } from './obstacles';
import type { FloorZone, WallSegment, WorldState } from './types';

const CELL = 8;

interface Grid<T> {
  cols: number;
  rows: number;
  buckets: number[][];
  items: readonly T[];
  stamp: Uint32Array;
  gen: number;
  out: T[];
}

// Keyed by the indexed array itself: cutting a fence replaces world.walls, which rebuilds its grid
const wallGrids = new WeakMap<readonly WallSegment[], Grid<WallSegment>>();
const propGrids = new WeakMap<readonly Obstacle[], Grid<Obstacle>>();
const zoneGrids = new WeakMap<readonly FloorZone[], Grid<FloorZone>>();

const cellOf = (v: number, max: number): number => Math.min(max - 1, Math.max(0, Math.floor(v / CELL)));

const buildGrid = <T>(
  items: readonly T[],
  width: number,
  depth: number,
  bounds: (item: T) => [number, number, number, number],
): Grid<T> => {
  const cols = Math.max(1, Math.ceil(width / CELL));
  const rows = Math.max(1, Math.ceil(depth / CELL));
  const buckets: number[][] = Array.from({ length: cols * rows }, () => []);
  items.forEach((item, idx) => {
    const [x0, z0, x1, z1] = bounds(item);
    const c0 = cellOf(x0, cols);
    const c1 = cellOf(x1, cols);
    const r0 = cellOf(z0, rows);
    const r1 = cellOf(z1, rows);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) buckets[r * cols + c]!.push(idx);
    }
  });
  return { cols, rows, buckets, items, stamp: new Uint32Array(items.length), gen: 0, out: [] };
};

/** Items whose bounds may touch the box, each once, in index order per cell. The result is reused by the next query. */
const query = <T>(grid: Grid<T>, x0: number, z0: number, x1: number, z1: number): readonly T[] => {
  grid.gen = (grid.gen + 1) >>> 0;
  if (grid.gen === 0) {
    grid.stamp.fill(0);
    grid.gen = 1;
  }
  const out = grid.out;
  out.length = 0;
  const c0 = cellOf(Math.min(x0, x1), grid.cols);
  const c1 = cellOf(Math.max(x0, x1), grid.cols);
  const r0 = cellOf(Math.min(z0, z1), grid.rows);
  const r1 = cellOf(Math.max(z0, z1), grid.rows);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const bucket = grid.buckets[r * grid.cols + c]!;
      for (let i = 0; i < bucket.length; i++) {
        const idx = bucket[i]!;
        if (grid.stamp[idx] === grid.gen) continue;
        grid.stamp[idx] = grid.gen;
        out.push(grid.items[idx]!);
      }
    }
  }
  return out;
};

const wallGrid = (world: WorldState): Grid<WallSegment> => {
  let g = wallGrids.get(world.walls);
  if (!g) {
    g = buildGrid(world.walls, world.missionDef.mapWidth, world.missionDef.mapDepth, (w) => {
      const pad = w.thickness * 0.5;
      return [Math.min(w.x1, w.x2) - pad, Math.min(w.z1, w.z2) - pad, Math.max(w.x1, w.x2) + pad, Math.max(w.z1, w.z2) + pad];
    });
    wallGrids.set(world.walls, g);
  }
  return g;
};

const propGrid = (world: WorldState): Grid<Obstacle> => {
  const props = missionObstacles(world.missionDef);
  let g = propGrids.get(props);
  if (!g) {
    g = buildGrid(props, world.missionDef.mapWidth, world.missionDef.mapDepth, (p) => {
      const r = Math.max(p.collisionRadius, p.visionRadius);
      return [p.x - r, p.z - r, p.x + r, p.z + r];
    });
    propGrids.set(props, g);
  }
  return g;
};

const zoneGrid = (world: WorldState): Grid<FloorZone> => {
  let g = zoneGrids.get(world.floorZones);
  if (!g) {
    g = buildGrid(world.floorZones, world.missionDef.mapWidth, world.missionDef.mapDepth, (z) => [z.x, z.z, z.x + z.w, z.z + z.d]);
    zoneGrids.set(world.floorZones, g);
  }
  return g;
};

/** Walls (any floor) whose footprint may touch the box. Do not hold the result across another wall query. */
export const wallsNear = (world: WorldState, x0: number, z0: number, x1: number, z1: number): readonly WallSegment[] =>
  query(wallGrid(world), x0, z0, x1, z1);

/** Props whose collision or sight radius may touch the box. Do not hold the result across another prop query. */
export const propsNear = (world: WorldState, x0: number, z0: number, x1: number, z1: number): readonly Obstacle[] =>
  query(propGrid(world), x0, z0, x1, z1);

/** Floor zones whose rectangle may contain the point, in ascending definition order (later zones override). */
export const zonesNear = (world: WorldState, x: number, z: number): readonly FloorZone[] => {
  const grid = zoneGrid(world);
  const bucket = grid.buckets[cellOf(z, grid.rows) * grid.cols + cellOf(x, grid.cols)]!;
  const out = grid.out;
  out.length = 0;
  for (let i = 0; i < bucket.length; i++) out.push(grid.items[bucket[i]!]!);
  return out;
};
