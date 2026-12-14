import {
  findBlockingDoorNear,
  isNearLowCover,
  isPointWalkableOnFloor,
  resolveWallPushout,
} from './collision';
import { fireEnemyWeaponAtOperative } from './combat';
import { angleBetweenXZ, angleDiff, CLIMB_HOLD_SEC, clamp, dist2D, floorToY, rotateTowards, strideScale, WALK_CYCLE_PER_METRE } from './math';
import { findMultiFloorPath, navCellCount } from './navigation';
import type { SeededRng } from './rng';
import { climbKindAt, emitClimb, emitFootstep, emitSoundEvent, getBestSoundForEnemy } from './sound';
import { evaluateEnemyVisionOfOperative, hasLineOfSight } from './vision';
import {
  FLOOR_HEIGHT,
  type AlertState,
  type EnemyState,
  type FloorId,
  type OperativeState,
  type Vec3,
  type WorldState,
} from './types';

const setAlertState = (
  world: WorldState,
  enemy: EnemyState,
  next: AlertState,
  reason: string,
): void => {
  if (enemy.alertState === next) return;
  const prev = enemy.alertState;
  enemy.alertState = next;
  enemy.alertReason = reason;
  enemy.lastTransitionTick = world.tick;

  if (next === 'combat' && prev !== 'combat') {
    world.stats.detections += 1;
  }

  world.events.push({
    type: 'alert_change',
    pos: enemy.pos,
    floor: enemy.floor,
    alertState: next,
    entityId: enemy.id,
    text: `${enemy.name}: ${next.toUpperCase()} (${reason})`,
  });
};

const isRadioJammedAt = (world: WorldState, pos: Vec3): boolean => {
  if (world.radioDisabled) return true;
  if (world.radioJammedTimer > 0 && world.radioJamCenter) {
    return dist2D(pos.x, pos.z, world.radioJamCenter.x, world.radioJamCenter.z) <= world.radioJamRadius;
  }
  return false;
};

const raiseFacilityAlarm = (world: WorldState, caller: EnemyState, threatPos: Vec3, threatFloor: FloorId): void => {
  if (!world.facilityAlarm) {
    world.stats.alarmsTriggered += 1;
  }
  world.facilityAlarm = true;
  world.alarmTimer = 55.0;
  world.lockdownLevel = Math.min(2, world.lockdownLevel + 1);

  emitSoundEvent(world, caller.id, 'enemy', 'alarm', caller.pos, caller.floor, 42, 1.5);
  world.events.push({
    type: 'alarm',
    pos: caller.pos,
    floor: caller.floor,
    text: `FACILITY ALARM raised by ${caller.name}!`,
  });
  world.radioLog.push({
    id: `rad_${world.nextEntitySeq++}`,
    tick: world.tick,
    sender: 'INTERCEPT',
    text: `Enemy radio broadcast detected from ${caller.name}! Garrison moving to search sector.`,
    priority: 'alert',
  });

  // Alert non-combat guards to search near the REPORTED incident sector (never exact live player location!)
  for (let i = 0; i < world.enemies.length; i++) {
    const ally = world.enemies[i];
    if (!ally || ally.id === caller.id || ally.bodyState !== 'alive' || ally.archetype === 'civilian') {
      continue;
    }
    if (ally.alertState === 'combat') continue;
    const dist = dist2D(ally.pos.x, ally.pos.z, threatPos.x, threatPos.z);
    if (dist <= 30) {
      ally.suspicion = Math.max(ally.suspicion, 78);
      setAlertState(world, ally, 'searching', 'facility alarm dispatch');
      ally.knownThreatPos = { ...threatPos };
      ally.knownThreatFloor = threatFloor;
      ally.knownThreatExpiryTick = world.tick + 30 * 24;
      ally.searchTimer = 24;
      ally.searchPoints = buildSearchPoints(world, threatPos, threatFloor);
      ally.searchIndex = 0;
    }
  }
};

const shareProximityAlert = (
  world: WorldState,
  sender: EnemyState,
  pos: Vec3,
  floor: FloorId,
  reason: string,
): void => {
  for (let i = 0; i < world.enemies.length; i++) {
    const ally = world.enemies[i];
    if (!ally || ally.id === sender.id || ally.bodyState !== 'alive' || ally.archetype === 'civilian') {
      continue;
    }
    if (ally.floor !== sender.floor) continue;
    if (dist2D(sender.pos.x, sender.pos.z, ally.pos.x, ally.pos.z) <= 9.5) {
      if (ally.alertState !== 'combat') {
        ally.suspicion = Math.max(ally.suspicion, 76);
        setAlertState(world, ally, 'searching', `alerted by ${sender.name}: ${reason}`);
        ally.knownThreatPos = { ...pos };
        ally.knownThreatFloor = floor;
        ally.knownThreatExpiryTick = world.tick + 30 * 16;
        ally.searchTimer = 16;
        ally.searchPoints = buildSearchPoints(world, pos, floor);
        ally.searchIndex = 0;
      }
    }
  }
};

