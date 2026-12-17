import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 1.1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const logAlong = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  len: number,
  r: number,
  x: number,
  y: number,
  z: number,
  axis: 'x' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
  if (axis === 'x') {
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x + len / 2, y, z);
  } else {
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z + len / 2);
  }
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p284-sod-roof',
  name: 'Sod roof',
  place: 'Arctic station',
  footprint: { w: 11, d: 8.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const logs = lib.standard('planks', { tint: '#3a291c', roughness: 0.96 });
    const dark = lib.standard('planks', { tint: '#24180f', roughness: 0.97 });
    const turf = lib.standard('grass', { tint: '#4e5a30', roughness: 0.96 });
    const turfDry = lib.standard('dirt', { tint: '#6a4a2c', roughness: 0.97 });
    const grass = lib.standard('foliage', { tint: '#3f5a28', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#7d7870', roughness: 0.98 });
    const stoneDark = lib.standard('rock', { tint: '#5c574f', roughness: 0.98 });
    const snow = lib.standard('snow', { roughness: 0.92 });
    const shade = lib.standard('snow', { tint: '#c5d4e4', roughness: 0.95 });
    const door = lib.standard('planks', { tint: '#4a3424', roughness: 0.9 });

    const hx = 2.3;
    const hz = 2.15;
    const hw = 6.2;
    const hd = 3.8;
    const r = 0.11;
    for (let i = 0; i < 7; i++) {
      const y = 0.18 + i * 0.22;
      const mat = i % 2 === 0 ? logs : dark;
      logAlong(lib, group, mat, hw, r, hx, y, hz + 0.12, 'x');
      logAlong(lib, group, mat, hw, r, hx, y, hz + hd - 0.12, 'x');
      logAlong(lib, group, mat, hd - 0.5, r, hx + 0.12, y, hz + 0.25, 'z');
      logAlong(lib, group, mat, hd - 0.5, r, hx + hw - 0.12, y, hz + 0.25, 'z');
    }
    box(lib, group, door, 0.78, 1.4, 0.08, hx + 2.4, 0.12, hz + hd - 0.08, 0.5);
    box(lib, group, dark, 0.1, 0.1, 0.06, hx + 3.05, 0.75, hz + hd - 0.02, 0.2);

    const eave = 1.72;
    for (let i = 0; i < 9; i++) {
      const x = hx - 0.35 + i * 0.78;
      const w = 0.7 + n01(i, 1) * 0.22;
      for (let s = 0; s < 4; s++) {
        const z = hz - 0.25 + s * 1.05;
        const rise = s < 2 ? s * 0.28 : (3 - s) * 0.28;
        const h = 0.28 + n01(i + s, 2) * 0.22 + rise;
        const y = eave - 0.05 + rise * 0.35;
        box(lib, group, (i + s) % 3 === 0 ? turfDry : turf, w, h, 0.85, x, y, z, 0.9);
        if (n01(i, s + 4) > 0.45) {
          box(lib, group, snow, w * 0.45, 0.1 + n01(i, 6) * 0.12, 0.35, x + 0.1, y + h - 0.02, z + 0.2, 0.5);
        } else if (n01(i, 7) > 0.5) {
          box(lib, group, shade, 0.22, 0.08, 0.2, x + w * 0.4, y + h * 0.4, z + 0.3, 0.3);
        }
      }
      const hang = 0.28 + n01(i, 8) * 0.45;
      box(lib, group, grass, 0.12, hang, 0.16, x + 0.15, eave - hang, hz - 0.28, 0.4);
      box(lib, group, grass, 0.1, hang * 0.7, 0.14, x + 0.4, eave - hang * 0.7, hz + hd + 0.05, 0.4);
    }

    const sx = hx + hw - 1.35;
    const sz = hz + 1.3;
    const chimney: Array<[number, number, number, number, number, number]> = [
      [0, 0, 0, 0.7, 0.45, 0.62],
      [0.08, 0.45, 0.05, 0.55, 0.4, 0.5],
      [0.02, 0.85, 0.08, 0.62, 0.42, 0.48],
      [0.1, 1.27, 0.1, 0.48, 0.5, 0.42],
      [0.04, 1.75, 0.06, 0.58, 0.28, 0.5],
    ];
    for (let i = 0; i < chimney.length; i++) {
      const c = chimney[i];
      if (!c) continue;
      box(lib, group, i % 2 === 0 ? stone : stoneDark, c[3], c[4], c[5], sx + c[0], eave + c[1], sz + c[2], 0.7);
    }
    box(lib, group, shade, 0.28, 0.08, 0.2, sx + 0.15, eave + 2.02, sz + 0.16, 0.3);

    box(lib, group, snow, 1.6, 0.22, 0.55, 0.4, 0, 0.45, 0.8);
    box(lib, group, shade, 0.7, 0.12, 0.35, 0.7, 0.16, 0.7, 0.5);
    box(lib, group, snow, 1.4, 0.18, 0.6, 8.8, 0, 6.9, 0.8);
    box(lib, group, shade, 0.55, 0.14, 0.3, 9.4, 0.1, 7.3, 0.4);
    box(lib, group, snow, 2.2, 0.12, 0.4, 2.4, 0, 6.7, 0.7);
    box(lib, group, shade, 0.8, 0.2, 0.35, 4.6, 0, 1.2, 0.6);
    box(lib, group, snow, 0.45, 0.16, 0.28, 5.2, 0.08, 1.35, 0.4);

    return group;
  },
};
