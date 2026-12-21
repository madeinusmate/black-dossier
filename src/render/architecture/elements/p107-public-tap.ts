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
  id: 'p107-public-tap',
  name: 'Public tap',
  place: 'Algiers casbah',
  footprint: { w: 2.4, d: 1.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f1e7cf', { roughness: 0.94, metalness: 0.02 });
    const stain = lib.color('#8a8474', { roughness: 0.9, metalness: 0.03 });
    const wet = lib.color('#6a736c', { roughness: 0.35, metalness: 0.08 });
    const stone = lib.color('#c4b89e', { roughness: 0.88, metalness: 0.03 });
    const brass = lib.color('#c6a15a', { roughness: 0.38, metalness: 0.62 });
    const slime = lib.color('#4f6a3c', { roughness: 0.7, metalness: 0.04 });
    const tin = lib.color('#b7bcc2', { roughness: 0.45, metalness: 0.4 });

    box(lib, group, lime, 0, 0, 0.15, 2.4, 1.8, 0.4);
    box(lib, group, stain, 0.95, 0.2, 0.53, 0.35, 1.15, 0.04);
    box(lib, group, stone, 0.55, 0.55, 0.5, 1.15, 0.28, 0.55);
    box(lib, group, slime, 0.7, 0.795, 0.62, 0.85, 0.04, 0.32);
    box(lib, group, brass, 1.05, 1.05, 0.48, 0.08, 0.08, 0.22);
    box(lib, group, wet, 0.4, 0, 0.85, 1.5, 0.02, 0.85);
    box(lib, group, wet, 0.85, 0, 1.45, 0.55, 0.02, 0.35);
    box(lib, group, tin, 1.85, 0.95, 0.48, 0.12, 0.1, 0.12);
    for (const x of [0.59, 1.53]) box(lib, group, stone, x, 0, 0.58, 0.13, 0.55, 0.35);
    box(lib, group, stone, 0.55, 0.83, 0.95, 1.15, 0.09, 0.1);
    for (const x of [0.55, 1.6]) box(lib, group, stone, x, 0.83, 0.55, 0.1, 0.09, 0.4);
    box(lib, group, brass, 1.05, 1, 0.68, 0.08, 0.13, 0.08);
    box(lib, group, brass, 1.075, 1.12, 0.6, 0.03, 0.09, 0.03);
    box(lib, group, brass, 1, 1.2, 0.59, 0.18, 0.025, 0.05);
    finishWall(group, lib, 'limestone', 0, 0.15, 2.4, 1.8, 0.4);
    return group;
  },
};
