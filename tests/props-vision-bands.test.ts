import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { MISSION_3_ARCTIC } from '../src/missions/mission3Arctic';
import { prop } from '../src/missions/propKit';
import {
  computeLightingAt,
  getSearchlightFootprint,
  isPointWalkableOnFloor,
} from '../src/sim/collision';
import { createWorldFromMission } from '../src/sim/engine';
import { pointToSegmentDist } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { MissionDefinition, PropDef } from '../src/sim/types';
import {
  computeVisionConeBands,
  evaluateEnemyVisionOfOperative,
  getProneVisionFactor,
} from '../src/sim/vision';

const withProps = (mission: MissionDefinition, props: PropDef[]): MissionDefinition => ({
  ...mission,
  props,
});

const setupCourtyardDuel = (props: PropDef[] = []) => {
  const world = createWorldFromMission(withProps(TEST_COMPOUND, props), [{ role: 'green_beret' }]);
  const guard = world.enemies.find((e) => e.id === 'en_b_guard1')!;
  const op = world.operatives[0]!;
  guard.pos = { x: 30, y: 0, z: 33 };
  guard.floor = 0;
  guard.facing = 0;
  op.floor = 0;
  op.path = [];
  op.pathIndex = 0;
  return { world, guard, op };
};

describe('Two-band stance vision, prop cover, and searchlights', () => {
  it('Crouched operatives are only detected inside the near band; standing ones across the full cone', () => {
    const { world, guard, op } = setupCourtyardDuel();
    op.pos = { x: 38, y: 0, z: 33 };

    op.stance = 'standing';
    expect(evaluateEnemyVisionOfOperative(world, guard, op).visible).toBe(true);

    op.stance = 'prone';
    const far = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(far.visible).toBe(false);
    expect(far.reason).toBe('beyond prone band');

    op.pos = { x: 34, y: 0, z: 33 };
    expect(evaluateEnemyVisionOfOperative(world, guard, op).visible).toBe(true);
  });

  it('Dog handlers have a longer prone band than regular guards', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const guard = world.enemies.find((e) => e.archetype === 'regular_guard')!;
    const handler = world.enemies.find((e) => e.archetype === 'dog_handler')!;
    expect(getProneVisionFactor(handler)).toBeGreaterThan(getProneVisionFactor(guard));
  });

  it('Rocks block sight for any stance while bushes only conceal prone operatives', () => {
    const rockDuel = setupCourtyardDuel([prop('rock', 34, 33, {}, 'test_rock')]);
    rockDuel.op.pos = { x: 37, y: 0, z: 33 };
    rockDuel.op.stance = 'standing';
    const blocked = evaluateEnemyVisionOfOperative(rockDuel.world, rockDuel.guard, rockDuel.op);
    expect(blocked.visible).toBe(false);
    expect(blocked.blockedBy).toBe('prop');

    const bushDuel = setupCourtyardDuel([prop('bush', 33.5, 33, {}, 'test_bush')]);
    bushDuel.op.pos = { x: 35.5, y: 0, z: 33 };
    bushDuel.op.stance = 'standing';
    expect(evaluateEnemyVisionOfOperative(bushDuel.world, bushDuel.guard, bushDuel.op).visible).toBe(true);
    bushDuel.op.stance = 'prone';
    const hidden = evaluateEnemyVisionOfOperative(bushDuel.world, bushDuel.guard, bushDuel.op);
    expect(hidden.visible).toBe(false);
    expect(hidden.blockedBy).toBe('prop');
  });

  it('Vision cone overlay bands match the detection rules (near band shorter, props clip rays)', () => {
    const { world, guard } = setupCourtyardDuel([prop('rock', 34, 33, {}, 'test_rock')]);
    const bands = computeVisionConeBands(world, guard, 20);
    const mid = Math.floor(bands.far.length / 2);
    const farMid = bands.far[mid]!;
    const nearMid = bands.near[mid]!;
    // The centre ray is clipped by the rock (radius 0.8 at x=34) for both bands
    expect(farMid.x).toBeLessThan(33.5);
    expect(nearMid.x).toBeLessThanOrEqual(farMid.x + 1e-6);
    // An unobstructed edge ray reaches further in the far band than the near band
    const edgeFar = bands.far[0]!;
    const edgeNear = bands.near[0]!;
    const farLen = Math.hypot(edgeFar.x - guard.pos.x, edgeFar.z - guard.pos.z);
    const nearLen = Math.hypot(edgeNear.x - guard.pos.x, edgeNear.z - guard.pos.z);
    expect(nearLen).toBeLessThan(farLen);
  });

  it('Searchlight footprints sweep deterministically with simulation time and light only where they pass', () => {
    const world = createWorldFromMission(MISSION_3_ARCTIC, [{ role: 'sapper' }]);
    const light = world.lights.find((l) => l.isSearchlight)!;
    const fp0 = getSearchlightFootprint(light, 0);
    const quarter = Math.PI / (2 * (light.sweepSpeed ?? 0.4));
    const fpQuarter = getSearchlightFootprint(light, quarter);
    expect(Math.hypot(fp0.x - fpQuarter.x, fp0.z - fpQuarter.z)).toBeGreaterThan(fp0.radius * 1.5);

    world.simTimeSec = 0;
    const litNow = computeLightingAt(world, fp0.x, fp0.z, 0).lighting;
    world.simTimeSec = quarter;
    const litLater = computeLightingAt(world, fp0.x, fp0.z, 0).lighting;
    expect(litNow).toBeGreaterThan(litLater + 0.3);
  });

  it('A searchlight pool removes the prone band: prone operatives inside it are seen like standing ones', () => {
    const { world, guard, op } = setupCourtyardDuel();
    op.pos = { x: 38, y: 0, z: 33 };
    op.stance = 'prone';
    world.lights = world.lights.filter((l) => !l.isSearchlight);
    expect(evaluateEnemyVisionOfOperative(world, guard, op).visible).toBe(false);

    const template = TEST_COMPOUND.lights.find((l) => l.isSearchlight)!;
    world.lights.push({
      ...template,
      id: 'test_beam',
      pos: { x: op.pos.x - 10, y: 6, z: op.pos.z },
      floor: 0,
      active: true,
      baseFacing: 0,
      sweepAngle: 0,
      beamLength: 10,
      beamWidth: 4,
    });
    const lit = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(lit.visible).toBe(true);
  });

  it('Collidable props block movement and paths route around them', () => {
    const world = createWorldFromMission(MISSION_3_ARCTIC, [{ role: 'sapper' }]);
    const boulder = world.missionDef.props.find((p) => p.kind === 'boulder')!;
    expect(isPointWalkableOnFloor(world, boulder.x, boulder.z, 0, false)).toBe(false);

    const path = findMultiFloorPath(
      world,
      { x: boulder.x - 3.5, y: 0, z: boulder.z },
      0,
      { x: boulder.x + 3.5, y: 0, z: boulder.z },
      0,
      { canSwim: false, role: 'sapper', canOpenUnlockedDoors: true },
    );
    expect(path).not.toBeNull();
    let prev = { x: boulder.x - 3.5, z: boulder.z };
    for (const node of path!) {
      expect(pointToSegmentDist(boulder.x, boulder.z, prev.x, prev.z, node.x, node.z)).toBeGreaterThan(
        boulder.collisionRadius,
      );
      prev = node;
    }
  });
});
