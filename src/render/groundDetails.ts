import { getFloorZoneAt } from '../sim/collision';
import { createRng } from '../sim/rng';
import type { WorldState } from '../sim/types';
import { getSpriteImage, type GroundDecalName } from './assets';
import type { GraphicsQuality } from './capability';

const MEADOW: GroundDecalName[] = ['grass_tuft', 'clover', 'grass_ring', 'dry_grass', 'wildflowers', 'grass_tuft', 'dandelion'];
const WOODS: GroundDecalName[] = ['oak_leaves', 'twigs', 'clover', 'dirt_patch', 'mossy_stone', 'mushrooms'];
const FROST: GroundDecalName[] = ['frost_grass', 'snow_clump', 'snowy_rocks', 'snow_clump', 'frost_grass'];
const GRIT: GroundDecalName[] = ['pebbles', 'dirt_patch', 'twigs', 'pebbles'];
const VERGE: GroundDecalName[] = ['pavement_weeds', 'pebbles', 'bricks', 'pavement_weeds', 'newspaper'];

const traceStroke = (points: [number, number][]): [number, number][] => {
  if (points.length < 3) return points;
  const curve = [points[0]!];
  for (let index = 1; index < points.length - 1; index++) {
    const [fromX, fromZ] = curve[curve.length - 1]!;
    const [midX, midZ] = points[index]!;
    const [nextX, nextZ] = points[index + 1]!;
    const steps = Math.ceil(Math.hypot(nextX - fromX, nextZ - fromZ) / 2) + 1;
    for (let step = 1; step <= steps; step++) {
      const ratio = step / steps;
      const blend = (from: number, mid: number, next: number) =>
        from * (1 - ratio) ** 2 + 2 * mid * (1 - ratio) * ratio + (mid + next) * 0.5 * ratio ** 2;
      curve.push([blend(fromX, midX, nextX), blend(fromZ, midZ, nextZ)]);
    }
  }
  return [...curve, points[points.length - 1]!];
};

