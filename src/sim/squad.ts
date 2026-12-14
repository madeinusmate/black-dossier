import { ABILITIES, getOperativeProfile } from '../data/roster';
import { beginAbilityExecution, setOperativeFeedback, validateAbility } from './abilities';
import { beginBodyAction, bodyOrderProblem, isBodyOrder } from './bodyActions';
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
  isSegmentBlockedForMovement,
  recalculateZoneLighting,
  resolveWallPushout,
} from './collision';
import { WEAPON_BUSY_REASONS, damageOperative, fireOperativeWeaponAtPoint } from './combat';
import { cleanEvidence, spawnEvidence } from './evidence';
import { angleBetweenXZ, angleDiff, CLIMB_HOLD_SEC, dist2D, floorToY, getDoorSegment, pointToSegmentDist, raySegmentIntersectionT, rotateTowards, segmentsIntersect, strideScale, WALK_CYCLE_PER_METRE } from './math';
import { computeGroupDestinationOffsets, findMultiFloorPath } from './navigation';
import type { SeededRng } from './rng';
import { climbKindAt, emitClimb, emitFootstep, emitSoundEvent } from './sound';
import { hasLineOfSight } from './vision';
import type {
  DoorEntity,
  FloorId,
  MoveMode,
  OperativeCommand,
  OperativeState,
  PathNode,
  Vec3,
  WorldState,
} from './types';

const pathTravel = (nodes: PathNode[]): number => {
  let travelled = 0;
  for (let i = 1; i < nodes.length; i++) {
    travelled += dist2D(nodes[i - 1]!.x, nodes[i - 1]!.z, nodes[i]!.x, nodes[i]!.z);
  }
  return travelled;
};

/** A see-through fence crossed by the straight line. Stand on the near side instead of marching around the compound. */
const standOffFence = (
  world: WorldState,
  from: Vec3,
  goal: Vec3,
  floor: FloorId,
  canSwim: boolean,
): Vec3 | null => {
  const dx = goal.x - from.x;
  const dz = goal.z - from.z;
  const len = Math.hypot(dx, dz);
  if (len < 5) return null;
  let nearest = Infinity;
  let hitX = 0;
  let hitZ = 0;
  for (const wall of world.walls) {
    if (wall.floor !== floor || wall.material !== 'fence' || !wall.blocksMovement || wall.blocksVision) continue;
    const t = raySegmentIntersectionT(from.x, from.z, dx, dz, wall.x1, wall.z1, wall.x2, wall.z2);
    if (t === null || t < 0.08 || t > 0.96 || t >= nearest) continue;
    nearest = t;
    hitX = from.x + dx * t;
    hitZ = from.z + dz * t;
  }
  if (!Number.isFinite(nearest)) return null;
  const ux = dx / len;
  const uz = dz / len;
  for (let back = 0.8; back <= 2.2; back += 0.35) {
    const x = hitX - ux * back;
    const z = hitZ - uz * back;
    if (isPointWalkableOnFloor(world, x, z, floor, canSwim, 0.35)) {
      return { x, y: floorToY(floor), z };
    }
  }
  return null;
};

const firstDoorOnPath = (world: WorldState, path: PathNode[]): DoorEntity | null => {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (a.floor !== b.floor) continue;
    for (const door of world.doors) {
      if (door.floor !== a.floor || door.state === 'locked') continue;
      const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
      const crosses = segmentsIntersect(a.x, a.z, b.x, b.z, seg.x1, seg.z1, seg.x2, seg.z2);
      const near = pointToSegmentDist(door.x, door.z, a.x, a.z, b.x, b.z) < 1.5;
      if (crosses || near) return door;
    }
  }
  return null;
};

