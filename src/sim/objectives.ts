import { ENEMY_TEMPLATES } from '../data/roster';
import { dist2D, floorToY, pointInRect } from './math';
import type {
  EnemyPlacementDef,
  EnemyState,
  ObjectiveState,
  WorldState,
} from './types';

export const instantiateEnemyFromDef = (
  def: EnemyPlacementDef,
  index: number,
): EnemyState => {
  const tpl = ENEMY_TEMPLATES[def.archetype];
  return {
    id: def.id,
    archetype: def.archetype,
    faction: def.faction,
    name: def.name,
    pos: { x: def.pos.x, y: floorToY(def.floor), z: def.pos.z },
    floor: def.floor,
    facing: def.facing,
    hp: tpl.maxHp,
    maxHp: tpl.maxHp,
    bodyState: 'alive',
    restrained: false,
    carriedByOperativeId: null,
    hiddenInId: null,
    recoveryTimer: 0,
    takedownMethod: null,
    suspicion: 0,
    alertState: 'unaware',
    alertReason: 'on patrol',
    lastTransitionTick: 0,
    patrolRoute: def.patrolRoute.map((p) => ({ ...p })),
    patrolIndex: 0,
    patrolWaitTimer: 0,
    climbTimer: 0,
    patrolForward: true,
    investigatePos: null,
    investigateFloor: null,
    investigateTimer: 0,
    searchPoints: [],
    searchIndex: 0,
    searchTimer: 0,
    knownThreatPos: null,
    knownThreatFloor: null,
    knownThreatExpiryTick: 0,
    combatTargetId: null,
    suppressedTimer: 0,
    weapon: { ...tpl.weapon },
    fireCooldown: 0,
    radioCooldown: 0,
    radioChannelTimer: 0,
    canUseRadio: tpl.canUseRadio,
    hasDog: tpl.hasDog,
    visionRange: tpl.visionRange,
    visionFov: tpl.visionFov,
    hearingMultiplier: tpl.hearingMultiplier,
    seesThroughDisguiseRange: tpl.seesThroughDisguiseRange,
    walkSpeed: tpl.walkSpeed,
    runSpeed: tpl.runSpeed,
    path: [],
    pathIndex: 0,
    lootAmmo: def.lootAmmo ?? 8,
    looted: false,
    keyIds: [...(def.keyIds ?? [])],
    intelId: def.intelId ?? null,
    distractedTimer: 0,
    distractedFacing: null,
    civilianBehavior: def.civilianBehavior,
    reportedIncident: false,
    inCover: false,
    flankTimer: 0,
    spottedByPlayer: Boolean(def.initiallySpotted),
    patrolRevealed: Boolean(def.patrolInitiallyRevealed),
    uncertainPos: def.uncertainOffset
      ? {
          x: def.pos.x + def.uncertainOffset.x,
          y: floorToY(def.floor),
          z: def.pos.z + def.uncertainOffset.z,
        }
      : null,
    walkCycle: 0,
    bleedingEvidenceCount: 0,
    perceptionOffset: index % 6,
  };
};

export const areAllNonExtractPrimaryObjectivesComplete = (world: WorldState): boolean =>
  world.objectives
    .filter((o) => o.kind === 'primary' && o.type !== 'extract')
    .every((o) => o.status === 'completed');

