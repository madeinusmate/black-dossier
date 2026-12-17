import { describe, expect, it } from 'vitest';
import { seg } from '../src/missions/levelKit';
import { MISSION_CHALK_LINE } from '../src/missions/chapters/chalkLine';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, getHighestAlertState, stepWorld } from '../src/sim/engine';
import { pointToSegmentDist } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import { SIM_FIXED_DT, type PathNode } from '../src/sim/types';

const passesNear = (path: PathNode[] | null, x: number, z: number, radius: number): boolean => {
  if (!path) return false;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (pointToSegmentDist(x, z, a.x, a.z, b.x, b.z) <= radius) return true;
  }
  return false;
};

const nav = { canSwim: false, canOpenUnlockedDoors: true, role: 'spy' as const };

describe('Panmunjom chalk line', () => {
  it('matches the night, the folio, and the historical fails', () => {
    expect(validateMissionDefinition(MISSION_CHALK_LINE).errors).toEqual([]);
    expect(MISSION_CHALK_LINE.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_CHALK_LINE.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_CHALK_LINE.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_CHALK_LINE.dropZones).toHaveLength(3);
    expect(MISSION_CHALK_LINE.id).toBe('m_chalk_line');
    expect(MISSION_CHALK_LINE.index).toBe(2);
    expect(MISSION_CHALK_LINE.codeName).toBe('OPERATION CHALK LINE');
    expect(MISSION_CHALK_LINE.title).toBe('Panmunjom — 26 July 1953');
    expect(MISSION_CHALK_LINE.year).toBe('1953');
    expect(MISSION_CHALK_LINE.chapterId).toBe('ch_open');
    expect(MISSION_CHALK_LINE.chapterTitle).toBe('I · The Open City');
    expect(MISSION_CHALK_LINE.weather).toBe('clear_night');
    expect(MISSION_CHALK_LINE.art.illustration).toBe('assets/art/mission_panmunjom.webp');
    expect(MISSION_CHALK_LINE.unlocksArchiveIds).toEqual(['arch_panmunjom_1953', 'arch_armistice']);
    expect(MISSION_CHALK_LINE.recommendedRoles).toEqual(['green_beret', 'spy', 'sapper', 'recon', 'medic', 'engineer']);
    expect(MISSION_CHALK_LINE.briefing.summary.startsWith('A shot')).toBe(true);
    expect(MISSION_CHALK_LINE.scoring).toEqual({
      stealth: 25,
      objectives: 25,
      casualties: 20,
      time: 10,
      evidence: 10,
      intelligence: 10,
      parTimeSec: 1200,
      bronzeThreshold: 480,
      silverThreshold: 700,
      goldThreshold: 860,
    });

    const guards = MISSION_CHALK_LINE.enemies.filter((enemy) => enemy.archetype === 'regular_guard');
    const officers = MISSION_CHALK_LINE.enemies.filter((enemy) => enemy.archetype === 'officer');
    expect(guards.length).toBeGreaterThan(officers.length);
    expect(guards.length + officers.length).toBe(MISSION_CHALK_LINE.enemies.length);

    const folio = MISSION_CHALK_LINE.interactables.find((item) => item.id === 'folio_panmunjom');
    expect(folio?.type).toBe('intel_doc');
    const extract = MISSION_CHALK_LINE.objectives.find((obj) => obj.type === 'extract');
    const take = MISSION_CHALK_LINE.objectives.find((obj) => obj.id === 'obj_chalk_folio');
    expect(take?.kind).toBe('primary');
    expect(extract?.dependencies).toEqual(['obj_chalk_folio']);

    const chalk = MISSION_CHALK_LINE.groundPaint.find((stroke) => stroke.kind === 'line');
    expect(chalk).toBeTruthy();
    const chalkMinZ = Math.min(...(chalk?.points ?? []).map((point) => point[1]));
    const rect = MISSION_CHALK_LINE.failLaw?.bodyInRect?.[0];
    expect(rect?.includeDead).toBe(true);
    expect(rect?.includeUnconscious).toBe(true);
    expect(rect?.reason).toBe('A body left on the north gravel is an incident. The mission ends.');
    expect(MISSION_CHALK_LINE.failLaw?.shot?.reason).toBe('A shot on this ground is an incident. The mission ends.');
    expect(rect).toBeTruthy();
    expect(rect!.z + rect!.d).toBeLessThanOrEqual(chalkMinZ);
    expect(folio!.pos.z).toBeLessThan(rect!.z + rect!.d);
    expect(MISSION_CHALK_LINE.extractionPoint.pos.z).toBeGreaterThan(rect!.z + rect!.d);
    for (const zone of MISSION_CHALK_LINE.dropZones ?? []) {
      expect(zone.pos.z, zone.id).toBeGreaterThan(rect!.z + rect!.d);
    }

    expect(MISSION_CHALK_LINE.clock?.openingLabel).toBe('26 July 1953, 02:10');
    const beats = MISSION_CHALK_LINE.clock?.beats ?? [];
    expect(beats.map((beat) => [beat.id, beat.atSec])).toEqual([
      ['recess_open', 90],
      ['recess_shut', 280],
      ['dawn', 900],
    ]);
    expect(beats[0]?.doors).toEqual([{ id: 'door_recess', state: 'open' }]);
    expect(beats[0]?.radio?.text.toLowerCase()).toContain('unwatched');
    expect(beats[1]?.doors).toEqual([{ id: 'door_recess', state: 'locked' }]);
    expect(beats[1]?.radio?.text.toLowerCase()).toContain('closed');
    expect(beats[2]?.failIfOpen).toEqual([
      {
        objectiveId: 'obj_chalk_folio',
        reason: 'Dawn. The delegates are sitting down and the wrong sheet is still on the table.',
      },
    ]);
    expect(MISSION_CHALK_LINE.doors.find((entry) => entry.id === 'door_recess')?.state).toBe('locked');

    const kinds = new Set(MISSION_CHALK_LINE.props.map((item) => item.kind));
    expect(kinds.has('field_desk')).toBe(true);
    expect(kinds.has('bunk')).toBe(true);
    expect(kinds.has('flag')).toBe(true);
    expect(kinds.has('telegraph_pole')).toBe(true);
    expect(MISSION_CHALK_LINE.walls.some((wall) => wall.material === 'sandbag' && wall.lowCover)).toBe(true);
    expect(MISSION_CHALK_LINE.floorZones.some((zone) => zone.id === 'z_bridge')).toBe(true);
    expect(MISSION_CHALK_LINE.floorZones.some((zone) => zone.id === 'z_trench')).toBe(true);
  });

  it('keeps every drop and patrol on walkable ground', () => {
    const world = createWorldFromMission(MISSION_CHALK_LINE, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_CHALK_LINE.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const enemy of MISSION_CHALK_LINE.enemies) {
      if (!isPointWalkableOnFloor(world, enemy.pos.x, enemy.pos.z, enemy.floor, false)) bad.push(`${enemy.id} spawn`);
      for (const wp of enemy.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${enemy.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('reaches the folio through the latrine while the flap is locked, and through the flap once it is open', () => {
    const world = createWorldFromMission(MISSION_CHALK_LINE, [{ role: 'spy' }]);
    const folio = world.interactables.find((item) => item.id === 'folio_panmunjom')!;
    const flap = world.doors.find((entry) => entry.id === 'door_recess')!;
    expect(flap.state).toBe('locked');

    for (const zone of MISSION_CHALK_LINE.dropZones ?? []) {
      const toFolio = findMultiFloorPath(world, zone.pos, zone.floor, folio.pos, 0, nav);
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_CHALK_LINE.extractionPoint.pos, 0, nav);
      expect(toFolio, `${zone.code} to the folio while the flap is locked`).not.toBeNull();
      expect(toExit, `${zone.code} to the south extraction`).not.toBeNull();
      expect(passesNear(toFolio, 278, 201, 4), `${zone.code} uses the latrine mouth`).toBe(true);
    }

    world.walls = [...world.walls, seg('w_seal_latrine', 270, 203, 288, 203, { height: 3, thickness: 0.8 })];
    for (const zone of MISSION_CHALK_LINE.dropZones ?? []) {
      const blocked = findMultiFloorPath(world, zone.pos, zone.floor, folio.pos, 0, nav);
      expect(blocked, `${zone.code} has no third way in while the flap is locked`).toBeNull();
    }

    flap.state = 'open';
    for (const zone of MISSION_CHALK_LINE.dropZones ?? []) {
      const throughFlap = findMultiFloorPath(world, zone.pos, zone.floor, folio.pos, 0, nav);
      expect(throughFlap, `${zone.code} to the folio through the open flap`).not.toBeNull();
      expect(passesNear(throughFlap, 282, 223, 6), `${zone.code} uses the recess flap`).toBe(true);
    }
  });

  it('fails at dawn while the wrong sheet is still on the table', () => {
    const world = createWorldFromMission(MISSION_CHALK_LINE, [{ role: 'spy' }]);
    const folio = world.interactables.find((item) => item.id === 'folio_panmunjom')!;
    expect(folio.state).not.toBe('looted');
    world.simTimeSec = 900;
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('Dawn. The delegates are sitting down and the wrong sheet is still on the table.');
  });

  it('fails a body left on the north gravel and ignores a body that has been hidden', () => {
    const left = createWorldFromMission(MISSION_CHALK_LINE, [{ role: 'spy' }]);
    const rect = left.missionDef.failLaw!.bodyInRect![0]!;
    const sentry = left.enemies.find((enemy) => enemy.archetype === 'regular_guard')!;
    sentry.bodyState = 'dead';
    sentry.pos.x = 350;
    sentry.pos.z = 203;
    expect(sentry.pos.z).toBeLessThan(rect.z + rect.d);
    stepWorld(left);
    expect(left.status).toBe('failed');
    expect(left.failureReason).toBe('A body left on the north gravel is an incident. The mission ends.');

    const hidden = createWorldFromMission(MISSION_CHALK_LINE, [{ role: 'spy' }]);
    const stowed = hidden.enemies.find((enemy) => enemy.archetype === 'regular_guard')!;
    stowed.bodyState = 'dead';
    stowed.pos.x = 350;
    stowed.pos.z = 203;
    stowed.hiddenInId = 'hide_trench';
    stepWorld(hidden);
    expect(hidden.status).toBe('active');
    expect(hidden.failureReason).toBeNull();
  });

  it('does not spot an idle recommended squad in the first minute', () => {
    const world = createWorldFromMission(
      MISSION_CHALK_LINE,
      MISSION_CHALK_LINE.recommendedRoles.map((role) => ({ role })),
    );
    for (let t = 0; t < 60; t += SIM_FIXED_DT) stepWorld(world);
    expect(getHighestAlertState(world)).toBe('unaware');
    expect(world.stats.detections).toBe(0);
  }, 30000);

  it('dresses the armistice ground as huts and Nissen sheds, not Berlin brick', () => {
    const district = MISSION_CHALK_LINE.buildings.filter((b) => b.id.startsWith('district_'));
    expect(district.some((b) => b.style === 'quonset')).toBe(true);
    expect(district.some((b) => b.wallMaterial === 'plaster' && b.wallColor === '#d9d2bc')).toBe(true);
    expect(district.filter((b) => b.name.startsWith('Pine Farm')).every((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(district.filter((b) => b.name.startsWith('Gravel Cut')).every((b) => b.roofMaterial === 'corrugated')).toBe(true);
    expect(district.some((b) => b.style === 'mietskaserne' || b.style === 'rail_shed' || b.style === 'civic_block')).toBe(false);
  });
});
