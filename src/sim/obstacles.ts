import type { ArchitecturePlacement, FloorId, MissionDefinition, PropDef, PropVisionBlock } from './types';

export interface Obstacle {
  id: string;
  x: number;
  z: number;
  floor: FloorId;
  collisionRadius: number;
  vision: PropVisionBlock;
  visionRadius: number;
}

const asObstacle = (
  id: string,
  x: number,
  z: number,
  floor: FloorId,
  collisionRadius: number,
  vision: PropVisionBlock,
  visionRadius: number,
): Obstacle => ({ id, x, z, floor, collisionRadius, vision, visionRadius });

const fromProp = (prop: PropDef): Obstacle =>
  asObstacle(prop.id, prop.x, prop.z, prop.floor, prop.collisionRadius, prop.vision, prop.visionRadius);

const fromPiece = (piece: ArchitecturePlacement): Obstacle =>
  asObstacle(piece.id, piece.x, piece.z, piece.floor, piece.collisionRadius, piece.vision, piece.visionRadius);

const cache = new WeakMap<MissionDefinition, Obstacle[]>();

/** Props plus catalog pieces, stable for the spatial index. */
export const missionObstacles = (mission: MissionDefinition): readonly Obstacle[] => {
  const hit = cache.get(mission);
  if (hit) return hit;
  const obstacles = [
    ...(mission.props ?? []).map(fromProp),
    ...(mission.architecture ?? []).map(fromPiece),
  ];
  cache.set(mission, obstacles);
  return obstacles;
};
