import { setOperativeFeedback } from './abilities';
import { isPointWalkableOnFloor, isSegmentBlockedForMovement } from './collision';
import { angleBetweenXZ, dist2D, floorToY } from './math';
import type { BodyOrder, OperativeCommand, OperativeState, WorldState } from './types';

const TASKS = {
  carry_body: { label: 'Lifting', duration: 0.96 },
  drop_body: { label: 'Setting down', duration: 0.7 },
  hide_body: { label: 'Stowing', duration: 0.92 },
  restrain: { label: 'Restraining', duration: 0.82 },
  loot_body: { label: 'Searching', duration: 0.68 },
};

export const isBodyOrder = (order: OperativeCommand): order is BodyOrder => Object.hasOwn(TASKS, order.type);

export const dropBeside = (world: WorldState, op: OperativeState): BodyOrder => {
  const position = { ...op.pos };
  for (const offset of [0, 1, -1, 2, -2, 3]) {
    const angle = op.facing + offset * Math.PI / 3;
    const nextX = op.pos.x + Math.cos(angle);
    const nextZ = op.pos.z + Math.sin(angle);
    if (!isPointWalkableOnFloor(world, nextX, nextZ, op.floor, false, 0.3)) continue;
    if (isSegmentBlockedForMovement(world, op.pos.x, op.pos.z, nextX, nextZ, op.floor)) continue;
    if (world.operatives.some((other) => other.alive && other.floor === op.floor && dist2D(nextX, nextZ, other.pos.x, other.pos.z) < 0.6)) continue;
    position.x = nextX;
    position.z = nextZ;
    break;
  }
  return { type: 'drop_body', pos: position, floor: op.floor };
};

export const bodyOrderProblem = (world: WorldState, op: OperativeState, order: BodyOrder): string | null => {
  if (op.drivingVehicleId || op.aboardBoatId || op.inWater) return 'Get back on foot first';
  if ('targetEnemyId' in order) {
    if (op.carryingBodyId) return 'Put the body down first';
    const body = world.enemies.find((enemy) => enemy.id === order.targetEnemyId);
    if (!body || body.bodyState === 'alive' || body.hiddenInId || body.carriedByOperativeId) return 'Body no longer available';
    if (order.type === 'restrain' && (body.restrained || body.bodyState !== 'unconscious')) return 'Cannot restrain this target';
    if (order.type === 'loot_body' && body.looted) return 'Already searched';
    if (world.operatives.some((peer) => peer !== op && peer.activeAction?.bodyOrder && peer.activeAction.targetEntityId === body.id)) {
      return 'Another operative is handling this body';
    }
  } else {
    if (!op.carryingBodyId) return 'Not carrying anyone';
    if (order.type === 'hide_body') {
      const spot = world.interactables.find((item) => item.id === order.interactableId);
      if (!spot || spot.type !== 'hiding_spot') return 'Choose a hiding place';
      if (spot.hiddenBodyIds.length >= spot.capacity) return `${spot.name} is full`;
    } else if (!isPointWalkableOnFloor(world, order.pos.x, order.pos.z, order.floor, false, 0.22)) {
      return 'Choose clear ground';
    }
  }
  return null;
};

export const beginBodyAction = (world: WorldState, op: OperativeState, order: BodyOrder): void => {
  const problem = bodyOrderProblem(world, op, order);
  if (problem) return setOperativeFeedback(op, problem);
  const target = order.type === 'hide_body' ? world.interactables.find((item) => item.id === order.interactableId)!
    : order.type === 'drop_body' ? order : world.enemies.find((enemy) => enemy.id === order.targetEnemyId)!;
  const { pos, floor } = target;
  const distance = dist2D(op.pos.x, op.pos.z, pos.x, pos.z);
  const reach = 'radius' in target ? target.radius + 1.1 : order.type === 'drop_body' ? 1.2 : 1.6;
  if (floor !== op.floor || distance > reach || isSegmentBlockedForMovement(world, op.pos.x, op.pos.z, pos.x, pos.z, floor)) {
    return setOperativeFeedback(op, 'Cannot reach from here');
  }
  if (distance > 0.05) op.facing = angleBetweenXZ(op.pos.x, op.pos.z, pos.x, pos.z);
  op.activeAction = {
    ...TASKS[order.type], abilityId: order.type, bodyOrder: order,
    targetEntityId: 'targetEnemyId' in order ? order.targetEnemyId : op.carryingBodyId,
    targetPos: { ...pos }, targetFloor: floor, elapsed: 0, interruptible: true,
  };
};

const rustle = (world: WorldState, op: OperativeState, text: string): void => {
  world.events.push({
    type: 'feedback',
    text,
    pos: { ...op.pos },
    floor: op.floor,
    entityId: op.id,
  });
};

export const finishBodyAction = (world: WorldState, op: OperativeState): void => {
  const action = op.activeAction;
  if (!action?.bodyOrder) return;
  op.activeAction = null;
  const order = action.bodyOrder;
  const problem = bodyOrderProblem(world, op, order);
  if (problem) return setOperativeFeedback(op, problem);
  const body = world.enemies.find((enemy) => enemy.id === action.targetEntityId);
  if (!body || body.floor !== op.floor || ('targetEnemyId' in order && dist2D(op.pos.x, op.pos.z, body.pos.x, body.pos.z) > 1.6)) {
    return setOperativeFeedback(op, 'Body no longer in reach');
  }
  switch (order.type) {
    case 'restrain':
      body.restrained = true;
      rustle(world, op, 'restrain');
      setOperativeFeedback(op, `Restrained ${body.name}`);
      break;
    case 'loot_body': {
      body.looted = true;
      op.reserveAmmo += body.lootAmmo;
      let message = `Collected +${body.lootAmmo} ammo`;
      if (body.intelId && !world.stats.intelRecoveredIds.includes(body.intelId)) {
        world.stats.intelRecoveredIds.push(body.intelId);
        message += ' + Intel dossier!';
        world.events.push({ type: 'intel', pos: body.pos, floor: body.floor, text: 'Recovered enemy intelligence!' });
      }
      rustle(world, op, 'loot');
      setOperativeFeedback(op, message);
      break;
    }
    case 'carry_body':
      op.stance = 'standing';
      op.carryingBodyId = body.id;
      body.carriedByOperativeId = op.id;
      body.pos = { ...op.pos };
      rustle(world, op, 'carry');
      setOperativeFeedback(op, `Carrying ${body.name}`);
      break;
    case 'drop_body':
      body.pos = { ...order.pos, y: floorToY(op.floor) };
      body.carriedByOperativeId = null;
      op.carryingBodyId = null;
      rustle(world, op, 'drop');
      setOperativeFeedback(op, 'Body placed on ground');
      break;
    case 'hide_body': {
      const spot = world.interactables.find((item) => item.id === order.interactableId)!;
      spot.hiddenBodyIds.push(body.id);
      body.hiddenInId = spot.id;
      body.pos = { ...spot.pos };
      body.carriedByOperativeId = null;
      op.carryingBodyId = null;
      rustle(world, op, 'hide');
      setOperativeFeedback(op, `Concealed in ${spot.name}`);
      break;
    }
  }
};