const buildSearchPoints = (
  world: WorldState,
  center: Vec3,
  floor: FloorId,
): Array<{ pos: Vec3; floor: FloorId }> => {
  const offsets: Array<[number, number]> = [
    [0, 0],
    [3.2, 2.2],
    [-3.2, 2.2],
    [-2.8, -3.0],
    [3.0, -2.8],
  ];
  const points: Array<{ pos: Vec3; floor: FloorId }> = [];
  for (let i = 0; i < offsets.length; i++) {
    const [ox, oz] = offsets[i]!;
    const px = clamp(center.x + ox, 1.5, world.missionDef.mapWidth - 1.5);
    const pz = clamp(center.z + oz, 1.5, world.missionDef.mapDepth - 1.5);
    if (isPointWalkableOnFloor(world, px, pz, floor, false, 0.4)) {
      points.push({ pos: { x: px, y: floorToY(floor), z: pz }, floor });
    }
  }
  if (points.length === 0) {
    points.push({ pos: { ...center }, floor });
  }
  return points;
};

const moveEnemyAlongPath = (
  world: WorldState,
  enemy: EnemyState,
  speed: number,
  dt: number,
): boolean => {
  if (enemy.pathIndex >= enemy.path.length) return true;
  const wp = enemy.path[enemy.pathIndex]!;

  // Auto-open unlocked doors
  const nearDoor = findBlockingDoorNear(world, enemy.pos.x, enemy.pos.z, enemy.floor, 1.3);
  if (nearDoor && nearDoor.state === 'closed') {
    nearDoor.state = 'open';
    world.events.push({
      type: 'door',
      doorState: nearDoor.state,
      pos: { x: nearDoor.x, y: floorToY(nearDoor.floor), z: nearDoor.z },
      floor: nearDoor.floor,
    });
  }

  if (wp.floor !== enemy.floor) {
    if (enemy.climbTimer <= 0) {
      enemy.climbTimer = CLIMB_HOLD_SEC;
      emitClimb(world, enemy.id, 'enemy', enemy.pos, enemy.floor, climbKindAt(world, enemy.pos.x, enemy.pos.z, enemy.floor, wp.floor));
    }
    enemy.climbTimer -= dt;
    enemy.facing = rotateTowards(enemy.facing, angleBetweenXZ(enemy.pos.x, enemy.pos.z, wp.x, wp.z), 8 * dt);
    enemy.walkCycle += dt * 2.4;
    if (enemy.climbTimer > 0) return false;
    enemy.climbTimer = 0;
    const from = enemy.floor;
    enemy.floor = wp.floor;
    enemy.pos.x = wp.x;
    enemy.pos.y = floorToY(wp.floor);
    enemy.pos.z = wp.z;
    enemy.pathIndex += 1;
    emitClimb(world, enemy.id, 'enemy', enemy.pos, enemy.floor, climbKindAt(world, enemy.pos.x, enemy.pos.z, from, enemy.floor));
    return false;
  }

  const dx = wp.x - enemy.pos.x;
  const dz = wp.z - enemy.pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.001) {
    enemy.pathIndex += 1;
    return enemy.pathIndex >= enemy.path.length;
  }
  const heading = angleBetweenXZ(0, 0, dx, dz);
  const step = Math.min(dist, speed * dt * strideScale(angleDiff(enemy.facing, heading)));
  let mx = (dx / dist) * step;
  let mz = (dz / dist) * step;

  // Mild separation from other enemies
  for (let j = 0; j < world.enemies.length; j++) {
    const other = world.enemies[j];
    if (!other || other.id === enemy.id || other.bodyState !== 'alive' || other.floor !== enemy.floor) continue;
    const sx = enemy.pos.x - other.pos.x;
    const sz = enemy.pos.z - other.pos.z;
    const sd = Math.hypot(sx, sz);
    if (sd > 0.01 && sd < 0.85) {
      const push = ((0.85 - sd) / 0.85) * 1.8 * dt;
      mx += (sx / sd) * push;
      mz += (sz / sd) * push;
    }
  }

  const prevX = enemy.pos.x;
  const prevZ = enemy.pos.z;
  const resolved = resolveWallPushout(world, enemy.pos.x + mx, enemy.pos.z + mz, enemy.floor);
  enemy.pos.x = resolved.x;
  enemy.pos.z = resolved.z;
  enemy.pos.y = floorToY(enemy.floor);
  enemy.facing = rotateTowards(enemy.facing, heading, (7 + Math.min(1, angleDiff(enemy.facing, heading)) * 10) * dt);
  const prevCycle = enemy.walkCycle;
  const moved = Math.hypot(enemy.pos.x - prevX, enemy.pos.z - prevZ);
  enemy.walkCycle += moved * WALK_CYCLE_PER_METRE;
  const hurrying = enemy.alertState === 'combat' || enemy.alertState === 'searching';
  if (moved > 0.002 && Math.floor(enemy.walkCycle / (Math.PI / 2)) !== Math.floor(prevCycle / (Math.PI / 2))) {
    emitFootstep(world, enemy.id, 'enemy', enemy.pos, enemy.floor, hurrying);
  }
  if (dist <= step + 0.02) enemy.pathIndex += 1;
  return enemy.pathIndex >= enemy.path.length;
};

