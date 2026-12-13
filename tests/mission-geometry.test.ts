import { describe, expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Campaign geometry', () => {
  it.each(CAMPAIGN_MISSIONS.map((m) => [m.codeName, m] as const))('%s patrol points are walkable', (_name, mission) => {
    const world = createWorldFromMission(mission, [{ role: 'spy' }]);
    const bad: string[] = [];
    for (const zone of mission.dropZones ?? []) {
      const marinePool = zone.allowedRoles?.length === 1 && zone.allowedRoles[0] === 'marine';
      if (!isPointWalkableOnFloor(world, zone.pos.x, zone.pos.z, zone.floor, marinePool)) {
        bad.push(`drop ${zone.code} (${zone.pos.x},${zone.pos.z})`);
      }
    }
    for (const en of mission.enemies) {
      if (!isPointWalkableOnFloor(world, en.pos.x, en.pos.z, en.floor, false)) bad.push(`${en.id} spawn ${en.pos.x},${en.pos.z} f${en.floor}`);
      for (const wp of en.patrolRoute) {
        if (!isPointWalkableOnFloor(world, wp.x, wp.z, wp.floor, false)) bad.push(`${en.id} @${wp.x},${wp.z} f${wp.floor}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a few seconds of each mission stay cheap', () => {
    for (const mission of CAMPAIGN_MISSIONS) {
      const world = createWorldFromMission(mission, mission.recommendedRoles.map((role) => ({ role })));
      const t0 = performance.now();
      for (let i = 0; i < 90; i++) stepWorld(world, SIM_FIXED_DT);
      const ms = performance.now() - t0;
      expect(ms, mission.codeName).toBeLessThan(1500);
    }
  });
});
