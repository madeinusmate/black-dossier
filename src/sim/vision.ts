import { computeLightingAt, getFloorZoneAt, isInSearchlightBeam } from './collision';
import { propsNear, wallsNear } from './spatial';
import {
  angleBetweenXZ,
  angleDiff,
  clamp,
  dist2D,
  getDoorSegment,
  rayCircleIntersect,
  raySegmentIntersectionT,
  segmentsIntersect,
} from './math';
import type {
  EnemyState,
  FloorId,
  OperativeState,
  Vec2,
  WorldState,
} from './types';

// Crouched operatives are only spotted inside the near band of a vision cone (two-band rule).
export const PRONE_VISION_FACTOR = 0.5;
export const DOG_PRONE_VISION_FACTOR = 0.72;
const PERIPHERAL_RANGE = 1.65;
const DOG_PERIPHERAL_RANGE = 3.2;

export type LosBlocker = 'none' | 'floor' | 'wall' | 'door' | 'smoke' | 'prop';

export interface VisionEvaluation {
  visible: boolean;
  visibilityScore: number;
  distance: number;
  blockedBy: 'none' | 'floor' | 'distance' | 'fov' | 'wall' | 'door' | 'smoke' | 'prop';
  disguiseExposed: boolean;
  reason: string;
}

export const getProneVisionFactor = (enemy: EnemyState): number =>
  enemy.hasDog ? DOG_PRONE_VISION_FACTOR : PRONE_VISION_FACTOR;

/** The leaf is narrower than the punched opening. Pad it so a closed door seals the jamb. */
const visionDoorSegment = (door: { x: number; z: number; orientation: 'ns' | 'ew'; width: number }) =>
  getDoorSegment(door.x, door.z, door.orientation, door.width + 0.9);

const isElevatedExteriorObserver = (world: WorldState, x: number, z: number, floor: FloorId): boolean => {
  if (floor === 0) return false;
  const zone = getFloorZoneAt(world, x, z, floor);
  return Boolean(zone && zone.surface !== 'interior');
};

export const hasLineOfSight = (
  world: WorldState,
  ax: number,
  az: number,
  aFloor: FloorId,
  bx: number,
  bz: number,
  bFloor: FloorId,
  targetCrouching = false,
): { clear: boolean; blockedBy: LosBlocker } => {
  world.visionChecksThisTick += 1;

  // Floor slabs block vision between interior floors; elevated exterior posts (towers, roofs)
  // can see exterior ground below.
  if (aFloor !== bFloor) {
    const aZone = getFloorZoneAt(world, ax, az, aFloor);
    const bZone = getFloorZoneAt(world, bx, bz, bFloor);
    const aInterior = aZone?.surface === 'interior';
    const bInterior = bZone?.surface === 'interior';
    if (aInterior || bInterior) {
      return { clear: false, blockedBy: 'floor' };
    }
  }

  const floorsToCheck: FloorId[] = aFloor === bFloor ? [aFloor] : [aFloor, bFloor];
  const bx0 = Math.min(ax, bx);
  const bz0 = Math.min(az, bz);
  const bx1 = Math.max(ax, bx);
  const bz1 = Math.max(az, bz);
  for (let fIdx = 0; fIdx < floorsToCheck.length; fIdx++) {
    const fl = floorsToCheck[fIdx]!;
    const walls = wallsNear(world, bx0, bz0, bx1, bz1);
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i]!;
      if (w.floor !== fl) continue;
      const blocksThisTarget = w.blocksVision || (Boolean(w.lowCover) && targetCrouching);
      if (!blocksThisTarget) continue;
      if (segmentsIntersect(ax, az, bx, bz, w.x1, w.z1, w.x2, w.z2)) {
        return { clear: false, blockedBy: 'wall' };
      }
    }

    for (let i = 0; i < world.doors.length; i++) {
      const door = world.doors[i];
      if (!door || door.floor !== fl || door.state === 'open') continue;
      if (!door.blocksVisionWhenClosed) continue;
      const seg = visionDoorSegment(door);
      if (segmentsIntersect(ax, az, bx, bz, seg.x1, seg.z1, seg.x2, seg.z2)) {
        return { clear: false, blockedBy: 'door' };
      }
    }

    for (let i = 0; i < world.smokeClouds.length; i++) {
      const smoke = world.smokeClouds[i];
      if (!smoke || smoke.floor !== fl) continue;
      if (rayCircleIntersect(ax, az, bx, bz, smoke.pos.x, smoke.pos.z, smoke.radius)) {
        return { clear: false, blockedBy: 'smoke' };
      }
    }

    const props = propsNear(world, bx0, bz0, bx1, bz1);
    for (let i = 0; i < props.length; i++) {
      const p = props[i]!;
      if (p.floor !== fl || p.vision === 'none') continue;
      if (p.vision === 'low' && !targetCrouching) continue;
      // An observer standing inside foliage still sees out of it
      if (dist2D(ax, az, p.x, p.z) < p.visionRadius) continue;
      if (rayCircleIntersect(ax, az, bx, bz, p.x, p.z, p.visionRadius)) {
        return { clear: false, blockedBy: 'prop' };
      }
    }
  }

  return { clear: true, blockedBy: 'none' };
};