const requestEnemyPath = (
  world: WorldState,
  enemy: EnemyState,
  dest: Vec3,
  destFloor: FloorId,
): void => {
  const path = findMultiFloorPath(world, enemy.pos, enemy.floor, dest, destFloor, {
    canSwim: false,
    canOpenUnlockedDoors: true,
    // Guards walk patrol legs and search sectors, never across the whole map
    maxIterations: Math.max(1800, Math.round(navCellCount(world) * 0.3)),
  });
  if (path && path.length > 0) {
    enemy.path = path;
    enemy.pathIndex = 0;
  } else {
    enemy.path = [];
    enemy.pathIndex = 0;
  }
};

const checkEvidenceAndBodiesInView = (
  world: WorldState,
  enemy: EnemyState,
): { found: boolean; pos: Vec3; floor: FloorId; severity: number; reason: string } | null => {
  // Check downed bodies (unconscious or dead, not hidden or carried)
  for (let i = 0; i < world.enemies.length; i++) {
    const other = world.enemies[i];
    if (!other || other.id === enemy.id || other.bodyState === 'alive') continue;
    if (other.hiddenInId || other.carriedByOperativeId || other.floor !== enemy.floor) continue;
    const d = dist2D(enemy.pos.x, enemy.pos.z, other.pos.x, other.pos.z);
    if (d <= enemy.visionRange * 0.85) {
      const los = hasLineOfSight(world, enemy.pos.x, enemy.pos.z, enemy.floor, other.pos.x, other.pos.z, other.floor, false);
      if (los.clear) {
        return {
          found: true,
          pos: { ...other.pos },
          floor: other.floor,
          severity: 82,
          reason: `discovered ${other.bodyState} colleague (${other.name})`,
        };
      }
    }
  }

  // Check evidence (blood, footprints, damaged infrastructure, cut fences)
  for (let i = 0; i < world.evidence.length; i++) {
    const ev = world.evidence[i];
    if (!ev || ev.cleaned || ev.floor !== enemy.floor) continue;
    if (ev.discoveredByIds.includes(enemy.id)) continue;
    const d = dist2D(enemy.pos.x, enemy.pos.z, ev.pos.x, ev.pos.z);
    if (d <= Math.min(enemy.visionRange, ev.discoverRadius)) {
      const los = hasLineOfSight(world, enemy.pos.x, enemy.pos.z, enemy.floor, ev.pos.x, ev.pos.z, ev.floor, false);
      if (los.clear) {
        ev.discoveredByIds.push(enemy.id);
        return {
          found: true,
          pos: { ...ev.pos },
          floor: ev.floor,
          severity: ev.suspicionImpact,
          reason: `discovered ${ev.type.replace('_', ' ')}`,
        };
      }
    }
  }

  return null;
};

