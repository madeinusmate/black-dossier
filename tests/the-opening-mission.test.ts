import { describe, expect, it } from 'vitest';
import { MISSION_THE_OPENING } from '../src/missions/chapters/theOpening';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';

const SHOT_REASON = 'A shot on this night ends the mission. The guns stayed down.';
const VENT_REASON = 'The vent stamps the name you came to keep off the list.';

const nav = { canSwim: false, role: 'spy' as const, canOpenUnlockedDoors: true };

describe('Bornholmer Strasse — 9 November 1989', () => {
  it('passes schema validation and is the night the guns stayed down', () => {
    expect(validateMissionDefinition(MISSION_THE_OPENING).errors).toEqual([]);
    expect(MISSION_THE_OPENING.schemaVersion).toBe(1);
    expect(MISSION_THE_OPENING.id).toBe('m_the_opening');
    expect(MISSION_THE_OPENING.index).toBe(13);
    expect(MISSION_THE_OPENING.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_THE_OPENING.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_THE_OPENING.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_THE_OPENING.dropZones).toHaveLength(3);
    expect(MISSION_THE_OPENING.failLaw?.shot?.reason).toBe(SHOT_REASON);
    expect(MISSION_THE_OPENING.clock?.openingLabel).toBe('9 November 1989, 21:40');
    expect(MISSION_THE_OPENING.scoring.parTimeSec).toBe(1200);
    expect(MISSION_THE_OPENING.art.illustration).toBe('assets/art/mission_bornholmer.webp');
    expect(MISSION_THE_OPENING.recommendedRoles).toEqual([
      'spy',
      'green_beret',
      'recon',
      'medic',
      'engineer',
      'radio_operator',
    ]);
    expect(MISSION_THE_OPENING.recommendedRoles).not.toContain('weapons_specialist');
    const crowd = MISSION_THE_OPENING.dropZones!.find((zone) => zone.id === 'dz_crowd')!;
    expect(crowd.allowedRoles).toContain('spy');
    for (const zone of MISSION_THE_OPENING.dropZones!) {
      expect(zone.affinity).not.toContain('weapons_specialist');
      expect(zone.allowedRoles ?? []).not.toContain('weapons_specialist');
    }
    expect(MISSION_THE_OPENING.briefing.tacticalNotes.some((note) => /vent/i.test(note) && /stamp/i.test(note))).toBe(true);
    const vent = MISSION_THE_OPENING.triggers.find(
      (trigger) =>
        trigger.event === 'zone_entered' &&
        trigger.actions.some((action) => action.kind === 'fail_mission' && action.reason === VENT_REASON),
    );
    expect(vent?.zoneRect).toBeTruthy();
    expect(MISSION_THE_OPENING.doors.find((d) => d.id === 'door_vent')?.state).toBe('open');
    expect(MISSION_THE_OPENING.doors.find((d) => d.id === 'door_barrier')?.state).toBe('locked');
    const kinds = new Set(MISSION_THE_OPENING.props.map((p) => p.kind));
    for (const kind of ['checkpoint_booth', 'lamp_post', 'flag', 'telegraph_pole', 'bollard'] as const) {
      expect(kinds.has(kind)).toBe(true);
    }
    expect(MISSION_THE_OPENING.groundPaint.some((stroke) => stroke.kind === 'path' && stroke.surface === 'asphalt')).toBe(true);
    const extract = MISSION_THE_OPENING.objectives.find((obj) => obj.type === 'extract')!;
    expect(extract.dependencies).toEqual(['obj_file', 'obj_person', 'obj_barrier']);
    const civilians = MISSION_THE_OPENING.enemies.filter((enemy) => enemy.archetype === 'civilian');
    const guards = MISSION_THE_OPENING.enemies.filter((enemy) => enemy.archetype !== 'civilian');
    expect(civilians.length).toBeGreaterThan(guards.length);
    expect(civilians.every((enemy) => enemy.faction === 'civilian' && enemy.civilianBehavior === 'report' && enemy.lootAmmo === 0)).toBe(true);
    expect(civilians.every((enemy) => enemy.pos.x > 378)).toBe(true);
    expect(guards.every((enemy) => enemy.pos.x > 340 && enemy.pos.x < 378 && enemy.pos.z > 204 && enemy.pos.z < 240)).toBe(true);
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = createWorldFromMission(MISSION_THE_OPENING, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_THE_OPENING.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_THE_OPENING.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('keeps every drop east of the seal until the scheduled opening', () => {
    const world = createWorldFromMission(MISSION_THE_OPENING, [{ role: 'spy' }]);
    const drops = MISSION_THE_OPENING.dropZones!;
    const exit = MISSION_THE_OPENING.extractionPoint.pos;
    for (const zone of drops) {
      expect(findMultiFloorPath(world, zone.pos, zone.floor, exit, 0, nav), zone.code).toBeNull();
    }
    const file = world.interactables.find((item) => item.id === 'file_opening')!;
    expect(findMultiFloorPath(world, file.pos, file.floor, exit, 0, nav)).toBeNull();
    world.simTimeSec = 720;
    stepWorld(world);
    for (const zone of drops) {
      expect(findMultiFloorPath(world, zone.pos, zone.floor, exit, 0, nav), zone.code).not.toBeNull();
    }
    expect(findMultiFloorPath(world, file.pos, file.floor, exit, 0, nav)).not.toBeNull();
  }, 20000);

  it('opens the barrier at 23:30 and completes the clock objective', () => {
    const world = createWorldFromMission(MISSION_THE_OPENING, [{ role: 'spy' }]);
    world.simTimeSec = 720;
    stepWorld(world);
    expect(world.status).toBe('active');
    expect(world.doors.find((d) => d.id === 'door_barrier')!.state).toBe('open');
    expect(world.objectives.find((obj) => obj.id === 'obj_barrier')!.status).toBe('completed');
    expect(world.radioLog.some((line) => line.text === '23:30. The barrier is up. Go in the flood.')).toBe(true);
    expect(world.radioLog.some((line) => line.text === 'The east side of the Bösebrücke is already pressed.')).toBe(true);
  });

  it('fails a squad that steps into the vent', () => {
    const world = createWorldFromMission(MISSION_THE_OPENING, [{ role: 'spy' }]);
    const vent = MISSION_THE_OPENING.triggers.find((trigger) =>
      trigger.actions.some((action) => action.kind === 'fail_mission' && action.reason === VENT_REASON),
    )!;
    const rect = vent.zoneRect!;
    const op = world.operatives[0]!;
    const door = world.doors.find((d) => d.id === 'door_vent')!;
    expect(rect.x + rect.w).toBeCloseTo(door.x - 0.8);
    expect(rect.z + rect.d / 2).toBeCloseTo(door.z);
    op.pos.x = rect.x + rect.w * 0.5;
    op.pos.z = rect.z + rect.d * 0.5;
    op.floor = rect.floor;
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe(VENT_REASON);
  });
});