const evaluateObjectiveCondition = (world: WorldState, obj: ObjectiveState): boolean => {
  const cond = obj.condition;
  switch (cond.kind) {
    case 'interactable_state': {
      const matches = cond.entityIds.map((id) => {
        const it = world.interactables.find((x) => x.id === id);
        return Boolean(it && it.state === cond.requiredState);
      });
      return cond.requireAll === false ? matches.some(Boolean) : matches.every(Boolean);
    }
    case 'vehicle_state': {
      const matches = cond.entityIds.map((id) => {
        const v = world.vehicles.find((x) => x.id === id);
        return Boolean(v && v.state === cond.requiredState);
      });
      return cond.requireAll === false ? matches.some(Boolean) : matches.every(Boolean);
    }
    case 'enemy_neutralized': {
      return cond.enemyIds.every((id) => {
        const e = world.enemies.find((x) => x.id === id);
        if (!e) return true;
        return cond.allowNonLethal ? e.bodyState !== 'alive' : e.bodyState === 'dead';
      });
    }
    case 'no_alarms_triggered': {
      return world.stats.alarmsTriggered === 0 && areAllNonExtractPrimaryObjectivesComplete(world);
    }
    case 'extract_all_alive': {
      if (!areAllNonExtractPrimaryObjectivesComplete(world)) return false;
      const aliveOps = world.operatives.filter((o) => o.alive);
      if (aliveOps.length === 0) return false;
      const ex = world.missionDef.extractionPoint;
      return aliveOps.every(
        (o) =>
          o.extracted ||
          (o.floor === ex.floor && dist2D(o.pos.x, o.pos.z, ex.pos.x, ex.pos.z) <= ex.radius),
      );
    }
    case 'clock_reached':
      return world.firedBeatIds.includes(cond.beatId);
  }
};

const evaluateObjectiveImpossible = (world: WorldState, obj: ObjectiveState): string | null => {
  if (obj.status === 'completed' || obj.status === 'failed') return null;

  if (obj.condition.kind === 'interactable_state') {
    // If an objective requires rescuing a captive or looting intel, and that entity was destroyed -> impossible!
    if (obj.condition.requiredState !== 'destroyed') {
      const ruined = obj.condition.entityIds.some((id) => {
        const it = world.interactables.find((x) => x.id === id);
        return Boolean(it && it.state === 'destroyed');
      });
      if (ruined && obj.condition.requireAll !== false) {
        return `Critical objective "${obj.title}" became impossible (target destroyed).`;
      }
    }
  }

  if (obj.condition.kind === 'no_alarms_triggered' && world.stats.alarmsTriggered > 0) {
    obj.status = 'failed';
  }

  return null;
};

