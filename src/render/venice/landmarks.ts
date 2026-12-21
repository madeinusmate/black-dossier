import * as THREE from 'three';
import { monuments, vecchieOffset, type Monument } from '../../missions/districts/veniceSquares';
import type { MaterialLibrary } from '../materials';
import { Masonry, buildHouses } from './houses';
import type { venetianSurfaces } from './surfaces';

type P = [number, number, number];
type Materials = ReturnType<typeof venetianSurfaces>;
const stone = '#eadfc7',
  white = '#fff2d8',
  shade = '#bba68a',
  gold = '#dca844',
  dark = '#26282b',
  glass = '#344147',
  lead = '#818c90',
  copper = '#58887b',
  red = '#a84e36',
  brick = '#ae6346',
  blue = '#24486b';
const tau = Math.PI * 2;

// Curved profiles, arcade reveals and ornament share the same two batches
// as the houses. Local façade coordinates run along the wall and outwards.
class Fabric extends Masonry {
  lathe(x: number, z: number, rings: [number, number][], color: string, n = 16) {
    const p = (i: number, [y, r]: [number, number]): P => [
      x + Math.cos((tau * i) / n) * r,
      y,
      z + Math.sin((tau * i) / n) * r,
    ];
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++) {
        const a = rings[j - 1]!,
          b = rings[j]!;
        this.face([p(i, a), p(i, b), p(i + 1, b), p(i + 1, a)], color);
      }
  }
  shaft(x: number, z: number, y: number, h: number, r: number, c = stone) {
    this.lathe(
      x,
      z,
      [
        [y, r * 1.4],
        [y + 0.18, r * 1.4],
        [y + 0.26, r],
        [y + h - 0.36, r * 0.86],
        [y + h - 0.15, r * 1.4],
        [y + h, r * 1.4],
      ],
      c,
      8,
    );
  }
  wall(x: number, z: number, axis: 'x' | 'z', s = 1) {
    const p = (u: number, y: number, v = 0): P => (axis === 'x' ? [x + u, y, z + s * v] : [x + s * v, y, z + u]);
    const block = (u: number, y: number, v: number, w: number, h: number, d: number, c: string) =>
      this.box(...p(u, y, v), axis === 'x' ? w : d, h, axis === 'x' ? d : w, c);
    const round = (u: number, y: number, r: number, c: string, v: number, start = 0, end = tau, inner = 0) => {
      const pt = (a: number, radius: number) => p(u + radius * Math.cos(a), y + radius * Math.sin(a), v);
      const n = Math.ceil((end - start) * 4);
      for (let i = 0; i < n; i++) {
        const a = start + ((end - start) * i) / n,
          b = start + ((end - start) * (i + 1)) / n;
        this.face(inner ? [pt(a, r), pt(b, r), pt(b, inner), pt(a, inner)] : [pt(a, r), pt(b, r), p(u, y, v)], c);
      }
    };
    const arch = (u: number, y: number, w: number, h: number, c = dark, frame = stone, v = 0.08, trim = 0.17) => {
      const r = w / 2,
        spring = y + h - r;
      block(u, y, v, w, spring - y, 0.07, c);
      round(u, spring, r, c, v + 0.035, 0, Math.PI);
      round(u, spring, r + trim, frame, v + 0.15, 0, Math.PI, r);
      for (const sign of [-1, 1]) block(u + sign * (r + trim / 2), y, v + 0.07, trim, spring - y, 0.18, frame);
      block(u, spring + r - 0.09, v + 0.15, trim * 1.35, trim + 0.16, 0.12, white);
    };
    return { p, block, round, arch };
  }
}

function copperDome(m: Fabric, x: number, z: number, y: number, r: number) {
  const rings: [number, number][] = [
    [0, 0.93],
    [0.13, 1],
    [0.23, 0.98],
    [0.53, 0.89],
    [0.83, 0.7],
    [1.06, 0.41],
    [1.16, 0.14],
  ];
  m.lathe(
    x,
    z,
    rings.map(([h, w]) => [y + h * r, w * r]),
    lead,
    32,
  );
  for (let i = 0; i < 16; i++) {
    const pt = ([h, w]: [number, number], a: number): P => [
      x + Math.cos(a) * (w * r + 0.03),
      y + h * r,
      z + Math.sin(a) * (w * r + 0.03),
    ];
    const a = (tau * i) / 16;
    for (let j = 1; j < rings.length; j++)
      m.face(
        [pt(rings[j - 1]!, a), pt(rings[j]!, a), pt(rings[j]!, a + 0.024), pt(rings[j - 1]!, a + 0.024)],
        '#bac1b9',
      );
  }
  const top = y + 1.16 * r;
  m.lathe(
    x,
    z,
    [
      [top, 0.14 * r],
      [top + 0.75, 0.14 * r],
      [top + 1.23, 0.05],
    ],
    gold,
    8,
  );
  m.box(x, top + 1.2, z, 0.11, 1.13, 0.11, gold);
  m.box(x, top + 1.82, z, 0.77, 0.1, 0.11, gold);
}

