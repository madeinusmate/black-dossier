import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p323-level-grille',
  name: 'Level grille',
  place: 'Venice',
  footprint: { w: 3.9, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const marble = lib.color('#f4f0e6', { roughness: 0.42, metalness: 0.04 });
    const marbleGrey = lib.color('#ddd6c8', { roughness: 0.5, metalness: 0.03 });
    const stone = lib.color('#e6e0d2', { roughness: 0.86 });
    const lip = lib.color('#2c3330', { roughness: 0.4, metalness: 0.12 });
    const iron = lib.color('#1a1c1e', { roughness: 0.36, metalness: 0.74 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, water, 3.6, 0.5, 1.5, 0.15, 0, 0.08, 0.7);
    box(lib, group, stone, 0.24, 1.5, 1.85, 0.22, 0, 1.4, 0.55);
    box(lib, group, stone, 0.24, 1.5, 1.85, 3.42, 0, 1.4, 0.55);
    box(lib, group, marble, 2.9, 0.12, 1.55, 0.5, 0.38, 1.66, 0.45);
    box(lib, group, lip, 2.9, 0.02, 0.05, 0.5, 0.49, 1.6, 0.1);
    box(lib, group, marble, 2.55, 0.28, 0.7, 0.66, 0.5, 2.55, 0.4);
    box(lib, group, marbleGrey, 2.55, 0.04, 0.06, 0.66, 0.76, 2.52, 0.15);
    box(lib, group, stone, 2.9, 0.08, 0.2, 0.5, 0, 3.15, 0.3);

    box(lib, group, iron, 2.7, 0.03, 0.03, 0.58, 0.9, 1.5, 0.08);
    box(lib, group, iron, 2.7, 0.025, 0.025, 0.58, 0.49, 1.5, 0.08);
    for (let i = 0; i < 9; i += 1) {
      const bar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.014, 0.014, 0.84, 6)), iron);
      bar.position.set(0.72 + i * 0.3, 0.5, 1.515);
      group.add(bar);
    }
    return group;
  },
};