export const updateEnemyAI = (
  world: WorldState,
  dt: number,
  rng: SeededRng,
): void => {
  // Update facility alarm & radio jammer timers
  if (world.alarmTimer > 0) {
    const before = world.alarmTimer;
    world.alarmTimer = Math.max(0, world.alarmTimer - dt);
    if (world.alarmTimer === 0) world.facilityAlarm = false;
    else if (before < 54 && Math.floor(before / 6) !== Math.floor(world.alarmTimer / 6)) {
      const panel = world.interactables.find((item) => item.type === 'alarm_panel');
      world.events.push({
        type: 'sound',
        category: 'alarm',
        text: 'siren',
        pos: panel?.pos ?? { x: world.missionDef.mapWidth / 2, y: 0, z: world.missionDef.mapDepth / 2 },
        floor: panel?.floor ?? 0,
      });
    }
  }
  if (world.radioJammedTimer > 0) {
    const before = world.radioJammedTimer;
    world.radioJammedTimer = Math.max(0, world.radioJammedTimer - dt);
    const center = world.radioJamCenter;
    if (center && world.radioJammedTimer > 0 && before < 24 && Math.floor(before / 5) !== Math.floor(world.radioJammedTimer / 5)) {
      const floor = Math.max(0, Math.min(2, Math.round(center.y / FLOOR_HEIGHT))) as FloorId;
      world.events.push({ type: 'sound', text: 'jam', pos: center, floor });
    }
  }

  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy || enemy.bodyState !== 'alive') continue;

    if (enemy.fireCooldown > 0) enemy.fireCooldown = Math.max(0, enemy.fireCooldown - dt);
    if (enemy.suppressedTimer > 0) enemy.suppressedTimer = Math.max(0, enemy.suppressedTimer - dt);
    if (enemy.radioCooldown > 0) enemy.radioCooldown = Math.max(0, enemy.radioCooldown - dt);
    if (enemy.flankTimer > 0) enemy.flankTimer = Math.max(0, enemy.flankTimer - dt);

    enemy.inCover = isNearLowCover(world, enemy.pos.x, enemy.pos.z, enemy.floor);

    // Social diversion holds enemy facing spy (unless combat/alarm)
    if (enemy.distractedTimer > 0 && enemy.alertState !== 'combat') {
      enemy.distractedTimer -= dt;
      if (enemy.distractedFacing !== null) {
        enemy.facing = rotateTowards(enemy.facing, enemy.distractedFacing, 6.0 * dt);
      }
      continue;
    }

    // 1. Visual Perception (staggered every 2 ticks for efficiency while staying crisp)
    let spottedOp: OperativeState | null = null;
    let bestVisScore = 0;
    let disguiseExposed = false;

    const shouldRunVision = (world.tick + enemy.perceptionOffset) % 2 === 0;
    if (shouldRunVision) {
      for (let oIdx = 0; oIdx < world.operatives.length; oIdx++) {
        const op = world.operatives[oIdx];
        if (!op || !op.alive || op.extracted) continue;
        const evalRes = evaluateEnemyVisionOfOperative(world, enemy, op);
        if (evalRes.visible && evalRes.visibilityScore > bestVisScore) {
          bestVisScore = evalRes.visibilityScore;
          spottedOp = op;
          disguiseExposed = evalRes.disguiseExposed;
        }
      }
    } else if (enemy.combatTargetId) {
      // Maintain quick LoS verify on active combat target
      const target = world.operatives.find((o) => o.id === enemy.combatTargetId);
      if (target && target.alive && !target.extracted) {
        const evalRes = evaluateEnemyVisionOfOperative(world, enemy, target);
        if (evalRes.visible) {
          spottedOp = target;
          bestVisScore = evalRes.visibilityScore;
        }
      }
    }

    // 2. Sound Perception (always checked on tick sound emitted)
    const heard = getBestSoundForEnemy(world, enemy, rng);

    // 3. Evidence & Body Discovery (every 6 ticks)
    const evidenceSeen =
      !spottedOp && (world.tick + enemy.perceptionOffset) % 6 === 0
        ? checkEvidenceAndBodiesInView(world, enemy)
        : null;

    // 4. Civilian independent behavior (PRD 10.7)
    if (enemy.archetype === 'civilian') {
      if (spottedOp && !spottedOp.disguise) {
        enemy.suspicion = clamp(enemy.suspicion + bestVisScore * 75 * dt * 2, 0, 100);
        if (enemy.suspicion >= 55) {
          if (enemy.civilianBehavior === 'report' && !enemy.reportedIncident) {
            // Find nearest guard to report incident
            let nearestGuard: EnemyState | null = null;
            let bestD = 18;
            for (let gIdx = 0; gIdx < world.enemies.length; gIdx++) {
              const g = world.enemies[gIdx];
              if (!g || g.bodyState !== 'alive' || g.archetype === 'civilian') continue;
              const d = dist2D(enemy.pos.x, enemy.pos.z, g.pos.x, g.pos.z);
              if (d < bestD) {
                bestD = d;
                nearestGuard = g;
              }
            }
            if (nearestGuard) {
              enemy.reportedIncident = true;
              setAlertState(world, enemy, 'suspicious', 'reporting intruder to security');
              nearestGuard.suspicion = Math.max(nearestGuard.suspicion, 78);
              setAlertState(world, nearestGuard, 'searching', `civilian report from ${enemy.name}`);
              nearestGuard.knownThreatPos = { ...spottedOp.pos };
              nearestGuard.knownThreatFloor = spottedOp.floor;
              nearestGuard.searchPoints = buildSearchPoints(world, spottedOp.pos, spottedOp.floor);
              nearestGuard.searchIndex = 0;
              nearestGuard.searchTimer = 18;
            }
          } else {
            // Flee away from threat
            setAlertState(world, enemy, 'suspicious', 'fleeing danger');
            const fleeAngle = angleBetweenXZ(spottedOp.pos.x, spottedOp.pos.z, enemy.pos.x, enemy.pos.z);
            const fx = clamp(enemy.pos.x + Math.cos(fleeAngle) * 8, 2, world.missionDef.mapWidth - 2);
            const fz = clamp(enemy.pos.z + Math.sin(fleeAngle) * 8, 2, world.missionDef.mapDepth - 2);
            requestEnemyPath(world, enemy, { x: fx, y: floorToY(enemy.floor), z: fz }, enemy.floor);
          }
        }
      } else if (heard && (heard.event.category === 'gunshot' || heard.event.category === 'explosion')) {
        setAlertState(world, enemy, 'suspicious', 'startled by loud noise');
      } else {
        enemy.suspicion = Math.max(0, enemy.suspicion - 12 * dt);
        if (enemy.suspicion < 15 && enemy.alertState !== 'unaware') {
          setAlertState(world, enemy, 'unaware', 'calm');
        }
      }
      if (enemy.pathIndex < enemy.path.length) {
        moveEnemyAlongPath(world, enemy, enemy.walkSpeed * 1.4, dt);
      } else {
        runPatrolBehavior(world, enemy, dt);
      }
      continue;
    }

    // 5. Update Continuous Suspicion & State Transitions (PRD 9.4 & 18.10)
    if (spottedOp) {
      const archetypeSpeed =
        enemy.archetype === 'elite_soldier' || enemy.archetype === 'sniper'
          ? 1.35
          : enemy.archetype === 'officer'
            ? 1.2
            : 1.0;
      const gain = bestVisScore * 88 * archetypeSpeed * (shouldRunVision ? dt * 2 : dt);
      enemy.suspicion = clamp(enemy.suspicion + gain, 0, 100);
      enemy.knownThreatPos = { ...spottedOp.pos };
      enemy.knownThreatFloor = spottedOp.floor;
      enemy.knownThreatExpiryTick = world.tick + 30 * 14;
      enemy.facing = rotateTowards(
        enemy.facing,
        angleBetweenXZ(enemy.pos.x, enemy.pos.z, spottedOp.pos.x, spottedOp.pos.z),
        8.5 * dt,
      );

      if (disguiseExposed && enemy.suspicion >= 75 && spottedOp.disguise) {
        spottedOp.disguise.compromised = true;
      }

      if (enemy.suspicion >= 92) {
        enemy.combatTargetId = spottedOp.id;
        setAlertState(world, enemy, 'combat', disguiseExposed ? 'saw through disguise' : 'hostile identified');
        shareProximityAlert(world, enemy, spottedOp.pos, spottedOp.floor, 'hostile sighted');
      } else if (enemy.suspicion >= 50 && enemy.alertState !== 'combat') {
        setAlertState(world, enemy, 'investigating', disguiseExposed ? 'questioning uniform' : 'movement spotted');
        enemy.investigatePos = { ...spottedOp.pos };
        enemy.investigateFloor = spottedOp.floor;
        enemy.investigateTimer = 8.0;
      } else if (enemy.suspicion >= 24 && enemy.alertState === 'unaware') {
        setAlertState(world, enemy, 'suspicious', 'glimpsed shadow');
      }
    } else if (heard) {
      const cat = heard.event.category;
      if (cat === 'explosion' || cat === 'gunshot') {
        enemy.suspicion = Math.max(enemy.suspicion, 82);
        if (enemy.alertState !== 'combat') {
          setAlertState(world, enemy, 'searching', `heard ${cat}`);
          enemy.knownThreatPos = { ...heard.approxPos };
          enemy.knownThreatFloor = heard.approxFloor;
          enemy.knownThreatExpiryTick = world.tick + 30 * 18;
          enemy.searchPoints = buildSearchPoints(world, heard.approxPos, heard.approxFloor);
          enemy.searchIndex = 0;
          enemy.searchTimer = 18;
        }
      } else if (cat === 'engine') {
        enemy.suspicion = clamp(Math.max(enemy.suspicion, 70), 0, 89);
        if (enemy.alertState !== 'combat') {
          setAlertState(world, enemy, 'investigating', 'heard an engine');
          enemy.investigatePos = { ...heard.approxPos };
          enemy.investigateFloor = heard.approxFloor;
          enemy.investigateTimer = 8;
          requestEnemyPath(world, enemy, heard.approxPos, heard.approxFloor);
        }
      } else if (cat === 'distraction' || cat === 'sabotage' || cat === 'gunshot_suppressed' || cat === 'impact' || cat === 'footstep') {
        const bump = cat === 'distraction' ? 46 : cat === 'sabotage' ? 54 : cat === 'impact' ? 50 : 36;
        enemy.suspicion = clamp(Math.max(enemy.suspicion + bump * heard.perceivedStrength, 48), 0, 89);
        if (enemy.alertState !== 'combat' && enemy.alertState !== 'searching') {
          setAlertState(world, enemy, 'investigating', `heard ${cat.replace('_', ' ')}`);
          enemy.investigatePos = { ...heard.approxPos };
          enemy.investigateFloor = heard.approxFloor;
          enemy.investigateTimer = 9.0;
          requestEnemyPath(world, enemy, heard.approxPos, heard.approxFloor);
        }
      }
    } else if (evidenceSeen) {
      enemy.suspicion = clamp(Math.max(enemy.suspicion, evidenceSeen.severity), 0, 90);
      if (evidenceSeen.severity >= 70) {
        setAlertState(world, enemy, 'searching', evidenceSeen.reason);
        enemy.knownThreatPos = { ...evidenceSeen.pos };
        enemy.knownThreatFloor = evidenceSeen.floor;
        enemy.knownThreatExpiryTick = world.tick + 30 * 22;
        enemy.searchPoints = buildSearchPoints(world, evidenceSeen.pos, evidenceSeen.floor);
        enemy.searchIndex = 0;
        enemy.searchTimer = 20;
        shareProximityAlert(world, enemy, evidenceSeen.pos, evidenceSeen.floor, evidenceSeen.reason);
      } else if (enemy.alertState === 'unaware' || enemy.alertState === 'suspicious') {
        setAlertState(world, enemy, 'investigating', evidenceSeen.reason);
        enemy.investigatePos = { ...evidenceSeen.pos };
        enemy.investigateFloor = evidenceSeen.floor;
        enemy.investigateTimer = 8.0;
        requestEnemyPath(world, enemy, evidenceSeen.pos, evidenceSeen.floor);
      }
    } else {
      // Natural suspicion decay when nothing suspicious is perceived
      const decayRate =
        enemy.alertState === 'combat'
          ? 6.0
          : enemy.alertState === 'searching'
            ? 4.2
            : enemy.alertState === 'investigating'
              ? 3.8
              : 10.0;
      enemy.suspicion = Math.max(0, enemy.suspicion - decayRate * dt);
    }

    // 6. Radio Escalation Logic for Radio Operators & Officers (PRD 10.4 & 18.11)
    if (
      enemy.canUseRadio &&
      (enemy.alertState === 'combat' || enemy.alertState === 'searching') &&
      !world.facilityAlarm &&
      enemy.radioCooldown <= 0
    ) {
      if (!isRadioJammedAt(world, enemy.pos)) {
        enemy.radioChannelTimer += dt;
        if (enemy.radioChannelTimer >= 2.8) {
          enemy.radioChannelTimer = 0;
          enemy.radioCooldown = 35.0;
          raiseFacilityAlarm(
            world,
            enemy,
            enemy.knownThreatPos ?? enemy.pos,
            enemy.knownThreatFloor ?? enemy.floor,
          );
        }
      } else {
        enemy.radioChannelTimer = 0;
      }
    } else {
      enemy.radioChannelTimer = 0;
    }

    // 7. Execute State Machine Behavior
    switch (enemy.alertState) {
      case 'combat': {
        const target = world.operatives.find((o) => o.id === enemy.combatTargetId);
        const canSeeTarget = Boolean(
          target &&
            target.alive &&
            !target.extracted &&
            evaluateEnemyVisionOfOperative(world, enemy, target).visible,
        );

        if (canSeeTarget && target) {
          enemy.knownThreatPos = { ...target.pos };
          enemy.knownThreatFloor = target.floor;
          enemy.knownThreatExpiryTick = world.tick + 30 * 10;

          const dist = dist2D(enemy.pos.x, enemy.pos.z, target.pos.x, target.pos.z);
          if (dist <= enemy.weapon.range) {
            fireEnemyWeaponAtOperative(world, enemy, target, rng);
          }

          // Combat repositioning: cover / flanking for elites & guards (PRD 10.6)
          if (enemy.archetype !== 'sniper' && enemy.flankTimer <= 0) {
            enemy.flankTimer = 3.8;
            if (dist > enemy.weapon.range * 0.85) {
              requestEnemyPath(world, enemy, target.pos, target.floor);
            } else if (!enemy.inCover || enemy.archetype === 'elite_soldier') {
              const sideAngle =
                angleBetweenXZ(enemy.pos.x, enemy.pos.z, target.pos.x, target.pos.z) +
                (rng.next() > 0.5 ? Math.PI * 0.45 : -Math.PI * 0.45);
              const fx = clamp(enemy.pos.x + Math.cos(sideAngle) * 3.8, 2, world.missionDef.mapWidth - 2);
              const fz = clamp(enemy.pos.z + Math.sin(sideAngle) * 3.8, 2, world.missionDef.mapDepth - 2);
              if (isPointWalkableOnFloor(world, fx, fz, enemy.floor, false, 0.45)) {
                requestEnemyPath(world, enemy, { x: fx, y: floorToY(enemy.floor), z: fz }, enemy.floor);
              }
            }
          }

          if (enemy.pathIndex < enemy.path.length) {
            moveEnemyAlongPath(world, enemy, enemy.runSpeed * 0.78, dt);
          }
        } else {
          // Lost visual contact -> move to LAST KNOWN position, never live player coordinates!
          if (enemy.knownThreatPos && world.tick < enemy.knownThreatExpiryTick) {
            if (enemy.pathIndex >= enemy.path.length) {
              requestEnemyPath(
                world,
                enemy,
                enemy.knownThreatPos,
                enemy.knownThreatFloor ?? enemy.floor,
              );
            }
            const arrived = moveEnemyAlongPath(world, enemy, enemy.runSpeed * 0.85, dt);
            if (arrived) {
              enemy.combatTargetId = null;
              setAlertState(world, enemy, 'searching', 'lost visual contact at last known position');
              enemy.searchPoints = buildSearchPoints(
                world,
                enemy.knownThreatPos,
                enemy.knownThreatFloor ?? enemy.floor,
              );
              enemy.searchIndex = 0;
              enemy.searchTimer = 16;
            }
          } else {
            enemy.combatTargetId = null;
            setAlertState(world, enemy, 'searching', 'target vanished');
            enemy.searchTimer = 12;
            enemy.searchPoints = buildSearchPoints(world, enemy.pos, enemy.floor);
            enemy.searchIndex = 0;
          }
        }
        break;
      }

      case 'searching': {
        enemy.searchTimer -= dt;
        if (enemy.searchTimer <= 0 || enemy.suspicion < 22) {
          setAlertState(world, enemy, 'unaware', 'sector clear — returning to patrol');
          enemy.path = [];
          enemy.pathIndex = 0;
          break;
        }
        if (enemy.searchPoints.length > 0) {
          const sp = enemy.searchPoints[enemy.searchIndex % enemy.searchPoints.length]!;
          if (enemy.pathIndex >= enemy.path.length) {
            const d = dist2D(enemy.pos.x, enemy.pos.z, sp.pos.x, sp.pos.z);
            if (d <= 0.9 && enemy.floor === sp.floor) {
              // Look around before next search point
              enemy.facing = rotateTowards(enemy.facing, enemy.facing + 1.4, 2.8 * dt);
              if (world.tick % 45 === 0) {
                enemy.searchIndex += 1;
              }
            } else {
              requestEnemyPath(world, enemy, sp.pos, sp.floor);
            }
          } else {
            moveEnemyAlongPath(world, enemy, enemy.walkSpeed * 1.25, dt);
          }
        }
        break;
      }

      case 'investigating': {
        enemy.investigateTimer -= dt;
        if (enemy.investigateTimer <= 0 || !enemy.investigatePos) {
          setAlertState(world, enemy, 'unaware', 'nothing found — resuming patrol');
          enemy.investigatePos = null;
          enemy.path = [];
          break;
        }
        const d = dist2D(enemy.pos.x, enemy.pos.z, enemy.investigatePos.x, enemy.investigatePos.z);
        if (d <= 1.2 && enemy.floor === (enemy.investigateFloor ?? enemy.floor)) {
          enemy.path = [];
          enemy.facing = rotateTowards(enemy.facing, enemy.facing + 1.2, 2.2 * dt);
        } else {
          if (enemy.pathIndex >= enemy.path.length) {
            requestEnemyPath(
              world,
              enemy,
              enemy.investigatePos,
              enemy.investigateFloor ?? enemy.floor,
            );
          }
          moveEnemyAlongPath(world, enemy, enemy.walkSpeed * 1.1, dt);
        }
        break;
      }

      case 'suspicious': {
        if (enemy.suspicion < 14) {
          setAlertState(world, enemy, 'unaware', 'false alarm');
        }
        break;
      }

      case 'unaware': {
        // Technicians check tripped generators/lights within 16m
        if (enemy.archetype === 'technician' && world.tick % 90 === 0) {
          const broken = world.interactables.find(
            (it) =>
              (it.type === 'generator' || it.type === 'light_switch') &&
              it.state === 'inactive' &&
              it.floor === enemy.floor &&
              dist2D(enemy.pos.x, enemy.pos.z, it.pos.x, it.pos.z) <= 16,
          );
          if (broken) {
            setAlertState(world, enemy, 'investigating', `inspecting ${broken.name}`);
            enemy.investigatePos = { ...broken.pos };
            enemy.investigateFloor = broken.floor;
            enemy.investigateTimer = 10;
            requestEnemyPath(world, enemy, broken.pos, broken.floor);
            break;
          }
        }

        runPatrolBehavior(world, enemy, dt);
        break;
      }
    }
  }
};

