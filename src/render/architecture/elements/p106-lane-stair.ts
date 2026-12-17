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
  id: 'p106-lane-stair',
  name: 'Lane stair',
  place: 'Algiers casbah',
  footprint: { w: 4.6, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#cfc4ac', { roughness: 0.9, metalness: 0.03 });
    const worn = lib.color('#b3a78e', { roughness: 0.94, metalness: 0.02 });
    const wall = lib.color('#efe4c8', { roughness: 0.95, metalness: 0.02 });
    const gutter = lib.color('#6d675c', { roughness: 0.7, metalness: 0.08 });

    box(lib, group, wall, 0, 0, 0, 0.28, 2.4, 5.4);
    box(lib, group, wall, 1.9, 0, 0, 0.22, 1.3, 2.6);
    box(lib, group, wall, 1.9, 0, 2.6, 0.22, 2.2, 2.8);
    box(lib, group, gutter, 1.62, 0, 0.15, 0.18, 0.06, 5.05);
    for (let step = 0; step < 6; step += 1) {
      box(lib, group, step % 2 ? worn : stone, 0.35, step * 0.16, 0.25 + step * 0.38, 1.5, 0.16, 0.38);
    }
    box(lib, group, stone, 0.35, 0.96, 2.55, 1.5, 0.16, 1.15);
    for (let step = 0; step < 5; step += 1) {
      box(lib, group, step % 2 ? stone : worn, 2.2, 1.12 + step * 0.16, 2.7, 0.42, 0.16, 1.45);
    }
    box(lib, group, wall, 2.55, 1.1, 2.55, 1.85, 0.7, 0.18);
    return group;
  },
};
