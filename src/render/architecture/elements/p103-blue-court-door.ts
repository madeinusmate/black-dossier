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
  id: 'p103-blue-court-door',
  name: 'Blue court door',
  place: 'Algiers casbah',
  footprint: { w: 2.8, d: 1.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ead4', { roughness: 0.94, metalness: 0.02 });
    const blue = lib.color('#2f6f9a', { roughness: 0.62, metalness: 0.06 });
    const worn = lib.color('#6d8ea4', { roughness: 0.8, metalness: 0.04 });
    const brass = lib.color('#c6a15a', { roughness: 0.4, metalness: 0.55 });
    const stone = lib.color('#c8bea8', { roughness: 0.9, metalness: 0.03 });

    box(lib, group, lime, 0, 0, 0.35, 2.8, 3.2, 0.42);
    box(lib, group, blue, 0.55, 0.12, 0.7, 1.15, 2.24, 0.09);
    box(lib, group, worn, 0.58, 0.16, 0.77, 0.22, 0.55, 0.03);
    box(lib, group, worn, 1.35, 1.15, 0.77, 0.28, 0.18, 0.03);
    box(lib, group, brass, 1.42, 1.22, 0.78, 0.1, 0.1, 0.06);
    box(lib, group, stone, 0.4, 0, 0.72, 1.5, 0.12, 0.42);
    box(lib, group, lime, 0.48, 0.12, 0.73, 0.08, 2.29, 0.14);
    box(lib, group, lime, 1.68, 0.12, 0.73, 0.08, 2.29, 0.14);
    box(lib, group, stone, 0.39, 2.41, 0.71, 1.46, 0.12, 0.25);
    const seam = lib.color('#1b455e');
    for (let i = 1; i < 6; i++) box(lib, group, seam, 0.55 + i * 0.19, 0.13, 0.788, 0.012, 2.22, 0.008);
    for (const y of [0.5, 1.96]) {
      box(lib, group, seam, 0.56, y, 0.79, 0.36, 0.055, 0.02);
      for (const x of [0.61, 0.84]) box(lib, group, brass, x, y + 0.015, 0.81, 0.024, 0.024, 0.012);
    }
    const pull = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.075, 0.014, 6, 16)), brass);
    pull.position.set(1.47, 1.17, 0.85);
    group.add(pull);
    finishWall(group, lib, 'limestone', 0, 0.35, 2.8, 3.2, 0.42);
    return group;
  },
};
