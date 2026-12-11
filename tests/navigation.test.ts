import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { MISSION_2_HONG_KONG } from '../src/missions/mission2HongKong';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { dist2D, floorToY } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import { issueGroupMoveCommand, issueOperativeCommand } from '../src/sim/squad';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Navigation & Multi-Floor Acceptance Criteria (PRD 18.6)', () => {
  it('1. Operative reaches a valid unobstructed destination without crossing blocked geometry', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    const ok = issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 15, y: 0, z: 38 },
      floor: 0,
      moveMode: 'run',
    });
    expect(ok).toBe(true);
    for (let i = 0; i < 180; i++) stepWorld(world, SIM_FIXED_DT);
    expect(dist2D(op.pos.x, op.pos.z, 15, 38)).toBeLessThan(1.0);
  });

  it('2. Operative traverses authored multi-floor connections (stairs & climb wall)', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    // Position inside lobby near stairwell
    op.pos = { x: 29, y: 0, z: 25 };
    op.floor = 0;

    const path = findMultiFloorPath(
      world,
      op.pos,
      0,
      { x: 30, y: floorToY(1), z: 24 },
      1,
      { canSwim: false, role: 'green_beret', canOpenUnlockedDoors: true },
    );
    expect(path).not.toBeNull();
    expect(path!.some((n) => n.floor === 1)).toBe(true);

    // Also test Green Beret exterior drainpipe climb to Floor 1 Balcony
    op.pos = { x: 42, y: 0, z: 31 };
    op.floor = 0;
    const climbPath = findMultiFloorPath(
      world,
      op.pos,
      0,
      { x: 42, y: floorToY(1), z: 29.5 },
      1,
      { canSwim: false, role: 'green_beret', canOpenUnlockedDoors: true },
    );
    expect(climbPath).not.toBeNull();

    // Non-climber (e.g. Medic) cannot use Green Beret climb wall directly
    const medicClimb = findMultiFloorPath(
      world,
      { x: 42, y: 0, z: 31 },
      0,
      { x: 42, y: floorToY(1), z: 29.5 },
      1,
      { canSwim: false, role: 'medic', canOpenUnlockedDoors: false },
    );
    expect(medicClimb).toBeNull();
  });

  it('3 & 4. Locked doors block navigation until unlocked/opened', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'engineer' }]);
    // Lock east door as well so front locked door is the only way into admin block
    const eastDoor = world.doors.find((d) => d.id === 'door_admin_east')!;
    eastDoor.state = 'locked';

    const blocked = findMultiFloorPath(
      world,
      { x: 34, y: 0, z: 30 },
      0,
      { x: 34, y: 0, z: 24 },
      0,
      { canSwim: false, role: 'engineer', canOpenUnlockedDoors: true },
    );
    expect(blocked).toBeNull();

    // Unlocking the front door immediately enables navigation
    const frontDoor = world.doors.find((d) => d.id === 'door_admin_front')!;
    frontDoor.state = 'open';
    const openPath = findMultiFloorPath(
      world,
      { x: 34, y: 0, z: 30 },
      0,
      { x: 34, y: 0, z: 24 },
      0,
      { canSwim: false, role: 'engineer', canOpenUnlockedDoors: true },
    );
    expect(openPath).not.toBeNull();
  });

  it('5. Group of selected operatives passes through a doorway without permanent deadlock', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [
      { role: 'green_beret' },
      { role: 'spy' },
      { role: 'engineer' },
      { role: 'medic' },
    ]);
    // Silence nearby enemies so combat doesn't interrupt movement test
    world.enemies.forEach((e) => {
      e.bodyState = 'unconscious';
      e.restrained = true;
    });

    const frontDoor = world.doors.find((d) => d.id === 'door_admin_front')!;
    frontDoor.state = 'open';

    world.operatives.forEach((op, i) => {
      op.pos = { x: 32 + i * 1.1, y: 0, z: 31 };
      op.floor = 0;
    });

    const ok = issueGroupMoveCommand(
      world,
      world.operatives.map((o) => o.id),
      { x: 34, y: 0, z: 22 },
      0,
      'run',
    );
    expect(ok).toBe(true);

    for (let i = 0; i < 240; i++) stepWorld(world, SIM_FIXED_DT);

    for (const op of world.operatives) {
      expect(op.pos.z).toBeLessThan(27.5);
    }
  });

  it('6 & 7. Replacing movement cancels obsolete path and unreachable destinations communicate feedback', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 16, y: 0, z: 42 },
      floor: 0,
      moveMode: 'walk',
    });
    expect(op.targetPos?.x).toBe(16);

    // Replace command
    issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 6, y: 0, z: 36 },
      floor: 0,
      moveMode: 'run',
    });
    expect(op.targetPos?.x).toBe(6);

    // Unreachable destination (open air on Floor 1 with no floor slab)
    const ok = issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 6, y: floorToY(1), z: 40 },
      floor: 1,
      moveMode: 'walk',
    });
    expect(ok).toBe(false);
    expect(op.lastFeedback).toContain('unreachable');
  });

  it('The canal grid allows a swimmer through and blocks everyone else', () => {
    const world = createWorldFromMission(MISSION_2_HONG_KONG, [
      { role: 'marine' },
      { role: 'sapper' },
    ]);
    const marinePath = findMultiFloorPath(
      world,
      { x: 8, y: 0, z: 46 },
      0,
      { x: 52, y: 0, z: 46 },
      0,
      { canSwim: true, role: 'marine' },
    );
    expect(marinePath).not.toBeNull();

    const sapperPath = findMultiFloorPath(
      world,
      { x: 8, y: 0, z: 46 },
      0,
      { x: 52, y: 0, z: 46 },
      0,
      { canSwim: false, role: 'sapper' },
    );
    expect(sapperPath).toBeNull();
  });
});
