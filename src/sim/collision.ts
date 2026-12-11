import {
  clamp,
  dist2D,
  getDoorSegment,
  pointInRect,
  pointToSegmentDist,
  segmentsIntersect,
} from './math';
import type {
  DoorEntity,
  FloorId,
  FloorZone,
  LightSourceDef,
  PropDef,
  WallSegment,
  WorldState,
} from './types';
import { propsNear, wallsNear, zonesNear } from './spatial';

export const AGENT_RADIUS = 0.42;

export const getWorldProps = (world: WorldState): PropDef[] => world.missionDef.props ?? [];

export const getFloorZoneAt = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
): FloorZone | null => {
  // Later zones override base ground (interiors, shadows, water)
  const zones = zonesNear(world, x, z);
  for (let i = zones.length - 1; i >= 0; i--) {
    const zone = zones[i]!;
    if (zone.floor === floor && pointInRect(x, z, zone.x, zone.z, zone.w, zone.d)) {
      return zone;
    }
  }
  return null;
};

export const isPointBlockedByProp = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
  radius: number,
): boolean => {
  const props = propsNear(world, x - radius, z - radius, x + radius, z + radius);
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.floor !== floor || p.collisionRadius <= 0) continue;
    const dx = x - p.x;
    const dz = z - p.z;
    const r = p.collisionRadius + radius;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
};

export const isPointWalkableOnFloor = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
  canSwim: boolean,
  radius = AGENT_RADIUS,
  includeDoors = true,
  waterOnly = false,
): boolean => {
  if (x < 0.6 || z < 0.6 || x > world.missionDef.mapWidth - 0.6 || z > world.missionDef.mapDepth - 0.6) {
    return false;
  }

  const zone = getFloorZoneAt(world, x, z, floor);
  if (!zone) return false;
  if (waterOnly) {
    if (zone.surface !== 'water') return false;
  } else if (zone.surface === 'water' && !canSwim) {
    return false;
  }

  const walls = wallsNear(world, x - radius, z - radius, x + radius, z + radius);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i]!;
    if (w.floor !== floor || !w.blocksMovement) continue;
    if (pointToSegmentDist(x, z, w.x1, w.z1, w.x2, w.z2) < radius + w.thickness * 0.5) {
      return false;
    }
  }

  if (isPointBlockedByProp(world, x, z, floor, radius)) return false;

  if (includeDoors) {
    for (let i = 0; i < world.doors.length; i++) {
      const door = world.doors[i];
      if (!door || door.floor !== floor || door.state === 'open') continue;
      const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
      if (pointToSegmentDist(x, z, seg.x1, seg.z1, seg.x2, seg.z2) < radius + 0.16) {
        return false;
      }
    }
  }

  return true;
};

export const isSegmentBlockedByStaticGeometry = (
  world: WorldState,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  floor: FloorId,
): boolean => {
  const x0 = Math.min(ax, bx) - 0.25;
  const z0 = Math.min(az, bz) - 0.25;
  const x1 = Math.max(ax, bx) + 0.25;
  const z1 = Math.max(az, bz) + 0.25;
  const walls = wallsNear(world, x0, z0, x1, z1);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i]!;
    if (w.floor !== floor || !w.blocksMovement) continue;
    if (segmentsIntersect(ax, az, bx, bz, w.x1, w.z1, w.x2, w.z2)) return true;
  }
  const props = propsNear(world, x0, z0, x1, z1);
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.floor !== floor || p.collisionRadius <= 0) continue;
    if (pointToSegmentDist(p.x, p.z, ax, az, bx, bz) < p.collisionRadius + 0.22) return true;
  }
  return false;
};

export const isSegmentBlockedByDoors = (
  world: WorldState,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  floor: FloorId,
  ignoreUnlockedClosedDoors: boolean,
): boolean => {
  for (let i = 0; i < world.doors.length; i++) {
    const door = world.doors[i];
    if (!door || door.floor !== floor || door.state === 'open') continue;
    if (ignoreUnlockedClosedDoors && door.state === 'closed') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    if (segmentsIntersect(ax, az, bx, bz, seg.x1, seg.z1, seg.x2, seg.z2)) return true;
  }
  return false;
};

