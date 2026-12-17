import { describe, expect, it } from 'vitest';
import { ABILITIES, FIELD_TREATMENT_HP, OPERATIVE_ROSTER, getOperativeProfile } from '../src/data/roster';
import { MISSION_2_HONG_KONG } from '../src/missions/mission2HongKong';
import { abilityOrderProblem, beginAbilityExecution, validateAbility } from '../src/sim/abilities';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { floorToY } from '../src/sim/math';
import { findMultiFloorPath } from '../src/sim/navigation';
import { SIM_FIXED_DT, type FloorId, type OperativeState, type Vec3, type WorldState } from '../src/sim/types';
import { TEST_COMPOUND } from './fixtures/testCompound';

const advance = (world: WorldState, steps: number): void => {
  for (let step = 0; step < steps; step += 1) stepWorld(world, SIM_FIXED_DT);
};

const chargesOf = (operative: OperativeState, abilityId: string): number => operative.abilityCharges[abilityId] ?? 0;

const standAt = (operative: OperativeState, pos: Vec3, floor: FloorId): void => {
  operative.pos = { ...pos };
  operative.floor = floor;
  operative.path = [];
  operative.pathIndex = 0;
};

const damagedInfraAt = (world: WorldState, pos: Vec3): number =>
  world.evidence.filter(
    (mark) => mark.type === 'damaged_infra' && !mark.cleaned && Math.hypot(mark.pos.x - pos.x, mark.pos.z - pos.z) < 1.5,
  ).length;

