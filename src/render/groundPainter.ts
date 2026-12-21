import { createRng } from '../sim/rng';
import type { FloorZone, GroundPaintStroke, PropKind, SurfaceType, WorldState } from '../sim/types';
import { fbm } from './materials';
import { bakeGroundDetails } from './groundDetails';
import { getTerrainField, WORLD_MARGIN } from './terrain';

export interface TerrainControlMaps {
  details: HTMLCanvasElement;
  playableWidth: number;
  playableDepth: number;
  /** R = weathered stone/concrete, G = cobblestone/plaza, B = dirt/gravel/mud */
  splat1: HTMLCanvasElement;
  /** R = pier/wood planks, G = special (asphalt in Berlin, glacial ice in Arctic, granite curb in HK), B = painted lines/markings/tracks */
  splat2: HTMLCanvasElement;
  /** R = baked ambient occlusion (1 = open, 0.28 = deep crevice), G = wetness/puddles, B = dark wear/scorch/oil */
  aoMap: HTMLCanvasElement;
  originX: number;
  originZ: number;
  worldWidth: number;
  worldDepth: number;
}

const traceZonePath = (
  ctx: CanvasRenderingContext2D,
  zone: Pick<FloorZone, 'x' | 'z' | 'w' | 'd' | 'polygon' | 'cornerRadius'>,
  toPx: (wx: number, wz: number) => [number, number],
  ppm: number,
  seed: number,
  wobbleAmp: number,
): void => {
  ctx.beginPath();
  if (zone.polygon && zone.polygon.length >= 3) {
    const poly = zone.polygon;
    if (wobbleAmp > 0.01) {
      const rng = createRng(seed);
      let started = false;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i]!;
        const b = poly[(i + 1) % poly.length]!;
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        const nx = len > 0.01 ? -dz / len : 0;
        const nz = len > 0.01 ? dx / len : 0;
        const subs = Math.max(2, Math.ceil(len / 2.2));
        for (let s = 0; s < subs; s++) {
          const t = s / subs;
          const j = s === 0 ? 0 : (rng.next() - 0.5) * 2 * wobbleAmp;
          const [sx, sz] = toPx(a[0] + dx * t + nx * j, a[1] + dz * t + nz * j);
          if (!started) {
            ctx.moveTo(sx, sz);
            started = true;
          } else {
            ctx.lineTo(sx, sz);
          }
        }
      }
      ctx.closePath();
      return;
    }
    poly.forEach(([px, pz], idx) => {
      const [sx, sz] = toPx(px, pz);
      if (idx === 0) ctx.moveTo(sx, sz);
      else ctx.lineTo(sx, sz);
    });
    ctx.closePath();
    return;
  }

  const [sx, sz] = toPx(zone.x, zone.z);
  const sw = zone.w * ppm;
  const sh = zone.d * ppm;
  const r = Math.min((zone.cornerRadius ?? 0) * ppm, sw * 0.48, sh * 0.48);
  if (r > 0.5) {
    ctx.roundRect(sx, sz, sw, sh, r);
  } else if (wobbleAmp > 0.01) {
    const rng = createRng(seed);
    const pts: Array<[number, number]> = [];
    const pushEdge = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number): void => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(2, Math.ceil(len / 1.8));
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const j = (rng.next() - 0.5) * 2 * wobbleAmp;
        pts.push([x0 + (x1 - x0) * t + nx * j, z0 + (z1 - z0) * t + nz * j]);
      }
    };
    pushEdge(zone.x, zone.z, zone.x + zone.w, zone.z, 0, -1);
    pushEdge(zone.x + zone.w, zone.z, zone.x + zone.w, zone.z + zone.d, 1, 0);
    pushEdge(zone.x + zone.w, zone.z + zone.d, zone.x, zone.z + zone.d, 0, 1);
    pushEdge(zone.x, zone.z + zone.d, zone.x, zone.z, -1, 0);
    pts.forEach(([px, pz], i) => {
      const [cx, cz] = toPx(px, pz);
      if (i === 0) ctx.moveTo(cx, cz);
      else ctx.lineTo(cx, cz);
    });
    ctx.closePath();
  } else {
    ctx.rect(sx, sz, sw, sh);
  }
};

