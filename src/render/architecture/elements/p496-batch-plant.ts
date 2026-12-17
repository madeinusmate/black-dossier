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
  seg = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

const coneDown = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  baseY: number,
  z: number,
  r: number,
  h: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(r, h, 8)), mat);
  mesh.rotation.x = Math.PI;
  mesh.position.set(x, baseY - h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p496-batch-plant',
  name: 'Batch plant',
  place: 'Bratsk dam',
  footprint: { w: 16, d: 11 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7c3826', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#542016', { roughness: 0.96, metalness: 0.02 });
    const concrete = lib.color('#b4b0a4', { roughness: 0.93, metalness: 0.02 });
    const steel = lib.color('#5e646a', { roughness: 0.42, metalness: 0.72 });
    const steelDark = lib.color('#3e444a', { roughness: 0.5, metalness: 0.64 });
    const belt = lib.color('#2a2724', { roughness: 0.9, metalness: 0.04 });
    const hopper = lib.color('#6a7076', { roughness: 0.46, metalness: 0.68 });
    const stone = lib.color('#6a6762', { roughness: 0.94, metalness: 0.03 });
    const stoneMid = lib.color('#86827b', { roughness: 0.93, metalness: 0.03 });
    const sand = lib.color('#c6b48a', { roughness: 0.95, metalness: 0.02 });
    const cement = lib.color('#d9d4ca', { roughness: 0.9, metalness: 0.02 });
    const dust = lib.color('#e4dfd4', { roughness: 0.97, metalness: 0.01 });
    const dustGrey = lib.color('#cfc8ba', { roughness: 0.96, metalness: 0.02 });

    box(lib, group, mud, 0, 0, 0, 16, 0.05, 11);
    box(lib, group, mudDark, 0.4, 0.04, 4.35, 8.6, 0.03, 1.35);
    box(lib, group, concrete, 6.4, 0.05, 1.7, 8.6, 0.18, 8.2);

    box(lib, group, steelDark, 8.5, 0.23, 4.2, 0.95, 9.35, 1.55);
    box(lib, group, belt, 8.72, 0.55, 4.38, 0.12, 8.7, 1.18);
    cyl(lib, group, steel, 8.98, 9.25, 4.98, 0.28, 1.35, 'z', 10);
    cyl(lib, group, steel, 8.98, 0.72, 4.98, 0.22, 1.2, 'z', 10);

    const cols: Array<[number, number]> = [
      [10.25, 2.85],
      [14.15, 2.85],
      [10.25, 6.65],
      [14.15, 6.65],
    ];
    for (const [x, z] of cols) {
      box(lib, group, steel, x, 0.23, z, 0.2, 6.9, 0.2);
      box(lib, group, dust, x - 0.03, 0.28, z - 0.02, 0.08, 2.6, 0.24);
    }
    box(lib, group, steel, 10.25, 2.5, 2.85, 4.1, 0.14, 0.14);
    box(lib, group, steel, 10.25, 4.7, 2.85, 4.1, 0.14, 0.14);
    box(lib, group, steel, 10.25, 2.5, 2.85, 0.14, 0.14, 4.0);
    box(lib, group, steel, 14.21, 4.7, 2.85, 0.14, 0.14, 4.0);
    box(lib, group, steel, 10.25, 7.13, 2.85, 4.1, 0.16, 0.16);
    box(lib, group, steel, 10.25, 7.13, 6.69, 4.1, 0.16, 0.16);
    box(lib, group, steel, 10.25, 7.13, 2.85, 0.16, 0.16, 4.0);
    box(lib, group, steel, 14.19, 7.13, 2.85, 0.16, 0.16, 4.0);

    const bins: Array<[number, number, THREE.Material]> = [
      [10.5, 3.05, stone],
      [12.38, 3.05, stoneMid],
      [10.5, 4.9, sand],
      [12.38, 4.9, cement],
    ];
    for (const [x, z, mat] of bins) {
      box(lib, group, mat, x, 7.32, z, 1.7, 2.5, 1.62);
      box(lib, group, steelDark, x, 9.82, z, 1.7, 0.08, 1.62);
      coneDown(lib, group, hopper, x + 0.85, 7.32, z + 0.81, 0.68, 1.48);
    }
    box(lib, group, dust, 12.32, 7.4, 4.88, 0.1, 2.2, 1.55);
    box(lib, group, dustGrey, 10.45, 6.15, 3.0, 3.7, 0.08, 3.55);

    for (let i = 0; i < 11; i += 1) {
      const t = i / 10;
      const x = 0.28 + t * 8.05;
      const y = 0.34 + t * 5.45;
      box(lib, group, belt, x, y, 4.52, 0.78, 0.07, 0.95);
      box(lib, group, steel, x, y - 0.16, 4.46, 0.78, 0.05, 0.06);
      box(lib, group, steel, x, y - 0.16, 5.47, 0.78, 0.05, 0.06);
      cyl(lib, group, steelDark, x + 0.39, y + 0.08, 5.0, 0.045, 0.9, 'z', 6);
      if (i % 3 === 0) {
        box(lib, group, steel, x + 0.3, 0.05, 4.46, 0.08, y - 0.05, 0.08);
        box(lib, group, steel, x + 0.3, 0.05, 5.45, 0.08, y - 0.05, 0.08);
      }
    }
    cyl(lib, group, steel, 0.7, 0.52, 5.0, 0.16, 0.98, 'z', 8);
    cyl(lib, group, steel, 8.55, 5.95, 5.0, 0.18, 1.05, 'z', 10);
    coneDown(lib, group, stoneMid, 0.95, 1.15, 5.0, 0.55, 0.7);
    box(lib, group, steel, 0.45, 0.23, 4.45, 1.05, 0.16, 1.1);

    box(lib, group, hopper, 9.3, 9.05, 4.5, 1.45, 0.12, 0.75);
    box(lib, group, hopper, 11.1, 5.48, 3.5, 2.55, 0.12, 3.2);
    cyl(lib, group, steelDark, 12.3, 1.42, 9.15, 0.64, 2.25, 'x', 14);
    box(lib, group, dust, 11.35, 1.7, 8.55, 1.5, 0.08, 1.2);
    const gear = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.66, 0.045, 6, 14)), steel);
    gear.rotation.y = Math.PI / 2;
    gear.position.set(13.4, 1.42, 9.15);
    group.add(gear);
    box(lib, group, steel, 11.15, 0.23, 8.45, 0.12, 0.85, 0.12);
    box(lib, group, steel, 13.3, 0.23, 8.45, 0.12, 0.85, 0.12);
    box(lib, group, steel, 11.15, 0.23, 9.7, 0.12, 0.85, 0.12);
    box(lib, group, steel, 13.3, 0.23, 9.7, 0.12, 0.85, 0.12);
    for (let i = 0; i < 6; i += 1) {
      const t = i / 5;
      box(lib, group, hopper, 11.9, 5.3 - t * 3.5, 5.35 + t * 3.35, 0.72, 0.14, 0.5);
    }

    for (let i = 0; i < 16; i += 1) {
      const y = 0.4 + i * 0.4;
      cyl(lib, group, steel, 10.15, y, 4.75, 0.012, 0.42, 'z', 4);
      if (i % 2 === 0) box(lib, group, steel, 10.02, y, 4.55, 0.06, 0.04, 0.4);
    }
    box(lib, group, dust, 7.2, 0.23, 2.0, 7.4, 0.045, 6.4);
    box(lib, group, dustGrey, 8.42, 0.3, 4.15, 0.08, 3.1, 1.65);
    box(lib, group, dust, 9.6, 0.23, 7.6, 4.8, 0.04, 2.2);
    box(lib, group, mud, 0.2, 0.04, 0.3, 6.0, 0.04, 1.5);
    box(lib, group, mudDark, 14.2, 0.22, 8.3, 1.5, 0.06, 2.2);

    return group;
  },
};
