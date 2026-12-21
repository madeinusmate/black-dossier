import { architectureById } from '../../render/architecture/catalog';
import { pointInFloorZone, pointToSegmentDist } from '../../sim/math';
import { createRng } from '../../sim/rng';
import type { MissionDefinition, PropKind, SurfaceType } from '../../sim/types';
import { circleZone, polyZone } from '../levelKit';
import { prop } from '../propKit';
import { buildBlock, type Address, type Palette, type Parcel } from './blocks';
import type { Point } from './types';

type Band = [surface: SurfaceType, width: number, elevation: number, ...points: Point[]];
type Landform = [surface: SurfaceType, elevation: number, ...outline: Point[]];
type Road = [surface: 'asphalt' | 'cobble' | 'dirt' | 'snow' | 'rail', width: number, ...points: Point[]];

export interface Region {
  size: Point;
  ground: SurfaceType;
  palette: Palette;
  groves?: boolean;
  // Landforms and ribbons lie below the original compound. The last ribbon
  // wins, so causeways and bridges can cross rivers without splitting them.
  land?: Landform[];
  bands: Band[];
  roads: Road[];
  blocks: (Parcel | ((mission: MissionDefinition) => void))[];
  address?: Address;
  exit?: Point;
  drops?: Partial<Record<'A' | 'B' | 'C', Point>>;
  directions: string;
}

export const park: Palette = { trees: ['oak', 'pine', 'oak'], brush: ['bush', 'rock', 'bush'], freight: 'crate_stack', landmark: 'litfass_pillar', plaster: '#b8a588', roof: '#564c45' };
export const forest: Palette = { trees: ['pine', 'pine', 'dead_tree'], brush: ['bush', 'boulder', 'rock'], freight: 'tarped_cargo', landmark: 'antenna_mast', plaster: '#958064', roof: '#413c37' };
export const desert: Palette = { trees: ['palm_tree', 'dead_tree'], brush: ['rock', 'boulder', 'bush'], freight: 'fuel_drums', landmark: 'telegraph_pole', plaster: '#cfb387', roof: '#907254' };
export const tropical: Palette = { trees: ['palm_tree', 'banyan_tree'], brush: ['bush', 'bush', 'rock'], freight: 'tarped_cargo', landmark: 'lamp_post', plaster: '#dbbe91', roof: '#824d38' };
export const tundra: Palette = { trees: ['snow_pine', 'dead_tree'], brush: ['ice_ridge', 'snowdrift', 'boulder'], freight: 'sled_cache', landmark: 'runway_beacon', plaster: '#949b9a', roof: '#c4cacc' };

// A ribbon with mitred bends. Clipping the two ends keeps rivers going all the
// way to the boundary without extending the spatial index beyond the map.
function ribbon(points: Point[], width: number, [w, d]: Point): Point[] {
  const normals = points.slice(1).map(([x, z], i) => {
    const [ax, az] = points[i]!;
    const len = Math.hypot(x - ax, z - az);
    return [(az - z) / len, (x - ax) / len] as Point;
  });
  const bank = (offset: number) => points.map(([x, z], i): Point => {
    const [ax, az] = normals[Math.max(0, i - 1)]!;
    const [bx, bz] = normals[Math.min(normals.length - 1, i)]!;
    const k = offset / Math.max(0.75, 1 + ax * bx + az * bz);
    return [Math.max(0, Math.min(w, x + k * (ax + bx))), Math.max(0, Math.min(d, z + k * (az + bz)))];
  });
  return [...bank(width / 2), ...bank(-width / 2).reverse()];
}

function landscape(region: Region, mission: MissionDefinition) {
  const [w, d] = region.size;
  const zones: MissionDefinition['floorZones'] = [{
    id: 'region', x: 0, z: 0, w, d, floor: 0, surface: region.ground, baseLighting: 0.36, elevation: 0.44,
  }];
  const terrain = (surface: SurfaceType, elevation: number, points: Point[]) => {
    const shade = surface === 'grass' || surface === 'dirt' || surface === 'snow';
    zones.push(polyZone('terrain_' + zones.length, points, surface, shade ? 0.22 : 0.5, { elevation, isShadow: shade }));
  };
  for (const [surface, elevation, ...points] of region.land ?? []) terrain(surface, elevation, points);
  for (const [surface, width, ...points] of region.roads) {
    terrain(surface === 'rail' ? 'dirt' : surface, 0.52, ribbon(points, width, region.size));
    mission.groundPaint.push({ kind: 'path', surface: surface === 'rail' ? 'gravel' : surface, width, points });
    mission.groundPaint.push({ kind: surface === 'asphalt' ? 'marking' : 'tracks', width: surface === 'asphalt' ? 0.24 : 1.8, points });
    if (surface !== 'rail') continue;
    points.slice(1).forEach(([x, z], i) => {
      const [a, b] = points[i]!;
      mission.props.push(prop('rail_track', (a + x) / 2, (b + z) / 2,
        { length: Math.hypot(x - a, z - b), rotation: Math.atan2(z - b, x - a) }, `rail_${zones.length}_${i}`));
    });
  }
  for (const [surface, width, height, ...points] of region.bands) terrain(surface, height, ribbon(points, width, region.size));
  return zones;
}

