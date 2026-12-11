import { ABILITIES, getOperativeProfile } from '../data/roster';
import { launchInflatableBoat, marineHasBoat } from './boat';
import { recalculateZoneLighting } from './collision';
import { fireOperativeWeaponAtEnemy } from './combat';
import { applyTakedownToEnemy, spawnEvidence } from './evidence';
import { angleBetweenXZ, dist2D, floorToY } from './math';
import type { SeededRng } from './rng';
import { emitSoundEvent } from './sound';
import { hasLineOfSight } from './vision';
import type {
  AbilityDef,
  FloorId,
  OperativeState,
  Vec3,
  WorldState,
} from './types';

export interface AbilityValidationResult {
  valid: boolean;
  reason: string;
  ability?: AbilityDef;
}

export const setOperativeFeedback = (op: OperativeState, text: string): void => {
  op.lastFeedback = text;
  op.feedbackTimer = 3.0;
};

export const validateAbility = (
  world: WorldState,
  op: OperativeState,
  abilityId: string,
  targetEntityId?: string,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): AbilityValidationResult => {
  if (!op.alive || op.extracted) {
    return { valid: false, reason: 'Operative is not active in mission' };
  }

  const ability = ABILITIES[abilityId];
  if (!ability) {
    return { valid: false, reason: `Unknown ability: ${abilityId}` };
  }

  const profile = getOperativeProfile(op.role);
  if (ability.role !== 'all' && ability.role !== op.role) {
    return { valid: false, reason: `${op.codename} does not have specialist training for ${ability.name}` };
  }
  if (!profile.abilityIds.includes(abilityId) && ability.role !== 'all') {
    return { valid: false, reason: `${ability.name} not equipped on ${op.codename}` };
  }

  const cd = op.abilityCooldowns[abilityId] ?? 0;
  if (cd > 0) {
    return { valid: false, reason: `${ability.name} on cooldown (${cd.toFixed(1)}s)` };
  }

  if (ability.defaultCharges !== null && abilityId !== 'deploy_boat') {
    const charges = op.abilityCharges[abilityId] ?? 0;
    if (charges <= 0) {
      return { valid: false, reason: `No charges left for ${ability.name} — resupply at crate` };
    }
  }

  // Target-specific validation
  if (abilityId === 'social_distract' && (!op.disguise || op.disguise.compromised)) {
    return { valid: false, reason: 'Requires an active uncompromised disguise' };
  }

  if (abilityId === 'use_diving_kit' && op.divingKitEquipped && op.inWater) {
    return { valid: false, reason: 'Leave the water before stowing the rebreather' };
  }

  if (abilityId === 'deploy_boat') {
    if (!targetPos) return { valid: false, reason: 'Choose a spot on the water' };
    if (op.carryingBodyId) return { valid: false, reason: 'Put the body down before launching the boat' };
    if ((op.abilityCharges.deploy_boat ?? 0) <= 0 || marineHasBoat(world, op)) {
      return {
        valid: false,
        reason: marineHasBoat(world, op)
          ? 'The boat is already in the water. Click it to deflate it.'
          : 'No inflatable left — resupply at a crate',
      };
    }
    return { valid: true, reason: 'Ready', ability };
  }

  if (ability.targetKind === 'enemy') {
    const enemy = world.enemies.find((e) => e.id === targetEntityId);
    if (!enemy || enemy.bodyState !== 'alive') {
      return { valid: false, reason: 'Requires an active enemy target' };
    }
    if (enemy.floor !== op.floor && abilityId !== 'harpoon_shot') {
      return { valid: false, reason: 'Target must be on the same floor' };
    }
    const d = dist2D(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z);
    if (d > ability.range + 0.35) {
      return { valid: false, reason: `Target out of range (${d.toFixed(1)}m / ${ability.range}m)` };
    }
    if (ability.requiresLineOfSight) {
      const los = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor, false);
      if (!los.clear) {
        return { valid: false, reason: `Line of sight blocked (${los.blockedBy})` };
      }
    }
  } else if (ability.targetKind === 'ally') {
    const ally = world.operatives.find((o) => o.id === (targetEntityId ?? op.id));
    if (!ally) {
      return { valid: false, reason: 'No ally selected' };
    }
    if (!ally.alive) {
      // PRD 7.2 & 11.2: Medic CANNOT revive dead operatives
      return { valid: false, reason: 'Cannot revive a killed operative' };
    }
    if (ally.hp >= ally.maxHp && !ally.bleeding) {
      return { valid: false, reason: `${ally.codename} is already at full health` };
    }
    const d = dist2D(op.pos.x, op.pos.z, ally.pos.x, ally.pos.z);
    if (ally.floor !== op.floor || d > ability.range + 0.35) {
      return { valid: false, reason: 'Move closer to treat wounded operative' };
    }
  } else if (ability.targetKind === 'door') {
    const door = world.doors.find((dr) => dr.id === targetEntityId);
    if (!door) return { valid: false, reason: 'Select a locked door' };
    if (door.state !== 'locked') return { valid: false, reason: 'Door is not locked' };
    const d = dist2D(op.pos.x, op.pos.z, door.x, door.z);
    if (door.floor !== op.floor || d > ability.range + 0.5) {
      return { valid: false, reason: 'Move closer to door to lockpick' };
    }
  } else if (ability.targetKind === 'interactable') {
    const inter = world.interactables.find((it) => it.id === targetEntityId);
    if (!inter) return { valid: false, reason: 'No valid target object' };
    if (abilityId === 'cut_wire' && inter.type !== 'wire_fence') {
      return { valid: false, reason: 'Wire cutters only work on perimeter wire fences' };
    }
    if ((abilityId === 'plant_c4' || abilityId === 'water_charge') &&
      inter.state === 'destroyed'
    ) {
      return { valid: false, reason: 'Target is already destroyed' };
    }
    const d = dist2D(op.pos.x, op.pos.z, inter.pos.x, inter.pos.z);
    if (inter.floor !== op.floor || d > ability.range + inter.radius) {
      return { valid: false, reason: 'Move closer to target' };
    }
  } else if (ability.targetKind === 'ground') {
    if (!targetPos) return { valid: false, reason: 'Choose a target location' };
    const d = dist2D(op.pos.x, op.pos.z, targetPos.x, targetPos.z);
    if (d > ability.range + 0.5) {
      return { valid: false, reason: `Location out of range (${d.toFixed(1)}m / ${ability.range}m)` };
    }
    if (targetFloor !== undefined && ability.requiresLineOfSight) {
      const los = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, targetPos.x, targetPos.z, targetFloor, false);
      if (!los.clear) return { valid: false, reason: `Blocked by ${los.blockedBy}` };
    }
  }

  return { valid: true, reason: 'Ready', ability };
};