function basilica(m: Fabric) {
  m.box(467.5, 0, 20, 36.9, 9.3, 32, stone);
  m.box(467.5, 9.3, 19, 34, 1, 29, lead);
  m.box(467.5, 10.3, 19, 12, 2.6, 30, shade);
  m.box(467.5, 10.3, 19, 35, 2.6, 12, shade);
  // Five lead-clad domes on the Greek cross.
  for (const [x, z, r, y] of [
    [467.5, 19, 6.2, 15],
    [456, 19, 4.8, 13],
    [479, 19, 4.8, 13],
    [467.5, 8.5, 4.4, 13],
    [467.5, 29.5, 4.4, 13],
  ] as const) {
    m.lathe(
      x,
      z,
      [
        [10, r],
        [y - 0.4, r],
        [y - 0.25, r + 0.25],
        [y, r + 0.25],
      ],
      stone,
      24,
    );
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16;
      m.box(x + r * Math.cos(a), y - 1.8, z + r * Math.sin(a), 0.41, 1.23, 0.41, glass);
    }
    copperDome(m, x, z, y, r);
  }
  for (const [x, z] of [
    [454, 8],
    [481, 8],
    [454, 29],
    [481, 29],
  ] as const) {
    m.lathe(
      x,
      z,
      [
        [10.24, 2.02],
        [11.1, 2],
        [11.2, 2.18],
        [11.5, 2.14],
        [12.2, 1.84],
        [12.96, 0.98],
        [13.4, 0.06],
      ],
      lead,
      16,
    );
    m.lathe(
      x,
      z,
      [
        [13.4, 0.18],
        [14.02, 0.02],
      ],
      gold,
    );
  }
  const f = m.wall(449, 36, 'x');
  for (const [u, w] of [
    [3.55, 5.5],
    [10.3, 5.6],
    [18.5, 8.1],
    [26.7, 5.6],
    [33.45, 5.5],
  ] as const) {
    const central = u === 18.5,
      r = w / 2;
    f.arch(u, 0, w, central ? 8.7 : 7.8, dark, white, 0.17, 0.48);
    f.arch(u, 0.1, w * 0.72, central ? 6.5 : 5.6, '#694832', shade, 0.31, 0.27);
    const y = central ? 7.8 : 6.85;
    f.round(u, y, r * 0.72, gold, 0.54, 0, Math.PI);
    f.round(u, y, r * 0.53, blue, 0.55, 0, Math.PI);
    f.round(u, y + 0.33, r * 0.24, gold, 0.56);
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        m.shaft(449 + u + s * (r - 0.12 - j * 0.4), 36.54 + j * 0.12, 0, 4.42, 0.17, j === 1 ? '#ba806c' : white);
    const spring = central ? 12.4 : 10.1;
    f.block(u, 9.2, 0, w + 0.68, spring - 9.2, 1, stone);
    f.round(u, spring, r + 0.48, stone, 0.5, 0, Math.PI);
    f.round(u, spring, r - 0.1, central ? glass : '#b18a53', 0.56, 0, Math.PI);
    f.round(u, spring, r + 0.14, white, 0.62, 0, Math.PI, r - 0.13);
    f.round(u, spring, r + 0.45, gold, 0.63, 0, Math.PI, r + 0.32);
    for (let j = -3; j <= 3; j++) {
      const h = Math.sqrt(1 - (j / 4) ** 2) * (r - 0.2);
      f.block(u + (j * (r - 0.17)) / 4, spring, 0.65, 0.09, h, 0.09, central ? shade : gold);
    }
    const tip = spring + r + 0.42;
    m.lathe(
      449 + u,
      36.4,
      [
        [tip, 0.38],
        [tip + 0.5, 0.24],
        [tip + 1.44, 0.04],
      ],
      gold,
      8,
    );
  }
  for (const y of [8.66, 9.12]) f.block(18.5, y, 0.54, 37.4, 0.26, 1.8, white);
  for (let j = 0; j < 62; j++) f.block(0.2 + j * 0.6, 9.38, 1.26, 0.13, 0.62, 0.15, stone);
  f.block(18.5, 10, 1.28, 37.2, 0.12, 0.2, white);
  for (const u of [0.48, 6.99, 13.55, 23.45, 30.01, 36.52]) {
    f.block(u, 9.3, 0.58, 0.85, 4.86, 0.88, white);
    m.lathe(
      449 + u,
      36.58,
      [
        [14.16, 0.6],
        [14.45, 0.6],
        [16.5, 0.09],
      ],
      stone,
      8,
    );
    m.lathe(
      449 + u,
      36.58,
      [
        [16.5, 0.2],
        [17.24, 0.01],
      ],
      gold,
      8,
    );
  }
  // Gold tracery and the central gable above the loggia.
  for (const sign of [-1, 1]) {
    m.face([f.p(18.5 + sign * 4.6, 13.2, 0.41), f.p(18.5, 19.48, 0.41), f.p(18.5, 14.21, 0.41)], stone);
    m.face([f.p(18.5 + sign * 4.6, 13.2, 0.76), f.p(18.5, 19.48, 0.76), f.p(18.5, 19, 0.76)], gold);
  }
  f.round(18.5, 16.92, 0.68, blue, 0.84);
  f.round(18.5, 16.92, 0.43, gold, 0.86);
  f.block(18.5, 19, 0.71, 0.12, 1.86, 0.12, gold);
  f.block(18.5, 20.13, 0.71, 0.92, 0.12, 0.12, gold);
  for (const u of [15.8, 17.6, 19.4, 21.2]) {
    f.block(u, 10.63, 1.05, 0.77, 0.65, 1.53, '#927039');
    for (const s of [-1, 1]) f.block(u + s * 0.26, 9.78, 1.13, 0.16, 0.93, 0.68, '#745b36');
    f.block(u, 11.16, 1.56, 0.46, 0.88, 0.51, '#98743b');
    f.block(u, 11.85, 1.85, 0.54, 0.32, 0.66, '#b28d49');
  }
  for (const x of [449, 486]) {
    const side = m.wall(x, 4, 'z', x === 449 ? -1 : 1);
    for (let i = 0; i < 8; i++) {
      side.arch(i * 4 + 2, 0.2, 3.1, 6.6, '#966e58', white, 0.18, 0.3);
      side.arch(i * 4 + 2, 1.3, 1.5, 4.2, glass, stone, 0.34);
    }
    side.block(16, 7.6, 0.18, 32, 0.42, 0.72, white);
  }
}