/** Stand time at a patrol post that has no authored pause. */
const PATROL_POST_HOLD_SEC = 1.2;

const patrolPostHoldSec = (waitSec: number | undefined): number =>
  typeof waitSec === 'number' && waitSec > 0 ? waitSec : PATROL_POST_HOLD_SEC;

/**
 * Sweep center while a sentry holds. Recomputed from the post and the next post
 * so the sine is not added onto the facing he already swept to. A one-post route
 * has no next leg, so the center is the facing he is already holding.
 */
const patrolHoldCenter = (enemy: EnemyState): number => {
  const post = enemy.patrolRoute[enemy.patrolIndex];
  if (post && enemy.patrolRoute.length > 1) {
    const next = enemy.patrolRoute[(enemy.patrolIndex + 1) % enemy.patrolRoute.length];
    if (next) return angleBetweenXZ(post.x, post.z, next.x, next.z);
  }
  return enemy.facing;
};

/** Face an authored look, or sweep around the next leg. No translation. */
const holdAtPatrolPost = (enemy: EnemyState, dt: number): void => {
  const wp = enemy.patrolRoute[enemy.patrolIndex];
  if (!wp) return;

  enemy.path = [];
  enemy.pathIndex = 0;

  if (typeof wp.lookFacing === 'number') {
    enemy.facing = rotateTowards(enemy.facing, wp.lookFacing, 3.6 * dt);
  } else {
    const center = patrolHoldCenter(enemy);
    const swept = center + Math.sin(enemy.patrolWaitTimer * 1.6) * 0.85;
    enemy.facing = rotateTowards(enemy.facing, swept, 2.4 * dt);
  }

  if (enemy.patrolRoute.length <= 1) return;

  enemy.patrolWaitTimer += dt;
  if (enemy.patrolWaitTimer >= patrolPostHoldSec(wp.waitSec)) {
    enemy.patrolWaitTimer = 0;
    enemy.patrolIndex = (enemy.patrolIndex + 1) % enemy.patrolRoute.length;
  }
};

