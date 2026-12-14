import { ABILITIES, FIELD_TREATMENT_HP, getOperativeProfile } from '../data/roster';
import { launchInflatableBoat, marineHasBoat, operativeMayEnterWater, resolveBoatLaunch } from './boat';
import { recalculateZoneLighting } from './collision';
import { fireOperativeWeaponAtEnemy } from './combat';
import { applyTakedownToEnemy, spawnEvidence } from './evidence';
import { angleBetweenXZ, dist2D, floorToY } from './math';
import type { SeededRng } from './rng';
import { emitSoundEvent } from './sound';
import { launchThrow } from './thrown';
import { hasLineOfSight } from './vision';
import type {
  AbilityDef,
  FloorId,
  InteractableEntity,
  OperativeRole,
  OperativeState,
  Vec3,
  VehicleEntity,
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

const DEMOLITION_TARGET_TYPES = new Set<InteractableEntity['type']>(['radar_dish', 'comms_tower', 'fuel_tank']);
const SABOTAGE_DEVICE_TYPES = new Set<InteractableEntity['type']>(['generator', 'electric_panel', 'alarm_panel', 'radio_console']);

const specialistGate = (op: OperativeState, requiredRoles: OperativeRole[] | undefined): string | null => {
  if (!requiredRoles || requiredRoles.length === 0 || requiredRoles.includes(op.role)) return null;
  return `Requires specialist: ${requiredRoles.join(' / ').replace(/_/g, ' ')}`;
};

const refundAbilitySpend = (op: OperativeState, abilityId: string): void => {
  const definition = ABILITIES[abilityId];
  if (!definition) return;
  if (definition.defaultCharges !== null) {
    op.abilityCharges[abilityId] = (op.abilityCharges[abilityId] ?? 0) + 1;
  }
  op.abilityCooldowns[abilityId] = 0;
};

const applyFieldTreatment = (ally: OperativeState | undefined): boolean => {
  if (!ally || !ally.alive || (!ally.bleeding && ally.hp >= ally.maxHp)) return false;
  if (ally.hp < ally.maxHp) ally.hp = Math.min(ally.maxHp, ally.hp + FIELD_TREATMENT_HP);
  ally.bleeding = false;
  return true;
};

const readinessProblem = (op: OperativeState, abilityId: string): string | null => {
  if (!op.alive || op.extracted) return 'Operative is not active in mission';
  const ability = ABILITIES[abilityId];
  if (!ability) return `Unknown ability: ${abilityId}`;
  const profile = getOperativeProfile(op.role);
  if (ability.role !== 'all' && ability.role !== op.role) {
    return `${op.codename} does not have specialist training for ${ability.name}`;
  }
  if (abilityId === 'beret_carry_boost') return 'Climbing and hauling are automatic for this operative';
  if (!profile.abilityIds.includes(abilityId) && ability.role !== 'all') {
    return `${ability.name} not equipped on ${op.codename}`;
  }
  const cooldown = op.abilityCooldowns[abilityId] ?? 0;
  if (cooldown > 0) return `${ability.name} on cooldown (${cooldown.toFixed(1)}s)`;
  if (ability.defaultCharges !== null && abilityId !== 'deploy_boat') {
    const charges = op.abilityCharges[abilityId] ?? 0;
    if (charges <= 0) return `No charges left for ${ability.name} — resupply at crate`;
  }
  return null;
};

const boatOrderProblem = (
  world: WorldState,
  op: OperativeState,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): string | null => {
  if (!targetPos) return 'Choose a spot on the water';
  if (targetFloor !== undefined && targetFloor !== 0) return 'The inflatable only launches from the shore';
  if (op.carryingBodyId) return 'Put the body down before launching the boat';
  if ((op.abilityCharges.deploy_boat ?? 0) <= 0 || marineHasBoat(world, op)) {
    return marineHasBoat(world, op)
      ? 'The boat is already in the water. Click it to deflate it.'
      : 'No inflatable left — resupply at a crate';
  }
  const submerged = op.inWater && operativeMayEnterWater(op);
  const spot = resolveBoatLaunch(world, targetPos, op.pos, submerged, true);
  if (!spot) return 'The boat has to go in the water beside a shore';
  return null;
};

const enemySuitability = (world: WorldState, targetEntityId?: string): string | null => {
  const enemy = world.enemies.find((candidate) => candidate.id === targetEntityId);
  if (!enemy || enemy.bodyState !== 'alive') return 'Requires an active enemy target';
  return null;
};

const allySuitability = (world: WorldState, op: OperativeState, targetEntityId?: string): string | null => {
  const ally = world.operatives.find((candidate) => candidate.id === (targetEntityId ?? op.id));
  if (!ally) return 'No ally selected';
  if (!ally.alive) return 'Cannot revive a killed operative';
  if (!ally.bleeding && ally.hp >= ally.maxHp) return `${ally.codename} is already at full health`;
  return null;
};

const doorSuitability = (world: WorldState, targetEntityId?: string): string | null => {
  const door = world.doors.find((candidate) => candidate.id === targetEntityId);
  if (!door) return 'Select a locked door';
  if (door.state !== 'locked') return 'Door is not locked';
  return null;
};

const demolitionSuitability = (world: WorldState, op: OperativeState, targetEntityId?: string): string | null => {
  const target = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (!target || !DEMOLITION_TARGET_TYPES.has(target.type)) {
    return 'Charges only arm on radar dishes, comms towers, and fuel tanks';
  }
  const gated = specialistGate(op, target.requiredRoles);
  if (gated) return gated;
  if (target.state === 'destroyed') return 'Target is already destroyed';
  if (target.state === 'planted') return 'A charge is already armed on this target';
  if (target.state !== 'active') return `${target.name} cannot take a charge`;
  return null;
};

const wireSuitability = (world: WorldState, op: OperativeState, targetEntityId?: string): string | null => {
  const fence = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (!fence || fence.type !== 'wire_fence') return 'Wire cutters only work on perimeter wire fences';
  const gated = specialistGate(op, fence.requiredRoles);
  if (gated) return gated;
  if (fence.state === 'cut' || fence.state === 'destroyed') return 'This fence is already breached';
  return null;
};

const sabotageSuitability = (world: WorldState, op: OperativeState, targetEntityId?: string): string | null => {
  if (!targetEntityId) return 'Choose a generator, panel, radio, or vehicle';
  const device = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (device) {
    if (!SABOTAGE_DEVICE_TYPES.has(device.type)) return `${device.name} cannot be sabotaged`;
    const gated = specialistGate(op, device.requiredRoles);
    if (gated) return gated;
    if (device.state === 'inactive') return `${device.name} is already disabled`;
    if (device.state !== 'active') return `${device.name} cannot be sabotaged`;
    return null;
  }
  const vehicle = world.vehicles.find((candidate) => candidate.id === targetEntityId);
  if (!vehicle) return 'Choose a generator, panel, radio, or vehicle';
  if (vehicle.type === 'inflatable_boat') return 'Deflate the inflatable from the shore instead';
  if (vehicle.state === 'sabotaged') return `${vehicle.name} is already sabotaged`;
  if (vehicle.state === 'destroyed') return `${vehicle.name} is already destroyed`;
  return null;
};

const burstSuitability = (world: WorldState, targetEntityId?: string): string | null => {
  if (!targetEntityId) return 'Choose a hostile or a vehicle';
  const enemy = world.enemies.find((candidate) => candidate.id === targetEntityId);
  if (enemy) return enemy.bodyState === 'alive' ? null : 'Requires an active enemy target';
  const vehicle = world.vehicles.find((candidate) => candidate.id === targetEntityId);
  if (!vehicle || vehicle.state === 'destroyed') return 'Choose a hostile or a vehicle';
  return null;
};

const activeDemolitionTarget = (world: WorldState, targetEntityId: string | null): InteractableEntity | null => {
  if (!targetEntityId) return null;
  const target = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (!target || !DEMOLITION_TARGET_TYPES.has(target.type) || target.state !== 'active') return null;
  return target;
};

const activeWireFence = (world: WorldState, targetEntityId: string | null): InteractableEntity | null => {
  if (!targetEntityId) return null;
  const fence = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (!fence || fence.type !== 'wire_fence' || fence.state === 'cut' || fence.state === 'destroyed') return null;
  return fence;
};

const sabotageDevice = (world: WorldState, targetEntityId: string | null): InteractableEntity | null => {
  if (!targetEntityId) return null;
  const device = world.interactables.find((candidate) => candidate.id === targetEntityId);
  if (!device || !SABOTAGE_DEVICE_TYPES.has(device.type) || device.state !== 'active') return null;
  return device;
};

const sabotageVehicle = (world: WorldState, targetEntityId: string | null): VehicleEntity | null => {
  if (!targetEntityId) return null;
  const vehicle = world.vehicles.find((candidate) => candidate.id === targetEntityId);
  if (!vehicle || vehicle.type === 'inflatable_boat') return null;
  if (vehicle.state === 'sabotaged' || vehicle.state === 'destroyed') return null;
  return vehicle;
};

export const abilityOrderProblem = (
  world: WorldState,
  op: OperativeState,
  abilityId: string,
  targetEntityId?: string,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): string | null => {
  const blocked = readinessProblem(op, abilityId);
  if (blocked) return blocked;
  const ability = ABILITIES[abilityId];
  if (!ability) return `Unknown ability: ${abilityId}`;
  if (abilityId === 'social_distract' && (!op.disguise || op.disguise.compromised)) {
    return 'Requires an active uncompromised disguise';
  }
  if (abilityId === 'use_diving_kit' && op.divingKitEquipped && op.inWater) {
    return 'Leave the water before stowing the rebreather';
  }
  if (abilityId === 'deploy_boat') return boatOrderProblem(world, op, targetPos, targetFloor);
  if (abilityId === 'sabotage_tech') return sabotageSuitability(world, op, targetEntityId);
  if (abilityId === 'ap_burst') return burstSuitability(world, targetEntityId);
  if (abilityId === 'plant_c4' || abilityId === 'water_charge') return demolitionSuitability(world, op, targetEntityId);
  if (abilityId === 'cut_wire') return wireSuitability(world, op, targetEntityId);
  if (ability.targetKind === 'enemy') return enemySuitability(world, targetEntityId);
  if (ability.targetKind === 'ally') return allySuitability(world, op, targetEntityId);
  if (ability.targetKind === 'door') return doorSuitability(world, targetEntityId);
  if (ability.targetKind === 'interactable') {
    const target = world.interactables.find((candidate) => candidate.id === targetEntityId);
    return target ? null : 'No valid target object';
  }
  if (ability.targetKind === 'ground') return targetPos ? null : 'Choose a target location';
  return null;
};

const proximityProblem = (
  world: WorldState,
  op: OperativeState,
  abilityId: string,
  targetEntityId?: string,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): string | null => {
  const ability = ABILITIES[abilityId];
  if (!ability || abilityId === 'deploy_boat' || ability.targetKind === 'self' || ability.targetKind === 'any') return null;
  if (ability.targetKind === 'enemy') {
    const enemy = world.enemies.find((candidate) => candidate.id === targetEntityId);
    if (!enemy) return null;
    if (enemy.floor !== op.floor && abilityId !== 'harpoon_shot') return 'Target must be on the same floor';
    const distance = dist2D(op.pos.x, op.pos.z, enemy.pos.x, enemy.pos.z);
    if (distance > ability.range + 0.35) return `Target out of range (${distance.toFixed(1)}m / ${ability.range}m)`;
    if (ability.requiresLineOfSight) {
      const sight = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor, false);
      if (!sight.clear) return `Line of sight blocked (${sight.blockedBy})`;
    }
    return null;
  }
  if (ability.targetKind === 'ally') {
    const ally = world.operatives.find((candidate) => candidate.id === (targetEntityId ?? op.id));
    if (!ally) return null;
    const distance = dist2D(op.pos.x, op.pos.z, ally.pos.x, ally.pos.z);
    if (ally.floor !== op.floor || distance > ability.range + 0.35) return 'Move closer to treat wounded operative';
    return null;
  }
  if (ability.targetKind === 'door') {
    const door = world.doors.find((candidate) => candidate.id === targetEntityId);
    if (!door) return null;
    const distance = dist2D(op.pos.x, op.pos.z, door.x, door.z);
    if (door.floor !== op.floor || distance > ability.range + 0.5) return 'Move closer to door to lockpick';
    return null;
  }
  if (ability.targetKind === 'interactable') {
    const target = world.interactables.find((candidate) => candidate.id === targetEntityId);
    if (!target) return null;
    const distance = dist2D(op.pos.x, op.pos.z, target.pos.x, target.pos.z);
    if (target.floor !== op.floor || distance > ability.range + target.radius) return 'Move closer to target';
    return null;
  }
  if (ability.targetKind === 'ground') {
    if (!targetPos) return 'Choose a target location';
    const distance = dist2D(op.pos.x, op.pos.z, targetPos.x, targetPos.z);
    if (distance > ability.range + 0.5) return `Location out of range (${distance.toFixed(1)}m / ${ability.range}m)`;
    if (targetFloor !== undefined && ability.requiresLineOfSight) {
      const sight = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, targetPos.x, targetPos.z, targetFloor, false);
      if (!sight.clear) return `Blocked by ${sight.blockedBy}`;
    }
  }
  return null;
};

