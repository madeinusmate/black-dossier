import { dist2D, floorToY } from './math';
import { emitSoundEvent } from './sound';
import type { FloorId, OperativeState, Vec3, WorldState } from './types';

/** Farther throws hang in the air longer, but never long enough to feel like a mortar. */
const flightSeconds = (from: Vec3, to: Vec3): number => {
  const dist = dist2D(from.x, from.z, to.x, to.z);
  return Math.min(1.15, Math.max(0.48, dist / 13));
};

export const launchThrow = (
  world: WorldState,
  op: OperativeState,
  kind: 'lure' | 'smoke',
  target: Vec3,
  floor: FloorId,
  noiseRadius: number,
): void => {
  const flight = flightSeconds(op.pos, target);
  world.thrown.push({
    id: `thrw_${world.nextEntitySeq++}`,
    kind,
    from: { x: op.pos.x, y: floorToY(op.floor) + 1.3, z: op.pos.z },
    to: { x: target.x, y: floorToY(floor) + 0.12, z: target.z },
    floor,
    sourceId: op.id,
    ttl: flight,
    maxTtl: flight,
    noiseRadius,
  });
};

export const updateThrownItems = (world: WorldState, dt: number): void => {
  for (let i = world.thrown.length - 1; i >= 0; i--) {
    const item = world.thrown[i]!;
    item.ttl -= dt;
    if (item.ttl > 0) continue;
    if (item.kind === 'smoke') {
      world.smokeClouds.push({
        id: `smk_${world.nextEntitySeq++}`,
        pos: { x: item.to.x, y: floorToY(item.floor), z: item.to.z },
        floor: item.floor,
        radius: 3.6,
        ttl: 14,
      });
      emitSoundEvent(world, item.sourceId, 'player', 'distraction', item.to, item.floor, item.noiseRadius, 0.7, 'smoke');
    } else {
      emitSoundEvent(world, item.sourceId, 'player', 'distraction', item.to, item.floor, item.noiseRadius, 1, 'lure');
    }
    world.thrown.splice(i, 1);
  }
};
