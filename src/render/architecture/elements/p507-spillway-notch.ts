import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

type Lib = Parameters<ArchitectureElement['build']>[0];

const box = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const cyl = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: 'x' | 'y' | 'z',
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 6)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p507-spillway-notch',
  name: 'Spillway notch',
  place: 'Bratsk dam',
  footprint: { w: 14, d: 10 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#4e1c14', { roughness: 0.9, metalness: 0.02 });
    const concrete = lib.color('#b7b3a8', { roughness: 0.91, metalness: 0.02 });
    const board = lib.color('#9e9a90', { roughness: 0.88, metalness: 0.02 });
    const stain = lib.color('#3e4a48', { roughness: 0.48, metalness: 0.04 });
    const stainDark = lib.color('#2a3332', { roughness: 0.4, metalness: 0.05 });
    const steel = lib.color('#8d918b', { roughness: 0.38, metalness: 0.7 });

    box(lib, group, mud, 0, 0, 0, 14, 0.04, 0.42);
    box(lib, group, concrete, 0.35, 0, 0.45, 4.5, 2.65, 1.4);
    box(lib, group, concrete, 9.15, 0, 0.45, 4.5, 2.65, 1.4);
    box(lib, group, concrete, 4.85, 0, 0.45, 4.3, 1.32, 1.4);
    box(lib, group, stain, 4.95, 1.32, 0.5, 4.1, 0.03, 1.28);
    box(lib, group, stainDark, 5.45, 0.22, 1.76, 2.7, 1.12, 0.08);

    for (let i = 0; i < 4; i += 1) {
      box(lib, group, board, 0.45, 0.4 + i * 0.55, 0.4, 4.25, 0.02, 0.05);
      box(lib, group, board, 9.3, 0.4 + i * 0.55, 0.4, 4.2, 0.02, 0.05);
    }

    for (let i = 0; i < 8; i += 1) {
      const z = 1.85 + i * 0.95;
      const stepY = 1.02 - i * 0.13;
      box(lib, group, concrete, 3.55, stepY, z, 6.9, 0.18, 0.98);
      box(lib, group, stain, 5.35, stepY + 0.18, z + 0.1, 2.55, 0.025, 0.76);
      box(lib, group, stainDark, 6.0, stepY + 0.2, z + 0.22, 1.25, 0.018, 0.52);
    }

    box(lib, group, concrete, 3.28, 0.08, 1.85, 0.28, 1.65, 7.55);
    box(lib, group, concrete, 10.44, 0.08, 1.85, 0.28, 1.65, 7.55);
    box(lib, group, stain, 3.5, 0.3, 2.1, 0.06, 0.9, 5.5);
    box(lib, group, stain, 10.4, 0.3, 2.1, 0.06, 0.9, 5.5);

    for (let i = 0; i < 6; i += 1) {
      box(lib, group, steel, 0.65 + i * 0.7, 2.65, 0.72, 0.05, 0.46, 0.05);
      box(lib, group, steel, 9.45 + i * 0.7, 2.65, 0.72, 0.05, 0.46, 0.05);
    }
    cyl(lib, group, steel, 2.55, 3.08, 0.745, 0.028, 3.9, 'x');
    cyl(lib, group, steel, 11.35, 3.08, 0.745, 0.028, 3.7, 'x');

    for (let i = 0; i < 4; i += 1) {
      box(lib, group, steel, 5.15 + i * 1.1, 1.32, 0.7, 0.05, 0.48, 0.05);
    }
    cyl(lib, group, steel, 6.8, 1.78, 0.725, 0.025, 3.45, 'x');

    box(lib, group, mud, 3.2, 0, 8.55, 7.6, 0.08, 1.3);
    box(lib, group, mudDark, 5.2, 0.08, 8.7, 3.4, 0.04, 1.05);

    return group;
  },
};