export const bakeGroundDetails = (world: WorldState, quality: GraphicsQuality): HTMLCanvasElement => {
  const mission = world.missionDef;
  const { mapWidth, mapDepth } = mission;
  const frozen = mission.weather === 'arctic_snow';
  const rng = createRng(13679 + mission.index * 457);
  const pick = (items: GroundDecalName[]) => items[rng.int(0, items.length - 1)]!;
  const canvas = document.createElement('canvas');
  const density = (quality === 'high' ? 3584 : quality === 'medium' ? 2560 : 1664) / Math.max(mapWidth, mapDepth);
  canvas.width = Math.round(density * mapWidth);
  canvas.height = Math.round(density * mapDepth);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(canvas.width / mapWidth, canvas.height / mapDepth);
  ctx.imageSmoothingQuality = 'high';
  const stamp = (name: GroundDecalName, east: number, south: number, size: number, opacity: number, rotation = rng.range(-0.6, 0.6)) => {
    const image = getSpriteImage(name);
    if (!image) return;
    const height = size * image.naturalHeight / image.naturalWidth;
    ctx.save();
    ctx.translate(east, south);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity * (frozen ? 0.45 : 1);
    if (rng.next() < 0.5) ctx.scale(-1, 1);
    ctx.drawImage(image, -size / 2, -height / 2, size, height);
    ctx.restore();
  };
  const scatter = (east: number, south: number, radius: number, count: number, items: GroundDecalName[], size: number) => {
    for (let index = 0; index < count; index++) {
      const angle = rng.next() * Math.PI * 2;
      const offset = radius * Math.sqrt(rng.next());
      stamp(pick(items), east + Math.cos(angle) * offset, south + Math.sin(angle) * offset,
        size * rng.range(0.35, 1.18), rng.range(0.42, 0.9));
    }
  };
  const surfaceAt = (east: number, south: number) => getFloorZoneAt(world, east, south, 0)?.surface;
  for (let index = 0; index < mapWidth * mapDepth / 9; index++) {
    const east = rng.range(0, mapWidth);
    const south = rng.range(0, mapDepth);
    const surface = surfaceAt(east, south);
    if (surface === 'grass' || surface === 'snow') {
      scatter(east, south, rng.range(0.55, 2.6), rng.int(3, 9), frozen ? FROST : MEADOW, frozen ? 0.58 : 0.64);
      if (!frozen && index % 9 === 0) scatter(east, south, 0.85, 3, ['poppies', 'wildflowers'], 0.62);
    } else if (surface === 'ice' && index % 3 === 0) {
      scatter(east, south, 1.7, 4, ['snow_clump', 'ice_chunks'], 0.68);
    } else if (surface === 'concrete' || surface === 'asphalt' || surface === 'cobble') {
      if (index % 4 === 0) stamp('concrete_cracks', east, south, rng.range(1.5, 4.6), rng.range(0.17, 0.46));
      if (index % 5 === 0) scatter(east, south, 1.1, 3, ['pebbles', 'pebbles', 'newspaper'], 0.53);
    }
  }
  for (const prop of mission.props) {
    if (prop.floor !== 0 || surfaceAt(prop.x, prop.z) === 'water') continue;
    const tree = ['oak', 'pine', 'snow_pine', 'banyan_tree', 'dead_tree', 'palm_tree'].includes(prop.kind);
    const natural = tree || ['bush', 'rock', 'boulder', 'snowdrift'].includes(prop.kind);
    if (natural) {
      const radius = (tree ? 3.9 : 1.9) * prop.scale;
      stamp(frozen ? 'wet_snow' : 'dirt_patch', prop.x, prop.z, radius * 1.3, frozen ? 0.19 : 0.48);
      scatter(prop.x, prop.z, radius, tree ? 34 : 12, frozen ? FROST : WOODS, 0.88);
      scatter(prop.x, prop.z, radius * 0.65, 9, frozen ? FROST : MEADOW, 1.05);
    } else {
      scatter(prop.x, prop.z, 1.6, 6, frozen ? FROST : VERGE, 0.64);
    }
  }
  for (const wall of world.walls) {
    if (wall.floor !== 0) continue;
    const length = Math.hypot(wall.x2 - wall.x1, wall.z2 - wall.z1);
    for (let distance = 0.4; distance < length; distance += rng.range(0.55, 2.6)) {
      const east = wall.x1 + (wall.x2 - wall.x1) * distance / length + rng.range(-0.95, 0.95);
      const south = wall.z1 + (wall.z2 - wall.z1) * distance / length + rng.range(-0.95, 0.95);
      const surface = surfaceAt(east, south);
      if (!surface || surface === 'interior' || surface === 'water') continue;
      scatter(east, south, 0.55, 3, frozen ? FROST : surface === 'grass' ? MEADOW : VERGE, 0.72);
    }
  }
  for (const stroke of mission.groundPaint) {
    if (stroke.kind === 'puddle' || stroke.kind === 'stain') {
      for (const [east, south] of stroke.points) {
        stamp(stroke.kind === 'stain' ? 'oil_stain' : 'puddle_asphalt', east, south, (stroke.radius ?? 1) * 1.7, 0.67);
      }
    }
    if (stroke.kind !== 'path' && stroke.kind !== 'tracks') continue;
    const width = stroke.width ?? 1.7;
    const track = stroke.kind === 'tracks';
    const points = traceStroke(stroke.points);
    for (let index = 1; index < points.length; index++) {
      const [startX, startZ] = points[index - 1]!;
      const [endX, endZ] = points[index]!;
      const length = Math.hypot(endX - startX, endZ - startZ);
      const angle = Math.atan2(endZ - startZ, endX - startX);
      ctx.save();
      ctx.translate(startX, startZ);
      ctx.rotate(angle);
      for (let distance = 0; distance < length; distance += rng.range(0.23, 0.38)) {
        const side = rng.next() < 0.5 ? -1 : 1;
        if (track) {
          ctx.fillStyle = frozen ? '#37485e48' : '#241a104f';
          if (rng.next() < 0.8) for (const sign of [-1, 1]) ctx.fillRect(distance, width * 0.46 * sign - 0.15, 0.11, 0.3);
        } else {
          const offset = width * rng.range(0.34, 0.78) * side;
          stamp(frozen ? 'snow_clump' : pick(GRIT), distance, offset, rng.range(0.3, 1.15), rng.range(0.2, 0.56));
          if (rng.next() < 0.35) stamp(frozen ? 'slush_tracks' : 'pebbles', distance, offset * 0.5, 0.48, 0.38);
        }
      }
      ctx.restore();
    }
  }
  if (mission.weather === 'lagoon_night') {
    for (let i = 0; i < 8; i++) stamp('puddle_asphalt', rng.range(8, mapWidth - 8), rng.range(8, mapDepth - 8), rng.range(2.2, 4.4), rng.range(0.5, 0.9));
  } else if (mission.weather === 'desert_night') {
    scatter(mapWidth * 0.5, mapDepth * 0.45, Math.min(mapWidth, mapDepth) * 0.35, 16, GRIT, 0.85);
  } else if (mission.weather === 'overcast_day') {
    scatter(mapWidth * 0.5, 16, 24, 8, VERGE, 0.7);
  } else if (mission.weather === 'harbour_mist') {
    ctx.save();
    ctx.translate(mission.compoundOrigin?.x ?? 0, mission.compoundOrigin?.z ?? 0);
    ctx.save();
    ctx.translate(20, 104);
    ctx.strokeStyle = '#edd596ac';
    ctx.lineWidth = 0.16;
    ctx.setLineDash([1.7, 0.24]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.8, 7.75, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f6e5b59c';
    ctx.font = 'bold 2px monospace';
    ctx.fillText('K–07', -2.5, -4.5);
    ctx.restore();
    stamp('manhole', 21, 108, 1.2, 0.93);
    stamp('puddle_asphalt', 13, 101, 3.1, 0.68);
    stamp('oil_stain', 26, 102, 4.1, 0.72);
    scatter(18, 97, 1.6, 14, VERGE, 0.85);
    ctx.restore();
  } else if (mission.id === 'm1_berlin_1952') {
    ctx.save();
    ctx.translate(mission.compoundOrigin?.x ?? 0, mission.compoundOrigin?.z ?? 0);
    for (const east of [40, 64, 88, 112, 136]) stamp('manhole', east, 12, 1.05, 0.91);
    for (const east of [50, 60, 70]) {
      stamp('manhole', east, 27, 1.08, 0.86);
      stamp('oil_stain', east + 0.3, 23, 2.8, 0.48);
    }
    ctx.restore();
  }
  return canvas;
};