type MaterialSlot = 'base' | 'stone' | 'cobble' | 'dirt' | 'planks' | 'special';

const surfaceSlot = (surface: SurfaceType, isBuilding: boolean, isConcreteBlock: boolean): MaterialSlot => {
  switch (surface) {
    case 'grass':
    case 'snow':
      return 'base';
    case 'concrete':
    case 'metal':
      return 'stone';
    case 'cobble':
      return 'cobble';
    case 'dirt':
      return 'dirt';
    case 'wood':
      return 'planks';
    case 'asphalt':
    case 'ice':
      return 'special';
    case 'interior':
      return isBuilding && isConcreteBlock ? 'planks' : 'stone';
    case 'water':
    case 'wade':
      return 'stone';
    default:
      return 'stone';
  }
};

/** Maps a material slot to exact RGB values in splat1 (stone, cobble, dirt) and splat2 (planks, special, markings). */
const slotColors = (slot: MaterialSlot): [string, string] => {
  switch (slot) {
    case 'base':
      return ['rgb(0,0,0)', 'rgb(0,0,0)'];
    case 'stone':
      return ['rgb(255,0,0)', 'rgb(0,0,0)'];
    case 'cobble':
      return ['rgb(0,255,0)', 'rgb(0,0,0)'];
    case 'dirt':
      return ['rgb(0,0,255)', 'rgb(0,0,0)'];
    case 'planks':
      return ['rgb(0,0,0)', 'rgb(255,0,0)'];
    case 'special':
      return ['rgb(0,0,0)', 'rgb(0,255,0)'];
  }
};

const PROP_AO: Partial<Record<PropKind, number>> = {
  oak: 2.3,
  pine: 1.8,
  snow_pine: 1.8,
  banyan_tree: 3.1,
  palm_tree: 1.4,
  dead_tree: 1.0,
  bush: 1.25,
  rock: 1.2,
  boulder: 2.0,
  crate_stack: 1.5,
  tarped_cargo: 1.8,
  barrel: 0.6,
  fuel_drums: 1.35,
  fuel_silo: 2.8,
  snow_bunker: 2.4,
  sled_cache: 1.2,
  iceberg: 3.2,
  hedgehog: 1.0,
  telegraph_pole: 0.4,
  lamp_post: 0.35,
  snowdrift: 1.4,
  crane: 2.2,
  antenna_mast: 1.0,
  tire_stack: 0.7,
  bollard: 0.35,
  clock_tower: 2.5,
  market_stall: 1.8,
  ferry_canopy: 2.4,
  radome: 3.4,
  trawler: 4.2,
  checkpoint_booth: 1.8,
  litfass_pillar: 0.9,
  ruined_wall: 2.1,
  stone_fountain: 2.2,
  tram_stop: 1.7,
  transformer_bank: 1.9,
};

const drawCurvedStroke = (
  ctx: CanvasRenderingContext2D,
  toPx: (wx: number, wz: number) => [number, number],
  points: Array<[number, number]>,
  widthPx: number,
  color: string,
  blurPx = 0,
  dashed?: number[],
): void => {
  if (points.length < 2) return;
  ctx.save();
  if (blurPx > 0.2) ctx.filter = `blur(${blurPx}px)`;
  ctx.strokeStyle = color;
  ctx.lineWidth = widthPx;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash(dashed);
  ctx.beginPath();
  const [x0, y0] = toPx(points[0]![0], points[0]![1]);
  ctx.moveTo(x0, y0);
  if (points.length === 2) {
    const [x1, y1] = toPx(points[1]![0], points[1]![1]);
    ctx.lineTo(x1, y1);
  } else {
    // Smooth quadratic spline through midpoints so paths & roads curve naturally instead of sharp zig-zags
    for (let i = 1; i < points.length - 1; i++) {
      const [cx, cy] = toPx(points[i]![0], points[i]![1]);
      const [nx, ny] = toPx(points[i + 1]![0], points[i + 1]![1]);
      ctx.quadraticCurveTo(cx, cy, (cx + nx) * 0.5, (cy + ny) * 0.5);
    }
    const last = points[points.length - 1]!;
    const [lx, ly] = toPx(last[0], last[1]);
    ctx.lineTo(lx, ly);
  }
  ctx.stroke();
  ctx.restore();
};

