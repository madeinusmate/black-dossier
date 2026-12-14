import { canSurviveInWater, leaveBoatSeat, sinkInflatableBoat } from './boat';
import { isNearLowCover, recalculateZoneLighting } from './collision';
import { applyTakedownToEnemy, spawnEvidence } from './evidence';
import { angleBetweenXZ, angleDiff, clamp, dist2D, floorToY } from './math';
import type { SeededRng } from './rng';
import { emitSoundEvent } from './sound';
import { updateThrownItems } from './thrown';
import { hasLineOfSight, traceLineOfFire } from './vision';
import type {
  EnemyState,
  FloorId,
  OperativeState,
  Vec3,
  WeaponDef,
  WorldState,
} from './types';

export interface HitCalculation {
  hitChance: number;
  hit: boolean;
  damage: number;
}

export const computeShotHitChance = (
  weapon: WeaponDef,
  distance: number,
  shooterCrouching: boolean,
  targetCrouching: boolean,
  targetInCover: boolean,
  shooterSuppressed: boolean,
): number => {
  if (distance > weapon.range * 1.05) return 0;
  const distFactor = clamp(1 - (distance / Math.max(weapon.range, 1)) * 0.45, 0.35, 1.0);
  let chance = weapon.accuracyBase * distFactor;
  if (shooterCrouching) chance += weapon.accuracyCrouchBonus;
  if (targetCrouching) chance -= 0.14;
  if (targetInCover) chance -= 0.24;
  // PRD 10.6: Suppression affects enemy accuracy only
  if (shooterSuppressed) chance *= 0.36;
  return clamp(chance, 0.08, 0.98);
};

export const damageOperative = (
  world: WorldState,
  op: OperativeState,
  damage: number,
  cause: string,
): void => {
  if (!op.alive || op.extracted) return;

  // Shots puncture the inflatable. A sunk boat dumps anyone who cannot dive.
  let overboardWithoutAir = false;
  if (op.aboardBoatId && cause !== 'explosion' && cause !== 'drowned') {
    const boat = world.vehicles.find((v) => v.id === op.aboardBoatId && v.type === 'inflatable_boat');
    if (boat && boat.state !== 'destroyed') {
      boat.hp = Math.max(0, boat.hp - damage);
      if (boat.hp <= 0) {
        overboardWithoutAir = !canSurviveInWater(op);
        sinkInflatableBoat(world, boat, (victim) => {
          if (victim.id === op.id) return;
          damageOperative(world, victim, victim.maxHp, 'drowned');
        });
      }
    }
  }

  op.hp = overboardWithoutAir ? 0 : Math.max(0, Math.round(op.hp - damage));
  if (damage >= 20 && op.hp > 0) {
    op.bleeding = true;
    spawnEvidence(world, 'blood', op.pos, op.floor);
  }
  if (op.disguise) {
    op.disguise.compromised = true;
  }

  world.events.push({
    type: 'hit',
    pos: op.pos,
    floor: op.floor,
    entityId: op.id,
    text: `${op.codename} took ${Math.round(damage)} damage (${cause})`,
  });

  if (op.hp <= 0) {
    leaveBoatSeat(world, op);
    op.alive = false;
    op.bleeding = false;
    op.selected = false;
    op.path = [];
    op.pendingCommand = null;
    op.activeAction = null;
    op.overwatch = null;

    if (op.carryingBodyId) {
      const body = world.enemies.find((e) => e.id === op.carryingBodyId);
      if (body) {
        body.carriedByOperativeId = null;
        body.pos = { ...op.pos };
        body.floor = op.floor;
      }
      op.carryingBodyId = null;
    }

    world.events.push({
      type: 'death',
      pos: op.pos,
      floor: op.floor,
      entityId: op.id,
      text: `OPERATIVE KIA: ${op.codename} (${op.fullName})`,
    });
  }
};

