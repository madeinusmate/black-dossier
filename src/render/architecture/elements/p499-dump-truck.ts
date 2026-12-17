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
  id: 'p499-dump-truck',
  name: 'Dump truck',
  place: 'Bratsk dam',
  footprint: { w: 9.2, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#8a3c28', { roughness: 0.96, metalness: 0.03 });
    const mudDark = lib.color('#5a2218', { roughness: 0.94, metalness: 0.02 });
    const body = lib.color('#66705a', { roughness: 0.78, metalness: 0.12 });
    const bodyDark = lib.color('#4a5140', { roughness: 0.8, metalness: 0.1 });
    const bed = lib.color('#5c6352', { roughness: 0.74, metalness: 0.18 });
    const rubber = lib.color('#1a1a1a', { roughness: 0.92, metalness: 0.04 });
    const steel = lib.color('#8a8e86', { roughness: 0.4, metalness: 0.7 });
    const glass = lib.color('#243036', { roughness: 0.16, metalness: 0.2 });
    const lamp = lib.color('#d8d2c4', { roughness: 0.35, metalness: 0.08 });

    box(lib, group, mud, 0, 0, 0, 9.2, 0.05, 4.2);
    box(lib, group, mudDark, 0.8, 0.05, 0.35, 7.6, 0.03, 0.45);
    box(lib, group, mudDark, 0.8, 0.05, 3.4, 7.6, 0.03, 0.45);

    const wheel = (x: number, z: number) => {
      cyl(lib, group, rubber, x, 0.51, z, 0.46, 0.22, 'z', 12);
      cyl(lib, group, mud, x, 0.51, z, 0.17, 0.25, 'z', 8);
      box(lib, group, mud, x - 0.48, 0.05, z - 0.16, 0.96, 0.18, 0.32);
      box(lib, group, mudDark, x - 0.2, 0.16, z - 0.18, 0.4, 0.35, 0.36);
    };
    wheel(1.7, 0.62);
    wheel(1.7, 3.58);
    wheel(6.4, 0.55);
    wheel(6.4, 0.86);
    wheel(6.4, 3.34);
    wheel(6.4, 3.65);
    cyl(lib, group, steel, 1.7, 0.51, 2.1, 0.05, 3.15, 'z', 6);
    cyl(lib, group, steel, 6.4, 0.51, 2.1, 0.06, 3.3, 'z', 6);

    box(lib, group, mudDark, 1.15, 0.62, 1.45, 6.3, 0.14, 0.16);
    box(lib, group, mudDark, 1.15, 0.62, 2.59, 6.3, 0.14, 0.16);
    box(lib, group, mud, 0.85, 0.08, 1.2, 7.2, 0.42, 1.8);

    box(lib, group, body, 0.55, 0.82, 1.12, 2.05, 0.62, 1.96);
    box(lib, group, bodyDark, 0.62, 1.4, 1.35, 1.15, 0.1, 1.5);
    box(lib, group, steel, 0.28, 0.78, 1.25, 0.12, 0.62, 1.7);
    for (let i = 0; i < 5; i += 1) {
      box(lib, group, bodyDark, 0.34, 0.86 + i * 0.1, 1.4, 0.04, 0.05, 1.4);
    }
    cyl(lib, group, lamp, 0.32, 1.05, 1.4, 0.09, 0.08, 'x', 8);
    cyl(lib, group, lamp, 0.32, 1.05, 2.8, 0.09, 0.08, 'x', 8);
    box(lib, group, body, 1.15, 0.84, 0.36, 1.15, 0.08, 0.55);
    box(lib, group, mud, 1.15, 0.74, 0.36, 1.15, 0.1, 0.55);
    box(lib, group, body, 1.15, 0.84, 3.28, 1.15, 0.08, 0.55);
    box(lib, group, mud, 1.15, 0.74, 3.28, 1.15, 0.1, 0.55);

    box(lib, group, body, 2.5, 0.82, 1.02, 1.5, 1.28, 2.16);
    box(lib, group, bodyDark, 2.55, 2.08, 1.08, 1.4, 0.08, 2.04);
    box(lib, group, glass, 2.48, 1.4, 1.22, 0.06, 0.52, 1.76);
    box(lib, group, glass, 3.15, 1.38, 1.0, 0.7, 0.42, 0.05);
    box(lib, group, glass, 3.15, 1.38, 3.15, 0.7, 0.42, 0.05);
    box(lib, group, steel, 2.7, 1.15, 0.88, 0.08, 0.35, 0.08);
    box(lib, group, steel, 2.7, 1.15, 3.22, 0.08, 0.35, 0.08);
    cyl(lib, group, steel, 4.06, 1.85, 0.95, 0.055, 1.35, 'y', 6);

    box(lib, group, bed, 4.15, 1.28, 0.82, 4.15, 0.12, 2.56);
    box(lib, group, bed, 4.15, 1.4, 0.82, 4.15, 0.95, 0.1);
    box(lib, group, bed, 4.15, 1.4, 3.28, 4.15, 0.95, 0.1);
    box(lib, group, bodyDark, 4.15, 1.4, 0.82, 0.12, 1.15, 2.56);
    box(lib, group, bed, 8.18, 1.4, 0.95, 0.1, 0.85, 2.3);
    for (let i = 0; i < 6; i += 1) {
      box(lib, group, steel, 4.4 + i * 0.6, 1.4, 0.74, 0.06, 0.9, 0.08);
      box(lib, group, steel, 4.4 + i * 0.6, 1.4, 3.38, 0.06, 0.9, 0.08);
    }
    box(lib, group, mud, 4.15, 1.28, 0.7, 4.2, 0.28, 0.16);
    box(lib, group, mud, 4.15, 1.28, 3.34, 4.2, 0.28, 0.16);
    box(lib, group, mudDark, 5.5, 0.55, 0.48, 0.7, 0.35, 0.08);
    box(lib, group, mudDark, 5.5, 0.55, 3.64, 0.7, 0.35, 0.08);

    const hoist = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 1.7, 8)), steel);
    hoist.rotation.z = -Math.PI / 2 + Math.atan2(0.4, 1.55);
    hoist.position.set(5.85, 1.05, 2.1);
    group.add(hoist);

    cyl(lib, group, rubber, 4.4, 1.45, 0.5, 0.36, 0.14, 'z', 12);
    cyl(lib, group, mud, 4.4, 1.45, 0.5, 0.12, 0.16, 'z', 8);
    box(lib, group, steel, 4.22, 1.15, 0.56, 0.36, 0.55, 0.28);

    return group;
  },
};
