import { describe, expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import { createWorldFromMission, getHighestAlertState, stepWorld } from '../src/sim/engine';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Insertion safety', () => {
  it.each(CAMPAIGN_MISSIONS.map((m) => [m.codeName, m] as const))(
    '%s: an idle recommended squad is not spotted during the first minute',
    (_name, mission) => {
      const world = createWorldFromMission(
        mission,
        mission.recommendedRoles.map((role) => ({ role })),
      );
      let worst = 0;
      const order = ['unaware', 'suspicious', 'investigating', 'searching', 'combat'];
      for (let t = 0; t < 60; t += SIM_FIXED_DT) {
        stepWorld(world);
        worst = Math.max(worst, order.indexOf(getHighestAlertState(world)));
      }
      expect(order[worst]).toBe('unaware');
      expect(world.stats.detections).toBe(0);
    },
    20000,
  );
});
