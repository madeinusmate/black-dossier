import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { MISSION_1_BERLIN } from '../src/missions/mission1Berlin';
import { MISSION_2_HONG_KONG } from '../src/missions/mission2HongKong';
import { MISSION_3_ARCTIC } from '../src/missions/mission3Arctic';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { angleDiff, dist2D, floorToY, pointToSegmentDist, segmentsIntersect } from '../src/sim/math';
import { computeGroupDestinationOffsets, findMultiFloorPath, floorChangeAt } from '../src/sim/navigation';
import { issueGroupMoveCommand, issueOperativeCommand, previewMovePath } from '../src/sim/squad';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Navigation & Multi-Floor Acceptance Criteria (PRD 18.6)', () => {
  it('a click on the admin stairs orders the upstairs landing', () => {
    const world = createWorldFromMission(MISSION_1_BERLIN, [{ role: 'green_beret' }]);
    const change = floorChangeAt(world, 282.2, 223.1, 0, 'green_beret');
    expect(change?.link.id).toBe('stairs_admin');
    expect(change?.landingFloor).toBe(1);
    expect(change?.upward).toBe(true);
    expect(change?.allowed).toBe(true);
    const path = findMultiFloorPath(
      world,
      { x: 278, y: 0, z: 223 },
      0,
      change!.landing,
      1,
      { canSwim: false, role: 'green_beret', canOpenUnlockedDoors: true },
    );
    expect(path?.some((node) => node.floor === 1)).toBe(true);
    const medic = floorChangeAt(world, 304, 232, 0, 'medic');
    expect(medic?.link.id).toBe('climb_balcony');
    expect(medic?.allowed).toBe(false);
  });

  it('previews the route a ground click would walk without counting a path request', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    world.pathRequestsThisTick = 0;
    const preview = previewMovePath(world, op, { x: 15, y: 0, z: 38 }, 0, 'run');
    expect(preview).not.toBeNull();
    expect(preview!.at(-1)).toMatchObject({ x: 15, z: 38, pace: 'run' });
    expect(op.path).toEqual([]);
    expect(world.pathRequestsThisTick).toBe(0);
    expect(previewMovePath(world, op, { x: -40, y: 0, z: -40 }, 0, 'walk')).toBeNull();
  });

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

  it('names the locked door before anyone walks the length of the building', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'engineer' }]);
    const eastDoor = world.doors.find((d) => d.id === 'door_admin_east')!;
    eastDoor.state = 'locked';
    const op = world.operatives[0]!;
    op.pos = { x: 34, y: 0, z: 30 };
    op.floor = 0;
    const ok = issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 34, y: 0, z: 24 },
      floor: 0,
      moveMode: 'walk',
    });
    expect(ok).toBe(false);
    expect(op.path).toEqual([]);
    expect(op.lastFeedback).toBe('Admin Security Entrance is locked.');
  });

  it('an open route names the doorway the path will take', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const front = world.doors.find((d) => d.id === 'door_admin_front')!;
    const east = world.doors.find((d) => d.id === 'door_admin_east')!;
    front.state = 'closed';
    east.state = 'locked';
    const op = world.operatives[0]!;
    op.pos = { x: 34, y: 0, z: 32 };
    op.floor = 0;
    const ok = issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 34, y: 0, z: 22 },
      floor: 0,
      moveMode: 'walk',
    });
    expect(ok).toBe(true);
    expect(op.lastFeedback).toBe('Through Admin Security Entrance.');
  });

  it('Berlin names the substation door before the walk inside', () => {
    const world = createWorldFromMission(MISSION_1_BERLIN, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    op.pos = { x: 258, y: 0, z: 229 };
    op.floor = 0;
    const ok = issueOperativeCommand(world, op, {
      type: 'move',
      pos: { x: 242, y: 0, z: 229 },
      floor: 0,
      moveMode: 'walk',
    });
    expect(ok).toBe(true);
    expect(op.lastFeedback).toBe('Through Substation Door.');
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

  it('a click through perimeter wire does not march around the whole compound', () => {
    const travel = (nodes: Array<{ x: number; z: number }>): number => {
      let metres = 0;
      for (let i = 1; i < nodes.length; i++) metres += dist2D(nodes[i - 1]!.x, nodes[i - 1]!.z, nodes[i]!.x, nodes[i]!.z);
      return metres;
    };
    const order = (
      mission: typeof MISSION_1_BERLIN,
      from: { x: number; z: number },
      goal: { x: number; z: number },
    ) => {
      const world = createWorldFromMission(mission, [{ role: 'green_beret' }]);
      const op = world.operatives[0]!;
      op.pos = { x: from.x, y: 0, z: from.z };
      op.floor = 0;
      const ok = issueOperativeCommand(world, op, {
        type: 'move',
        pos: { x: goal.x, y: 0, z: goal.z },
        floor: 0,
        moveMode: 'run',
      });
      expect(ok, mission.id).toBe(true);
      const end = op.path[op.path.length - 1]!;
      return { end, metres: travel(op.path), feedback: op.lastFeedback, id: mission.id };
    };

    const berlin = order(MISSION_1_BERLIN, { x: 214, z: 274 }, { x: 236, z: 252 });
    expect(berlin.feedback).toBe('The wire is in the way.');
    expect(berlin.end.x, `berlin ${berlin.end.x},${berlin.end.z}`).toBeLessThan(228.3);
    expect(berlin.end.z).toBeGreaterThan(244);
    expect(berlin.metres).toBeLessThan(40);

    const hongKong = order(MISSION_2_HONG_KONG, { x: 321, z: 218 }, { x: 321, z: 230.6 });
    expect(hongKong.metres, `hk ended ${hongKong.end.x},${hongKong.end.z}`).toBeLessThan(40);

    const arctic = order(MISSION_3_ARCTIC, { x: 258, z: 223 }, { x: 258, z: 248 });
    expect(arctic.metres, `arctic ended ${arctic.end.x},${arctic.end.z} (${arctic.feedback})`).toBeLessThan(45);
  });

  it('The canal grid allows a swimmer through and blocks everyone else', () => {
    const world = createWorldFromMission(MISSION_2_HONG_KONG, [
      { role: 'marine' },
      { role: 'sapper' },
    ]);
    const marinePath = findMultiFloorPath(
      world,
      { x: 229, y: 0, z: 236 },
      0,
      { x: 273, y: 0, z: 236 },
      0,
      { canSwim: true, role: 'marine' },
    );
    expect(marinePath).not.toBeNull();

    const sapperPath = findMultiFloorPath(
      world,
      { x: 229, y: 0, z: 236 },
      0,
      { x: 273, y: 0, z: 236 },
      0,
      { canSwim: false, role: 'sapper' },
    );
    expect(sapperPath).toBeNull();
  });

  it('lands a short click on the exact point without stuttering back to the cell centre', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    const start = { x: 8.15, y: 0, z: 40.15 };
    const goal = { x: 8.15, y: 0, z: 42.55 };
    const centreX = 8.5;
    const centreZ = 40.5;
    op.pos = { ...start };
    op.floor = 0;
    op.facing = Math.atan2(goal.z - start.z, goal.x - start.x);
    op.moveMode = 'run';

    const path = findMultiFloorPath(world, op.pos, 0, goal, 0, {
      canSwim: false,
      role: 'green_beret',
      canOpenUnlockedDoors: true,
    });
    expect(path).not.toBeNull();
    const end = path![path!.length - 1]!;
    expect(end.x).toBeCloseTo(goal.x, 5);
    expect(end.z).toBeCloseTo(goal.z, 5);
    expect(path!.some((node) => dist2D(node.x, node.z, centreX, centreZ) <= 0.12)).toBe(false);

    op.path = path!;
    op.pathIndex = 0;
    for (let tick = 0; tick < 14; tick++) stepWorld(world, SIM_FIXED_DT);
    expect(op.pos.z).toBeGreaterThan(40.7);
    expect(Math.abs(op.pos.x - start.x)).toBeLessThan(0.22);
    expect(dist2D(op.pos.x, op.pos.z, goal.x, goal.z)).toBeLessThan(dist2D(start.x, start.z, goal.x, goal.z) - 0.5);
  });

  it('walks a same-cell click to the exact point', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const start = { x: 8.18, y: 0, z: 40.22 };
    const goal = { x: 8.74, y: 0, z: 40.68 };
    const path = findMultiFloorPath(world, start, 0, goal, 0, {
      canSwim: false,
      role: 'green_beret',
      canOpenUnlockedDoors: true,
    });
    expect(path).not.toBeNull();
    expect(path!.length).toBeGreaterThan(0);
    const end = path![path!.length - 1]!;
    expect(end.x).toBeCloseTo(goal.x, 5);
    expect(end.z).toBeCloseTo(goal.z, 5);
    expect(end.floor).toBe(0);
    expect(path!.some((node) => dist2D(node.x, node.z, 8.5, 40.5) <= 0.12)).toBe(false);
  });

  it('rounds a building corner instead of cutting it, and still ends on the click', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const start = { x: 15.4, y: 0, z: 20.45 };
    const goal = { x: 20.55, y: 0, z: 24.15 };
    const path = findMultiFloorPath(world, start, 0, goal, 0, {
      canSwim: false,
      role: 'green_beret',
      canOpenUnlockedDoors: true,
    });
    expect(path).not.toBeNull();
    const end = path![path!.length - 1]!;
    expect(end.x).toBeCloseTo(goal.x, 4);
    expect(end.z).toBeCloseTo(goal.z, 4);
    expect(dist2D(path![0]!.x, path![0]!.z, 15.5, 20.5)).toBeGreaterThan(0.2);
    let prevX = start.x;
    let prevZ = start.z;
    for (const node of path!) {
      expect(segmentsIntersect(prevX, prevZ, node.x, node.z, 10, 22, 18, 22)).toBe(false);
      expect(segmentsIntersect(prevX, prevZ, node.x, node.z, 18, 22, 18, 24.7)).toBe(false);
      expect(pointToSegmentDist(18, 22, prevX, prevZ, node.x, node.z)).toBeGreaterThan(0.42);
      prevX = node.x;
      prevZ = node.z;
    }
  });

  it('keeps the stair link and still finishes on a walkable upper-floor click', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'engineer' }]);
    const goal = { x: 30.2, y: floorToY(1), z: 22.4 };
    const path = findMultiFloorPath(
      world,
      { x: 32.2, y: 0, z: 22.4 },
      0,
      goal,
      1,
      { canSwim: false, role: 'engineer', canOpenUnlockedDoors: true },
    );
    expect(path).not.toBeNull();
    const linkIndex = path!.findIndex((node) => node.linkId === 'stairs_berlin_main');
    expect(linkIndex).toBeGreaterThan(0);
    expect(path![linkIndex]!.floor).toBe(1);
    expect(path![linkIndex - 1]!.floor).toBe(0);
    expect(dist2D(path![linkIndex - 1]!.x, path![linkIndex - 1]!.z, 27, 25)).toBeLessThan(2.5);
    for (let index = 1; index < path!.length; index++) {
      if (path![index]!.floor !== path![index - 1]!.floor) expect(path![index]!.linkId).toBeTruthy();
    }
    const end = path![path!.length - 1]!;
    expect(end.floor).toBe(1);
    expect(end.x).toBeCloseTo(goal.x, 4);
    expect(end.z).toBeCloseTo(goal.z, 4);
    expect(end.linkId).toBeUndefined();
  });

  it('keeps the group leader on the click and followers on their own exact offsets', () => {
    const offsets = computeGroupDestinationOffsets(4, 1.35);
    expect(offsets[0]).toEqual({ dx: 0, dz: 0 });
    for (let left = 0; left < offsets.length; left++) {
      for (let right = left + 1; right < offsets.length; right++) {
        const separation = Math.hypot(
          offsets[left]!.dx - offsets[right]!.dx,
          offsets[left]!.dz - offsets[right]!.dz,
        );
        expect(separation).toBeGreaterThan(0.9);
      }
    }

    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const click = { x: 8.25, y: 0, z: 40.35 };
    const from = { x: 6.4, y: 0, z: 38.3 };
    for (const offset of offsets) {
      const dest = { x: click.x + offset.dx, y: 0, z: click.z + offset.dz };
      const path = findMultiFloorPath(world, from, 0, dest, 0, {
        canSwim: false,
        role: 'green_beret',
        canOpenUnlockedDoors: true,
      });
      expect(path, `${dest.x},${dest.z}`).not.toBeNull();
      const end = path![path!.length - 1]!;
      expect(end.x).toBeCloseTo(dest.x, 4);
      expect(end.z).toBeCloseTo(dest.z, 4);
    }
  });

  it('pivots in place when the next heading is behind the operative', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    op.pos = { x: 8, y: 0, z: 40 };
    op.floor = 0;
    op.facing = 0;
    op.moveMode = 'run';
    op.path = [{ x: 8, y: 0, z: 48, floor: 0 }];
    op.pathIndex = 0;
    for (let i = 0; i < 3; i++) stepWorld(world, SIM_FIXED_DT);
    expect(angleDiff(op.facing, Math.PI / 2)).toBeLessThan(0.5);
    expect(dist2D(op.pos.x, op.pos.z, 8, 40)).toBeLessThan(0.45);
  });
});
