import * as THREE from 'three';
import { createRng } from '../../sim/rng';
import type { BuildingDef, WallSegment } from '../../sim/types';
import type { MaterialLibrary } from '../materials';
import type { venetianSurfaces } from './surfaces';

type Point = [number, number, number];
type Surfaces = ReturnType<typeof venetianSurfaces>;
const ivory = '#f2dfbe';
const iron = '#343b35';

import { Masonry } from '../masonry';
export { Masonry };

export function planHouses(b: BuildingDef) {
  const rng = createRng(11 + b.x * 831 + b.z * 103);
  const attached = b.id.startsWith('fondamenta_');
  const alongX = b.w >= b.d;
  const count = attached ? Math.max(1, Math.round(Math.max(b.w, b.d) / 11.6)) : 1;
  const lot = (alongX ? b.w : b.d) / count;
  const base = rng.int(0, 7);
  return Array.from({ length: count }, (_, i) => {
    const floors = attached
      ? rng.int(3, 5)
      : b.id.startsWith('bldg_')
        ? 3
        : b.wallMaterial === 'planks'
          ? 2
          : rng.int(2, 4);
    const x = b.x + (alongX ? i * lot : 0),
      z = b.z + (alongX ? 0 : i * lot);
    const w = alongX ? lot : b.w,
      d = alongX ? b.d : lot;
    const height = 0.42 + floors * 3.34 + rng.range(-0.22, 0.32);
    const col = b.id === 'bldg_study' ? 7 : (base + i * 3) % 8;
    return {
      x,
      z,
      w,
      d,
      height,
      floors,
      col,
      alongX,
      palace: b.id === 'bldg_study' || col === 2 || col === 7,
      awning: b.id === 'bldg_cafe' || (attached && rng.next() < 0.32),
      attached,
      terrace: rng.next() < 0.16,
      dormer: rng.next() < 0.47,
      study: b.id === 'bldg_study',
      roofTint: rng.int(0, 7),
      first: i === 0,
      last: i === count - 1,
      pitch: rng.range(0.3, 0.46),
      chimney: rng.range(0.26, 0.74),
    };
  });
}

type Lot = ReturnType<typeof planHouses>[number];

