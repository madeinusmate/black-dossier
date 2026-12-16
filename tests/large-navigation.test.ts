import { describe, expect, it } from 'vitest';
import { MISSION_1_BERLIN } from '../src/missions/mission1Berlin';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { createWorldFromMission } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { MissionDefinition } from '../src/sim/types';

const land = { canSwim: false, role: 'green_beret' as const, canOpenUnlockedDoors: true };

const enlarge = (mission: MissionDefinition): MissionDefinition => ({
  ...mission,
  mapWidth: 540,
  mapDepth: 390,
  floorZones: mission.floorZones.map((zone) =>
    zone.id === 'z_ground' ? { ...zone, w: 540, d: 390 } : zone,
  ),
});

describe('large map navigation', () => {
  it('reaches a far click on extended ground and rebuilds after a cut', () => {
    const world = createWorldFromMission(enlarge(MISSION_1_BERLIN), [{ role: 'green_beret' }]);
    const from = { x: 30, y: 0, z: 200 };
    const goal = { x: 510, y: 0, z: 360 };
    const path = findMultiFloorPath(world, from, 0, goal, 0, land);
    expect(path?.at(-1)).toMatchObject({ x: 510, z: 360, floor: 0 });
    expect(findMultiFloorPath(world, from, 0, goal, 0, land)).toEqual(path);

    const guard = findMultiFloorPath(world, { x: 40, y: 0, z: 70 }, 0, { x: 48, y: 0, z: 76 }, 0, land);
    expect(guard?.at(-1)).toMatchObject({ x: 48, z: 76, floor: 0 });

    world.navEpoch += 1;
    expect(findMultiFloorPath(world, from, 0, goal, 0, land)).toEqual(path);

    world.walls = world.walls.filter((wall) => Math.hypot(wall.x1 - 40, wall.z1 - 70) > 25);
    expect(findMultiFloorPath(world, { x: 40, y: 0, z: 70 }, 0, { x: 48, y: 0, z: 76 }, 0, land)?.at(-1)).toMatchObject({
      x: 48,
      z: 76,
      floor: 0,
    });
  });

  it('keeps a locked compound door closed to routing', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'engineer' }]);
    const eastDoor = world.doors.find((door) => door.id === 'door_admin_east')!;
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
    const frontDoor = world.doors.find((door) => door.id === 'door_admin_front')!;
    frontDoor.state = 'open';
    expect(
      findMultiFloorPath(
        world,
        { x: 34, y: 0, z: 30 },
        0,
        { x: 34, y: 0, z: 24 },
        0,
        { canSwim: false, role: 'engineer', canOpenUnlockedDoors: true },
      ),
    ).not.toBeNull();
  });
});