export const damageEnemy = (
  world: WorldState,
  enemy: EnemyState,
  damage: number,
  attackerPos?: Vec3,
  attackerFloor?: FloorId,
): void => {
  if (enemy.bodyState === 'dead') return;
  enemy.hp = Math.max(0, Math.round(enemy.hp - damage));

  world.events.push({
    type: 'hit',
    pos: enemy.pos,
    floor: enemy.floor,
    entityId: enemy.id,
  });

  if (enemy.hp <= 0) {
    applyTakedownToEnemy(world, enemy, 'lethal');
    return;
  }

  if (enemy.bodyState === 'alive') {
    enemy.suspicion = 100;
    enemy.alertState = 'combat';
    enemy.alertReason = 'under fire';
    enemy.lastTransitionTick = world.tick;
    if (attackerPos && attackerFloor !== undefined) {
      enemy.knownThreatPos = { ...attackerPos };
      enemy.knownThreatFloor = attackerFloor;
      enemy.knownThreatExpiryTick = world.tick + 30 * 14;
      enemy.facing = angleBetweenXZ(enemy.pos.x, enemy.pos.z, attackerPos.x, attackerPos.z);
    }
  }
};

/** Reasons a shot waits rather than fails: the weapon becomes ready on its own. */
export const WEAPON_BUSY_REASONS = new Set(['Reloading', 'Weapon cycling', 'Auto-reloading']);

const crackPast = (
  world: WorldState,
  from: Vec3,
  to: Vec3,
  floor: FloorId,
  entityId: string,
  category: string | undefined,
  distance: number,
  missed: boolean,
): void => {
  if (!missed || distance <= 3 || category !== 'gunshot') return;
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const span = Math.hypot(dx, dz) || 1;
  world.events.push({
    type: 'sound',
    category: 'impact',
    text: 'near-miss',
    pos: { x: to.x + (dx / span) * 2.4, y: to.y, z: to.z + (dz / span) * 2.4 },
    floor,
    entityId,
  });
};

const armReload = (world: WorldState, op: OperativeState): void => {
  if (op.reloadingTimer > 0) return;
  op.reloadingTimer = op.weapon.reloadDuration;
  world.events.push({
    type: 'feedback',
    text: 'reload',
    pos: { ...op.pos },
    floor: op.floor,
    entityId: op.id,
    weaponId: op.weapon.id,
  });
};

const checkReadyToFire = (world: WorldState, op: OperativeState): string | null => {
  if (!op.alive || op.extracted) return 'Operative inactive';
  if (op.reloadingTimer > 0) return 'Reloading';
  if (op.fireCooldown > 0) return 'Weapon cycling';
  if (op.clipAmmo <= 0) {
    if (op.reserveAmmo > 0) {
      armReload(world, op);
      return 'Auto-reloading';
    }
    world.events.push({
      type: 'feedback',
      text: 'dry-fire',
      pos: { ...op.pos },
      floor: op.floor,
      entityId: op.id,
      weaponId: op.weapon.id,
    });
    return 'Out of ammunition';
  }
  return null;
};

/** Spends one round: the report is heard out to the weapon's noise radius and any disguise is blown. */
const dischargeWeapon = (world: WorldState, op: OperativeState, facing: number): void => {
  op.facing = facing;
  op.clipAmmo -= 1;
  op.fireCooldown = op.weapon.fireInterval;
  world.stats.shotsFired += 1;
  if (op.disguise) op.disguise.compromised = true;
  if (op.clipAmmo <= 0 && op.reserveAmmo > 0) armReload(world, op);
  emitSoundEvent(world, op.id, 'player', op.weapon.soundCategory, op.pos, op.floor, op.weapon.noiseRadius, op.weapon.suppressed ? 0.65 : 1.0);
  world.events.push({
    type: 'shot', pos: op.pos, floor: op.floor, category: op.weapon.soundCategory,
    entityId: op.id, weaponId: op.weapon.id,
  });
};

/** A round that cracks past a guard makes him come and look where it came from. */
const reactToNearMiss = (world: WorldState, target: EnemyState, shooter: OperativeState): void => {
  if (target.bodyState !== 'alive') return;
  target.suspicion = Math.max(target.suspicion, 78);
  target.facing = angleBetweenXZ(target.pos.x, target.pos.z, shooter.pos.x, shooter.pos.z);
  if (target.alertState === 'combat' || target.alertState === 'searching') return;
  target.alertState = 'investigating';
  target.alertReason = 'shot at';
  target.lastTransitionTick = world.tick;
  target.investigatePos = { ...shooter.pos };
  target.investigateFloor = shooter.floor;
  target.investigateTimer = 10;
  target.path = [];
  target.pathIndex = 0;
};

