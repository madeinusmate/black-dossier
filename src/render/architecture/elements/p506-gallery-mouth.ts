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
  seg = 6,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p506-gallery-mouth',
  name: 'Gallery mouth',
  place: 'Bratsk dam',
  footprint: { w: 8, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#542016', { roughness: 0.95, metalness: 0.02 });
    const concrete = lib.color('#b5b1a6', { roughness: 0.9, metalness: 0.02 });
    const board = lib.color('#9c988e', { roughness: 0.88, metalness: 0.02 });
    const throat = lib.color('#121416', { roughness: 0.95, metalness: 0.02 });
    const throatInner = lib.color('#1c2124', { roughness: 0.9, metalness: 0.03 });
    const steel = lib.color('#8a8e88', { roughness: 0.38, metalness: 0.72 });
    const wet = lib.color('#3a4446', { roughness: 0.45, metalness: 0.04 });
    const hole = lib.color('#6a6660', { roughness: 0.8, metalness: 0.08 });
    const glow = lib.color('#ffd2a0', {
      roughness: 0.35,
      metalness: 0.05,
      emissive: '#ffb060',
      emissiveIntensity: 0.8,
    });

    box(lib, group, mud, 0, 0, 0, 8, 0.04, 3.8);
    box(lib, group, concrete, 0.4, 0, 0.7, 2.55, 3.8, 1.25);
    box(lib, group, concrete, 4.85, 0, 0.7, 2.75, 3.8, 1.25);
    box(lib, group, concrete, 2.95, 2.2, 0.7, 1.9, 1.6, 1.25);
    box(lib, group, concrete, 2.95, 0, 0.7, 1.9, 0.18, 1.25);
    box(lib, group, throat, 3.08, 0.18, 0.88, 1.64, 1.98, 0.9);
    box(lib, group, throatInner, 3.2, 0.28, 1.45, 1.4, 1.75, 0.28);

    for (let i = 0; i < 5; i += 1) {
      box(lib, group, board, 0.5, 0.45 + i * 0.65, 0.66, 2.3, 0.02, 0.04);
      box(lib, group, board, 5.0, 0.45 + i * 0.65, 0.66, 2.4, 0.02, 0.04);
    }
    for (let row = 0; row < 3; row += 1) {
      cyl(lib, group, hole, 0.95, 0.8 + row * 0.9, 0.68, 0.028, 0.05, 'z');
      cyl(lib, group, hole, 1.85, 0.8 + row * 0.9, 0.68, 0.028, 0.05, 'z');
      cyl(lib, group, hole, 5.45, 0.8 + row * 0.9, 0.68, 0.028, 0.05, 'z');
      cyl(lib, group, hole, 6.45, 0.8 + row * 0.9, 0.68, 0.028, 0.05, 'z');
    }

    cyl(lib, group, steel, 3.95, 1.08, 0.58, 0.025, 1.6, 'x', 8);
    box(lib, group, steel, 3.12, 0.18, 0.54, 0.05, 0.94, 0.05);
    box(lib, group, steel, 4.68, 0.18, 0.54, 0.05, 0.94, 0.05);
    cyl(lib, group, steel, 3.15, 0.62, 0.58, 0.018, 0.48, 'y', 6);
    cyl(lib, group, steel, 4.7, 0.62, 0.58, 0.018, 0.48, 'y', 6);

    box(lib, group, steel, 3.68, 2.48, 0.32, 0.48, 0.06, 0.3);
    cyl(lib, group, glow, 3.92, 2.38, 0.44, 0.06, 0.1, 'y', 8);
    box(lib, group, steel, 3.7, 2.28, 0.34, 0.02, 0.16, 0.02);
    box(lib, group, steel, 4.12, 2.28, 0.34, 0.02, 0.16, 0.02);
    box(lib, group, steel, 3.7, 2.28, 0.58, 0.02, 0.16, 0.02);
    box(lib, group, steel, 4.12, 2.28, 0.58, 0.02, 0.16, 0.02);

    box(lib, group, wet, 3.72, 0.35, 0.58, 0.08, 1.8, 0.05);
    const drop = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.03, 7, 6)), wet);
    drop.position.set(3.76, 0.3, 0.55);
    group.add(drop);
    const dropLow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.02, 6, 5)), wet);
    dropLow.position.set(3.77, 0.2, 0.56);
    group.add(dropLow);
    box(lib, group, wet, 3.5, 0.18, 0.78, 0.45, 0.02, 0.4);
    box(lib, group, mudDark, 2.6, 0.04, 0.12, 2.8, 0.03, 0.5);
    box(lib, group, mud, 0.3, 0.04, 2.15, 7.3, 0.03, 1.4);

    return group;
  },
};