function campanile(m: Fabric) {
  const x = 485,
    z = 50;
  m.box(x, 0, z, 8, 1, 8, stone);
  m.box(x, 1, z, 7.3, 30.6, 7.3, '#a75033');
  for (const axis of ['x', 'z'] as const)
    for (const s of [-1, 1]) {
      const f = m.wall(x + (axis === 'z' ? 3.65 * s : 0), z + (axis === 'x' ? 3.65 * s : 0), axis, s);
      for (let i = -2; i <= 2; i++) f.block(i * 1.28, 1.2, 0.05, 0.89, 29.4, 0.1, '#873f2a');
      for (let j = 0; j < 7; j++) f.block(((j % 2) - 0.5) * 2.56, 3 + j * 3.9, 0.12, 0.34, 1.07, 0.06, dark);
      f.block(0, 30.3, 0.09, 7.4, 0.23, 0.5, shade);
      for (let j = -2; j <= 2; j++) f.arch(j * 1.46, 32, 1.03, 4.23, dark, white, 0.22, 0.16);
      f.round(0, 38.64, 0.91, gold, 0.24);
      f.round(0, 38.64, 0.68, '#a66542', 0.25);
      f.block(0, 38.5, 0.27, 2.4, 0.24, 0.1, gold);
    }
  m.box(x, 31.5, z, 7.4, 5.5, 7.4, stone);
  m.box(x, 37, z, 7.2, 3.55, 7.2, brick);
  for (const y of [31.25, 36.8, 40.38]) m.box(x, y, z, 8.18, 0.55, 8.18, white);
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(x + a * 3.48, 37, z + b * 3.48, 0.52, 3.6, 0.52, stone);
  const base: P[] = [
    [481, 40.93, 46],
    [489, 40.93, 46],
    [489, 40.93, 54],
    [481, 40.93, 54],
  ];
  for (let i = 0; i < 4; i++) m.face([base[i]!, base[(i + 1) % 4]!, [x, 52, z]], copper);
  m.lathe(
    x,
    z,
    [
      [51.9, 0.14],
      [52.24, 0.38],
      [52.55, 0.18],
      [53.52, 0.12],
    ],
    gold,
    8,
  );
  m.face(
    [
      [484.24, 53.6, 50],
      [485, 52.7, 50],
      [485.76, 53.6, 50],
      [485, 53.26, 50],
    ],
    gold,
  );
  m.box(489.62, 0, z, 1.86, 3.65, 7.2, shade);
  const loggia = m.wall(490.55, z, 'z');
  for (const i of [-2.2, 0, 2.2]) loggia.arch(i, 0, 1.59, 2.91, dark, white);
  loggia.block(0, 3.45, 0, 7.68, 0.32, 0.74, white);
}

