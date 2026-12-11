import { describe, expect, it } from 'vitest';
import { TEST_COMPOUND } from './fixtures/testCompound';
import { beginAbilityExecution } from '../src/sim/abilities';
import { computeLightingAt, recalculateZoneLighting } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { applyTakedownToEnemy, cleanEvidence, spawnEvidence } from '../src/sim/evidence';
import { dist2D, floorToY } from '../src/sim/math';
import { createRng } from '../src/sim/rng';
import { emitSoundEvent, evaluateSoundAtListener } from '../src/sim/sound';
import { computeVisionConePolygon, evaluateEnemyVisionOfOperative } from '../src/sim/vision';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Stealth, Vision, Sound, Disguise & Evidence Criteria (PRD 18.8–18.10)', () => {
  it('Vision respects FOV, opaque walls, floor slabs, stance, and lighting switches', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    const guard = world.enemies.find((e) => e.id === 'en_b_guard1')!;

    // 1. Behind guard (outside FOV) -> not detected
    guard.pos = { x: 25, y: 0, z: 32 };
    guard.floor = 0;
    guard.facing = 0; // facing +X
    op.pos = { x: 20, y: 0, z: 32 }; // -X behind guard
    op.floor = 0;
    op.stance = 'standing';
    const behind = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(behind.visible).toBe(false);
    expect(behind.blockedBy).toBe('fov');

    // 2. Directly in front on clear lit courtyard -> detected
    op.pos = { x: 31, y: 0, z: 32 };
    const inFrontStanding = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(inFrontStanding.visible).toBe(true);

    // 3. Crouching produces lower visibility score than standing
    op.stance = 'prone';
    const inFrontCrouching = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(inFrontCrouching.visibilityScore).toBeLessThan(inFrontStanding.visibilityScore);

    // 4. Opaque wall blocks line of sight (Substation wall at x=18 between x=15 and x=21)
    guard.pos = { x: 21, y: 0, z: 24 };
    guard.facing = Math.PI; // looking west toward substation wall
    op.pos = { x: 14, y: 0, z: 24 };
    op.stance = 'standing';
    const walled = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(walled.visible).toBe(false);
    expect(walled.blockedBy).toBe('wall');

    // 5. Interior floor slab blocks vision across floors (Admin F0 vs F1)
    guard.pos = { x: 30, y: 0, z: 20 };
    guard.floor = 0;
    guard.facing = 0;
    op.pos = { x: 33, y: floorToY(1), z: 20 };
    op.floor = 1;
    const crossFloor = evaluateEnemyVisionOfOperative(world, guard, op);
    expect(crossFloor.visible).toBe(false);
    expect(crossFloor.blockedBy).toBe('floor');

    // 6. Switching off courtyard generator reduces lighting & effective visibility
    const lightBefore = computeLightingAt(world, 28, 31, 0).lighting;
    const gen = world.interactables.find((it) => it.id === 'gen_courtyard')!;
    gen.state = 'inactive';
    recalculateZoneLighting(world);
    const lightAfter = computeLightingAt(world, 28, 31, 0).lighting;
    expect(lightAfter).toBeLessThan(lightBefore);

    // 7. Vision cone polygon clips against walls cleanly
    guard.pos = { x: 20, y: 0, z: 24 };
    guard.floor = 0;
    guard.facing = Math.PI;
    const poly = computeVisionConePolygon(world, guard, 16);
    expect(poly.length).toBeGreaterThan(10);
    // Center ray pointing directly at substation east wall x=18 should stop at ~18
    const midPt = poly[Math.floor(poly.length / 2)]!;
    expect(midPt.x).toBeGreaterThanOrEqual(17.8);
  });

  it('Sound propagation attenuates by distance & walls and returns approximate (non-exact) origin', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const rng = createRng(42);

    const sound = emitSoundEvent(
      world,
      'op_1',
      'player',
      'distraction',
      { x: 25, y: 0, z: 32 },
      0,
      16,
      1.0,
    );

    const nearOpen = evaluateSoundAtListener(world, sound, { x: 28, y: 0, z: 32 }, 0, 1.0, rng);
    const farOpen = evaluateSoundAtListener(world, sound, { x: 36, y: 0, z: 32 }, 0, 1.0, rng);
    expect(nearOpen).not.toBeNull();
    expect(farOpen).not.toBeNull();
    expect(nearOpen!.perceivedStrength).toBeGreaterThan(farOpen!.perceivedStrength);

    // Approximate origin is offset from exact source coordinates (never omniscient exact pos!)
    const offsetDist = dist2D(nearOpen!.approxPos.x, nearOpen!.approxPos.z, 25, 32);
    expect(offsetDist).toBeGreaterThan(0.1);

    // Wall attenuation check across substation wall x=18
    const soundInside = emitSoundEvent(
      world,
      'op_1',
      'player',
      'distraction',
      { x: 15, y: 0, z: 24 },
      0,
      12,
      1.0,
    );
    const throughWall = evaluateSoundAtListener(world, soundInside, { x: 21, y: 0, z: 24 }, 0, 1.0, rng);
    const openSameDist = evaluateSoundAtListener(world, sound, { x: 31, y: 0, z: 32 }, 0, 1.0, rng);
    if (throughWall && openSameDist) {
      expect(throughWall.perceivedStrength).toBeLessThan(openSameDist.perceivedStrength);
    }
  });

  it('Disguises are behaviour-sensitive: fool regular guards, challenged by Officers, blown by going prone/carrying', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'spy' }]);
    const spy = world.operatives[0]!;
    beginAbilityExecution(world, spy, 'toggle_disguise');
    for (let i = 0; i < 45; i++) stepWorld(world, SIM_FIXED_DT);
    expect(spy.disguise).not.toBeNull();

    const guard = world.enemies.find((e) => e.archetype === 'regular_guard')!;
    const officer = world.enemies.find((e) => e.archetype === 'officer')!;

    guard.pos = { x: 25, y: 0, z: 32 };
    guard.floor = 0;
    guard.facing = 0;
    spy.pos = { x: 30, y: 0, z: 32 };
    spy.floor = 0;
    spy.stance = 'standing';

    // Regular guard accepts upright walking disguised spy
    const guardCheck = evaluateEnemyVisionOfOperative(world, guard, spy);
    expect(guardCheck.visible).toBe(false);
    expect(guardCheck.reason).toBe('disguise accepted');

    // Officer sees through disguise within seesThroughDisguiseRange (9.5m)
    officer.pos = { x: 25, y: 0, z: 32 };
    officer.floor = 0;
    officer.facing = 0;
    const officerCheck = evaluateEnemyVisionOfOperative(world, officer, spy);
    expect(officerCheck.visible).toBe(true);
    expect(officerCheck.disguiseExposed).toBe(true);

    // Crouching in front of a regular guard blows disguise behaviour check
    spy.stance = 'prone';
    const suspiciousGuardCheck = evaluateEnemyVisionOfOperative(world, guard, spy);
    expect(suspiciousGuardCheck.visible).toBe(true);
    expect(suspiciousGuardCheck.disguiseExposed).toBe(true);
  });

  it('Evidence creation, cleaning, unconscious recovery, and restraining work as specified', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const enemy = world.enemies[0]!;

    // Non-lethal choke creates unconscious enemy with finite recovery timer
    applyTakedownToEnemy(world, enemy, 'choke');
    expect(enemy.bodyState).toBe('unconscious');
    expect(enemy.recoveryTimer).toBeGreaterThan(0);

    // Restrained enemies do NOT recover
    enemy.restrained = true;
    enemy.recoveryTimer = 0.2;
    for (let i = 0; i < 30; i++) stepWorld(world, SIM_FIXED_DT);
    expect(enemy.bodyState).toBe('unconscious');

    // Unrestrained enemy recovers when timer expires
    enemy.restrained = false;
    enemy.recoveryTimer = 0.05;
    for (let i = 0; i < 10; i++) stepWorld(world, SIM_FIXED_DT);
    expect(enemy.bodyState).toBe('alive');
    expect(enemy.alertState).toBe('searching');

    // Blood evidence can be cleaned
    const blood = spawnEvidence(world, 'blood', { x: 10, y: 0, z: 40 }, 0);
    expect(cleanEvidence(world, blood.id)).toBe(true);
    expect(blood.cleaned).toBe(true);
  });
});
