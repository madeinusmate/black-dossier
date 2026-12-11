import { ABILITIES, getOperativeProfile } from '../data/roster';
import { beginAbilityExecution, setOperativeFeedback, validateAbility } from './abilities';
import {
  DIVE_OXYGEN_SEC,
  boardInflatableBoat,
  inflatableApproach,
  navCanTraverseWater,
  nearestWalkableLand,
  operativeMayEnterWater,
  packInflatableBoat,
  resolveBoatLaunch,
  steerInflatable,
  updateInflatableBoats,
  waterEntryDenial,
} from './boat';
import {
  computeLightingAt,
  findBlockingDoorNear,
  getFloorZoneAt,
  isNearLowCover,
  isPointWalkableOnFloor,
  recalculateZoneLighting,
  resolveWallPushout,
} from './collision';
import { WEAPON_BUSY_REASONS, damageOperative, fireOperativeWeaponAtPoint } from './combat';
import { cleanEvidence, spawnEvidence } from './evidence';
import { angleBetweenXZ, dist2D, floorToY, rotateTowards } from './math';
import { computeGroupDestinationOffsets, findMultiFloorPath } from './navigation';
import type { SeededRng } from './rng';
import { emitSoundEvent } from './sound';
import { hasLineOfSight } from './vision';
import type {
  FloorId,
  MoveMode,
  OperativeCommand,
  OperativeState,
  Vec3,
  WorldState,
} from './types';

export const selectOperatives = (
  world: WorldState,
  ids: string[],
  additive = false,
): void => {
  const idSet = new Set(ids);
  for (let i = 0; i < world.operatives.length; i++) {
    const op = world.operatives[i];
    if (!op) continue;
    if (!op.alive || op.extracted) {
      op.selected = false;
      continue;
    }
    if (additive) {
      if (idSet.has(op.id)) {
        op.selected = !op.selected;
      }
    } else {
      op.selected = idSet.has(op.id);
    }
  }
};

export const assignControlGroup = (world: WorldState, groupNum: number): void => {
  const selectedIds = world.operatives
    .filter((o) => o.selected && o.alive && !o.extracted)
    .map((o) => o.id);
  if (selectedIds.length > 0) {
    world.controlGroups[groupNum] = selectedIds;
  }
};

export const recallControlGroup = (world: WorldState, groupNum: number): boolean => {
  const ids = world.controlGroups[groupNum];
  if (!ids || ids.length === 0) return false;
  const aliveIds = ids.filter((id) => {
    const op = world.operatives.find((o) => o.id === id);
    return Boolean(op && op.alive && !op.extracted);
  });
  if (aliveIds.length === 0) return false;
  selectOperatives(world, aliveIds, false);
  return true;
};

export const toggleStanceForSelected = (world: WorldState): void => {
  const selected = world.operatives.filter((o) => o.selected && o.alive && !o.extracted);
  if (selected.length === 0) return;
  const anyStanding = selected.some((o) => o.stance === 'standing');
  const next = anyStanding ? 'prone' : 'standing';
  for (let i = 0; i < selected.length; i++) {
    const op = selected[i]!;
    // A carried body has to be put down before lying flat
    if (next === 'prone' && op.carryingBodyId) {
      setOperativeFeedback(op, 'Put the body down first');
      continue;
    }
    op.stance = next;
    setOperativeFeedback(op, next === 'prone' ? 'Prone: crawling, hard to spot' : 'Standing');
  }
};

export const cancelOperativeCommand = (op: OperativeState): void => {
  op.path = [];
  op.pathIndex = 0;
  op.targetPos = null;
  op.targetFloor = null;
  op.pendingCommand = null;
  op.activeAction = null;
  op.overwatch = null;
};