const fireTriggerActions = (world: WorldState, triggerIdx: number): void => {
  const trigger = world.triggers[triggerIdx];
  if (!trigger) return;
  trigger.fired = true;

  for (let i = 0; i < trigger.actions.length; i++) {
    const act = trigger.actions[i]!;
    switch (act.kind) {
      case 'unlock_objective': {
        const obj = world.objectives.find((o) => o.id === act.objectiveId);
        if (obj && obj.status === 'locked') {
          obj.status = 'active';
          obj.hiddenUntilUnlocked = false;
          world.events.push({
            type: 'objective',
            text: `NEW OBJECTIVE: ${obj.title}`,
          });
        }
        break;
      }
      case 'reveal_intel': {
        if (act.enemyIds) {
          for (const eId of act.enemyIds) {
            const e = world.enemies.find((x) => x.id === eId);
            if (e) {
              e.spottedByPlayer = true;
              e.uncertainPos = null;
            }
          }
        }
        if (act.patrolIds) {
          for (const pId of act.patrolIds) {
            const e = world.enemies.find((x) => x.id === pId);
            if (e) {
              e.patrolRevealed = true;
            }
          }
        }
        if (act.marker) {
          const exists = world.markers.some((m) => m.id === act.marker!.id);
          if (!exists) {
            world.markers.push({ ...act.marker });
          }
        }
        break;
      }
      case 'radio_message': {
        world.radioLog.push({
          id: `rad_${world.nextEntitySeq++}`,
          tick: world.tick,
          sender: act.sender,
          text: act.text,
          priority: act.priority,
        });
        world.events.push({ type: 'radio', text: `${act.sender}: ${act.text}` });
        break;
      }
      case 'spawn_reinforcements': {
        const group = world.reinforcements.find((g) => g.groupId === act.groupId);
        if (group && !group.spawned) {
          group.spawned = true;
          for (let eIdx = 0; eIdx < group.enemies.length; eIdx++) {
            const def = group.enemies[eIdx]!;
            const spawned = instantiateEnemyFromDef(def, world.enemies.length);
            spawned.suspicion = 78;
            spawned.alertState = 'searching';
            spawned.alertReason = 'reinforcement response';
            spawned.searchTimer = 28;
            world.enemies.push(spawned);
          }
          world.radioLog.push({
            id: `rad_${world.nextEntitySeq++}`,
            tick: world.tick,
            sender: 'OVERLORD',
            text: 'WARNING: Enemy garrison reinforcements have entered the perimeter!',
            priority: 'alert',
          });
          world.events.push({ type: 'radio' });
        }
        break;
      }
      case 'set_door_state': {
        for (const id of act.doorIds) {
          const door = world.doors.find((d) => d.id === id);
          if (!door || door.state === act.state) continue;
          door.state = act.state;
          world.events.push({ type: 'door', doorState: door.state, pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
        }
        break;
      }
      case 'fail_mission': {
        world.status = 'failed';
        world.failureReason = act.reason;
        break;
      }
    }
  }
};

const failMission = (world: WorldState, reason: string): void => {
  world.status = 'failed';
  world.failureReason = reason;
};

/** Historical fail states. A shot, a body on the chalk, a ruined pump, a dead civilian. */
const applyFailLaws = (world: WorldState): boolean => {
  const law = world.missionDef.failLaw;
  if (!law) return false;

  if (law.shot && world.events.some((event) => event.type === 'shot')) {
    failMission(world, law.shot.reason);
    return true;
  }

  if (law.bodyInRect) {
    for (const rect of law.bodyInRect) {
      const left = world.enemies.some((enemy) => {
        if (enemy.hiddenInId) return false;
        if (enemy.floor !== rect.floor) return false;
        const dead = rect.includeDead && enemy.bodyState === 'dead';
        const out = rect.includeUnconscious && enemy.bodyState === 'unconscious';
        if (!dead && !out) return false;
        return pointInRect(enemy.pos.x, enemy.pos.z, rect.x, rect.z, rect.w, rect.d);
      });
      if (left) {
        failMission(world, rect.reason);
        return true;
      }
    }
  }

  if (law.ruinedIds) {
    for (const ruined of law.ruinedIds) {
      const it = world.interactables.find((item) => item.id === ruined.id);
      if (it?.state === 'destroyed') {
        failMission(world, ruined.reason);
        return true;
      }
    }
  }

  if (law.civilianDeath) {
    const killed = world.enemies.some(
      (enemy) => (enemy.faction === 'civilian' || enemy.archetype === 'civilian') && enemy.bodyState === 'dead',
    );
    if (killed) {
      failMission(world, law.civilianDeath.reason);
      return true;
    }
  }

  return false;
};

/** The day's clock. Doors, flood, dawn, the barrier. Each beat fires once. */
const applyMissionClock = (world: WorldState): boolean => {
  const clock = world.missionDef.clock;
  if (!clock) return false;

  for (const beat of clock.beats) {
    if (world.firedBeatIds.includes(beat.id)) continue;
    if (world.simTimeSec < beat.atSec) continue;
    world.firedBeatIds.push(beat.id);

    if (beat.radio) {
      world.radioLog.push({
        id: `rad_${world.nextEntitySeq++}`,
        tick: world.tick,
        sender: beat.radio.sender,
        text: beat.radio.text,
        priority: beat.radio.priority,
      });
      world.events.push({ type: 'radio', text: `${beat.radio.sender}: ${beat.radio.text}` });
    }

    if (beat.doors) {
      for (const change of beat.doors) {
        const door = world.doors.find((item) => item.id === change.id);
        if (!door || door.state === change.state) continue;
        door.state = change.state;
        world.events.push({ type: 'door', pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
      }
    }

    if (beat.zoneSurface && beat.zoneSurface.length > 0) {
      let changed = false;
      for (const change of beat.zoneSurface) {
        const zone = world.floorZones.find((item) => item.id === change.zoneId);
        if (!zone || zone.surface === change.surface) continue;
        zone.surface = change.surface;
        changed = true;
      }
      if (changed) world.navEpoch += 1;
    }

    if (beat.failIfOccupied) {
      for (const rect of beat.failIfOccupied) {
        const occupied = world.operatives.some(
          (op) =>
            op.alive &&
            !op.extracted &&
            op.floor === rect.floor &&
            pointInRect(op.pos.x, op.pos.z, rect.x, rect.z, rect.w, rect.d),
        );
        if (occupied) {
          failMission(world, rect.reason);
          return true;
        }
      }
    }

    if (beat.failIfOpen) {
      for (const open of beat.failIfOpen) {
        const obj = world.objectives.find((item) => item.id === open.objectiveId);
        if (obj && obj.status !== 'completed') {
          failMission(world, open.reason);
          return true;
        }
      }
    }
  }

  return false;
};

export const updateMissionObjectivesAndTriggers = (
  world: WorldState,
  onCheckpointNeeded: (label: string) => void,
): void => {
  if (world.status !== 'active') return;

  // Check total squad wipe failure condition (PRD 11.3)
  const aliveCount = world.operatives.filter((o) => o.alive).length;
  if (aliveCount === 0) {
    world.status = 'failed';
    world.failureReason = 'All deployed operatives have been killed in action.';
    return;
  }

  if (applyFailLaws(world)) return;
  if (applyMissionClock(world)) return;

  // Cascade dependency unlocks and completion evaluation until fixed point
  let progressed = true;
  while (progressed) {
    progressed = false;

    for (let i = 0; i < world.objectives.length; i++) {
      const obj = world.objectives[i]!;
      if (obj.status === 'locked' && obj.dependencies.length > 0) {
        const depsMet = obj.dependencies.every((depId) => {
          const dep = world.objectives.find((o) => o.id === depId);
          return Boolean(dep && dep.status === 'completed');
        });
        if (depsMet) {
          obj.status = 'active';
          obj.hiddenUntilUnlocked = false;
          progressed = true;
          world.events.push({
            type: 'objective',
            text: `OBJECTIVE UNLOCKED: ${obj.title}`,
          });
        }
      }
    }

    for (let i = 0; i < world.objectives.length; i++) {
      const obj = world.objectives[i]!;
      if (obj.status !== 'active') continue;

      const impossibleReason = evaluateObjectiveImpossible(world, obj);
      if (impossibleReason) {
        obj.status = 'failed';
        if (obj.kind === 'primary') {
          world.status = 'failed';
          world.failureReason = impossibleReason;
          return;
        }
        continue;
      }

      if (evaluateObjectiveCondition(world, obj)) {
        obj.status = 'completed';
        progressed = true;
        world.events.push({
          type: 'objective',
          text: `OBJECTIVE COMPLETE: ${obj.title}`,
        });

        if (obj.kind === 'primary' && obj.type !== 'extract') {
          onCheckpointNeeded(`Completed: ${obj.title}`);
        }

        if (obj.type === 'extract') {
          for (let oIdx = 0; oIdx < world.operatives.length; oIdx++) {
            const op = world.operatives[oIdx];
            if (op && op.alive) op.extracted = true;
          }
          world.status = 'victory';
          return;
        }
      }
    }
  }

  // Evaluate mission triggers
  for (let i = 0; i < world.triggers.length; i++) {
    const trig = world.triggers[i]!;
    if (trig.fired && trig.once) continue;

    let shouldFire = false;
    switch (trig.event) {
      case 'objective_completed': {
        const obj = world.objectives.find((o) => o.id === trig.targetId);
        shouldFire = Boolean(obj && obj.status === 'completed');
        break;
      }
      case 'interactable_state': {
        const it = world.interactables.find((x) => x.id === trig.targetId);
        shouldFire = Boolean(it && it.state === trig.targetState);
        break;
      }
      case 'alarm_raised': {
        shouldFire = world.facilityAlarm && world.stats.alarmsTriggered >= (trig.minAlarms ?? 1);
        break;
      }
      case 'zone_entered': {
        if (trig.zoneRect) {
          const z = trig.zoneRect;
          shouldFire = world.operatives.some(
            (o) =>
              o.alive &&
              !o.extracted &&
              o.floor === z.floor &&
              pointInRect(o.pos.x, o.pos.z, z.x, z.z, z.w, z.d),
          );
        }
        break;
      }
    }

    if (shouldFire) {
      fireTriggerActions(world, i);
      if (world.status !== 'active') return;
    }
  }
};
