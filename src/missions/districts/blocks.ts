import { FLOOR_HEIGHT, type BuildingDef, type FloorId, type MissionDefinition, type PropKind } from '../../sim/types';
import { curvedWall, door, patrol, seg, shell, thing, type Opening } from '../levelKit';
import { prop } from '../propKit';
import { dressBuilding } from './dress';
import { rural } from './rural';
import { urban } from './urban';
import { works } from './works';
import type { Block, House, Point, Side } from './types';

const blocks = { ...rural, ...urban, ...works };
export type Parcel = [kind: keyof typeof blocks, x: number, z: number, name: string, use?: 'rest' | 'supply' | 'lookout' | 'quiet'];
export type Address = [district: string, itemId: string, level: 'ground' | 'upper' | 'yard'];
export type Palette = {
  trees: PropKind[];
  brush: PropKind[];
  freight: PropKind;
  landmark: PropKind;
  plaster: string;
  roof: string;
};

const styleOf = (kind: House, snow: boolean, market: boolean): BuildingDef['style'] => {
  if (snow) return 'arctic_bunker';
  if (kind === 'hangar') return 'harbour_warehouse';
  if (kind === 'shop' && market) return 'colonial_shophouse';
  if (kind === 'home' || kind === 'office') return 'concrete_bloc';
  return 'guardhouse';
};

// Keep the physical item, notebook pin and objective click target together. The
// original compound still owns its locks, trigger references and objective IDs.
const moveItem = (m: MissionDefinition, id: string, [x, z]: Point, floor: FloorId) => {
  const item = m.interactables.find((it) => it.id === id);
  if (!item) throw new Error(`Missing ${id} on ${m.id}`);
  const pos = { x, y: floor * FLOOR_HEIGHT, z };
  for (const mk of m.initialMarkers) {
    if (mk.floor === item.floor && mk.pos.x === item.pos.x && mk.pos.z === item.pos.z) Object.assign(mk, { pos, floor });
  }
  for (const o of m.objectives) {
    if (o.condition.kind === 'interactable_state' && o.condition.entityIds.includes(id)) {
      o.targetPos = pos;
      o.targetFloor = floor;
    }
  }
  Object.assign(item, { pos, floor });
};

const buildHouse = (m: MissionDefinition, b: BuildingDef, sides: Side[], kind: House, wallHeight = 3.8) => {
  const { x, z, w, d, id, name } = b;
  const midX = x + w / 2;
  const midZ = z + d / 2;
  m.buildings.push(b);
  const openings: Opening[] = sides.map((side) => ({
    side, at: side === 'n' || side === 's' ? midX : midZ, width: 3.2,
  }));
  const front = sides[0]!;
  const alongX = front === 'n' || front === 's';
  m.doors.push(door(`${id}_door`, name,
    alongX ? midX : front === 'w' ? x : x + w,
    alongX ? front === 'n' ? z : z + d : midZ,
    0, alongX ? 'ew' : 'ns', sides.length > 1 ? 'open' : 'closed', { buildingId: id, width: 3.1 }));
  const material = b.wallMaterial === 'planks' ? 'wood' : b.wallMaterial === 'brick' ? 'brick' : 'concrete';
  for (let f = 0; f < b.floors; f++) {
    const floor = f as FloorId;
    const key = `${id}_${floor}`;
    m.floorZones.push({ id: key, x, z, w, d, floor, surface: 'interior', buildingId: id,
      baseLighting: floor ? 0.48 : 0.3, isRestricted: kind === 'office', label: name });
    const height = b.floors > 1
      ? (floor === 0 ? Math.min(wallHeight, 3.9) : Math.max(3.6, wallHeight * 0.75))
      : wallHeight;
    m.walls.push(...shell(key, x, z, w, d, floor ? [] : openings, { floor, buildingId: id, material, height }));
    // Offset the partition from the entry axis so an open doorway always has a landing.
    if (w >= 16 && d >= 12) {
      const split = midX + (floor ? -2 : 2);
      const opts = { floor, buildingId: id, material: 'brick' as const };
      m.walls.push(seg(`${key}_a`, split, z, split, midZ - 1.8, opts),
        seg(`${key}_b`, split, midZ + 1.8, split, z + d, opts));
    }
    const furnishing = kind === 'home' || kind === 'hut' ? 'bunk' : kind === 'office' || floor ? 'field_desk' : 'crate_stack';
    m.props.push(prop(furnishing, x + w - 2.2, z + d - 2.2, { floor, rotation: Math.PI }, `${key}_furniture`));
    if (w >= 16) m.props.push(prop(kind === 'hangar' ? 'tarped_cargo' : 'field_desk', x + 2, z + 2, { floor }, `${key}_store`));
  }
  if (b.floors > 1) {
    const at = { x: x + 3.5, z: z + d - 3.5 };
    m.floorLinks.push({ id: `${id}_stairs`, type: 'stairs', label: name + ' stairs',
      fromPos: { ...at, y: 0 }, toPos: { ...at, y: FLOOR_HEIGHT }, fromFloor: 0, toFloor: 1 });
  }
};