const getCommandApproachPosition = (
  world: WorldState,
  op: OperativeState,
  cmd: OperativeCommand,
): { pos: Vec3; floor: FloorId; stopDist: number } | null => {
  switch (cmd.type) {
    case 'move':
      return { pos: cmd.pos, floor: cmd.floor, stopDist: 0.3 };
    case 'fire_at':
      // Shooting never walks: the operative fires from where he stands
      return { pos: op.pos, floor: op.floor, stopDist: Infinity };
    case 'takedown':
    case 'restrain':
    case 'loot_body':
    case 'carry_body': {
      const e = world.enemies.find((en) => en.id === cmd.targetEnemyId);
      if (!e) return null;
      return { pos: e.pos, floor: e.floor, stopDist: 1.6 };
    }
    case 'drop_body':
      return { pos: cmd.pos, floor: cmd.floor, stopDist: 0.4 };
    case 'hide_body':
    case 'interact': {
      const inter = world.interactables.find((it) => it.id === cmd.interactableId);
      if (!inter) return null;
      return { pos: inter.pos, floor: inter.floor, stopDist: inter.radius + 1.1 };
    }
    case 'door': {
      const door = world.doors.find((d) => d.id === cmd.doorId);
      if (!door) return null;
      return { pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor, stopDist: 1.7 };
    }
    case 'vehicle': {
      const veh = world.vehicles.find((v) => v.id === cmd.vehicleId);
      if (!veh) return null;
      if (veh.type === 'inflatable_boat' && (cmd.action === 'board' || cmd.action === 'pack')) {
        return inflatableApproach(world, op, veh, cmd.action);
      }
      return { pos: veh.pos, floor: veh.floor, stopDist: 2.3 };
    }
    case 'clean_evidence': {
      const ev = world.evidence.find((e) => e.id === cmd.evidenceId);
      if (!ev || ev.cleaned) return null;
      return { pos: ev.pos, floor: ev.floor, stopDist: 1.5 };
    }
    case 'ability': {
      const ab = ABILITIES[cmd.abilityId];
      if (!ab) return null;
      if (cmd.abilityId === 'deploy_boat' && cmd.targetPos) {
        const open = op.inWater && operativeMayEnterWater(op);
        const spot = resolveBoatLaunch(world, cmd.targetPos, op.pos, open, true);
        if (!spot) return null;
        if (open) return { pos: spot.water, floor: 0, stopDist: 1.5 };
        return { pos: spot.land, floor: 0, stopDist: 1.15 };
      }
      if (ab.targetKind === 'self') {
        return { pos: op.pos, floor: op.floor, stopDist: 99 };
      }
      if (cmd.targetEntityId) {
        const e = world.enemies.find((en) => en.id === cmd.targetEntityId);
        if (e) return { pos: e.pos, floor: e.floor, stopDist: Math.max(1.5, ab.range * 0.9) };
        const a = world.operatives.find((al) => al.id === cmd.targetEntityId);
        if (a) return { pos: a.pos, floor: a.floor, stopDist: Math.max(1.5, ab.range * 0.9) };
        const it = world.interactables.find((x) => x.id === cmd.targetEntityId);
        if (it) return { pos: it.pos, floor: it.floor, stopDist: Math.max(1.5, ab.range + it.radius - 0.3) };
        const dr = world.doors.find((x) => x.id === cmd.targetEntityId);
        if (dr) return { pos: { x: dr.x, y: floorToY(dr.floor), z: dr.z }, floor: dr.floor, stopDist: 1.8 };
        const vh = world.vehicles.find((x) => x.id === cmd.targetEntityId);
        if (vh) return { pos: vh.pos, floor: vh.floor, stopDist: Math.max(2.2, ab.range * 0.9) };
      }
      if (cmd.targetPos) {
        return { pos: cmd.targetPos, floor: cmd.targetFloor ?? op.floor, stopDist: Math.max(1.4, ab.range * 0.92) };
      }
      return null;
    }
    case 'extract': {
      const ex = world.missionDef.extractionPoint;
      return { pos: ex.pos, floor: ex.floor, stopDist: ex.radius * 0.65 };
    }
  }
};

export const issueOperativeCommand = (
  world: WorldState,
  op: OperativeState,
  cmd: OperativeCommand,
): boolean => {
  if (!op.alive || op.extracted) return false;

  let order = cmd;
  if (order.type === 'ability' && order.abilityId === 'deploy_boat' && order.targetPos) {
    const open = op.inWater && operativeMayEnterWater(op);
    const spot = resolveBoatLaunch(world, order.targetPos, op.pos, open, true);
    if (!spot) {
      setOperativeFeedback(op, 'Place the inflatable on the water.');
      return false;
    }
    order = { ...order, targetPos: { ...spot.water }, targetFloor: 0 };
  }

  // Anyone aboard steers the boat, including onto open water. A land click beaches the crew.
  if (op.aboardBoatId) {
    if (order.type === 'move') return steerInflatable(world, op, order.pos, order.floor);
    if (order.type === 'vehicle' && order.action === 'exit') {
      const land = nearestWalkableLand(world, op.pos.x, op.pos.z, 24);
      if (!land) {
        setOperativeFeedback(op, 'No shore in reach.');
        return false;
      }
      return steerInflatable(world, op, land, op.floor);
    }
    if (order.type === 'vehicle' && order.action === 'pack') {
      setOperativeFeedback(op, 'Land and empty the boat before deflating it.');
      return false;
    }
    if (order.type === 'fire_at') {
      cancelOperativeCommand(op);
      op.pendingCommand = order;
      return true;
    }
    setOperativeFeedback(op, 'Click a shore to land the boat.');
    return false;
  }

  if (order.type === 'move') {
    const zone = getFloorZoneAt(world, order.pos.x, order.pos.z, order.floor);
    if (zone?.surface === 'water' && !operativeMayEnterWater(op)) {
      setOperativeFeedback(op, waterEntryDenial(op));
      world.events.push({ type: 'feedback', entityId: op.id, text: `${op.codename}: ${waterEntryDenial(op)}` });
      return false;
    }
  }

  // Cancel previous command (PRD 8.2: one command at a time, replacement supported)
  cancelOperativeCommand(op);

  if (order.type === 'move') {
    op.moveMode = order.moveMode;
  }

  // Vehicle exit command
  if (order.type === 'vehicle' && order.action === 'exit') {
    if (op.drivingVehicleId) {
      const veh = world.vehicles.find((v) => v.id === op.drivingVehicleId);
      if (veh) {
        veh.driverOperativeId = null;
        veh.state = 'parked';
      }
      op.drivingVehicleId = null;
      setOperativeFeedback(op, 'Exited vehicle');
      return true;
    }
    return false;
  }

  const approach = getCommandApproachPosition(world, op, order);
  if (!approach) {
    const alongside =
      order.type === 'vehicle' && (order.action === 'board' || order.action === 'pack');
    setOperativeFeedback(op, alongside ? 'Bring the boat alongside a shore.' : 'Invalid or unavailable target');
    return false;
  }

  op.pendingCommand = order;

  const dist = dist2D(op.pos.x, op.pos.z, approach.pos.x, approach.pos.z);
  const alreadyInRange =
    op.floor === approach.floor && dist <= approach.stopDist;

  if (alreadyInRange) {
    op.path = [];
    op.pathIndex = 0;
    return true;
  }

  const swim = navCanTraverseWater(op);
  const path = findMultiFloorPath(
    world,
    op.pos,
    op.floor,
    approach.pos,
    approach.floor,
    {
      canSwim: swim,
      role: op.role,
      canOpenUnlockedDoors: true,
    },
  );

  if (!path || path.length === 0) {
    op.pendingCommand = null;
    let reason = 'Destination unreachable (locked door or blocked path)';
    if (!swim) {
      const byWater = findMultiFloorPath(world, op.pos, op.floor, approach.pos, approach.floor, {
        canSwim: true,
        role: op.role,
        canOpenUnlockedDoors: true,
      });
      if (byWater && byWater.length > 0) {
        reason = op.role === 'marine'
          ? 'That route crosses water. Equip the diving kit, or launch the boat.'
          : 'That route crosses water. Board the inflatable boat.';
      }
    }
    setOperativeFeedback(op, reason);
    world.events.push({
      type: 'feedback',
      entityId: op.id,
      text: `${op.codename}: ${reason}`,
    });
    return false;
  }

  op.path = path;
  op.pathIndex = 0;
  op.targetPos = { ...approach.pos };
  op.targetFloor = approach.floor;
  return true;
};

