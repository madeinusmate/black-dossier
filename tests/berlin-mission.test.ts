import { describe, expect, it } from 'vitest';
import { MISSION_LIME_ROOF } from '../src/missions/chapters/limeRoof';
import { MISSION_1_BERLIN } from '../src/missions/mission1Berlin';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { assignDropZones } from '../src/sim/deployment';
import { createWorldFromMission, getHighestAlertState, stepWorld } from '../src/sim/engine';
import { floorToY } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('East Berlin mission', () => {
  it('passes schema validation and is several times the old compound', () => {
    expect(validateMissionDefinition(MISSION_1_BERLIN).errors).toEqual([]);
    expect(MISSION_1_BERLIN.mapWidth * MISSION_1_BERLIN.mapDepth).toBeGreaterThan(60 * 48 * 4);
    expect(MISSION_1_BERLIN.enemies.length).toBeGreaterThanOrEqual(20);
    expect(MISSION_1_BERLIN.dropZones?.length).toBe(3);
  });

  it('drops the recommended squad in three different zones', () => {
    const squad = MISSION_1_BERLIN.recommendedRoles.map((role) => ({ role }));
    const zones = assignDropZones(MISSION_1_BERLIN, squad);
    const codes = squad.map((s, i) => `${s.role}:${zones[i]!.code}`);
    expect(codes).toEqual([
      'green_beret:A',
      'sapper:A',
      'medic:A',
      'spy:B',
      'sniper:B',
      'engineer:C',
    ]);
    const world = createWorldFromMission(MISSION_1_BERLIN, squad);
    const byCode = new Map(world.operatives.map((o) => [o.dropCode, o]));
    expect(byCode.get('A')!.pos.x).toBeLessThan(80);
    expect(byCode.get('B')!.pos.z).toBeLessThan(80);
    expect(byCode.get('C')!.pos.x).toBeGreaterThan(480);
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = createWorldFromMission(MISSION_1_BERLIN, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_1_BERLIN.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_1_BERLIN.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('can be reached from every drop zone, and the north wall climb is only for climbers', () => {
    const world = createWorldFromMission(MISSION_1_BERLIN, [{ role: 'spy' }]);
    const lobby = { x: 296, y: 0, z: 223 };
    for (const zone of MISSION_1_BERLIN.dropZones ?? []) {
      const toLobby = findMultiFloorPath(world, zone.pos, zone.floor, lobby, 0, { canSwim: false, role: 'spy', canOpenUnlockedDoors: true });
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_1_BERLIN.extractionPoint.pos, 0, {
        canSwim: false,
        role: 'spy',
        canOpenUnlockedDoors: true,
      });
      expect(toLobby, `${zone.code} to the lobby`).not.toBeNull();
      expect(toExit, `${zone.code} to extraction`).not.toBeNull();
    }
    const bank = MISSION_1_BERLIN.dropZones!.find((z) => z.code === 'B')!;
    const over = findMultiFloorPath(world, bank.pos, 0, { x: 302, y: floorToY(0), z: 198 }, 0, {
      canSwim: false,
      role: 'green_beret',
      canOpenUnlockedDoors: true,
    });
    expect(over?.some((n) => n.floor === 1)).toBe(true);
    const spyOver = findMultiFloorPath(world, bank.pos, 0, { x: 302, y: 0, z: 198 }, 0, {
      canSwim: false,
      role: 'spy',
      canOpenUnlockedDoors: false,
    });
    expect(spyOver?.some((n) => n.linkId === 'climb_wall_up')).toBeFalsy();
  });

  it('simulates a full-alarm minute comfortably inside a frame', () => {
    const world = createWorldFromMission(
      MISSION_1_BERLIN,
      MISSION_1_BERLIN.recommendedRoles.map((role) => ({ role })),
    );
    world.facilityAlarm = true;
    world.alarmTimer = 60;
    world.enemies.forEach((e) => {
      if (e.archetype !== 'civilian') {
        e.alertState = 'searching';
        e.suspicion = 80;
        e.searchTimer = 30;
      }
    });
    const ticks = 300;
    const t0 = performance.now();
    for (let i = 0; i < ticks; i++) stepWorld(world);
    const avg = (performance.now() - t0) / ticks;
    expect(avg).toBeLessThan(8);
  });

  it('does not spot an idle recommended squad in the first minute', () => {
    const world = createWorldFromMission(
      MISSION_1_BERLIN,
      MISSION_1_BERLIN.recommendedRoles.map((role) => ({ role })),
    );
    for (let t = 0; t < 60; t += SIM_FIXED_DT) stepWorld(world);
    expect(getHighestAlertState(world)).toBe('unaware');
    expect(world.stats.detections).toBe(0);
  }, 20000);

  it('dresses the new districts as Berlin, not as the shared city kit', () => {
    const district = MISSION_1_BERLIN.buildings.filter((b) => b.id.startsWith('district_'));
    const styles = new Set(district.map((b) => b.style));
    expect(styles.has('mietskaserne')).toBe(true);
    expect(styles.has('rail_shed')).toBe(true);
    expect(styles.has('civic_block')).toBe(true);
    expect(district.some((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(district.some((b) => b.style === 'harbour_warehouse' || b.style === 'concrete_bloc')).toBe(false);
    const office = district.find((b) => b.name === 'East Telegraph Office');
    expect(office?.style).toBe('civic_block');
    expect(office?.wallMaterial).toBe('plaster');
    const officeWall = MISSION_1_BERLIN.walls.find((w) => w.buildingId === office?.id && w.floor === 1);
    expect(officeWall?.height).toBeGreaterThan(3.9);
    expect(district.filter((b) => b.name.startsWith('Tram Works')).some((b) => b.style === 'rail_shed')).toBe(true);
    expect(district.filter((b) => b.name.startsWith('Brick Court')).every((b) => b.style === 'mietskaserne' || b.wallMaterial === 'planks')).toBe(true);
    const elsewhere = MISSION_LIME_ROOF.buildings.filter((b) => b.id.startsWith('district_'));
    expect(elsewhere.some((b) => b.style === 'mietskaserne' || b.style === 'rail_shed' || b.style === 'civic_block')).toBe(false);
  });
});
