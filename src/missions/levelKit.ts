import type {
  DoorEntity,
  DoorState,
  EnemyArchetype,
  EnemyPlacementDef,
  FactionId,
  FloorId,
  FloorZone,
  InteractableEntity,
  InteractableType,
  SurfaceType,
  WallSegment,
} from '../sim/types';

interface WallOpts {
  floor?: FloorId;
  height?: number;
  thickness?: number;
  blocksVision?: boolean;
  blocksMovement?: boolean;
  soundAttenuation?: number;
  material?: WallSegment['material'];
  buildingId?: string;
  lowCover?: boolean;
}

export const seg = (id: string, x1: number, z1: number, x2: number, z2: number, opts: WallOpts = {}): WallSegment => ({
  id,
  x1,
  z1,
  x2,
  z2,
  floor: opts.floor ?? 0,
  height: opts.height ?? 3.4,
  thickness: opts.thickness ?? 0.45,
  blocksVision: opts.blocksVision ?? true,
  blocksMovement: opts.blocksMovement ?? true,
  soundAttenuation: opts.soundAttenuation ?? 0.55,
  material: opts.material ?? 'concrete',
  buildingId: opts.buildingId,
  lowCover: opts.lowCover,
});

type Side = 'n' | 's' | 'e' | 'w';

export interface Opening {
  side: Side;
  /** Centre of the gap along the wall: x for the north and south sides, z for the east and west. */
  at: number;
  width: number;
}

/** Four walls of a rectangle, split wherever a door opening is punched. */
export const shell = (
  id: string,
  x: number,
  z: number,
  w: number,
  d: number,
  openings: Opening[],
  opts: WallOpts = {},
): WallSegment[] => {
  const sides: Array<{ side: Side; x1: number; z1: number; x2: number; z2: number; along: 'x' | 'z' }> = [
    { side: 'n', x1: x, z1: z, x2: x + w, z2: z, along: 'x' },
    { side: 's', x1: x, z1: z + d, x2: x + w, z2: z + d, along: 'x' },
    { side: 'w', x1: x, z1: z, x2: x, z2: z + d, along: 'z' },
    { side: 'e', x1: x + w, z1: z, x2: x + w, z2: z + d, along: 'z' },
  ];
  const out: WallSegment[] = [];
  for (const s of sides) {
    const gaps = openings.filter((o) => o.side === s.side).sort((a, b) => a.at - b.at);
    let cursor = s.along === 'x' ? s.x1 : s.z1;
    const end = s.along === 'x' ? s.x2 : s.z2;
    let n = 0;
    const emit = (a: number, b: number): void => {
      if (b - a < 0.45) return;
      n += 1;
      out.push(s.along === 'x' ? seg(`${id}_${s.side}${n}`, a, s.z1, b, s.z2, opts) : seg(`${id}_${s.side}${n}`, s.x1, a, s.x2, b, opts));
    };
    for (const g of gaps) {
      emit(cursor, g.at - g.width / 2);
      cursor = g.at + g.width / 2;
    }
    emit(cursor, end);
  }
  return out;
};

export const door = (
  id: string,
  name: string,
  x: number,
  z: number,
  floor: FloorId,
  orientation: 'ns' | 'ew',
  state: DoorState,
  extra: Partial<DoorEntity> = {},
): DoorEntity => ({
  id,
  name,
  x,
  z,
  floor,
  orientation,
  width: 2.6,
  state,
  lockDifficulty: state === 'locked' ? 2 : 1,
  blocksVisionWhenClosed: true,
  soundAttenuationWhenClosed: 0.5,
  ...extra,
});

/** A patrol waypoint is [x, z, waitSec, lookFacing]. */
export type Way = [number, number, number?, number?];

export const patrol = (
  id: string,
  archetype: EnemyArchetype,
  faction: FactionId,
  name: string,
  x: number,
  z: number,
  floor: FloorId,
  facing: number,
  route: Way[],
  extra: Partial<EnemyPlacementDef> = {},
): EnemyPlacementDef => ({
  id,
  archetype,
  faction,
  name,
  pos: { x, y: 0, z },
  floor,
  facing,
  patrolRoute: route.map(([px, pz, wait, look]) => ({
    x: px,
    z: pz,
    floor,
    waitSec: wait ?? 3,
    ...(look !== undefined ? { lookFacing: look } : {}),
  })),
  ...extra,
});

export const thing = (
  id: string,
  type: InteractableType,
  name: string,
  x: number,
  z: number,
  floor: FloorId,
  description: string,
  extra: Partial<InteractableEntity> = {},
): InteractableEntity => ({
  id,
  type,
  name,
  pos: { x, y: floor * 4, z },
  floor,
  radius: 1.4,
  state: 'active',
  hiddenBodyIds: [],
  capacity: 0,
  ammoAmount: 0,
  gadgetRefill: false,
  explosiveTimer: 0,
  explosivePlantedBy: null,
  description,
  ...extra,
});

/** Sample points along an elliptical arc (angles in radians, +X = 0, +Z = PI/2). */
export const arcPoints = (
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  startAngle: number,
  endAngle: number,
  segments = 10,
): Array<[number, number]> => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / segments;
    pts.push([Number((cx + Math.cos(a) * rx).toFixed(2)), Number((cz + Math.sin(a) * rz).toFixed(2))]);
  }
  return pts;
};

/** FloorZone with an arbitrary closed polygon (automatically derives AABB for spatial grid). */
export const polyZone = (
  id: string,
  polygon: Array<[number, number]>,
  surface: SurfaceType,
  baseLighting: number,
  extra: Partial<Omit<FloorZone, 'id' | 'x' | 'z' | 'w' | 'd' | 'polygon' | 'surface' | 'baseLighting' | 'currentLighting'>> = {},
): Omit<FloorZone, 'currentLighting'> => {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const [px, pz] of polygon) {
    if (px < minX) minX = px;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (pz > maxZ) maxZ = pz;
  }
  return {
    id,
    x: minX,
    z: minZ,
    w: Math.max(0.5, maxX - minX),
    d: Math.max(0.5, maxZ - minZ),
    polygon,
    floor: 0,
    surface,
    baseLighting,
    ...extra,
  };
};

/** Circular or elliptical FloorZone (rounded plazas, rocky islands, snow plateaus). */
export const circleZone = (
  id: string,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  surface: SurfaceType,
  baseLighting: number,
  extra: Partial<Omit<FloorZone, 'id' | 'x' | 'z' | 'w' | 'd' | 'polygon' | 'surface' | 'baseLighting' | 'currentLighting'>> = {},
  sides = 16,
): Omit<FloorZone, 'currentLighting'> => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    pts.push([Number((cx + Math.cos(a) * rx).toFixed(2)), Number((cz + Math.sin(a) * rz).toFixed(2))]);
  }
  return polyZone(id, pts, surface, baseLighting, extra);
};

/** Smooth multi-segment curved wall along a polyline. */
export const curvedWall = (
  idPrefix: string,
  points: Array<[number, number]>,
  opts: WallOpts = {},
): WallSegment[] => {
  const out: WallSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.25) continue;
    out.push(seg(`${idPrefix}_${i + 1}`, a[0], a[1], b[0], b[1], opts));
  }
  return out;
};