export const issueGroupMoveCommand = (
  world: WorldState,
  operativeIds: string[],
  pos: Vec3,
  floor: FloorId,
  moveMode: MoveMode,
): boolean => {
  const ops = operativeIds
    .map((id) => world.operatives.find((o) => o.id === id))
    .filter((o): o is OperativeState => Boolean(o && o.alive && !o.extracted));

  if (ops.length === 0) return false;

  const offsets = computeGroupDestinationOffsets(ops.length, 1.35);
  let anySucceeded = false;
  const steeredBoats = new Set<string>();

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]!;
    if (op.aboardBoatId) {
      if (steeredBoats.has(op.aboardBoatId)) continue;
      steeredBoats.add(op.aboardBoatId);
      if (steerInflatable(world, op, pos, floor)) anySucceeded = true;
      continue;
    }
    const off = offsets[i]!;
    const candidate: Vec3 = {
      x: pos.x + off.dx,
      y: floorToY(floor),
      z: pos.z + off.dz,
    };
    const dest = isPointWalkableOnFloor(world, candidate.x, candidate.z, floor, navCanTraverseWater(op), 0.38)
      ? candidate
      : { x: pos.x, y: floorToY(floor), z: pos.z };

    if (issueOperativeCommand(world, op, { type: 'move', pos: dest, floor, moveMode })) {
      anySucceeded = true;
    }
  }
  return anySucceeded;
};

// Synchronized Actions (PRD 8.3 & 18.12)
export const stageSyncAction = (
  world: WorldState,
  operativeId: string,
  command: OperativeCommand,
): boolean => {
  const op = world.operatives.find((o) => o.id === operativeId);
  if (!op || !op.alive || op.extracted) return false;

  if (!world.syncPlan || world.syncPlan.state === 'cancelled' || world.syncPlan.state === 'failed') {
    world.syncPlan = {
      id: `sync_${world.nextEntitySeq++}`,
      slots: [],
      state: 'staging',
      failReason: null,
      allowPartial: false,
    };
  }

  // Replace existing slot for this operative if present
  const existingIdx = world.syncPlan.slots.findIndex((s) => s.operativeId === operativeId);
  const slot = {
    operativeId,
    command,
    ready: false,
    statusReason: 'Moving into position',
  };
  if (existingIdx >= 0) {
    world.syncPlan.slots[existingIdx] = slot;
  } else {
    world.syncPlan.slots.push(slot);
  }
  world.syncPlan.state = 'staging';

  // Command operative to move into range WITHOUT executing yet
  const approach = getCommandApproachPosition(world, op, command);
  if (!approach) {
    slot.statusReason = 'Invalid target';
    return false;
  }

  const d = dist2D(op.pos.x, op.pos.z, approach.pos.x, approach.pos.z);
  if (op.floor !== approach.floor || d > approach.stopDist) {
    const path = findMultiFloorPath(world, op.pos, op.floor, approach.pos, approach.floor, {
      canSwim: navCanTraverseWater(op),
      role: op.role,
      canOpenUnlockedDoors: true,
    });
    if (!path) {
      slot.statusReason = 'Route blocked';
      world.syncPlan.state = 'failed';
      world.syncPlan.failReason = `${op.codename} cannot reach synchronized action point`;
      return false;
    }
    op.path = path;
    op.pathIndex = 0;
    op.pendingCommand = null;
  } else {
    op.path = [];
    op.pathIndex = 0;
    op.pendingCommand = null;
    slot.ready = true;
    slot.statusReason = 'Ready';
  }

  setOperativeFeedback(op, 'Assigned to Synchronized Action');
  return true;
};

