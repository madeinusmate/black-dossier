import * as THREE from 'three';
import { Masonry } from '../masonry';
import type { MaterialLibrary } from '../materials';
import { iron, type Design } from './kit';

const steel = '#849491',
  sand = '#e5dfcc';
export function bridge(lib: MaterialLibrary, x: number, z: number) {
  const g = new THREE.Group(),
    m = new Masonry();
  g.position.set(x - 34, 0, z);
  // Shallow through arches flank the existing 20-metre carriageway.
  const height = (u: number) => 1.6 + 8.3 * (1 - (u / 27) ** 2);
  for (const k of [-1, 1]) {
    const v = k * 9.7;
    m.box(0, 0, v, 54, 0.67, 0.51, iron);
    m.box(0, 1.36, v, 54, 0.16, 0.27, steel);
    for (let i = -27; i < 27; i += 3) {
      const a = height(i),
        b = height(i + 3);
      m.box(i, 0, v, 0.24, a, 0.29, steel);
      for (const dz of [-0.22, 0.22]) {
        m.face(
          [
            [i, a, v + dz],
            [i + 3, b, v + dz],
            [i + 3, b + 0.58, v + dz],
            [i, a + 0.58, v + dz],
          ],
          steel,
        );
      }
      m.face(
        [
          [i, a + 0.58, v - 0.22],
          [i + 3, b + 0.58, v - 0.22],
          [i + 3, b + 0.58, v + 0.22],
          [i, a + 0.58, v + 0.22],
        ],
        sand,
      );
      m.face(
        [
          [i, 0.64, v],
          [i + 0.25, 0.64, v],
          [i + 3, b, v],
          [i + 2.75, b, v],
        ],
        steel,
      );
      if (i % 6 === 0 && Math.abs(i) <= 18 && k === 1) m.box(i, a, 0, 0.39, 0.4, 19.8, steel);
    }
  }
  m.emit(
    lib,
    g,
    lib.track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.68 })),
  );
  return g;
}

export const bornholmer: Design = (s) => {
  const { b, top: y } = s,
    flats = b.style === 'plattenbau',
    control = b.id === 'bldg_control';
  const t = y + (flats ? 3.8 * (1 + Number(s.noise(3) > 0.45)) : 0);
  const panel = ['#c3b298', '#aab3b0', '#cda27d', '#b8b19e'][Math.floor(s.noise(5) * 4)]!;
  s.frontage(
    t,
    control ? '#d6d5be' : panel,
    control ? '#536b68' : sand,
    3.92,
    control ? 2.86 : 2.12,
    (f, u, h, w, d) => {
      if (flats) {
        f.block(u - w * 0.5 - 0.62, h - 0.78, 0.35, 0.08, d + 1.6, 0.05, '#706d69');
        if (f.side === 0 && h > 3 && Math.abs(u) < b.w * 0.26) {
          f.block(u, h - 0.18, 0.92, w + 0.47, 0.17, 1.37, sand);
          f.block(u, h, 1.53, w + 0.41, 0.86, 0.14, '#748c91');
          f.block(u, h + 0.86, 1.53, w + 0.56, 0.1, 0.2, iron);
        }
      } else if (control) f.block(u, h + d + 0.11, 0.88, w + 0.6, 0.16, 1.28, steel);
    },
  );
  s.box(0, t, 0, b.w + 0.98, 0.37, b.d + 0.98, '#6a7270');
  for (const k of [-1, 1]) {
    s.box(0, t + 0.37, (k * b.d) / 2, b.w + 0.52, 0.36, 0.29, sand);
    s.box((k * b.w) / 2, t + 0.37, 0, 0.29, 0.36, b.d, sand);
  }
  if (control) {
    for (const k of [-1, 1]) {
      s.box(k * 8, t + 0.37, 0, 6.4, 0.82, 24, '#91a3a4');
      for (let i = -12; i <= 12; i += 2) s.box(k * 8, t + 1.19, i, 6.66, 0.12, 0.15, iron);
      for (const a of [-1, 1]) s.box(k * 8 + a * 3.14, t + 1.19, 0, 0.15, 0.12, 24, iron);
      s.box(k * b.w * 0.5, t - 0.1, 0, 4.2, 0.31, b.d + 1.3, '#79908d');
      s.box(k * (b.w * 0.5 + 2), t - 0.31, 0, 0.24, 0.29, b.d + 1.3, sand);
    }
    s.box(0, t + 0.37, 0, 4.15, 2.39, 6.11, steel);
    s.box(0, t + 2.76, 0, 4.55, 0.22, 6.58, iron);
    s.box(0, t + 2.97, 0, 0.14, 4.32, 0.14, iron);
    for (let i = 0; i < 3; i++) s.box(0, t + 5.24 + i * 0.76, 0, 3.24 - i * 0.66, 0.1, 0.1, steel);
  } else {
    s.box(-b.w * 0.2, t + 0.37, 0, 2.65, 1.12, 3.39, panel);
    s.box(-b.w * 0.2, t + 1.49, 0, 2.91, 0.18, 3.63, iron);
  }
};
