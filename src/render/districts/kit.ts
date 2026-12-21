import * as THREE from 'three';
import { FLOOR_HEIGHT, type BuildingDef, type WallSegment } from '../../sim/types';
import { Masonry } from '../masonry';
import { hashNoise, type MaterialLibrary } from '../materials';

export type Point = [number, number, number];
export type Design = (site: Site) => void;
export const iron = '#343d42',
  glass = '#253746',
  limestone = '#e6d3af',
  timber = '#694433';

// The local origin is the building centre. Positive v faces the street (+Z).
export class Site extends Masonry {
  // Project a mottled limewash grain in metres, independent of bay size.
  override face(points: Point[], color: string) {
    super.face(
      points,
      color,
      points.map(([x, y, z]) => [(x + z * 0.31) / 4, (y + z * 0.92) / 4]),
    );
  }
  readonly x: number;
  readonly z: number;
  readonly panes = new Masonry();
  readonly group = new THREE.Group();
  constructor(
    readonly b: BuildingDef,
    readonly walls: WallSegment[],
    readonly top: number,
  ) {
    super();
    this.x = b.x + b.w / 2;
    this.z = b.z + b.d / 2;
    this.group.position.set(this.x, 0, this.z);
  }
  noise(i: number) {
    return hashNoise(this.x, this.z, i);
  }
  round(x: number, z: number, rings: [number, number][], color: string, n = 12) {
    const p = (i: number, [y, r]: [number, number]): Point => [
      x + Math.cos((i * 2 * Math.PI) / n) * r,
      y,
      z + Math.sin((i * 2 * Math.PI) / n) * r,
    ];
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++) {
        const a = rings[j - 1]!,
          b = rings[j]!;
        this.face([p(i, a), p(i, b), p(i + 1, b), p(i + 1, a)], color);
      }
  }
  // Sweep a pitched roof along X. Separate end triangles close the gables.
  pitch(x: number, z: number, y: number, w: number, d: number, rise: number, roof: string, end: string, hip = 0) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2,
      t = y + rise;
    const l: Point = [a + hip, t, z],
      r: Point = [b - hip, t, z];
    this.face([[a, y, e], [b, y, e], r, l], roof);
    this.face([[b, y, c], [a, y, c], l, r], roof);
    this.face([[a, y, c], [a, y, e], l], hip ? roof : end);
    this.face([[b, y, e], [b, y, c], r], hip ? roof : end);
    this.box(x, t - 0.08, z, w - hip * 2, 0.17, 0.25, roof);
    this.box(x, y - 0.22, z, w, 0.23, d, iron);
    for (const sign of [-1, 1]) {
      // Narrow folded seams cast shadows down the pitch.
      const count = Math.floor((w - hip * 2) / 1.35);
      for (let i = 1; i < count; i++) {
        const u = l[0] + (i * (w - hip * 2)) / count;
        this.face(
          [
            [u, y + 0.03, z + (sign * d) / 2],
            [u + 0.055, y + 0.03, z + (sign * d) / 2],
            [u + 0.055, t + 0.03, z],
            [u, t + 0.03, z],
          ],
          iron,
        );
      }
    }
  }
  stack(x: number, z: number, y: number, h: number, color: string) {
    this.box(x, y, z, 0.87, h, 0.75, color);
    this.box(x, y + h - 0.22, z, 1.03, 0.22, 0.92, limestone);
    for (const s of [-0.22, 0.22])
      this.round(
        x + s,
        z,
        [
          [y + h, 0.17],
          [y + h + 0.42, 0.16],
          [y + h + 0.42, 0],
        ],
        iron,
        8,
      );
  }
  // Detail only solid exterior intervals. Keep the actual simulation openings
  // through the ground floor and the upper storey, including asymmetric gates.
  frontage(
    height: number,
    paint: string,
    trim: string,
    spacing = 3.25,
    width = 1.35,
    detail?: (f: Front, u: number, y: number, w: number, h: number) => void,
  ) {
    const { b } = this;
    const levels = b.floors + Math.max(0, Math.round((height - this.top) / 3.8));
    for (const side of [0, 1, 2, 3]) {
      const f = new Front(this, side);
      for (let k = 0; k < levels; k++) {
        const y =
          k < b.floors ? k * FLOOR_HEIGHT : this.top + ((k - b.floors) * (height - this.top)) / (levels - b.floors);
        const h =
          k + 1 < b.floors ? FLOOR_HEIGHT : k < b.floors ? this.top - y : (height - this.top) / (levels - b.floors);
        const spans =
          k >= b.floors
            ? [[-f.length / 2, f.length / 2] as const]
            : this.walls.flatMap((w) => {
                if (w.floor !== k) return [];
                const a = f.project(w.x1 - this.x, w.z1 - this.z),
                  c = f.project(w.x2 - this.x, w.z2 - this.z);
                if (Math.abs(a[1]) > 0.1 || Math.abs(c[1]) > 0.1) return [];
                return [[Math.min(a[0], c[0]), Math.max(a[0], c[0])] as const];
              });
        for (const [a, c] of spans) {
          const len = c - a,
            mid = (a + c) / 2;
          if (len < 0.1) continue;
          f.block(mid, y, 0.17, len, h, 0.32, paint);
          f.block(mid, y, 0.34, len, k === 0 ? 0.55 : 0.18, 0.17, trim);
          if (len < width + 0.56) continue;
          const n = Math.max(1, Math.floor(len / spacing));
          for (let i = 0; i < n; i++) {
            const u = a + ((i + 0.5) * len) / n,
              ww = Math.min(width, len / n - 0.5),
              wh = Math.min(h * 0.55, 2.45),
              base = y + (h - wh) * 0.52;
            f.block(u, base - 0.09, 0.345, ww + 0.2, wh + 0.2, 0.09, trim);
            f.block(
              u,
              base,
              0.397,
              ww,
              wh,
              0.04,
              glass,
              this.noise(i + side * 29 + k * 67 + a) > 0.58 ? this.panes : this,
            );
            f.block(u, base, 0.426, 0.065, wh, 0.05, trim);
            f.block(u, base + wh * 0.66, 0.426, ww, 0.075, 0.05, trim);
            f.block(u, base - 0.16, 0.41, ww + 0.39, 0.15, 0.34, trim);
            detail?.(f, u, base, ww, wh);
          }
        }
      }
      f.block(0, height - 0.25, 0.29, f.length + 0.7, 0.26, 0.55, trim);
    }
  }
}