export const beginAbilityExecution = (
  world: WorldState,
  op: OperativeState,
  abilityId: string,
  targetEntityId?: string,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): boolean => {
  const check = validateAbility(world, op, abilityId, targetEntityId, targetPos, targetFloor);
  if (!check.valid || !check.ability) {
    setOperativeFeedback(op, check.reason);
    world.events.push({ type: 'feedback', entityId: op.id, text: `${op.codename}: ${check.reason}` });
    return false;
  }

  op.path = [];
  op.pathIndex = 0;
  op.activeAction = {
    abilityId,
    label: check.ability.name,
    targetEntityId: targetEntityId ?? null,
    targetPos: targetPos ? { ...targetPos } : null,
    targetFloor: targetFloor ?? op.floor,
    elapsed: 0,
    duration: check.ability.duration,
    interruptible: true,
  };

  if (targetPos) {
    op.facing = angleBetweenXZ(op.pos.x, op.pos.z, targetPos.x, targetPos.z);
  }
  return true;
};

export const completeActiveAction = (
  world: WorldState,
  op: OperativeState,
  rng: SeededRng,
): void => {
  const act = op.activeAction;
  if (!act) return;
  op.activeAction = null;

  const ability = ABILITIES[act.abilityId];
  if (!ability) return;

  // Deduct charge & start cooldown
  op.abilityCooldowns[act.abilityId] = ability.cooldown;
  if (ability.defaultCharges !== null) {
    op.abilityCharges[act.abilityId] = Math.max(0, (op.abilityCharges[act.abilityId] ?? 0) - 1);
  }

  if (ability.noiseRadius > 0 && act.abilityId !== 'throw_lure' && act.abilityId !== 'distraction_shot') {
    emitSoundEvent(world, op.id, 'player', ability.soundCategory, op.pos, op.floor, ability.noiseRadius, 0.85);
  }

  world.events.push({
    type: 'ability',
    pos: op.pos,
    floor: op.floor,
    entityId: op.id,
    text: `${op.codename} executed ${ability.name}`,
  });

  switch (act.abilityId) {
    case 'takedown_nonlethal': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        applyTakedownToEnemy(world, enemy, 'choke');
        setOperativeFeedback(op, `Subdued ${enemy.name}`);
      }
      break;
    }

    case 'takedown_lethal': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        applyTakedownToEnemy(world, enemy, 'lethal');
        if (op.disguise) op.disguise.compromised = true;
        setOperativeFeedback(op, `Eliminated ${enemy.name}`);
      }
      break;
    }

    case 'chloroform_takedown':
    case 'medic_sedative': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        applyTakedownToEnemy(world, enemy, 'sedative');
        setOperativeFeedback(op, `Sedated ${enemy.name}`);
      }
      break;
    }

    case 'throw_lure': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        emitSoundEvent(world, op.id, 'player', 'distraction', act.targetPos, fl, ability.noiseRadius, 1.0);
        setOperativeFeedback(op, 'Decoy lure thrown');
      }
      break;
    }

    case 'deploy_smoke': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.smokeClouds.push({
          id: `smk_${world.nextEntitySeq++}`,
          pos: { x: act.targetPos.x, y: floorToY(fl), z: act.targetPos.z },
          floor: fl,
          radius: 3.6,
          ttl: 14.0,
        });
        emitSoundEvent(world, op.id, 'player', 'distraction', act.targetPos, fl, 6.0, 0.7);
        setOperativeFeedback(op, 'Smoke screen deployed');
      }
      break;
    }

    case 'harpoon_shot': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        world.projectiles.push({
          id: `proj_${world.nextEntitySeq++}`,
          from: { x: op.pos.x, y: floorToY(op.floor) + 1.2, z: op.pos.z },
          to: { x: enemy.pos.x, y: floorToY(enemy.floor) + 1.1, z: enemy.pos.z },
          color: '#38bdf8',
          ttl: 0.22,
          maxTtl: 0.22,
          hit: true,
        });
        applyTakedownToEnemy(world, enemy, 'lethal');
        setOperativeFeedback(op, `Harpoon hit ${enemy.name}`);
      }
      break;
    }

    case 'sniper_overwatch': {
      if (act.targetPos) {
        const facing = angleBetweenXZ(op.pos.x, op.pos.z, act.targetPos.x, act.targetPos.z);
        op.facing = facing;
        op.overwatch = {
          facing,
          coneHalfAngle: (24 * Math.PI) / 180,
          range: op.weapon.range,
        };
        setOperativeFeedback(op, 'Overwatch sector armed');
      }
      break;
    }

    case 'distraction_shot': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.projectiles.push({
          id: `proj_${world.nextEntitySeq++}`,
          from: { x: op.pos.x, y: floorToY(op.floor) + 1.3, z: op.pos.z },
          to: { x: act.targetPos.x, y: floorToY(fl) + 0.5, z: act.targetPos.z },
          color: '#fbbf24',
          ttl: 0.16,
          maxTtl: 0.16,
          hit: false,
        });
        emitSoundEvent(world, op.id, 'player', 'distraction', act.targetPos, fl, 16.0, 1.1);
        setOperativeFeedback(op, 'Ricochet distraction fired');
      }
      break;
    }

    case 'use_diving_kit': {
      op.divingKitEquipped = !op.divingKitEquipped;
      setOperativeFeedback(
        op,
        op.divingKitEquipped
          ? 'Diving kit on. The water is open until the rebreather runs dry.'
          : 'Diving kit stowed.',
      );
      break;
    }

    case 'deploy_boat': {
      const placed = act.targetPos ? launchInflatableBoat(world, op, act.targetPos) : false;
      if (!placed) {
        op.abilityCharges.deploy_boat = (op.abilityCharges.deploy_boat ?? 0) + 1;
        op.abilityCooldowns.deploy_boat = 0;
      }
      break;
    }

    case 'plant_c4':
    case 'water_charge': {
      const inter = world.interactables.find((it) => it.id === act.targetEntityId);
      if (inter && inter.state !== 'destroyed') {
        inter.state = 'planted';
        inter.explosiveTimer = 5.0;
        inter.explosivePlantedBy = op.id;
        setOperativeFeedback(op, `Charge armed on ${inter.name} (5s fuse — clear area!)`);
        world.radioLog.push({
          id: `rad_${world.nextEntitySeq++}`,
          tick: world.tick,
          sender: op.codename,
          text: `Demolition charge armed on ${inter.name}. Detonation in 5 seconds!`,
          priority: 'warning',
        });
      }
      break;
    }

    case 'place_trap': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.hazards.push({
          id: `haz_${world.nextEntitySeq++}`,
          type: 'trap',
          pos: { x: act.targetPos.x, y: floorToY(fl), z: act.targetPos.z },
          floor: fl,
          radius: 1.15,
          active: true,
          armed: true,
          triggered: false,
          ownerSide: 'player',
          timer: 0,
          damage: 0,
          lethal: false,
        });
        setOperativeFeedback(op, 'Non-lethal patrol trap set');
      }
      break;
    }

    case 'place_mine': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.hazards.push({
          id: `haz_${world.nextEntitySeq++}`,
          type: 'mine',
          pos: { x: act.targetPos.x, y: floorToY(fl), z: act.targetPos.z },
          floor: fl,
          radius: 1.4,
          active: true,
          armed: true,
          triggered: false,
          ownerSide: 'player',
          timer: 0,
          damage: 115,
          lethal: true,
        });
        setOperativeFeedback(op, 'Proximity mine armed');
      }
      break;
    }

    case 'cut_wire': {
      const inter = world.interactables.find((it) => it.id === act.targetEntityId);
      if (inter && inter.type === 'wire_fence') {
        inter.state = 'cut';
        // Remove linked fence walls so squad can walk right through the breach!
        if (inter.linkedIds && inter.linkedIds.length > 0) {
          world.walls = world.walls.filter((w) => !inter.linkedIds?.includes(w.id));
        }
        spawnEvidence(world, 'cut_fence', inter.pos, inter.floor);
        setOperativeFeedback(op, `Cut breach through ${inter.name}`);
      }
      break;
    }

    case 'toggle_disguise': {
      if (op.disguise) {
        op.disguise = null;
        setOperativeFeedback(op, 'Removed disguise');
      } else {
        const faction = world.missionDef.disguiseFactions[0] ?? 'warsaw_pact';
        op.disguise = {
          faction,
          uniformName: `${faction.replace('_', ' ').toUpperCase()} Garrison Uniform`,
          compromised: false,
          suspicionRateMultiplier: 0.45,
        };
        setOperativeFeedback(op, 'Disguise active — avoid Officers & Dogs');
      }
      break;
    }

    case 'social_distract': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        enemy.distractedTimer = 8.5;
        enemy.distractedFacing = angleBetweenXZ(enemy.pos.x, enemy.pos.z, op.pos.x, op.pos.z);
        enemy.facing = enemy.distractedFacing;
        enemy.path = [];
        setOperativeFeedback(op, `Engaged ${enemy.name} in diversion`);
      }
      break;
    }

    case 'lockpick_door': {
      const door = world.doors.find((dr) => dr.id === act.targetEntityId);
      if (door && door.state === 'locked') {
        door.state = 'open';
        world.events.push({ type: 'door', pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
        setOperativeFeedback(op, `Unlocked ${door.name}`);
      }
      break;
    }

    case 'sabotage_tech': {
      const inter = world.interactables.find((it) => it.id === act.targetEntityId);
      if (inter) {
        inter.state = 'inactive';
        if (inter.type === 'generator' || inter.type === 'electric_panel' || inter.type === 'light_switch') {
          recalculateZoneLighting(world);
        }
        if (inter.type === 'radio_console' || inter.type === 'alarm_panel') {
          world.radioDisabled = true;
        }
        spawnEvidence(world, 'damaged_infra', inter.pos, inter.floor);
        setOperativeFeedback(op, `Sabotaged ${inter.name}`);
        break;
      }
      const veh = world.vehicles.find((v) => v.id === act.targetEntityId);
      if (veh) {
        veh.state = 'sabotaged';
        spawnEvidence(world, 'damaged_infra', veh.pos, veh.floor);
        setOperativeFeedback(op, `Sabotaged ${veh.name}`);
      }
      break;
    }

    case 'intercept_comms': {
      let revealed = 0;
      for (let i = 0; i < world.enemies.length; i++) {
        const enemy = world.enemies[i];
        if (!enemy || enemy.bodyState === 'dead') continue;
        if (dist2D(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z) <= 28) {
          enemy.spottedByPlayer = true;
          enemy.patrolRevealed = true;
          enemy.uncertainPos = null;
          revealed += 1;
        }
      }
      setOperativeFeedback(op, `Comms decrypted — ${revealed} patrols mapped`);
      world.radioLog.push({
        id: `rad_${world.nextEntitySeq++}`,
        tick: world.tick,
        sender: op.codename,
        text: `Enemy VHF dispatch decrypted. ${revealed} patrol schedules plotted to Tactical Map.`,
        priority: 'info',
      });
      break;
    }

    case 'jam_radio': {
      world.radioJammedTimer = 25.0;
      world.radioJamCenter = { ...op.pos };
      world.radioJamRadius = 24.0;
      setOperativeFeedback(op, 'Hostile VHF jammed for 25s (24m radius)');
      break;
    }

    case 'false_transmission': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        let lured = 0;
        for (let i = 0; i < world.enemies.length; i++) {
          const enemy = world.enemies[i];
          if (!enemy || enemy.bodyState !== 'alive' || enemy.archetype === 'civilian') continue;
          if (enemy.alertState === 'combat') continue;
          if (dist2D(act.targetPos.x, act.targetPos.z, enemy.pos.x, enemy.pos.z) <= 18 && lured < 2) {
            enemy.alertState = 'investigating';
            enemy.alertReason = 'spoofed radio dispatch';
            enemy.lastTransitionTick = world.tick;
            enemy.investigatePos = { ...act.targetPos };
            enemy.investigateFloor = fl;
            enemy.investigateTimer = 11.0;
            enemy.suspicion = Math.max(enemy.suspicion, 42);
            lured += 1;
          }
        }
        setOperativeFeedback(op, `False order broadcast — ${lured} hostiles diverted`);
      }
      break;
    }

    case 'treat_wounds': {
      const ally = world.operatives.find((o) => o.id === (act.targetEntityId ?? op.id));
      if (ally && ally.alive) {
        // PRD 7.2 & 11.2: Medic treats wounds partially, cannot instantly restore 100% or revive dead
        const healCap = Math.min(ally.maxHp - 5, ally.hp + 42);
        ally.hp = Math.max(ally.hp, Math.min(ally.maxHp, healCap));
        ally.bleeding = false;
        setOperativeFeedback(op, `Stabilized ${ally.codename} (${ally.hp}/${ally.maxHp} HP)`);
      }
      break;
    }

    case 'suppressing_fire': {
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        fireOperativeWeaponAtEnemy(world, op, enemy, rng, 0.75, 7.5);
        setOperativeFeedback(op, `Suppressing ${enemy.name} (-64% enemy accuracy)`);
      }
      break;
    }

    case 'ap_burst': {
      const veh = world.vehicles.find((v) => v.id === act.targetEntityId);
      if (veh && veh.state !== 'destroyed') {
        veh.hp = Math.max(0, veh.hp - 120);
        if (veh.hp <= 0) veh.state = 'destroyed';
        emitSoundEvent(world, op.id, 'player', 'gunshot', op.pos, op.floor, 25, 1.1);
        setOperativeFeedback(op, `Armor-piercing burst disabled ${veh.name}`);
        break;
      }
      const enemy = world.enemies.find((e) => e.id === act.targetEntityId);
      if (enemy && enemy.bodyState === 'alive') {
        fireOperativeWeaponAtEnemy(world, op, enemy, rng, 1.65, 4.0);
        setOperativeFeedback(op, `AP burst fired at ${enemy.name}`);
      }
      break;
    }

    case 'recon_scan': {
      if (act.targetPos) {
        let confirmed = 0;
        for (let i = 0; i < world.enemies.length; i++) {
          const enemy = world.enemies[i];
          if (!enemy || enemy.bodyState === 'dead') continue;
          if (dist2D(act.targetPos.x, act.targetPos.z, enemy.pos.x, enemy.pos.z) <= 16) {
            enemy.spottedByPlayer = true;
            enemy.patrolRevealed = true;
            enemy.uncertainPos = null;
            confirmed += 1;
          }
        }
        for (let i = 0; i < world.markers.length; i++) {
          const m = world.markers[i];
          if (m && dist2D(act.targetPos.x, act.targetPos.z, m.pos.x, m.pos.z) <= 16) {
            m.confirmed = true;
          }
        }
        setOperativeFeedback(op, `Recon scan confirmed ${confirmed} contacts`);
      }
      break;
    }

    case 'deploy_camera': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.remoteDevices.push({
          id: `cam_${world.nextEntitySeq++}`,
          type: 'camera',
          pos: { x: act.targetPos.x, y: floorToY(fl), z: act.targetPos.z },
          floor: fl,
          radius: 15.0,
          ownerId: op.id,
          active: true,
          pingTimer: 0,
        });
        setOperativeFeedback(op, 'Remote camera deployed');
      }
      break;
    }

    case 'deploy_sensor': {
      if (act.targetPos) {
        const fl = act.targetFloor ?? op.floor;
        world.remoteDevices.push({
          id: `sen_${world.nextEntitySeq++}`,
          type: 'motion_sensor',
          pos: { x: act.targetPos.x, y: floorToY(fl), z: act.targetPos.z },
          floor: fl,
          radius: 13.0,
          ownerId: op.id,
          active: true,
          pingTimer: 0,
        });
        setOperativeFeedback(op, 'Motion sensor deployed');
      }
      break;
    }

    default:
      break;
  }
};
