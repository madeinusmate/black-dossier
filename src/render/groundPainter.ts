import { createRng } from '../sim/rng';
import type {
  BuildingDef,
  GroundPaintStroke,
  GroundPaintSurface,
  PropKind,
  SurfaceType,
  WorldState,
} from '../sim/types';
import { getSpriteImage, getTextureImage, type GroundDecalName, type TextureKey } from './assets';
import { fbm } from './materials';

type PaintKey = TextureKey | 'asphalt' | 'gravel' | 'mud' | 'metal_floor' | 'packed_snow';

interface PainterContext {
  ppm: number;
  width: number;
  depth: number;
  patterns: Map<PaintKey, { source: CanvasImageSource; tileMeters: number; size: number }>;
}

const TILE_METERS: Record<PaintKey, number> = {
  grass: 5.5,
  dirt: 4.6,
  cobble: 3.0,
  snow: 12,
  concrete: 4.6,
  planks: 2.8,
  roof_tiles: 3,
  roof_slate: 3,
  brick: 2.5,
  plaster: 3,
  corrugated: 3,
  foliage: 3,
  rock: 3,
  asphalt: 4.2,
  gravel: 3.6,
  mud: 4.2,
  metal_floor: 3.2,
  packed_snow: 5.5,
};

const makeDerived = (
  key: TextureKey,
  filter: string,
  overlay?: { color: string; alpha: number; mode: GlobalCompositeOperation },
): HTMLCanvasElement | null => {
  const img = getTextureImage(key);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || 512;
  c.height = img.naturalHeight || 512;
  const ctx = c.getContext('2d')!;
  ctx.filter = filter;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  ctx.filter = 'none';
  if (overlay) {
    ctx.globalCompositeOperation = overlay.mode;
    ctx.globalAlpha = overlay.alpha;
    ctx.fillStyle = overlay.color;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  return c;
};

const SOFT_SNOW_FILTER = 'contrast(0.42) brightness(1.1) saturate(0.85) blur(1.2px)';

/** The low-contrast snow tile used for painted snowfields, for surfaces that continue them. */
export const createSoftSnowCanvas = (): HTMLCanvasElement | null => makeDerived('snow', SOFT_SNOW_FILTER);

const buildPatterns = (): PainterContext['patterns'] => {
  const patterns: PainterContext['patterns'] = new Map();
  const add = (key: PaintKey, source: CanvasImageSource | null): void => {
    if (!source) return;
    const size = source instanceof HTMLImageElement ? source.naturalWidth || 512 : (source as HTMLCanvasElement).width;
    patterns.set(key, { source, tileMeters: TILE_METERS[key], size });
  };
  const keys: TextureKey[] = ['grass', 'dirt', 'cobble', 'concrete', 'planks', 'rock'];
  for (const k of keys) add(k, getTextureImage(k));
  // The raw snow tile is too contrasty to repeat over a whole map; soften it so painted drifts carry the detail
  add('snow', makeDerived('snow', SOFT_SNOW_FILTER));
  add('asphalt', makeDerived('concrete', 'brightness(0.52) saturate(0.35) contrast(1.1)'));
  add('gravel', makeDerived('dirt', 'brightness(1.05) saturate(0.25) contrast(1.15)', { color: '#8a8a84', alpha: 0.35, mode: 'overlay' }));
  add('mud', makeDerived('dirt', 'brightness(0.62) saturate(0.8) contrast(1.15)'));
  add('metal_floor', makeDerived('concrete', 'brightness(0.75) saturate(0.2) hue-rotate(180deg)'));
  add('packed_snow', makeDerived('snow', 'brightness(0.84) contrast(1.08) saturate(0.75)', { color: '#8a9cb4', alpha: 0.22, mode: 'multiply' }));
  return patterns;
};

const FALLBACK_FILL: Record<PaintKey, string> = {
  grass: '#4b632c',
  dirt: '#6a5134',
  cobble: '#5b5f60',
  snow: '#dbe4ee',
  concrete: '#6f6e68',
  planks: '#6b5d4c',
  roof_tiles: '#8a4a32',
  roof_slate: '#3d4752',
  brick: '#7a3e2e',
  plaster: '#a39d8c',
  corrugated: '#77736b',
  foliage: '#3f6b2a',
  rock: '#7a756c',
  asphalt: '#3a3b3a',
  gravel: '#7d7a70',
  mud: '#3f3022',
  metal_floor: '#4f5559',
  packed_snow: '#b9c4d2',
};

const fillStyleFor = (
  pc: PainterContext,
  ctx: CanvasRenderingContext2D,
  key: PaintKey,
  originPxX: number,
  originPxZ: number,
): string | CanvasPattern => {
  const entry = pc.patterns.get(key);
  if (!entry) return FALLBACK_FILL[key];
  const pattern = ctx.createPattern(entry.source, 'repeat');
  if (!pattern) return FALLBACK_FILL[key];
  const s = (entry.tileMeters * pc.ppm) / entry.size;
  // Offset so neighbouring layers share one continuous texture space
  pattern.setTransform(new DOMMatrix([s, 0, 0, s, -originPxX, -originPxZ]));
  return pattern;
};

const surfaceToPaint = (surface: SurfaceType, building?: BuildingDef): PaintKey => {
  switch (surface) {
    case 'grass':
      return 'grass';
    case 'dirt':
      return 'dirt';
    case 'cobble':
      return 'cobble';
    case 'snow':
      return 'snow';
    case 'asphalt':
      return 'asphalt';
    case 'wood':
      return 'planks';
    case 'metal':
      return 'metal_floor';
    case 'interior':
      if (!building) return 'planks';
      return building.style === 'concrete_bloc' || building.style === 'guardhouse' ? 'planks' : 'concrete';
    case 'water':
      return 'mud';
    default:
      return 'concrete';
  }
};

const paintSurfaceToKey = (s: GroundPaintSurface): PaintKey => {
  switch (s) {
    case 'dirt':
      return 'dirt';
    case 'grass':
      return 'grass';
    case 'cobble':
      return 'cobble';
    case 'snow':
      return 'snow';
    case 'concrete':
      return 'concrete';
    case 'mud':
      return 'mud';
    case 'asphalt':
      return 'asphalt';
    case 'gravel':
      return 'gravel';
    case 'packed_snow':
      return 'packed_snow';
  }
};

// Composite a textured layer through a soft, noisy mask drawn by `drawMask`.
const compositeMaskedLayer = (
  pc: PainterContext,
  ctx: CanvasRenderingContext2D,
  key: PaintKey,
  bounds: { x: number; z: number; w: number; d: number },
  featherMeters: number,
  drawMask: (mctx: CanvasRenderingContext2D, toPx: (mx: number, mz: number) => [number, number]) => void,
  alpha = 1,
): void => {
  const margin = featherMeters * 2 + 0.5;
  const bx = Math.max(0, bounds.x - margin);
  const bz = Math.max(0, bounds.z - margin);
  const bw = Math.min(pc.width - bx, bounds.w + margin * 2);
  const bd = Math.min(pc.depth - bz, bounds.d + margin * 2);
  const pw = Math.max(2, Math.ceil(bw * pc.ppm));
  const ph = Math.max(2, Math.ceil(bd * pc.ppm));
  const originX = bx * pc.ppm;
  const originZ = bz * pc.ppm;

  const layer = document.createElement('canvas');
  layer.width = pw;
  layer.height = ph;
  const lctx = layer.getContext('2d')!;
  lctx.fillStyle = fillStyleFor(pc, lctx, key, originX, originZ);
  lctx.fillRect(0, 0, pw, ph);

  const mask = document.createElement('canvas');
  mask.width = pw;
  mask.height = ph;
  const mctx = mask.getContext('2d')!;
  mctx.filter = featherMeters > 0 ? `blur(${Math.max(1, featherMeters * pc.ppm * 0.5)}px)` : 'none';
  mctx.fillStyle = '#000';
  mctx.strokeStyle = '#000';
  drawMask(mctx, (mx, mz) => [(mx - bx) * pc.ppm, (mz - bz) * pc.ppm]);

  lctx.globalCompositeOperation = 'destination-in';
  lctx.drawImage(mask, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, originX, originZ);
  ctx.globalAlpha = 1;
};

const jaggedRectPath = (
  mctx: CanvasRenderingContext2D,
  toPx: (mx: number, mz: number) => [number, number],
  x: number,
  z: number,
  w: number,
  d: number,
  seed: number,
  amp: number,
): void => {
  const rng = createRng(seed);
  const pts: Array<[number, number]> = [];
  const step = 0.8;
  const pushEdge = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number): void => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(2, Math.ceil(len / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const j = (rng.next() - 0.5) * 2 * amp;
      pts.push([x0 + (x1 - x0) * t + nx * j, z0 + (z1 - z0) * t + nz * j]);
    }
  };
  pushEdge(x, z, x + w, z, 0, -1);
  pushEdge(x + w, z, x + w, z + d, 1, 0);
  pushEdge(x + w, z + d, x, z + d, 0, 1);
  pushEdge(x, z + d, x, z, -1, 0);
  mctx.beginPath();
  pts.forEach(([px, pz], i) => {
    const [sx, sz] = toPx(px, pz);
    if (i === 0) mctx.moveTo(sx, sz);
    else mctx.lineTo(sx, sz);
  });
  mctx.closePath();
  mctx.fill();
};