function facade(batch: Masonry, h: Lot, side: number, walls: WallSegment[], partyHeight: number) {
  const horizontal = side % 2 === 0;
  const sign = side < 2 ? 1 : -1;
  const span = horizontal ? h.w : h.d;
  const start = horizontal ? h.x : h.z;
  const plane = (horizontal ? h.z : h.x) + (sign > 0 ? (horizontal ? h.d : h.w) : 0) + sign * (h.attached ? 0 : 0.28);
  const p = (u: number, y: number, out = 0): Point =>
    horizontal ? [start + u, y, plane + out * sign] : [plane + out * sign, y, start + u];
  const block = (u: number, y: number, out: number, w: number, height: number, depth: number, color: string) =>
    batch.box(...p(u, y, out), horizontal ? w : depth, height, horizontal ? depth : w, color);
  const panel = (a: number, b: number, y: number, t: number, row: number) => {
    const l = (h.col + 0.009) / 8,
      r = (h.col + 0.991) / 8,
      v = 1 - (row + 0.991) / 8;
    batch.face([p(a, y), p(b, y), p(b, t), p(a, t)], '#ffffff', [
      [l, v],
      [r, v],
      [r, v + 0.12275],
      [l, v + 0.12275],
    ]);
  };
  if (partyHeight) {
    if (h.height > partyHeight) panel(0, span, partyHeight, h.height, 6);
    return;
  }
  const floorH = (h.height - 0.38) / h.floors;
  const n = Math.max(2, Math.round(span / 2.85));
  // Use the actual wall gaps, including passages with no closable door.
  const runs = walls
    .filter(
      (w) =>
        w.floor === 0 &&
        Math.abs((horizontal ? w.z1 : w.x1) - plane) < 0.7 &&
        Math.abs((horizontal ? w.z2 : w.x2) - plane) < 0.7,
    )
    .map((w) => (horizontal ? ([w.x1, w.x2] as const) : ([w.z1, w.z2] as const)))
    .sort((a, b) => a[0] - b[0]);
  const portal = runs.length === 2 && runs[1]![0] > runs[0]![1];
  const at = portal ? (runs[0]![1] + runs[1]![0]) / 2 - start : 0;
  const half = portal ? (runs[1]![0] - runs[0]![1]) / 2 : 0;
  for (let f = 0; f < h.floors; f++) {
    const y = f === 0 ? -0.08 : 0.38 + f * floorH,
      t = 0.38 + (f + 1) * floorH;
    const spans =
      f === 0 && portal
        ? ([
            [0, at - half],
            [at + half, span],
          ] as const)
        : ([[0, span]] as const);
    for (const [lo, hi] of spans) {
      if (hi <= lo) continue;
      const count = Math.max(1, Math.round((hi - lo) / 2.85)),
        bay = (hi - lo) / count;
      for (let i = 0; i < count; i++) {
        const a = lo + i * bay;
        const row =
          bay < 1.6
            ? 6
            : f === 0
              ? h.awning
                ? 4
                : !portal && i === Math.floor(count / 2)
                  ? 3
                  : 5
              : f === 1 && h.palace
                ? 2
                : f === 1 || h.col === 4
                  ? 1
                  : 0;
        panel(a, a + bay, y, t, row);
        // Project shutters at varying angles. Leave the stone tracery unobstructed.
        if (row === 0 && (i + f + h.col + side) % 3 !== 0) {
          for (const s of [-1, 1]) {
            const hinge = a + bay * (0.5 + s * 0.225),
              end = hinge + s * bay * 0.14;
            const depth = (i + h.col) % 2 ? 0.24 : 0.4;
            batch.face(
              [
                p(hinge, y + 0.21 * floorH, 0.04),
                p(end, y + 0.21 * floorH, depth),
                p(end, y + 0.81 * floorH, depth),
                p(hinge, y + 0.81 * floorH, 0.04),
              ],
              h.col % 3 ? '#34524b' : '#553f34',
            );
          }
        }
        if (f >= 2 && (i + 3 * f + h.col + side) % 6 === 0) {
          block(a + bay / 2, y + 0.17 * floorH, 0.22, 1.26, 0.24, 0.46, '#994627');
          block(a + bay / 2, y + 0.23 * floorH, 0.25, 1.39, 0.21, 0.49, '#526436');
          for (const j of [-1, 0, 1])
            block(a + bay / 2 + j * 0.38, y + 0.28 * floorH, 0.39, 0.29, 0.17, 0.22, j ? '#ca3934' : '#ff9885');
        }
        if (f === 1 && !h.palace) block(a + bay / 2, y + floorH * 0.16, 0.08, bay * 0.53, 0.12, 0.26, ivory);
      }
      if (!f) block((lo + hi) / 2, 0, 0, hi - lo, 0.63, 0.18, '#9c907c');
    }
    if (f === 0 && portal) {
      for (const edge of [at - half, at + half]) block(edge, 0, 0.04, 0.23, t, 0.38, ivory);
      block(at, t - 0.4, 0, half * 2 + 0.54, 0.4, 0.46, ivory);
    }
  }
  for (const u of [0.11, span - 0.11]) block(u, 0, 0, 0.24, h.height, 0.21, '#dac5a5');
  block(span / 2, 0.38 + floorH, 0, span, 0.15, 0.32, ivory);
  block(span / 2, h.height - 0.35, 0, span, 0.18, 0.31, '#b89a7d');
  block(span / 2, h.height - 0.17, 0, span + 0.12, 0.17, 0.52, ivory);
  if (n >= 3 && (h.palace || side === 0 || (side === 1 && h.col % 2 === 0))) {
    const len = (span / n) * (h.palace ? Math.min(n - 1, 3) : n % 2 ? 1 : 2);
    const y = 0.38 + floorH + 0.43,
      mid = span / 2;
    block(mid, y, 0.46, len + 0.3, 0.22, 1.14, ivory);
    block(mid, y + 1.08, 0.96, len + 0.17, 0.105, 0.14, iron);
    const bars = Math.ceil(len / 0.33);
    for (let i = 0; i <= bars; i++) block(mid - len / 2 + (len * i) / bars, y + 0.2, 0.96, 0.063, 0.92, 0.063, iron);
    for (const edge of [mid - len / 2, mid + len / 2]) {
      block(edge, y + 1.08, 0.46, 0.09, 0.1, 1, iron);
      block(edge, y - 0.35, 0.28, 0.26, 0.36, 0.65, ivory);
    }
  }
  if ((side === 0 || side === 1) && span > 8) {
    // Cast-iron bracket and a lantern flanking the entrance.
    const u = portal ? at + half + 0.48 : span - 0.66;
    block(u, 3.19, 0.38, 0.085, 0.11, 0.82, iron);
    block(u, 2.98, 0.75, 0.12, 0.23, 0.12, iron);
    block(u, 2.86, 0.75, 0.48, 0.13, 0.48, iron);
    block(u, 2.34, 0.75, 0.34, 0.52, 0.34, '#ffd790');
    block(u, 2.25, 0.75, 0.42, 0.1, 0.42, iron);
  }
  if (h.study && side === 0) {
    // A pediment and a first-floor gallery make the study legible above the campo.
    const mid = span / 2,
      y = h.height;
    batch.face([p(mid - 4, y - 0.1, 0.35), p(mid + 4, y - 0.1, 0.35), p(mid, y + 2.36, 0.35)], ivory);
    batch.face([p(mid - 3.18, y + 0.12, 0.39), p(mid + 3.18, y + 0.12, 0.39), p(mid, y + 1.96, 0.39)], '#bf9576');
    for (let i = 0; i < 20; i++) {
      const ring = (j: number, r: number) =>
        p(mid + r * Math.cos((j * Math.PI) / 10), y + 0.88 + r * Math.sin((j * Math.PI) / 10), 0.43);
      batch.face([ring(i, 0.53), ring(i + 1, 0.53), ring(i + 1, 0.38), ring(i, 0.38)], ivory);
      batch.face([ring(i, 0.38), ring(i + 1, 0.38), p(mid, y + 0.88, 0.43)], iron);
    }
    for (let i = 0; i <= n; i++) {
      const u = (i * span) / n;
      block(u, Math.abs(u - at) < half ? 3.48 : 0, 0.15, 0.32, y - (Math.abs(u - at) < half ? 3.48 : 0), 0.4, ivory);
      block(u, y - 0.62, 0.17, 0.54, 0.28, 0.54, ivory);
    }
  }
  if (h.awning && sign > 0 && (horizontal || h.d > h.w)) {
    const stripes = n * 3,
      step = (span - 0.6) / stripes;
    for (let i = 0; i < stripes; i++) {
      const a = 0.3 + i * step,
        b = a + step;
      const color = i % 2 ? '#f6e3ba' : h.col % 2 ? '#964237' : '#306658';
      batch.face([p(a, 3.45), p(b, 3.45), p(b, 2.93, 1.46), p(a, 2.93, 1.46)], color);
      batch.face([p(a, 2.93, 1.46), p(b, 2.93, 1.46), p(b, 2.71, 1.46), p(a, 2.71, 1.46)], color);
    }
  }
}

