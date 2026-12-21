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
  id: 'p105-grilled-window',
  name: 'Grilled window',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 1.1 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f0e6cc', { roughness: 0.94, metalness: 0.02 });
    const shutter = lib.color('#6d8a62', { roughness: 0.78, metalness: 0.04 });
    const iron = lib.color('#3a3e44', { roughness: 0.48, metalness: 0.55 });
    const sill = lib.color('#c9bfa6', { roughness: 0.88, metalness: 0.03 });
    const shadow = lib.color('#42392f', { roughness: 0.95, metalness: 0.02 });

    box(lib, group, lime, 0, 0, 0.15, 2.6, 2.8, 0.42);
    box(lib, group, shadow, 0.7, 1.15, 0.5, 1.15, 1.15, 0.08);
    box(lib, group, shutter, 0.78, 1.22, 0.542, 0.42, 1.02, 0.05);
    box(lib, group, shutter, 1.35, 1.22, 0.542, 0.42, 1.02, 0.05);
    box(lib, group, sill, 0.55, 1.05, 0.48, 1.45, 0.1, 0.28);
    for (let i = 0; i < 5; i += 1) {
      box(lib, group, iron, 0.82 + i * 0.2, 1.15, 0.604, 0.04, 1.15, 0.04);
    }
    box(lib, group, iron, 0.78, 1.45, 0.62, 1.0, 0.04, 0.04);
    box(lib, group, iron, 0.78, 1.9, 0.62, 1.0, 0.04, 0.04);
    box(lib, group, sill, 0.59, 2.3, 0.54, 1.36, 0.095, 0.15);
    for (let i = 0; i < 6; i++) {
      for (const x of [0.78, 1.35]) box(lib, group, shutter, x, 1.24 + i * 0.16, 0.59, 0.42, 0.045, 0.014);
    }
    finishWall(group, lib, 'limestone', 0, 0.15, 2.6, 2.8, 0.42);
    return group;
  },
};