export const validateAbility = (
  world: WorldState,
  op: OperativeState,
  abilityId: string,
  targetEntityId?: string,
  targetPos?: Vec3,
  targetFloor?: FloorId,
): AbilityValidationResult => {
  const problem = abilityOrderProblem(world, op, abilityId, targetEntityId, targetPos, targetFloor);
  if (problem) return { valid: false, reason: problem };
  const ability = ABILITIES[abilityId];
  if (!ability) return { valid: false, reason: `Unknown ability: ${abilityId}` };
  const proximity = proximityProblem(world, op, abilityId, targetEntityId, targetPos, targetFloor);
  if (proximity) return { valid: false, reason: proximity };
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
    abilityId: act.abilityId,
    weaponId: act.abilityId === 'distraction_shot' ? op.weapon.id : undefined,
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
        launchThrow(world, op, 'lure', act.targetPos, act.targetFloor ?? op.floor, ability.noiseRadius);
        setOperativeFeedback(op, 'Decoy lure thrown');
      }
      break;
    }

    case 'deploy_smoke': {
      if (act.targetPos) {
        launchThrow(world, op, 'smoke', act.targetPos, act.targetFloor ?? op.floor, 6);
        setOperativeFeedback(op, 'Smoke canister thrown');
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
      const target = activeDemolitionTarget(world, act.targetEntityId);
      if (!target) {
        refundAbilitySpend(op, act.abilityId);
        setOperativeFeedback(op, 'Charge was not placed');
        break;
      }
      target.state = 'planted';
      target.explosiveTimer = 5.0;
      target.explosivePlantedBy = op.id;
      setOperativeFeedback(op, `Charge armed on ${target.name} (5s fuse — clear area!)`);
      world.radioLog.push({
        id: `rad_${world.nextEntitySeq++}`,
        tick: world.tick,
        sender: op.codename,
        text: `Demolition charge armed on ${target.name}. Detonation in 5 seconds!`,
        priority: 'warning',
      });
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
      const fence = activeWireFence(world, act.targetEntityId);
      if (!fence) {
        refundAbilitySpend(op, act.abilityId);
        setOperativeFeedback(op, 'No wire there to cut');
        break;
      }
      fence.state = 'cut';
      if (fence.linkedIds && fence.linkedIds.length > 0) {
        const linked = fence.linkedIds;
        world.walls = world.walls.filter((wall) => !linked.includes(wall.id));
      }
      spawnEvidence(world, 'cut_fence', fence.pos, fence.floor);
      setOperativeFeedback(op, `Cut breach through ${fence.name}`);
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
        world.events.push({ type: 'door', doorState: door.state, pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
        setOperativeFeedback(op, `Unlocked ${door.name}`);
      }
      break;
    }

    case 'sabotage_tech': {
      const device = sabotageDevice(world, act.targetEntityId);
      if (device) {
        device.state = 'inactive';
        if (device.type === 'generator' || device.type === 'electric_panel') recalculateZoneLighting(world);
        if (device.type === 'radio_console' || device.type === 'alarm_panel') world.radioDisabled = true;
        spawnEvidence(world, 'damaged_infra', device.pos, device.floor);
        setOperativeFeedback(op, `Sabotaged ${device.name}`);
        break;
      }
      const vehicle = sabotageVehicle(world, act.targetEntityId);
      if (vehicle) {
        vehicle.state = 'sabotaged';
        spawnEvidence(world, 'damaged_infra', vehicle.pos, vehicle.floor);
        setOperativeFeedback(op, `Sabotaged ${vehicle.name}`);
        break;
      }
      refundAbilitySpend(op, act.abilityId);
      setOperativeFeedback(op, 'Nothing there to sabotage');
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
      const ally = world.operatives.find((candidate) => candidate.id === (act.targetEntityId ?? op.id));
      if (!ally || !applyFieldTreatment(ally)) {
        refundAbilitySpend(op, act.abilityId);
        setOperativeFeedback(op, ally && !ally.alive ? 'Cannot revive a killed operative' : 'No injury to treat');
        break;
      }
      setOperativeFeedback(op, `Stabilized ${ally.codename} (${ally.hp}/${ally.maxHp} HP)`);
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
