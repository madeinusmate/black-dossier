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
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.06, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.035, h * 0.68, 0.03);
  addBox(lib, parent, mat, x - 0.03, 0.06, z + 0.08, 0.03, h * 0.45, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p433-ash-hoist',
  name: 'Ash hoist',
  place: 'Chop gauge yard',
  footprint: { w: 7.4, d: 6.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const ash = lib.color('#7a7670', { roughness: 0.98 });
    const ashDark = lib.color('#4e4c48', { roughness: 0.97 });
    const hole = lib.color('#232220', { roughness: 0.96 });
    const steel = lib.color('#5c6166', { roughness: 0.48, metalness: 0.55 });
    const rust = lib.color('#8a4632', { roughness: 0.78, metalness: 0.35 });
    const rustDark = lib.color('#5c2e22', { roughness: 0.8, metalness: 0.3 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 7.4, 0.06, 6.4, 1.4);
    addBox(lib, root, dust, 0.4, 0.06, 0.35, 1.4, 0.012, 0.8);

    addBox(lib, root, hole, 2.45, 0.07, 2.15, 2.7, 0.06, 2.35);
    addBox(lib, root, ash, 2.15, 0.06, 1.85, 0.7, 0.22, 0.55);
    addBox(lib, root, ashDark, 4.7, 0.06, 1.95, 0.85, 0.28, 0.7);
    addBox(lib, root, ash, 1.9, 0.06, 3.5, 0.6, 0.18, 0.9);
    addBox(lib, root, ash, 4.85, 0.06, 3.7, 0.75, 0.24, 0.65);
    addBox(lib, root, ashDark, 3.3, 0.1, 2.55, 0.9, 0.1, 0.7);
    addBox(lib, root, ash, 3.6, 0.1, 3.55, 0.7, 0.08, 0.5);

    const posts: Array<[number, number]> = [
      [2.25, 1.95],
      [5.35, 1.95],
      [2.25, 4.7],
      [5.35, 4.7],
    ];
    for (const [x, z] of posts) {
      addBox(lib, root, steel, x, 0.06, z, 0.1, 3.3, 0.1);
    }
    addBox(lib, root, steel, 2.2, 3.22, 2.0, 3.3, 0.1, 0.1);
    addBox(lib, root, steel, 2.2, 3.22, 4.75, 3.3, 0.1, 0.1);
    addBox(lib, root, steel, 2.25, 3.28, 2.0, 0.1, 0.08, 2.85);
    addBox(lib, root, steel, 5.4, 3.28, 2.0, 0.1, 0.08, 2.85);
    addBox(lib, root, steel, 2.3, 3.18, 3.25, 3.15, 0.08, 0.1);
    addBox(lib, root, steel, 3.55, 3.08, 3.18, 0.28, 0.1, 0.22);

    const bx = 3.42;
    const bz = 2.95;
    const by = 0.85;
    addBox(lib, root, rust, bx, by, bz, 0.7, 0.06, 0.62);
    addBox(lib, root, rust, bx, by, bz, 0.06, 0.48, 0.62);
    addBox(lib, root, rust, bx + 0.64, by, bz, 0.06, 0.48, 0.62);
    addBox(lib, root, rust, bx, by + 0.42, bz, 0.7, 0.06, 0.06);
    addBox(lib, root, rust, bx, by + 0.42, bz + 0.56, 0.7, 0.06, 0.06);
    addBox(lib, root, rustDark, bx + 0.08, by + 0.08, bz + 0.08, 0.54, 0.28, 0.46);
    addBox(lib, root, steel, bx + 0.28, by + 0.48, bz - 0.02, 0.06, 0.22, 0.06);
    addBox(lib, root, steel, bx + 0.36, by + 0.48, bz - 0.02, 0.06, 0.22, 0.06);
    addBox(lib, root, steel, bx + 0.28, by + 0.66, bz - 0.02, 0.14, 0.05, 0.06);
    addBox(lib, root, steel, 3.72, 1.72, 3.22, 0.035, 1.5, 0.035);

    clump(lib, root, weed, 0.4, 0.5, 0.34);
    clump(lib, root, weed, 6.5, 5.6, 0.4);
    clump(lib, root, weed, 6.2, 0.45, 0.26);
    clump(lib, root, weed, 0.55, 5.5, 0.3);
    return root;
  },
};
