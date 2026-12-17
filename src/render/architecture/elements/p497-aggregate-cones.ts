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

const coneUp = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  baseY: number,
  z: number,
  r: number,
  h: number,
  seg: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(r, h, seg)), mat);
  mesh.position.set(x, baseY + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p497-aggregate-cones',
  name: 'Aggregate cones',
  place: 'Bratsk dam',
  footprint: { w: 13.5, d: 11.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#4e1c14', { roughness: 0.94, metalness: 0.02 });
    const rut = lib.color('#5c2418', { roughness: 0.9, metalness: 0.03 });
    const dark = lib.color('#5a5854', { roughness: 0.97, metalness: 0.03 });
    const mid = lib.color('#7d7a74', { roughness: 0.96, metalness: 0.03 });
    const pale = lib.color('#a8a49c', { roughness: 0.95, metalness: 0.02 });
    const dust = lib.color('#d4cfc4', { roughness: 0.98, metalness: 0.01 });
    const chip = lib.color('#6e6a64', { roughness: 0.94, metalness: 0.04 });
    const concrete = lib.color('#b3afa3', { roughness: 0.92, metalness: 0.02 });

    box(lib, group, mud, 0, 0, 0, 13.5, 0.05, 11.5);
    box(lib, group, mudDark, 0.4, 0.04, 0.35, 4.2, 0.03, 2.4);

    coneUp(lib, group, dark, 3.8, 0.06, 3.55, 2.15, 3.35, 12);
    coneUp(lib, group, mid, 8.9, 0.06, 3.85, 1.7, 2.6, 11);
    coneUp(lib, group, pale, 6.55, 0.06, 8.15, 1.28, 1.9, 10);

    box(lib, group, dust, 1.35, 0.05, 1.2, 4.9, 0.05, 4.7);
    box(lib, group, dust, 6.95, 0.05, 1.95, 3.9, 0.045, 3.8);
    box(lib, group, dust, 5.05, 0.05, 6.65, 3.05, 0.04, 3.0);
    box(lib, group, dust, 9.4, 0.05, 6.1, 3.4, 0.03, 2.6);

    for (let i = 0; i < 13; i += 1) {
      const x = 0.25 + i * 0.98;
      const wobble = (i % 3) * 0.07;
      box(lib, group, rut, x, 0.05, 5.85 + wobble, 0.9, 0.035, 0.24);
      box(lib, group, rut, x, 0.05, 6.55 + wobble, 0.9, 0.035, 0.26);
      if (i % 2 === 0) {
        box(lib, group, mudDark, x + 0.12, 0.07, 5.8 + wobble, 0.16, 0.02, 1.15);
      }
    }

    const rocks: Array<[number, number, number, THREE.Material]> = [
      [1.7, 3.2, 0.16, dark],
      [5.7, 2.4, 0.12, mid],
      [7.3, 5.5, 0.14, pale],
      [10.4, 4.8, 0.11, mid],
      [5.2, 9.2, 0.13, pale],
      [8.1, 7.4, 0.1, chip],
      [2.6, 5.4, 0.09, dark],
      [11.6, 3.1, 0.15, chip],
    ];
    for (const [x, z, s, mat] of rocks) {
      box(lib, group, mat, x, 0.06, z, s * 1.4, s, s * 1.1);
    }

    box(lib, group, concrete, 11.4, 0.05, 8.6, 1.7, 0.12, 2.2);

    return group;
  },
};
