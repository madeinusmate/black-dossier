import { describe, expect, it } from 'vitest';
import { MISSION_JACK_IRON } from '../src/missions/chapters/jackIron';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { DropZoneDef } from '../src/sim/types';

const PUMP_REASON = 'The pump hall was not yours. The historical charges are the clock.';
const APRON_REASON = 'The charges have gone. You were still on the apron.';

const marineOnly = (zone: DropZoneDef): boolean =>
  zone.allowedRoles?.length === 1 && zone.allowedRoles[0] === 'marine';

describe('Operation Jack Iron', () => {
  it('passes schema validation and holds the desert station', () => {
    expect(validateMissionDefinition(MISSION_JACK_IRON).errors).toEqual([]);
    expect(MISSION_JACK_IRON.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_JACK_IRON.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_JACK_IRON.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_JACK_IRON.dropZones?.length).toBe(3);
  });

  it('keeps patrols and drops on walkable ground', () => {
    const world = createWorldFromMission(MISSION_JACK_IRON, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_JACK_IRON.dropZones ?? []) {
      const canSwim = marineOnly(zone);
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, canSwim)) {
        bad.push(`drop ${zone.code}`);
      }
    }
    for (const en of MISSION_JACK_IRON.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('reaches the inland track from the pool and the books from dry ground', () => {
    const world = createWorldFromMission(MISSION_JACK_IRON, [{ role: 'marine' }]);
    const marine = MISSION_JACK_IRON.dropZones!.find((zone) => marineOnly(zone))!;
    const land = MISSION_JACK_IRON.dropZones!.find((zone) => !marineOnly(zone))!;
    const books = world.interactables.find((item) => item.id === 'books_syria')!;
    const extract = MISSION_JACK_IRON.extractionPoint;
    const swim = findMultiFloorPath(world, marine.pos, marine.floor, extract.pos, extract.floor, {
      canSwim: true,
      role: 'marine',
    });
    const toBooks = findMultiFloorPath(world, land.pos, land.floor, books.pos, books.floor, {
      canSwim: false,
      role: 'spy',
      canOpenUnlockedDoors: true,
    });
    expect(swim, 'marine drop to inland extraction').not.toBeNull();
    expect(toBooks, 'land drop to books_syria').not.toBeNull();
  });

  it('fails the night when a pump hall is destroyed', () => {
    const world = createWorldFromMission(MISSION_JACK_IRON, [{ role: 'spy' }]);
    world.interactables.find((item) => item.id === 'pump_hall_1')!.state = 'destroyed';
    stepWorld(world);
    expect(world.failureReason).toBe(PUMP_REASON);
  });

  it('fails anyone still on the apron when the charges go, and spares the inland track', () => {
    const rect = MISSION_JACK_IRON.clock!.beats.find((beat) => beat.id === 'pumps')!.failIfOccupied![0]!;
    const caught = createWorldFromMission(MISSION_JACK_IRON, [{ role: 'spy' }]);
    const apron = caught.operatives[0]!;
    apron.pos.x = rect.x + 4;
    apron.pos.z = rect.z + 2;
    apron.floor = rect.floor;
    apron.path = [];
    apron.pathIndex = 0;
    caught.simTimeSec = 780;
    stepWorld(caught);
    expect(caught.failureReason).toBe(APRON_REASON);

    const clear = createWorldFromMission(
      MISSION_JACK_IRON,
      MISSION_JACK_IRON.recommendedRoles.map((role) => ({ role })),
    );
    for (const op of clear.operatives) {
      op.pos.x = MISSION_JACK_IRON.extractionPoint.pos.x;
      op.pos.z = MISSION_JACK_IRON.extractionPoint.pos.z;
      op.pos.y = MISSION_JACK_IRON.extractionPoint.pos.y;
      op.floor = MISSION_JACK_IRON.extractionPoint.floor;
      op.path = [];
      op.pathIndex = 0;
      op.inWater = false;
      op.alive = true;
      op.extracted = false;
    }
    clear.simTimeSec = 780;
    stepWorld(clear);
    expect(clear.status).toBe('active');
  });
});