const isDirectStepToPost = (
  enemy: EnemyState,
  x: number,
  z: number,
  floor: FloorId,
): boolean => {
  const node = enemy.path.length === 1 ? enemy.path[0] : undefined;
  if (!node || node.floor !== floor) return false;
  return Math.hypot(node.x - x, node.z - z) < 0.05;
};

const runPatrolBehavior = (world: WorldState, enemy: EnemyState, dt: number): void => {
  if (enemy.patrolRoute.length === 0) return;

  const wp = enemy.patrolRoute[enemy.patrolIndex];
  if (!wp) return;

  const onPostFloor = enemy.floor === wp.floor;
  const distToPost = dist2D(enemy.pos.x, enemy.pos.z, wp.x, wp.z);
  const pathActive = enemy.pathIndex < enemy.path.length;

  // Planted on the post, or already inside the pause. Do not take another path step.
  if (
    onPostFloor &&
    !pathActive &&
    (distToPost <= 0.08 || (enemy.patrolWaitTimer > 0 && distToPost <= 1.25))
  ) {
    holdAtPatrolPost(enemy, dt);
    return;
  }

  if (enemy.patrolWaitTimer > 0 && distToPost > 1.25) enemy.patrolWaitTimer = 0;

  if (!pathActive) {
    requestEnemyPath(world, enemy, { x: wp.x, y: floorToY(wp.floor), z: wp.z }, wp.floor);
    // Same nav cell yields an empty path. Step the last metre with the path clamp.
    if (enemy.path.length === 0 && onPostFloor && distToPost <= 1.25) {
      enemy.path = [{ x: wp.x, y: floorToY(wp.floor), z: wp.z, floor: wp.floor }];
      enemy.pathIndex = 0;
    }
  }

  const arrived = moveEnemyAlongPath(world, enemy, enemy.walkSpeed, dt);
  if (!arrived) return;

  const left = dist2D(enemy.pos.x, enemy.pos.z, wp.x, wp.z);
  if (enemy.floor !== wp.floor || left > 1.25) return;

  // Nav ended on a cell center short of the post. One clamped step finishes the arrival.
  if (left > 0.2 && !isDirectStepToPost(enemy, wp.x, wp.z, wp.floor)) {
    enemy.path = [{ x: wp.x, y: floorToY(wp.floor), z: wp.z, floor: wp.floor }];
    enemy.pathIndex = 0;
    return;
  }

  holdAtPatrolPost(enemy, dt);
};
