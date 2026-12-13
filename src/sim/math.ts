import { FLOOR_HEIGHT, type FloorId, type Vec2, type Vec3 } from './types';

export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const dist2D = (ax: number, az: number, bx: number, bz: number): number =>
  Math.hypot(bx - ax, bz - az);

export const distVec3XZ = (a: Vec3, b: Vec3): number =>
  Math.hypot(b.x - a.x, b.z - a.z);

export const distVec3 = (a: Vec3, b: Vec3): number =>
  Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);

export const floorToY = (floor: FloorId): number => floor * FLOOR_HEIGHT;

export const angleBetweenXZ = (ax: number, az: number, bx: number, bz: number): number =>
  Math.atan2(bz - az, bx - ax);

export const normalizeAngle = (angle: number): number => {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

export const angleDiff = (a: number, b: number): number =>
  Math.abs(normalizeAngle(a - b));

export const rotateTowards = (current: number, target: number, maxDelta: number): number => {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxDelta) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxDelta);
};

/**
 * Radians of walk cycle per metre travelled.
 * A stride frame is a quarter turn of that cycle, so a 4 m/s walk holds each picture
 * long enough to read instead of buzzing through them.
 */
export const WALK_CYCLE_PER_METRE = 1.45;

/** How long a floor change stays on the ladder or stair before the body arrives. */
export const CLIMB_HOLD_SEC = 0.65;

/** Full stride when the body faces the waypoint. A wide turn pivots almost in place. */
export const strideScale = (turn: number): number => {
  if (turn < 0.4) return 1;
  if (turn > 1.15) return 0.08;
  return 0.08 + 0.92 * ((1.15 - turn) / 0.75);
};

export const pointInRect = (
  px: number,
  pz: number,
  x: number,
  z: number,
  w: number,
  d: number,
): boolean => px >= x && px <= x + w && pz >= z && pz <= z + d;

export const pointInPolygon = (
  px: number,
  pz: number,
  poly: ReadonlyArray<readonly [number, number]>,
): boolean => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i]![0];
    const zi = poly[i]![1];
    const xj = poly[j]![0];
    const zj = poly[j]![1];
    const hit = zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
    if (hit) inside = !inside;
  }
  return inside;
};

export const pointInRoundedRect = (
  px: number,
  pz: number,
  x: number,
  z: number,
  w: number,
  d: number,
  radius: number,
): boolean => {
  if (!pointInRect(px, pz, x, z, w, d)) return false;
  const r = Math.min(radius, w * 0.5, d * 0.5);
  if (r <= 0.01) return true;
  const cx = x + w * 0.5;
  const cz = z + d * 0.5;
  const hx = w * 0.5 - r;
  const hz = d * 0.5 - r;
  const dx = Math.max(Math.abs(px - cx) - hx, 0);
  const dz = Math.max(Math.abs(pz - cz) - hz, 0);
  return dx * dx + dz * dz <= r * r;
};

export const pointInFloorZone = (
  px: number,
  pz: number,
  zone: { x: number; z: number; w: number; d: number; polygon?: ReadonlyArray<readonly [number, number]>; cornerRadius?: number },
): boolean => {
  if (!pointInRect(px, pz, zone.x, zone.z, zone.w, zone.d)) return false;
  if (zone.polygon && zone.polygon.length >= 3) return pointInPolygon(px, pz, zone.polygon);
  if (zone.cornerRadius && zone.cornerRadius > 0) {
    return pointInRoundedRect(px, pz, zone.x, zone.z, zone.w, zone.d, zone.cornerRadius);
  }
  return true;
};

export const pointToSegmentDist = (
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): number => {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-8) return Math.hypot(px - x1, pz - z1);
  const t = clamp(((px - x1) * dx + (pz - z1) * dz) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
};

export const segmentsIntersect = (
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number,
): boolean => {
  const rx = bx - ax;
  const rz = bz - az;
  const sx = dx - cx;
  const sz = dz - cz;
  const denom = rx * sz - rz * sx;
  if (Math.abs(denom) < 1e-8) return false;
  const qpx = cx - ax;
  const qpz = cz - az;
  const t = (qpx * sz - qpz * sx) / denom;
  const u = (qpx * rz - qpz * rx) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
};

export const raySegmentIntersectionT = (
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): number | null => {
  const sx = x2 - x1;
  const sz = z2 - z1;
  const denom = dx * sz - dz * sx;
  if (Math.abs(denom) < 1e-8) return null;
  const qpx = x1 - ox;
  const qpz = z1 - oz;
  const t = (qpx * sz - qpz * sx) / denom;
  const u = (qpx * dz - qpz * dx) / denom;
  if (t >= 0 && u >= 0 && u <= 1) {
    return t;
  }
  return null;
};

export const rayCircleIntersect = (
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  radius: number,
): boolean => pointToSegmentDist(cx, cz, ax, az, bx, bz) <= radius;

export const getDoorSegment = (
  x: number,
  z: number,
  orientation: 'ns' | 'ew',
  width: number,
): { x1: number; z1: number; x2: number; z2: number } => {
  const half = width * 0.5;
  if (orientation === 'ew') {
    return { x1: x - half, z1: z, x2: x + half, z2: z };
  }
  return { x1: x, z1: z - half, x2: x, z2: z + half };
};

export const vec2FromAngle = (angle: number, length = 1): Vec2 => ({
  x: Math.cos(angle) * length,
  z: Math.sin(angle) * length,
});