describe('Specialist ability orders', () => {
  it('keeps every role tool in the catalog and leaves Green Beret climb automatic', () => {
    expect(OPERATIVE_ROSTER).toHaveLength(10);
    for (const profile of OPERATIVE_ROSTER) {
      expect(profile.abilityIds).not.toContain('beret_carry_boost');
      expect(profile.abilityIds.length).toBeGreaterThan(0);
      for (const abilityId of profile.abilityIds) {
        const ability = ABILITIES[abilityId];
        expect(ability).toBeTruthy();
        expect(ability!.role === 'all' || ability!.role === profile.role).toBe(true);
      }
    }

    const beretProfile = getOperativeProfile('green_beret');
    expect(beretProfile.canClimb).toBe(true);
    expect(beretProfile.abilityIds).toEqual(['takedown_nonlethal', 'takedown_lethal', 'throw_lure', 'deploy_smoke']);
    expect(ABILITIES.beret_carry_boost?.name).toBe('Quick Haul / Climb');
    expect(ABILITIES.treat_wounds?.description).toContain(String(FIELD_TREATMENT_HP));
    expect(ABILITIES.treat_wounds?.description).toContain('up to 45 HP');

    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const beret = world.operatives[0]!;
    expect(abilityOrderProblem(world, beret, 'beret_carry_boost')).toMatch(/automatic/i);
    expect(beginAbilityExecution(world, beret, 'beret_carry_boost')).toBe(false);
    expect(beret.activeAction).toBeNull();
    expect(beret.abilityCooldowns.beret_carry_boost ?? 0).toBe(0);

    const climb = findMultiFloorPath(
      world,
      { x: 42, y: 0, z: 31 },
      0,
      { x: 42, y: floorToY(1), z: 29.5 },
      1,
      { canSwim: false, role: 'green_beret', canOpenUnlockedDoors: true },
    );
    expect(climb?.some((node) => node.linkId === 'climb_berlin_balcony')).toBe(true);
  });

  it('treats slight wounds and bleeding without spending a charge on nothing', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'medic' }, { role: 'green_beret' }]);
    const medic = world.operatives.find((operative) => operative.role === 'medic')!;
    const patient = world.operatives.find((operative) => operative.role === 'green_beret')!;
    standAt(medic, { x: patient.pos.x + 1, y: patient.pos.y, z: patient.pos.z }, patient.floor);
    const charges = chargesOf(medic, 'treat_wounds');

    patient.hp = patient.maxHp;
    patient.bleeding = false;
    expect(abilityOrderProblem(world, medic, 'treat_wounds', patient.id)).toMatch(/full health/);
    expect(beginAbilityExecution(world, medic, 'treat_wounds', patient.id)).toBe(false);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges);

    patient.hp = patient.maxHp - 4;
    patient.bleeding = false;
    medic.abilityCooldowns.treat_wounds = 0;
    expect(abilityOrderProblem(world, medic, 'treat_wounds', patient.id)).toBeNull();
    expect(beginAbilityExecution(world, medic, 'treat_wounds', patient.id)).toBe(true);
    advance(world, 90);
    expect(patient.hp).toBe(patient.maxHp);
    expect(patient.bleeding).toBe(false);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges - 1);

    patient.hp = patient.maxHp;
    patient.bleeding = true;
    medic.abilityCooldowns.treat_wounds = 0;
    expect(abilityOrderProblem(world, medic, 'treat_wounds', patient.id)).toBeNull();
    expect(beginAbilityExecution(world, medic, 'treat_wounds', patient.id)).toBe(true);
    advance(world, 90);
    expect(patient.bleeding).toBe(false);
    expect(patient.hp).toBe(patient.maxHp);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges - 2);

    patient.hp = patient.maxHp - 60;
    patient.bleeding = false;
    medic.abilityCooldowns.treat_wounds = 0;
    expect(beginAbilityExecution(world, medic, 'treat_wounds', patient.id)).toBe(true);
    advance(world, 90);
    expect(patient.hp).toBe(patient.maxHp - 60 + FIELD_TREATMENT_HP);
    expect(patient.hp).toBeLessThan(patient.maxHp);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges - 3);

    patient.alive = false;
    patient.hp = 0;
    medic.abilityCooldowns.treat_wounds = 0;
    expect(abilityOrderProblem(world, medic, 'treat_wounds', patient.id)).toMatch(/cannot revive/i);
    expect(validateAbility(world, medic, 'treat_wounds', patient.id).valid).toBe(false);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges - 3);

    patient.alive = true;
    patient.hp = patient.maxHp - 12;
    medic.abilityCooldowns.treat_wounds = 0;
    patient.bleeding = true;
    patient.floor = 1;
    patient.pos = { x: medic.pos.x + 24, y: floorToY(1), z: medic.pos.z };
    medic.path = [{ x: medic.pos.x + 6, y: medic.pos.y, z: medic.pos.z, floor: medic.floor }];
    expect(abilityOrderProblem(world, medic, 'treat_wounds', patient.id, patient.pos, patient.floor)).toBeNull();
    const farTreat = validateAbility(world, medic, 'treat_wounds', patient.id, patient.pos, patient.floor);
    expect(farTreat.valid).toBe(false);
    expect(farTreat.reason.toLowerCase()).toMatch(/closer|range/);
    expect(beginAbilityExecution(world, medic, 'treat_wounds', patient.id)).toBe(false);
    expect(chargesOf(medic, 'treat_wounds')).toBe(charges - 3);
    expect(patient.hp).toBe(patient.maxHp - 12);
  });

  it('rejects unsuitable scenery, spent devices, and empty ground before anyone walks', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [
      { role: 'engineer' },
      { role: 'sapper' },
      { role: 'spy' },
      { role: 'weapons_specialist' },
      { role: 'green_beret' },
    ]);
    const engineer = world.operatives.find((operative) => operative.role === 'engineer')!;
    const sapper = world.operatives.find((operative) => operative.role === 'sapper')!;
    const spy = world.operatives.find((operative) => operative.role === 'spy')!;
    const heavy = world.operatives.find((operative) => operative.role === 'weapons_specialist')!;
    const beret = world.operatives.find((operative) => operative.role === 'green_beret')!;
    const generator = world.interactables.find((item) => item.id === 'gen_courtyard')!;
    const radio = world.interactables.find((item) => item.id === 'radio_berlin')!;
    const breaker = world.interactables.find((item) => item.id === 'sw_admin_lights')!;
    const captive = world.interactables.find((item) => item.id === 'captive_kestrel')!;
    const files = world.interactables.find((item) => item.id === 'ev_files_berlin')!;
    const crate = world.interactables.find((item) => item.type === 'supply_crate')!;
    const fence = world.interactables.find((item) => item.id === 'fence_berlin_west')!;
    const truck = world.vehicles.find((vehicle) => vehicle.id === 'veh_truck_berlin')!;
    const locked = world.doors.find((door) => door.id === 'door_admin_front')!;
    const closed = world.doors.find((door) => door.id === 'door_substation')!;
    const guard = world.enemies.find((enemy) => enemy.bodyState === 'alive')!;

    expect(abilityOrderProblem(world, spy, 'lockpick_door', locked.id)).toMatch(/training/);
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', captive.id)).toMatch(/cannot be sabotaged/);
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', files.id)).toMatch(/cannot be sabotaged/);
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', breaker.id)).toMatch(/cannot be sabotaged/);
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', undefined, { x: 8, y: 0, z: 8 }, 0)).toMatch(/generator, panel, radio/);
    expect(captive.state).toBe('active');
    expect(breaker.state).toBe('active');
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', files.id)).toBe(false);
    expect(files.state).toBe('active');

    radio.state = 'inactive';
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', radio.id)).toMatch(/already disabled/);
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', radio.id)).toBe(false);
    expect(damagedInfraAt(world, radio.pos)).toBe(0);
    radio.state = 'active';

    standAt(engineer, { x: radio.pos.x + 1, y: radio.pos.y, z: radio.pos.z }, radio.floor);
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', radio.id)).toBe(true);
    radio.state = 'inactive';
    advance(world, 80);
    expect(radio.state).toBe('inactive');
    expect(damagedInfraAt(world, radio.pos)).toBe(0);

    engineer.abilityCooldowns.sabotage_tech = 0;
    standAt(engineer, { x: generator.pos.x + 1, y: generator.pos.y, z: generator.pos.z }, generator.floor);
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', generator.id)).toBeNull();
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', generator.id)).toBe(true);
    advance(world, 80);
    expect(generator.state).toBe('inactive');
    expect(damagedInfraAt(world, generator.pos)).toBe(1);
    engineer.abilityCooldowns.sabotage_tech = 0;
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', generator.id)).toMatch(/already disabled/);
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', generator.id)).toBe(false);
    expect(damagedInfraAt(world, generator.pos)).toBe(1);

    const truckType = truck.type;
    truck.type = 'inflatable_boat';
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', truck.id)).toMatch(/shore/);
    expect(truck.state).toBe('parked');
    truck.type = truckType;

    engineer.abilityCooldowns.sabotage_tech = 0;
    standAt(engineer, { x: truck.pos.x + 1, y: truck.pos.y, z: truck.pos.z }, truck.floor);
    expect(beginAbilityExecution(world, engineer, 'sabotage_tech', truck.id)).toBe(true);
    advance(world, 80);
    expect(truck.state).toBe('sabotaged');
    expect(damagedInfraAt(world, truck.pos)).toBe(1);
    engineer.abilityCooldowns.sabotage_tech = 0;
    expect(abilityOrderProblem(world, engineer, 'sabotage_tech', truck.id)).toMatch(/already sabotaged/);
    expect(damagedInfraAt(world, truck.pos)).toBe(1);

    expect(abilityOrderProblem(world, engineer, 'lockpick_door', closed.id)).toMatch(/not locked/);
    expect(closed.state).toBe('closed');
    standAt(engineer, { x: 4, y: 0, z: 4 }, 0);
    engineer.path = [{ x: 8, y: 0, z: 8, floor: 0 }];
    expect(abilityOrderProblem(world, engineer, 'lockpick_door', locked.id)).toBeNull();
    expect(validateAbility(world, engineer, 'lockpick_door', locked.id).reason).toMatch(/closer/);
    engineer.abilityCooldowns.lockpick_door = 2;
    expect(abilityOrderProblem(world, engineer, 'lockpick_door', locked.id)).toMatch(/cooldown/);
    engineer.abilityCooldowns.lockpick_door = 0;

    expect(abilityOrderProblem(world, sapper, 'plant_c4', crate.id)).toMatch(/radar dishes/);
    expect(abilityOrderProblem(world, sapper, 'plant_c4', captive.id)).toMatch(/radar dishes/);
    expect(abilityOrderProblem(world, sapper, 'plant_c4', undefined, { x: 12, y: 0, z: 12 }, 0)).toMatch(/radar dishes/);
    expect(crate.state).toBe('active');
    expect(captive.state).toBe('active');
    expect(beginAbilityExecution(world, sapper, 'plant_c4', crate.id)).toBe(false);

    fence.requiredRoles = ['engineer'];
    expect(abilityOrderProblem(world, sapper, 'cut_wire', fence.id)).toMatch(/specialist/);
    expect(fence.state).toBe('active');
    fence.requiredRoles = ['sapper'];
    standAt(sapper, { x: fence.pos.x + 1, y: fence.pos.y, z: fence.pos.z }, fence.floor);
    expect(beginAbilityExecution(world, sapper, 'cut_wire', fence.id)).toBe(true);
    advance(world, 80);
    expect(fence.state).toBe('cut');
    const cuts = world.evidence.filter((mark) => mark.type === 'cut_fence').length;
    expect(cuts).toBe(1);
    sapper.abilityCooldowns.cut_wire = 0;
    expect(abilityOrderProblem(world, sapper, 'cut_wire', fence.id)).toMatch(/already breached/);
    expect(beginAbilityExecution(world, sapper, 'cut_wire', fence.id)).toBe(false);
    expect(world.evidence.filter((mark) => mark.type === 'cut_fence').length).toBe(cuts);

    expect(abilityOrderProblem(world, heavy, 'ap_burst', crate.id)).toMatch(/hostile or a vehicle/);
    expect(abilityOrderProblem(world, heavy, 'ap_burst', undefined, { x: 6, y: 0, z: 6 }, 0)).toMatch(/hostile or a vehicle/);
    expect(crate.state).toBe('active');
    heavy.path = [{ x: heavy.pos.x + 3, y: heavy.pos.y, z: heavy.pos.z, floor: heavy.floor }];
    guard.bodyState = 'alive';
    expect(abilityOrderProblem(world, heavy, 'ap_burst', guard.id)).toBeNull();

    guard.bodyState = 'alive';
    guard.pos = { x: spy.pos.x + 30, y: spy.pos.y, z: spy.pos.z };
    guard.floor = spy.floor;
    expect(abilityOrderProblem(world, spy, 'social_distract', guard.id)).toMatch(/disguise/);
    spy.disguise = {
      faction: 'warsaw_pact',
      uniformName: 'Garrison Uniform',
      compromised: false,
      suspicionRateMultiplier: 0.45,
    };
    spy.path = [{ x: spy.pos.x + 2, y: spy.pos.y, z: spy.pos.z, floor: spy.floor }];
    expect(abilityOrderProblem(world, spy, 'social_distract', guard.id, guard.pos, guard.floor)).toBeNull();
    expect(validateAbility(world, spy, 'social_distract', guard.id).reason).toMatch(/out of range/);
    spy.disguise.compromised = true;
    expect(abilityOrderProblem(world, spy, 'social_distract', guard.id)).toMatch(/disguise/);
    spy.abilityCharges.chloroform_takedown = 0;
    expect(abilityOrderProblem(world, spy, 'chloroform_takedown', guard.id)).toMatch(/charges/);

    const farSmoke = { x: beret.pos.x + 40, y: 0, z: beret.pos.z };
    expect(abilityOrderProblem(world, beret, 'deploy_smoke', undefined, farSmoke, 0)).toBeNull();
    expect(validateAbility(world, beret, 'deploy_smoke', undefined, farSmoke, 0).reason).toMatch(/out of range/);
  });

  it('keeps marine charges, harbour targets, and shore launches distinct', () => {
    const compound = createWorldFromMission(TEST_COMPOUND, [{ role: 'marine' }]);
    const dryMarine = compound.operatives[0]!;
    const boatCharges = chargesOf(dryMarine, 'deploy_boat');
    expect(abilityOrderProblem(compound, dryMarine, 'deploy_boat', undefined, { x: 10, y: 0, z: 10 }, 0)).toMatch(/water|shore/);
    expect(abilityOrderProblem(compound, dryMarine, 'deploy_boat', undefined, { x: 10, y: 0, z: 10 }, 1)).toMatch(/shore/);
    expect(chargesOf(dryMarine, 'deploy_boat')).toBe(boatCharges);
    expect(beginAbilityExecution(compound, dryMarine, 'deploy_boat', undefined, { x: 10, y: 0, z: 10 }, 0)).toBe(false);
    expect(chargesOf(dryMarine, 'deploy_boat')).toBe(boatCharges);

    dryMarine.divingKitEquipped = true;
    dryMarine.inWater = true;
    expect(abilityOrderProblem(compound, dryMarine, 'use_diving_kit')).toMatch(/water/);
    dryMarine.inWater = false;
    expect(abilityOrderProblem(compound, dryMarine, 'use_diving_kit')).toBeNull();

    const harbour = createWorldFromMission(MISSION_2_HONG_KONG, [{ role: 'marine' }, { role: 'sapper' }]);
    const marine = harbour.operatives.find((operative) => operative.role === 'marine')!;
    const sapper = harbour.operatives.find((operative) => operative.role === 'sapper')!;
    const relay = harbour.interactables.find((item) => item.id === 'comms_relay_hk')!;
    const dish = harbour.interactables.find((item) => item.id === 'dish_hk')!;
    const cargo = harbour.interactables.find((item) => item.id === 'cargo_hk')!;
    const water = { x: 241, y: 0, z: 242 };
    standAt(marine, { x: 311, y: 0, z: 200 }, 0);
    marine.path = [{ x: 309, y: 0, z: 202, floor: 0 }];
    expect(abilityOrderProblem(harbour, marine, 'deploy_boat', undefined, water, 0)).toBeNull();

    standAt(marine, { x: 233, y: 0, z: 202 }, 0);
    expect(abilityOrderProblem(harbour, marine, 'water_charge', cargo.id)).toMatch(/radar dishes/);
    expect(cargo.state).toBe('active');
    expect(beginAbilityExecution(harbour, marine, 'water_charge', cargo.id)).toBe(false);
    expect(abilityOrderProblem(harbour, marine, 'water_charge', relay.id)).toBeNull();
    expect(validateAbility(harbour, marine, 'water_charge', relay.id).valid).toBe(false);
    expect(relay.state).toBe('active');
    expect(dish.floor).toBe(1);
    expect(abilityOrderProblem(harbour, marine, 'water_charge', dish.id)).toBeNull();

    const charges = chargesOf(marine, 'water_charge');
    standAt(marine, { x: relay.pos.x + 1, y: relay.pos.y, z: relay.pos.z }, relay.floor);
    expect(beginAbilityExecution(harbour, marine, 'water_charge', relay.id)).toBe(true);
    advance(harbour, 90);
    expect(relay.state).toBe('planted');
    expect(chargesOf(marine, 'water_charge')).toBe(charges - 1);
    marine.abilityCooldowns.water_charge = 0;
    expect(abilityOrderProblem(harbour, marine, 'water_charge', relay.id)).toMatch(/already armed/);
    expect(beginAbilityExecution(harbour, marine, 'water_charge', relay.id)).toBe(false);
    expect(relay.state).toBe('planted');
    expect(chargesOf(marine, 'water_charge')).toBe(charges - 1);

    expect(abilityOrderProblem(harbour, sapper, 'plant_c4', cargo.id)).toMatch(/radar dishes/);
    expect(cargo.state).toBe('active');
    const sentinel = harbour.enemies.find((enemy) => enemy.bodyState === 'alive')!;
    sentinel.floor = 1;
    sentinel.pos = { x: marine.pos.x + 2, y: floorToY(1), z: marine.pos.z };
    marine.floor = 0;
    expect(abilityOrderProblem(harbour, marine, 'harpoon_shot', sentinel.id)).toBeNull();
    expect(validateAbility(harbour, marine, 'harpoon_shot', sentinel.id).reason.toLowerCase()).not.toContain('same floor');
  });
});