const polylineBounds = (points: Array<[number, number]>, pad: number) => {
  const xs = points.map((p) => p[0]);
  const zs = points.map((p) => p[1]);
  const x = Math.min(...xs) - pad;
  const z = Math.min(...zs) - pad;
  return { x, z, w: Math.max(...xs) + pad - x, d: Math.max(...zs) + pad - z };
};

const strokeWobblyPolyline = (
  mctx: CanvasRenderingContext2D,
  toPx: (mx: number, mz: number) => [number, number],
  points: Array<[number, number]>,
  widthPx: number,
  seed: number,
  passes: number,
): void => {
  const rng = createRng(seed);
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  for (let p = 0; p < passes; p++) {
    mctx.lineWidth = widthPx * (0.75 + rng.next() * 0.45);
    mctx.beginPath();
    points.forEach(([x, z], i) => {
      const [sx, sz] = toPx(x + (rng.next() - 0.5) * 0.35, z + (rng.next() - 0.5) * 0.35);
      if (i === 0) mctx.moveTo(sx, sz);
      else mctx.lineTo(sx, sz);
    });
    mctx.stroke();
  }
};

const drawStroke = (pc: PainterContext, ctx: CanvasRenderingContext2D, stroke: GroundPaintStroke, index: number): void => {
  const seed = stroke.seed ?? 7919 * (index + 3);
  const ppm = pc.ppm;
  const toCanvas = (x: number, z: number): [number, number] => [x * ppm, z * ppm];

  switch (stroke.kind) {
    case 'path': {
      const width = stroke.width ?? 1.6;
      const key = paintSurfaceToKey(stroke.surface ?? 'dirt');
      compositeMaskedLayer(pc, ctx, key, polylineBounds(stroke.points, width), width * 0.35, (mctx, toPx) => {
        strokeWobblyPolyline(mctx, toPx, stroke.points, width * ppm, seed, 4);
      });
      break;
    }
    case 'patch': {
      const r = stroke.radius ?? 2;
      const key = paintSurfaceToKey(stroke.surface ?? 'dirt');
      const [cx, cz] = stroke.points[0] ?? [0, 0];
      compositeMaskedLayer(pc, ctx, key, { x: cx - r, z: cz - r, w: r * 2, d: r * 2 }, r * 0.4, (mctx, toPx) => {
        const rng = createRng(seed);
        for (let i = 0; i < 6; i++) {
          const ox = (rng.next() - 0.5) * r * 0.8;
          const oz = (rng.next() - 0.5) * r * 0.8;
          const rr = r * (0.45 + rng.next() * 0.45);
          const [sx, sz] = toPx(cx + ox, cz + oz);
          mctx.beginPath();
          mctx.ellipse(sx, sz, rr * ppm, rr * ppm * (0.7 + rng.next() * 0.5), rng.next() * Math.PI, 0, Math.PI * 2);
          mctx.fill();
        }
      });
      break;
    }
    case 'tracks': {
      const width = stroke.width ?? 1.7;
      ctx.save();
      ctx.filter = `blur(${Math.max(1, ppm * 0.08)}px)`;
      ctx.strokeStyle = 'rgba(24, 20, 16, 0.26)';
      ctx.lineWidth = Math.max(2, ppm * 0.32);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        stroke.points.forEach(([x, z], i) => {
          const next = stroke.points[Math.min(stroke.points.length - 1, i + 1)]!;
          const prev = stroke.points[Math.max(0, i - 1)]!;
          const dx = next[0] - prev[0];
          const dz = next[1] - prev[1];
          const len = Math.hypot(dx, dz) || 1;
          const nx = -dz / len;
          const nz = dx / len;
          const [sx, sz] = toCanvas(x + nx * side * width * 0.5, z + nz * side * width * 0.5);
          if (i === 0) ctx.moveTo(sx, sz);
          else ctx.lineTo(sx, sz);
        });
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'puddle': {
      const r = stroke.radius ?? 1;
      const [cx, cz] = stroke.points[0] ?? [0, 0];
      const rng = createRng(seed);
      ctx.save();
      ctx.filter = `blur(${Math.max(1, ppm * 0.12)}px)`;
      ctx.fillStyle = 'rgba(28, 38, 46, 0.62)';
      for (let i = 0; i < 4; i++) {
        const [sx, sz] = toCanvas(cx + (rng.next() - 0.5) * r * 0.6, cz + (rng.next() - 0.5) * r * 0.5);
        ctx.beginPath();
        ctx.ellipse(sx, sz, r * ppm * (0.6 + rng.next() * 0.4), r * ppm * (0.35 + rng.next() * 0.3), rng.next() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.filter = `blur(${Math.max(1, ppm * 0.05)}px)`;
      ctx.strokeStyle = 'rgba(190, 210, 225, 0.28)';
      ctx.lineWidth = Math.max(1, ppm * 0.08);
      const [hx, hz] = toCanvas(cx - r * 0.15, cz - r * 0.1);
      ctx.beginPath();
      ctx.ellipse(hx, hz, r * ppm * 0.5, r * ppm * 0.22, -0.3, Math.PI * 1.1, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'stain':
    case 'scorch': {
      const r = stroke.radius ?? 1;
      const [cx, cz] = stroke.points[0] ?? [0, 0];
      const rng = createRng(seed);
      ctx.save();
      const color = stroke.kind === 'scorch' ? '8, 7, 6' : '14, 12, 11';
      for (let i = 0; i < 5; i++) {
        const [sx, sz] = toCanvas(cx + (rng.next() - 0.5) * r * 0.7, cz + (rng.next() - 0.5) * r * 0.7);
        const rr = r * ppm * (0.4 + rng.next() * 0.6);
        const g = ctx.createRadialGradient(sx, sz, 0, sx, sz, rr);
        g.addColorStop(0, `rgba(${color}, ${stroke.kind === 'scorch' ? 0.7 : 0.45})`);
        g.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sz, rr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'line': {
      ctx.save();
      ctx.strokeStyle = stroke.color ?? '#c9a227';
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = Math.max(1, (stroke.width ?? 0.25) * ppm);
      ctx.setLineDash([ppm * 2.2, ppm * 0.6]);
      ctx.beginPath();
      stroke.points.forEach(([x, z], i) => {
        const [sx, sz] = toCanvas(x, z);
        if (i === 0) ctx.moveTo(sx, sz);
        else ctx.lineTo(sx, sz);
      });
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'marking': {
      const r = stroke.radius ?? 3;
      const [cx, cz] = stroke.points[0] ?? [0, 0];
      const [sx, sz] = toCanvas(cx, cz);
      ctx.save();
      ctx.strokeStyle = stroke.color ?? '#f2c94c';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = Math.max(2, ppm * 0.3);
      ctx.beginPath();
      ctx.arc(sx, sz, r * ppm, 0, Math.PI * 2);
      ctx.stroke();
      const hs = r * ppm * 0.45;
      ctx.lineWidth = Math.max(3, ppm * 0.42);
      ctx.beginPath();
      ctx.moveTo(sx - hs * 0.6, sz - hs);
      ctx.lineTo(sx - hs * 0.6, sz + hs);
      ctx.moveTo(sx + hs * 0.6, sz - hs);
      ctx.lineTo(sx + hs * 0.6, sz + hs);
      ctx.moveTo(sx - hs * 0.6, sz);
      ctx.lineTo(sx + hs * 0.6, sz);
      ctx.stroke();
      ctx.restore();
      break;
    }
  }
};

const PROP_AO: Partial<Record<PropKind, number>> = {
  oak: 1.9,
  pine: 1.5,
  snow_pine: 1.5,
  dead_tree: 0.8,
  bush: 1.2,
  rock: 1.15,
  boulder: 1.8,
  crate_stack: 1.35,
  barrel: 0.55,
  fuel_drums: 1.25,
  hedgehog: 0.9,
  telegraph_pole: 0.35,
  lamp_post: 0.3,
  snowdrift: 1.2,
  crane: 1.4,
  antenna_mast: 0.8,
  tire_stack: 0.6,
  bollard: 0.3,
};

const paintAmbientOcclusion = (pc: PainterContext, ctx: CanvasRenderingContext2D, world: WorldState): void => {
  const ppm = pc.ppm;
  const ao = document.createElement('canvas');
  ao.width = Math.ceil(pc.width * ppm);
  ao.height = Math.ceil(pc.depth * ppm);
  const actx = ao.getContext('2d')!;
  actx.filter = `blur(${Math.max(2, ppm * 0.45)}px)`;
  actx.lineCap = 'round';

  for (const w of world.walls) {
    if (w.floor !== 0 || w.height < 0.9) continue;
    actx.strokeStyle = w.material === 'fence' ? 'rgba(0,0,0,0.14)' : 'rgba(0,0,0,0.42)';
    actx.lineWidth = (w.thickness + (w.material === 'fence' ? 0.3 : 1.1)) * ppm;
    actx.beginPath();
    actx.moveTo(w.x1 * ppm, w.z1 * ppm);
    actx.lineTo(w.x2 * ppm, w.z2 * ppm);
    actx.stroke();
  }

  for (const p of world.missionDef.props) {
    if (p.floor !== 0) continue;
    const r = PROP_AO[p.kind];
    if (!r) continue;
    actx.fillStyle = p.kind === 'snowdrift' ? 'rgba(40,60,90,0.16)' : 'rgba(0,0,0,0.38)';
    actx.beginPath();
    actx.ellipse((p.x + 0.25) * ppm, (p.z + 0.25) * ppm, r * p.scale * ppm, r * p.scale * ppm * 0.85, 0, 0, Math.PI * 2);
    actx.fill();
  }

  for (const v of world.vehicles) {
    if (v.type === 'patrol_boat') continue;
    actx.save();
    actx.translate(v.pos.x * ppm, v.pos.z * ppm);
    actx.rotate(v.facing);
    actx.fillStyle = 'rgba(0,0,0,0.45)';
    actx.fillRect((-v.length / 2 - 0.3) * ppm, (-v.width / 2 - 0.3) * ppm, (v.length + 0.6) * ppm, (v.width + 0.6) * ppm);
    actx.restore();
  }

  for (const it of world.interactables) {
    if (it.floor !== 0 || it.type === 'wire_fence') continue;
    actx.fillStyle = 'rgba(0,0,0,0.3)';
    actx.beginPath();
    actx.arc(it.pos.x * ppm, it.pos.z * ppm, Math.max(0.8, it.radius) * ppm, 0, Math.PI * 2);
    actx.fill();
  }

  ctx.drawImage(ao, 0, 0);
};

type DecalPick = { name: GroundDecalName; size: number; weight: number; alpha: number; rotate: boolean };

const DECALS_BY_SURFACE: Record<'grass' | 'dirt' | 'paved' | 'snow', DecalPick[]> = {
  grass: [
    { name: 'grass_tuft', size: 0.75, weight: 9, alpha: 0.95, rotate: false },
    { name: 'grass_ring', size: 0.85, weight: 6, alpha: 0.9, rotate: false },
    { name: 'clover', size: 0.6, weight: 4, alpha: 0.9, rotate: true },
    { name: 'wildflowers', size: 0.9, weight: 4, alpha: 0.95, rotate: false },
    { name: 'dandelion', size: 0.55, weight: 3, alpha: 0.95, rotate: true },
    { name: 'dry_grass', size: 0.7, weight: 4, alpha: 0.85, rotate: false },
    { name: 'poppies', size: 0.75, weight: 1.5, alpha: 0.95, rotate: false },
    { name: 'mossy_stone', size: 0.7, weight: 1.5, alpha: 0.95, rotate: true },
    { name: 'oak_leaves', size: 0.5, weight: 2, alpha: 0.9, rotate: true },
    { name: 'pebbles', size: 0.65, weight: 1.5, alpha: 0.9, rotate: true },
    { name: 'mushrooms', size: 0.5, weight: 0.5, alpha: 0.95, rotate: false },
    { name: 'twigs', size: 0.7, weight: 1, alpha: 0.85, rotate: true },
  ],
  dirt: [
    { name: 'pebbles', size: 0.7, weight: 5, alpha: 0.9, rotate: true },
    { name: 'dirt_patch', size: 1.2, weight: 4, alpha: 0.7, rotate: true },
    { name: 'twigs', size: 0.7, weight: 2, alpha: 0.8, rotate: true },
    { name: 'straw', size: 0.8, weight: 2, alpha: 0.8, rotate: true },
    { name: 'puddle_mud', size: 1.4, weight: 2, alpha: 0.9, rotate: true },
    { name: 'dry_grass', size: 0.6, weight: 2, alpha: 0.85, rotate: false },
    { name: 'stone_slab', size: 0.9, weight: 1, alpha: 0.9, rotate: true },
  ],
  paved: [
    { name: 'concrete_cracks', size: 1.6, weight: 5, alpha: 0.55, rotate: true },
    { name: 'oil_stain', size: 1.3, weight: 3, alpha: 0.6, rotate: true },
    { name: 'pavement_weeds', size: 0.8, weight: 3, alpha: 0.9, rotate: true },
    { name: 'puddle_asphalt', size: 1.6, weight: 2, alpha: 0.75, rotate: true },
    { name: 'newspaper', size: 0.8, weight: 0.8, alpha: 0.9, rotate: true },
    { name: 'bricks', size: 0.8, weight: 0.8, alpha: 0.95, rotate: true },
    { name: 'coal', size: 0.7, weight: 0.6, alpha: 0.9, rotate: true },
    { name: 'manhole', size: 0.95, weight: 0.4, alpha: 0.95, rotate: false },
  ],
  snow: [
    { name: 'snow_clump', size: 0.9, weight: 5, alpha: 0.85, rotate: true },
    { name: 'snowy_rocks', size: 0.9, weight: 3, alpha: 0.95, rotate: true },
    { name: 'frost_grass', size: 0.8, weight: 3, alpha: 0.9, rotate: false },
    { name: 'ice_puddle', size: 1.5, weight: 2, alpha: 0.75, rotate: true },
    { name: 'ice_chunks', size: 0.7, weight: 1.5, alpha: 0.95, rotate: true },
    { name: 'wet_snow', size: 1.2, weight: 1, alpha: 0.6, rotate: true },
    { name: 'slush_tracks', size: 1.6, weight: 1, alpha: 0.55, rotate: true },
    { name: 'footprints_snow', size: 1.2, weight: 0.8, alpha: 0.55, rotate: true },
  ],
};

const DECAL_DENSITY: Record<keyof typeof DECALS_BY_SURFACE, number> = { grass: 0.22, dirt: 0.12, paved: 0.07, snow: 0.11 };

const decalSurfaceAt = (world: WorldState, x: number, z: number): keyof typeof DECALS_BY_SURFACE | null => {
  let hit: { surface: SurfaceType; building: boolean } | null = null;
  for (const zone of world.floorZones) {
    if (zone.floor !== 0) continue;
    if (x < zone.x || x > zone.x + zone.w || z < zone.z || z > zone.z + zone.d) continue;
    hit = { surface: zone.surface, building: Boolean(zone.buildingId) };
  }
  if (!hit || hit.building) return null;
  switch (hit.surface) {
    case 'grass':
      return 'grass';
    case 'dirt':
      return 'dirt';
    case 'cobble':
    case 'asphalt':
    case 'concrete':
      return 'paved';
    case 'snow':
      return 'snow';
    default:
      return null;
  }
};

/** Hand-painted clutter (tufts, flowers, cracks, stains, snow clumps) scattered by surface, like a painted map. */
const paintDetailDecals = (pc: PainterContext, ctx: CanvasRenderingContext2D, world: WorldState): void => {
  const ppm = pc.ppm;
  const rng = createRng(world.missionDef.index * 7919 + 101);
  const step = 1.05;
  for (let gz = 0.5; gz < pc.depth - 0.5; gz += step) {
    for (let gx = 0.5; gx < pc.width - 0.5; gx += step) {
      const x = gx + (rng.next() - 0.5) * step;
      const z = gz + (rng.next() - 0.5) * step;
      const surface = decalSurfaceAt(world, x, z);
      if (!surface) continue;
      // Low-frequency noise clusters the clutter into patches instead of an even sprinkle
      const cluster = 0.35 + 1.3 * fbm(x * 0.11, z * 0.11, world.missionDef.index * 13 + 7, 3);
      if (rng.next() > DECAL_DENSITY[surface] * step * step * cluster) continue;
      const picks = DECALS_BY_SURFACE[surface];
      const total = picks.reduce((a, p) => a + p.weight, 0);
      let roll = rng.next() * total;
      const pick = picks.find((p) => (roll -= p.weight) <= 0) ?? picks[0]!;
      const img = getSpriteImage(pick.name);
      if (!img) continue;
      const size = pick.size * (0.75 + rng.next() * 0.5) * ppm;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      ctx.save();
      ctx.globalAlpha = pick.alpha;
      // Painted flora is darker than the base grass tile; lift it so it reads as tufts, not holes
      if (surface === 'grass') ctx.filter = 'brightness(1.35) saturate(1.15)';
      ctx.translate(x * ppm, z * ppm);
      if (pick.rotate) ctx.rotate(rng.next() * Math.PI * 2);
      ctx.drawImage(img, (-size * aspect) / 2, -size / 2, size * aspect, size);
      ctx.restore();
    }
  }
};

const paintWater = (pc: PainterContext, ctx: CanvasRenderingContext2D, world: WorldState): void => {
  const ppm = pc.ppm;
  for (const z of world.floorZones) {
    if (z.floor !== 0 || z.surface !== 'water') continue;
    const g = ctx.createLinearGradient(0, z.z * ppm, 0, (z.z + z.d) * ppm);
    g.addColorStop(0, '#20342f');
    g.addColorStop(1, '#0c1a1e');
    ctx.fillStyle = g;
    ctx.fillRect(z.x * ppm, z.z * ppm, z.w * ppm, z.d * ppm);
    ctx.save();
    ctx.filter = `blur(${Math.max(2, ppm * 0.35)}px)`;
    ctx.strokeStyle = 'rgba(10, 14, 12, 0.55)';
    ctx.lineWidth = ppm * 1.2;
    ctx.strokeRect(z.x * ppm, z.z * ppm, z.w * ppm, z.d * ppm);
    ctx.restore();
  }
};

const paintMacroVariation = (pc: PainterContext, ctx: CanvasRenderingContext2D, world: WorldState): void => {
  const ppm = pc.ppm;
  const rng = createRng(world.missionDef.index * 977 + 13);
  const snowy = world.missionDef.weather === 'arctic_snow';
  ctx.save();
  ctx.filter = `blur(${Math.max(4, ppm * 1.6)}px)`;
  for (let i = 0; i < 140; i++) {
    const x = rng.next() * pc.width * ppm;
    const z = rng.next() * pc.depth * ppm;
    const r = (1.5 + rng.next() * 4.5) * ppm;
    const dark = rng.next() > 0.45;
    if (snowy) {
      ctx.fillStyle = dark ? 'rgba(90, 120, 170, 0.08)' : 'rgba(255, 255, 255, 0.12)';
    } else {
      ctx.fillStyle = dark ? 'rgba(20, 18, 8, 0.11)' : 'rgba(230, 220, 160, 0.06)';
    }
    ctx.beginPath();
    ctx.ellipse(x, z, r, r * (0.6 + rng.next() * 0.6), rng.next() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

const paintEdgeVignette = (pc: PainterContext, ctx: CanvasRenderingContext2D): void => {
  const ppm = pc.ppm;
  const W = pc.width * ppm;
  const D = pc.depth * ppm;
  const band = ppm * 2.2;
  const sides: Array<[number, number, number, number, number, number, number, number]> = [
    [0, 0, 0, band, 0, 0, W, band],
    [0, D, 0, D - band, 0, D - band, W, band],
    [0, 0, band, 0, 0, 0, band, D],
    [W, 0, W - band, 0, W - band, 0, band, D],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of sides) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }
};

const paintGrain = (pc: PainterContext, ctx: CanvasRenderingContext2D): void => {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d')!;
  const rng = createRng(4242);
  for (let i = 0; i < 2200; i++) {
    const v = rng.next() > 0.5 ? 255 : 0;
    tctx.fillStyle = `rgba(${v},${v},${v},${0.03 + rng.next() * 0.05})`;
    tctx.fillRect(rng.next() * 128, rng.next() * 128, 1 + rng.next() * 2, 1 + rng.next() * 2);
  }
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, pc.width * pc.ppm, pc.depth * pc.ppm);
};

export const chooseGroundResolution = (world: WorldState, quality: 'low' | 'medium' | 'high', maxTexture: number): number => {
  const target = quality === 'high' ? 52 : quality === 'medium' ? 36 : 24;
  const maxSide = Math.max(world.missionDef.mapWidth, world.missionDef.mapDepth);
  return Math.max(12, Math.min(target, Math.floor(Math.min(4096, maxTexture) / maxSide)));
};

// Bakes the floor-0 ground of a mission into one painted canvas (PRD 9.3 baked lighting).
export const paintGroundCanvas = (world: WorldState, ppm: number): HTMLCanvasElement => {
  const width = world.missionDef.mapWidth;
  const depth = world.missionDef.mapDepth;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * ppm);
  canvas.height = Math.ceil(depth * ppm);
  const ctx = canvas.getContext('2d')!;
  const pc: PainterContext = { ppm, width, depth, patterns: buildPatterns() };
  const buildingsById = new Map(world.missionDef.buildings.map((b) => [b.id, b]));

  world.floorZones.forEach((zone, idx) => {
    if (zone.floor !== 0) return;
    const building = zone.buildingId ? buildingsById.get(zone.buildingId) : undefined;
    const key = surfaceToPaint(zone.surface, building);
    if (zone.surface === 'water') return;
    const isBase = zone.x <= 0.01 && zone.z <= 0.01 && zone.w >= width - 0.01 && zone.d >= depth - 0.01;
    if (isBase) {
      ctx.fillStyle = fillStyleFor(pc, ctx, key, 0, 0);
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const hardEdge = zone.surface === 'interior' || Boolean(zone.buildingId) || zone.surface === 'wood';
    if (hardEdge) {
      ctx.fillStyle = fillStyleFor(pc, ctx, key, 0, 0);
      ctx.fillRect(zone.x * ppm, zone.z * ppm, zone.w * ppm, zone.d * ppm);
      return;
    }
    // Shadow zones are lighting regions over the base surface, not a different material
    if (zone.isShadow && (zone.surface === 'snow' || zone.surface === 'grass')) return;
    compositeMaskedLayer(pc, ctx, key, zone, 0.7, (mctx, toPx) => {
      jaggedRectPath(mctx, toPx, zone.x, zone.z, zone.w, zone.d, 1000 + idx * 31, 0.35);
    });
  });

  paintMacroVariation(pc, ctx, world);
  paintWater(pc, ctx, world);

  // Piers and wooden decks are painted over water
  world.floorZones.forEach((zone) => {
    if (zone.floor !== 0 || zone.surface !== 'wood') return;
    ctx.fillStyle = fillStyleFor(pc, ctx, 'planks', 0, 0);
    ctx.fillRect(zone.x * ppm, zone.z * ppm, zone.w * ppm, zone.d * ppm);
    ctx.strokeStyle = 'rgba(20, 14, 8, 0.6)';
    ctx.lineWidth = Math.max(2, ppm * 0.12);
    ctx.strokeRect(zone.x * ppm, zone.z * ppm, zone.w * ppm, zone.d * ppm);
  });

  world.missionDef.groundPaint.forEach((stroke, i) => drawStroke(pc, ctx, stroke, i));
  paintDetailDecals(pc, ctx, world);
  paintAmbientOcclusion(pc, ctx, world);
  paintEdgeVignette(pc, ctx);
  paintGrain(pc, ctx);
  return canvas;
};
