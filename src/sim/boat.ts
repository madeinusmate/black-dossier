import { getFloorZoneAt, isPointWalkableOnFloor } from './collision';
import { angleBetweenXZ, dist2D, floorToY } from './math';
import { findMultiFloorPath } from './navigation';
import type { FloorId, OperativeState, PathNode, SimEvent, Vec3, VehicleEntity, WorldState } from './types';

/** Commandos rebreather: one minute submerged, then he has to leave the water. */
export const DIVE_OXYGEN_SEC = 60;
/** Pneumatic boat from Commandos: the whole squad fits, and it only moves on water. */
export const BOAT_CAPACITY = 6;
const BOAT_SPEED = 4.5;
const SHORE_OFFSETS: Array<[number, number]> = [
  [1.15, 0],
  [-1.15, 0],
  [0, 1.15],
  [0, -1.15],
  [1.7, 0],
  [-1.7, 0],
  [0, 1.7],
  [0, -1.7],
  [1.2, 1.2],
  [1.2, -1.2],
  [-1.2, 1.2],
  [-1.2, -1.2],
];
const SEATS: Array<[number, number]> = [
  [0.12, 0.02],
  [-0.42, 0.16],
  [-0.42, -0.16],
  [0.32, 0.2],
  [0.32, -0.2],
  [-0.02, 0],
];

const tell = (world: WorldState, op: OperativeState, text: string, boatAction?: SimEvent['boatAction']): void => {
  op.lastFeedback = text;
  op.feedbackTimer = 3.2;
  world.events.push({ type: 'feedback', entityId: op.id, pos: op.pos, floor: op.floor, boatAction, text: `${op.codename}: ${text}` });
};

const isWaterPoint = (world: WorldState, x: number, z: number): boolean => {
  const zone = getFloorZoneAt(world, x, z, 0);
  return zone?.surface === 'water' && isPointWalkableOnFloor(world, x, z, 0, true, 0.28, false, true);
};

const isLandPoint = (world: WorldState, x: number, z: number): boolean => {
  const zone = getFloorZoneAt(world, x, z, 0);
  if (!zone || zone.surface === 'water') return false;
  return isPointWalkableOnFloor(world, x, z, 0, false, 0.34);
};

const adjacentLand = (world: WorldState, x: number, z: number): Vec3 | null => {
  let best: Vec3 | null = null;
  let bestD = Infinity;
  for (let i = 0; i < SHORE_OFFSETS.length; i++) {
    const off = SHORE_OFFSETS[i]!;
    const lx = x + off[0];
    const lz = z + off[1];
    if (!isLandPoint(world, lx, lz)) continue;
    const d = off[0] * off[0] + off[1] * off[1];
    if (d < bestD) {
      bestD = d;
      best = { x: lx, y: floorToY(0), z: lz };
    }
  }
  return best;
};

/** Closest dry cell. Used to beach a diver whose rebreather has run out. */
export const nearestWalkableLand = (
  world: WorldState,
  x: number,
  z: number,
  maxRadius = 30,
): Vec3 | null => {
  if (isLandPoint(world, x, z)) return { x, y: floorToY(0), z };
  for (let r = 1; r <= maxRadius; r += 1) {
    const n = Math.max(8, Math.ceil(Math.PI * 2 * r));
    let best: Vec3 | null = null;
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const pz = z + Math.sin(a) * r;
      if (!isLandPoint(world, px, pz)) continue;
      const d = dist2D(x, z, px, pz);
      if (d < bestD) {
        bestD = d;
        best = { x: px, y: floorToY(0), z: pz };
      }
    }
    if (best) return best;
  }
  return null;
};

export interface BoatLaunchSpot {
  water: Vec3;
  land: Vec3;
}

/**
 * Where an inflatable can be set down.
 * A click on open water, from a diver already under, stays there.
 * From shore, the boat goes in the water beside the bank he can walk to.
 * `biasTowardFrom` pulls a mid-channel click onto his bank instead of the far one.
 */