function arcades(m: Fabric, tile: Masonry, key: Monument) {
  const [, x, z, w, d, height] = monuments[key];
  const palace = key === 'doge',
    clock = key === 'clock',
    library = key === 'library';
  const cx = x + w / 2,
    cz = z + d / 2;
  if (palace) {
    // Open central courtyard with two bronze wells and the Giants' Staircase.
    for (const sign of [-1, 1]) {
      m.box(cx, 0, cz + sign * (d / 2 - 3.5), w, height, 7, '#deb399');
      m.box(cx + sign * (w / 2 - 3.5), 0, cz, 7, height, d - 14, '#deb399');
      const court = m.wall(x + 7, cz + sign * (d / 2 - 7), 'x', -sign);
      for (let i = 0; i < 14; i++) {
        court.arch(1.95 + i * 3.92, 0, 3.35, 4.12, dark, white);
        court.arch(1.95 + i * 3.92, 5, 2.94, 3.2, glass, white);
        court.arch(1.95 + i * 3.92, 10, 1.5, 3, glass, white);
      }
      const wing = m.wall(cx + sign * (w / 2 - 7), z + 7, 'z', -sign);
      for (let j = 0; j < 4; j++) wing.arch(2.25 + j * 4.5, 0, 3.9, 4.71, dark, white);
      m.lathe(
        cx + sign * 11,
        cz,
        [
          [0.06, 1.57],
          [0.35, 1.57],
          [0.4, 0.93],
          [1.7, 1.03],
          [1.82, 1.23],
          [1.92, 0.8],
          [1.96, 0.01],
        ],
        copper,
      );
    }
    m.box(cx, 0, cz, w - 14, 0.08, d - 14, '#baac97');
    for (let j = 0; j < 18; j++) m.box(x + 7.4 + j * 0.54, 0, cz, 0.55, 4.52 - j * 0.24, 6, white);
  } else m.box(cx, 0, cz, w, height, d, stone);
  for (const axis of ['x', 'z'] as const)
    for (const s of [-1, 1]) {
      const len = axis === 'x' ? w : d;
      const f = m.wall(axis === 'x' ? x : cx + (s * w) / 2, axis === 'z' ? z : cz + (s * d) / 2, axis, s);
      const front = palace
        ? s === 1
        : key === 'nuove'
          ? axis === 'z' && s < 0
          : key === 'napoleon'
            ? axis === 'x' && s < 0
            : key === 'vecchie' || clock
              ? axis === 'z' && s > 0
              : library
                ? (axis === 'x' && s < 0) || (axis === 'z' && s > 0)
                : false;
      const count = clock ? 3 : Math.round(len / (palace ? 4.2 : 3.65)),
        bay = len / count;
      if (palace) {
        // Verona marble lozenges above the double Gothic loggia.
        const step = len / Math.round(len / 2.2);
        for (let i = 0; i < len / step - 0.1; i++)
          for (let j = 0; j < 3; j++) {
            const u = (i + 0.5) * step,
              y = 9.45 + j * 2.08;
            m.face(
              [f.p(u - step / 2, y, 0.015), f.p(u, y + 1, 0.015), f.p(u + step / 2, y, 0.015), f.p(u, y - 1, 0.015)],
              '#f3d8bf',
            );
            f.block(u, y - 0.13, 0.03, 0.27, 0.27, 0.05, '#bb7c70');
          }
      }
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * bay;
        if (front) {
          f.arch(u, 0, bay - 0.44, 4.05, '#443934', white, 0.08, 0.22);
          f.arch(u, 0, bay - 1.03, 3.45, '#20292b', shade, 0.23, 0.11);
          const [px, , pz] = f.p(u - bay / 2, 0, 0.58);
          m.shaft(px, pz, 0, 2.78, 0.27, white);
        } else f.arch(u, 0.58, bay * 0.52, 3, glass, shade);
        for (const a of [-0.25, 0.25]) {
          if (clock) continue;
          const mid = u + a * bay;
          f.arch(mid, 4.85, bay * 0.35, 2.36, glass, white, 0.12);
          if (palace) {
            f.round(mid, 7.75, 0.43, dark, 0.15);
            for (let j = 0; j < 4; j++)
              f.round(mid + 0.19 * Math.cos((j * tau) / 4), 7.75 + 0.19 * Math.sin((j * tau) / 4), 0.12, white, 0.17);
          } else if (height > 9) f.arch(mid, 8.03, bay * 0.3, 1.75, '#48433b', white);
        }
        if (palace && (i % 3 === 1 || i === Math.floor(count / 2))) {
          f.arch(u, 9.52, 1.66, 3.96, glass, white, 0.24, 0.28);
          f.block(u, 9.41, 0.36, 2.39, 0.19, 0.65, white);
        }
        if (palace || library)
          for (const a of [-0.25, 0.25]) {
            const mid = u + a * bay;
            m.face(
              [f.p(mid - 0.55, height, 0.06), f.p(mid, height + 0.97, 0.06), f.p(mid + 0.55, height, 0.06)],
              white,
            );
          }
      }
      if (clock && axis === 'z' && s === 1) {
        f.round(5, 7.44, 2.97, gold, 0.2);
        f.round(5, 7.44, 2.66, blue, 0.22);
        f.round(5, 7.44, 1.47, gold, 0.23, 0, tau, 1.33);
        for (let i = 0; i < 24; i++)
          f.round(5 + 2.26 * Math.cos((i * tau) / 24), 7.44 + 2.26 * Math.sin((i * tau) / 24), 0.118, gold, 0.25);
        f.round(5, 7.44, 0.52, gold, 0.26);
        f.arch(5, 10.82, 2.6, 3.1, blue, white);
        f.block(5, 14.39, 0.14, 6.8, 2.88, 0.22, blue);
        f.block(5, 15.5, 0.31, 3.8, 0.64, 0.18, gold);
      }
      for (const y of clock ? [4.2, 10.42, height - 0.42] : [4.25, palace ? 8.18 : 7.57, height - 0.35]) {
        f.block(len / 2, y, 0.24, len + 0.4, 0.31, 0.69, white);
        f.block(len / 2, y - 0.13, 0.13, len, 0.12, 0.42, shade);
      }
    }
  if (clock) {
    m.lathe(
      cx,
      cz,
      [
        [18, 1.34],
        [18.5, 1.07],
        [19.5, 0.72],
        [19.9, 0.1],
      ],
      '#655236',
    );
    for (const i of [-1, 1])
      m.lathe(
        cx,
        cz + i * 2.5,
        [
          [18, 0.42],
          [19.5, 0.31],
          [20, 0.52],
          [20.6, 0.27],
          [21.2, 0.1],
        ],
        copper,
        8,
      );
    return;
  }
  const top = height + 0.05;
  const roof = (a: number, b: number, c: number, e: number) => {
    const h = Math.min(c, e) * 0.17;
    const pts: P[] = [
      [a, top, b],
      [a + c, top, b],
      [a + c, top, b + e],
      [a, top, b + e],
    ];
    for (let i = 0; i < 4; i++) {
      const l = pts[i]!,
        r = pts[(i + 1) % 4]!;
      const offset = Math.min(c, e) / 2;
      const lift = (p: P): P => [
        p[0] + (p[0] === a ? offset : -offset),
        top + h,
        p[2] + (p[2] === b ? offset : -offset),
      ];
      const len = i % 2 ? e : c;
      const uv: [number, number][] = [
        [0, 0],
        [len / 4, 0],
        [(len - offset) / 4, offset / 5],
        [offset / 4, offset / 5],
      ];
      tile.face([l, r, lift(r), lift(l)], palace ? '#d3a697' : '#d49981', uv);
    }
  };
  if (palace) {
    roof(x, z, w, 7);
    roof(x, z + d - 7, w, 7);
    roof(x, z + 7, 7, d - 14);
    roof(x + w - 7, z + 7, 7, d - 14);
  } else roof(x, z, w, d);
}

