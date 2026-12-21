import * as THREE from 'three';
import { Masonry } from '../masonry';
import type { MaterialLibrary } from '../materials';
import { type Design, timber } from './kit';

const lime = '#fff3d8',
  blue = '#39777d',
  clay = '#b96142';
export const algiers: Design = (s) => {
  const { b, top } = s,
    street = b.style === 'casbah',
    t = top + (street && s.noise(9) > 0.5 ? 3.8 : 0);
  const paint = s.noise(3) > 0.5 ? lime : '#e4d5b9';
  s.frontage(t, paint, blue, 4.25, 1.04, (f, u, y, w, h) => {
    f.arch(u, y + h - 0.1, 0.48, w * 0.5, 0.19, blue);
    for (const k of [-1, 1]) {
      f.block(u + k * 0.79, y, 0.46, 0.42, h, 0.14, timber);
      for (let i = 0; i < 3; i++) f.block(u + k * 0.79, y + 0.27 + i * 0.49, 0.54, 0.46, 0.09, 0.06, '#ab7852');
    }
  });
  if (!street && b.id !== 'bldg_house') return;
  s.box(0, t, 0, b.w + 1.12, 0.32, b.d + 1.12, paint);
  for (const k of [-1, 1]) {
    s.box(0, t + 0.32, k * b.d * 0.5, b.w + 0.5, 0.71, 0.39, lime);
    s.box(k * b.w * 0.5, t + 0.32, 0, 0.39, 0.71, b.d, lime);
    for (let i = -b.w * 0.47; i < b.w * 0.48; i += 1.18)
      s.box(i, t - 0.46, k * (b.d * 0.5 + 0.48), 0.14, 0.22, 0.51, timber);
  }
  const x = b.w * 0.23,
    z = -b.d * 0.21;
  s.box(x, t + 0.32, z, 4.51, 2.12, 3.88, paint);
  s.box(x, t + 2.44, z, 4.9, 0.22, 4.27, lime);
  s.box(x, t + 0.32, z + 1.96, 1.12, 1.87, 0.07, blue);
  if (/Cisterns|Bath|Kilns/.test(b.name))
    s.round(
      x,
      z,
      [
        [t + 2.66, 1.84],
        [t + 3.45, 1.61],
        [t + 4.13, 1.08],
        [t + 4.41, 0],
      ],
      lime,
    );
  else
    for (const k of [-1, 1])
      s.round(
        -x + k,
        2,
        [
          [t + 0.32, 0.31],
          [t + 0.85, 0.47],
          [t + 1.08, 0.25],
          [t + 1.16, 0.31],
          [t + 1.16, 0],
        ],
        clay,
      );
};

// The two continuous walk meshes span many houses. Flush tile borders and
// woven rugs subdivide them without adding collision to either landing.
export function terraces(
  lib: MaterialLibrary,
  group: THREE.Group,
  r: { x: number; z: number; w: number; d: number },
  y: number,
  north: boolean,
) {
  const m = new Masonry(),
    cx = r.x + r.w / 2,
    cz = r.z + r.d / 2;
  m.box(cx, y - 0.35, cz, r.w, 0.34, r.d, '#c9bda2');
  const cols = 9,
    rows = north ? 2 : 3,
    w = r.w / cols,
    d = r.d / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = r.x + w * (i + 0.5),
        z = r.z + d * (j + 0.5);
      m.box(x, y - 0.042, z, w - 0.14, 0.042, d - 0.14, [lime, '#efdcbc', '#e1d8c8'][(i + j * 2) % 3]!);
      for (const k of [-1, 1]) m.box(x, y, z + k * (d / 2 - 0.47), w - 0.74, 0.026, 0.18, '#c0a585');
      if ((north && i === 2 && j === 0) || (!north && i === 7 && j === 1) || (!north && i === 1 && j === 2)) {
        for (const k of [-1, 1]) m.box(x + k * 3, y, z, 0.1, 2.2, 0.1, timber);
        m.box(x, y + 2.11, z, 6, 0.045, 0.045, timber);
        for (let n = 0; n < 5; n++)
          m.box(
            x - 2.2 + n * 1.1,
            y + 0.83 + 0.14 * (n % 3),
            z,
            0.94,
            1.29 - 0.14 * (n % 3),
            0.04,
            [blue, lime, '#b78260'][n % 3]!,
          );
      }
      if ((north && i === 6 && j === 1) || (!north && i === 5 && j === 2) || (!north && i === 1 && j === 0)) {
        m.box(x, y, z, 4, 0.03, 6, clay);
        for (const k of [-1, 1])
          for (let a = 0; a < 3; a++)
            m.box(x, y + 0.03, z + k * (2.14 + a * 0.28), 4, 0.012, 0.14, a === 1 ? lime : blue);
        for (const k of [-1, 0, 1])
          m.face(
            [
              [x - 1, y + 0.05, z + k * 1.3],
              [x, y + 0.05, z + k * 1.3 + 0.58],
              [x + 1, y + 0.05, z + k * 1.3],
              [x, y + 0.05, z + k * 1.3 - 0.58],
            ],
            lime,
          );
      }
    }
  // Projecting timber ends and interrupted low coping at the outer eaves.
  for (let i = 0; i < cols; i++) {
    const x = r.x + (i + 0.5) * w,
      z = north ? r.z : r.z + r.d;
    m.box(x, y - 0.61, z, w, 0.36, 0.69, '#d3b78c');
    m.box(x, y, z, w - 3.5, 0.46, 0.41, lime);
    for (let a = -7; a <= 7; a++) m.box(x + a, y - 0.71, z, 0.19, 0.21, 1.04, timber);
    if (i % 3 !== 0)
      for (const k of [-1, 1]) {
        m.box(x + k * 4, y, z + (north ? 1 : -1), 0.84, 0.57, 0.84, clay);
        m.box(x + k * 4, y + 0.57, z + (north ? 1 : -1), 1, 0.12, 1, '#884932');
      }
  }
  const edge = north ? r.z + r.d : r.z;
  for (const a of [14, 140]) for (const k of [-1, 1]) m.box(r.x + a + k * 1.59, y, edge, 1, 0.41, 0.46, blue);
  m.emit(
    lib,
    group,
    lib.track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, side: THREE.DoubleSide })),
  );
}
