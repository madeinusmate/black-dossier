import { fieldKitFor, getOperativeProfile } from '../data/roster';
import { completeActiveAction } from './abilities';
import { finishBodyAction } from './bodyActions';
import { DIVE_OXYGEN_SEC } from './boat';
import { recalculateZoneLighting } from './collision';
import { updateOverwatchAndCombatTimers } from './combat';
import { updateEnemyAI } from './enemyAi';
import { updateEvidenceAndBodies } from './evidence';
import { angleBetweenXZ, dist2D, floorToY } from './math';
import { computeGroupDestinationOffsets } from './navigation';
import { instantiateEnemyFromDef, updateMissionObjectivesAndTriggers } from './objectives';
import { assignDropZones, getDropZones, type SquadDeploySpec } from './deployment';
import { createRng } from './rng';
import { updateOperatives } from './squad';
import {
  SIM_FIXED_DT,
  type AlertState,
  type CheckpointSnapshot,
  type DiagnosticsSnapshot,
  type MissionDefinition,
  type OperativeState,
  type WorldState,
} from './types';

export type { SquadDeploySpec } from './deployment';

export const createOperativeState = (
  spec: SquadDeploySpec,
  slotIndex: number,
  spawnX: number,
  spawnZ: number,
  spawnFloor: 0 | 1 | 2,
): OperativeState => {
  const profile = getOperativeProfile(spec.role);
  const { gadgets, abilityIds, abilityCharges } = fieldKitFor(profile, spec.gadgets);
  const abilityCooldowns = Object.fromEntries(abilityIds.map((abilityId) => [abilityId, 0]));

  const reserveBonus = gadgets.ammo_pouch > 0 ? profile.weapon.clipSize * 2 : 0;

  return {
    id: `op_${slotIndex + 1}_${spec.role}`,
    slotIndex,
    role: spec.role,
    codename: profile.codename,
    fullName: profile.fullName,
    pos: { x: spawnX, y: floorToY(spawnFloor), z: spawnZ },
    floor: spawnFloor,
    facing: 0,
    hp: profile.maxHp,
    maxHp: profile.maxHp,
    bleeding: false,
    stance: 'standing',
    moveMode: 'walk',
    alive: true,
    extracted: false,
    weapon: { ...profile.weapon },
    clipAmmo: profile.weapon.clipSize,
    reserveAmmo: profile.startingReserveAmmo + reserveBonus,
    reloadingTimer: 0,
    fireCooldown: 0,
    gadgets,
    abilityCharges,
    abilityCooldowns,
    disguise: null,
    carryingBodyId: null,
    overwatch: null,
    activeAction: null,
    drivingVehicleId: null,
    divingKitEquipped: false,
    oxygen: DIVE_OXYGEN_SEC,
    hypoxiaSec: 0,
    climbTimer: 0,
    aboardBoatId: null,
    path: [],
    pathIndex: 0,
    targetPos: null,
    targetFloor: null,
    pendingCommand: null,
    selected: slotIndex === 0,
    inWater: false,
    inShadow: false,
    inCover: false,
    lastFeedback: null,
    feedbackTimer: 0,
    footprintAccum: 0,
    walkCycle: 0,
  };
};

