import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { angleBetweenXZ, angleDiff, floorToY, normalizeAngle } from '../src/sim/math';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Patrol post hold', () => {
  it('sweeps around the next leg while holding, and an authored look wins', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const guard = world.enemies.find((enemy) => enemy.bodyState === 'alive')!;
    const operative = world.operatives[0]!;

    for (const other of world.enemies) {
      if (other.id === guard.id) continue;
      other.bodyState = 'dead';
      other.hiddenInId = 'stowed';
      other.path = [];
      other.pathIndex = 0;
    }

    operative.floor = guard.floor === 0 ? 1 : 0;
    operative.pos = {
      x: guard.pos.x < 30 ? 56 : 4,
      y: floorToY(operative.floor),
      z: guard.pos.z < 24 ? 44 : 4,
    };
    operative.path = [];
    operative.pathIndex = 0;

    const floor = guard.floor;
    const post = { x: guard.pos.x, z: guard.pos.z, floor, waitSec: 3 };
    const next = { x: guard.pos.x + 6, z: guard.pos.z, floor, waitSec: 3 };
    guard.patrolRoute = [post, next];
    guard.patrolIndex = 0;
    guard.patrolWaitTimer = 0;
    guard.path = [];
    guard.pathIndex = 0;
    guard.alertState = 'unaware';
    guard.suspicion = 0;
    guard.distractedTimer = 0;
    const center = angleBetweenXZ(post.x, post.z, next.x, next.z);
    guard.facing = center + Math.PI;
    const startFacing = guard.facing;
    const walkSpeed = guard.walkSpeed;

    expect(Math.hypot(guard.pos.x - post.x, guard.pos.z - post.z)).toBeLessThanOrEqual(0.05);

    const sweepTicks = Math.round(0.4 / SIM_FIXED_DT);
    for (let tick = 0; tick < sweepTicks; tick++) stepWorld(world, SIM_FIXED_DT);

    const swept = center + Math.sin(guard.patrolWaitTimer * 1.6) * 0.85;
    expect(guard.alertState).toBe('unaware');
    expect(guard.patrolIndex).toBe(0);
    expect(guard.path).toEqual([]);
    expect(guard.walkSpeed).toBe(walkSpeed);
    expect(world.sounds).toEqual([]);
    expect(guard.facing).not.toBe(startFacing);
    expect(angleDiff(guard.facing, startFacing)).toBeLessThan(1.2);
    expect(angleDiff(guard.facing, swept)).toBeLessThan(angleDiff(startFacing, swept));

    const lookFacing = normalizeAngle(guard.facing + 2);
    expect(angleDiff(guard.facing, lookFacing)).toBeGreaterThanOrEqual(1.5);
    guard.patrolRoute[guard.patrolIndex]!.lookFacing = lookFacing;

    const lookTicks = Math.round(1 / SIM_FIXED_DT);
    for (let tick = 0; tick < lookTicks; tick++) stepWorld(world, SIM_FIXED_DT);

    const sweptDuringLook = center + Math.sin(guard.patrolWaitTimer * 1.6) * 0.85;
    expect(guard.alertState).toBe('unaware');
    expect(guard.patrolIndex).toBe(0);
    expect(guard.patrolWaitTimer).toBeGreaterThan(1.3);
    expect(guard.patrolWaitTimer).toBeLessThan(1.5);
    expect(guard.path).toEqual([]);
    expect(guard.walkSpeed).toBe(walkSpeed);
    expect(Math.hypot(guard.pos.x - post.x, guard.pos.z - post.z)).toBeLessThanOrEqual(0.05);
    expect(angleDiff(guard.facing, lookFacing)).toBeLessThan(angleDiff(guard.facing, sweptDuringLook));
  });
});