export class Front {
  length: number;
  depth: number;
  constructor(
    readonly site: Site,
    readonly side: number,
  ) {
    this.length = side % 2 ? site.b.d : site.b.w;
    this.depth = (side % 2 ? site.b.w : site.b.d) / 2;
  }
  project(x: number, z: number): [number, number] {
    return this.side === 0
      ? [x, z - this.depth]
      : this.side === 1
        ? [-z, x - this.depth]
        : this.side === 2
          ? [-x, -z - this.depth]
          : [z, -x - this.depth];
  }
  p(u: number, y: number, v: number): Point {
    const t = this.depth + v;
    return this.side === 0 ? [u, y, t] : this.side === 1 ? [t, y, -u] : this.side === 2 ? [-u, y, -t] : [-t, y, u];
  }
  block(u: number, y: number, v: number, w: number, h: number, d: number, c: string, batch: Masonry = this.site) {
    batch.box(...this.p(u, y, v), this.side % 2 ? d : w, h, this.side % 2 ? w : d, c);
  }
  arch(u: number, y: number, v: number, r: number, t: number, c: string) {
    const p = (i: number, radius: number) =>
      this.p(u + radius * Math.cos((i * Math.PI) / 12), y + radius * Math.sin((i * Math.PI) / 12), v);
    for (let i = 0; i < 12; i++) this.site.face([p(i, r), p(i, r + t), p(i + 1, r + t), p(i + 1, r)], c);
  }
}

export function districtKit(lib: MaterialLibrary, design: Design) {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let z = 0; z < size; z++)
    for (let x = 0; x < size; x++) {
      const offset = (z * size + x) * 4;
      const grain = hashNoise(x, z, 1) + hashNoise(x >> 2, z >> 2, 4) + hashNoise(x >> 4, z >> 4, 16);
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = 255 - 14 * grain;
      pixels[offset + 3] = 255;
    }
  const grain = lib.track(new THREE.DataTexture(pixels, size, size));
  grain.generateMipmaps = true;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.magFilter = THREE.LinearFilter;
  grain.needsUpdate = true;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.anisotropy = lib.anisotropy;
  const mat = lib.track(
    new THREE.MeshStandardMaterial({ map: grain, vertexColors: true, roughness: 0.89, side: THREE.DoubleSide }),
  );
  return (b: BuildingDef, walls: WallSegment[], top: number, light: THREE.Material) => {
    const site = new Site(b, walls, top);
    design(site);
    site.emit(lib, site.group, mat);
    site.panes.emit(lib, site.group, light);
    return site.group;
  };
}

// Arch and ribs belong to the cutaway. A low straight knee wall retains
// the mission's door and window positions on both flanks.
export const hut = (s: Site, snow = false) => {
  const { b, top } = s,
    r = b.d / 2 + 0.54,
    half = b.w / 2 + 0.59,
    h = Math.min(3.42, r * 0.64);

  s.frontage(top, snow ? '#a84530' : b.wallColor, snow ? '#faf4e4' : '#abafa5', 4, 1.35);
  for (let i = 0; i < 18; i++) {
    const p = (x: number, j: number, a = 0): Point => [
      x,
      top + (h + a) * Math.sin((Math.PI * j) / 18),
      (r + a) * Math.cos((Math.PI * j) / 18),
    ];
    s.face([p(-half, i), p(half, i), p(half, i + 1), p(-half, i + 1)], snow && i > 2 && i < 15 ? '#e5ebeb' : '#818984');
    for (const x of [-half, half]) s.face([[x, top, 0], p(x, i), p(x, i + 1)], b.wallColor);
    for (let x = -half; x < half; x += 2.57)
      s.face([p(x, i, 0.05), p(x + 0.12, i, 0.05), p(x + 0.12, i + 1, 0.05), p(x, i + 1, 0.05)], iron);
  }
  s.round(
    -b.w * 0.29,
    0,
    [
      [top + h - 0.2, 0.16],
      [top + h + 1.72, 0.16],
      [top + h + 1.72, 0.36],
      [top + h + 2.02, 0],
    ],
    iron,
  );
  if (b.id === 'bldg_cabin' || b.id === 'bldg_cmd') {
    s.box(b.w * 0.27, top + h - 0.1, 0, 0.13, 4.7, 0.13, iron);
    for (let i = 0; i < 5; i++) s.box(b.w * 0.27, top + h + 2 + i * 0.58, 0, 3.6 - i * 0.43, 0.09, 0.1, '#dbd4bd');
  }
};
