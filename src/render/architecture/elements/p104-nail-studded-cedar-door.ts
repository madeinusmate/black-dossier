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
  id: 'p104-nail-studded-cedar-door',
  name: 'Nail-studded cedar door',
  place: 'Algiers casbah',
  footprint: { w: 3.1, d: 1.3 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#c3b49a', { roughness: 0.92, metalness: 0.03 });
    const cedar = lib.color('#4a3424', { roughness: 0.82, metalness: 0.04 });
    const iron = lib.color('#6e7278', { roughness: 0.45, metalness: 0.62 });
    const strap = lib.color('#2c3036', { roughness: 0.5, metalness: 0.5 });

    box(lib, group, stone, 0, 0, 0.2, 3.1, 3.3, 0.55);
    box(lib, group, cedar, 0.55, 0.12, 0.68, 1.85, 2.55, 0.1);
    box(lib, group, strap, 0.48, 1.35, 0.755, 1.95, 0.1, 0.06);
    box(lib, group, strap, 0.42, 0.4, 0.735, 0.16, 2.2, 0.08);
    box(lib, group, cedar, 0.85, 0.35, 0.78, 0.62, 0.72, 0.06);
    box(lib, group, stone, 0.9, 0.42, 0.82, 0.52, 0.58, 0.04);
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        box(lib, group, iron, 0.72 + col * 0.38, 0.45 + row * 0.42, 0.78, 0.06, 0.06, 0.05);
      }
    }
    for (const x of [0.38, 2.4]) box(lib, group, stone, x, 0, 0.72, 0.16, 2.7, 0.19);
    box(lib, group, stone, 0.31, 2.7, 0.7, 2.33, 0.16, 0.29);
    box(lib, group, stone, 0.45, 0, 0.74, 2.05, 0.12, 0.47);
    box(lib, group, strap, 1.46, 0.12, 0.78, 0.024, 2.55, 0.012);
    finishWall(group, lib, 'limestone', 0, 0.2, 3.1, 3.3, 0.55);
    return group;
  },
};