const BODY_HIT_RADIUS = 0.55;
/** A guard who wanders into a shot aimed elsewhere is much harder to hit than the one you aimed at. */
const STRAY_HIT_FACTOR = 0.5;
const IMPACT_NOISE_RADIUS = 6.5;

export interface PointShotResult {
  fired: boolean;
  hit: boolean;
  hitEnemyId: string | null;
  /** The aimed person was beyond the weapon's reach, so the round dropped short. */
  fellShort: boolean;
  reason?: string;
}

/**
 * Fires one round from where the operative stands toward any map point, Commandos style. The round flies
 * until the aim point, the weapon's range or the first solid obstacle; the first person on that line may be hit.
 * A miss strikes the scenery and makes a small impact noise there.
 */
export const fireOperativeWeaponAtPoint = (
  world: WorldState,
  op: OperativeState,
  aimPos: Vec3,
  aimFloor: FloorId,
  rng: SeededRng,
  targetEnemyId?: string,
): PointShotResult => {
  const idle = { fired: false, hit: false, hitEnemyId: null, fellShort: false };
  const notReady = checkReadyToFire(world, op);
  if (notReady) return { ...idle, reason: notReady };

  const intended = targetEnemyId
    ? world.enemies.find((e) => e.id === targetEnemyId && e.bodyState !== 'dead' && !e.hiddenInId && !e.carriedByOperativeId)
    : undefined;
  const aimX = intended ? intended.pos.x : aimPos.x;
  const aimZ = intended ? intended.pos.z : aimPos.z;
  const toFloor = intended ? intended.floor : aimFloor;
  const aimDist = dist2D(op.pos.x, op.pos.z, aimX, aimZ);
  if (aimDist < 0.6) return { ...idle, reason: 'Too close to aim' };

  const ux = (aimX - op.pos.x) / aimDist;
  const uz = (aimZ - op.pos.z) / aimDist;
  const reach = Math.min(aimDist, op.weapon.range);
  const trace = traceLineOfFire(world, op.pos.x, op.pos.z, op.floor, op.pos.x + ux * reach, op.pos.z + uz * reach, toFloor);
  if (trace.blockedBy === 'floor') return { ...idle, reason: 'No line of fire through the floor' };
  const stop = reach * trace.t;
  // A person standing right at the end of an unobstructed shot is still in its path
  const personLimit = trace.blockedBy === 'none' ? stop + 0.4 : stop;

  let victim: EnemyState | null = null;
  let victimAlong = Infinity;
  for (let i = 0; i < world.enemies.length; i++) {
    const e = world.enemies[i]!;
    if (e.bodyState === 'dead' || e.hiddenInId || e.carriedByOperativeId) continue;
    // Rounds pass over people lying on the ground unless they were the target
    if (e.bodyState !== 'alive' && e !== intended) continue;
    if (e.floor !== op.floor && e.floor !== toFloor) continue;
    const rx = e.pos.x - op.pos.x;
    const rz = e.pos.z - op.pos.z;
    const along = rx * ux + rz * uz;
    if (along < 0.6 || along > personLimit || along >= victimAlong) continue;
    if (Math.abs(rx * uz - rz * ux) > BODY_HIT_RADIUS) continue;
    victim = e;
    victimAlong = along;
  }

  dischargeWeapon(world, op, Math.atan2(uz, ux));
  const fellShort = Boolean(intended) && aimDist > op.weapon.range;
  const muzzle = { x: op.pos.x, y: floorToY(op.floor) + (op.stance === 'prone' ? 0.35 : 1.3), z: op.pos.z };
  const tracerColor = op.weapon.suppressed ? '#a7f3d0' : '#fbbf24';

  if (victim) {
    const aimedAt = victim === intended || dist2D(victim.pos.x, victim.pos.z, aimX, aimZ) < 1.2;
    const chance =
      computeShotHitChance(op.weapon, victimAlong, op.stance === 'prone', false, victim.inCover, false) *
      (aimedAt ? 1 : STRAY_HIT_FACTOR);
    if (victim.bodyState === 'alive' && op.weapon.suppressionPower > 0) {
      victim.suppressedTimer = Math.max(victim.suppressedTimer, op.weapon.suppressionPower);
    }
    if (rng.next() <= chance) {
      world.stats.shotsHit += 1;
      world.projectiles.push({
        id: `proj_${world.nextEntitySeq++}`,
        from: muzzle,
        to: { x: victim.pos.x, y: floorToY(victim.floor) + (victim.bodyState === 'alive' ? 1.2 : 0.25), z: victim.pos.z },
        color: tracerColor,
        ttl: 0.28,
        maxTtl: 0.28,
        hit: true,
      });
      damageEnemy(world, victim, op.weapon.damage, op.pos, op.floor);
      return { fired: true, hit: true, hitEnemyId: victim.id, fellShort: false };
    }
    reactToNearMiss(world, victim, op);
  }

  const scatter = victim ? 0.5 : 0.15;
  const impactX = op.pos.x + ux * stop + rng.range(-scatter, scatter);
  const impactZ = op.pos.z + uz * stop + rng.range(-scatter, scatter);
  // Unobstructed rounds come down at the aim point (or where they run out of range); blocked ones hit chest high
  const impactY = trace.blockedBy === 'none' ? floorToY(toFloor) + 0.05 : floorToY(op.floor) + 1.1;
  world.projectiles.push({
    id: `proj_${world.nextEntitySeq++}`,
    from: muzzle,
    to: { x: impactX, y: impactY, z: impactZ },
    color: tracerColor,
    ttl: 0.28,
    maxTtl: 0.28,
    hit: false,
    impact: true,
  });
  emitSoundEvent(world, op.id, 'player', 'impact', { x: impactX, y: impactY, z: impactZ }, toFloor, IMPACT_NOISE_RADIUS, 0.85);
  return { fired: true, hit: false, hitEnemyId: null, fellShort };
};

