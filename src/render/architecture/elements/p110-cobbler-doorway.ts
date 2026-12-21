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

export const element: ArchitectureElement = {
  id: 'p110-cobbler-doorway',
  name: 'Cobbler doorway',
  place: 'Algiers casbah',
  footprint: { w: 3.4, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#efe6cf', { roughness: 0.94, metalness: 0.02 });
    const door = lib.color('#6a4e36', { roughness: 0.84, metalness: 0.04 });
    const bench = lib.color('#a9845c', { roughness: 0.86, metalness: 0.04 });
    const leather = lib.color('#5c3a28', { roughness: 0.8, metalness: 0.04 });
    const shoe = lib.color('#3d2a22', { roughness: 0.75, metalness: 0.05 });
    const lamp = lib.color('#e7c27a', { roughness: 0.4, metalness: 0.1, emissive: '#e7c27a', emissiveIntensity: 0.35 });
    const stone = lib.color('#b7ad98', { roughness: 0.95, metalness: 0.02 });

    box(lib, group, lime, 0, 0, 0.2, 3.4, 2.8, 0.4);
    box(lib, group, door, 1.15, 0.08, 0.57, 0.95, 2.05, 0.1);
    for (const x of [1.05, 2.1]) box(lib, group, stone, x, 0, 0.56, 0.1, 2.13, 0.16);
    box(lib, group, stone, 0.99, 2.13, 0.56, 1.27, 0.12, 0.19);
    for (const y of [0.64, 1.68]) box(lib, group, leather, 1.2, y, 0.67, 0.85, 0.09, 0.04);
    for (const x of [0.78, 2.2]) box(lib, group, bench, x, 0, 1.03, 0.08, 0.35, 0.08);
    box(lib, group, bench, 0.7, 0.35, 0.7, 1.7, 0.08, 0.45);
    box(lib, group, bench, 0.78, 0, 0.78, 0.08, 0.35, 0.08);
    box(lib, group, bench, 2.2, 0, 0.78, 0.08, 0.35, 0.08);
    box(lib, group, shoe, 0.85, 0.43, 0.82, 0.22, 0.1, 0.1);
    box(lib, group, shoe, 1.2, 0.43, 0.95, 0.24, 0.1, 0.12);
    box(lib, group, leather, 1.55, 0.43, 0.8, 0.28, 0.08, 0.16);
    box(lib, group, shoe, 1.15, 0, 1.35, 0.2, 0.08, 0.1);
    box(lib, group, shoe, 1.55, 0, 1.7, 0.22, 0.08, 0.12);
    box(lib, group, leather, 0.9, 0, 1.95, 0.16, 0.04, 0.18);
    box(lib, group, lamp, 2.55, 1.85, 0.52, 0.16, 0.22, 0.12);
    box(lib, group, stone, 0.6, 0, 1.15, 1.4, 0.02, 0.9);
    finishWall(group, lib, 'limestone', 0, 0.2, 3.4, 2.8, 0.4);
    return group;
  },
};