export const cancelSyncAction = (world: WorldState, reason = 'Cancelled by commander'): void => {
  if (!world.syncPlan) return;
  world.syncPlan.state = 'cancelled';
  world.syncPlan.failReason = reason;
  world.syncPlan = null;
};

export const updateSyncPlan = (world: WorldState, rng: SeededRng): void => {
  const plan = world.syncPlan;
  if (!plan || plan.state !== 'staging' || plan.slots.length === 0) return;

  let allReady = true;

  for (let i = 0; i < plan.slots.length; i++) {
    const slot = plan.slots[i]!;
    const op = world.operatives.find((o) => o.id === slot.operativeId);
    if (!op || !op.alive || op.extracted) {
      plan.state = 'failed';
      plan.failReason = `${op?.codename ?? 'Operative'} incapacitated before sync execution`;
      world.events.push({ type: 'feedback', text: `SYNC ABORTED: ${plan.failReason}` });
      if (!plan.allowPartial) {
        world.syncPlan = null;
        return;
      }
      continue;
    }

    const approach = getCommandApproachPosition(world, op, slot.command);
    if (!approach) {
      plan.state = 'failed';
      plan.failReason = `Target invalidated for ${op.codename}`;
      world.events.push({ type: 'feedback', text: `SYNC ABORTED: ${plan.failReason}` });
      world.syncPlan = null;
      return;
    }

    // Check prerequisite validity for abilities
    if (slot.command.type === 'ability') {
      const val = validateAbility(
        world,
        op,
        slot.command.abilityId,
        slot.command.targetEntityId,
        slot.command.targetPos,
        slot.command.targetFloor,
      );
      if (!val.valid && !val.reason.includes('range') && !val.reason.includes('closer') && !val.reason.includes('floor')) {
        plan.state = 'failed';
        plan.failReason = `${op.codename}: ${val.reason}`;
        world.events.push({ type: 'feedback', text: `SYNC ABORTED: ${plan.failReason}` });
        world.syncPlan = null;
        return;
      }
    }

    const dist = dist2D(op.pos.x, op.pos.z, approach.pos.x, approach.pos.z);
    if (op.floor === approach.floor && dist <= approach.stopDist + 0.4) {
      op.path = [];
      op.pathIndex = 0;
      // An aimed shot waits until the target is in the clear
      if (slot.command.type === 'fire_at' && slot.command.targetEnemyId) {
        const targetId = slot.command.targetEnemyId;
        const enemy = world.enemies.find((e) => e.id === targetId);
        if (enemy) {
          const los = hasLineOfSight(world, op.pos.x, op.pos.z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor, false);
          if (!los.clear) {
            slot.ready = false;
            slot.statusReason = 'Waiting for line of sight';
            allReady = false;
            continue;
          }
        }
      }
      slot.ready = true;
      slot.statusReason = 'READY';
    } else {
      slot.ready = false;
      slot.statusReason = 'Approaching';
      allReady = false;
    }
  }

  // Execute simultaneously once ALL assigned operatives are ready (minimum 2 slots, or 1 if explicitly triggered)
  if (allReady && plan.slots.length >= 2) {
    plan.state = 'executing';
    for (let i = 0; i < plan.slots.length; i++) {
      const slot = plan.slots[i]!;
      const op = world.operatives.find((o) => o.id === slot.operativeId);
      if (op && op.alive) {
        executeImmediateCommand(world, op, slot.command, rng);
      }
    }
    world.events.push({
      type: 'ability',
      text: `Synchronized action executed (${plan.slots.length} operatives)`,
    });
    world.syncPlan = null;
  }
};

