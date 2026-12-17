import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p578-coral-wall',
  name: 'Coral wall',
  place: 'Cuba cane',
  footprint: { w: 9, d: 2.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const worn = lib.standard('dirt', { tint: '#7c3222', roughness: 1 });
    const coral = lib.standard('rock', { tint: '#f3efe6', roughness: 0.9 });
    const coralWarm = lib.standard('rock', { tint: '#e4d8c8', roughness: 0.94 });
    const hole = lib.color('#6a645c', { roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#8a6240', roughness: 0.9 });

    addBox(lib, root, earth, 0, 0, 0, 9, 0.07, 2.8, 0.9);
    addBox(lib, root, worn, 3.45, 0.07, 0.35, 1.35, 0.025, 2.1, 0.4);

    const blocks: ReadonlyArray<readonly [number, number, number, number, number, number, THREE.Material]> = [
      [0.25, 0.07, 0.7, 1.15, 0.72, 0.7, coral],
      [1.3, 0.07, 0.62, 0.9, 1.05, 0.82, coralWarm],
      [2.15, 0.07, 0.78, 1.2, 0.84, 0.62, coral],
      [0.4, 0.79, 0.85, 0.7, 0.28, 0.48, coralWarm],
      [1.55, 1.05, 0.75, 0.85, 0.22, 0.55, coral],
      [4.75, 0.07, 0.68, 1.05, 0.96, 0.74, coral],
      [5.7, 0.07, 0.6, 1.35, 0.78, 0.86, coralWarm],
      [6.95, 0.07, 0.74, 1.7, 1.08, 0.66, coral],
      [5.15, 0.95, 0.8, 0.6, 0.2, 0.42, coral],
      [7.4, 1.08, 0.82, 0.85, 0.18, 0.4, coralWarm],
    ];
    for (const [x, y, z, w, h, d, mat] of blocks) addBox(lib, root, mat, x, y, z, w, h, d, 0.35);

    const pores: ReadonlyArray<readonly [number, number, number]> = [
      [0.55, 0.35, 0.62],
      [1.7, 0.55, 0.55],
      [2.45, 0.3, 0.7],
      [1.85, 1.12, 0.68],
      [5.1, 0.48, 0.58],
      [6.3, 0.32, 0.52],
      [7.5, 0.62, 0.66],
      [7.7, 1.12, 0.74],
    ];
    for (const [x, y, z] of pores) addBox(lib, root, hole, x, y, z, 0.14, 0.1, 0.1, 0.12);

    addBox(lib, root, timber, 3.15, 0.58, 0.95, 1.85, 0.1, 0.12, 0.3);
    addBox(lib, root, timber, 3.2, 0.5, 0.9, 0.1, 0.18, 0.22, 0.2);
    addBox(lib, root, timber, 4.85, 0.5, 0.9, 0.1, 0.18, 0.22, 0.2);

    return root;
  },
};
