import type { PropKind, SurfaceType, WallSegment } from '../../sim/types';

export type Point = [x: number, z: number];
export type Side = 'n' | 'e' | 's' | 'w';
export type House = 'office' | 'shop' | 'home' | 'hangar' | 'shed' | 'hut';
export type Site = [name: string, kind: House, x: number, z: number, w: number, d: number, entrance: Side, passage?: Side];
export type Barrier = [material: WallSegment['material'], ...points: Point[]];
export type Detail = [kind: PropKind | 'tree' | 'shrub' | 'cargo' | 'landmark', x: number, z: number, rotation?: number, scale?: number];

// Local metres in an 84 × 66 parcel. The first house is the address for a
// mission target, if assigned. The street patrol and service cache are optional.
export interface Block {
  sites: Site[];
  walls: Barrier[];
  details: Detail[];
  paths: Point[][];
  patrol: Point[];
  cache: Point;
  courts?: [surface: SurfaceType, x: number, z: number, width: number, depth: number][];
}