const executeImmediateCommand = (
  world: WorldState,
  op: OperativeState,
  cmd: OperativeCommand,
  rng: SeededRng,
): void => {
  switch (cmd.type) {
    case 'move':
      op.pendingCommand = null;
      break;

    case 'fire_at': {
      const res = fireOperativeWeaponAtPoint(world, op, cmd.pos, cmd.floor, rng, cmd.targetEnemyId);
      if (res.fired) {
        op.pendingCommand = null;
        if (res.fellShort) setOperativeFeedback(op, `Out of range — the ${op.weapon.name} reaches ${op.weapon.range} m`);
      } else if (res.reason && WEAPON_BUSY_REASONS.has(res.reason)) {
        // Keep the order (sync plans call this directly) so the round goes off once the weapon is ready
        op.pendingCommand = cmd;
      } else {
        op.pendingCommand = null;
        setOperativeFeedback(op, res.reason === 'Out of ammunition' ? 'Out of ammo!' : (res.reason ?? 'Cannot fire'));
      }
      break;
    }

    case 'takedown': {
      const abId = cmd.lethal ? 'takedown_lethal' : 'takedown_nonlethal';
      beginAbilityExecution(world, op, abId, cmd.targetEnemyId);
      op.pendingCommand = null;
      break;
    }

    case 'restrain': {
      const enemy = world.enemies.find((e) => e.id === cmd.targetEnemyId);
      if (enemy && enemy.bodyState === 'unconscious') {
        enemy.restrained = true;
        setOperativeFeedback(op, `Restrained ${enemy.name} (will not recover)`);
      }
      op.pendingCommand = null;
      break;
    }

    case 'loot_body': {
      const enemy = world.enemies.find((e) => e.id === cmd.targetEnemyId);
      if (enemy && enemy.bodyState !== 'alive' && !enemy.looted) {
        enemy.looted = true;
        op.reserveAmmo += enemy.lootAmmo;
        let msg = `Collected +${enemy.lootAmmo} ammo`;
        if (enemy.intelId && !world.stats.intelRecoveredIds.includes(enemy.intelId)) {
          world.stats.intelRecoveredIds.push(enemy.intelId);
          msg += ' + Intel dossier!';
          world.events.push({ type: 'intel', pos: enemy.pos, floor: enemy.floor, text: 'Recovered enemy intelligence!' });
        }
        setOperativeFeedback(op, msg);
      }
      op.pendingCommand = null;
      break;
    }

    case 'carry_body': {
      const enemy = world.enemies.find((e) => e.id === cmd.targetEnemyId);
      if (enemy && enemy.bodyState !== 'alive' && !enemy.carriedByOperativeId && !op.carryingBodyId) {
        op.stance = 'standing';
        op.carryingBodyId = enemy.id;
        enemy.carriedByOperativeId = op.id;
        enemy.hiddenInId = null;
        setOperativeFeedback(
          op,
          op.role === 'green_beret'
            ? `Carrying ${enemy.name} (fast haul)`
            : `Carrying ${enemy.name} (reduced speed)`,
        );
      }
      op.pendingCommand = null;
      break;
    }

    case 'drop_body': {
      if (op.carryingBodyId) {
        const enemy = world.enemies.find((e) => e.id === op.carryingBodyId);
        if (enemy) {
          enemy.carriedByOperativeId = null;
          enemy.pos = { x: op.pos.x, y: floorToY(op.floor), z: op.pos.z };
          enemy.floor = op.floor;
        }
        op.carryingBodyId = null;
        setOperativeFeedback(op, 'Body placed on ground');
      }
      op.pendingCommand = null;
      break;
    }

    case 'hide_body': {
      const spot = world.interactables.find((it) => it.id === cmd.interactableId);
      if (spot && spot.type === 'hiding_spot' && op.carryingBodyId) {
        if (spot.hiddenBodyIds.length < spot.capacity) {
          const enemy = world.enemies.find((e) => e.id === op.carryingBodyId);
          if (enemy) {
            enemy.carriedByOperativeId = null;
            enemy.hiddenInId = spot.id;
            enemy.pos = { ...spot.pos };
            spot.hiddenBodyIds.push(enemy.id);
            op.carryingBodyId = null;
            setOperativeFeedback(op, `Concealed body in ${spot.name}`);
          }
        } else {
          setOperativeFeedback(op, `${spot.name} is full`);
        }
      }
      op.pendingCommand = null;
      break;
    }

    case 'door': {
      const door = world.doors.find((d) => d.id === cmd.doorId);
      if (door) {
        if (door.state === 'locked') {
          if (cmd.action === 'lockpick' && op.role === 'engineer') {
            beginAbilityExecution(world, op, 'lockpick_door', door.id);
          } else {
            // Check if any operative or looted key unlocks it
            const hasKey = door.keyId
              ? world.enemies.some((e) => e.looted && e.keyIds.includes(door.keyId!))
              : false;
            if (hasKey) {
              door.state = 'open';
              setOperativeFeedback(op, `Unlocked ${door.name} with captured key`);
              world.events.push({ type: 'door', pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
            } else {
              setOperativeFeedback(op, `${door.name} is LOCKED — needs Engineer lockpick or key`);
            }
          }
        } else {
          door.state = door.state === 'open' ? 'closed' : 'open';
          world.events.push({ type: 'door', pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
          setOperativeFeedback(op, `${door.name} ${door.state}`);
        }
      }
      op.pendingCommand = null;
      break;
    }

    case 'interact': {
      const inter = world.interactables.find((it) => it.id === cmd.interactableId);
      if (!inter) {
        op.pendingCommand = null;
        return;
      }

      if (inter.requiredRoles && inter.requiredRoles.length > 0 && !inter.requiredRoles.includes(op.role)) {
        setOperativeFeedback(
          op,
          `Requires specialist: ${inter.requiredRoles.join(' / ').replace(/_/g, ' ')}`,
        );
        op.pendingCommand = null;
        return;
      }

      switch (inter.type) {
        case 'light_switch':
        case 'generator':
        case 'electric_panel': {
          inter.state = inter.state === 'active' ? 'inactive' : 'active';
          recalculateZoneLighting(world);
          emitSoundEvent(world, op.id, 'player', 'sabotage', inter.pos, inter.floor, 5.5, 0.7);
          world.events.push({ type: 'switch', pos: inter.pos, floor: inter.floor, text: `${inter.name} switched ${inter.state}` });
          setOperativeFeedback(op, `${inter.name}: ${inter.state.toUpperCase()}`);
          break;
        }
        case 'supply_crate': {
          if (inter.state !== 'looted') {
            op.reserveAmmo += inter.ammoAmount;
            if (inter.gadgetRefill) {
              for (const abId of Object.keys(op.abilityCharges)) {
                const def = ABILITIES[abId];
                if (def && def.defaultCharges !== null) {
                  op.abilityCharges[abId] = def.defaultCharges;
                }
              }
              // A boat already in the water is the one charge. A crate must not mint a second.
              if (world.vehicles.some((v) => v.type === 'inflatable_boat' && v.state !== 'destroyed' && v.driverOperativeId === op.id)) {
                op.abilityCharges.deploy_boat = 0;
              }
            }
            inter.state = 'looted';
            setOperativeFeedback(op, `Resupplied (+${inter.ammoAmount} ammo & gadgets refilled)`);
          } else {
            setOperativeFeedback(op, 'Supply crate already depleted');
          }
          break;
        }
        case 'intel_doc':
        case 'cargo_crate':
        case 'evidence_files': {
          if (inter.state !== 'looted' && inter.state !== 'destroyed') {
            inter.state = 'looted';
            if (!world.stats.intelRecoveredIds.includes(inter.id)) {
              world.stats.intelRecoveredIds.push(inter.id);
            }
            if (inter.intelReveals) {
              for (const eId of inter.intelReveals) {
                const en = world.enemies.find((e) => e.id === eId);
                if (en) {
                  en.spottedByPlayer = true;
                  en.patrolRevealed = true;
                  en.uncertainPos = null;
                }
              }
            }
            world.events.push({ type: 'intel', pos: inter.pos, floor: inter.floor, text: `Secured ${inter.name}` });
            setOperativeFeedback(op, `Secured ${inter.name}`);
          }
          break;
        }
        case 'captive': {
          if (inter.state !== 'rescued') {
            inter.state = 'rescued';
            world.events.push({ type: 'objective', pos: inter.pos, floor: inter.floor, text: `${inter.name} rescued!` });
            setOperativeFeedback(op, `${inter.name} freed and moving to safe house!`);
          }
          break;
        }
        case 'radio_console':
        case 'alarm_panel': {
          inter.state = 'inactive';
          world.radioDisabled = true;
          spawnEvidence(world, 'damaged_infra', inter.pos, inter.floor);
          setOperativeFeedback(op, `${inter.name} disabled — enemy radio escalated comms blocked`);
          break;
        }
        case 'hiding_spot': {
          if (op.carryingBodyId) {
            executeImmediateCommand(world, op, { type: 'hide_body', interactableId: inter.id }, rng);
            return;
          }
          setOperativeFeedback(op, `${inter.name} (${inter.hiddenBodyIds.length}/${inter.capacity} bodies hidden)`);
          break;
        }
        case 'radar_dish':
        case 'comms_tower':
        case 'fuel_tank': {
          if (op.role === 'sapper' || op.role === 'marine') {
            const abId = op.role === 'sapper' ? 'plant_c4' : 'water_charge';
            beginAbilityExecution(world, op, abId, inter.id);
          } else {
            setOperativeFeedback(op, `Requires Sapper C4 or demolition charge to destroy ${inter.name}`);
          }
          break;
        }
        case 'wire_fence': {
          if (op.role === 'sapper') {
            beginAbilityExecution(world, op, 'cut_wire', inter.id);
          } else {
            setOperativeFeedback(op, 'Requires Sapper wire cutters to breach fence');
          }
          break;
        }
      }
      op.pendingCommand = null;
      break;
    }

    case 'vehicle': {
      const veh = world.vehicles.find((v) => v.id === cmd.vehicleId);
      if (veh) {
        if (veh.type === 'inflatable_boat' && cmd.action === 'board') {
          boardInflatableBoat(world, op, veh);
          op.pendingCommand = null;
          break;
        }
        if (veh.type === 'inflatable_boat' && cmd.action === 'pack') {
          packInflatableBoat(world, op, veh);
          op.pendingCommand = null;
          break;
        }
        if (cmd.action === 'sabotage') {
          if (op.role === 'engineer' || op.role === 'sapper') {
            veh.state = 'sabotaged';
            spawnEvidence(world, 'damaged_infra', veh.pos, veh.floor);
            setOperativeFeedback(op, `Sabotaged ${veh.name}`);
          } else {
            setOperativeFeedback(op, 'Requires Engineer or Sapper to sabotage vehicle');
          }
        } else if (cmd.action === 'drive' && veh.drivable && veh.state === 'parked') {
          veh.driverOperativeId = op.id;
          veh.state = 'driven';
          op.drivingVehicleId = veh.id;
          setOperativeFeedback(op, `Driving ${veh.name}`);
        }
      }
      op.pendingCommand = null;
      break;
    }

    case 'clean_evidence': {
      if (cleanEvidence(world, cmd.evidenceId)) {
        setOperativeFeedback(op, 'Evidence concealed');
      }
      op.pendingCommand = null;
      break;
    }

    case 'ability': {
      beginAbilityExecution(
        world,
        op,
        cmd.abilityId,
        cmd.targetEntityId,
        cmd.targetPos,
        cmd.targetFloor,
      );
      op.pendingCommand = null;
      break;
    }

    case 'extract': {
      const allPrimaryDone = world.objectives
        .filter((o) => o.kind === 'primary' && o.type !== 'extract')
        .every((o) => o.status === 'completed');
      if (!allPrimaryDone) {
        setOperativeFeedback(op, 'Complete all primary objectives before extraction!');
      } else {
        op.extracted = true;
        op.selected = false;
        world.events.push({ type: 'extract', pos: op.pos, floor: op.floor, text: `${op.codename} extracted!` });
      }
      op.pendingCommand = null;
      break;
    }
  }
};

export const updateOperatives = (
  world: WorldState,
  dt: number,
  rng: SeededRng,
): void => {
  for (let i = 0; i < world.operatives.length; i++) {
    const op = world.operatives[i];
    if (!op || !op.alive || op.extracted) continue;

    // Tick cooldowns & feedback
    if (op.feedbackTimer > 0) {
      op.feedbackTimer -= dt;
      if (op.feedbackTimer <= 0) op.lastFeedback = null;
    }
    for (const abId of Object.keys(op.abilityCooldowns)) {
      const rem = op.abilityCooldowns[abId] ?? 0;
      if (rem > 0) op.abilityCooldowns[abId] = Math.max(0, rem - dt);
    }

    // Active channeled action progress
    if (op.activeAction) {
      op.activeAction.elapsed += dt;
      if (op.activeAction.elapsed >= op.activeAction.duration) {
        // Defer completion through abilities helper imported above
        // (handled inside engine step to avoid circular ref)
      }
      continue;
    }

    // Passengers stay seated. The boat update moves them.
    if (op.aboardBoatId) {
      if (op.pendingCommand?.type === 'fire_at') {
        executeImmediateCommand(world, op, op.pendingCommand, rng);
      }
      op.oxygen = Math.min(DIVE_OXYGEN_SEC, op.oxygen + dt * 8);
      continue;
    }

    const profile = getOperativeProfile(op.role);

    // Follow movement path
    if (op.pathIndex < op.path.length) {
      const wp = op.path[op.pathIndex]!;
      // Prone operatives always crawl, even when ordered to run
      const running = op.moveMode === 'run' && op.stance !== 'prone';
      const speedBase = running ? profile.runSpeed : profile.walkSpeed;
      const stanceMult = op.stance === 'prone' ? 0.42 : 1.0;
      const carryMult = op.carryingBodyId ? profile.carrySpeedMultiplier : 1.0;
      const waterMult = op.inWater ? 0.65 : 1.0;
      const speed = speedBase * stanceMult * carryMult * waterMult;

      // Auto-open unlocked closed doors along path
      const nearbyDoor = findBlockingDoorNear(world, op.pos.x, op.pos.z, op.floor, 1.35);
      if (nearbyDoor && nearbyDoor.state === 'closed') {
        nearbyDoor.state = 'open';
        world.events.push({ type: 'door', pos: { x: nearbyDoor.x, y: floorToY(nearbyDoor.floor), z: nearbyDoor.z }, floor: nearbyDoor.floor });
      }

      // Floor link jump when reaching a link node
      if (wp.floor !== op.floor) {
        op.floor = wp.floor;
        op.pos.x = wp.x;
        op.pos.y = floorToY(wp.floor);
        op.pos.z = wp.z;
        op.pathIndex += 1;
      } else {
        const dx = wp.x - op.pos.x;
        const dz = wp.z - op.pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= 0.28) {
          op.pathIndex += 1;
        } else {
          let vx = (dx / dist) * speed;
          let vz = (dz / dist) * speed;

          // Local steering / separation from other operatives so groups don't deadlock in doorways (PRD 18.6)
          for (let j = 0; j < world.operatives.length; j++) {
            const other = world.operatives[j];
            if (!other || other.id === op.id || !other.alive || other.extracted || other.floor !== op.floor) {
              continue;
            }
            const sx = op.pos.x - other.pos.x;
            const sz = op.pos.z - other.pos.z;
            const sDist = Math.hypot(sx, sz);
            if (sDist > 0.01 && sDist < 0.92) {
              const push = ((0.92 - sDist) / 0.92) * 2.2;
              vx += (sx / sDist) * push;
              vz += (sz / sDist) * push;
            }
          }

          const nextX = op.pos.x + vx * dt;
          const nextZ = op.pos.z + vz * dt;
          const resolved = resolveWallPushout(world, nextX, nextZ, op.floor);
          op.pos.x = resolved.x;
          op.pos.z = resolved.z;
          op.pos.y = floorToY(op.floor);

          const targetFacing = angleBetweenXZ(0, 0, dx, dz);
          op.facing = rotateTowards(op.facing, targetFacing, 9.5 * dt);
          op.walkCycle += speed * dt * 2.6;

          // Footsteps. A diver under the surface is silent. Packed ice is louder than snow and leaves no track.
          const zone = getFloorZoneAt(world, op.pos.x, op.pos.z, op.floor);
          const onIce = zone?.surface === 'ice';
          const steppingWater = zone?.surface === 'water';
          if (!steppingWater && running && world.tick % 14 === 0) {
            emitSoundEvent(world, op.id, 'player', 'footstep', op.pos, op.floor, onIce ? 13.5 : 9.0, onIce ? 1 : 0.85);
          } else if (!steppingWater && !running && op.stance === 'standing' && world.tick % 24 === 0) {
            emitSoundEvent(world, op.id, 'player', 'footstep', op.pos, op.floor, onIce ? 6.5 : 3.8, onIce ? 0.7 : 0.48);
          }

          // Footprints on snow. Packed ice shows the walker, and a diver leaves bubbles rather than a trail on the bottom.
          if (zone && zone.surface === 'snow') {
            op.footprintAccum += speed * dt;
            if (op.footprintAccum >= 1.5) {
              op.footprintAccum = 0;
              spawnEvidence(world, 'footprint', op.pos, op.floor);
            }
          }
        }
      }
    }

    // Update carried body position
    if (op.carryingBodyId) {
      const body = world.enemies.find((e) => e.id === op.carryingBodyId);
      if (body) {
        body.pos.x = op.pos.x - Math.cos(op.facing) * 0.45;
        body.pos.z = op.pos.z - Math.sin(op.facing) * 0.45;
        body.pos.y = op.pos.y;
        body.floor = op.floor;
      }
    }

    // Update driven vehicle position
    if (op.drivingVehicleId) {
      const veh = world.vehicles.find((v) => v.id === op.drivingVehicleId);
      if (veh) {
        veh.pos.x = op.pos.x;
        veh.pos.z = op.pos.z;
        veh.facing = op.facing;
      }
    }

    // Update environment flags
    const zone = getFloorZoneAt(world, op.pos.x, op.pos.z, op.floor);
    op.inWater = zone?.surface === 'water';
    if (op.role === 'marine') {
      if (op.inWater && op.divingKitEquipped) op.oxygen = Math.max(0, op.oxygen - dt);
      else op.oxygen = Math.min(DIVE_OXYGEN_SEC, op.oxygen + dt * 8);
    }
    if (op.inWater && op.divingKitEquipped && op.oxygen <= 0 && !op.activeAction) {
      op.hypoxiaSec += dt;
      const goal = op.targetPos;
      const goalZone = goal ? getFloorZoneAt(world, goal.x, goal.z, op.targetFloor ?? op.floor) : null;
      const headingOut = Boolean(goalZone && goalZone.surface !== 'water' && op.pathIndex < op.path.length);
      if (!headingOut) {
        if (op.path.length === 0 && (op.hypoxiaSec < 0.1 || world.tick % 15 === 0)) {
          const land = nearestWalkableLand(world, op.pos.x, op.pos.z, 28);
          if (land) {
            issueOperativeCommand(world, op, { type: 'move', pos: land, floor: op.floor, moveMode: 'walk' });
            setOperativeFeedback(op, 'Rebreather empty — making for the shore.');
          }
        }
        if (op.hypoxiaSec > 2.5) damageOperative(world, op, 14 * dt, 'drowned');
      }
    } else {
      op.hypoxiaSec = 0;
    }
    const lightInfo = computeLightingAt(world, op.pos.x, op.pos.z, op.floor);
    op.inShadow = lightInfo.inShadow;
    op.inCover = isNearLowCover(world, op.pos.x, op.pos.z, op.floor);

    // Execute pending command once in range or path complete
    if (op.pendingCommand) {
      const approach = getCommandApproachPosition(world, op, op.pendingCommand);
      if (!approach) {
        op.pendingCommand = null;
      } else {
        const dist = dist2D(op.pos.x, op.pos.z, approach.pos.x, approach.pos.z);
        const reached =
          (op.floor === approach.floor && dist <= approach.stopDist + 0.35) ||
          op.pathIndex >= op.path.length;
        if (reached) {
          op.path = [];
          op.pathIndex = 0;
          executeImmediateCommand(world, op, op.pendingCommand, rng);
        }
      }
    }
  }

  updateInflatableBoats(world, dt);

  // Update sync plan readiness & execution
  updateSyncPlan(world, rng);
};
