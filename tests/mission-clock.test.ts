import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { emitSoundEvent } from '../src/sim/sound';
import type { MissionDefinition, ObjectiveState } from '../src/sim/types';

const waitDawn: ObjectiveState = {
  id: 'obj_wait_dawn',
  title: 'Wait for the hour',
  description: 'The beat opens the door.',
  kind: 'secondary',
  type: 'intel',
  status: 'active',
  dependencies: [],
  hiddenUntilUnlocked: false,
  condition: { kind: 'clock_reached', beatId: 'dawn' },
  scoreWeight: 5,
};

const timed = (): MissionDefinition => ({
  ...TEST_COMPOUND,
  id: 'clock_probe',
  objectives: [...TEST_COMPOUND.objectives, waitDawn],
  clock: {
    openingLabel: '26 July, 03:40',
    beats: [
      {
        id: 'dawn',
        atSec: 10,
        radio: { sender: 'OVERLORD', text: 'The hour has turned.', priority: 'warning' },
        doors: [{ id: 'door_admin_front', state: 'open' }],
        zoneSurface: [{ zoneId: 'z_lawn_south', surface: 'wade' }],
      },
      {
        id: 'peak',
        atSec: 20,
        failIfOccupied: [{ x: 0, z: 0, w: 12, d: 12, floor: 0, reason: 'Still in the square at the peak.' }],
      },
    ],
    soundMasks: [
      {
        id: 'column',
        fromSec: 0,
        untilSec: 5,
        periodSec: 20,
        floor: 0,
        x: 0,
        z: 0,
        w: 60,
        d: 48,
        categories: ['gunshot', 'gunshot_suppressed'],
      },
    ],
  },
  failLaw: {
    shot: { reason: 'A shot ends the night.' },
    ruinedIds: [{ id: 'radio_berlin', reason: 'The hall was not yours to blow.' }],
    bodyInRect: [
      {
        x: 0,
        z: 36,
        w: 14,
        d: 12,
        floor: 0,
        includeDead: true,
        includeUnconscious: true,
        reason: 'A body left on the gravel.',
      },
    ],
    civilianDeath: { reason: 'A civilian is dead.' },
  },
});

describe('mission clock and historical fail states', () => {
  it('opens the hour, floods the lawn, and completes the clock objective', () => {
    const world = createWorldFromMission(timed(), [{ role: 'spy' }]);
    world.simTimeSec = 10;
    stepWorld(world);
    expect(world.status).toBe('active');
    expect(world.firedBeatIds).toContain('dawn');
    expect(world.doors.find((door) => door.id === 'door_admin_front')!.state).toBe('open');
    expect(world.floorZones.find((zone) => zone.id === 'z_lawn_south')!.surface).toBe('wade');
    expect(world.navEpoch).toBeGreaterThan(0);
    expect(world.objectives.find((obj) => obj.id === 'obj_wait_dawn')!.status).toBe('completed');
    expect(world.radioLog.some((line) => line.text.includes('hour has turned'))).toBe(true);
  });

  it('fails a squad still standing in the peak square', () => {
    const world = createWorldFromMission(timed(), [{ role: 'spy' }]);
    world.operatives[0]!.pos.x = 4;
    world.operatives[0]!.pos.z = 4;
    world.simTimeSec = 20;
    stepWorld(world);
    expect(world.status).toBe('failed');
    expect(world.failureReason).toBe('Still in the square at the peak.');
  });

  it('fails when a protected hall is destroyed or a body is left on the gravel', () => {
    const ruined = createWorldFromMission(timed(), [{ role: 'spy' }]);
    ruined.interactables.find((item) => item.id === 'radio_berlin')!.state = 'destroyed';
    stepWorld(ruined);
    expect(ruined.failureReason).toBe('The hall was not yours to blow.');

    const body = createWorldFromMission(timed(), [{ role: 'spy' }]);
    const sentry = body.enemies[0]!;
    sentry.bodyState = 'dead';
    sentry.pos.x = 4;
    sentry.pos.z = 40;
    stepWorld(body);
    expect(body.failureReason).toBe('A body left on the gravel.');
  });

  it('swallows a shot inside a passing column and lets it travel once the column has gone', () => {
    const world = createWorldFromMission(timed(), [{ role: 'spy' }]);
    world.simTimeSec = 2;
    const masked = emitSoundEvent(world, 'op', 'player', 'gunshot', { x: 20, y: 0, z: 20 }, 0, 30);
    expect(masked.maxRadius).toBe(0);
    world.simTimeSec = 12;
    const heard = emitSoundEvent(world, 'op', 'player', 'gunshot', { x: 20, y: 0, z: 20 }, 0, 30);
    expect(heard.maxRadius).toBe(30);
  });
});