// Timber altane are raised above the tiles on short posts at the ridge.
// Other roofs have a gabled attic light set into the canal-facing pitch.
function roofFurniture(m: Masonry, h: Lot, x: number, z: number, t: number) {
  const wood = '#6c4731',
    light = '#aa7650';
  if (h.terrace) {
    const w = Math.min(4.6, h.w * 0.55),
      d = Math.min(3.3, h.d * 0.54);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        m.box(x + (i * w) / 2, t - 1.3, z + (j * d) / 2, 0.16, 2.69, 0.16, wood);
      }
    for (let i = 0; i < 11; i++)
      m.box(x, t + 0.24, z - d / 2 + ((i + 0.5) * d) / 11, w + 0.25, 0.15, d / 11 - 0.025, i % 2 ? wood : light);
    for (const s of [-1, 1]) {
      for (const y of [t + 0.76, t + 1.27]) {
        m.box(x, y, z + (s * d) / 2, w + 0.24, 0.12, 0.12, wood);
        m.box(x + (s * w) / 2, y, z, 0.12, 0.12, d, wood);
      }
      for (let i = 1; i < 6; i++) m.box(x - w / 2 + (i * w) / 6, t + 0.35, z + (s * d) / 2, 0.075, 1, 0.075, light);
    }
  } else if (h.dormer) {
    const below = Math.min(h.w, h.d) * 0.24;
    const dz = h.z + h.d - below;
    const y = h.height + below * h.pitch + 1.05;
    m.box(x, h.height, dz, 2, y - h.height, 1.92, '#f4d5a4');
    m.box(x, y - 1.1, dz + 0.98, 0.9, 0.94, 0.09, '#263734');
    m.box(x, y - 1.12, dz + 1, 1.18, 0.11, 0.18, ivory);
    m.box(x, y - 1.1, dz + 1.04, 0.07, 0.92, 0.06, ivory);
    for (const s of [-1, 1]) {
      m.face(
        [
          [x - 1, y, dz + s * 0.96],
          [x + 1, y, dz + s * 0.96],
          [x, y + 0.79, dz + s * 0.96],
        ],
        ivory,
      );
      m.face(
        [
          [x, y + 0.82, dz - 1.16],
          [x, y + 0.82, dz + 1.16],
          [x + s * 1.22, y - 0.08, dz + 1.16],
          [x + s * 1.22, y - 0.08, dz - 1.16],
        ],
        '#994228',
      );
    }
  }
}

