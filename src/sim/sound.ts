import { getFloorZoneAt } from './collision';
import { clamp, dist2D, floorToY, getDoorSegment, pointInRect, segmentsIntersect } from './math';
import { wallsNear } from './spatial';
import type { SeededRng } from './rng';
import type {
  EnemyState,
  FloorId,
  SoundCategory,
  SoundEvent,
  SurfaceType,
  Vec3,
  WorldState,
} from './types';

export interface PerceivedSound {
  event: SoundEvent;
  perceivedStrength: number; // 0..1
  approxPos: Vec3;
  approxFloor: FloorId;
}

export const emitSoundEvent = (
  world: WorldState,
  sourceId: string,
  sourceSide: 'player' | 'enemy' | 'environment',
  category: SoundCategory,
  pos: Vec3,
  floor: FloorId,
  maxRadius: number,
  intensity = 1.0,
  note?: string,
): SoundEvent => {
  const masks = world.missionDef.clock?.soundMasks;
  if (masks && maxRadius > 0) {
    for (const mask of masks) {
      if (!mask.categories.includes(category) || mask.floor !== floor) continue;
      if (world.simTimeSec < mask.fromSec) continue;
      const span = mask.untilSec - mask.fromSec;
      const phase = mask.periodSec && mask.periodSec > 0 ? (world.simTimeSec - mask.fromSec) % mask.periodSec : world.simTimeSec - mask.fromSec;
      if (phase > span) continue;
      if (pointInRect(pos.x, pos.z, mask.x, mask.z, mask.w, mask.d)) {
        maxRadius = 0;
        break;
      }
    }
  }
  const id = `snd_${world.nextEntitySeq++}`;
  const event: SoundEvent = {
    id,
    tick: world.tick,
    sourceId,
    sourceSide,
    category,
    pos: { x: pos.x, y: floorToY(floor), z: pos.z },
    floor,
    intensity,
    maxRadius,
    ttl: 1.2,
  };
  world.sounds.push(event);
  world.events.push({
    type: 'sound',
    pos: event.pos,
    floor,
    category,
    entityId: sourceId,
    text: note,
  });
  return event;
};

/** How far a footfall carries. Ice, metal and stone travel; snow and grass stay close. */
export const footstepHearing = (surface: SurfaceType, running: boolean): { radius: number; intensity: number } => {
  if (surface === 'ice') return running ? { radius: 13.5, intensity: 1 } : { radius: 6.5, intensity: 0.72 };
  if (surface === 'metal') return running ? { radius: 14, intensity: 1 } : { radius: 7.2, intensity: 0.78 };
  if (surface === 'concrete' || surface === 'asphalt' || surface === 'cobble' || surface === 'roof') {
    return running ? { radius: 11, intensity: 0.92 } : { radius: 5.4, intensity: 0.64 };
  }
  if (surface === 'wood' || surface === 'interior') return running ? { radius: 9.5, intensity: 0.84 } : { radius: 4.4, intensity: 0.58 };
  if (surface === 'water' || surface === 'wade') return running ? { radius: 12, intensity: 0.95 } : { radius: 7, intensity: 0.7 };
  if (surface === 'snow') return running ? { radius: 7.2, intensity: 0.7 } : { radius: 2.6, intensity: 0.4 };
  if (surface === 'dirt') return running ? { radius: 8.2, intensity: 0.78 } : { radius: 3.4, intensity: 0.46 };
  return running ? { radius: 9, intensity: 0.85 } : { radius: 3.8, intensity: 0.48 };
};

export const climbKindAt = (
  world: WorldState,
  x: number,
  z: number,
  from: FloorId,
  to: FloorId,
): WorldState['missionDef']['floorLinks'][number]['type'] | undefined => {
  const link = world.missionDef.floorLinks.find((item) => {
    const joins = (item.fromFloor === from && item.toFloor === to) || (item.fromFloor === to && item.toFloor === from);
    if (!joins) return false;
    return dist2D(x, z, item.fromPos.x, item.fromPos.z) < 2.4 || dist2D(x, z, item.toPos.x, item.toPos.z) < 2.4;
  });
  return link?.type;
};

export const emitClimb = (
  world: WorldState,
  sourceId: string,
  sourceSide: 'player' | 'enemy',
  pos: Vec3,
  floor: FloorId,
  kind: WorldState['missionDef']['floorLinks'][number]['type'] | undefined,
): SoundEvent => {
  const ladder = kind === 'ladder' || kind === 'climb_wall';
  const note = kind === 'water_ramp' ? 'water' : ladder ? 'metal:run' : 'wood';
  return emitSoundEvent(
    world,
    sourceId,
    sourceSide,
    'footstep',
    pos,
    floor,
    ladder ? 9.5 : kind === 'water_ramp' ? 7 : 5.5,
    ladder ? 0.92 : 0.62,
    note,
  );
};