const lockedDoorOnRoute = (
  world: WorldState,
  from: Vec3,
  fromFloor: FloorId,
  goal: Vec3,
  goalFloor: FloorId,
  canSwim: boolean,
  role: OperativeState['role'],
): DoorEntity | null => {
  const path = findMultiFloorPath(world, from, fromFloor, goal, goalFloor, {
    canSwim,
    role,
    canOpenUnlockedDoors: true,
    allowLockedDoors: true,
  });
  if (!path || path.length < 2) return null;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (a.floor !== b.floor) continue;
    for (const door of world.doors) {
      if (door.state !== 'locked' || door.floor !== a.floor) continue;
      const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
      const crosses = segmentsIntersect(a.x, a.z, b.x, b.z, seg.x1, seg.z1, seg.x2, seg.z2);
      const near = pointToSegmentDist(door.x, door.z, a.x, a.z, b.x, b.z) < 1.6;
      if (crosses || near) return door;
    }
  }
  return null;
};

/** The route a ground click would walk, drawn before the order exists. Does not touch the operative. */
export const previewMovePath = (
  world: WorldState,
  op: OperativeState,
  goal: Vec3,
  goalFloor: FloorId,
  moveMode: MoveMode,
  fromTail = false,
): PathNode[] | null => {
  if (!op.alive || op.extracted || op.aboardBoatId) return null;
  const tail = fromTail && op.pathIndex < op.path.length ? op.path.at(-1) : undefined;
  const origin = tail ?? op.pos;
  const floor = tail?.floor ?? op.floor;
  const path = findMultiFloorPath(world, origin, floor, goal, goalFloor, {
    canSwim: navCanTraverseWater(op),
    role: op.role,
    canOpenUnlockedDoors: true,
    countRequest: false,
  });
  if (!path || path.length === 0) return null;
  for (const node of path) node.pace = moveMode;
  return path;
};