function campoBuilding(m: Fabric, tile: Masonry, key: 'varoteri' | 'margherita') {
  const [, x, z, w, d, h] = monuments[key];
  const guild = key === 'varoteri';
  const cx = x + w / 2,
    cz = z + d / 2;
  m.box(cx, 0, cz, w, h, d, guild ? '#b76d4a' : '#d3a788');
  for (const s of [-1, 1]) {
    const f = m.wall(cx + (s * w) / 2, z, 'z', s);
    const g = m.wall(x, cz + (s * d) / 2, 'x', s);
    for (const [wall, len] of [
      [f, d],
      [g, w],
    ] as const) {
      wall.block(len / 2, 0, 0, len, 0.54, 0.24, shade);
      wall.block(len / 2, h - 0.27, 0, len + 0.5, 0.29, 0.64, white);
      for (let i = 0.25; i < len; i += 0.46) wall.block(i, h - 0.55, 0.09, 0.22, 0.32, 0.35, shade);
      if (guild) {
        if (wall === f) {
          for (const u of [3, 11]) {
            wall.arch(u, 3.61, 1.24, 2.39, glass, stone);
            wall.block(u, 0.87, 0.1, 1.62, 1.61, 0.22, stone);
            wall.block(u, 1, 0.24, 1.33, 1.35, 0.15, dark);
            for (const j of [-0.44, 0, 0.44]) wall.block(u + j, 1, 0.34, 0.055, 1.35, 0.06, shade);
          }
          wall.block(7, 0, 0.08, 2.28, 2.98, 0.32, white);
          wall.block(7, 0, 0.28, 1.86, 2.68, 0.2, '#4f3828');
          for (let i = 0; i < 8; i++) wall.block(6.2 + i * 0.23, 0.1, 0.39, 0.18, 2.5, 0.05, '#734934');
          for (let i = 0; i < 10; i++) wall.block(0.65 + i * 1.4, 3.36, 0.02, 1.36, 0.07, 0.04, '#d69173');
          wall.block(7, 2.92, 0.27, 2.64, 0.25, 0.56, white);
          wall.arch(7, 3.9, 1.36, 2.06, shade, white);
          wall.round(7, 4.87, 0.5, white, 0.3);
          for (const u of [5.5, 8.5]) wall.block(u, 4.57, 0.15, 0.56, 0.56, 0.18, glass);
          // Fish-size ordinance plaque on the guildhall wall.
          for (let j = 0; j < 5; j++) wall.block(1.16, 1.26 + j * 0.14, 0.26, 0.81 + 0.046 * j, 0.035, 0.035, shade);
          wall.block(1.16, 1.13, 0.13, 1.35, 0.93, 0.23, stone);
        } else wall.arch(len / 2, 3.48, 1.43, 2.4, glass);
      } else if (wall === g) {
        for (let i = 0; i < 5; i++) wall.arch(2.2 + i * 4.4, 4.8, 1.68, 3.3, glass, white);
        wall.arch(w / 2, 0, 2.83, 4.36, '#533628', white, 0.17, 0.37);
        for (const u of [0.6, 8.6, 13.4, w - 0.6]) wall.block(u, 0, 0.15, 0.6, h, 0.45, stone);
      } else {
        wall.round(d / 2, 6.68, 2.04, white, 0.1);
        wall.round(d / 2, 6.68, 1.7, glass, 0.13);
        wall.arch(d / 2, 0, 3, 4.46, '#50352a', white);
      }
    }
    const run = (guild ? w : d) / 2,
      len = guild ? d : w;
    const point = (a: number, b: number, y: number): P => (guild ? [cx + a, y, z + b] : [x + b, y, cz + a]);
    tile.face(
      [
        point(s * (run + 0.33), 0, h),
        point(s * (run + 0.33), len, h),
        point(0, len, h + run * 0.4),
        point(0, 0, h + run * 0.4),
      ],
      '#f4c3a1',
      [
        [0, 0],
        [len / 4, 0],
        [len / 4, run / 5],
        [0, run / 5],
      ],
    );
    const end = s === 1 ? len : 0;
    m.face([point(-run, end, h), point(run, end, h), point(0, end, h + run * 0.4)], guild ? brick : stone);
  }
}