export const fireOperativeWeaponAtEnemy = (
  world: WorldState,
  op: OperativeState,
  target: EnemyState,
  rng: SeededRng,
  damageMultiplier = 1.0,
  suppressionBonus = 0,
): { fired: boolean; hit: boolean; reason?: string } => {
  if (!op.alive || op.extracted) return { fired: false, hit: false, reason: 'Operative inactive' };
  if (target.bodyState === 'dead' || target.hiddenInId) {
    return { fired: false, hit: false, reason: 'Target already neutralized' };
  }
  const dist = dist2D(op.pos.x, op.pos.z, target.pos.x, target.pos.z);
  if (dist > op.weapon.range) {
    return { fired: false, hit: false, reason: 'Target out of weapon range' };
  }
  const los = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, target.pos.x, target.pos.z, target.floor, false);
  if (!los.clear) {
    return { fired: false, hit: false, reason: `Line of sight blocked (${los.blockedBy})` };
  }
  const notReady = checkReadyToFire(world, op);
  if (notReady) return { fired: false, hit: false, reason: notReady };

  dischargeWeapon(world, op, angleBetweenXZ(op.pos.x, op.pos.z, target.pos.x, target.pos.z));

  const hitChance = computeShotHitChance(
    op.weapon,
    dist,
    op.stance === 'prone',
    false,
    target.inCover,
    false,
  );
  const hit = rng.next() <= hitChance;

  world.projectiles.push({
    id: `proj_${world.nextEntitySeq++}`,
    from: { x: op.pos.x, y: floorToY(op.floor) + 1.3, z: op.pos.z },
    to: {
      x: target.pos.x + (hit ? 0 : rng.range(-0.6, 0.6)),
      y: floorToY(target.floor) + 1.2,
      z: target.pos.z + (hit ? 0 : rng.range(-0.6, 0.6)),
    },
    color: op.weapon.suppressed ? '#a7f3d0' : '#fbbf24',
    ttl: 0.28,
    maxTtl: 0.28,
    hit,
  });

  // Apply suppression even on near miss
  const totalSuppression = op.weapon.suppressionPower + suppressionBonus;
  if (totalSuppression > 0 && target.bodyState === 'alive') {
    target.suppressedTimer = Math.max(target.suppressedTimer, totalSuppression);
  }

  if (hit) {
    world.stats.shotsHit += 1;
    damageEnemy(world, target, op.weapon.damage * damageMultiplier, op.pos, op.floor);
  } else {
    reactToNearMiss(world, target, op);
  }
  crackPast(world, op.pos, target.pos, target.floor, op.id, op.weapon.soundCategory, dist, !hit);

  return { fired: true, hit };
};

