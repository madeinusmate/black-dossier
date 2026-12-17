import { describe, expect, it } from 'vitest';
import { MISSION_2_HONG_KONG } from '../src/missions/mission2HongKong';
import { damageOperative } from '../src/sim/combat';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { boardInflatableBoat, sinkInflatableBoat } from '../src/sim/boat';
import { issueOperativeCommand } from '../src/sim/squad';
import { SIM_FIXED_DT, type OperativeState, type Vec3, type WorldState } from '../src/sim/types';

const south = (x: number, z: number): Vec3 => ({ x, y: 0, z });

const place = (op: OperativeState, x: number, z: number): void => {
  op.pos = south(x, z);
  op.floor = 0;
  op.path = [];
  op.pathIndex = 0;
  op.pendingCommand = null;
  op.inWater = false;
};

const harbour = (): { world: WorldState; marine: OperativeState; sapper: OperativeState } => {
  const world = createWorldFromMission(MISSION_2_HONG_KONG, [{ role: 'marine' }, { role: 'sapper' }]);
  const marine = world.operatives.find((o) => o.role === 'marine')!;
  const sapper = world.operatives.find((o) => o.role === 'sapper')!;
  place(marine, 241, 254);
  place(sapper, 245, 254);
  return { world, marine, sapper };
};

const run = (world: WorldState, steps: number): void => {
  for (let i = 0; i < steps; i++) stepWorld(world, SIM_FIXED_DT);
};

describe('Marine water, Commandos rules', () => {
  it('refuses the harbour until the diving kit is on', () => {
    const { world, marine, sapper } = harbour();
    const north = south(241, 220);

    expect(issueOperativeCommand(world, marine, { type: 'move', pos: north, floor: 0, moveMode: 'walk' })).toBe(false);
    expect(marine.lastFeedback ?? '').toMatch(/diving kit/i);

    expect(issueOperativeCommand(world, sapper, { type: 'move', pos: north, floor: 0, moveMode: 'walk' })).toBe(false);
    expect(sapper.lastFeedback ?? '').toMatch(/inflatable boat/i);

    expect(issueOperativeCommand(world, marine, { type: 'ability', abilityId: 'use_diving_kit' })).toBe(true);
    run(world, 40);
    expect(marine.divingKitEquipped).toBe(true);

    expect(issueOperativeCommand(world, marine, { type: 'move', pos: north, floor: 0, moveMode: 'walk' })).toBe(true);
  });

  it('launches the inflatable, ferries the squad, and packs the empty boat', () => {
    const { world, marine, sapper } = harbour();
    // Kowloon quay, just inland of the open harbour (the channel no longer has a south bank).
    place(marine, 239, 224);
    place(sapper, 247, 224);
    expect(marine.abilityCharges.deploy_boat).toBe(1);

    expect(
      issueOperativeCommand(world, marine, {
        type: 'ability',
        abilityId: 'deploy_boat',
        targetPos: south(241, 242),
        targetFloor: 0,
      }),
    ).toBe(true);
    run(world, 160);

    const boat = world.vehicles.find((v) => v.type === 'inflatable_boat');
    expect(boat).toBeTruthy();
    expect(boat!.pos.z).toBeGreaterThan(232);
    expect(boat!.pos.z).toBeLessThan(240);
    expect(marine.abilityCharges.deploy_boat).toBe(0);

    expect(issueOperativeCommand(world, marine, { type: 'vehicle', vehicleId: boat!.id, action: 'pack' })).toBe(true);
    run(world, 40);
    expect(world.vehicles.some((v) => v.type === 'inflatable_boat')).toBe(false);
    expect(marine.abilityCharges.deploy_boat).toBe(1);

    expect(
      issueOperativeCommand(world, marine, {
        type: 'ability',
        abilityId: 'deploy_boat',
        targetPos: south(241, 240),
        targetFloor: 0,
      }),
    ).toBe(true);
    run(world, 160);
    const relaunched = world.vehicles.find((v) => v.type === 'inflatable_boat')!;
    expect(relaunched).toBeTruthy();

    place(sapper, relaunched.pos.x + 0.4, relaunched.pos.z - 2.4);
    place(marine, relaunched.pos.x - 0.4, relaunched.pos.z - 2.4);
    expect(issueOperativeCommand(world, sapper, { type: 'vehicle', vehicleId: relaunched.id, action: 'board' })).toBe(true);
    expect(issueOperativeCommand(world, marine, { type: 'vehicle', vehicleId: relaunched.id, action: 'board' })).toBe(true);
    run(world, 120);
    expect(sapper.aboardBoatId).toBe(relaunched.id);
    expect(marine.aboardBoatId).toBe(relaunched.id);

    const holding = relaunched.pos.z;
    expect(issueOperativeCommand(world, sapper, { type: 'move', pos: south(241, 260), floor: 0, moveMode: 'walk' })).toBe(true);
    run(world, 80);
    expect(sapper.aboardBoatId).toBe(relaunched.id);
    expect(marine.aboardBoatId).toBe(relaunched.id);
    expect(relaunched.pos.z).toBeGreaterThan(holding + 2);

    expect(issueOperativeCommand(world, sapper, { type: 'move', pos: south(241, 220), floor: 0, moveMode: 'walk' })).toBe(true);
    run(world, 400);
    expect(sapper.aboardBoatId).toBeNull();
    expect(marine.aboardBoatId).toBeNull();
    expect(sapper.pos.z).toBeLessThan(232);
    expect(marine.pos.z).toBeLessThan(232);
    expect(sapper.alive).toBe(true);
    expect(marine.alive).toBe(true);
  });

  it('drops a diver with air into the water and drowns everyone else when the boat sinks', () => {
    const { world, marine, sapper } = harbour();
    place(marine, 239, 224);
    issueOperativeCommand(world, marine, {
      type: 'ability',
      abilityId: 'deploy_boat',
      targetPos: south(241, 242),
      targetFloor: 0,
    });
    run(world, 160);
    const boat = world.vehicles.find((v) => v.type === 'inflatable_boat')!;
    marine.divingKitEquipped = true;
    marine.oxygen = 40;
    place(marine, boat.pos.x, boat.pos.z);
    place(sapper, boat.pos.x, boat.pos.z);
    expect(boardInflatableBoat(world, marine, boat)).toBe(true);
    expect(boardInflatableBoat(world, sapper, boat)).toBe(true);

    sinkInflatableBoat(world, boat, (op) => damageOperative(world, op, op.maxHp, 'drowned'));
    expect(world.vehicles.some((v) => v.id === boat.id)).toBe(false);
    expect(sapper.alive).toBe(false);
    expect(marine.alive).toBe(true);
    expect(marine.aboardBoatId).toBeNull();
    expect(marine.inWater).toBe(true);
  });

  it('sends the marine ashore when the rebreather runs out', () => {
    const { world, marine } = harbour();
    marine.divingKitEquipped = true;
    marine.oxygen = 0.05;
    marine.pos = south(241, 240);
    marine.inWater = true;
    run(world, 500);
    expect(marine.alive).toBe(true);
    expect(marine.inWater).toBe(false);
  });
});