// The Scuola Grande dei Carmini closes the south-west end of the campo.
// Two superimposed orders, paired pilasters and the central pediment.
function carmini(m: Fabric, tile: Masonry) {
  const [, x, z, w, d, h] = monuments.carmini,
    mid = w / 2;
  m.box(x + mid, 0, z + d / 2, w, h, d, '#d2b18c');
  for (const sign of [-1, 1]) {
    const f = m.wall(x, sign === 1 ? z + d : z, 'x', sign);
    f.block(mid, 0, 0.07, w, h, 0.2, stone);
    for (const u of [0.45, 1.18, 5.72, 6.45, 12.55, 13.28, 17.82, 18.55]) {
      f.block(u, 0.16, 0.17, 0.44, h, 0.64, white);
      for (const y of [0.6, 4.69, 5.32, 10.1]) f.block(u, y, 0.18, 0.75, 0.26, 0.84, white);
    }
    for (const u of [3.45, mid, 15.55]) {
      f.arch(u, 0.22, u === mid ? 2.86 : 1.69, 3.86, u === mid ? '#4f3529' : glass, shade, 0.26, 0.26);
      f.arch(u, 5.9, 2.1, 3.77, glass, white, 0.27, 0.3);
      f.block(u, 5.62, 0.38, 3.25, 0.24, 0.91, white);
      for (const i of [-1, 1]) f.block(u + 0.41 * i, 6, 0.39, 0.09, 3, 0.1, shade);
    }
    for (const y of [0.18, 4.94, h - 0.32]) f.block(mid, y, 0.3, w + 0.32, 0.32, 0.94, white);
    m.face([f.p(mid - 5, h, 0.67), f.p(mid, h + 2.12, 0.67), f.p(mid + 5, h, 0.67)], white);
    f.round(mid, h + 0.66, 0.54, shade, 0.72);
    f.round(mid, h + 0.66, 0.34, stone, 0.74);
    const side = m.wall(sign > 0 ? x + w : x, z, 'z', sign);
    for (let i = 0; i < 5; i++) for (const y of [0.84, 5.92]) side.arch(1.8 + i * 3.6, y, 1.45, 3.1, glass, white);
    tile.face(
      [
        [x, h, z + d / 2 + (sign * d) / 2],
        [x + w, h, z + d / 2 + (sign * d) / 2],
        [x + w, h + 2.54, z + d / 2],
        [x, h + 2.54, z + d / 2],
      ],
      '#e6b38d',
      [
        [0, 0],
        [5, 0],
        [5, 2],
        [0, 2],
      ],
    );
    const end = sign > 0 ? x + w : x;
    m.face(
      [
        [end, h, z],
        [end, h, z + d],
        [end, h + 2.54, z + d / 2],
      ],
      stone,
    );
  }
}