export const fireEnemyWeaponAtOperative = (
  world: WorldState,
  enemy: EnemyState,
  target: OperativeState,
  rng: SeededRng,
): boolean => {
  if (enemy.bodyState !== 'alive' || enemy.weapon.damage <= 0) return false;
  if (enemy.fireCooldown > 0 || !target.alive || target.extracted) return false;

  const dist = dist2D(enemy.pos.x, enemy.pos.z, target.pos.x, target.pos.z);
  if (dist > enemy.weapon.range) return false;

  const los = hasLineOfSight(
    world,
    enemy.pos.x,
    enemy.pos.z,
    enemy.floor,
    target.pos.x,
    target.pos.z,
    target.floor,
    target.stance === 'prone',
  );
  if (!los.clear) return false;

  enemy.facing = angleBetweenXZ(enemy.pos.x, enemy.pos.z, target.pos.x, target.pos.z);
  enemy.fireCooldown = enemy.weapon.fireInterval;

  emitSoundEvent(
    world,
    enemy.id,
    'enemy',
    enemy.weapon.soundCategory,
    enemy.pos,
    enemy.floor,
    enemy.weapon.noiseRadius,
    1.0,
  );

  const targetInCover = isNearLowCover(world, target.pos.x, target.pos.z, target.floor);
  const hitChance = computeShotHitChance(
    enemy.weapon,
    dist,
    false,
    target.stance === 'prone',
    targetInCover,
    enemy.suppressedTimer > 0,
  );
  const hit = rng.next() <= hitChance;

  world.projectiles.push({
    id: `proj_${world.nextEntitySeq++}`,
    from: { x: enemy.pos.x, y: floorToY(enemy.floor) + 1.3, z: enemy.pos.z },
    to: {
      x: target.pos.x + (hit ? 0 : rng.range(-0.7, 0.7)),
      y: floorToY(target.floor) + (target.stance === 'prone' ? 0.3 : 1.25),
      z: target.pos.z + (hit ? 0 : rng.range(-0.7, 0.7)),
    },
    color: '#ef4444',
    ttl: 0.28,
    maxTtl: 0.28,
    hit,
  });

  world.events.push({
    type: 'shot',
    pos: enemy.pos,
    floor: enemy.floor,
    category: enemy.weapon.soundCategory,
    entityId: enemy.id,
    weaponId: enemy.weapon.id,
  });
  crackPast(world, enemy.pos, target.pos, target.floor, enemy.id, enemy.weapon.soundCategory, dist, !hit);

  if (hit) {
    damageOperative(world, target, enemy.weapon.damage, enemy.name);
  }
  return hit;
};

