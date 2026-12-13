import { describe, expect, it } from 'vitest';
import { MISSION_COFFER_PIT } from '../src/missions/chapters/cofferPit';
import { validateMissionDefinition } from '../src/missions/schema';
import { getFloorZoneAt, isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, getHighestAlertState, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import { emitSoundEvent } from '../src/sim/sound';
import { SIM_FIXED_DT, type FloorId, WorldState } from '../src/sim/types';

const surfaceAt = (world: WorldState, x: number, z: number, floor: FloorId) => getFloorZoneAt(world, x, z, floor)?.surface;

const outsideRect = (x: number, z: number, rect: { x: number; z: number; w: number; d: number }): boolean =>
  x < rect.x || x > rect.x + rect.w || z < rect.z || z > rect.z + rect.d;

describe('Coffer Pit mission', () => {
  it('passes schema validation and covers the apron', () => {
    expect(validateMissionDefinition(MISSION_COFFER_PIT).errors).toEqual([]);
    expect(MISSION_COFFER_PIT.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_COFFER_PIT.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_COFFER_PIT.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_COFFER_PIT.dropZones?.length).toBe(3);
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = createWorldFromMission(MISSION_COFFER_PIT, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_COFFER_PIT.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_COFFER_PIT.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('reaches the dish and the west extraction from every drop without entering the river', () => {
    const world = createWorldFromMission(MISSION_COFFER_PIT, [{ role: 'spy' }]);
    const dish = MISSION_COFFER_PIT.interactables.find((item) => item.id === 'dish_bratsk')!;
    const nav = { canSwim: false, canOpenUnlockedDoors: true };
    for (const zone of MISSION_COFFER_PIT.dropZones ?? []) {
      const toDish = findMultiFloorPath(world, zone.pos, zone.floor, dish.pos, dish.floor, nav);
      const toExit = findMultiFloorPath(
        world,
        zone.pos,
        zone.floor,
        MISSION_COFFER_PIT.extractionPoint.pos,
        MISSION_COFFER_PIT.extractionPoint.floor,
        nav,
      );
      expect(toDish, `${zone.code} to the dish`).not.toBeNull();
      expect(toExit, `${zone.code} to extraction`).not.toBeNull();
      const spots = [
        { x: zone.pos.x, z: zone.pos.z, floor: zone.floor },
        { x: dish.pos.x, z: dish.pos.z, floor: dish.floor },
        {
          x: MISSION_COFFER_PIT.extractionPoint.pos.x,
          z: MISSION_COFFER_PIT.extractionPoint.pos.z,
          floor: MISSION_COFFER_PIT.extractionPoint.floor,
        },
        ...(toDish ?? []),
        ...(toExit ?? []),
      ];
      for (const spot of spots) {
        expect(surfaceAt(world, spot.x, spot.z, spot.floor), `${zone.code} at ${spot.x},${spot.z}`).not.toBe('water');
      }
    }
  });

  it('fails a squad on the pit road when the dump starts and leaves the west road standing', () => {
    const beat = MISSION_COFFER_PIT.clock!.beats.find((item) => item.id === 'dump')!;
    const rect = beat.failIfOccupied![0]!;
    const extraction = MISSION_COFFER_PIT.extractionPoint;
    expect(outsideRect(extraction.pos.x, extraction.pos.z, rect)).toBe(true);

    const standing = createWorldFromMission(MISSION_COFFER_PIT, [{ role: 'spy' }]);
    standing.operatives[0]!.pos.x = rect.x + rect.w / 2;
    standing.operatives[0]!.pos.z = rect.z + rect.d / 2;
    standing.operatives[0]!.floor = rect.floor;
    standing.simTimeSec = 700;
    stepWorld(standing);
    expect(standing.status).toBe('failed');
    expect(standing.failureReason).toBe('The dump route is live. The pit road is taking stone, and you are standing on it.');

    const clear = createWorldFromMission(
      MISSION_COFFER_PIT,
      MISSION_COFFER_PIT.recommendedRoles.map((role) => ({ role })),
    );
    for (const op of clear.operatives) {
      op.pos = { ...extraction.pos };
      op.floor = extraction.floor;
      op.path = [];
      op.pathIndex = 0;
    }
    clear.simTimeSec = 700;
    stepWorld(clear);
    expect(clear.status).toBe('active');
    expect(clear.failureReason).toBeNull();
  });

  it('masks a shot on the apron road while a truck pass is up, and lets one off the road travel', () => {
    const world = createWorldFromMission(MISSION_COFFER_PIT, [{ role: 'spy' }]);
    const mask = MISSION_COFFER_PIT.clock!.soundMasks!.find((item) => item.id === 'truck_loop')!;
    world.simTimeSec = 2;
    const onRoad = emitSoundEvent(world, 'op', 'player', 'gunshot', { x: mask.x + 8, y: 0, z: mask.z + 4 }, 0, 30);
    const blast = emitSoundEvent(world, 'op', 'player', 'explosion', { x: mask.x + 20, y: 0, z: mask.z + 3 }, 0, 40);
    const offRoad = emitSoundEvent(world, 'op', 'player', 'gunshot', { x: mask.x + 8, y: 0, z: mask.z + mask.d + 8 }, 0, 30);
    expect(onRoad.maxRadius).toBe(0);
    expect(blast.maxRadius).toBe(0);
    expect(offRoad.maxRadius).toBe(30);
    world.simTimeSec = 12;
    const later = emitSoundEvent(world, 'op', 'player', 'gunshot', { x: mask.x + 8, y: 0, z: mask.z + 4 }, 0, 30);
    expect(later.maxRadius).toBe(30);
  });

  it('does not spot an idle recommended squad in the first minute', () => {
    const world = createWorldFromMission(
      MISSION_COFFER_PIT,
      MISSION_COFFER_PIT.recommendedRoles.map((role) => ({ role })),
    );
    for (let t = 0; t < 60; t += SIM_FIXED_DT) stepWorld(world);
    expect(getHighestAlertState(world)).toBe('unaware');
    expect(world.stats.detections).toBe(0);
  }, 20000);
});
