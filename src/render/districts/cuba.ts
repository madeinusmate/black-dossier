import * as THREE from 'three';
import { Masonry } from '../masonry';
import { hashNoise, type MaterialLibrary } from '../materials';
import type { WallSegment } from '../../sim/types';
import { iron, limestone, type Design } from './kit';

export function cane(lib: MaterialLibrary, w: WallSegment) {
  const g = new THREE.Group(),
    m = new Masonry();
  for (let x = w.x1 + 0.19; x < w.x2 - 0.12; x += 0.21) {
    const z = w.z1 + hashNoise(x, w.z1) - 0.5,
      h = w.height * (0.87 + hashNoise(z, x) * 0.31);
    m.box(x, -0.16, z, 0.085, h + 0.16, 0.085, '#908d42');
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + x * 3,
        dx = Math.cos(a),
        dz = Math.sin(a),
        y = h * (0.49 + i * 0.106);
      m.face(
        [
          [x, y, z],
          [x + dx * 0.44 - dz * 0.12, y + 0.45, z + dz * 0.44 + dx * 0.12],
          [x + dx * 0.91, y + 0.26, z + dz * 0.91],
          [x + dx * 0.44 + dz * 0.12, y + 0.45, z + dz * 0.44 - dx * 0.12],
        ],
        ['#73843b', '#a6ab4e', '#596a2d'][i % 3]!,
      );
    }
  }
  m.emit(lib, g, lib.track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  return g;
}

export function transporter(lib: MaterialLibrary, g: THREE.Group) {
  const m = new Masonry();
  m.box(0, 0.51, 0, 8.6, 0.38, 1.83, '#596039');
  for (const x of [-3.46, -2.37, 2.37, 3.46])
    for (const k of [-1, 1]) {
      const tire = lib.track(new THREE.CylinderGeometry(0.51, 0.51, 0.38, 12));
      tire.rotateX(Math.PI / 2);
      const wheel = new THREE.Mesh(tire, lib.color('#222624'));
      wheel.position.set(x, 0.51, k * 0.98);
      wheel.castShadow = true;
      g.add(wheel);
    }
  for (const x of [-2.2, 2.2]) m.box(x, 0.89, 0, 0.28, 0.42, 1.55, iron);
  const missile = new THREE.Group();
  const section = (y: number, h: number, r1: number, r2: number, c: string) => {
    const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r2, r1, h, 18)), lib.color(c));
    mesh.position.y = y + h / 2;
    mesh.castShadow = true;
    missile.add(mesh);
  };
  section(-4.35, 6.91, 0.73, 0.73, '#a9af8e');
  section(2.56, 2.14, 0.73, 0.02, '#dedcc3');
  for (const x of [-3.87, -2.2, 2.2]) section(x, 0.17, 0.755, 0.755, iron);
  missile.rotation.z = -Math.PI / 2;
  missile.position.y = 1.82;
  g.add(missile);
  m.emit(lib, g, lib.track(new THREE.MeshStandardMaterial({ vertexColors: true })));
}
export const cuba: Design = (s) => {
  const { b, top: y } = s,
    mill = b.style === 'sugar_mill',
    farm = b.style === 'guardhouse';
  const paint = mill ? '#a35b43' : farm ? (s.noise(3) > 0.5 ? '#d9b277' : '#95bbaa') : '#b6ae95';
  s.frontage(y, paint, limestone, 3.7, 1.54, (f, u, h, w, t) => {
    if (!farm) return;
    for (const k of [-1, 1]) {
      f.block(u + k * (w * 0.5 + 0.35), h, 0.48, 0.58, t, 0.16, '#386253');
      for (let i = 0; i < 5; i++) f.block(u + k * (w * 0.5 + 0.35), h + (t * i) / 5, 0.58, 0.56, 0.07, 0.06, '#6f9481');
    }
  });
  s.pitch(
    0,
    0,
    y + 0.31,
    b.w + 1.65,
    b.d + (farm ? 3.4 : 1.55),
    mill ? 3 : 2.14,
    farm ? '#bc6444' : '#858c81',
    paint,
    farm ? b.w * 0.21 : 0,
  );
  if (mill) {
    s.box(0, y + 2.21, 0, b.w * 0.77, 2.3, 3.32, '#929f9c');
    s.pitch(0, 0, y + 4.58, b.w * 0.78, 4.17, 0.95, iron, paint);
    if (b.name === 'Sugar Mill') {
      const x = -b.w * 0.34,
        z = -b.d * 0.32;
      s.round(
        x,
        z,
        [
          [y, 1.66],
          [y + 13, 1.04],
          [y + 13.3, 1.21],
          [y + 13.9, 1.21],
          [y + 13.9, 0.88],
          [y + 13, 0.88],
        ],
        '#aa5638',
      );
      for (const a of [9, 10.4, 11.8])
        s.round(
          x,
          z,
          [
            [y + a, 1.29],
            [y + a + 0.61, 1.27],
          ],
          limestone,
        );
    }
  }
};
