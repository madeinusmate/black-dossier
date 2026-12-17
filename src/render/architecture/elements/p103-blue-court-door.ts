import * as THREE from 'three';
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
    box(lib, group, blue, 0.55, 0.16, 0.7, 1.15, 2.2, 0.08);
    box(lib, group, worn, 0.58, 0.16, 0.76, 0.22, 0.55, 0.03);
    box(lib, group, worn, 1.35, 1.15, 0.76, 0.28, 0.18, 0.03);
    box(lib, group, brass, 1.42, 1.22, 0.78, 0.1, 0.1, 0.06);
    box(lib, group, stone, 0.4, 0, 0.72, 1.5, 0.12, 0.42);
    box(lib, group, lime, 0.48, 0.16, 0.62, 0.08, 2.25, 0.1);
    box(lib, group, lime, 1.68, 0.16, 0.62, 0.08, 2.25, 0.1);
    return group;
  },
};