export const emitFootstep = (
  world: WorldState,
  sourceId: string,
  sourceSide: 'player' | 'enemy',
  pos: Vec3,
  floor: FloorId,
  running: boolean,
): SoundEvent => {
  const surface = getFloorZoneAt(world, pos.x, pos.z, floor)?.surface ?? 'grass';
  const hear = footstepHearing(surface, running);
  return emitSoundEvent(
    world,
    sourceId,
    sourceSide,
    'footstep',
    pos,
    floor,
    hear.radius,
    hear.intensity,
    running ? `${surface}:run` : surface,
  );
};

export const transmitThroughBarriers = (
  world: WorldState,
  source: Vec3,
  floor: FloorId,
  listener: Vec3,
  strength = 1,
): number => {
  const walls = wallsNear(world, source.x, source.z, listener.x, listener.z);
  for (const wall of walls) {
    if (wall.floor !== floor) continue;
    if (segmentsIntersect(source.x, source.z, listener.x, listener.z, wall.x1, wall.z1, wall.x2, wall.z2)) {
      strength *= clamp(1 - wall.soundAttenuation, 0.15, 0.95);
    }
  }

  for (const door of world.doors) {
    if (door.floor !== floor || door.state === 'open') continue;
    const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
    if (segmentsIntersect(source.x, source.z, listener.x, listener.z, seg.x1, seg.z1, seg.x2, seg.z2)) {
      strength *= clamp(1 - door.soundAttenuationWhenClosed, 0.25, 0.95);
    }
  }
  return strength;
};

export const evaluateSoundAtListener = (
  world: WorldState,
  event: SoundEvent,
  listenerPos: Vec3,
  listenerFloor: FloorId,
  hearingMultiplier: number,
  rng: SeededRng,
): PerceivedSound | null => {
  const dist = dist2D(event.pos.x, event.pos.z, listenerPos.x, listenerPos.z);
  const effectiveRadius = event.maxRadius * hearingMultiplier;
  if (dist > effectiveRadius) return null;

  // Distance falloff (smooth linear-quadratic hybrid)
  let strength = event.intensity * (1 - dist / Math.max(effectiveRadius, 0.1));

  // Floor separation attenuation (thick concrete slabs muffle sound)
  const floorDiff = Math.abs(event.floor - listenerFloor);
  if (floorDiff > 0) {
    strength *= Math.pow(0.45, floorDiff);
  }

  strength = transmitThroughBarriers(world, event.pos, event.floor, listenerPos, strength);

  if (strength < 0.14) return null;

  // Approximate origin (PRD 9.6 & 18.9): enemies NEVER receive exact player coordinates from sound!
  const uncertaintyRadius = clamp(0.8 + dist * 0.16 * (1.15 - strength), 0.7, 3.8);
  const angle = rng.range(0, Math.PI * 2);
  const offset = rng.range(0.35, 1.0) * uncertaintyRadius;

  const approxPos: Vec3 = {
    x: clamp(event.pos.x + Math.cos(angle) * offset, 1, world.missionDef.mapWidth - 1),
    y: floorToY(event.floor),
    z: clamp(event.pos.z + Math.sin(angle) * offset, 1, world.missionDef.mapDepth - 1),
  };

  return {
    event,
    perceivedStrength: clamp(strength, 0, 1.5),
    approxPos,
    approxFloor: event.floor,
  };
};

export const getBestSoundForEnemy = (
  world: WorldState,
  enemy: EnemyState,
  rng: SeededRng,
): PerceivedSound | null => {
  let best: PerceivedSound | null = null;
  let bestScore = 0;

  for (let i = 0; i < world.sounds.length; i++) {
    const ev = world.sounds[i];
    if (!ev || world.tick - ev.tick > 1) continue;
    if (ev.sourceId === enemy.id) continue;
    if (ev.heardByIds?.includes(enemy.id)) continue;
    // Ignore normal footsteps of other enemies
    if (ev.sourceSide === 'enemy' && ev.category === 'footstep') continue;

    const perceived = evaluateSoundAtListener(
      world,
      ev,
      enemy.pos,
      enemy.floor,
      enemy.hearingMultiplier,
      rng,
    );
    if (!perceived) continue;

    const priorityWeight =
      ev.category === 'explosion' || ev.category === 'alarm'
        ? 3.0
        : ev.category === 'gunshot'
          ? 2.4
          : ev.category === 'distraction'
            ? 1.5
            : ev.category === 'engine'
              ? 1.8
              : ev.category === 'sabotage' || ev.category === 'gunshot_suppressed' || ev.category === 'impact'
                ? 1.35
                : 1.0;

    const score = perceived.perceivedStrength * priorityWeight;
    if (score > bestScore) {
      bestScore = score;
      best = perceived;
    }
  }

  if (best) {
    if (!best.event.heardByIds) best.event.heardByIds = [];
    best.event.heardByIds.push(enemy.id);
  }

  return best;
};
