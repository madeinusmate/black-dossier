import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { dist2D } from '../src/sim/math';
import { issueOperativeCommand } from '../src/sim/squad';
import { SIM_FIXED_DT, type OperativeRole, type WorldState } from '../src/sim/types';

// One operative and one standing guard in the open courtyard; everyone else is out of the picture
const setupRange = (role: OperativeRole, guardAt: { x: number; z: number }) => {
  const world = createWorldFromMission(TEST_COMPOUND, [{ role }]);
  const op = world.operatives[0]!;
  op.pos = { x: 24, y: 0, z: 32 };
  op.floor = 0;
  op.facing = 0;
  const guard = world.enemies.find((e) => e.id === 'en_b_guard1')!;
  for (const e of world.enemies) {
    if (e === guard) continue;
    e.bodyState = 'unconscious';
    e.restrained = true;
    e.hiddenInId = 'test_hidden';
  }
  guard.pos = { x: guardAt.x, y: 0, z: guardAt.z };
  guard.floor = 0;
  guard.facing = 0;
  guard.patrolRoute = [];
  return { world, op, guard };
};

const step = (world: WorldState, ticks: number): void => {
  for (let i = 0; i < ticks; i++) stepWorld(world, SIM_FIXED_DT);
};

describe('Drawn gun: one shot at any map point', () => {
  it('fires from where the operative stands at a ground point and never walks', () => {
    const { world, op } = setupRange('sapper', { x: 40, z: 36 });
    const start = { ...op.pos };
    const clip = op.clipAmmo;
    expect(issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 34, y: 0, z: 35 }, floor: 0 })).toBe(true);
    expect(op.path).toHaveLength(0);
    step(world, 3);
    expect(world.stats.shotsFired).toBe(1);
    expect(op.clipAmmo).toBe(clip - 1);
    expect(dist2D(op.pos.x, op.pos.z, start.x, start.z)).toBeLessThan(0.01);
    const tracer = world.projectiles.find((p) => p.impact);
    expect(tracer).toBeDefined();
    expect(dist2D(tracer!.to.x, tracer!.to.z, 34, 35)).toBeLessThan(0.6);
    // One round per click: the order is spent, the operative does not keep firing
    step(world, 30);
    expect(world.stats.shotsFired).toBe(1);
    expect(op.pendingCommand).toBeNull();
  });

  it('stops the round at the weapon range when the point is further away', () => {
    const { world, op } = setupRange('green_beret', { x: 40, z: 44 });
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 54, y: 0, z: 32 }, floor: 0 });
    step(world, 2);
    const tracer = world.projectiles.find((p) => p.impact)!;
    expect(dist2D(tracer.to.x, tracer.to.z, op.pos.x, op.pos.z)).toBeLessThan(op.weapon.range + 0.5);
  });

  it('hits the guard it was aimed at and wounds him', () => {
    const { world, op, guard } = setupRange('green_beret', { x: 30, z: 32 });
    op.weapon.accuracyBase = 2;
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { ...guard.pos }, floor: 0, targetEnemyId: guard.id });
    step(world, 2);
    expect(world.stats.shotsHit).toBe(1);
    expect(guard.hp < guard.maxHp || guard.bodyState !== 'alive').toBe(true);
  });

  it('a wall between shooter and guard stops the round before it reaches him', () => {
    const { world, op, guard } = setupRange('green_beret', { x: 21, z: 23.5 });
    // Inside the substation, its east wall (x = 18) between him and the guard
    op.pos = { x: 13, y: 0, z: 23.5 };
    op.weapon.accuracyBase = 2;
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { ...guard.pos }, floor: 0, targetEnemyId: guard.id });
    step(world, 2);
    expect(world.stats.shotsFired).toBe(1);
    expect(world.stats.shotsHit).toBe(0);
    expect(guard.hp).toBe(guard.maxHp);
    const tracer = world.projectiles.find((p) => p.impact)!;
    expect(tracer.to.x).toBeLessThan(18.6);
  });

  it('a loud shot brings a guard who hears it over to check, even though he never saw the shooter', () => {
    const { world, op, guard } = setupRange('sapper', { x: 36, z: 32 });
    const before = dist2D(guard.pos.x, guard.pos.z, op.pos.x, op.pos.z);
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 22, y: 0, z: 38 }, floor: 0 });
    step(world, 2);
    expect(['searching', 'investigating', 'combat']).toContain(guard.alertState);
    step(world, 90);
    expect(dist2D(guard.pos.x, guard.pos.z, op.pos.x, op.pos.z)).toBeLessThan(before - 2);
  });

  it('a silenced shot goes unheard at range, but the round striking near a guard draws him to that spot', () => {
    const { world, op, guard } = setupRange('green_beret', { x: 36, z: 32 });
    expect(op.weapon.suppressed).toBe(true);
    // Into the dirt well clear of the guard: nobody hears the report from 12 m away
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 26, y: 0, z: 38 }, floor: 0 });
    step(world, 4);
    expect(guard.alertState).toBe('unaware');

    // Into the cobbles four metres from him: the crack of the impact makes him come and look
    step(world, 30);
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 33, y: 0, z: 35 }, floor: 0 });
    step(world, 3);
    expect(guard.alertState).toBe('investigating');
    expect(guard.investigatePos).not.toBeNull();
    expect(dist2D(guard.investigatePos!.x, guard.investigatePos!.z, 33, 35)).toBeLessThan(4);
  });

  it('a shot ordered while reloading waits for the weapon and then goes off once', () => {
    const { world, op } = setupRange('sapper', { x: 40, z: 44 });
    op.reloadingTimer = 0.5;
    issueOperativeCommand(world, op, { type: 'fire_at', pos: { x: 34, y: 0, z: 35 }, floor: 0 });
    step(world, 8);
    expect(world.stats.shotsFired).toBe(0);
    expect(op.pendingCommand?.type).toBe('fire_at');
    step(world, 20);
    expect(world.stats.shotsFired).toBe(1);
    expect(op.pendingCommand).toBeNull();
  });
});
