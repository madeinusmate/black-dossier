import { describe, expect, it } from 'vitest';
import { CANE_REEL_PAD, MISSION_CANE_REEL } from '../src/missions/chapters/caneReel';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';

const inPad = (x: number, z: number): boolean =>
  x >= CANE_REEL_PAD.x &&
  x <= CANE_REEL_PAD.x + CANE_REEL_PAD.w &&
  z >= CANE_REEL_PAD.z &&
  z <= CANE_REEL_PAD.z + CANE_REEL_PAD.d;

const anderson = "Major Rudolf Anderson Jr.'s U-2 was shot down over eastern Cuba";

describe('Operation Cane Reel', () => {
  it('passes schema validation and covers the cane with three drops', () => {
    expect(validateMissionDefinition(MISSION_CANE_REEL).errors).toEqual([]);
    expect(MISSION_CANE_REEL.schemaVersion).toBe(1);
    expect(MISSION_CANE_REEL.id).toBe('m_cane_reel');
    expect(MISSION_CANE_REEL.index).toBe(10);
    expect(MISSION_CANE_REEL.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_CANE_REEL.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_CANE_REEL.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_CANE_REEL.dropZones?.length).toBe(3);
    expect(MISSION_CANE_REEL.weather).toBe('clear_night');
    expect(MISSION_CANE_REEL.scoring.parTimeSec).toBe(1400);
    expect(MISSION_CANE_REEL.scoring).toMatchObject({ stealth: 25, objectives: 25, casualties: 20, time: 10, evidence: 10, intelligence: 10 });
    expect(MISSION_CANE_REEL.recommendedRoles).toContain('recon');
    expect(MISSION_CANE_REEL.recommendedRoles).not.toContain('weapons_specialist');
    expect(MISSION_CANE_REEL.art.illustration).toBe('assets/art/mission_cuba.webp');
    expect(MISSION_CANE_REEL.unlocksArchiveIds).toEqual(['arch_cuba_1962', 'arch_black_saturday']);
    expect(MISSION_CANE_REEL.clock?.openingLabel).toBe('27 October 1962, 21:40');
    expect(MISSION_CANE_REEL.groundPaint.some((stroke) => stroke.kind === 'tracks')).toBe(true);
    expect(MISSION_CANE_REEL.groundPaint.some((stroke) => stroke.kind === 'line')).toBe(true);

    const trucks = MISSION_CANE_REEL.vehicles.filter((vehicle) => vehicle.type === 'truck');
    expect(trucks.length).toBeGreaterThanOrEqual(3);
    expect(trucks.every((vehicle) => vehicle.drivable === false)).toBe(true);

    const missiles = ['missile_cuba_1', 'missile_cuba_2', 'missile_cuba_3'].map((id) =>
      MISSION_CANE_REEL.interactables.find((item) => item.id === id),
    );
    expect(missiles.every((item) => item?.type === 'fuel_tank')).toBe(true);
    expect(missiles.every((item) => (item ? inPad(item.pos.x, item.pos.z) : false))).toBe(true);
    expect(MISSION_CANE_REEL.objectives.some((obj) => JSON.stringify(obj.condition).includes('missile_cuba'))).toBe(false);
    expect(MISSION_CANE_REEL.failLaw?.ruinedIds).toEqual([
      { id: 'missile_cuba_1', reason: 'A blast on a missile ends the mission.' },
      { id: 'missile_cuba_2', reason: 'A blast on a missile ends the mission.' },
      { id: 'missile_cuba_3', reason: 'A blast on a missile ends the mission.' },
    ]);

    const crew = MISSION_CANE_REEL.enemies.filter((enemy) => enemy.name.startsWith('Radar Crew'));
    expect(crew.length).toBeGreaterThanOrEqual(4);
    expect(crew.every((enemy) => !inPad(enemy.pos.x, enemy.pos.z))).toBe(true);

    const gen = MISSION_CANE_REEL.objectives.find((obj) => obj.id === 'obj_cane_gen');
    const reel = MISSION_CANE_REEL.objectives.find((obj) => obj.id === 'obj_cane_reel');
    const extract = MISSION_CANE_REEL.objectives.find((obj) => obj.id === 'obj_cane_extract');
    expect(gen?.condition).toMatchObject({ kind: 'interactable_state', entityIds: ['generator_cuba'], requiredState: 'inactive' });
    expect(reel?.dependencies).toContain('obj_cane_gen');
    expect(reel?.condition).toMatchObject({ kind: 'interactable_state', entityIds: ['reel_cuba'], requiredState: 'looted' });
    expect(extract?.type).toBe('extract');
    expect(extract?.dependencies).toContain('obj_cane_reel');
  });

  it('keeps every patrol point and drop on walkable ground', () => {
    const world = createWorldFromMission(MISSION_CANE_REEL, [{ role: 'recon' }]);
    const bad: string[] = [];
    for (const zone of MISSION_CANE_REEL.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    const extract = MISSION_CANE_REEL.extractionPoint;
    if (!isPointWalkableOnFloor(world, extract.pos.x, extract.pos.z, extract.floor, false)) bad.push('extraction');
    for (const id of ['generator_cuba', 'reel_cuba', 'missile_cuba_1', 'missile_cuba_2', 'missile_cuba_3']) {
      const item = MISSION_CANE_REEL.interactables.find((candidate) => candidate.id === id);
      if (!item || !isPointWalkableOnFloor(world, item.pos.x, item.pos.z, item.floor, false)) bad.push(id);
    }
    for (const en of MISSION_CANE_REEL.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('reaches the generator along the ditch without entering the pad, and extracts from every drop', () => {
    const world = createWorldFromMission(MISSION_CANE_REEL, [{ role: 'recon' }]);
    const ditchZone = MISSION_CANE_REEL.floorZones.find((zone) => zone.id === 'z_ditch');
    expect(ditchZone?.surface).toBe('dirt');
    expect(ditchZone?.elevation ?? 0).toBeLessThan(0);
    expect(ditchZone!.x).toBeGreaterThanOrEqual(CANE_REEL_PAD.x + CANE_REEL_PAD.w);

    const ditchNote = MISSION_CANE_REEL.briefing.tacticalNotes.find((note) => /ditch/i.test(note));
    expect(ditchNote).toMatch(/sunken dirt ditch/i);
    expect(ditchNote).toMatch(/generator/i);
    expect(ditchNote).toMatch(/never crosses the missile pad/i);

    const ditch = MISSION_CANE_REEL.dropZones!.find((zone) => zone.id === 'dz_ditch')!;
    const generator = MISSION_CANE_REEL.interactables.find((item) => item.id === 'generator_cuba')!;
    const toGen = findMultiFloorPath(world, ditch.pos, ditch.floor, generator.pos, generator.floor, {
      canSwim: false,
      role: 'recon',
      canOpenUnlockedDoors: true,
    });
    expect(toGen, 'ditch drop to generator_cuba').not.toBeNull();
    const padHits = (toGen ?? []).filter((node) => inPad(node.x, node.z)).map((node) => `${node.x.toFixed(1)},${node.z.toFixed(1)}`);
    expect(padHits).toEqual([]);

    for (const zone of MISSION_CANE_REEL.dropZones ?? []) {
      const toExit = findMultiFloorPath(world, zone.pos, zone.floor, MISSION_CANE_REEL.extractionPoint.pos, 0, {
        canSwim: false,
        role: 'recon',
        canOpenUnlockedDoors: true,
      });
      expect(toExit, `${zone.code} to extraction`).not.toBeNull();
    }
  }, 20000);

  it('fails the moment a missile is destroyed', () => {
    const world = createWorldFromMission(MISSION_CANE_REEL, [{ role: 'recon' }]);
    world.interactables.find((item) => item.id === 'missile_cuba_2')!.state = 'destroyed';
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('A blast on a missile ends the mission.');
  });

  it('warns that Anderson was already shot down, and keeps a single reel with no cane fire', () => {
    const summary = MISSION_CANE_REEL.briefing.summary;
    const firstNote = MISSION_CANE_REEL.briefing.tacticalNotes[0] ?? '';
    expect(summary.includes(anderson) || firstNote.includes(anderson)).toBe(true);
    expect(summary).toContain(anderson);
    expect(firstNote).toContain(anderson);
    expect(summary).toContain('You do not play that flight.');
    expect(firstNote).toContain('You do not play that flight.');
    expect(`${summary}\n${MISSION_CANE_REEL.briefing.tacticalNotes.join('\n')}`).toMatch(/a shot on a missile ends the night/i);
    expect(`${summary}\n${MISSION_CANE_REEL.briefing.tacticalNotes.join('\n')}`).toMatch(/legal rifle targets are the radar crew/i);
    expect(MISSION_CANE_REEL.briefing.historicalContext).toMatch(/Black Saturday/);
    expect(MISSION_CANE_REEL.briefing.historicalContext).toMatch(/Sagua la Grande/);
    expect(MISSION_CANE_REEL.briefing.historicalContext).toMatch(/do not shoot down the aircraft/i);

    const reels = MISSION_CANE_REEL.interactables.filter((item) => item.type === 'intel_doc' || item.id.includes('reel'));
    expect(reels.map((item) => item.id)).toEqual(['reel_cuba']);
    const blinds = MISSION_CANE_REEL.interactables.filter((item) => /blind/i.test(item.name));
    expect(blinds.map((item) => item.id)).toEqual(['blind_cuba']);
    expect(MISSION_CANE_REEL.hazards.some((hazard) => hazard.type === 'fire')).toBe(false);
    expect(MISSION_CANE_REEL.objectives.some((obj) => /cane fire|flame|burn the cane/i.test(`${obj.title} ${obj.description}`))).toBe(false);
    expect(MISSION_CANE_REEL.objectives.some((obj) => /anderson|shoot.?down|u-2/i.test(obj.title))).toBe(false);

    const world = createWorldFromMission(MISSION_CANE_REEL, [{ role: 'recon' }]);
    world.simTimeSec = 20;
    stepWorld(world);
    expect(world.status).toBe('active');
    expect(world.firedBeatIds).toContain('warning');
    expect(world.radioLog.some((line) => line.text === 'A plane was shot down over the island today. A blast on a missile ends this mission.')).toBe(true);
  });
});
