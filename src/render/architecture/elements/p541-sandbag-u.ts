import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.28,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p541-sandbag-u',
  name: 'Sandbag U',
  place: 'Panmunjom',
  footprint: { w: 5, d: 4.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#5a4330', roughness: 1 });
    const worn = lib.standard('dirt', { tint: '#7a6248', roughness: 0.98 });
    const sand = lib.standard('plaster', { tint: '#c6a56e', roughness: 0.96 });
    const sandDark = lib.standard('plaster', { tint: '#a88858', roughness: 0.97 });
    const timber = lib.standard('planks', { tint: '#6d543c', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#3e2e22', roughness: 0.94 });

    addBox(lib, root, mud, 0, 0, 0, 5, 0.05, 4.5, 0.6);
    addBox(lib, root, worn, 1.35, 0.05, 0, 2.2, 0.02, 1.15, 0.4);

    for (let level = 0; level < 4; level++) {
      const y = 0.05 + level * 0.14;
      const mat = level % 2 === 0 ? sand : sandDark;
      const x0 = 0.32 + (level % 2) * 0.22;
      const z = 3.58 + (level % 2) * 0.03;
      for (let i = 0; i < 8; i++) {
        addBox(lib, root, mat, x0 + i * 0.52, y, z, 0.5, 0.14, 0.34, 0.22);
      }
    }

    for (let level = 0; level < 3; level++) {
      const y = 0.05 + level * 0.14;
      const mat = level % 2 === 0 ? sandDark : sand;
      const xL = 0.28 + (level % 2) * 0.04;
      const xR = 4.28 + (level % 2) * 0.04;
      for (let i = 0; i < 6; i++) {
        const z = 0.82 + i * 0.45 + (level % 2) * 0.08;
        addBox(lib, root, mat, xL, y, z, 0.36, 0.14, 0.42, 0.22);
        addBox(lib, root, mat, xR, y, z, 0.36, 0.14, 0.42, 0.22);
      }
    }

    addBox(lib, root, timber, 1.45, 0.05, 2.35, 1.9, 0.16, 0.72, 0.3);
    addBox(lib, root, timberDark, 1.6, 0.21, 2.48, 1.15, 0.04, 0.36, 0.2);

    return root;
  },
};
