import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p270-godown-catwalk',
  name: 'Godown catwalk',
  place: 'Hong Kong harbour',
  front: '-z',
  footprint: { w: 8.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const wall = lib.standard('concrete', { tint: '#7a756c', roughness: 0.92 });
    const stain = lib.standard('concrete', { tint: '#5c5852', roughness: 0.88 });
    const plank = lib.standard('planks', { tint: '#8a704c', roughness: 0.9 });
    const plankDark = lib.standard('planks', { tint: '#5e4a34', roughness: 0.94 });
    const gap = lib.color('#1a1916', { roughness: 0.95 });
    const rust = lib.color('#c45c2a', { roughness: 0.76, metalness: 0.38 });
    const rustDark = lib.color('#7a3c22', { roughness: 0.8, metalness: 0.32 });
    const hemp = lib.color('#b08958', { roughness: 0.95 });
    const salt = lib.color('#e6e2d6', { roughness: 0.9 });
    const doorMat = lib.standard('planks', { tint: '#6a5438', roughness: 0.9 });
    const iron = lib.color('#2a2c2e', { roughness: 0.45, metalness: 0.55 });

    addBox(lib, group, wall, 0.25, 0, 1.72, 8.25, 4.35, 0.62, 1);
    addBox(lib, group, stain, 0.4, 0.2, 1.7, 1.4, 1.6, 0.04, 0.4);
    addBox(lib, group, salt, 1.8, 1.2, 1.68, 0.12, 0.9, 0.03, 0.15);
    addBox(lib, group, salt, 4.4, 0.8, 1.68, 0.08, 1.3, 0.025, 0.15);
    addBox(lib, group, rustDark, 3.1, 1.5, 1.68, 0.5, 0.35, 0.03, 0.2);

    for (let i = 0; i < 15; i++) {
      if (i === 6) continue;
      addBox(
        lib,
        group,
        i % 4 === 0 ? plankDark : plank,
        0.48 + i * 0.42,
        2.5,
        0.42,
        0.36,
        0.045,
        1.32,
        0.4,
      );
    }
    addBox(lib, group, gap, 2.96, 2.15, 0.55, 0.44, 0.12, 1.05, 0.3);
    addBox(lib, group, plank, 6.78, 2.5, 0.5, 0.42, 0.05, 1.22, 0.4);

    const brackets = [1.05, 2.25, 3.25, 4.7, 5.95];
    for (const x of brackets) {
      addBox(lib, group, rust, x - 0.1, 1.85, 1.68, 0.22, 0.42, 0.06, 0.2);
      addBox(lib, group, rustDark, x - 0.04, 2.46, 0.55, 0.07, 0.045, 1.15, 0.2);
      const strut = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.05, 0.82, 0.2)), rust);
      strut.position.set(x, 2.32, 1.42);
      strut.rotation.x = 0.5;
      group.add(strut);
    }

    const posts = [0.62, 1.55, 2.45, 4.05, 5.15, 6.2];
    for (const x of posts) {
      addBox(lib, group, plankDark, x, 2.55, 0.44, 0.05, 0.84, 0.05, 0.15);
    }
    const rail = (y: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 6.05, 8)), hemp);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(3.55, y, 0.47);
      group.add(mesh);
    };
    rail(3.32);
    rail(2.95);

    addBox(lib, group, doorMat, 7.18, 2.55, 1.68, 0.72, 1.55, 0.08, 0.35);
    addBox(lib, group, plankDark, 7.26, 2.7, 1.66, 0.56, 0.55, 0.03, 0.2);
    addBox(lib, group, plankDark, 7.26, 3.4, 1.66, 0.56, 0.5, 0.03, 0.2);
    addBox(lib, group, iron, 7.12, 2.48, 1.64, 0.06, 1.68, 0.08, 0.15);
    addBox(lib, group, iron, 7.86, 2.48, 1.64, 0.06, 1.68, 0.08, 0.15);
    addBox(lib, group, iron, 7.12, 4.1, 1.64, 0.8, 0.06, 0.08, 0.15);
    addBox(lib, group, rust, 7.7, 3.2, 1.62, 0.08, 0.12, 0.05, 0.1);

    return group;
  },
};
