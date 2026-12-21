import type { EnemyPlacementDef, MissionDefinition, Vec3 } from '../sim/types';

const move = (pos: Vec3, dx: number, dz: number): void => {
  pos.x += dx;
  pos.z += dz;
};

const shiftEnemy = (enemy: EnemyPlacementDef, dx: number, dz: number): void => {
  move(enemy.pos, dx, dz);
  for (const waypoint of enemy.patrolRoute) {
    waypoint.x += dx;
    waypoint.z += dz;
  }
};

/** Slides a compound, and any catalog pieces authored on it, into the surrounding district. */
export const offsetMission = (mission: MissionDefinition, dx: number, dz: number): MissionDefinition => {
  move(mission.insertionPoint.pos, dx, dz);
  move(mission.extractionPoint.pos, dx, dz);
  for (const zone of mission.dropZones ?? []) move(zone.pos, dx, dz);
  for (const building of mission.buildings) {
    building.x += dx;
    building.z += dz;
  }
  for (const zone of mission.floorZones) {
    zone.x += dx;
    zone.z += dz;
    for (const point of zone.polygon ?? []) {
      point[0] += dx;
      point[1] += dz;
    }
  }
  for (const wall of mission.walls) {
    wall.x1 += dx;
    wall.z1 += dz;
    wall.x2 += dx;
    wall.z2 += dz;
  }
  for (const link of mission.floorLinks) {
    move(link.fromPos, dx, dz);
    move(link.toPos, dx, dz);
  }
  for (const door of mission.doors) {
    door.x += dx;
    door.z += dz;
  }
  for (const light of mission.lights) move(light.pos, dx, dz);
  for (const item of mission.interactables) move(item.pos, dx, dz);
  for (const vehicle of mission.vehicles) {
    move(vehicle.pos, dx, dz);
    for (const waypoint of vehicle.patrolRoute) move(waypoint, dx, dz);
  }
  for (const hazard of mission.hazards) move(hazard.pos, dx, dz);
  for (const enemy of mission.enemies) shiftEnemy(enemy, dx, dz);
  for (const group of mission.reinforcements) {
    for (const enemy of group.enemies) shiftEnemy(enemy, dx, dz);
  }
  for (const objective of mission.objectives) {
    if (objective.targetPos) move(objective.targetPos, dx, dz);
  }
  for (const marker of mission.initialMarkers) move(marker.pos, dx, dz);
  for (const prop of mission.props) {
    prop.x += dx;
    prop.z += dz;
  }
  for (const stroke of mission.groundPaint) {
    for (const point of stroke.points) {
      point[0] += dx;
      point[1] += dz;
    }
  }
  for (const piece of mission.architecture ?? []) {
    piece.x += dx;
    piece.z += dz;
  }
  for (const trigger of mission.triggers) {
    if (!trigger.zoneRect) continue;
    trigger.zoneRect.x += dx;
    trigger.zoneRect.z += dz;
  }
  for (const rect of mission.failLaw?.bodyInRect ?? []) {
    rect.x += dx;
    rect.z += dz;
  }
  for (const mask of mission.clock?.soundMasks ?? []) {
    mask.x += dx;
    mask.z += dz;
  }
  for (const beat of mission.clock?.beats ?? []) {
    for (const rect of beat.failIfOccupied ?? []) {
      rect.x += dx;
      rect.z += dz;
    }
  }
  return mission;
};
