import { describe, expect, it } from 'vitest';
import { createCheckpoint, createOperativeState, createWorldFromMission, restoreCheckpoint, stepWorld } from '../src/sim/engine';
import type { GadgetId, OperativeRole, SyncActionPlan } from '../src/sim/types';
import { TEST_COMPOUND } from './fixtures/testCompound';

const kit = (role: OperativeRole, gadgets?: GadgetId[]) =>
  createOperativeState(gadgets === undefined ? { role } : { role, gadgets }, 0, 0, 0, 0);

describe('checkpoint rewind', () => {
  it('clones control groups on save and again on restore', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }, { role: 'sapper' }]);
    const lead = world.operatives[0]!;
    const partner = world.operatives[1]!;
    const firstGroup = [lead.id];
    world.controlGroups[1] = firstGroup;
    world.controlGroups[4] = [partner.id, lead.id];

    world.checkpoint = createCheckpoint(world, 'Groups');
    firstGroup.push(partner.id);
    world.controlGroups[6] = [partner.id];

    expect(restoreCheckpoint(world)).toBe(true);
    expect(world.controlGroups[1]).toEqual([lead.id]);
    expect(world.controlGroups[4]).toEqual([partner.id, lead.id]);
    expect(world.controlGroups[6]).toBeUndefined();

    world.controlGroups[1]!.push(partner.id);
    world.controlGroups[4] = [lead.id];
    expect(restoreCheckpoint(world)).toBe(true);
    expect(world.controlGroups[1]).toEqual([lead.id]);
    expect(world.controlGroups[4]).toEqual([partner.id, lead.id]);
    expect(world.controlGroups[1]).not.toBe(firstGroup);
  });

  it('restores a staged sync plan and its approach path together', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }, { role: 'sapper' }]);
    const lead = world.operatives[0]!;
    lead.pos = { ...lead.pos, x: 6, z: 42 };
    const goal = { x: 26, y: lead.pos.y, z: 42 };
    lead.path = [{ ...goal, floor: 0, pace: 'walk' }];
    lead.pathIndex = 0;
    lead.pendingCommand = null;
    lead.targetPos = { ...goal };
    lead.targetFloor = 0;
    const plan: SyncActionPlan = {
      id: 'sync_staged',
      state: 'staging',
      failReason: null,
      allowPartial: false,
      slots: [
        {
          operativeId: lead.id,
          ready: false,
          statusReason: 'Approaching',
          command: {
            type: 'ability',
            abilityId: 'throw_lure',
            targetPos: { ...goal },
            targetFloor: 0,
          },
        },
      ],
    };
    world.syncPlan = plan;
    world.smokeClouds = [{ id: 'smoke_test', pos: { x: 4, y: 0, z: 4 }, floor: 0, radius: 4, ttl: 9 }];
    world.checkpoint = createCheckpoint(world, 'Staged');
    const expectedPlan = JSON.parse(JSON.stringify(plan)) as SyncActionPlan;

    plan.failReason = 'mutated-after-save';
    plan.slots[0]!.statusReason = 'changed';
    lead.path[0]!.x = 1;
    lead.targetPos = { x: 1, y: 0, z: 1 };
    world.syncPlan = { ...plan, id: 'discarded', failReason: 'live-after-save' };

    expect(restoreCheckpoint(world)).toBe(true);
    const restored = world.operatives[0]!;
    expect(world.syncPlan).toEqual(expectedPlan);
    expect(world.syncPlan).not.toBe(plan);
    expect(restored.path).toEqual([{ ...goal, floor: 0, pace: 'walk' }]);
    expect(restored.pendingCommand).toBeNull();
    expect(restored.targetPos).toEqual(goal);
    expect(world.smokeClouds).toEqual([]);

    const charges = restored.abilityCharges.throw_lure;
    stepWorld(world);
    expect(world.syncPlan?.id).toBe('sync_staged');
    expect(world.syncPlan?.state).toBe('staging');
    expect(world.operatives[0]!.path.length).toBeGreaterThan(0);
    expect(world.operatives[0]!.abilityCharges.throw_lure).toBe(charges);
  });

  it('does not walk a staged path when the snapshot has no sync plan', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }, { role: 'sapper' }]);
    const lead = world.operatives[0]!;
    const partner = world.operatives[1]!;
    lead.pos = { ...lead.pos, x: 6, z: 42 };
    partner.pos = { ...partner.pos, x: 6, z: 20 };
    const stagedGoal = { x: 26, y: lead.pos.y, z: 42 };
    const orderedGoal = { x: 12, y: partner.pos.y, z: 20 };
    lead.path = [{ ...stagedGoal, floor: 0 }];
    lead.pathIndex = 0;
    lead.pendingCommand = null;
    lead.targetPos = { ...stagedGoal };
    lead.targetFloor = 0;
    partner.path = [{ ...orderedGoal, floor: 0, waypoint: true, pace: 'run' }];
    partner.pathIndex = 0;
    partner.pendingCommand = { type: 'move', pos: { ...orderedGoal }, floor: 0, moveMode: 'run' };
    partner.targetPos = { ...orderedGoal };
    partner.targetFloor = 0;
    world.syncPlan = {
      id: 'sync_orphan',
      state: 'staging',
      failReason: null,
      allowPartial: false,
      slots: [
        {
          operativeId: lead.id,
          ready: false,
          statusReason: 'Approaching',
          command: { type: 'move', pos: { ...stagedGoal }, floor: 0, moveMode: 'walk' },
        },
      ],
    };
    world.checkpoint = createCheckpoint(world, 'Missing plan');
    const payload = JSON.parse(world.checkpoint.data) as { syncPlan?: SyncActionPlan };
    delete payload.syncPlan;
    world.checkpoint = { ...world.checkpoint, data: JSON.stringify(payload) };
    lead.pos = { ...lead.pos, x: 40 };
    partner.path = [];

    expect(restoreCheckpoint(world)).toBe(true);
    const parked = world.operatives[0]!;
    const mover = world.operatives[1]!;
    expect(world.syncPlan).toBeNull();
    expect(parked.path).toEqual([]);
    expect(parked.pathIndex).toBe(0);
    expect(parked.targetPos).toBeNull();
    expect(parked.pos).toEqual({ x: 6, y: lead.pos.y, z: 42 });
    expect(mover.path).toEqual([{ ...orderedGoal, floor: 0, waypoint: true, pace: 'run' }]);
    expect(mover.pendingCommand).toEqual({ type: 'move', pos: orderedGoal, floor: 0, moveMode: 'run' });

    const parkedAt = { ...parked.pos };
    stepWorld(world);
    expect(world.operatives[0]!.pos).toEqual(parkedAt);
    expect(world.operatives[0]!.path).toEqual([]);
    expect(world.operatives[1]!.pendingCommand?.type).toBe('move');
    expect(world.operatives[1]!.path.length).toBeGreaterThan(0);
  });
});