export const resolveBoatLaunch = (
  world: WorldState,
  click: Vec3,
  from: Vec3,
  placeInOpenWater: boolean,
  biasTowardFrom: boolean,
): BoatLaunchSpot | null => {
  if (placeInOpenWater && isWaterPoint(world, click.x, click.z)) {
    const land = adjacentLand(world, click.x, click.z) ?? nearestWalkableLand(world, click.x, click.z, 18);
    return {
      water: { x: click.x, y: floorToY(0), z: click.z },
      land: land ?? { x: click.x, y: floorToY(0), z: click.z },
    };
  }
  if (isWaterPoint(world, click.x, click.z)) {
    const land = adjacentLand(world, click.x, click.z);
    if (land) return { water: { x: click.x, y: floorToY(0), z: click.z }, land };
  }

  let best: BoatLaunchSpot | null = null;
  let bestScore = Infinity;
  for (let r = 0; r <= 24; r += 1.25) {
    const n = r < 0.1 ? 1 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = click.x + Math.cos(a) * r;
      const z = click.z + Math.sin(a) * r;
      if (!isWaterPoint(world, x, z)) continue;
      const land = adjacentLand(world, x, z);
      if (!land) continue;
      const score =
        dist2D(x, z, click.x, click.z) + (biasTowardFrom ? dist2D(land.x, land.z, from.x, from.z) * 1.75 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { water: { x, y: floorToY(0), z }, land };
      }
    }
  }
  return best;
};

/** Kit on, air in the tank, hands free. This is the only way onto the water on foot. */
export const operativeMayEnterWater = (op: OperativeState): boolean =>
  op.role === 'marine' && op.divingKitEquipped && op.oxygen > 0.4 && !op.carryingBodyId && !op.aboardBoatId;

/** Already under: he can still path to a shore after the tank hits empty. */
export const navCanTraverseWater = (op: OperativeState): boolean =>
  operativeMayEnterWater(op) || (op.inWater && op.divingKitEquipped && !op.aboardBoatId);

export const canSurviveInWater = (op: OperativeState): boolean =>
  op.alive && op.role === 'marine' && op.divingKitEquipped && op.oxygen > 0;

export const waterEntryDenial = (op: OperativeState): string => {
  if (op.role !== 'marine') {
    return 'Only the marine swims, and only with the diving kit. Everyone else needs the inflatable boat.';
  }
  if (op.carryingBodyId) return 'Put the body down before entering the water.';
  if (!op.divingKitEquipped) return 'Equip the diving kit to enter the water.';
  return 'Rebreather empty. It refills on shore.';
};

export const marineHasBoat = (world: WorldState, op: OperativeState): boolean =>
  world.vehicles.some(
    (v) => v.type === 'inflatable_boat' && v.state !== 'destroyed' && v.driverOperativeId === op.id,
  );

export const inflatableApproach = (
  world: WorldState,
  op: OperativeState,
  boat: VehicleEntity,
  action: 'board' | 'pack',
): { pos: Vec3; floor: FloorId; stopDist: number } | null => {
  if (action === 'pack' && op.role !== 'marine') return null;
  const swimUp = action === 'board' ? operativeMayEnterWater(op) : op.inWater && op.divingKitEquipped;
  if (swimUp) {
    return { pos: { x: boat.pos.x, y: floorToY(boat.floor), z: boat.pos.z }, floor: boat.floor, stopDist: 1.45 };
  }
  const land = nearestWalkableLand(world, boat.pos.x, boat.pos.z, 2.4);
  if (!land) return null;
  return { pos: land, floor: 0, stopDist: 1.15 };
};

export const launchInflatableBoat = (world: WorldState, op: OperativeState, click: Vec3): boolean => {
  if (op.role !== 'marine') return false;
  if (marineHasBoat(world, op)) {
    tell(world, op, 'The boat is already inflated.');
    return false;
  }
  const open = op.inWater && operativeMayEnterWater(op);
  const spot = resolveBoatLaunch(world, click, op.pos, open, true);
  if (!spot) {
    tell(world, op, 'The boat has to go in the water.');
    return false;
  }
  const besideWater = dist2D(op.pos.x, op.pos.z, spot.water.x, spot.water.z) <= 2.7;
  const besideLand = dist2D(op.pos.x, op.pos.z, spot.land.x, spot.land.z) <= 2.2;
  if (!besideWater && !besideLand) {
    tell(world, op, 'Get to the shore first.');
    return false;
  }
  const boat: VehicleEntity = {
    id: `boat_${world.nextEntitySeq++}`,
    type: 'inflatable_boat',
    name: 'Inflatable Boat',
    pos: { x: spot.water.x, y: floorToY(0), z: spot.water.z },
    floor: 0,
    facing: angleBetweenXZ(spot.land.x, spot.land.z, spot.water.x, spot.water.z),
    width: 1.2,
    length: 2.4,
    state: 'parked',
    drivable: false,
    driverOperativeId: op.id,
    patrolRoute: [],
    patrolIndex: 0,
    hp: 45,
    maxHp: 45,
    occupantIds: [],
    path: [],
    pathIndex: 0,
    disembarkPos: null,
  };
  world.vehicles.push(boat);
  tell(world, op, 'Inflatable boat launched. Anyone can board it.', 'launch');
  return true;
};

