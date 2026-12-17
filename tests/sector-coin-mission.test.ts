import { describe, expect, it } from 'vitest';
import { MISSION_SECTOR_COIN } from '../src/missions/chapters/sectorCoin';
import { MISSION_1_BERLIN } from '../src/missions/mission1Berlin';
import { validateMissionDefinition } from '../src/missions/schema';
import { getFloorZoneAt, isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';

const land = { canSwim: false, role: 'spy' as const, canOpenUnlockedDoors: true };
const DAWN_REASON = 'Dawn. The booth is no longer law, and the minute-book is still inside.';

const bookPos = () => {
  const book = MISSION_SECTOR_COIN.interactables.find((item) => item.id === 'book_vienna');
  if (!book) throw new Error('book_vienna missing');
  return book.pos;
};

describe('Sector Coin — Vienna', () => {
  it('passes schema and keeps the treaty night distinct from the balcony', () => {
    expect(validateMissionDefinition(MISSION_SECTOR_COIN).errors).toEqual([]);
    expect(MISSION_SECTOR_COIN.mapWidth).toBeGreaterThanOrEqual(164);
    expect(MISSION_SECTOR_COIN.mapDepth).toBeGreaterThanOrEqual(116);
    expect(MISSION_SECTOR_COIN.enemies.length).toBeGreaterThanOrEqual(18);
    expect(MISSION_SECTOR_COIN.dropZones?.length).toBe(3);
    expect(MISSION_SECTOR_COIN.dropZones?.map((zone) => zone.label)).toEqual([
      'Sewer mouth',
      'Canal-bank shadow',
      'Café alley',
    ]);
    expect(MISSION_SECTOR_COIN.briefing.historicalContext).toContain('27 July 1955');
    expect(MISSION_SECTOR_COIN.briefing.historicalContext).toContain('15 May');
    expect(MISSION_SECTOR_COIN.briefing.historicalContext).toContain('administration of the city ends');
    expect(MISSION_SECTOR_COIN.briefing.historicalContext).toContain('The raid is fiction');
    expect(MISSION_SECTOR_COIN.disguiseFactions).toEqual(['warsaw_pact']);
    expect(MISSION_SECTOR_COIN.recommendedRoles).toEqual([
      'spy',
      'green_beret',
      'sapper',
      'engineer',
      'recon',
      'medic',
    ]);
    expect(MISSION_SECTOR_COIN.clock?.openingLabel).toBe('26 July 1955, 03:40');
    expect(MISSION_SECTOR_COIN.clock?.beats[0]?.id).toBe('dawn');
    expect(MISSION_SECTOR_COIN.clock?.beats[0]?.atSec).toBe(840);
    expect(MISSION_SECTOR_COIN.clock?.beats[0]?.radio?.text.toLowerCase()).toContain('authority');
    expect(MISSION_SECTOR_COIN.scoring.parTimeSec).toBe(1500);
    expect(MISSION_SECTOR_COIN.art.illustration).toBe('assets/art/mission_vienna.webp');
    expect(MISSION_SECTOR_COIN.props.some((item) => item.kind === 'checkpoint_booth')).toBe(true);
    expect(MISSION_SECTOR_COIN.groundPaint.length).toBeGreaterThan(0);
    const canal = MISSION_SECTOR_COIN.floorZones.find((zone) => zone.id === 'z_canal');
    const sewer = MISSION_SECTOR_COIN.floorZones.find((zone) => zone.id === 'z_sewer');
    const cobble = MISSION_SECTOR_COIN.floorZones.find((zone) => zone.id === 'z_city');
    expect(canal?.elevation).toBeLessThan(cobble?.elevation ?? 0);
    expect(sewer?.elevation).toBeLessThan(canal?.elevation ?? 0);
    const book = MISSION_SECTOR_COIN.interactables.find((item) => item.id === 'book_vienna');
    expect(book?.type).toBe('intel_doc');
    const drinker = MISSION_SECTOR_COIN.enemies.find((enemy) => enemy.id === 'en_v_drinker');
    expect(drinker?.civilianBehavior).toBe('report');
    expect(MISSION_SECTOR_COIN.enemies.some((enemy) => enemy.archetype === 'officer')).toBe(true);
    expect(MISSION_SECTOR_COIN.enemies.some((enemy) => enemy.archetype === 'dog_handler')).toBe(true);
  });

  it('keeps drops and patrols on walkable ground', () => {
    const world = createWorldFromMission(MISSION_SECTOR_COIN, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of MISSION_SECTOR_COIN.dropZones ?? []) {
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, false)) bad.push(`drop ${zone.code}`);
    }
    const book = bookPos();
    if (!isPointWalkableOnFloor(world, book.x, book.z, 0, false)) bad.push('book_vienna');
    const exit = MISSION_SECTOR_COIN.extractionPoint;
    if (!isPointWalkableOnFloor(world, exit.pos.x, exit.pos.z, exit.floor, false)) bad.push('extract');
    for (const en of MISSION_SECTOR_COIN.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('crosses by the sewer even when the booth is locked, and by the bridge when the door will open', () => {
    const world = createWorldFromMission(MISSION_SECTOR_COIN, [{ role: 'spy' }]);
    const book = bookPos();
    for (const zone of MISSION_SECTOR_COIN.dropZones ?? []) {
      expect(findMultiFloorPath(world, zone.pos, 0, book, 0, land), `${zone.code} to the book`).not.toBeNull();
      expect(
        findMultiFloorPath(world, zone.pos, 0, MISSION_SECTOR_COIN.extractionPoint.pos, 0, land),
        `${zone.code} out`,
      ).not.toBeNull();
    }
    const throughBooth = findMultiFloorPath(world, { x: 285, y: 0, z: 326 }, 0, { x: 285, y: 0, z: 304 }, 0, land);
    expect(throughBooth, 'booth gap').not.toBeNull();
    expect(throughBooth!.every((node) => node.x > 259)).toBe(true);

    const under = findMultiFloorPath(world, { x: 217, y: 0, z: 356 }, 0, { x: 217, y: 0, z: 296 }, 0, land);
    expect(under, 'sewer tunnel').not.toBeNull();
    expect(under!.every((node) => node.x < 239)).toBe(true);

    const swimFrom = { x: 249, z: 348 };
    const swam = findMultiFloorPath(world, { x: swimFrom.x, y: 0, z: swimFrom.z }, 0, { x: 249, y: 0, z: 290 }, 0, {
      canSwim: true,
      canOpenUnlockedDoors: false,
      role: 'marine',
    });
    expect(swam, 'marine canal').not.toBeNull();
    const swimPts = [swimFrom, ...swam!.map((node) => ({ x: node.x, z: node.z }))];
    const crossesWater = swimPts.some((point, index) => {
      const next = swimPts[index + 1];
      if (!next) return false;
      return [0.25, 0.5, 0.75].some((t) => {
        const x = point.x + (next.x - point.x) * t;
        const z = point.z + (next.z - point.z) * t;
        return getFloorZoneAt(world, x, z, 0)?.surface === 'water';
      });
    });
    expect(crossesWater).toBe(true);

    const booth = world.doors.find((d) => d.id === 'door_booth')!;
    booth.state = 'locked';
    const sewer = MISSION_SECTOR_COIN.dropZones!.find((z) => z.code === 'A')!;
    expect(findMultiFloorPath(world, sewer.pos, 0, book, 0, land), 'sewer while the booth is locked').not.toBeNull();
  });

  it('locks the booth at dawn and fails if the book is still inside', () => {
    const world = createWorldFromMission(MISSION_SECTOR_COIN, [{ role: 'spy' }]);
    world.simTimeSec = 840;
    stepWorld(world);
    expect(world.doors.find((d) => d.id === 'door_booth')!.state).toBe('locked');
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe(DAWN_REASON);
  });

  it('stays live when the book is out before the hour', () => {
    const world = createWorldFromMission(MISSION_SECTOR_COIN, [{ role: 'spy' }]);
    const book = world.interactables.find((item) => item.id === 'book_vienna');
    expect(book).toBeTruthy();
    book!.state = 'looted';
    stepWorld(world);
    expect(world.objectives.find((obj) => obj.id === 'obj_coin_book')!.status).toBe('completed');
    expect(world.status).toBe('active');
    world.simTimeSec = 840;
    stepWorld(world);
    expect(world.doors.find((d) => d.id === 'door_booth')!.state).toBe('locked');
    expect(world.status).toBe('active');
    expect(world.failureReason).toBeNull();
  });

  it('dresses the canal blocks as Vienna stucco, not Berlin brick', () => {
    const district = MISSION_SECTOR_COIN.buildings.filter((b) => b.id.startsWith('district_'));
    const cottages = district.filter((b) => b.name.startsWith('Tram Cottages'));
    expect(cottages.every((b) => b.wallMaterial === 'plaster' && b.roofMaterial === 'tiles')).toBe(true);
    expect(district.find((b) => b.name === 'Postal Hall')?.style).toBe('ring_hall');
    expect(district.find((b) => b.name === 'Schwedenplatz Registry')?.style).toBe('ring_hall');
    expect(district.filter((b) => b.name.startsWith('Tram Cottages')).every((b) => b.style === 'ringstrasse')).toBe(true);
    expect(district.find((b) => b.name === 'South Baths')?.roofColor).toBe('#3f6b62');
    expect(district.filter((b) => b.name.startsWith('Boathouse')).every((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(district.filter((b) => b.name.startsWith('Coal Stage')).some((b) => b.style === 'rail_shed' && b.wallMaterial === 'brick')).toBe(true);
    const berlinCourt = MISSION_1_BERLIN.buildings.find((b) => b.name === 'Brick Court');
    expect(berlinCourt?.wallMaterial).toBe('brick');
    expect(berlinCourt?.roofMaterial).toBe('slate');
  });
});
