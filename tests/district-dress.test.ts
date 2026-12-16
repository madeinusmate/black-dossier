import { describe, expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import type { MissionDefinition } from '../src/sim/types';

const district = (id: string): MissionDefinition['buildings'] =>
  CAMPAIGN_MISSIONS.find((mission) => mission.id === id)!.buildings.filter((building) => building.id.startsWith('district_'));

describe('district architecture', () => {
  it('gives every campaign map its own buildings', () => {
    expect(CAMPAIGN_MISSIONS).toHaveLength(13);
    for (const mission of CAMPAIGN_MISSIONS) {
      expect(mission.buildings.filter((b) => b.id.startsWith('district_')).length, mission.id).toBeGreaterThan(20);
    }

    const berlin = district('m1_berlin_1952');
    expect(berlin.some((b) => b.style === 'mietskaserne' && b.wallMaterial === 'brick' && b.roofMaterial === 'slate')).toBe(true);
    expect(berlin.find((b) => b.name === 'East Telegraph Office')?.style).toBe('civic_block');

    const hongKong = district('m2_hong_kong_1956');
    expect(hongKong.some((b) => b.style === 'colonial_shophouse')).toBe(true);
    expect(hongKong.some((b) => b.style === 'harbour_warehouse')).toBe(true);
    expect(hongKong.find((b) => b.name === 'Pilot House')?.style).toBe('coastal_casemate');
    expect(hongKong.some((b) => b.style === 'mietskaserne' || b.style === 'plattenbau' || b.style === 'casbah')).toBe(false);

    const jack = district('m_jack_iron');
    expect(jack.every((b) => b.roof === 'flat' || b.style === 'quonset')).toBe(true);
    expect(jack.some((b) => b.style === 'quonset')).toBe(true);
    expect(jack.find((b) => b.name === 'Meter House')?.style).toBe('pump_hall');
    expect(jack.filter((b) => b.name.startsWith('Pipe Works')).some((b) => b.style === 'pump_hall')).toBe(true);
    expect(jack.find((b) => b.name === 'Caravanserai')?.wallMaterial).toBe('plaster');

    const casbah = district('m_lime_roof');
    expect(casbah.every((b) => b.style === 'casbah' && b.roof === 'flat')).toBe(true);
    expect(casbah.find((b) => b.name === 'East Bindery')?.wallMaterial).toBe('plaster');

    const coffer = district('m_coffer_pit');
    expect(coffer.filter((b) => b.name.startsWith('Ferry Hut')).every((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(coffer.filter((b) => b.name.startsWith('Cement Plant')).some((b) => b.style === 'dam_hall' && b.roof === 'flat')).toBe(true);
    expect(coffer.filter((b) => b.name.startsWith('Gantry')).some((b) => b.style === 'dam_hall')).toBe(true);
    expect(coffer.some((b) => b.style === 'mietskaserne' || b.style === 'colonial_shophouse')).toBe(false);

    const arctic = district('m3_arctic_1959');
    expect(arctic.some((b) => b.style === 'arctic_bunker' && b.roof === 'flat_snow')).toBe(true);
    expect(arctic.some((b) => b.style === 'quonset')).toBe(true);
    expect(arctic.filter((b) => b.name.startsWith('Weather Huts')).every((b) => b.wallMaterial === 'planks')).toBe(true);

    const moscow = district('m_diesel_hall');
    expect(moscow.filter((b) => b.name.startsWith('Printers Court')).every((b) => b.style === 'stalinist' && b.roof === 'hip')).toBe(true);
    expect(moscow.some((b) => b.style === 'plattenbau')).toBe(false);
    expect(moscow.filter((b) => b.name.startsWith('Engine Shop')).some((b) => b.style === 'concrete_bloc' && b.roof === 'flat')).toBe(true);
    expect(moscow.some((b) => b.style === 'mietskaserne' || b.style === 'colonial_shophouse')).toBe(false);

    const cane = district('m_cane_reel');
    expect(cane.filter((b) => b.name.startsWith('Sugar Mill')).some((b) => b.style === 'sugar_mill')).toBe(true);
    expect(cane.filter((b) => b.name.startsWith('Hillside Villa')).every((b) => b.roof === 'hip' && b.wallMaterial === 'plaster')).toBe(true);
    expect(cane.some((b) => b.style === 'plattenbau' || b.style === 'casbah')).toBe(false);

    const venice = district('m_tide_step');
    expect(venice.filter((b) => b.name.startsWith('North Calle')).every((b) => b.style === 'calle' && b.wallColor === '#e4c48a' && b.roofMaterial === 'tiles')).toBe(true);
    expect(venice.some((b) => b.style === 'mietskaserne' && b.wallMaterial === 'plaster')).toBe(false);
    expect(venice.find((b) => b.name === 'Arsenal Gate')?.wallMaterial).toBe('brick');
    expect(venice.filter((b) => b.name.startsWith('Boatbuilders')).some((b) => b.style === 'harbour_warehouse')).toBe(true);

    const chop = district('m_gauge_pit');
    expect(chop.some((b) => b.style === 'pit_shed' && b.wallMaterial === 'brick')).toBe(true);
    expect(chop.some((b) => b.style === 'rail_shed')).toBe(false);
    expect(chop.filter((b) => b.name.startsWith('Orchards')).every((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(chop.some((b) => b.style === 'civic_block' || b.style === 'mietskaserne' || b.style === 'plattenbau')).toBe(false);

    const wall = district('m_the_opening');
    expect(wall.filter((b) => b.name.startsWith('Courtyard Flats')).every((b) => b.style === 'plattenbau' && b.roof === 'flat')).toBe(true);
    expect(wall.find((b) => b.name === 'Kastanien Dressmakers')?.style).toBe('plattenbau');
    expect(wall.filter((b) => b.name.startsWith('Allotment Hall')).every((b) => b.wallMaterial === 'planks')).toBe(true);
    expect(wall.some((b) => b.style === 'mietskaserne' || b.style === 'colonial_shophouse')).toBe(false);
  });
});