export const buildBlock = (m: MissionDefinition, parcel: Parcel, palette: Palette, index: number, address?: Address) => {
  const [kind, east, south, name, use] = parcel;
  const block: Block = blocks[kind];
  const key = `district_${east}_${south}`;
  const mirrorX = (index + m.index) % 2 === 0;
  const mirrorZ = (index + m.index) % 4 >= 2;
  const point = ([x, z]: Point): Point => [east + (mirrorX ? 84 - x : x), south + (mirrorZ ? 66 - z : z)];
  const corner = (x: number, z: number, w: number, d: number) => point([x + (mirrorX ? w : 0), z + (mirrorZ ? d : 0)]);
  const side = (s: Side): Side => {
    if (mirrorX && (s === 'e' || s === 'w')) return s === 'e' ? 'w' : 'e';
    if (mirrorZ && (s === 's' || s === 'n')) return s === 'n' ? 's' : 'n';
    return s;
  };
  const snowy = m.weather === 'arctic_snow';
  const city = kind in urban;
  const yard = kind in works;
  const surface = snowy ? 'snow' : city ? 'cobble' : yard ? 'concrete' : 'dirt';
  const label = { x: east + 42, y: 0, z: south + 33 };
  m.initialMarkers.push({ id: key, type: 'waypoint', label: name, pos: label, floor: 0, confirmed: true });
  block.courts?.forEach(([paving, px, pz, w, d], i) => {
    const [x, z] = corner(px, pz, w, d);
    m.floorZones.push({ id: `${key}_court${i}`, x, z, w, d, floor: 0, cornerRadius: 2,
      surface: snowy && paving === 'grass' ? 'snow' : paving, baseLighting: 0.49, label: name });
  });
  block.paths.forEach((line, i) => {
    const points = line.map(point);
    m.groundPaint.push({ kind: 'path', surface, points, width: i ? 2.4 : 4.2 });
    if (yard && !i) m.groundPaint.push({ kind: 'tracks', points, width: 1.8 });
  });
  block.sites.forEach(([buildingName, house, px, pz, w, d, entry, back], i) => {
    const [x, z] = corner(px, pz, w, d);
    const floors = !i && (address?.[2] === 'upper' || use === 'lookout') ? 2 : 1;
    const industrial = house === 'hangar' || house === 'shed';
    const flat = m.id === 'm_lime_roof' || m.id === 'm_jack_iron';
    const fitted = dressBuilding(m.id, name, house, i);
    const b: BuildingDef = {
      id: `${key}_b${i}`, name: i ? `${name} · ${buildingName}` : name, x, z, w, d, floors,
      style: fitted?.style ?? styleOf(house, snowy, m.weather === 'harbour_mist'),
      wallColor: fitted?.wallColor ?? (industrial ? '#746652' : palette.plaster),
      roofColor: fitted?.roofColor ?? (industrial ? '#4b504d' : palette.roof),
      roof: fitted?.roof ?? (snowy ? 'flat_snow' : flat ? 'flat' : industrial || i % 2 ? 'gable' : 'hip'),
      roofMaterial: fitted?.roofMaterial ?? (snowy || flat ? 'concrete' : industrial ? 'corrugated' : i % 3 ? 'tiles' : 'slate'),
      wallMaterial: fitted?.wallMaterial ?? (industrial ? 'brick' : house === 'hut' ? 'planks' : snowy ? 'concrete' : 'plaster'),
    };
    buildHouse(m, b, back ? [side(entry), side(back)] : [side(entry)], house, fitted?.wallHeight ?? 3.8);
    if (!i && address && address[2] !== 'yard') moveItem(m, address[1], [x + w - 4, z + 4], address[2] === 'upper' ? 1 : 0);
    if (floors > 1 && !address) {
      m.interactables.push(thing(`${b.id}_hide`, 'hiding_spot', name + ' locker', x + w - 4, z + 4, 1, 'Upper landing.', { capacity: 2 }));
    }
  });
  block.walls.forEach(([material, ...path], i) => {
    const lowCover = material === 'sandbag' || material === 'wood';
    m.walls.push(...curvedWall(`${key}_w${i}`, path.map(point), { material, lowCover,
      height: lowCover ? 1.15 : material === 'fence' ? 2.3 : 2.8, blocksVision: !lowCover && material !== 'fence',
      soundAttenuation: lowCover || material === 'fence' ? 0.12 : 0.48 }));
  });
  block.details.forEach(([type, px, pz, rotation = 0, scale], i) => {
    const p = type === 'tree' ? palette.trees[i % palette.trees.length]! : type === 'shrub' ? palette.brush[i % palette.brush.length]!
      : type === 'cargo' ? palette.freight : type === 'landmark' ? palette.landmark : type;
    const angle = (mirrorX ? -rotation : rotation) + (mirrorZ !== mirrorX ? Math.PI : 0);
    m.props.push(prop(p, ...point([px, pz]), { rotation: angle, scale }, `${key}_p${i}`));
  });

  const [cx, cz] = point(block.cache);
  if (address?.[2] === 'yard') {
    moveItem(m, address[1], [cx, cz], 0);
  } else if (use === 'supply') {
    m.interactables.push(thing(`${key}_supply`, 'supply_crate', name + ' cache', cx, cz, 0, 'Field supplies.', { ammoAmount: 12, gadgetRefill: true }));
    m.initialMarkers.push({ id: `${key}_supply`, type: 'resupply', label: name, pos: { x: cx, y: 0, z: cz }, floor: 0, confirmed: true });
  } else {
    m.interactables.push(thing(`${key}_hide`, 'hiding_spot', name + ' recess', cx, cz, 0, 'Out of view from the street.', { capacity: 2 }));
  }
  if (use === 'rest' || use === 'quiet') return;
  const route = block.patrol.map(point);
  const civilian = m.id === 'm_the_opening';
  const faction = civilian ? 'civilian' : m.enemies.find((e) => e.faction !== 'civilian')!.faction;
  const [x, z] = route[0]!;
  m.enemies.push(patrol(`${key}_patrol`, civilian ? 'civilian' : 'regular_guard', faction,
    name + (civilian ? ' resident' : ' patrol'), x, z, 0, 0, route.map(([px, pz], i) => [px, pz, 2 + i % 3]),
    civilian ? { civilianBehavior: 'report', lootAmmo: 0 } : {}));
};