export const createWorldFromMission = (
  mission: MissionDefinition,
  squad: SquadDeploySpec[],
  seed = 195205,
): WorldState => {
  const effectiveSquad =
    squad.length > 0
      ? squad.slice(0, mission.maxSquadSize)
      : mission.recommendedRoles.slice(0, mission.maxSquadSize).map((role) => ({ role }));

  // Each drop zone gets its own loose cluster of the operatives assigned to it
  const zones = assignDropZones(mission, effectiveSquad);
  const placedInZone = new Map<string, number>();
  const operatives = effectiveSquad.map((spec, idx) => {
    const zone = zones[idx]!;
    const nth = placedInZone.get(zone.id) ?? 0;
    placedInZone.set(zone.id, nth + 1);
    const team = zones.filter((z) => z.id === zone.id).length;
    const off = computeGroupDestinationOffsets(team, 1.3)[nth]!;
    const op = createOperativeState(spec, idx, zone.pos.x + off.dx, zone.pos.z + off.dz, zone.floor);
    op.facing = zone.facing;
    op.dropCode = zone.code;
    return op;
  });
  const usedZones = getDropZones(mission).filter((z) => zones.some((u) => u.id === z.id));
  const split = usedZones.length > 1;
  const teamNames = (zoneId: string): string =>
    operatives.filter((_, i) => zones[i]!.id === zoneId).map((o) => o.codename).join(', ');

  const enemies = mission.enemies.map((def, idx) => instantiateEnemyFromDef(def, idx));

  const intelInteractables = mission.interactables.filter(
    (it) => it.type === 'intel_doc' || it.type === 'cargo_crate' || it.type === 'evidence_files',
  ).length;
  const enemyIntelCount = mission.enemies.filter((e) => Boolean(e.intelId)).length;

  const world: WorldState = {
    missionId: mission.id,
    missionDef: mission,
    tick: 0,
    simTimeSec: 0,
    firedBeatIds: [],
    navEpoch: 0,
    rngState: seed >>> 0,
    status: 'active',
    failureReason: null,
    facilityAlarm: false,
    alarmTimer: 0,
    lockdownLevel: 0,
    radioDisabled: false,
    radioJammedTimer: 0,
    radioJamCenter: null,
    radioJamRadius: 24,
    operatives,
    enemies,
    floorZones: mission.floorZones.map((z) => ({ ...z, currentLighting: z.baseLighting })),
    walls: mission.walls.map((w) => ({ ...w })),
    doors: mission.doors.map((d) => ({ ...d })),
    lights: mission.lights.map((l) => ({ ...l, pos: { ...l.pos } })),
    interactables: mission.interactables.map((it) => ({
      ...it,
      pos: { ...it.pos },
      hiddenBodyIds: [...it.hiddenBodyIds],
      linkedIds: it.linkedIds ? [...it.linkedIds] : undefined,
      intelReveals: it.intelReveals ? [...it.intelReveals] : undefined,
    })),
    vehicles: mission.vehicles.map((v) => ({
      ...v,
      pos: { ...v.pos },
      patrolRoute: v.patrolRoute.map((p) => ({ ...p })),
    })),
    hazards: mission.hazards.map((h) => ({ ...h, pos: { ...h.pos } })),
    evidence: [],
    sounds: [],
    remoteDevices: [],
    smokeClouds: [],
    thrown: [],
    projectiles: [],
    explosions: [],
    objectives: mission.objectives.map((o) => ({
      ...o,
      dependencies: [...o.dependencies],
      targetPos: o.targetPos ? { ...o.targetPos } : undefined,
    })),
    triggers: mission.triggers.map((t) => ({ ...t })),
    reinforcements: mission.reinforcements.map((r) => ({
      ...r,
      spawned: false,
      enemies: r.enemies.map((e) => ({ ...e, pos: { ...e.pos }, patrolRoute: e.patrolRoute.map((p) => ({ ...p })) })),
    })),
    markers: [
      ...mission.initialMarkers.map((m) => ({ ...m, pos: { ...m.pos } })),
      ...(split
        ? usedZones.map((z) => ({
            id: `mk_dz_${z.id}`,
            type: 'insertion' as const,
            label: `${z.code} · ${z.label}`,
            pos: { ...z.pos },
            floor: z.floor,
            confirmed: true,
          }))
        : []),
    ],
    radioLog: [
      {
        id: 'rad_init',
        tick: 0,
        sender: 'OVERLORD',
        text: split
          ? `Teams are down at ${mission.location}, in separate drop zones: ${usedZones.map((z) => `${z.code} ${z.label} (${teamNames(z.id)})`).join('; ')}. Hold radio silence and watch the patrols before anyone moves.`
          : `Insertion confirmed at ${mission.location}. Maintain radio silence and observe enemy patrols before moving.`,
        priority: 'info',
      },
    ],
    syncPlan: null,
    controlGroups: {},
    stats: {
      detections: 0,
      alarmsTriggered: 0,
      enemiesKilled: 0,
      enemiesKnockedOut: 0,
      intelRecoveredIds: [],
      intelTotal: Math.max(1, intelInteractables + enemyIntelCount),
      shotsFired: 0,
      shotsHit: 0,
    },
    events: [],
    checkpoint: null,
    lastStepMs: 0,
    pathRequestsThisTick: 0,
    visionChecksThisTick: 0,
    nextEntitySeq: 1,
  };

  recalculateZoneLighting(world);
  world.checkpoint = createCheckpoint(world, 'Mission Insertion');
  return world;
};