// Grow stands along ridges and in the spaces between parcels. All entrances,
// sight lines through the main roads, and squad dispersal space stay clear.
function plant(m: MissionDefinition, r: Region, core: Point, terrain: MissionDefinition['floorZones']) {
  const rng = createRng(3659 * m.index);
  const { brush, trees } = r.palette;
  const clear = [m.extractionPoint, m.insertionPoint, ...m.dropZones ?? []];
  const occupied = (x: number, z: number) =>
    (x > (m.compoundOrigin?.x ?? 0) - 3 &&
      x < (m.compoundOrigin?.x ?? 0) + core[0] + 3 &&
      z > (m.compoundOrigin?.z ?? 0) - 3 &&
      z < (m.compoundOrigin?.z ?? 0) + core[1] + 3) ||
    r.blocks.some(block => {
      if (typeof block === 'function') return false;
      const [, a, b] = block;
      return x >= a - 1 && x <= a + 85 && z >= b - 1 && z <= b + 67;
    }) ||
    clear.some(({ pos }) => Math.hypot(x - pos.x, z - pos.z) < 8) ||
    r.roads.some(([, w, ...line]) => line.slice(1).some(([ex, ez], i) =>
      pointToSegmentDist(x, z, ...line[i]!, ex, ez) < w / 2 + 1.7)) ||
    (m.architecture ?? []).some((placed) => {
      const element = architectureById.get(placed.elementId);
      if (!element) return false;
      const dx = x - placed.x;
      const dz = z - placed.z;
      const c = Math.cos(placed.rotation);
      const s = Math.sin(placed.rotation);
      const lx = dx * c + dz * s;
      const lz = -dx * s + dz * c;
      return Math.abs(lx) < element.footprint.w / 2 + 1.2 && Math.abs(lz) < element.footprint.d / 2 + 1.2;
    });
  const surfaceAt = (x: number, z: number) => {
    for (let i = terrain.length - 1; i >= 0; i--) {
      const t = terrain[i]!;
      if (pointInFloorZone(x, z, t)) return t.surface;
    }
    return r.ground;
  };
  const stands: MissionDefinition['floorZones'] = [];
  const placed: Point[] = [];
  const [w, d] = r.size;
  for (let i = 0; i < 350 && placed.length < 520; i++) {
    const x = rng.range(12, w - 12);
    const z = rng.range(12, d - 12);
    if (occupied(x, z)) continue;
    const surface = surfaceAt(x, z);
    if (surface === 'water' || surface === 'wood' || surface === 'concrete') continue;
    const ice = surface === 'ice';
    const rx = rng.range(6, 12);
    const rz = rng.range(5, 11);
    const cluster = placed.length;
    for (let j = 0; j < 12; j++) {
      const a = rng.range(0, Math.PI * 2);
      const px = x + rx * Math.cos(a) * rng.next();
      const pz = z + rz * Math.sin(a) * rng.next();
      if (occupied(px, pz) || surfaceAt(px, pz) !== surface ||
        placed.some(([ox, oz]) => (ox - px) ** 2 + (oz - pz) ** 2 < 12)) continue;
      const kinds: PropKind[] = ice ? ['snowdrift', 'ice_ridge'] : rng.next() < 0.48 ? trees : brush;
      m.props.push(prop(kinds[rng.int(0, kinds.length - 1)]!, px, pz,
        { scale: rng.range(0.78, 1.22), rotation: a }, 'grove_' + placed.length));
      placed.push([px, pz]);
    }
    if (placed.length - cluster >= 3) {
      const soil = surface === 'cobble' ? 'grass' : surface;
      stands.push(circleZone('shade_' + i, x, z, rx, rz, soil, 0.18, { isShadow: true, isCover: true }, 9));
    }
  }
  // Shade must never overwrite a river, bridge or the original play space.
  terrain.splice(1, 0, ...stands);
}

export function buildRegion(m: MissionDefinition, r: Region): MissionDefinition {
  const core: Point = [m.mapWidth, m.mapDepth];
  [m.mapWidth, m.mapDepth] = r.size;
  const at = ([x, z]: Point) => ({ x, y: 0, z });
  if (r.exit) {
    m.extractionPoint.pos = at(r.exit);
    for (const mk of m.initialMarkers) if (mk.type === 'extraction') mk.pos = at(r.exit);
    for (const obj of m.objectives) if (obj.type === 'extract') obj.targetPos = at(r.exit);
  }
  for (const [code, point] of Object.entries(r.drops ?? {})) {
    const drop = m.dropZones!.find((zone) => zone.code === code)!;
    if (drop.pos.x === m.insertionPoint.pos.x && drop.pos.z === m.insertionPoint.pos.z) m.insertionPoint.pos = at(point);
    drop.pos = at(point);
  }
  m.briefing.tacticalNotes.push(r.directions);
  const zones = landscape(r, m);
  if (r.groves !== false) plant(m, r, core, zones);
  m.floorZones.unshift(...zones);
  r.blocks.forEach((block, index) => {
    if (typeof block === 'function') block(m);
    else buildBlock(m, block, r.palette, index, block[3] === r.address?.[0] ? r.address : undefined);
  });
  if (m.floorLinks.some((link) => link.toFloor === 1) && !m.floors.includes(1)) m.floors.push(1);
  return m;
}