export const packInflatableBoat = (world: WorldState, op: OperativeState, boat: VehicleEntity): boolean => {
  if (op.role !== 'marine' || boat.driverOperativeId !== op.id) {
    tell(world, op, 'Only the marine who launched the boat can pack it.');
    return false;
  }
  if ((boat.occupantIds?.length ?? 0) > 0) {
    tell(world, op, 'Empty the boat before deflating it.');
    return false;
  }
  if (dist2D(op.pos.x, op.pos.z, boat.pos.x, boat.pos.z) > 3.2) {
    tell(world, op, 'Get closer to the boat.');
    return false;
  }
  world.vehicles = world.vehicles.filter((v) => v.id !== boat.id);
  op.abilityCharges.deploy_boat = 1;
  tell(world, op, 'Boat deflated and packed.', 'pack');
  return true;
};

export const boardInflatableBoat = (world: WorldState, op: OperativeState, boat: VehicleEntity): boolean => {
  if (boat.type !== 'inflatable_boat' || boat.state === 'destroyed') return false;
  if (op.carryingBodyId) {
    tell(world, op, 'Put the body down before boarding.');
    return false;
  }
  const riders = boat.occupantIds ?? [];
  if (riders.length >= BOAT_CAPACITY && !riders.includes(op.id)) {
    tell(world, op, 'The boat is full.');
    return false;
  }
  if (dist2D(op.pos.x, op.pos.z, boat.pos.x, boat.pos.z) > 3.2) {
    tell(world, op, 'The boat is out of reach.');
    return false;
  }
  if (!boat.occupantIds) boat.occupantIds = [];
  if (!boat.occupantIds.includes(op.id)) boat.occupantIds.push(op.id);
  op.aboardBoatId = boat.id;
  op.inWater = false;
  op.path = [];
  op.pathIndex = 0;
  op.pendingCommand = null;
  op.targetPos = null;
  tell(world, op, 'Aboard the inflatable.', 'board');
  return true;
};

export const leaveBoatSeat = (world: WorldState, op: OperativeState): void => {
  if (!op.aboardBoatId) return;
  const boat = world.vehicles.find((v) => v.id === op.aboardBoatId);
  if (boat?.occupantIds) boat.occupantIds = boat.occupantIds.filter((id) => id !== op.id);
  op.aboardBoatId = null;
};

const clearRiders = (world: WorldState, boat: VehicleEntity): void => {
  for (const id of boat.occupantIds ?? []) {
    const op = world.operatives.find((o) => o.id === id);
    if (!op) continue;
    op.path = [];
    op.pathIndex = 0;
    op.pendingCommand = null;
    op.targetPos = null;
    op.activeAction = null;
  }
};

/** A move order from anyone aboard steers the whole boat. Land clicks beach everyone. */
export const steerInflatable = (world: WorldState, op: OperativeState, dest: Vec3, floor: FloorId): boolean => {
  const boat = world.vehicles.find((v) => v.id === op.aboardBoatId && v.type === 'inflatable_boat');
  if (!boat || boat.state === 'destroyed') {
    op.aboardBoatId = null;
    tell(world, op, 'The boat is gone.');
    return false;
  }
  const zone = getFloorZoneAt(world, dest.x, dest.z, floor);
  let goal = dest;
  let landing: Vec3 | null = null;
  if (zone?.surface === 'water') {
    goal = { x: dest.x, y: floorToY(0), z: dest.z };
  } else {
    const spot = resolveBoatLaunch(world, dest, boat.pos, false, false);
    if (!spot) {
      tell(world, op, 'The boat can only reach a shore.');
      return false;
    }
    goal = spot.water;
    landing = spot.land;
  }
  const path = findMultiFloorPath(world, boat.pos, boat.floor, goal, 0, {
    canSwim: true,
    waterOnly: true,
  });
  if (!path) {
    tell(world, op, 'No water route there.');
    return false;
  }
  boat.path = path;
  boat.pathIndex = 0;
  boat.disembarkPos = landing;
  clearRiders(world, boat);
  if (path.length === 0 && landing) {
    disembarkInflatable(world, boat);
    return true;
  }
  tell(world, op, landing ? 'Making for the shore.' : 'Boat underway.', 'steer');
  return true;
};

const disembarkSpot = (world: WorldState, landing: Vec3, index: number): Vec3 => {
  const offsets: Array<[number, number]> = [
    [0, 0],
    [0.95, 0],
    [-0.95, 0],
    [0, 0.95],
    [0, -0.95],
    [0.95, 0.95],
  ];
  const off = offsets[index % offsets.length]!;
  const x = landing.x + off[0];
  const z = landing.z + off[1];
  if (isLandPoint(world, x, z)) return { x, y: landing.y, z };
  return landing;
};