export const selectOperatives = (
  world: WorldState,
  ids: string[],
  additive = false,
): void => {
  const idSet = new Set(ids);
  if (ids.length && !world.operatives.some((op) => idSet.has(op.id) && op.alive && !op.extracted)) return;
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

export const assignControlGroup = (world: WorldState, groupNum: number): boolean => {
  const selectedIds = world.operatives
    .filter((o) => o.selected && o.alive && !o.extracted)
    .map((o) => o.id);
  if (!selectedIds.length) return false;
  world.controlGroups[groupNum] = selectedIds;
  return true;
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
  const anyStanding = selected.some((op) => op.stance === 'standing' && !op.carryingBodyId && !op.drivingVehicleId && !op.aboardBoatId && !op.activeAction?.bodyOrder);
  const next = anyStanding ? 'prone' : 'standing';
  for (let i = 0; i < selected.length; i++) {
    const op = selected[i]!;
    // A carried body has to be put down before lying flat
    if (op.activeAction?.bodyOrder || op.drivingVehicleId || op.aboardBoatId) continue;
    if (op.carryingBodyId) {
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
  op.climbTimer = 0;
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
      return { pos: cmd.pos, floor: cmd.floor, stopDist: 0.001 };
    case 'fire_at':
      // Shooting never walks: the operative fires from where he stands
      return { pos: op.pos, floor: op.floor, stopDist: Infinity };
    case 'takedown':
    case 'restrain':
    case 'loot_body':
    case 'carry_body': {
      const e = world.enemies.find((en) => en.id === cmd.targetEnemyId);
      if (!e) return null;
      return { pos: e.pos, floor: e.floor, stopDist: cmd.type === 'takedown' ? 1.6 : 1.25 };
    }
    case 'drop_body':
      return { pos: cmd.pos, floor: cmd.floor, stopDist: 1.05 };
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
  mode: 'replace' | 'append' | 'stage' = 'replace',
): boolean => {
  if (!op.alive || op.extracted) return false;

  let order = cmd;
  const staged = world.syncPlan?.slots.some((slot) => slot.operativeId === op.id);
  if (mode === 'append' && (order.type !== 'move' || staged || op.aboardBoatId || op.activeAction || (op.pendingCommand && op.pendingCommand.type !== 'move'))) {
    setOperativeFeedback(op, 'Queue waypoints on a movement order only');
    return false;
  }
  if (mode === 'stage' && (op.aboardBoatId || (order.type === 'vehicle' && order.action === 'exit'))) {
    setOperativeFeedback(op, 'Leave sync mode to disembark or steer');
    return false;
  }
  if (op.drivingVehicleId && order.type !== 'move' && !(order.type === 'vehicle' && order.action === 'exit' && order.vehicleId === op.drivingVehicleId)) {
    setOperativeFeedback(op, 'Exit the vehicle first');
    return false;
  }
  if (order.type === 'interact' && op.carryingBodyId) {
    const { interactableId } = order;
    const spot = world.interactables.find((item) => item.id === interactableId);
    if (spot?.type === 'hiding_spot') order = { type: 'hide_body', interactableId: spot.id };
  }
  if (isBodyOrder(order)) {
    const reason = bodyOrderProblem(world, op, order);
    if (reason) {
      setOperativeFeedback(op, reason);
      return false;
    }
  }
  if (op.carryingBodyId && (order.type === 'extract' || (order.type === 'vehicle' && order.action === 'drive'))) {
    setOperativeFeedback(op, 'Put the body down first');
    return false;
  }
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

  // Vehicle exit command
  if (order.type === 'vehicle' && order.action === 'exit') {
    if (op.drivingVehicleId) {
      if (staged) cancelSyncAction(world);
      cancelOperativeCommand(op);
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

  const tail = mode === 'append' && op.pathIndex < op.path.length ? op.path.at(-1) : undefined;
  if (tail && op.path.slice(op.pathIndex).filter((node) => node.waypoint).length >= 11) {
    setOperativeFeedback(op, 'Route full · 12 destinations');
    return false;
  }
  const origin = tail ?? op.pos;
  const floor = tail?.floor ?? op.floor;
  const straight = dist2D(origin.x, origin.z, approach.pos.x, approach.pos.z);
  const alreadyInRange = floor === approach.floor && straight <= approach.stopDist &&
    (!isBodyOrder(order) || !isSegmentBlockedForMovement(world, origin.x, origin.z, approach.pos.x, approach.pos.z, floor));
  if (tail && alreadyInRange) return true;

  const swim = navCanTraverseWater(op);
  const path = alreadyInRange ? [] : findMultiFloorPath(
    world,
    origin,
    floor,
    approach.pos,
    approach.floor,
    {
      canSwim: swim,
      role: op.role,
      canOpenUnlockedDoors: true,
    },
  );

  if (!path || (!alreadyInRange && path.length === 0)) {
    if (order.type === 'move') {
      const locked = lockedDoorOnRoute(world, origin, floor, approach.pos, approach.floor, swim, op.role);
      if (locked) {
        const reason = `${locked.name} is locked.`;
        setOperativeFeedback(op, reason);
        world.events.push({ type: 'feedback', entityId: op.id, text: `${op.codename}: ${reason}` });
        return false;
      }
    }
    let reason = 'Destination unreachable (locked door or blocked path)';
    if (!swim) {
      const byWater = findMultiFloorPath(world, origin, floor, approach.pos, approach.floor, {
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

  let chosen = path;
  let target = approach.pos;
  if (order.type === 'move' && floor === approach.floor && straight < 48 && pathTravel(path) > straight * 2.4) {
    const beside = standOffFence(world, origin, approach.pos, floor, swim);
    if (beside) {
      const alongWire = findMultiFloorPath(world, origin, floor, beside, floor, {
        canSwim: swim,
        role: op.role,
        canOpenUnlockedDoors: true,
      });
      if (alongWire && alongWire.length > 0 && pathTravel(alongWire) < pathTravel(path) * 0.55) {
        chosen = alongWire;
        target = beside;
        setOperativeFeedback(op, 'The wire is in the way.');
      }
    }
  }

  if (order.type === 'move') {
    for (const node of chosen) node.pace = order.moveMode;
  }
  if (tail) {
    tail.waypoint = true;
    op.path = op.path.slice(op.pathIndex).concat(chosen);
    op.pathIndex = 0;
  } else {
    if (staged && mode !== 'stage') cancelSyncAction(world);
    cancelOperativeCommand(op);
    op.moveMode = order.type === 'move' ? order.moveMode : 'walk';
    op.path = chosen;
  }
  op.pendingCommand = order;
  op.targetPos = { ...target };
  op.targetFloor = approach.floor;
  if (order.type === 'move' && target === approach.pos) {
    const doorway = firstDoorOnPath(world, chosen);
    if (doorway) setOperativeFeedback(op, `Through ${doorway.name}.`);
  }
  return true;
};

export const issueGroupMoveCommand = (
  world: WorldState,
  operativeIds: string[],
  pos: Vec3,
  floor: FloorId,
  moveMode: MoveMode,
  mode: 'replace' | 'append' | 'stage' = 'replace',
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
    if (op.aboardBoatId && mode === 'replace') {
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

    const command = { type: 'move', pos: dest, floor, moveMode } as const;
    if (mode === 'stage' ? stageSyncAction(world, op.id, command) : issueOperativeCommand(world, op, command, mode)) {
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
  if (!issueOperativeCommand(world, op, command, 'stage')) return false;
  const stagedOrder = op.pendingCommand ?? command;
  op.pendingCommand = null;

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
    command: stagedOrder,
    ready: false,
    statusReason: 'Moving into position',
  };
  if (existingIdx >= 0) {
    world.syncPlan.slots[existingIdx] = slot;
  } else {
    world.syncPlan.slots.push(slot);
  }
  world.syncPlan.state = 'staging';

  if (stagedOrder.type === 'move' || !op.path.length) {
    slot.ready = true;
    slot.statusReason = 'Ready';
  }

  setOperativeFeedback(op, 'Assigned to Synchronized Action');
  return true;
};

export const releaseSingleSync = (world: WorldState): boolean => {
  const slot = world.syncPlan?.slots[0];
  if (!slot || world.syncPlan?.slots.length !== 1) return false;
  const op = world.operatives.find((peer) => peer.id === slot.operativeId);
  if (!op || !op.alive || op.extracted) return false;
  op.pendingCommand = slot.command;
  world.syncPlan = null;
  setOperativeFeedback(op, 'Order released');
  return true;
};

export const cancelSyncAction = (world: WorldState, reason = 'Cancelled by commander'): void => {
  if (!world.syncPlan) return;
  for (const slot of world.syncPlan.slots) {
    const op = world.operatives.find((peer) => peer.id === slot.operativeId);
    if (!op || !op.alive || op.extracted) continue;
    cancelOperativeCommand(op);
    setOperativeFeedback(op, reason);
  }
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
      cancelSyncAction(world, plan.failReason);
      return;
    }

    if (slot.command.type === 'move') continue;

    const approach = getCommandApproachPosition(world, op, slot.command);
    if (!approach || (isBodyOrder(slot.command) && bodyOrderProblem(world, op, slot.command))) {
      plan.state = 'failed';
      plan.failReason = `Target invalidated for ${op.codename}`;
      world.events.push({ type: 'feedback', text: `SYNC ABORTED: ${plan.failReason}` });
      cancelSyncAction(world, plan.failReason);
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
        cancelSyncAction(world, plan.failReason);
        return;
      }
    }

    const dist = dist2D(op.pos.x, op.pos.z, approach.pos.x, approach.pos.z);
    const handling = isBodyOrder(slot.command);
    if (op.floor === approach.floor && dist <= approach.stopDist + (handling ? 0 : 0.35) &&
        (!handling || !isSegmentBlockedForMovement(world, op.pos.x, op.pos.z, approach.pos.x, approach.pos.z, op.floor))) {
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
      if (op.pathIndex >= op.path.length) {
        cancelSyncAction(world, `${op.codename}: target moved out of reach`);
        return;
      }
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
        if (slot.command.type === 'move') op.pendingCommand = slot.command;
        else executeImmediateCommand(world, op, slot.command, rng);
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

    case 'restrain':
    case 'loot_body':
    case 'carry_body':
    case 'drop_body':
    case 'hide_body':
      op.pendingCommand = null;
      beginBodyAction(world, op, cmd);
      break;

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
              world.events.push({ type: 'door', doorState: door.state, pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
            } else {
              setOperativeFeedback(op, `${door.name} is LOCKED — needs Engineer lockpick or key`);
              world.events.push({ type: 'door', doorState: door.state, pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
            }
          }
        } else {
          door.state = door.state === 'open' ? 'closed' : 'open';
          world.events.push({ type: 'door', doorState: door.state, pos: { x: door.x, y: floorToY(door.floor), z: door.z }, floor: door.floor });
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
          if (inter.state === 'inactive') {
            setOperativeFeedback(op, `${inter.name} already inactive`);
            break;
          }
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
          if (veh.state === 'sabotaged' || veh.state === 'destroyed') {
            setOperativeFeedback(op, `${veh.name} already disabled`);
          } else if (op.role === 'engineer' || op.role === 'sapper') {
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

    if (op.activeAction) {
      op.activeAction.elapsed += dt;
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
    const holdingMove = world.syncPlan?.slots.some((slot) => slot.operativeId === op.id && slot.command.type === 'move');
    if (!holdingMove && op.pathIndex < op.path.length) {
      const wp = op.path[op.pathIndex]!;
      if (wp.pace) op.moveMode = wp.pace;
      // Prone operatives always crawl, even when ordered to run
      const running = op.moveMode === 'run' && op.stance !== 'prone';
      const driving = Boolean(op.drivingVehicleId);
      const speedBase = running ? profile.runSpeed : profile.walkSpeed;
      const stanceMult = op.stance === 'prone' ? 0.42 : 1.0;
      const carryMult = op.carryingBodyId ? profile.carrySpeedMultiplier : 1.0;
      const underfoot = getFloorZoneAt(world, op.pos.x, op.pos.z, op.floor);
      const waterMult = op.inWater || underfoot?.surface === 'wade' ? 0.72 : 1.0;
      // A truck keeps rolling, slower than a man on foot.
      const driveMult = driving ? 0.78 : 1;
      const speed = speedBase * stanceMult * carryMult * waterMult * driveMult;

      // Auto-open unlocked closed doors along path
      const nearbyDoor = findBlockingDoorNear(world, op.pos.x, op.pos.z, op.floor, 1.35);
      const segment = nearbyDoor && nearbyDoor.state === 'closed'
        ? getDoorSegment(nearbyDoor.x, nearbyDoor.z, nearbyDoor.orientation, nearbyDoor.width) : null;
      if (nearbyDoor && segment && wp.floor === op.floor && segmentsIntersect(op.pos.x, op.pos.z, wp.x, wp.z, segment.x1, segment.z1, segment.x2, segment.z2)) {
        nearbyDoor.state = 'open';
        world.events.push({ type: 'door', doorState: nearbyDoor.state, pos: { x: nearbyDoor.x, y: floorToY(nearbyDoor.floor), z: nearbyDoor.z }, floor: nearbyDoor.floor });
      }

      // Stay on the ladder or stair for a beat, then arrive on the other floor.
      if (wp.floor !== op.floor) {
        if (op.climbTimer <= 0) {
          op.climbTimer = CLIMB_HOLD_SEC;
          emitClimb(world, op.id, 'player', op.pos, op.floor, climbKindAt(world, op.pos.x, op.pos.z, op.floor, wp.floor));
        }
        op.climbTimer -= dt;
        op.facing = rotateTowards(op.facing, angleBetweenXZ(op.pos.x, op.pos.z, wp.x, wp.z), 8 * dt);
        op.walkCycle += dt * 2.4;
        if (op.climbTimer <= 0) {
          op.climbTimer = 0;
          const from = op.floor;
          op.floor = wp.floor;
          op.pos.x = wp.x;
          op.pos.y = floorToY(wp.floor);
          op.pos.z = wp.z;
          op.pathIndex += 1;
          emitClimb(world, op.id, 'player', op.pos, op.floor, climbKindAt(world, op.pos.x, op.pos.z, from, op.floor));
        }
      } else {
        const dx = wp.x - op.pos.x;
        const dz = wp.z - op.pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.001) {
          // A wide heading change pivots in place. A truck keeps rolling and yaws more slowly.
          const heading = angleBetweenXZ(0, 0, dx, dz);
          const stride = driving
            ? Math.max(0.7, strideScale(angleDiff(op.facing, heading)))
            : strideScale(angleDiff(op.facing, heading));
          const step = Math.min(dist, speed * dt * stride);
          let mx = (dx / dist) * step;
          let mz = (dz / dist) * step;

          // Local steering / separation from other operatives so groups don't deadlock in doorways (PRD 18.6)
          for (let j = 0; j < world.operatives.length; j++) {
            const other = world.operatives[j];
            if (!other || other.id === op.id || !other.alive || other.extracted || other.floor !== op.floor) {
              continue;
            }
            const sx = op.pos.x - other.pos.x;
            const sz = op.pos.z - other.pos.z;
            const sDist = Math.hypot(sx, sz);
            if (dist > step && sDist > 0.01 && sDist < 0.92) {
              const push = ((0.92 - sDist) / 0.92) * Math.min(step * 0.74, 2.2 * dt) * Math.min(1, dist);
              mx += (sx / sDist) * push;
              mz += (sz / sDist) * push;
            }
          }

          const prevX = op.pos.x;
          const prevZ = op.pos.z;
          const resolved = resolveWallPushout(world, op.pos.x + mx, op.pos.z + mz, op.floor);
          op.pos.x = resolved.x;
          op.pos.z = resolved.z;
          op.pos.y = floorToY(op.floor);

          const turn = angleDiff(op.facing, heading);
          const turnRate = driving ? 1.7 : 8 + Math.min(1, turn) * 14;
          op.facing = rotateTowards(op.facing, heading, turnRate * dt);
          const prevCycle = op.walkCycle;
          const moved = Math.hypot(op.pos.x - prevX, op.pos.z - prevZ);
          op.walkCycle += moved * WALK_CYCLE_PER_METRE;
          if (dist <= step) op.pathIndex += 1;
          const zoneNow = getFloorZoneAt(world, op.pos.x, op.pos.z, op.floor);
          if (zoneNow?.surface === 'snow' && !driving) {
            op.footprintAccum += moved;
            if (op.footprintAccum >= 1.5) {
              op.footprintAccum -= 1.5;
              spawnEvidence(world, 'footprint', op.pos, op.floor);
            }
          }
          const foot = Math.PI / 2;
          const submerged = zoneNow?.surface === 'water' && op.divingKitEquipped;
          if (
            moved > 0.002 &&
            Math.floor(op.walkCycle / foot) !== Math.floor(prevCycle / foot) &&
            !submerged &&
            !driving &&
            (running || op.stance === 'standing')
          ) {
            emitFootstep(world, op.id, 'player', op.pos, op.floor, running);
          }
          if (driving && moved > 0.002) {
            const recent = world.sounds.some(
              (s) => s.category === 'engine' && s.sourceId === op.id && world.tick - s.tick < 12,
            );
            if (!recent) emitSoundEvent(world, op.id, 'player', 'engine', op.pos, op.floor, 24, 0.9, 'engine');
          }
        } else {
          op.pathIndex += 1;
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
        const bodyTask = isBodyOrder(op.pendingCommand);
        const reached = op.pathIndex >= op.path.length || (op.pendingCommand.type !== 'move' &&
          op.floor === approach.floor && dist <= approach.stopDist + (bodyTask ? 0 : 0.35) &&
          (!bodyTask || !isSegmentBlockedForMovement(world, op.pos.x, op.pos.z, approach.pos.x, approach.pos.z, op.floor)));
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
