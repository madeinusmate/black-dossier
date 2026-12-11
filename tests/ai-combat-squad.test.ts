import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { validateAbility } from '../src/sim/abilities';
import { computeShotHitChance, damageOperative } from '../src/sim/combat';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { emitSoundEvent } from '../src/sim/sound';
import {
  assignControlGroup,
  recallControlGroup,
  selectOperatives,
  stageSyncAction,
} from '../src/sim/squad';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Enemy AI, Combat, Squad Control & Synchronized Actions (PRD 18.11–18.13)', () => {
  it('Authored patrols progress deterministically and never gain omniscient player location', () => {
    const w1 = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }], 777);
    const w2 = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }], 777);

    for (let i = 0; i < 150; i++) {
      stepWorld(w1, SIM_FIXED_DT);
      stepWorld(w2, SIM_FIXED_DT);
    }

    // Identical seed -> deterministic reproducible patrol coordinates
    expect(w1.enemies[0]!.pos.x).toBeCloseTo(w2.enemies[0]!.pos.x, 4);
    expect(w1.enemies[0]!.pos.z).toBeCloseTo(w2.enemies[0]!.pos.z, 4);

    // Distant unrelated sound does NOT inform enemies of operative's actual insertion coordinates
    const op = w1.operatives[0]!;
    emitSoundEvent(w1, 'lure', 'player', 'distraction', { x: 24, y: 0, z: 33 }, 0, 14, 1.0);
    stepWorld(w1, SIM_FIXED_DT);
    const guard = w1.enemies.find((e) => e.id === 'en_b_guard1')!;
    expect(guard.alertState).toBe('investigating');
    expect(guard.investigatePos).not.toBeNull();
    // Guard investigates near the lure (~24,33), NOT operative at (6,42)!
    expect(Math.hypot(guard.investigatePos!.x - op.pos.x, guard.investigatePos!.z - op.pos.z)).toBeGreaterThan(10);
  });

  it('Radio operator escalates to facility alarm unless radio is disabled or jammed', () => {
    // Case A: Radio active -> escalates after 2.8s channel
    const wActive = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const radioOp = wActive.enemies.find((e) => e.archetype === 'radio_operator')!;
    radioOp.alertState = 'combat';
    radioOp.suspicion = 100;
    for (let i = 0; i < 110; i++) stepWorld(wActive, SIM_FIXED_DT);
    expect(wActive.facilityAlarm).toBe(true);
    expect(wActive.stats.alarmsTriggered).toBe(1);

    // Case B: Radio disabled -> escalation blocked!
    const wDisabled = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    wDisabled.radioDisabled = true;
    const radioOp2 = wDisabled.enemies.find((e) => e.archetype === 'radio_operator')!;
    radioOp2.alertState = 'combat';
    radioOp2.suspicion = 100;
    for (let i = 0; i < 110; i++) stepWorld(wDisabled, SIM_FIXED_DT);
    expect(wDisabled.facilityAlarm).toBe(false);
    expect(wDisabled.stats.alarmsTriggered).toBe(0);

    // Case C: Jammed by player Radio Operator -> escalation blocked!
    const wJammed = createWorldFromMission(TEST_COMPOUND, [{ role: 'radio_operator' }]);
    const radioOp3 = wJammed.enemies.find((e) => e.archetype === 'radio_operator')!;
    wJammed.radioJammedTimer = 20;
    wJammed.radioJamCenter = { ...radioOp3.pos };
    wJammed.radioJamRadius = 24;
    radioOp3.alertState = 'combat';
    radioOp3.suspicion = 100;
    for (let i = 0; i < 110; i++) stepWorld(wJammed, SIM_FIXED_DT);
    expect(wJammed.facilityAlarm).toBe(false);
  });

  it('Suppression reduces enemy accuracy only, and Medic cannot revive dead operatives', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [
      { role: 'medic' },
      { role: 'green_beret' },
    ]);
    const medic = world.operatives[0]!;
    const beret = world.operatives[1]!;

    const unsuppressedChance = computeShotHitChance(beret.weapon, 10, false, false, false, false);
    const suppressedChance = computeShotHitChance(beret.weapon, 10, false, false, false, true);
    expect(suppressedChance).toBeLessThan(unsuppressedChance * 0.5);

    // Kill Green Beret -> Medic CANNOT revive dead operative (PRD 7.2 & 11.2)
    damageOperative(world, beret, 500, 'test');
    expect(beret.alive).toBe(false);
    const check = validateAbility(world, medic, 'treat_wounds', beret.id);
    expect(check.valid).toBe(false);
    expect(check.reason.toLowerCase()).toContain('cannot revive');
  });

  it('Control groups assign/recall and Synchronized Actions wait until all ready or abort on incapacitation', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [
      { role: 'green_beret' },
      { role: 'spy' },
      { role: 'sniper' },
    ]);
    const [op1, op2, op3] = world.operatives;

    // Control groups
    selectOperatives(world, [op1!.id, op3!.id], false);
    assignControlGroup(world, 2);
    selectOperatives(world, [op2!.id], false);
    expect(op1!.selected).toBe(false);
    expect(recallControlGroup(world, 2)).toBe(true);
    expect(op1!.selected).toBe(true);
    expect(op3!.selected).toBe(true);

    // Synchronized action: both operatives stage simultaneous takedowns on 2 nearby guards
    const g1 = world.enemies[0]!;
    const g2 = world.enemies[1]!;
    g1.pos = { x: 10, y: 0, z: 40 };
    g1.floor = 0;
    g2.pos = { x: 12, y: 0, z: 40 };
    g2.floor = 0;
    op1!.pos = { x: 9.2, y: 0, z: 40 };
    op2!.pos = { x: 15, y: 0, z: 40 }; // farther away -> must move in first

    stageSyncAction(world, op1!.id, { type: 'takedown', targetEnemyId: g1.id, lethal: false });
    stageSyncAction(world, op2!.id, { type: 'takedown', targetEnemyId: g2.id, lethal: false });
    expect(world.syncPlan).not.toBeNull();

    // After 1 tick, op2 is still approaching so op1 has NOT executed early
    stepWorld(world, SIM_FIXED_DT);
    expect(g1.bodyState).toBe('alive');

    // Step until both reach range & execute together
    for (let i = 0; i < 120; i++) stepWorld(world, SIM_FIXED_DT);
    expect(g1.bodyState).toBe('unconscious');
    expect(g2.bodyState).toBe('unconscious');

    // Incapacitation aborts sync safely
    const g3 = world.enemies[2]!;
    g3.pos = { x: 20, y: 0, z: 40 };
    stageSyncAction(world, op1!.id, { type: 'takedown', targetEnemyId: g3.id, lethal: false });
    stageSyncAction(world, op3!.id, { type: 'move', pos: { x: 22, y: 0, z: 40 }, floor: 0, moveMode: 'walk' });
    damageOperative(world, op3!, 999, 'test');
    stepWorld(world, SIM_FIXED_DT);
    expect(world.syncPlan).toBeNull();
  });
});