export const isSegmentBlockedForMovement = (
  world: WorldState,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  floor: FloorId,
  ignoreUnlockedClosedDoors = false,
): boolean =>
  isSegmentBlockedByStaticGeometry(world, ax, az, bx, bz, floor) ||
  isSegmentBlockedByDoors(world, ax, az, bx, bz, floor, ignoreUnlockedClosedDoors);

export const isNearLowCover = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
): boolean => {
  const zone = getFloorZoneAt(world, x, z, floor);
  if (zone?.isCover) return true;

  const walls = wallsNear(world, x - 1.25, z - 1.25, x + 1.25, z + 1.25);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i]!;
    if (w.floor !== floor) continue;
    if (pointToSegmentDist(x, z, w.x1, w.z1, w.x2, w.z2) < 1.25) return true;
  }
  const props = propsNear(world, x - 0.9, z - 0.9, x + 0.9, z + 0.9);
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.floor !== floor || p.vision === 'none') continue;
    if (dist2D(x, z, p.x, p.z) < p.visionRadius + 0.9) return true;
  }
  return false;
};

export interface SearchlightFootprint {
  facing: number;
  x: number;
  z: number;
  radius: number;
}

export const getSearchlightFootprint = (
  light: LightSourceDef,
  simTimeSec: number,
): SearchlightFootprint => {
  const facing =
    (light.baseFacing ?? 0) +
    Math.sin(simTimeSec * (light.sweepSpeed ?? 0.4)) * (light.sweepAngle ?? 0.6);
  const len = light.beamLength ?? light.radius * 0.6;
  return {
    facing,
    x: light.pos.x + Math.cos(facing) * len,
    z: light.pos.z + Math.sin(facing) * len,
    radius: light.beamWidth ?? 3.5,
  };
};

export const isInSearchlightBeam = (world: WorldState, x: number, z: number, floor: FloorId): boolean =>
  world.lights.some((light) => {
    if (!light.active || !light.isSearchlight || light.floor < floor) return false;
    const fp = getSearchlightFootprint(light, world.simTimeSec);
    return dist2D(x, z, fp.x, fp.z) < fp.radius * 0.85;
  });

export const computeLightingAt = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
): { lighting: number; inShadow: boolean } => {
  const zone = getFloorZoneAt(world, x, z, floor);
  let level = zone ? zone.currentLighting : 0.45;
  let inShadow = Boolean(zone?.isShadow);

  for (let i = 0; i < world.lights.length; i++) {
    const light = world.lights[i];
    if (!light || !light.active) continue;

    if (light.isSearchlight) {
      // A sweeping searchlight lights only its moving ground footprint
      if (light.floor < floor) continue;
      const fp = getSearchlightFootprint(light, world.simTimeSec);
      const d = dist2D(x, z, fp.x, fp.z);
      if (d < fp.radius) {
        const t = d / fp.radius;
        level += (1 - t * t) * light.intensity * 0.95;
      }
      continue;
    }

    if (light.floor !== floor) continue;
    const d = dist2D(x, z, light.pos.x, light.pos.z);
    if (d < light.radius) {
      const falloff = 1 - d / light.radius;
      level += falloff * falloff * light.intensity * 0.75;
    }
  }

  level = clamp(level, 0.12, 1.0);
  if (level >= 0.58) {
    inShadow = false;
  } else if (level <= 0.34) {
    inShadow = true;
  }
  return { lighting: level, inShadow };
};