const applyPaintStroke = (
  s1: CanvasRenderingContext2D,
  s2: CanvasRenderingContext2D,
  ao: CanvasRenderingContext2D,
  toPx: (wx: number, wz: number) => [number, number],
  ppm: number,
  stroke: GroundPaintStroke,
): void => {
  const pts = stroke.points;
  if (pts.length === 0) return;

  switch (stroke.kind) {
    case 'path': {
      const w = (stroke.width ?? 2.2) * ppm;
      const blur = Math.max(1.5, ppm * 0.45);
      const surf = stroke.surface ?? 'dirt';
      const slot: MaterialSlot =
        surf === 'cobble'
          ? 'cobble'
          : surf === 'concrete'
            ? 'stone'
            : surf === 'asphalt'
              ? 'special'
              : surf === 'grass' || surf === 'snow'
                ? 'base'
                : 'dirt';
      const [c1, c2] = slotColors(slot);
      drawCurvedStroke(s1, toPx, pts, w, c1, blur);
      drawCurvedStroke(s2, toPx, pts, w, c2, blur);
      // Slight wear along path center
      drawCurvedStroke(ao, toPx, pts, w * 0.55, 'rgba(255,0,75,0.25)', blur);
      break;
    }
    case 'patch': {
      const r = (stroke.radius ?? 2.5) * ppm;
      const blur = Math.max(2, ppm * 0.6);
      const surf = stroke.surface ?? 'dirt';
      const slot: MaterialSlot =
        surf === 'cobble'
          ? 'cobble'
          : surf === 'concrete'
            ? 'stone'
            : surf === 'asphalt'
              ? 'special'
              : surf === 'grass' || surf === 'snow'
                ? 'base'
                : 'dirt';
      const [c1, c2] = slotColors(slot);
      for (const [px, pz] of pts) {
        const [cx, cy] = toPx(px, pz);
        for (const [ctx, col] of [
          [s1, c1],
          [s2, c2],
        ] as Array<[CanvasRenderingContext2D, string]>) {
          ctx.save();
          ctx.filter = `blur(${blur}px)`;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r, r * 0.82, (px * 0.37) % Math.PI, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case 'tracks': {
      const gauge = (stroke.width ?? 1.7) * 0.46;
      const left: Array<[number, number]> = [];
      const right: Array<[number, number]> = [];
      for (let i = 0; i < pts.length; i++) {
        const prev = pts[Math.max(0, i - 1)]!;
        const next = pts[Math.min(pts.length - 1, i + 1)]!;
        const dx = next[0] - prev[0];
        const dz = next[1] - prev[1];
        const len = Math.hypot(dx, dz) || 1;
        const nx = -dz / len;
        const nz = dx / len;
        left.push([pts[i]![0] + nx * gauge, pts[i]![1] + nz * gauge]);
        right.push([pts[i]![0] - nx * gauge, pts[i]![1] - nz * gauge]);
      }
      // Darkened wheel ruts / rail ballast into AO wear channel (B) + subtle dirt into splat1
      const rutW = Math.max(2, ppm * 0.34);
      drawCurvedStroke(ao, toPx, left, rutW, 'rgba(0,0,150,0.55)', ppm * 0.14);
      drawCurvedStroke(ao, toPx, right, rutW, 'rgba(0,0,150,0.55)', ppm * 0.14);
      drawCurvedStroke(s1, toPx, left, rutW * 1.4, 'rgba(0,0,180,0.28)', ppm * 0.25);
      drawCurvedStroke(s1, toPx, right, rutW * 1.4, 'rgba(0,0,180,0.28)', ppm * 0.25);
      break;
    }
    case 'line':
    case 'marking': {
      const w = Math.max(1.5, (stroke.width ?? 0.24) * ppm);
      // Paint bright markings into splat2.B channel (rendered as crisp weathered road/runway paint)
      s2.save();
      s2.globalCompositeOperation = 'lighter';
      drawCurvedStroke(s2, toPx, pts, w, 'rgb(0,0,220)', ppm * 0.06, stroke.kind === 'marking' ? [ppm * 1.8, ppm * 1.4] : undefined);
      s2.restore();
      break;
    }
    case 'puddle': {
      const r = (stroke.radius ?? 1.5) * ppm;
      ao.save();
      ao.globalCompositeOperation = 'lighter';
      ao.filter = `blur(${Math.max(1.5, ppm * 0.35)}px)`;
      for (const [px, pz] of pts) {
        const [cx, cy] = toPx(px, pz);
        ao.fillStyle = 'rgb(0,220,0)';
        ao.beginPath();
        ao.ellipse(cx, cy, r, r * 0.68, (px * 0.7) % Math.PI, 0, Math.PI * 2);
        ao.fill();
      }
      ao.restore();
      break;
    }
    case 'stain':
    case 'scorch': {
      const r = (stroke.radius ?? 1.3) * ppm;
      ao.save();
      ao.globalCompositeOperation = 'lighter';
      ao.filter = `blur(${Math.max(1.5, ppm * 0.4)}px)`;
      for (const [px, pz] of pts) {
        const [cx, cy] = toPx(px, pz);
        ao.fillStyle = stroke.kind === 'scorch' ? 'rgb(0,0,220)' : 'rgb(0,0,145)';
        ao.beginPath();
        ao.ellipse(cx, cy, r, r * 0.78, (pz * 0.5) % Math.PI, 0, Math.PI * 2);
        ao.fill();
      }
      ao.restore();
      break;
    }
  }
};

export const bakeTerrainMaps = (world: WorldState, quality: 'low' | 'medium' | 'high'): TerrainControlMaps => {
  const m = world.missionDef;
  const originX = -WORLD_MARGIN;
  const originZ = -WORLD_MARGIN;
  const worldWidth = m.mapWidth + WORLD_MARGIN * 2;
  const worldDepth = m.mapDepth + WORLD_MARGIN * 2;

  // Hold the old pixels-per-metre after the scenic margin grew, so close-up roads stay as sharp.
  const maxDim = quality === 'high' ? 2120 : quality === 'medium' ? 1700 : 1360;
  const ppm = Math.min(8, maxDim / Math.max(worldWidth, worldDepth));
  const cw = Math.max(64, Math.ceil(worldWidth * ppm));
  const ch = Math.max(64, Math.ceil(worldDepth * ppm));

  const makeCanvas = (fill: string): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, cw, ch);
    return [c, ctx];
  };

  // All 3 canvases always stay opaque (alpha = 255) so WebGL premultiplied-alpha upload never corrupts channels
  const [splat1, s1] = makeCanvas('rgb(0,0,0)');
  const [splat2, s2] = makeCanvas('rgb(0,0,0)');
  // aoMap: R = AO (255 open -> 70 dark crevice), G = wetness (0 dry -> 255 wet), B = oil/wear/tracks (0 clean -> 255 dark)
  const [aoMap, ao] = makeCanvas('rgb(255,0,0)');

  const toPx = (wx: number, wz: number): [number, number] => [(wx - originX) * ppm, (wz - originZ) * ppm];
  const buildingsById = new Map(m.buildings.map((b) => [b.id, b]));

  // Extend scenic biome continuity beyond playable bounds before drawing playable zones
  if (m.weather === 'arctic_snow') {
    // Frozen fjord extends across the entire eastern half past the playable map
    const [fx, fz] = toPx(120, originZ);
    s2.fillStyle = 'rgb(0,255,0)';
    s2.fillRect(fx, fz, cw - fx, ch);
  } else if (m.weather === 'harbour_mist' || m.weather === 'lagoon_night') {
    // Kowloon cobblestone/granite waterfront continues seamlessly off the east edge (no green cliff seam at x=168!)
    const [ex, ez] = toPx(m.mapWidth - 4, -8);
    s1.save();
    s1.filter = `blur(${Math.max(2, ppm * 0.8)}px)`;
    s1.fillStyle = 'rgb(0,255,0)';
    s1.fillRect(ex, ez, cw - ex, 50 * ppm);
    s1.restore();
  } else if (m.weather === 'clear_night') {
    // North asphalt boulevard continues seamlessly left & right off screen
    const [rx, rz] = toPx(originX, 3);
    s2.fillStyle = 'rgb(0,255,0)';
    s2.fillRect(rx, rz, cw, 12.5 * ppm);
  }

  // Paint all Floor-0 zones in exact authored order (later zones cleanly override earlier ones!)
  world.floorZones.forEach((zone, idx) => {
    if (zone.floor !== 0) return;
    // Pure shadow-lighting overlays over the same base material shouldn't erase stone/cobble beneath them
    if (zone.isShadow && !zone.polygon && !zone.cornerRadius && (zone.surface === 'snow' || zone.surface === 'grass') && zone.w < m.mapWidth * 0.9) {
      // Wait: if this zone is genuinely a distinct grass hill over concrete (like HK west hill!), DO paint it!
      const isHillOverPaved = m.weather === 'harbour_mist' && zone.surface === 'grass';
      if (!isHillOverPaved) return;
    }

    const building = zone.buildingId ? buildingsById.get(zone.buildingId) : undefined;
    const isConcreteBlock = building
      ? building.style === 'concrete_bloc' || building.style === 'guardhouse' || building.style === 'quonset'
      : false;
    const slot = surfaceSlot(zone.surface, Boolean(building), isConcreteBlock);
    const [c1, c2] = slotColors(slot);

    const isBaseFull = !zone.polygon && zone.x <= 0.01 && zone.z <= 0.01 && zone.w >= m.mapWidth - 0.01 && zone.d >= m.mapDepth - 0.01;
    if (isBaseFull) {
      const [bx, bz] = toPx(0, 0);
      s1.fillStyle = c1;
      s1.fillRect(bx, bz, m.mapWidth * ppm, m.mapDepth * ppm);
      s2.fillStyle = c2;
      s2.fillRect(bx, bz, m.mapWidth * ppm, m.mapDepth * ppm);
      return;
    }

    const sharp = zone.surface === 'interior' || Boolean(zone.buildingId) || zone.surface === 'wood' || zone.surface === 'water' || zone.surface === 'asphalt';
    const blur = sharp ? Math.max(0.5, ppm * 0.16) : Math.max(1.8, ppm * 0.55);
    const wobble = sharp ? 0 : zone.surface === 'cobble' || zone.surface === 'concrete' ? 0.22 : 0.75;

    for (const [ctx, col] of [
      [s1, c1],
      [s2, c2],
    ] as Array<[CanvasRenderingContext2D, string]>) {
      ctx.save();
      if (blur > 0.3) ctx.filter = `blur(${blur}px)`;
      ctx.fillStyle = col;
      traceZonePath(ctx, zone, toPx, ppm, 1000 + idx * 31, wobble);
      ctx.fill();
      ctx.restore();
    }

    // Add a subtle stone curb border around cobblestone plazas & wooden piers
    if (zone.surface === 'cobble' || zone.surface === 'wood') {
      ao.save();
      ao.globalCompositeOperation = 'multiply';
      ao.strokeStyle = 'rgb(165,255,255)';
      ao.lineWidth = Math.max(1.5, ppm * 0.35);
      ao.filter = `blur(${Math.max(1, ppm * 0.18)}px)`;
      traceZonePath(ao, zone, toPx, ppm, 1000 + idx * 31, 0);
      ao.stroke();
      ao.restore();
    }
  });

  // Apply authored roads, dirt paths, wheel tracks, tram lines, runway markings, puddles, and oil stains
  for (const stroke of m.groundPaint) {
    applyPaintStroke(s1, s2, ao, toPx, ppm, stroke);
  }

  // Bake crisp soft Ambient Occlusion into aoMap.R (using multiply so G/B stay untouched via cyan tint rgb(v, 255, 255))
  const aoOnly = document.createElement('canvas');
  aoOnly.width = cw;
  aoOnly.height = ch;
  const actx = aoOnly.getContext('2d')!;
  actx.fillStyle = '#ffffff';
  actx.fillRect(0, 0, cw, ch);

  // Wall-contact shadow only. A filled footprint turned every cutaway floor into a grey slab.
  actx.save();
  actx.filter = `blur(${Math.max(2.2, ppm * 0.85)}px)`;
  actx.strokeStyle = 'rgba(0,0,0,0.72)';
  actx.lineWidth = Math.max(2, ppm * 1.15);
  for (const b of m.buildings) {
    const [bx, bz] = toPx(b.x, b.z);
    actx.strokeRect(bx, bz, b.w * ppm, b.d * ppm);
  }
  actx.restore();

  // Wall & fence base contact shadows
  actx.save();
  actx.filter = `blur(${Math.max(1.5, ppm * 0.65)}px)`;
  actx.lineCap = 'round';
  for (const w of world.walls) {
    if (w.floor !== 0) continue;
    const [x1, y1] = toPx(w.x1, w.z1);
    const [x2, y2] = toPx(w.x2, w.z2);
    actx.strokeStyle = w.material === 'fence' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.58)';
    actx.lineWidth = (w.thickness + (w.material === 'fence' ? 0.6 : 1.5)) * ppm;
    actx.beginPath();
    actx.moveTo(x1, y1);
    actx.lineTo(x2, y2);
    actx.stroke();
  }
  actx.restore();

  // Prop & vehicle grounded contact shadows
  actx.save();
  actx.filter = `blur(${Math.max(1.5, ppm * 0.55)}px)`;
  for (const p of m.props) {
    if (p.floor !== 0) continue;
    const r = (PROP_AO[p.kind] ?? 0.9) * p.scale * ppm;
    if (r < 1) continue;
    const [cx, cy] = toPx(p.x, p.z);
    actx.fillStyle = p.kind === 'snowdrift' ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.48)';
    actx.beginPath();
    actx.ellipse(cx + ppm * 0.25, cy + ppm * 0.2, r, r * 0.78, 0, 0, Math.PI * 2);
    actx.fill();
  }
  for (const v of world.vehicles) {
    if (v.floor !== 0) continue;
    const [cx, cy] = toPx(v.pos.x, v.pos.z);
    actx.fillStyle = 'rgba(0,0,0,0.55)';
    actx.beginPath();
    actx.ellipse(cx, cy, v.length * 0.58 * ppm, v.width * 0.62 * ppm, v.facing, 0, Math.PI * 2);
    actx.fill();
  }
  actx.restore();

  // Merge baked AO into aoMap's RED channel + Shoreline Wetness into aoMap's GREEN channel in one fast pixel pass!
  const field = getTerrainField(m);
  const aoImg = ao.getImageData(0, 0, cw, ch);
  const aoSrc = actx.getImageData(0, 0, cw, ch).data;
  const dst = aoImg.data;
  for (let py = 0; py < ch; py++) {
    const wz = originZ + (py + 0.5) / ppm;
    const r = Math.max(0, Math.min(field.rows - 1, Math.round((wz - field.originZ) / field.step)));
    const rowOff = r * field.cols;
    for (let px = 0; px < cw; px++) {
      const wx = originX + (px + 0.5) / ppm;
      const c = Math.max(0, Math.min(field.cols - 1, Math.round((wx - field.originX) / field.step)));
      const o = (py * cw + px) * 4;
      // R: Baked AO (clamped so crevices never turn pitch black)
      const aoVal = Math.max(76, aoSrc[o]!);
      dst[o] = Math.min(dst[o]!, aoVal);
      // G: Shoreline & damp-hollow wetness
      if (field.hasWater) {
        const sd = field.shoreDist[rowOff + c]!;
        const isPier = field.pierMask[rowOff + c] === 1;
        if (!isPier && sd < 2.6) {
          const wet = Math.max(0, Math.min(1, 1 - (sd - 0.1) / 2.5));
          const wNoise = 0.78 + 0.22 * fbm(wx * 0.35, wz * 0.35, 19, 2);
          dst[o + 1] = Math.max(dst[o + 1]!, Math.round(wet * wNoise * 235));
        }
      }
      dst[o + 3] = 255;
    }
  }
  ao.putImageData(aoImg, 0, 0);

  const details = bakeGroundDetails(world, quality);
  return { splat1, splat2, aoMap, details, playableWidth: m.mapWidth, playableDepth: m.mapDepth, originX, originZ, worldWidth, worldDepth };
};
