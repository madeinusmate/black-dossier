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
  addBox(lib, parent, mat, x, 0.05, z, 0.06, h, 0.05);
  addBox(lib, parent, mat, x + 0.1, 0.05, z + 0.07, 0.04, h * 0.75, 0.04);
  addBox(lib, parent, mat, x + 0.02, 0.05, z + 0.12, 0.035, h * 0.5, 0.035);
};

export const element: ArchitectureElement = {
  id: 'p456-weedy-siding',
  name: 'Weedy siding',
  place: 'Chop gauge yard',
  footprint: { w: 13, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const grass = lib.standard('grass', { tint: '#5d6234', roughness: 0.98 });
    const bare = lib.standard('dirt', { tint: '#4a463c', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#3a3428', roughness: 0.96 });
    const rotten = lib.standard('planks', { tint: '#5a4030', roughness: 0.95 });
    const moss = lib.standard('foliage', { tint: '#5a6840', roughness: 0.98 });
    const rail = lib.color('#4e4a44', { roughness: 0.88, metalness: 0.22 });
    const weed = lib.standard('foliage', { tint: '#6a7038', roughness: 0.97 });
    const dry = lib.standard('foliage', { tint: '#8a8644', roughness: 0.96 });

    addBox(lib, root, grass, 0, 0, 0, 13, 0.06, 4.8, 1.6);
    addBox(lib, root, bare, 1.2, 0.06, 1.35, 9.6, 0.03, 2.1, 1.2);
    addBox(lib, root, dust, 5.4, 0.09, 1.7, 1.8, 0.008, 1.2);

    const zL = 1.7;
    const zR = 3.1;
    for (let x = 0.6; x < 12.2; x += 0.85) {
      if (x > 5.6 && x < 7.2) continue;
      addBox(lib, root, sleeper, x, 0.06, zL - 0.15, 0.18, 0.04, 0.35, 0.6);
      addBox(lib, root, sleeper, x, 0.05, zR - 0.2, 0.16, 0.035, 0.4, 0.6);
    }

    const addRail = (x0: number, x1: number, z: number, y: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(x1 - x0, 0.08, 0.06)), rail);
      mesh.position.set((x0 + x1) / 2, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(0.4, 3.1, zL, 0.16);
    addRail(0.45, 2.8, zR, 0.15);
    addRail(3.7, 5.5, zL, 0.14);
    addRail(4.1, 5.4, zR, 0.13);
    addRail(7.3, 9.4, zL, 0.15);
    addRail(7.6, 9.1, zR, 0.14);
    addRail(10.0, 12.4, zL, 0.13);
    addRail(10.3, 12.2, zR, 0.12);

    const broken = new THREE.Mesh(lib.track(worldUvBox(0.28, 0.14, 1.4, 0.7)), rotten);
    broken.position.set(6.35, 0.46, 2.15);
    broken.rotation.x = 0.4;
    broken.castShadow = true;
    broken.receiveShadow = true;
    root.add(broken);
    addBox(lib, root, rotten, 6.15, 0.1, 3.15, 0.55, 0.1, 0.7, 0.6);
    addBox(lib, root, moss, 6.2, 0.2, 3.25, 0.4, 0.04, 0.45);
    addBox(lib, root, moss, 6.4, 0.42, 1.7, 0.2, 0.04, 0.35);

    const tufts: Array<[number, number, number, THREE.Material]> = [
      [0.4, 0.5, 0.45, weed],
      [1.6, 1.4, 0.55, dry],
      [2.4, 2.6, 0.4, weed],
      [3.2, 0.6, 0.5, dry],
      [3.4, 3.5, 0.62, weed],
      [4.6, 1.9, 0.48, weed],
      [5.1, 3.2, 0.7, dry],
      [5.8, 0.45, 0.4, weed],
      [6.8, 4.0, 0.55, weed],
      [7.8, 1.5, 0.6, dry],
      [8.6, 2.8, 0.72, weed],
      [9.5, 0.55, 0.42, dry],
      [10.4, 3.6, 0.58, weed],
      [11.5, 1.8, 0.5, dry],
      [12.2, 4.1, 0.46, weed],
      [8.2, 4.15, 0.38, dry],
    ];
    for (const [x, z, h, mat] of tufts) clump(lib, root, mat, x, z, h);

    return root;
  },
};
