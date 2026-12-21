import { describe, expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';
import type { FloorId, MissionDefinition, Vec3 } from '../src/sim/types';

/** Footprint of each operation before the district expansion. */
const ORIGINAL: Record<string, [number, number]> = {
  m1_berlin_1952: [168, 120],
  m_chalk_line: [172, 124],
  m_sector_coin: [168, 120],
  m2_hong_kong_1956: [168, 120],
  m_jack_iron: [168, 120],
  m_lime_roof: [168, 120],
  m_coffer_pit: [168, 120],
  m3_arctic_1959: [164, 116],
  m_diesel_hall: [168, 120],
  m_cane_reel: [168, 120],
  m_tide_step: [168, 120],
  m_gauge_pit: [176, 124],
  m_the_opening: [168, 120],
};

const dist = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z);

const canReach = (
  mission: MissionDefinition,
  from: Vec3,
  fromFloor: FloorId,
  goal: Vec3,
  goalFloor: FloorId,
  swim: boolean,
) => {
  const world = createWorldFromMission(mission, [{ role: swim ? 'marine' : 'spy' }]);
  // All Bornholmer teams now start east of the seal. The west exit is only
  // reachable after the scheduled opening, even for a swimmer.
  if (mission.id === 'm_the_opening' && dist(goal, mission.extractionPoint.pos) === 0) {
    world.simTimeSec = mission.clock!.beats.find((beat) => beat.id === 'barrier')!.atSec;
    stepWorld(world);
  }
  return findMultiFloorPath(world, from, fromFloor, goal, goalFloor, {
    canSwim: swim,
    canOpenUnlockedDoors: true,
  }) !== null;
};

describe('enlarged campaign scale', () => {
  it('gives every operation at least ten times the area and a long required walk', () => {
    const short: string[] = [];
    for (const mission of CAMPAIGN_MISSIONS) {
      const original = ORIGINAL[mission.id];
      expect(original, mission.id).toBeTruthy();
      const [ow, od] = original!;
      const ratio = (mission.mapWidth * mission.mapDepth) / (ow * od);
      expect(ratio, mission.codeName).toBeGreaterThanOrEqual(10);
      expect(mission.buildings.length, mission.codeName).toBeGreaterThanOrEqual(40);
      const required = mission.objectives.filter((o) => o.kind === 'primary' && o.targetPos).map((o) => o.targetPos!);
      required.push(mission.extractionPoint.pos);
      const starts = mission.dropZones ?? [];
      expect(starts.length, mission.codeName).toBeGreaterThan(0);
      const forced = Math.min(...starts.map((start) => Math.max(...required.map((goal) => dist(start.pos, goal)))));
      if (forced < 300) short.push(`${mission.codeName} ${forced.toFixed(0)}m`);
    }
    expect(short).toEqual([]);
  });

  it('can reach the far required point from at least one drop', () => {
    const stranded: string[] = [];
    for (const mission of CAMPAIGN_MISSIONS) {
      const required = [
        ...mission.objectives.filter((o) => o.kind === 'primary' && o.targetPos).map((o) => ({
          pos: o.targetPos!,
          floor: o.targetFloor ?? 0,
          name: o.title,
        })),
        { pos: mission.extractionPoint.pos, floor: mission.extractionPoint.floor, name: 'extract' },
      ];
      const starts = mission.dropZones ?? [];
      let farthest = required[0]!;
      let farthestD = -1;
      for (const start of starts) {
        for (const goal of required) {
          const d = dist(start.pos, goal.pos);
          if (d > farthestD) {
            farthestD = d;
            farthest = goal;
          }
        }
      }
      const reached = starts.some((start) => {
        const marineOnly = start.allowedRoles?.length === 1 && start.allowedRoles[0] === 'marine';
        return canReach(mission, start.pos, start.floor, farthest.pos, farthest.floor, marineOnly)
          || canReach(mission, start.pos, start.floor, farthest.pos, farthest.floor, true);
      });
      if (!reached) stranded.push(`${mission.codeName} ${farthest.name}`);
    }
    expect(stranded).toEqual([]);
  });
});