/**
 * How far a round from A toward B travels before something solid stops it, as a 0–1 fraction of A→B.
 * Bullets fly over low cover and bushes; walls, closed doors, trees, rocks and floor slabs stop them.
 */
export const traceLineOfFire = (
  world: WorldState,
  ax: number,
  az: number,
  aFloor: FloorId,
  bx: number,
  bz: number,
  bFloor: FloorId,
): { t: number; blockedBy: LosBlocker } => {
  const len = Math.hypot(bx - ax, bz - az);
  if (len < 1e-6) return { t: 1, blockedBy: 'none' };
  if (aFloor !== bFloor) {
    const aZone = getFloorZoneAt(world, ax, az, aFloor);
    const bZone = getFloorZoneAt(world, bx, bz, bFloor);
    if (aZone?.surface === 'interior' || bZone?.surface === 'interior') return { t: 0, blockedBy: 'floor' };
  }
  const ux = (bx - ax) / len;
  const uz = (bz - az) / len;
  const floors: FloorId[] = aFloor === bFloor ? [aFloor] : [aFloor, bFloor];
  let best = len;
  let blockedBy: LosBlocker = 'none';
  const x0 = Math.min(ax, bx);
  const z0 = Math.min(az, bz);
  const x1 = Math.max(ax, bx);
  const z1 = Math.max(az, bz);

  const walls = wallsNear(world, x0, z0, x1, z1);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i]!;
    if (!w.blocksVision || !floors.includes(w.floor)) continue;
    const t = raySegmentIntersectionT(ax, az, ux, uz, w.x1, w.z1, w.x2, w.z2);
    if (t !== null && t < best) {
      best = t;
      blockedBy = 'wall';
    }
  }
  for (let i = 0; i < world.doors.length; i++) {
    const door = world.doors[i]!;
    if (door.state === 'open' || !door.blocksVisionWhenClosed || !floors.includes(door.floor)) continue;
    const seg = visionDoorSegment(door);
    const t = raySegmentIntersectionT(ax, az, ux, uz, seg.x1, seg.z1, seg.x2, seg.z2);
    if (t !== null && t < best) {
      best = t;
      blockedBy = 'door';
    }
  }
  const props = propsNear(world, x0, z0, x1, z1);
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.vision !== 'full' || !floors.includes(p.floor)) continue;
    const t = rayCircleT(ax, az, ux, uz, p.x, p.z, p.visionRadius);
    if (t !== null && t < best) {
      best = t;
      blockedBy = 'prop';
    }
  }
  return { t: best / len, blockedBy };
};