const cloneControlGroups = (groups: Record<number, string[]> | undefined): Record<number, string[]> => {
  const cloned: Record<number, string[]> = {};
  if (!groups) return cloned;
  for (const key of Object.keys(groups)) {
    const memberIds = groups[Number(key)];
    if (!memberIds) continue;
    cloned[Number(key)] = [...memberIds];
  }
  return cloned;
};

const clearOrphanSyncPaths = (world: WorldState): void => {
  for (const operative of world.operatives) {
    const followingOrder = operative.pendingCommand !== null;
    const ridingBoat = operative.aboardBoatId !== null;
    const pathRemains = operative.pathIndex < operative.path.length;
    if (followingOrder || ridingBoat || !pathRemains) continue;
    operative.path = [];
    operative.pathIndex = 0;
    operative.targetPos = null;
    operative.targetFloor = null;
  }
};

export const createCheckpoint = (world: WorldState, label: string): CheckpointSnapshot => {
  const payload = {
    tick: world.tick,
    simTimeSec: world.simTimeSec,
    firedBeatIds: world.firedBeatIds,
    navEpoch: world.navEpoch,
    rngState: world.rngState,
    status: world.status,
    failureReason: world.failureReason,
    facilityAlarm: world.facilityAlarm,
    alarmTimer: world.alarmTimer,
    lockdownLevel: world.lockdownLevel,
    radioDisabled: world.radioDisabled,
    radioJammedTimer: world.radioJammedTimer,
    radioJamCenter: world.radioJamCenter,
    operatives: world.operatives,
    enemies: world.enemies,
    floorZones: world.floorZones,
    walls: world.walls,
    doors: world.doors,
    lights: world.lights,
    interactables: world.interactables,
    vehicles: world.vehicles,
    hazards: world.hazards,
    evidence: world.evidence,
    remoteDevices: world.remoteDevices,
    objectives: world.objectives,
    triggers: world.triggers,
    reinforcements: world.reinforcements,
    markers: world.markers,
    radioLog: world.radioLog,
    syncPlan: world.syncPlan ? (JSON.parse(JSON.stringify(world.syncPlan)) as WorldState['syncPlan']) : null,
    controlGroups: cloneControlGroups(world.controlGroups),
    stats: world.stats,
    nextEntitySeq: world.nextEntitySeq,
  };
  return {
    schemaVersion: 1,
    savedAtTick: world.tick,
    label,
    data: JSON.stringify(payload),
  };
};