export const detonateExplosion = (
  world: WorldState,
  pos: Vec3,
  floor: FloorId,
  radius: number,
  damage: number,
  sourceId: string,
): void => {
  world.explosions.push({
    id: `exp_${world.nextEntitySeq++}`,
    pos: { x: pos.x, y: floorToY(floor) + 0.5, z: pos.z },
    radius,
    ttl: 0.8,
    maxTtl: 0.8,
  });

  emitSoundEvent(world, sourceId, 'player', 'explosion', pos, floor, radius * 5.2, 1.4);
  spawnEvidence(world, 'damaged_infra', pos, floor);

  world.events.push({
    type: 'explosion',
    pos,
    floor,
    category: 'explosion',
    text: 'Demolition charge detonated!',
  });

  // Damage enemies within radius on same floor
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy || enemy.bodyState === 'dead' || enemy.floor !== floor) continue;
    const d = dist2D(pos.x, pos.z, enemy.pos.x, enemy.pos.z);
    if (d <= radius) {
      const scaled = damage * clamp(1 - (d / radius) * 0.55, 0.45, 1.0);
      damageEnemy(world, enemy, scaled, pos, floor);
    }
  }

  // Damage operatives within blast radius
  for (let i = 0; i < world.operatives.length; i++) {
    const op = world.operatives[i];
    if (!op || !op.alive || op.extracted || op.floor !== floor) continue;
    const d = dist2D(pos.x, pos.z, op.pos.x, op.pos.z);
    if (d <= radius) {
      const scaled = damage * clamp(1 - (d / radius) * 0.6, 0.35, 1.0);
      damageOperative(world, op, scaled, 'explosion');
    }
  }

  // Destroy destructible interactables in radius
  let lightingChanged = false;
  for (let i = 0; i < world.interactables.length; i++) {
    const inter = world.interactables[i];
    if (!inter || inter.floor !== floor || inter.state === 'destroyed') continue;
    const d = dist2D(pos.x, pos.z, inter.pos.x, inter.pos.z);
    if (
      d <= radius + inter.radius &&
      (inter.type === 'radar_dish' ||
        inter.type === 'comms_tower' ||
        inter.type === 'fuel_tank' ||
        inter.type === 'generator' ||
        inter.type === 'radio_console' ||
        inter.type === 'cargo_crate')
    ) {
      inter.state = 'destroyed';
      inter.explosiveTimer = 0;
      if (inter.type === 'generator') lightingChanged = true;
      if (inter.type === 'radio_console') {
        world.radioDisabled = true;
      }
      world.events.push({
        type: 'objective',
        pos: inter.pos,
        floor: inter.floor,
        text: `${inter.name} destroyed!`,
      });
    }
  }

  // Damage vehicles in blast radius
  for (let i = 0; i < world.vehicles.length; i++) {
    const veh = world.vehicles[i];
    if (!veh || veh.floor !== floor || veh.state === 'destroyed') continue;
    const d = dist2D(pos.x, pos.z, veh.pos.x, veh.pos.z);
    if (d <= radius + 2.0) {
      veh.hp = Math.max(0, veh.hp - damage);
      if (veh.hp <= 0) {
        if (veh.type === 'inflatable_boat') {
          sinkInflatableBoat(world, veh, (victim) => {
            damageOperative(world, victim, victim.maxHp, 'drowned');
          });
          i -= 1;
        } else {
          veh.state = 'destroyed';
          veh.driverOperativeId = null;
        }
      }
    }
  }

  if (lightingChanged) {
    recalculateZoneLighting(world);
  }
};

