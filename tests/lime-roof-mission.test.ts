import { describe, expect, it } from 'vitest';
import { MISSION_LIME_ROOF } from '../src/missions/chapters/limeRoof';
import { validateMissionDefinition } from '../src/missions/schema';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { floorToY } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';

const HOUSE_ROOF = { x: 226, y: floorToY(1), z: 204 };

const gapLinks = () =>
  MISSION_LIME_ROOF.floorLinks.filter(
    (link) => (link.type === 'climb_wall' || link.type === 'ladder') && link.fromFloor === 1 && link.toFloor === 1,
  );

describe('Operation Lime Roof', () => {
  it('passes schema and is a full casbah block', () => {
    expect(validateMissionDefinition(MISSION_LIME_ROOF).errors).toEqual([]);
    expect(MISSION_LIME_ROOF.id).toBe('m_lime_roof');
    expect(MISSION_LIME_ROOF.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_LIME_ROOF.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_LIME_ROOF.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_LIME_ROOF.dropZones).toHaveLength(3);
    expect(MISSION_LIME_ROOF.scoring.parTimeSec).toBe(1300);
    expect(MISSION_LIME_ROOF.disguiseFactions).toEqual(['stasi']);
    const kinds = new Set(MISSION_LIME_ROOF.props.map((p) => p.kind));
    expect(kinds.has('palm_tree')).toBe(true);
    expect(kinds.has('market_stall')).toBe(true);
    expect(kinds.has('lantern_string')).toBe(true);
    expect(kinds.has('ruined_wall')).toBe(true);
    expect(kinds.has('telegraph_pole')).toBe(true);
    const extract = MISSION_LIME_ROOF.objectives.find((o) => o.type === 'extract');
    expect(extract?.dependencies).toEqual(expect.arrayContaining(['obj_lime_courier', 'obj_lime_notebook']));
    expect(MISSION_LIME_ROOF.interactables.some((i) => i.id === 'courier_algiers' && i.type === 'captive')).toBe(true);
    expect(MISSION_LIME_ROOF.interactables.some((i) => i.id === 'notebook_algiers' && i.type === 'intel_doc')).toBe(true);
  });

  it('keeps every drop and patrol on walkable ground of its own floor', () => {
    const world = createWorldFromMission(MISSION_LIME_ROOF, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_LIME_ROOF.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    for (const en of MISSION_LIME_ROOF.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('lets only the spy drop in the street', () => {
    const street = MISSION_LIME_ROOF.dropZones!.filter((zone) => zone.floor === 0);
    expect(street).toHaveLength(1);
    expect(street[0]!.allowedRoles).toEqual(['spy']);
    const roofs = MISSION_LIME_ROOF.dropZones!.filter((zone) => zone.floor === 1);
    expect(roofs).toHaveLength(2);
  });

  it('reaches the courier from the street in the police coat', () => {
    const world = createWorldFromMission(MISSION_LIME_ROOF, [{ role: 'spy' }]);
    const street = MISSION_LIME_ROOF.dropZones!.find((zone) => zone.allowedRoles?.length === 1 && zone.allowedRoles[0] === 'spy')!;
    const courier = MISSION_LIME_ROOF.interactables.find((item) => item.id === 'courier_algiers')!;
    const path = findMultiFloorPath(world, street.pos, street.floor, courier.pos, courier.floor, {
      canSwim: false,
      role: 'spy',
      canOpenUnlockedDoors: true,
    });
    expect(path, 'street drop to the courier').not.toBeNull();
  });

  it('crosses the roof gap on a climb, with a second link on that gap', () => {
    const world = createWorldFromMission(MISSION_LIME_ROOF, [{ role: 'green_beret' }]);
    const links = gapLinks();
    expect(links.map((link) => link.id).sort()).toEqual(['climb_lime_west', 'ladder_lime_east']);
    for (const link of links) {
      expect(link.requiredRoles).toEqual(['green_beret', 'recon']);
      const zs = [link.fromPos.z, link.toPos.z].sort((a, b) => a - b);
      expect(zs[0]).toBeLessThan(185);
      expect(zs[1]).toBeGreaterThan(190);
    }
    expect(Math.abs(links[0]!.fromPos.x - links[1]!.fromPos.x)).toBeGreaterThan(20);

    const north = MISSION_LIME_ROOF.dropZones!.find((zone) => zone.code === 'B')!;
    const climbed = findMultiFloorPath(world, north.pos, north.floor, HOUSE_ROOF, 1, {
      canSwim: false,
      role: 'green_beret',
      canOpenUnlockedDoors: false,
    });
    expect(climbed, 'north roof to the house roof').not.toBeNull();
    const used = climbed!.map((node) => node.linkId).filter((id): id is string => Boolean(id));
    expect(used.some((id) => id === 'climb_lime_west' || id === 'ladder_lime_east')).toBe(true);

    const attic = MISSION_LIME_ROOF.doors.find((entry) => entry.id === 'door_attic');
    expect(attic?.floor).toBe(1);
    expect(attic?.state).toBe('closed');
    const shouldered = findMultiFloorPath(world, north.pos, north.floor, HOUSE_ROOF, 1, {
      canSwim: false,
      role: 'spy',
      canOpenUnlockedDoors: true,
    });
    expect(shouldered, 'attic door across the same gap').not.toBeNull();
    expect(shouldered!.some((node) => node.linkId === 'climb_lime_west' || node.linkId === 'ladder_lime_east')).toBeFalsy();
  });

  it('fails the mission when a civilian dies', () => {
    const world = createWorldFromMission(MISSION_LIME_ROOF, [{ role: 'spy' }]);
    const civilian = world.enemies.find((enemy) => enemy.archetype === 'civilian');
    expect(civilian).toBeDefined();
    civilian!.bodyState = 'dead';
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('A civilian is dead. They were not the mission.');
  });
});