// Shear both the cap and the exterior about the same point as the simulation walls.
export function taperVecchie(group: THREE.Group) {
  const shear = new THREE.Matrix4().set(
    1,
    0,
    vecchieOffset(1) - vecchieOffset(0),
    vecchieOffset(0),
    0,
    1,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1,
  );
  for (const child of group.children) if (child instanceof THREE.Mesh) child.geometry.applyMatrix4(shear);
}

export function buildMonument(lib: MaterialLibrary, materials: Materials, key: Monument) {
  const group = new THREE.Group(),
    m = new Fabric(),
    tile = new Masonry();
  if (key === 'basilica') basilica(m);
  else if (key === 'carmini') carmini(m, tile);
  else if (key === 'tower') campanile(m);
  else if (key === 'varoteri' || key === 'margherita') campoBuilding(m, tile, key);
  else arcades(m, tile, key);
  m.emit(lib, group, materials.stone);
  tile.emit(lib, group, materials.tile);
  if (key === 'vecchie') taperVecchie(group);

  return group;
}

export function parishTower(lib: MaterialLibrary, stoneMat: THREE.Material) {
  const m = new Fabric(),
    group = new THREE.Group();
  // The upper belfry of Santa Margherita was removed in the 19th century.
  m.box(2.4, 0, 2.4, 4.64, 10.6, 4.64, '#a96143');
  for (const s of [-1, 1])
    for (const axis of ['x', 'z'] as const) {
      const f = m.wall(axis === 'z' ? 2.4 + s * 2.32 : 0, axis === 'x' ? 2.4 + s * 2.32 : 0, axis, s);
      f.arch(2.4, 0, 2.06, 3.76, '#553f32', stone);
      f.round(2.4, 5.44, 0.76, stone, 0.18);
      f.round(2.4, 5.44, 0.51, shade, 0.19);
      for (const u of [1.2, 3.6]) f.arch(u, 7.47, 0.46, 1.41, dark, shade);
    }
  m.box(2.4, 10.6, 2.4, 4.8, 0.26, 4.8, stone);
  m.box(2.4, 10.86, 2.4, 4.8, 0.2, 4.8, red);
  m.emit(lib, group, stoneMat);
  return group;
}