export const updateOverwatchAndCombatTimers = (
  world: WorldState,
  dt: number,
  rng: SeededRng,
): void => {
  // Cans land before the guards listen, so a throw is heard at the impact, not the hand.
  updateThrownItems(world, dt);
  // Update projectiles and explosions
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const p = world.projectiles[i]!;
    p.ttl -= dt;
    if (p.ttl <= 0) world.projectiles.splice(i, 1);
  }
  for (let i = world.explosions.length - 1; i >= 0; i--) {
    const ex = world.explosions[i]!;
    ex.ttl -= dt;
    if (ex.ttl <= 0) world.explosions.splice(i, 1);
  }
  for (let i = world.smokeClouds.length - 1; i >= 0; i--) {
    const sm = world.smokeClouds[i]!;
    sm.ttl -= dt;
    if (sm.ttl <= 0) world.smokeClouds.splice(i, 1);
  }

  // Operative timers: reload, fire cooldown, bleeding, overwatch
  for (let i = 0; i < world.operatives.length; i++) {
    const op = world.operatives[i];
    if (!op || !op.alive || op.extracted) continue;

    if (op.fireCooldown > 0) op.fireCooldown = Math.max(0, op.fireCooldown - dt);
    if (op.reloadingTimer > 0) {
      op.reloadingTimer -= dt;
      if (op.reloadingTimer <= 0) {
        op.reloadingTimer = 0;
        const needed = op.weapon.clipSize - op.clipAmmo;
        const load = Math.min(needed, op.reserveAmmo);
        op.clipAmmo += load;
        op.reserveAmmo -= load;
      }
    }

    // Slow bleeding drain (stabilizable by Medic or bandages)
    if (op.bleeding && world.tick % 60 === 0) {
      op.hp = Math.max(1, op.hp - 1);
    }

    // Overwatch auto-fire (Sniper)
    if (op.overwatch && op.fireCooldown <= 0 && op.reloadingTimer <= 0 && op.clipAmmo > 0) {
      let bestTarget: EnemyState | null = null;
      let bestDist = op.overwatch.range;
      for (let eIdx = 0; eIdx < world.enemies.length; eIdx++) {
        const enemy = world.enemies[eIdx];
        if (!enemy || enemy.bodyState !== 'alive' || enemy.archetype === 'civilian') continue;
        const d = dist2D(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z);
        if (d > bestDist) continue;
        const ang = angleBetweenXZ(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z);
        if (angleDiff(op.overwatch.facing, ang) > op.overwatch.coneHalfAngle) continue;
        const los = hasLineOfSight(
          world,
          op.pos.x,
          op.pos.z,
          op.floor,
          enemy.pos.x,
          enemy.pos.z,
          enemy.floor,
          false,
        );
        if (los.clear) {
          bestDist = d;
          bestTarget = enemy;
        }
      }

      if (bestTarget) {
        fireOperativeWeaponAtEnemy(world, op, bestTarget, rng, 1.15);
        op.overwatch = null;
        op.lastFeedback = `Overwatch shot fired at ${bestTarget.name}`;
        op.feedbackTimer = 2.5;
      }
    }
  }

  // Update planted explosives on interactables
  for (let i = 0; i < world.interactables.length; i++) {
    const inter = world.interactables[i];
    if (!inter || inter.state !== 'planted' || inter.explosiveTimer <= 0) continue;
    inter.explosiveTimer -= dt;
    if (inter.explosiveTimer <= 0) {
      inter.explosiveTimer = 0;
      detonateExplosion(
        world,
        inter.pos,
        inter.floor,
        6.2,
        140,
        inter.explosivePlantedBy ?? inter.id,
      );
    }
  }

  // Update mines, traps, electrical & fire hazards
  for (let i = 0; i < world.hazards.length; i++) {
    const haz = world.hazards[i];
    if (!haz || !haz.active || !haz.armed || haz.triggered) continue;

    for (let eIdx = 0; eIdx < world.enemies.length; eIdx++) {
      const enemy = world.enemies[eIdx];
      if (!enemy || enemy.bodyState !== 'alive' || enemy.floor !== haz.floor) continue;
      if (haz.ownerSide === 'player' && enemy.archetype === 'civilian') continue;
      const d = dist2D(haz.pos.x, haz.pos.z, enemy.pos.x, enemy.pos.z);
      if (d <= haz.radius) {
        haz.triggered = true;
        if (haz.type === 'mine' || haz.type === 'explosive') {
          haz.active = false;
          detonateExplosion(world, haz.pos, haz.floor, 4.8, haz.damage, haz.id);
        } else if (haz.type === 'trap') {
          haz.active = false;
          applyTakedownToEnemy(world, enemy, 'trap');
          emitSoundEvent(world, haz.id, 'player', 'distraction', haz.pos, haz.floor, 4.5, 0.7);
        } else if (haz.type === 'electricity' || haz.type === 'fire') {
          haz.triggered = false; // continuous environmental hazard
          if (world.tick % 20 === 0) {
            damageEnemy(world, enemy, haz.damage);
          }
        }
        break;
      }
    }

    // Environmental hazards also hurt operatives
    if (haz.ownerSide === 'environment' && haz.active && world.tick % 20 === 0) {
      for (let oIdx = 0; oIdx < world.operatives.length; oIdx++) {
        const op = world.operatives[oIdx];
        if (!op || !op.alive || op.extracted || op.floor !== haz.floor) continue;
        if (dist2D(haz.pos.x, haz.pos.z, op.pos.x, op.pos.z) <= haz.radius) {
          damageOperative(world, op, haz.damage, haz.type);
        }
      }
    }
  }
};
