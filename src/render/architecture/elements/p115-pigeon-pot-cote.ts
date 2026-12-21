import * as THREE from 'three';
import { finishWall } from '../masonry';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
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
  return mesh;
};

const cyl = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p115-pigeon-pot-cote',
  name: 'Pigeon-pot cote',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 1.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#efe4cc', { roughness: 0.94, metalness: 0.02 });
    const limeDark = lib.color('#d9cdb0', { roughness: 0.96, metalness: 0.02 });
    const mortar = lib.color('#e7e0d0', { roughness: 0.9, metalness: 0.02 });
    const clay = lib.color('#c45c38', { roughness: 0.78, metalness: 0.04 });
    const clayDark = lib.color('#8a3a28', { roughness: 0.84, metalness: 0.05 });
    const mouth = lib.color('#3a241c', { roughness: 0.9, metalness: 0.03 });
    const timber = lib.color('#b08a58', { roughness: 0.86, metalness: 0.04 });
    const timberDark = lib.color('#7a5a38', { roughness: 0.9, metalness: 0.04 });
    const drop = lib.color('#f7f7f2', { roughness: 0.7, metalness: 0.02 });

    box(lib, group, lime, 0.12, 0, 0.14, 2.32, 2.25, 0.34);
    box(lib, group, limeDark, 0.12, 0, 0.46, 2.32, 0.45, 0.04);
    box(lib, group, limeDark, 0.4, 1.05, 0.46, 0.7, 0.9, 0.03);
    box(lib, group, mortar, 0.2, 0.9, 0.42, 2.1, 0.9, 0.06);

    const pot = (x: number, y: number, r: number) => {
      const body = cyl(lib, group, clay, r, r * 0.9, 0.22, x, y, 0.5, 8);
      body.rotation.x = Math.PI / 2;
      const rim = cyl(lib, group, clayDark, r * 1.08, r * 1.05, 0.035, x, y, 0.6, 8);
      rim.rotation.x = Math.PI / 2;
      const hole = cyl(lib, group, mouth, r * 0.62, r * 0.62, 0.03, x, y, 0.615, 8);
      hole.rotation.x = Math.PI / 2;
      const collar = cyl(lib, group, mortar, r * 1.2, r * 1.15, 0.04, x, y, 0.46, 8);
      collar.rotation.x = Math.PI / 2;
      box(lib, group, drop, x - 0.03, y - r - 0.08, 0.47, 0.05, 0.07, 0.03);
      box(lib, group, drop, x + 0.02, y - r - 0.16, 0.48, 0.03, 0.1, 0.025);
    };

    pot(0.4, 1.55, 0.11);
    pot(0.72, 1.78, 0.12);
    pot(1.02, 1.42, 0.1);
    pot(1.32, 1.84, 0.13);
    pot(1.64, 1.5, 0.11);
    pot(1.96, 1.74, 0.1);
    pot(2.22, 1.4, 0.09);
    pot(0.85, 1.18, 0.08);

    box(lib, group, timber, 0.48, 0.92, 0.48, 1.65, 0.05, 0.5);
    box(lib, group, timberDark, 0.48, 0.9, 0.48, 1.65, 0.02, 0.08);
    box(lib, group, timberDark, 0.7, 0.62, 0.55, 0.05, 0.3, 0.08);
    box(lib, group, timberDark, 1.85, 0.62, 0.58, 0.05, 0.3, 0.08);
    box(lib, group, drop, 0.7, 0.97, 0.62, 0.12, 0.025, 0.08);
    box(lib, group, drop, 1.15, 0.97, 0.78, 0.18, 0.03, 0.1);
    box(lib, group, drop, 1.55, 0.97, 0.58, 0.08, 0.02, 0.14);
    box(lib, group, drop, 1.9, 0.97, 0.7, 0.1, 0.025, 0.07);
    box(lib, group, drop, 1.2, 0.55, 0.47, 0.04, 0.35, 0.03);

    finishWall(group, lib, 'limestone', 0.12, 0.14, 2.32, 2.25, 0.34);
    return group;
  },
};
