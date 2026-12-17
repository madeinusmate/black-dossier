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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 0.85, h, 5)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p586-cane-cable',
  name: 'Cane cable',
  place: 'Cuba cane',
  footprint: { w: 16, d: 10 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const cane = lib.standard('foliage', { tint: '#2f6b32', roughness: 0.94 });
    const caneDark = lib.standard('foliage', { tint: '#1d4a26', roughness: 0.96 });
    const caneDry = lib.standard('foliage', { tint: '#8a8a42', roughness: 0.95 });
    const stake = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const cable = lib.color('#141414', { roughness: 0.62 });

    addBox(lib, root, earth, 0, 0, 0, 16, 0.06, 10, 1.4);
    addBox(lib, root, caneDark, 0.25, 0.06, 5.55, 15.4, 2.15, 4.2, 0.8);
    addBox(lib, root, cane, 0.4, 1.7, 5.4, 6.2, 1.15, 3.8, 0.7);
    addBox(lib, root, cane, 7.2, 1.55, 5.7, 8.2, 1.45, 3.6, 0.75);
    addBox(lib, root, caneDry, 2.2, 2.55, 6.1, 3.4, 0.55, 1.8, 0.5);
    addBox(lib, root, caneDry, 10.4, 2.7, 6.8, 2.8, 0.4, 1.4, 0.45);

    for (let i = 0; i < 16; i++) {
      const x = 0.7 + (i % 8) * 1.9 + (i > 7 ? 0.7 : 0);
      const h = 2.15 + (i % 5) * 0.22;
      const z = 4.85 + (i % 3) * 0.32;
      const mat = i % 4 === 0 ? caneDry : i % 2 === 0 ? cane : caneDark;
      addCyl(lib, root, mat, x, h / 2 + 0.06, z, 0.028 + (i % 3) * 0.008, h);
    }

    const stakeX = [1.3, 3.5, 5.7, 7.9, 10.1, 12.3];
    for (const x of stakeX) addBox(lib, root, stake, x, 0.06, 1.85, 0.06, 0.52, 0.06, 0.15);

    const spans: ReadonlyArray<readonly [number, number, number]> = [
      [1.33, 1.82, 0.48],
      [2.15, 1.82, 0.28],
      [2.95, 1.82, 0.46],
      [3.53, 1.82, 0.5],
      [4.35, 1.82, 0.26],
      [5.15, 1.82, 0.48],
      [5.73, 1.82, 0.5],
      [6.55, 1.82, 0.24],
      [7.35, 1.82, 0.5],
      [7.93, 1.82, 0.5],
      [8.75, 1.82, 0.26],
      [9.55, 1.82, 0.5],
      [10.13, 1.82, 0.48],
      [10.95, 1.82, 0.28],
      [11.75, 1.82, 0.46],
    ];
    for (const [x, z, y] of spans) addBox(lib, root, cable, x, y, z, 0.85, 0.035, 0.035, 0.1);

    const into: ReadonlyArray<readonly [number, number, number, number]> = [
      [12.36, 0.42, 1.9, 0.7],
      [12.7, 0.36, 2.6, 0.75],
      [13.1, 0.32, 3.35, 0.8],
      [13.5, 0.3, 4.15, 0.85],
      [13.95, 0.28, 5.05, 0.9],
      [14.35, 0.26, 5.9, 0.7],
    ];
    for (const [x, y, z, d] of into) addBox(lib, root, cable, x, y, z, 0.04, 0.035, d, 0.1);

    addBox(lib, root, stake, 13.4, 0.06, 4.3, 0.05, 0.32, 0.05, 0.12);
    addBox(lib, root, stake, 14.3, 0.06, 5.55, 0.05, 0.22, 0.05, 0.12);

    return root;
  },
};
