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

export const element: ArchitectureElement = {
  id: 'p498-cement-silo',
  name: 'Cement silo',
  place: 'Bratsk dam',
  footprint: { w: 8, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const concrete = lib.color('#b7b3a7', { roughness: 0.92, metalness: 0.02 });
    const shell = lib.color('#9a978f', { roughness: 0.78, metalness: 0.08 });
    const shellDark = lib.color('#7e7b74', { roughness: 0.84, metalness: 0.06 });
    const steel = lib.color('#6a7076', { roughness: 0.4, metalness: 0.74 });
    const stain = lib.color('#f3f0e8', { roughness: 0.92, metalness: 0.01 });
    const stainMid = lib.color('#e4dfd4', { roughness: 0.94, metalness: 0.01 });
    const dust = lib.color('#ddd8cc', { roughness: 0.97, metalness: 0.01 });
    const sock = lib.color('#d5d0c4', { roughness: 0.95, metalness: 0.01 });

    box(lib, group, mud, 0, 0, 0, 8, 0.05, 8);
    box(lib, group, concrete, 1.55, 0.05, 1.75, 4.9, 0.16, 4.7);
    box(lib, group, dust, 1.85, 0.21, 2.05, 4.3, 0.04, 4.1);

    const legs: Array<[number, number]> = [
      [2.85, 3.05],
      [4.95, 3.05],
      [2.85, 5.05],
      [4.95, 5.05],
    ];
    for (const [x, z] of legs) {
      box(lib, group, steel, x, 0.21, z, 0.16, 3.74, 0.16);
    }

    const hopper = new THREE.Mesh(lib.track(new THREE.ConeGeometry(1.32, 1.65, 14)), shellDark);
    hopper.rotation.x = Math.PI;
    hopper.position.set(4.0, 3.12, 4.15);
    group.add(hopper);
    cyl(lib, group, shell, 4.0, 7.15, 4.15, 1.38, 6.4, 'y', 16);
    const roof = new THREE.Mesh(lib.track(new THREE.ConeGeometry(1.5, 0.48, 14)), shellDark);
    roof.position.set(4.0, 10.59, 4.15);
    group.add(roof);

    box(lib, group, steel, 2.85, 3.8, 3.05, 2.26, 0.12, 0.16);
    box(lib, group, steel, 2.85, 3.8, 5.05, 2.26, 0.12, 0.16);
    box(lib, group, steel, 2.85, 3.8, 3.05, 0.16, 0.12, 2.16);
    box(lib, group, steel, 4.95, 3.8, 3.05, 0.16, 0.12, 2.16);
    cyl(lib, group, steel, 1.55, 9.55, 4.15, 0.08, 2.5, 'x', 8);
    cyl(lib, group, steel, 2.78, 10.05, 4.15, 0.07, 1.0, 'y', 8);
    cyl(lib, group, steel, 3.4, 10.48, 4.15, 0.07, 1.35, 'x', 8);
    cyl(lib, group, steel, 4.0, 10.95, 4.15, 0.08, 0.7, 'y', 8);
    const elbow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 8, 6)), steel);
    elbow.position.set(2.8, 9.55, 4.15);
    group.add(elbow);
    const valve = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.14, 0.018, 6, 10)), steel);
    valve.position.set(1.15, 9.55, 4.32);
    group.add(valve);

    cyl(lib, group, steel, 3.72, 5.05, 2.52, 0.018, 9.5, 'y', 5);
    cyl(lib, group, steel, 4.28, 5.05, 2.52, 0.018, 9.5, 'y', 5);
    for (let i = 0; i < 26; i += 1) {
      cyl(lib, group, steel, 4.0, 0.45 + i * 0.35, 2.52, 0.012, 0.56, 'x', 4);
    }

    box(lib, group, stain, 5.28, 7.55, 3.9, 0.16, 1.7, 0.42);
    box(lib, group, stainMid, 5.22, 5.55, 3.5, 0.18, 2.05, 1.15);
    box(lib, group, stain, 5.16, 4.05, 3.15, 0.14, 1.55, 1.85);
    cyl(lib, group, sock, 5.2, 9.35, 4.85, 0.11, 0.85, 'y', 8);

    box(lib, group, steel, 3.72, 2.05, 3.9, 0.56, 0.42, 0.5);
    cyl(lib, group, shellDark, 4.0, 2.42, 4.15, 0.16, 0.28, 'y', 8);
    box(lib, group, concrete, 5.55, 0.21, 3.55, 0.7, 0.35, 0.9);
    box(lib, group, dust, 5.5, 0.56, 3.6, 0.55, 0.08, 0.8);
    box(lib, group, mud, 0.2, 0.04, 6.3, 2.4, 0.05, 1.4);

    return group;
  },
};