describe('squad pouch deployment', () => {
  it('keeps an unspecified kit identical to an explicit copy of that kit', () => {
    const implicit = kit('green_beret');
    const copied = kit('green_beret', ['decoy_lure', 'smoke_canister']);
    expect(copied.gadgets).toEqual(implicit.gadgets);
    expect(copied.abilityCharges).toEqual(implicit.abilityCharges);
    expect(copied.reserveAmmo).toBe(implicit.reserveAmmo);
    expect(copied.weapon).toEqual(implicit.weapon);
    expect(copied.clipAmmo).toBe(implicit.clipAmmo);

    const fieldSapper = createWorldFromMission(TEST_COMPOUND, [{ role: 'sapper' }]).operatives[0]!;
    expect(fieldSapper.abilityCharges.plant_c4).toBe(kit('sapper').abilityCharges.plant_c4);
    expect(fieldSapper.gadgets.c4_pack).toBe(kit('sapper').gadgets.c4_pack);
  });

  it('makes an explicit empty or packed pouch change that supply', () => {
    const beret = kit('green_beret');
    const emptied = kit('green_beret', []);
    expect(emptied.abilityCharges.throw_lure).toBe(0);
    expect(emptied.abilityCharges.deploy_smoke).toBe(0);
    expect(emptied.gadgets.decoy_lure).toBe(0);
    expect(emptied.gadgets.smoke_canister).toBe(0);
    expect(emptied.abilityCharges.beret_carry_boost).toBeUndefined();
    expect(emptied.weapon).toEqual(beret.weapon);
    expect(emptied.clipAmmo).toBe(beret.clipAmmo);

    const packedAmmo = kit('green_beret', ['decoy_lure', 'ammo_pouch']);
    expect(packedAmmo.abilityCharges.throw_lure).toBe(beret.abilityCharges.throw_lure);
    expect(packedAmmo.abilityCharges.deploy_smoke).toBe(0);
    expect(packedAmmo.reserveAmmo).toBe(beret.reserveAmmo + beret.weapon.clipSize * 2);
    expect(packedAmmo.weapon).toEqual(beret.weapon);

    const sapper = kit('sapper');
    const sapperBare = kit('sapper', []);
    expect(sapperBare.abilityCharges.plant_c4).toBe(0);
    expect(sapperBare.abilityCharges.place_trap).toBe(sapper.abilityCharges.place_trap);
    expect(sapperBare.abilityCharges.place_mine).toBe(sapper.abilityCharges.place_mine);

    const recon = kit('recon');
    const reconBare = kit('recon', []);
    expect(reconBare.abilityCharges.deploy_camera).toBe(0);
    expect(reconBare.abilityCharges.deploy_sensor).toBe(0);
    expect(reconBare.abilityCharges.throw_lure).toBe(recon.abilityCharges.throw_lure);

    const spyBare = kit('spy', ['decoy_lure']);
    expect(spyBare.abilityCharges.chloroform_takedown).toBe(0);
    expect(spyBare.gadgets.chloroform_vial).toBe(0);
    expect(spyBare.abilityCharges.throw_lure).toBe(4);
    expect(kit('spy').abilityCharges.chloroform_takedown).toBeGreaterThan(0);

    const radio = kit('radio_operator');
    const radioBare = kit('radio_operator', []);
    expect(radioBare.abilityCharges.jam_radio).toBe(0);
    expect(radioBare.abilityCharges.false_transmission).toBe(radio.abilityCharges.false_transmission);

    const gunner = kit('weapons_specialist');
    const gunnerNoPouch = kit('weapons_specialist', ['smoke_canister']);
    expect(gunnerNoPouch.reserveAmmo).toBe(gunner.reserveAmmo - gunner.weapon.clipSize * 2);
    expect(gunnerNoPouch.abilityCharges.deploy_smoke).toBe(gunner.abilityCharges.deploy_smoke);
    expect(gunnerNoPouch.abilityCharges.ap_burst).toBe(gunner.abilityCharges.ap_burst);
    expect(gunnerNoPouch.weapon.damage).toBe(gunner.weapon.damage);
    expect(gunnerNoPouch.clipAmmo).toBe(gunner.clipAmmo);
  });

  it('ties specialist equipment to its role and keeps fixed abilities independent', () => {
    const medic = kit('medic');
    const medicNoDressings = kit('medic', ['smoke_canister']);
    expect(medicNoDressings.gadgets.bandages).toBe(0);
    expect(medic.abilityCharges.treat_wounds).toBe(4);
    expect(medicNoDressings.abilityCharges.treat_wounds).toBe(0);
    expect(medicNoDressings.abilityCharges.medic_sedative).toBe(medic.abilityCharges.medic_sedative);
    expect(medicNoDressings.abilityCharges.deploy_smoke).toBe(medic.abilityCharges.deploy_smoke);

    const engineer = kit('engineer');
    const engineerBare = kit('engineer', []);
    expect(engineerBare.gadgets.lockpick_set).toBe(0);
    expect(engineer.abilityCharges.lockpick_door).toBe(5);
    expect(engineerBare.abilityCharges.lockpick_door).toBe(0);
    expect(engineerBare.abilityCharges.throw_lure).toBe(engineer.abilityCharges.throw_lure);
    expect(engineer.gadgets.smoke_canister).toBeGreaterThan(0);
    expect(engineer.abilityCharges.deploy_smoke).toBe(2);

    const marine = kit('marine');
    const marineNoSatchel = kit('marine', ['decoy_lure']);
    const marineBare = kit('marine', []);
    expect(marine.gadgets.c4_pack).toBeGreaterThan(0);
    expect(marineNoSatchel.gadgets.c4_pack).toBe(0);
    expect(marineNoSatchel.abilityCharges.plant_c4).toBeUndefined();
    expect(marine.abilityCharges.water_charge).toBe(2);
    expect(marineNoSatchel.abilityCharges.water_charge).toBe(0);
    expect(marineNoSatchel.abilityCharges.deploy_boat).toBe(marine.abilityCharges.deploy_boat);
    expect(marineNoSatchel.abilityCharges.harpoon_shot).toBe(marine.abilityCharges.harpoon_shot);
    expect(marineBare.abilityCharges.throw_lure).toBe(0);
    expect(marineBare.abilityCharges.deploy_boat).toBe(marine.abilityCharges.deploy_boat);
    expect(marineBare.abilityCharges.water_charge).toBe(0);
    expect(marineBare.abilityCooldowns.use_diving_kit).toBe(0);
    expect(marineBare.divingKitEquipped).toBe(false);

    const sniper = kit('sniper');
    expect(sniper.gadgets.smoke_canister).toBeGreaterThan(0);
    expect(sniper.abilityCharges.deploy_smoke).toBe(2);
    expect(sniper.abilityCharges.distraction_shot).toBeGreaterThan(0);
  });

  it('honours two distinct compatible pouches even for programmatic deployment', () => {
    const operative = kit('spy', ['bandages', 'decoy_lure', 'decoy_lure', 'smoke_canister', 'ammo_pouch']);
    expect(operative.gadgets.bandages).toBe(0);
    expect(operative.gadgets.ammo_pouch).toBe(0);
    expect(operative.abilityCharges).toMatchObject({ throw_lure: 4, deploy_smoke: 2, chloroform_takedown: 0 });
  });
});
