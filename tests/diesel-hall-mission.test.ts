import { describe, expect, it } from 'vitest';
import { MISSION_DIESEL_HALL } from '../src/missions/chapters/dieselHall';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import { emitSoundEvent } from '../src/sim/sound';

const openDoors = { canSwim: false, canOpenUnlockedDoors: true, role: 'spy' as const };
const shutDoors = { canSwim: false, canOpenUnlockedDoors: false, role: 'spy' as const };
const CARRIED = 'The confirmation has been carried to the reviewing stand.';

const inRect = (x: number, z: number, rect: { x: number; z: number; w: number; d: number }): boolean =>
  x >= rect.x && x <= rect.x + rect.w && z >= rect.z && z <= rect.z + rect.d;

describe('Diesel Hall — Moscow, 1 May 1960', () => {
  it('passes schema, size, garrison, and three drops', () => {
    expect(validateMissionDefinition(MISSION_DIESEL_HALL).errors).toEqual([]);
    expect(MISSION_DIESEL_HALL.schemaVersion).toBe(1);
    expect(MISSION_DIESEL_HALL.id).toBe('m_diesel_hall');
    expect(MISSION_DIESEL_HALL.index).toBe(9);
    expect(MISSION_DIESEL_HALL.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_DIESEL_HALL.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_DIESEL_HALL.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_DIESEL_HALL.dropZones?.length).toBe(3);
    expect(MISSION_DIESEL_HALL.recommendedRoles).toEqual(['spy', 'green_beret', 'recon', 'engineer', 'radio_operator', 'medic']);
    expect(MISSION_DIESEL_HALL.recommendedRoles).not.toContain('sniper');
    expect(MISSION_DIESEL_HALL.recommendedRoles).not.toContain('sapper');
    expect(MISSION_DIESEL_HALL.recommendedRoles).not.toContain('weapons_specialist');
    expect(MISSION_DIESEL_HALL.disguiseFactions).toEqual(['warsaw_pact']);
    expect(MISSION_DIESEL_HALL.weather).toBe('overcast_day');
    expect(MISSION_DIESEL_HALL.art.illustration).toBe('assets/art/mission_moscow.webp');
    expect(MISSION_DIESEL_HALL.art.moonlight).toBe(false);
    expect(MISSION_DIESEL_HALL.clock?.openingLabel).toBe('1 May 1960, 10:05');
    expect(MISSION_DIESEL_HALL.scoring.parTimeSec).toBe(1200);
    expect(MISSION_DIESEL_HALL.failLaw?.shot).toBeUndefined();
    expect(MISSION_DIESEL_HALL.objectives.some((obj) => /wreck|shootdown|aircraft/i.test(obj.title))).toBe(false);
    expect(MISSION_DIESEL_HALL.doors.find((entry) => entry.id === 'door_freight')?.state).toBe('closed');
  });

  it('keeps drops and patrols on walkable ground', () => {
    const world = createWorldFromMission(MISSION_DIESEL_HALL, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_DIESEL_HALL.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_DIESEL_HALL.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('reaches the paper through the office and the yard with closed doors openable', () => {
    const world = createWorldFromMission(MISSION_DIESEL_HALL, [{ role: 'spy' }]);
    const paper = MISSION_DIESEL_HALL.interactables.find((item) => item.id === 'confirm_moscow')!;
    expect(paper.type).toBe('intel_doc');
    for (const zone of MISSION_DIESEL_HALL.dropZones ?? []) {
      const toPaper = findMultiFloorPath(world, zone.pos, zone.floor, paper.pos, 0, openDoors);
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_DIESEL_HALL.extractionPoint.pos, 0, openDoors);
      expect(toPaper, `${zone.code} through the office to the paper`).not.toBeNull();
      expect(toExit, `${zone.code} to extraction`).not.toBeNull();
    }
    const throughCorridor = findMultiFloorPath(world, paper.pos, 0, { x: 344, y: 0, z: 223 }, 0, openDoors);
    expect(throughCorridor, 'corridor to the freight vestibule').not.toBeNull();
    expect(throughCorridor!.some((node) => node.z > 209 && node.z < 217)).toBe(true);
    const throughFreight = findMultiFloorPath(world, { x: 344, y: 0, z: 223 }, 0, { x: 344, y: 0, z: 236 }, 0, openDoors);
    expect(throughFreight, 'freight door to the yard').not.toBeNull();
    const avenue = { x: 332, y: 0, z: 157 };
    const alongStreet = findMultiFloorPath(world, avenue, 0, MISSION_DIESEL_HALL.extractionPoint.pos, 0, shutDoors);
    expect(alongStreet, 'avenue to the yard while the doors stay shut').not.toBeNull();
  });

  it('swallows a gunshot on the avenue while the column passes and lets it travel once the column has gone', () => {
    const world = createWorldFromMission(MISSION_DIESEL_HALL, [{ role: 'spy' }]);
    const mask = MISSION_DIESEL_HALL.clock!.soundMasks!.find((entry) => entry.id === 'parade')!;
    expect(mask.fromSec).toBe(0);
    expect(mask.untilSec).toBe(16);
    expect(mask.periodSec).toBe(70);
    expect(mask.categories).toEqual(['gunshot', 'gunshot_suppressed']);
    const paper = MISSION_DIESEL_HALL.interactables.find((item) => item.id === 'confirm_moscow')!;
    expect(inRect(paper.pos.x, paper.pos.z, mask)).toBe(false);
    const shot = { x: mask.x + mask.w / 2, y: 0, z: mask.z + mask.d / 2 };
    expect(inRect(shot.x, shot.z, mask)).toBe(true);
    world.simTimeSec = 4;
    const masked = emitSoundEvent(world, 'op', 'player', 'gunshot', shot, 0, 30);
    expect(masked.maxRadius).toBe(0);
    world.simTimeSec = 30;
    const heard = emitSoundEvent(world, 'op', 'player', 'gunshot', shot, 0, 30);
    expect(heard.maxRadius).toBe(30);
    world.simTimeSec = 4;
    const indoors = emitSoundEvent(world, 'op', 'player', 'gunshot', paper.pos, 0, 30);
    expect(indoors.maxRadius).toBe(30);
  });

  it('carries the confirmation at fourteen minutes if the paper is still in the office', () => {
    const missed = createWorldFromMission(MISSION_DIESEL_HALL, [{ role: 'spy' }]);
    missed.simTimeSec = 840;
    stepWorld(missed);
    expect(missed.failureReason).toBe(CARRIED);
    expect(missed.radioLog.some((line) => line.text === CARRIED)).toBe(true);

    const held = createWorldFromMission(MISSION_DIESEL_HALL, [{ role: 'spy' }]);
    held.interactables.find((item) => item.id === 'confirm_moscow')!.state = 'looted';
    held.simTimeSec = 4;
    stepWorld(held);
    expect(held.objectives.find((obj) => obj.id === 'obj_diesel_confirm')!.status).toBe('completed');
    held.simTimeSec = 840;
    stepWorld(held);
    expect(held.status).toBe('active');
    expect(held.failureReason).toBeNull();
  });
});