export function squareDetails(lib: MaterialLibrary, materials: Materials) {
  const stoneMat = materials.stone;
  const m = new Fabric(),
    group = new THREE.Group();
  // Across the Rio di Palazzo, the prison and nearby houses close the view
  // beyond the mission boundary. The covered bridge joins the upper storeys.
  for (const [x, z, w, d] of [
    [425, -31, 50, 17],
    [480, -33, 44, 19],
    [528, -35, 40, 21],
    [420, -62, 74, 26],
    [501, -65, 69, 24],
  ] as const) {
    const row = buildHouses(
      lib,
      materials,
      {
        id: 'fondamenta_scenic',
        name: 'Castello',
        x,
        z,
        w,
        d,
        style: 'calle',
        floors: 1,
        wallColor: stone,
        roofColor: red,
      },
      [],
    );
    row.position.y = 0.44;
    group.add(row);
  }
  m.box(498, 0, -12, 152, 0.58, 0.84, stone);
  m.box(498, 0, 0, 152, 0.58, 0.84, stone);
  m.box(529, 5.8, -5, 5, 4.2, 18, stone);
  m.box(529, 10, -5, 5.56, 0.42, 18, white);
  for (const s of [-1, 1]) {
    const f = m.wall(529 + s * 2.5, -5, 'z', s);
    for (const u of [-3, 3]) {
      f.arch(u, 6.7, 1.64, 2.37, glass, white);
      for (let i = -2; i <= 2; i++) f.block(u + i * 0.31, 6.7, 0.16, 0.1, 1.95, 0.1, stone);
    }
    for (let i = -8; i < 8; i++) {
      const y = (j: number) => 5.72 - 0.071 * j * j;
      m.face([f.p(i, 5.81), f.p(i + 1, 5.81), f.p(i + 1, y(i + 1)), f.p(i, y(i))], stone);
    }
  }
  // Paired timber benches on the edge of the market, outside the patrol lanes.
  for (const [x, z] of [
    [279, 257],
    [318, 262],
    [357, 232],
    [364, 257],
  ] as const) {
    for (const s of [-1, 1]) m.box(x + s * 0.87, 0.4, z, 0.18, 0.58, 0.54, dark);
    for (let j = 0; j < 3; j++) m.box(x, 0.96, z - 0.26 + j * 0.24, 2.48, 0.11, 0.21, '#845335');
    for (let j = 0; j < 2; j++) m.box(x, 1.15 + j * 0.22, z + 0.29, 2.48, 0.19, 0.1, '#674531');
  }
  // The two granite columns face the Molo. The lion and Theodore stand on
  // separate capitals, leaving the route to the water open between them.
  for (const z of [42, 55]) {
    for (let i = 0; i < 3; i++) m.box(561, 0.43 + i * 0.2, z, 3 - i * 0.5, 0.2, 3 - i * 0.5, stone);
    m.shaft(561, z, 1, 8.8, 0.55, '#bb9989');
    m.box(561, 9.8, z, 2, 0.36, 2, white);
    if (z === 42) {
      m.box(561, 10.16, z, 0.77, 0.68, 1.84, '#3b655c');
      m.box(561, 10.68, z + 0.74, 0.74, 0.72, 0.71, copper);
      for (const s of [-1, 1])
        m.face(
          [
            [561, 10.5, z + 0.5],
            [561 + 1.35 * s, 11.9, z - 0.87],
            [561 + 0.41 * s, 10.56, z - 0.6],
          ],
          copper,
        );
    } else {
      m.lathe(
        561,
        z,
        [
          [10.16, 0.65],
          [10.92, 0.32],
          [11.87, 0.43],
          [12.45, 0.13],
        ],
        white,
      );
      m.box(560.6, 10.15, z + 0.43, 0.09, 2.73, 0.09, gold);
    }
  }
  for (const x of [456, 467.5, 479]) {
    m.lathe(
      x,
      40,
      [
        [0.34, 0.63],
        [0.83, 0.62],
        [1.6, 0.28],
        [1.65, 0.09],
        [13, 0.065],
      ],
      '#835431',
      10,
    );
    m.face(
      [
        [x, 12.7, 40],
        [x + 3, 12.2, 40.65],
        [x + 3, 10.45, 40.65],
        [x, 10.95, 40],
      ],
      x === 467.5 ? '#9e2932' : '#a33c2d',
    );
    m.lathe(
      x,
      40,
      [
        [13, 0.19],
        [13.65, 0.01],
      ],
      gold,
      8,
    );
  }
  // Café terraces stop short of the sentries' diagonal paths.
  for (const [x, z] of [
    [284, 229],
    [291, 229],
    [325, 225],
    [336, 224],
    [291, 262],
    [299, 262],
    [455, 68],
    [457, 78],
    [459, 88],
    [480, 71],
    [480, 83],
    [480, 94],
  ] as const) {
    m.lathe(
      x,
      z,
      [
        [0.38, 0.085],
        [3.1, 0.085],
      ],
      '#765536',
      8,
    );
    for (let j = 0; j < 12; j++) {
      const rim = (i: number): P => [x + 2.14 * Math.cos((tau * i) / 12), 2.94, z + 2.14 * Math.sin((tau * i) / 12)];
      m.face([[x, 3.69, z], rim(j), rim(j + 1)], j % 2 ? '#e7d0a2' : '#fff2ce');
    }
    m.lathe(
      x,
      z,
      [
        [1.18, 0.88],
        [1.32, 0.88],
        [1.32, 0.001],
      ],
      stone,
      12,
    );
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        m.box(x + i, 0.44, z + j, 0.47, 0.48, 0.45, '#634635');
        m.box(x + i * 1.19, 0.92, z + j, 0.09, 0.47, 0.48, '#85542f');
      }
  }
  m.emit(lib, group, stoneMat);
  return group;
}