const disembarkInflatable = (world: WorldState, boat: VehicleEntity): void => {
  const landing = boat.disembarkPos;
  boat.disembarkPos = null;
  boat.path = [];
  boat.pathIndex = 0;
  if (!landing) return;
  const ids = [...(boat.occupantIds ?? [])];
  boat.occupantIds = [];
  for (let i = 0; i < ids.length; i++) {
    const rider = world.operatives.find((o) => o.id === ids[i]);
    if (!rider || !rider.alive) continue;
    const spot = disembarkSpot(world, landing, i);
    rider.aboardBoatId = null;
    rider.pos = { x: spot.x, y: floorToY(boat.floor), z: spot.z };
    rider.floor = boat.floor;
    rider.inWater = false;
    rider.path = [];
    rider.pathIndex = 0;
    rider.pendingCommand = null;
    rider.targetPos = null;
    tell(world, rider, 'Ashore.', 'land');
  }
};

export const sinkInflatableBoat = (
  world: WorldState,
  boat: VehicleEntity,
  drown: (op: OperativeState) => void,
): void => {
  const ids = [...(boat.occupantIds ?? [])];
  boat.state = 'destroyed';
  boat.hp = 0;
  boat.path = [];
  boat.pathIndex = 0;
  boat.disembarkPos = null;
  boat.occupantIds = [];
  world.vehicles = world.vehicles.filter((v) => v.id !== boat.id);
  for (let i = 0; i < ids.length; i++) {
    const rider = world.operatives.find((o) => o.id === ids[i]);
    if (!rider) continue;
    rider.aboardBoatId = null;
    rider.pos.x = boat.pos.x;
    rider.pos.z = boat.pos.z;
    rider.floor = boat.floor;
    rider.path = [];
    rider.pathIndex = 0;
    rider.pendingCommand = null;
    rider.inWater = true;
    if (canSurviveInWater(rider)) {
      tell(world, rider, 'The boat is gone. Stay under.', 'sink');
    } else {
      drown(rider);
    }
  }
  world.events.push({
    type: 'feedback',
    boatAction: 'sink',
    pos: boat.pos,
    floor: boat.floor,
    text: 'The inflatable boat sank.',
  });
};

const seatOccupants = (world: WorldState, boat: VehicleEntity, dt: number, moving: boolean): void => {
  const ids = (boat.occupantIds ?? []).filter((id) => {
    const op = world.operatives.find((o) => o.id === id);
    return Boolean(op && op.alive && !op.extracted);
  });
  boat.occupantIds = ids;
  const c = Math.cos(boat.facing);
  const s = Math.sin(boat.facing);
  for (let i = 0; i < ids.length; i++) {
    const op = world.operatives.find((o) => o.id === ids[i]);
    if (!op) continue;
    const seat = SEATS[i % SEATS.length]!;
    op.pos.x = boat.pos.x + c * seat[0] - s * seat[1];
    op.pos.z = boat.pos.z + s * seat[0] + c * seat[1];
    op.pos.y = floorToY(boat.floor);
    op.floor = boat.floor;
    op.facing = boat.facing;
    op.inWater = false;
    op.aboardBoatId = boat.id;
    if (moving) {
      op.walkCycle += dt * 6;
      const step: PathNode = {
        x: boat.pos.x + c,
        y: op.pos.y,
        z: boat.pos.z + s,
        floor: boat.floor,
      };
      op.path = [step];
      op.pathIndex = 0;
    } else if (op.pendingCommand?.type !== 'fire_at') {
      op.path = [];
      op.pathIndex = 0;
    }
  }
};

export const updateInflatableBoats = (world: WorldState, dt: number): void => {
  for (let i = 0; i < world.vehicles.length; i++) {
    const boat = world.vehicles[i];
    if (!boat || boat.type !== 'inflatable_boat' || boat.state === 'destroyed') continue;
    const path = boat.path ?? [];
    let index = boat.pathIndex ?? 0;
    if (index < path.length) {
      const wp = path[index]!;
      const dx = wp.x - boat.pos.x;
      const dz = wp.z - boat.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.35) {
        index += 1;
        boat.pathIndex = index;
      } else {
        const step = Math.min(dist, BOAT_SPEED * dt);
        boat.facing = angleBetweenXZ(boat.pos.x, boat.pos.z, wp.x, wp.z);
        boat.pos.x += (dx / dist) * step;
        boat.pos.z += (dz / dist) * step;
      }
    }
    const moving = (boat.pathIndex ?? 0) < (boat.path?.length ?? 0);
    if (!moving && boat.disembarkPos) disembarkInflatable(world, boat);
    if (world.vehicles[i] === boat) seatOccupants(world, boat, dt, (boat.pathIndex ?? 0) < (boat.path?.length ?? 0));
  }
};