function roof(tile: Masonry, trim: Masonry, h: Lot) {
  const e = h.attached ? 0.32 : 0.58;
  const x = h.x - (h.alongX && !h.first ? 0 : e),
    z = h.z - (!h.alongX && !h.first ? 0 : e);
  const east = h.x + h.w + (h.alongX && !h.last ? 0 : e),
    south = h.z + h.d + (!h.alongX && !h.last ? 0 : e);
  const w = east - x,
    d = south - z,
    y = h.height;
  const r = Math.min(w, d) * 0.5,
    t = y + r * h.pitch;
  const a: Point = [x, y, south],
    b: Point = [east, y, south],
    c: Point = [east, y, z],
    f: Point = [x, y, z];
  const left: Point = [x + r, t, south - r],
    right: Point = [east - r, t, z + r];
  const color = ['#c69788', '#ac736c', '#fff3e5', '#cf978a', '#ffc5a0', '#ad7a7b', '#ffeac7', '#e1a595'][h.roofTint]!;
  for (const [u, v, far, near] of [
    [a, b, w > d ? right : left, left],
    [b, c, right, w > d ? right : left],
    [c, f, w > d ? left : right, right],
    [f, a, left, w > d ? left : right],
  ] as const) {
    const run = Math.hypot(u[0] - v[0], u[2] - v[2]);
    const pts = near === far || Math.abs(w - d) < 0.001 ? [u, v, far] : [u, v, far, near];
    tile.face(
      pts,
      color,
      pts.map((q) => [
        ((q[0] - u[0]) * (v[0] - u[0]) + (q[2] - u[2]) * (v[2] - u[2])) / (run * 4.2),
        (q[1] - y) / h.pitch / 5.3,
      ]),
    );
  }
  trim.box(
    (x + east) / 2,
    t - 0.08,
    (z + south) / 2,
    Math.max(0, w - d) + 0.23,
    0.2,
    Math.max(0, d - w) + 0.23,
    '#bd603e',
  );
  roofFurniture(trim, h, (x + east) / 2, (z + south) / 2, t);
  const cx = x + w * (h.chimney < 0.5 ? 0.19 : 0.81),
    cz = z + d * 0.28;
  const top = y + r * h.pitch * 0.52 + 1.35;
  trim.box(cx, y, cz, 0.76, top - y, 0.76, '#be7756');
  if (h.roofTint % 2 === 0) {
    for (let i = 0; i < 4; i++)
      trim.box(cx, top - 0.84 + i * 0.16, cz, 0.86 + i * 0.12, 0.17, 0.86 + i * 0.12, '#ad5d40');
  }
  trim.box(cx, top - 0.22, cz, 1.04, 0.22, 1.04, ivory);
  trim.box(cx, top, cz, 0.72, 0.32, 0.72, '#493931');
  trim.box(cx, top + 0.32, cz, 1.12, 0.18, 1.12, '#a65236');
}

export function buildHouses(lib: MaterialLibrary, materials: Surfaces, b: BuildingDef, walls: WallSegment[]) {
  const group = new THREE.Group(),
    stone = new Masonry(),
    tile = new Masonry();
  const lots = planHouses(b);
  lots.forEach((h, i) => {
    for (let side = 0; side < 4; side++) {
      const party = (side % 2 === 1) === h.alongX ? lots[i + (side < 2 ? 1 : -1)] : undefined;
      facade(stone, h, side, walls, party?.height ?? 0);
    }
    roof(tile, stone, h);
  });
  stone.emit(lib, group, materials.stone);
  tile.emit(lib, group, materials.tile);
  return group;
}