export const evaluateEnemyVisionOfOperative = (
  world: WorldState,
  enemy: EnemyState,
  op: OperativeState,
): VisionEvaluation => {
  if (!op.alive || op.extracted) {
    return {
      visible: false,
      visibilityScore: 0,
      distance: Infinity,
      blockedBy: 'distance',
      disguiseExposed: false,
      reason: 'inactive',
    };
  }

  const dist = dist2D(enemy.pos.x, enemy.pos.z, op.pos.x, op.pos.z);
  // Commandos: a diver under with the rebreather on is hidden past the bubble trail.
  const submerged = op.inWater && op.divingKitEquipped && !op.aboardBoatId;
  if (submerged && dist > 5) {
    return {
      visible: false,
      visibilityScore: 0,
      distance: dist,
      blockedBy: 'distance',
      disguiseExposed: false,
      reason: 'submerged',
    };
  }
  // A searchlight pool exposes prone operatives as if they were standing
  const driving = Boolean(op.drivingVehicleId);
  const prone = !driving && op.stance === 'prone' && !isInSearchlightBeam(world, op.pos.x, op.pos.z, op.floor);

  // Darkness shrinks the cone from its nominal maximum; it never extends past it.
  // A truck is obvious. Shadow and dusk do not hide it.
  const { lighting, inShadow } = computeLightingAt(world, op.pos.x, op.pos.z, op.floor);
  const lightFactor = driving ? 1 : clamp(0.48 + lighting * 0.62, 0.6, 1.0);
  const shadowFactor = driving || !inShadow ? 1 : 0.82;
  const elevationFactor = enemy.floor < op.floor ? 0.85 : 1.0;
  const standRange = enemy.visionRange * lightFactor * shadowFactor * elevationFactor;
  const isStill = op.pathIndex >= op.path.length && !op.activeAction;
  const effectiveRange = prone
    ? standRange * getProneVisionFactor(enemy) * (isStill ? 0.92 : 1.0)
    : standRange;

  if (dist > effectiveRange) {
    return {
      visible: false,
      visibilityScore: 0,
      distance: dist,
      blockedBy: 'distance',
      disguiseExposed: false,
      reason: prone ? 'beyond prone band' : 'out of effective vision range',
    };
  }

  const angleToOp = angleBetweenXZ(enemy.pos.x, enemy.pos.z, op.pos.x, op.pos.z);
  const diff = angleDiff(enemy.facing, angleToOp);
  const peripheralDist = enemy.hasDog ? DOG_PERIPHERAL_RANGE : PERIPHERAL_RANGE;
  if (diff > enemy.visionFov * 0.5 && dist > peripheralDist) {
    return {
      visible: false,
      visibilityScore: 0,
      distance: dist,
      blockedBy: 'fov',
      disguiseExposed: false,
      reason: 'outside FOV',
    };
  }

  const los = hasLineOfSight(
    world,
    enemy.pos.x,
    enemy.pos.z,
    enemy.floor,
    op.pos.x,
    op.pos.z,
    op.floor,
    prone,
  );
  if (!los.clear) {
    return {
      visible: false,
      visibilityScore: 0,
      distance: dist,
      blockedBy: los.blockedBy,
      disguiseExposed: false,
      reason: `occluded by ${los.blockedBy}`,
    };
  }

  // Contextual disguise check (PRD 9.5)
  let disguiseExposed = false;
  let disguiseMultiplier = 1.0;
  if (op.disguise && !op.disguise.compromised) {
    const opZone = getFloorZoneAt(world, op.pos.x, op.pos.z, op.floor);
    const doingSuspiciousAction =
      op.carryingBodyId !== null ||
      op.activeAction !== null ||
      prone ||
      op.moveMode === 'run' ||
      op.inWater ||
      driving;

    const inRestrictedArea = Boolean(opZone?.isRestricted);
    const seesThrough = enemy.seesThroughDisguiseRange > 0 && dist <= enemy.seesThroughDisguiseRange;

    if (doingSuspiciousAction) {
      disguiseExposed = true;
      disguiseMultiplier = 1.15;
    } else if (seesThrough) {
      disguiseExposed = true;
      disguiseMultiplier = inRestrictedArea ? 0.85 : 0.55;
    } else if (inRestrictedArea && dist < 5.0) {
      disguiseMultiplier = 0.28;
    } else {
      return {
        visible: false,
        visibilityScore: 0,
        distance: dist,
        blockedBy: 'none',
        disguiseExposed: false,
        reason: 'disguise accepted',
      };
    }
  }

  const distRatio = clamp(1 - dist / Math.max(effectiveRange, 0.1), 0.12, 1.0);
  const diveFactor = submerged ? 0.35 : 1;
  const visibilityScore = clamp(
    distRatio * (0.6 + lighting * 0.55) * (prone ? 0.75 : 1.0) * disguiseMultiplier * diveFactor,
    0.05,
    1.5,
  );

  return {
    visible: true,
    visibilityScore,
    distance: dist,
    blockedBy: 'none',
    disguiseExposed,
    reason: disguiseExposed ? 'disguise challenged' : 'visual contact',
  };
};

