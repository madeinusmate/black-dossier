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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p273-typhoon-shutters',
  name: 'Typhoon shutters',
  place: 'Hong Kong harbour',
  front: '-z',
  footprint: { w: 4.8, d: 1.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const wall = lib.standard('concrete', { tint: '#7a756e', roughness: 0.92 });
    const jamb = lib.standard('plaster', { tint: '#c4b8a4', roughness: 0.9 });
    const boardA = lib.standard('planks', { tint: '#8a7d68', roughness: 0.9 });
    const boardB = lib.standard('planks', { tint: '#6e6558', roughness: 0.92 });
    const boardC = lib.standard('planks', { tint: '#9a8b72', roughness: 0.88 });
    const dark = lib.color('#1a1916', { roughness: 0.95 });
    const iron = lib.color('#2a2c2e', { roughness: 0.42, metalness: 0.62 });
    const rust = lib.color('#c45c2a', { roughness: 0.74, metalness: 0.4 });
    const paint = lib.color('#f4efe4', { roughness: 0.7 });
    const algae = lib.color('#3d6a48', { roughness: 0.88 });
    const salt = lib.color('#e6e2d6', { roughness: 0.9 });

    addBox(lib, group, wall, 0.2, 0, 0.48, 4.4, 2.85, 0.85, 0.8);
    addBox(lib, group, jamb, 0.28, 0.12, 0.38, 0.16, 2.5, 0.16, 0.3);
    addBox(lib, group, jamb, 4.28, 0.12, 0.38, 0.16, 2.5, 0.16, 0.3);
    addBox(lib, group, jamb, 0.28, 2.55, 0.38, 4.16, 0.18, 0.18, 0.3);
    addBox(lib, group, jamb, 0.4, 0.08, 0.4, 3.9, 0.1, 0.14, 0.3);
    addBox(lib, group, dark, 0.48, 0.2, 0.42, 3.75, 2.32, 0.12, 0.3);

    const boards = [boardA, boardB, boardC, boardB, boardA, boardC, boardB, boardA, boardC, boardB, boardA];
    for (let i = 0; i < boards.length; i++) {
      addBox(lib, group, boards[i] ?? boardA, 0.4, 0.2 + i * 0.21, 0.22, 3.9, 0.19, 0.12, 0.45);
    }
    addBox(lib, group, algae, 0.45, 0.2, 0.2, 3.7, 0.08, 0.03, 0.2);
    addBox(lib, group, salt, 1.2, 0.38, 0.2, 0.6, 0.04, 0.025, 0.15);
    addBox(lib, group, rust, 3.4, 0.22, 0.2, 0.4, 0.1, 0.03, 0.15);

    const bar = new THREE.Mesh(lib.track(worldUvBox(3.5, 0.045, 0.04, 0.2)), iron);
    bar.position.set(2.3, 1.32, 0.12);
    bar.rotation.z = 0.5;
    group.add(bar);
    addBox(lib, group, rust, 1.15, 0.78, 0.08, 0.1, 0.08, 0.06, 0.1);
    addBox(lib, group, rust, 3.15, 1.85, 0.08, 0.12, 0.08, 0.06, 0.1);
    addBox(lib, group, iron, 2.15, 1.15, 0.07, 0.1, 0.14, 0.05, 0.1);
    addBox(lib, group, rust, 2.17, 1.05, 0.05, 0.07, 0.08, 0.04, 0.08);

    addBox(lib, group, paint, 0.62, 1.82, 0.19, 0.045, 0.36, 0.03, 0.08);
    addBox(lib, group, paint, 0.78, 1.98, 0.19, 0.045, 0.2, 0.03, 0.08);
    addBox(lib, group, paint, 0.78, 1.98, 0.19, 0.3, 0.045, 0.03, 0.08);
    addBox(lib, group, paint, 1.04, 1.82, 0.19, 0.045, 0.36, 0.03, 0.08);

    return group;
  },
};