export const recalculateZoneLighting = (world: WorldState): void => {
  const disabledGroups = new Set<string>();

  for (let i = 0; i < world.interactables.length; i++) {
    const inter = world.interactables[i];
    if (!inter) continue;
    if (
      (inter.type === 'light_switch' || inter.type === 'generator' || inter.type === 'electric_panel') &&
      inter.linkedLightGroup &&
      (inter.state === 'inactive' || inter.state === 'destroyed')
    ) {
      disabledGroups.add(inter.linkedLightGroup);
    }
  }

  for (let i = 0; i < world.lights.length; i++) {
    const light = world.lights[i];
    if (!light) continue;
    if (light.lightGroupId) {
      light.active = !disabledGroups.has(light.lightGroupId);
    }
  }

  for (let i = 0; i < world.floorZones.length; i++) {
    const zone = world.floorZones[i];
    if (!zone) continue;
    if (zone.lightGroupId && disabledGroups.has(zone.lightGroupId)) {
      zone.currentLighting = Math.max(0.16, zone.baseLighting * 0.35);
    } else {
      zone.currentLighting = zone.baseLighting;
    }
  }
};

export const isLightGroupPowered = (world: WorldState, groupId: string | undefined): boolean => {
  if (!groupId) return true;
  return world.lights.some((l) => l.lightGroupId === groupId && l.active) ||
    !world.lights.some((l) => l.lightGroupId === groupId);
};

export const findBlockingDoorNear = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
  maxDist = 1.6,
): DoorEntity | null => {
  let best: DoorEntity | null = null;
  let bestDist = maxDist;
  for (let i = 0; i < world.doors.length; i++) {
    const d = world.doors[i];
    if (!d || d.floor !== floor) continue;
    const dist = dist2D(x, z, d.x, d.z);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
};

export const resolveWallPushout = (
  world: WorldState,
  x: number,
  z: number,
  floor: FloorId,
  radius = AGENT_RADIUS,
): { x: number; z: number } => {
  let rx = clamp(x, 0.7, world.missionDef.mapWidth - 0.7);
  let rz = clamp(z, 0.7, world.missionDef.mapDepth - 0.7);

  const pushFromSegment = (x1: number, z1: number, x2: number, z2: number, minDist: number): void => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-8) return;
    const t = clamp(((rx - x1) * dx + (rz - z1) * dz) / lenSq, 0, 1);
    const cx = x1 + t * dx;
    const cz = z1 + t * dz;
    const px = rx - cx;
    const pz = rz - cz;
    const dist = Math.hypot(px, pz);
    if (dist < minDist) {
      if (dist > 1e-5) {
        const push = minDist - dist;
        rx += (px / dist) * push;
        rz += (pz / dist) * push;
      } else {
        const len = Math.sqrt(lenSq);
        rx += (-dz / len) * minDist;
        rz += (dx / len) * minDist;
      }
    }
  };

  const reach = radius + 0.6;
  const walls = wallsNear(world, rx - reach, rz - reach, rx + reach, rz + reach);
  for (let i = 0; i < walls.length; i++) {
    const w: WallSegment = walls[i]!;
    if (w.floor !== floor || !w.blocksMovement) continue;
    pushFromSegment(w.x1, w.z1, w.x2, w.z2, radius + w.thickness * 0.5);
  }

  for (let i = 0; i < world.doors.length; i++) {
    const door = world.doors[i];
    if (!door || door.floor !== floor || door.state === 'open') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    pushFromSegment(seg.x1, seg.z1, seg.x2, seg.z2, radius + 0.14);
  }

  const props = propsNear(world, rx - reach, rz - reach, rx + reach, rz + reach);
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.floor !== floor || p.collisionRadius <= 0) continue;
    const dx = rx - p.x;
    const dz = rz - p.z;
    const minDist = p.collisionRadius + radius * 0.9;
    const dist = Math.hypot(dx, dz);
    if (dist < minDist) {
      if (dist > 1e-5) {
        rx = p.x + (dx / dist) * minDist;
        rz = p.z + (dz / dist) * minDist;
      } else {
        rx = p.x + minDist;
      }
    }
  }

  return { x: rx, z: rz };
};