export interface VisionConeBands {
  origin: Vec2;
  far: Vec2[];
  near: Vec2[];
  elevatedExterior: boolean;
}

const rayCircleT = (
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  cx: number,
  cz: number,
  r: number,
): number | null => {
  const fx = ox - cx;
  const fz = oz - cz;
  const b = 2 * (fx * dx + fz * dz);
  const c = fx * fx + fz * fz - r * r;
  if (c < 0) return null; // origin inside the circle: does not occlude
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) * 0.5;
  return t > 0 ? t : null;
};

// Same occlusion rules as hasLineOfSight, swept per ray, so the overlay matches detection.
export const computeVisionConeBands = (
  world: WorldState,
  enemy: EnemyState,
  rayCount = 28,
): VisionConeBands => {
  const halfFov = enemy.visionFov * 0.5;
  const farMax = enemy.visionRange;
  const nearMax = enemy.visionRange * getProneVisionFactor(enemy);
  const ox = enemy.pos.x;
  const oz = enemy.pos.z;
  const elevated = isElevatedExteriorObserver(world, ox, oz, enemy.floor);
  const floors: FloorId[] = elevated ? [enemy.floor, 0] : [enemy.floor];
  // Copied: the cone sweeps both lists for every ray
  const walls = [...wallsNear(world, ox - farMax, oz - farMax, ox + farMax, oz + farMax)];
  const props = propsNear(world, ox - farMax, oz - farMax, ox + farMax, oz + farMax);
  const far: Vec2[] = [];
  const near: Vec2[] = [];

  for (let i = 0; i <= rayCount; i++) {
    const angle = enemy.facing - halfFov + enemy.visionFov * (i / rayCount);
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    let tFull = farMax;
    let tLow = farMax;

    for (let w = 0; w < walls.length; w++) {
      const wall = walls[w]!;
      if (!floors.includes(wall.floor)) continue;
      if (!wall.blocksVision && !wall.lowCover) continue;
      const t = raySegmentIntersectionT(ox, oz, dx, dz, wall.x1, wall.z1, wall.x2, wall.z2);
      if (t === null) continue;
      if (wall.blocksVision) {
        if (t < tFull) tFull = t;
      } else if (t < tLow) {
        tLow = t;
      }
    }

    for (let d = 0; d < world.doors.length; d++) {
      const door = world.doors[d]!;
      if (!floors.includes(door.floor) || door.state === 'open' || !door.blocksVisionWhenClosed) continue;
      const seg = visionDoorSegment(door);
      const t = raySegmentIntersectionT(ox, oz, dx, dz, seg.x1, seg.z1, seg.x2, seg.z2);
      if (t !== null && t < tFull) tFull = t;
    }

    for (let s = 0; s < world.smokeClouds.length; s++) {
      const smoke = world.smokeClouds[s]!;
      if (!floors.includes(smoke.floor)) continue;
      const t = rayCircleT(ox, oz, dx, dz, smoke.pos.x, smoke.pos.z, smoke.radius);
      if (t !== null && t < tFull) tFull = t;
    }

    for (let p = 0; p < props.length; p++) {
      const prop = props[p]!;
      if (prop.vision === 'none' || !floors.includes(prop.floor)) continue;
      const t = rayCircleT(ox, oz, dx, dz, prop.x, prop.z, prop.visionRadius);
      if (t === null) continue;
      if (prop.vision === 'full') {
        if (t < tFull) tFull = t;
      } else if (t < tLow) {
        tLow = t;
      }
    }

    const farT = Math.min(farMax, tFull);
    const nearT = Math.min(nearMax, tFull, tLow);
    far.push({ x: ox + dx * farT, z: oz + dz * farT });
    near.push({ x: ox + dx * nearT, z: oz + dz * nearT });
  }

  return { origin: { x: ox, z: oz }, far, near, elevatedExterior: elevated };
};

export const computeVisionConePolygon = (
  world: WorldState,
  enemy: EnemyState,
  rayCount = 26,
): Vec2[] => {
  const bands = computeVisionConeBands(world, enemy, rayCount);
  return [bands.origin, ...bands.far];
};
