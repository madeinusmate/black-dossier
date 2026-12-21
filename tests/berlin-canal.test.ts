import { describe, expect, it } from 'vitest';
import { MISSION_1_BERLIN } from '../src/missions/mission1Berlin';
import { getTerrainField, sampleTerrainHeight } from '../src/render/terrain';
import { getFloorZoneAt } from '../src/sim/collision';
import { createWorldFromMission } from '../src/sim/engine';

describe('Iron Veil canal and east ditch', () => {
  it('keeps the drainage ditch as dry dirt and the canal as water', () => {
    const world = createWorldFromMission(MISSION_1_BERLIN, [{ role: 'spy' }]);
    const field = getTerrainField(MISSION_1_BERLIN);
    const ditch = { x: 362, z: 230 };
    const canal = { x: 388, z: 180 };
    const canalNorth = { x: 388, z: 8 };
    const canalSouth = { x: 388, z: 408 };
    const ditchZone = getFloorZoneAt(world, ditch.x, ditch.z, 0);
    const canalZone = getFloorZoneAt(world, canal.x, canal.z, 0);

    expect(ditchZone?.surface).toBe('dirt');
    expect(canalZone?.surface).toBe('water');
    expect(getFloorZoneAt(world, canalNorth.x, canalNorth.z, 0)?.surface).toBe('water');
    expect(getFloorZoneAt(world, canalSouth.x, canalSouth.z, 0)?.surface).toBe('water');
    expect(sampleTerrainHeight(MISSION_1_BERLIN, ditch.x, ditch.z)).toBeLessThan(0);
    expect(sampleTerrainHeight(MISSION_1_BERLIN, canal.x, canal.z)).toBeLessThan(0);

    const idx = (x: number, z: number) =>
      Math.round((z - field.originZ) / field.step) * field.cols + Math.round((x - field.originX) / field.step);
    expect(field.waterMask[idx(ditch.x, ditch.z)]).toBe(0);
    expect(field.waterMask[idx(canal.x, canal.z)]).toBe(1);
    expect(field.hasWater).toBe(true);

    const missing: number[] = [];
    for (let z = 0; z <= MISSION_1_BERLIN.mapDepth + 24; z += 2) {
      if (z >= 220 && z <= 240) continue;
      if (field.waterMask[idx(388, z)] !== 1) missing.push(z);
    }
    expect(missing, 'canal gaps').toEqual([]);
  });
});
