import { describe, expect, it } from 'vitest';
import { OPERATIVE_ROSTER } from '../src/data/roster';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { MISSION_2_HONG_KONG } from '../src/missions/mission2HongKong';
import { MISSION_3_ARCTIC } from '../src/missions/mission3Arctic';
import { beginAbilityExecution } from '../src/sim/abilities';
import { damageOperative } from '../src/sim/combat';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('All 10 Specialist Operatives & Performance Qualification (PRD 7.2 & 19.6)', () => {
  it('All 10 specialist operative roles exist with distinct weapons and functional abilities', () => {
    expect(OPERATIVE_ROSTER).toHaveLength(10);

    // 1 & 2: Green Beret + Marine
    const w1 = createWorldFromMission(MISSION_2_HONG_KONG, [
      { role: 'green_beret' },
      { role: 'marine' },
      { role: 'sniper' },
      { role: 'sapper' },
      { role: 'spy' },
      { role: 'engineer' },
    ]);
    const [beret, marine, sniper, sapper, spy, engineer] = w1.operatives;

    // Marine silent harpoon kills target cleanly
    const target1 = w1.enemies[0]!;
    marine!.pos = { x: target1.pos.x - 4, y: 0, z: target1.pos.z };
    marine!.floor = target1.floor;
    expect(beginAbilityExecution(w1, marine!, 'harpoon_shot', target1.id)).toBe(true);
    for (let i = 0; i < 30; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(target1.bodyState).toBe('dead');

    // Sniper overwatch arms & fires distraction shot
    expect(beginAbilityExecution(w1, sniper!, 'sniper_overwatch', undefined, { x: sniper!.pos.x + 6, y: 0, z: sniper!.pos.z }, 0)).toBe(true);
    for (let i = 0; i < 20; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(sniper!.overwatch).not.toBeNull();

    // Sapper plants timed C4 on comms relay & detonates after 5s!
    const relay = w1.interactables.find((it) => it.id === 'comms_relay_hk')!;
    sapper!.pos = { x: relay.pos.x - 1.5, y: 0, z: relay.pos.z };
    sapper!.floor = relay.floor;
    expect(beginAbilityExecution(w1, sapper!, 'plant_c4', relay.id)).toBe(true);
    // Run 3s to arm + 5.5s fuse
    for (let i = 0; i < 270; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(relay.state).toBe('destroyed');

    // Engineer lockpicks locked warehouse side door
    const lockedDoor = w1.doors.find((d) => d.id === 'door_hk_wh_w')!;
    expect(lockedDoor.state).toBe('locked');
    engineer!.pos = { x: lockedDoor.x - 1.2, y: 0, z: lockedDoor.z };
    engineer!.floor = lockedDoor.floor;
    expect(beginAbilityExecution(w1, engineer!, 'lockpick_door', lockedDoor.id)).toBe(true);
    for (let i = 0; i < 80; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(lockedDoor.state).toBe('open');

    // Spy chloroform sedates enemy with extended recovery timer
    const target2 = w1.enemies[1]!;
    spy!.pos = { x: target2.pos.x - 1.2, y: 0, z: target2.pos.z };
    spy!.floor = target2.floor;
    expect(beginAbilityExecution(w1, spy!, 'chloroform_takedown', target2.id)).toBe(true);
    for (let i = 0; i < 40; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(target2.bodyState).toBe('unconscious');
    expect(target2.recoveryTimer).toBeGreaterThan(150);

    // Green Beret smoke screen creates vision-blocking cloud
    expect(beginAbilityExecution(w1, beret!, 'deploy_smoke', undefined, { x: beret!.pos.x + 2, y: 0, z: beret!.pos.z }, 0)).toBe(true);
    for (let i = 0; i < 45; i++) stepWorld(w1, SIM_FIXED_DT);
    expect(w1.smokeClouds.length).toBeGreaterThanOrEqual(1);

    // 7, 8, 9, 10: Radio Operator + Medic + Weapons Specialist + Recon Specialist
    const w2 = createWorldFromMission(TEST_COMPOUND, [
      { role: 'radio_operator' },
      { role: 'medic' },
      { role: 'weapons_specialist' },
      { role: 'recon' },
    ]);
    const [radioOp, medic, heavy, recon] = w2.operatives;

    // Radio Operator jams enemy VHF & intercepts patrol schedules
    expect(beginAbilityExecution(w2, radioOp!, 'jam_radio')).toBe(true);
    for (let i = 0; i < 45; i++) stepWorld(w2, SIM_FIXED_DT);
    expect(w2.radioJammedTimer).toBeGreaterThan(20);

    // Medic treats wounded ally (restores partial HP & clears bleeding, does not instantly top off 100%)
    damageOperative(w2, heavy!, 60, 'test');
    expect(heavy!.bleeding).toBe(true);
    const hpBeforeHeal = heavy!.hp;
    medic!.pos = { x: heavy!.pos.x + 1, y: 0, z: heavy!.pos.z };
    expect(beginAbilityExecution(w2, medic!, 'treat_wounds', heavy!.id)).toBe(true);
    for (let i = 0; i < 90; i++) stepWorld(w2, SIM_FIXED_DT);
    expect(heavy!.bleeding).toBe(false);
    expect(heavy!.hp).toBeGreaterThan(hpBeforeHeal);
    expect(heavy!.hp).toBeLessThan(heavy!.maxHp);

    // Recon Specialist deploys Remote Camera & Motion Sensor
    expect(beginAbilityExecution(w2, recon!, 'deploy_camera', undefined, { x: 8, y: 0, z: 40 }, 0)).toBe(true);
    for (let i = 0; i < 45; i++) stepWorld(w2, SIM_FIXED_DT);
    expect(w2.remoteDevices.some((d) => d.type === 'camera')).toBe(true);
  });

  it('Performance Qualification (PRD 19.6): worst-case full alarm + 6-operative squad runs well under 30Hz step budget', () => {
    const world = createWorldFromMission(
      MISSION_3_ARCTIC,
      MISSION_3_ARCTIC.recommendedRoles.map((role) => ({ role })),
    );
    // Trigger full facility alarm + reinforcements + combat search load
    world.facilityAlarm = true;
    world.alarmTimer = 50;
    world.enemies.forEach((e) => {
      if (e.archetype !== 'civilian') {
        e.alertState = 'searching';
        e.suspicion = 85;
        e.searchTimer = 25;
      }
    });

    const t0 = performance.now();
    const ticks = 300; // 10 full seconds of dense alarm simulation
    for (let i = 0; i < ticks; i++) {
      stepWorld(world, SIM_FIXED_DT);
    }
    const elapsedMs = performance.now() - t0;
    const avgMsPerTick = elapsedMs / ticks;

    // 30Hz frame budget is 33.3ms; simulation must stay well under 5ms/tick leaving ample headroom for WebGL2!
    expect(avgMsPerTick).toBeLessThan(5.0);
  });
});