export const restoreCheckpoint = (world: WorldState): boolean => {
  if (!world.checkpoint) return false;
  try {
    const parsed = JSON.parse(world.checkpoint.data) as Partial<WorldState>;
    world.tick = parsed.tick ?? 0;
    world.simTimeSec = parsed.simTimeSec ?? 0;
    world.firedBeatIds = parsed.firedBeatIds ?? [];
    world.navEpoch = (parsed.navEpoch ?? 0) + 1;
    world.rngState = parsed.rngState ?? 195205;
    world.status = 'active';
    world.failureReason = null;
    world.facilityAlarm = Boolean(parsed.facilityAlarm);
    world.alarmTimer = parsed.alarmTimer ?? 0;
    world.lockdownLevel = parsed.lockdownLevel ?? 0;
    world.radioDisabled = Boolean(parsed.radioDisabled);
    world.radioJammedTimer = parsed.radioJammedTimer ?? 0;
    world.radioJamCenter = parsed.radioJamCenter ?? null;
    if (parsed.operatives) world.operatives = parsed.operatives;
    if (parsed.enemies) world.enemies = parsed.enemies;
    if (parsed.floorZones) world.floorZones = parsed.floorZones;
    if (parsed.walls) world.walls = parsed.walls;
    if (parsed.doors) world.doors = parsed.doors;
    if (parsed.lights) world.lights = parsed.lights;
    if (parsed.interactables) world.interactables = parsed.interactables;
    if (parsed.vehicles) world.vehicles = parsed.vehicles;
    if (parsed.hazards) world.hazards = parsed.hazards;
    if (parsed.evidence) world.evidence = parsed.evidence;
    if (parsed.remoteDevices) world.remoteDevices = parsed.remoteDevices;
    if (parsed.objectives) world.objectives = parsed.objectives;
    if (parsed.triggers) world.triggers = parsed.triggers;
    if (parsed.reinforcements) world.reinforcements = parsed.reinforcements;
    if (parsed.markers) world.markers = parsed.markers;
    if (parsed.radioLog) world.radioLog = parsed.radioLog;
    if (parsed.stats) world.stats = parsed.stats;
    if (parsed.nextEntitySeq) world.nextEntitySeq = parsed.nextEntitySeq;
    world.controlGroups = cloneControlGroups(parsed.controlGroups);
    world.syncPlan = parsed.syncPlan ? (JSON.parse(JSON.stringify(parsed.syncPlan)) as WorldState['syncPlan']) : null;
    world.sounds = [];
    world.smokeClouds = [];
    world.thrown = [];
    world.projectiles = [];
    world.explosions = [];
    if (!world.syncPlan) clearOrphanSyncPaths(world);
    world.events = [{ type: 'checkpoint', text: `Restored checkpoint: ${world.checkpoint.label}` }];
    recalculateZoneLighting(world);
    return true;
  } catch {
    return false;
  }
};

const updateRemoteDevicesAndSpotters = (world: WorldState, dt: number): void => {
  // Remote cameras and motion sensors reveal enemies continuously
  for (let i = 0; i < world.remoteDevices.length; i++) {
    const dev = world.remoteDevices[i];
    if (!dev || !dev.active) continue;
    dev.pingTimer += dt;
    for (let eIdx = 0; eIdx < world.enemies.length; eIdx++) {
      const enemy = world.enemies[eIdx];
      if (!enemy || enemy.bodyState === 'dead') continue;
      const d = dist2D(dev.pos.x, dev.pos.z, enemy.pos.x, enemy.pos.z);
      if (d <= dev.radius) {
        enemy.spottedByPlayer = true;
        enemy.uncertainPos = null;
        if (dev.type === 'camera') {
          enemy.patrolRevealed = true;
        }
      }
    }
  }

  // Operatives automatically spot enemies within direct sight range (16m)
  if (world.tick % 10 === 0) {
    for (let oIdx = 0; oIdx < world.operatives.length; oIdx++) {
      const op = world.operatives[oIdx];
      if (!op || !op.alive || op.extracted) continue;
      for (let eIdx = 0; eIdx < world.enemies.length; eIdx++) {
        const enemy = world.enemies[eIdx];
        if (!enemy || enemy.bodyState === 'dead') continue;
        if (dist2D(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z) <= 16.5) {
          enemy.spottedByPlayer = true;
          enemy.uncertainPos = null;
        }
      }
    }
  }
};

