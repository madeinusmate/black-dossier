import { describe, expect, it } from 'vitest';
import { MISSION_TIDE_STEP } from '../src/missions/chapters/tideStep';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { floorToY, pointInRect } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { OperativeRole } from '../src/sim/types';

const onFoot = (role: OperativeRole, canSwim: boolean) => ({
  canSwim,
  role,
  canOpenUnlockedDoors: true,
});

describe('Operation Tide Step', () => {
  it('passes schema, size, and the three drops', () => {
    expect(validateMissionDefinition(MISSION_TIDE_STEP).errors).toEqual([]);
    expect(MISSION_TIDE_STEP.id).toBe('m_tide_step');
    expect(MISSION_TIDE_STEP.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_TIDE_STEP.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_TIDE_STEP.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_TIDE_STEP.dropZones).toHaveLength(3);
    expect(MISSION_TIDE_STEP.weather).toBe('lagoon_night');
    expect(MISSION_TIDE_STEP.art.illustration).toBe('assets/art/mission_venice.webp');
    expect(MISSION_TIDE_STEP.clock?.openingLabel).toBe('4 November 1966, 05:20');
    expect(MISSION_TIDE_STEP.scoring.parTimeSec).toBe(1600);
    expect(MISSION_TIDE_STEP.briefing.summary.toLowerCase()).toContain('do not open a sluice');
    expect(MISSION_TIDE_STEP.briefing.historicalContext).toContain('+194 cm');
    expect(MISSION_TIDE_STEP.vehicles.some((vehicle) => vehicle.type === 'inflatable_boat')).toBe(true);
    expect(MISSION_TIDE_STEP.props.some((item) => item.kind === 'palm_tree')).toBe(true);
    expect(MISSION_TIDE_STEP.props.some((item) => item.kind === 'sampan')).toBe(true);
    expect(MISSION_TIDE_STEP.groundPaint.some((stroke) => stroke.kind === 'puddle')).toBe(true);
    expect(MISSION_TIDE_STEP.interactables.find((item) => item.id === 'case_venice')?.type).toBe('cargo_crate');
    expect(MISSION_TIDE_STEP.dropZones?.find((zone) => zone.allowedRoles?.includes('marine'))?.allowedRoles).toEqual(['marine']);

    const extract = MISSION_TIDE_STEP.objectives.find((obj) => obj.type === 'extract');
    expect(extract?.dependencies).toEqual(expect.arrayContaining(['obj_tide_case', 'obj_tide_ebb']));
    expect(MISSION_TIDE_STEP.objectives.find((obj) => obj.id === 'obj_tide_ebb')?.condition).toEqual({
      kind: 'clock_reached',
      beatId: 'ebb',
    });

    const beats = MISSION_TIDE_STEP.clock?.beats ?? [];
    expect(beats.map((beat) => [beat.id, beat.atSec])).toEqual([
      ['calle_wet', 150],
      ['ground_lost', 420],
      ['peak', 720],
      ['ebb', 1020],
    ]);
    const changed = beats.flatMap((beat) => beat.zoneSurface ?? []);
    const changedIds = new Set(changed.map((change) => change.zoneId));
    expect(changedIds.has('z_rio')).toBe(false);
    expect(changedIds.has('z_bridge')).toBe(false);
    expect(changedIds.has('z_stair_study')).toBe(false);
    expect(changedIds.has('z_stair_cafe')).toBe(false);
    expect(beats.find((beat) => beat.id === 'calle_wet')?.zoneSurface?.map((change) => change.zoneId)).toEqual(
      expect.arrayContaining(['z_campo', 'z_calle_n', 'z_calle_e']),
    );
    expect(beats.find((beat) => beat.id === 'ebb')?.zoneSurface).toEqual([{ zoneId: 'z_landing', surface: 'concrete' }]);
    expect(MISSION_TIDE_STEP.floorZones.find((zone) => zone.id === 'z_rio')?.surface).toBe('water');
    expect(MISSION_TIDE_STEP.floorZones.find((zone) => zone.id === 'z_bridge')?.surface).toBe('concrete');
    expect(MISSION_TIDE_STEP.floorZones.find((zone) => zone.id === 'z_bridge')?.elevation ?? 0).toBeGreaterThan(1.94);
    expect(MISSION_TIDE_STEP.floorZones.find((zone) => zone.id === 'z_landing')?.surface).not.toBe('concrete');
    const upper = new Set(MISSION_TIDE_STEP.floorZones.filter((zone) => zone.floor === 1).map((zone) => zone.id));
    for (const change of changed) expect(upper.has(change.zoneId)).toBe(false);

    const peak = beats.find((beat) => beat.id === 'peak');
    expect(peak?.failIfOccupied?.length).toBeGreaterThan(0);
    for (const rect of peak?.failIfOccupied ?? []) {
      expect(rect.reason).toBe('The peak is +194 cm. Anyone still in a ground room is lost.');
      const stair = MISSION_TIDE_STEP.floorLinks.find(
        (link) =>
          link.type === 'stairs' &&
          link.fromFloor === 0 &&
          link.toFloor === 1 &&
          pointInRect(link.fromPos.x, link.fromPos.z, rect.x, rect.z, rect.w, rect.d),
      );
      expect(stair, `ground room at ${rect.x},${rect.z} has no stair`).toBeTruthy();
    }
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = createWorldFromMission(MISSION_TIDE_STEP, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_TIDE_STEP.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_TIDE_STEP.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('swims the marine to the landing and walks a land team up the stair to the case', () => {
    const world = createWorldFromMission(MISSION_TIDE_STEP, [{ role: 'spy' }]);
    const marineDrop = MISSION_TIDE_STEP.dropZones!.find((zone) => zone.allowedRoles?.includes('marine'))!;
    const landDrop = MISSION_TIDE_STEP.dropZones!.find((zone) => !zone.allowedRoles?.includes('marine'))!;
    const crate = MISSION_TIDE_STEP.interactables.find((item) => item.id === 'case_venice')!;
    const stair = MISSION_TIDE_STEP.floorLinks.find((link) => link.id === 'stairs_study')!;

    const swam = findMultiFloorPath(
      world,
      marineDrop.pos,
      marineDrop.floor,
      MISSION_TIDE_STEP.extractionPoint.pos,
      0,
      onFoot('marine', true),
    );
    expect(swam, 'marine to the landing').not.toBeNull();

    const toCase = findMultiFloorPath(world, landDrop.pos, landDrop.floor, crate.pos, crate.floor, onFoot('spy', false));
    expect(toCase, 'land drop to the case').not.toBeNull();

    const upstairs = findMultiFloorPath(world, landDrop.pos, landDrop.floor, stair.toPos, stair.toFloor, onFoot('spy', false));
    expect(upstairs, 'land drop to the piano nobile').not.toBeNull();
    expect(upstairs?.some((node) => node.floor === 1)).toBe(true);
    expect(upstairs?.some((node) => node.linkId?.includes('stair'))).toBe(true);
  });

  it('loses a ground room at 18:00 and opens the landing when the water leaves', () => {
    const crate = MISSION_TIDE_STEP.interactables.find((item) => item.id === 'case_venice')!;
    const lost = createWorldFromMission(MISSION_TIDE_STEP, [{ role: 'spy' }]);
    const trapped = lost.operatives[0]!;
    trapped.pos = { x: crate.pos.x, y: 0, z: crate.pos.z };
    trapped.floor = 0;
    trapped.path = [];
    lost.simTimeSec = 720;
    stepWorld(lost);
    expect(lost.status).toBe('failed');
    expect(lost.failureReason).toBe('The peak is +194 cm. Anyone still in a ground room is lost.');

    const held = createWorldFromMission(
      MISSION_TIDE_STEP,
      MISSION_TIDE_STEP.recommendedRoles.map((role) => ({ role })),
    );
    held.operatives.forEach((operative, index) => {
      operative.floor = 1;
      operative.pos = { x: 62 + index, y: floorToY(1), z: 36 };
      operative.path = [];
      operative.pathIndex = 0;
      operative.pendingCommand = null;
    });
    held.simTimeSec = 720;
    stepWorld(held);
    expect(held.status).toBe('active');
    expect(held.floorZones.find((zone) => zone.id === 'z_landing')!.surface).not.toBe('concrete');
    expect(held.objectives.find((obj) => obj.id === 'obj_tide_ebb')!.status).not.toBe('completed');

    held.simTimeSec = 1020;
    stepWorld(held);
    expect(held.status).toBe('active');
    expect(held.floorZones.find((zone) => zone.id === 'z_landing')!.surface).toBe('concrete');
    expect(held.objectives.find((obj) => obj.id === 'obj_tide_ebb')!.status).toBe('completed');
  });
});
