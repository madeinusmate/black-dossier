import { describe, expect, it } from 'vitest';
import { MISSION_GAUGE_PIT } from '../src/missions/chapters/gaugePit';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { OperativeRole, WorldState } from '../src/sim/types';

const nav = { canSwim: false, canOpenUnlockedDoors: true, role: 'spy' as OperativeRole };

const worldFor = (): WorldState => createWorldFromMission(MISSION_GAUGE_PIT, [{ role: 'spy' }]);

describe('Chop gauge pit', () => {
  it('passes schema validation and holds the yard', () => {
    expect(validateMissionDefinition(MISSION_GAUGE_PIT).errors).toEqual([]);
    expect(MISSION_GAUGE_PIT.schemaVersion).toBe(1);
    expect(MISSION_GAUGE_PIT.id).toBe('m_gauge_pit');
    expect(MISSION_GAUGE_PIT.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_GAUGE_PIT.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_GAUGE_PIT.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_GAUGE_PIT.dropZones?.length).toBe(3);
    expect(MISSION_GAUGE_PIT.scoring.parTimeSec).toBe(1400);
    expect(MISSION_GAUGE_PIT.vehicles.every((vehicle) => vehicle.drivable === false)).toBe(true);
    expect(MISSION_GAUGE_PIT.clock?.beats.map((beat) => beat.atSec)).toEqual([480, 960]);
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = worldFor();
    const bad: string[] = [];
    for (const zone of MISSION_GAUGE_PIT.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_GAUGE_PIT.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('seals the western spur until the winch door is open', () => {
    const world = worldFor();
    const crate = world.interactables.find((item) => item.id === 'crate_chop');
    const spur = world.doors.find((door) => door.id === 'door_west_spur');
    expect(crate).toBeTruthy();
    expect(spur?.state).toBe('locked');
    for (const zone of MISSION_GAUGE_PIT.dropZones ?? []) {
      const toCrate = findMultiFloorPath(world, zone.pos, zone.floor, crate!.pos, crate!.floor, nav);
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_GAUGE_PIT.extractionPoint.pos, 0, nav);
      expect(toCrate, `${zone.code} reaches the crate while the spur is locked`).toBeNull();
      expect(toExit, `${zone.code} to the west gate while the spur is locked`).not.toBeNull();
    }
    spur!.state = 'open';
    for (const zone of MISSION_GAUGE_PIT.dropZones ?? []) {
      const toCrate = findMultiFloorPath(world, zone.pos, zone.floor, crate!.pos, crate!.floor, nav);
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_GAUGE_PIT.extractionPoint.pos, 0, nav);
      expect(toCrate, `${zone.code} to the crate`).not.toBeNull();
      expect(toExit, `${zone.code} to the west gate`).not.toBeNull();
    }
  }, 20000);

  it('fails when the winch reverses with the crate still out', () => {
    const world = worldFor();
    const crateObj = world.objectives.find((obj) => obj.id === 'obj_gauge_crate')!;
    crateObj.status = 'active';
    world.simTimeSec = 480;
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('The winch has reversed. The wagon is back on broad gauge.');
  });

  it('does not fail the reverse once the crate is taken, and leaves the west gate', () => {
    const world = worldFor();
    world.objectives.find((obj) => obj.id === 'obj_gauge_crate')!.status = 'completed';
    world.simTimeSec = 480;
    stepWorld(world);
    expect(world.status).toBe('active');
    expect(world.failureReason).toBeNull();
    expect(world.doors.find((door) => door.id === 'door_west_spur')!.state).toBe('locked');
    expect(world.doors.find((door) => door.id === 'door_west_gate')!.state).not.toBe('locked');
  });

  it('fails when the wagon is blown', () => {
    const world = worldFor();
    world.interactables.find((item) => item.id === 'wagon_shell')!.state = 'destroyed';
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('The wagon is the archive. Blowing it ends the mission.');
  });
});