const updatePatrollingVehicles = (world: WorldState, dt: number): void => {
  for (let i = 0; i < world.vehicles.length; i++) {
    const v = world.vehicles[i];
    if (!v || v.state !== 'patrolling' || v.patrolRoute.length < 2) continue;
    const wp = v.patrolRoute[v.patrolIndex % v.patrolRoute.length]!;
    const d = dist2D(v.pos.x, v.pos.z, wp.x, wp.z);
    if (d <= 0.6) {
      v.patrolIndex = (v.patrolIndex + 1) % v.patrolRoute.length;
    } else {
      const speed = v.type === 'patrol_boat' ? 3.2 : 4.2;
      const ang = angleBetweenXZ(v.pos.x, v.pos.z, wp.x, wp.z);
      v.facing = ang;
      v.pos.x += Math.cos(ang) * speed * dt;
      v.pos.z += Math.sin(ang) * speed * dt;
    }
  }
};

export const stepWorld = (world: WorldState, dt = SIM_FIXED_DT): void => {
  if (world.status !== 'active') return;

  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  world.tick += 1;
  world.simTimeSec += dt;
  world.pathRequestsThisTick = 0;
  world.visionChecksThisTick = 0;
  world.events = [];

  const rng = createRng(world.rngState);

  // Decay sound visual rings (keep sounds alive for current tick + visual fade)
  for (let i = world.sounds.length - 1; i >= 0; i--) {
    const s = world.sounds[i]!;
    s.ttl -= dt;
    if (s.ttl <= 0) world.sounds.splice(i, 1);
  }

  // Update operative movement, actions, commands
  updateOperatives(world, dt, rng);

  // Finish any completed active actions authoritatively in simulation
  for (let i = 0; i < world.operatives.length; i++) {
    const op = world.operatives[i];
    if (op && op.alive && op.activeAction && op.activeAction.elapsed >= op.activeAction.duration) {
      if (op.activeAction.bodyOrder) finishBodyAction(world, op);
      else completeActiveAction(world, op, rng);
    }
  }

  // Update combat timers, reloads, overwatch, planted explosives, hazards
  updateOverwatchAndCombatTimers(world, dt, rng);

  // Update evidence decay and unconscious body recovery
  updateEvidenceAndBodies(world, dt);

  // Update patrolling vehicles
  updatePatrollingVehicles(world, dt);

  // Update remote recon devices & spotting
  updateRemoteDevicesAndSpotters(world, dt);

  // Update enemy AI
  updateEnemyAI(world, dt, rng);

  // Update objective graph, triggers, checkpoints, win/fail
  updateMissionObjectivesAndTriggers(world, (label) => {
    world.checkpoint = createCheckpoint(world, label);
    world.events.push({ type: 'checkpoint', text: `CHECKPOINT SAVED: ${label}` });
  });

  world.rngState = rng.getState();
  world.lastStepMs = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
};

export const getHighestAlertState = (world: WorldState): AlertState => {
  const rank: Record<AlertState, number> = {
    unaware: 0,
    suspicious: 1,
    investigating: 2,
    searching: 3,
    combat: 4,
  };
  let best: AlertState = world.facilityAlarm ? 'searching' : 'unaware';
  for (let i = 0; i < world.enemies.length; i++) {
    const e = world.enemies[i];
    if (!e || e.bodyState !== 'alive' || e.archetype === 'civilian') continue;
    if (rank[e.alertState] > rank[best]) {
      best = e.alertState;
    }
  }
  return best;
};

export const getDiagnostics = (world: WorldState): DiagnosticsSnapshot => ({
  tick: world.tick,
  simTimeSec: world.simTimeSec,
  lastStepMs: world.lastStepMs,
  operativeCount: world.operatives.filter((o) => o.alive).length,
  enemyCount: world.enemies.filter((e) => e.bodyState === 'alive').length,
  activeAlertState: getHighestAlertState(world),
  facilityAlarm: world.facilityAlarm,
  alarmTimer: world.alarmTimer,
  radioJammedTimer: world.radioJammedTimer,
  pathRequestsThisTick: world.pathRequestsThisTick,
  visionChecksThisTick: world.visionChecksThisTick,
  evidenceCount: world.evidence.length,
  soundEventCount: world.sounds.length,
});
