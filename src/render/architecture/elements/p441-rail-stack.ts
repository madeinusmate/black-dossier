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
  addBox(lib, parent, mat, x + 0.07, 0.06, z + 0.05, 0.03, h * 0.62, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p441-rail-stack',
  name: 'Rail stack',
  place: 'Chop gauge yard',
  footprint: { w: 8.4, d: 3.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#3a2e22', roughness: 0.93 });
    const rust = lib.color('#6b3e2e', { roughness: 0.74, metalness: 0.4 });
    const rust2 = lib.color('#7a4a32', { roughness: 0.7, metalness: 0.38 });
    const rust3 = lib.color('#5a3426', { roughness: 0.78, metalness: 0.36 });
    const chain = lib.color('#5c6166', { roughness: 0.42, metalness: 0.6 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 8.4, 0.06, 3.5, 1.4);
    addBox(lib, root, dust, 0.4, 0.06, 2.5, 1.6, 0.012, 0.55);

    for (const x of [1.15, 3.7, 6.15]) {
      addBox(lib, root, timber, x, 0.06, 0.55, 0.16, 0.12, 1.85, 0.8);
    }
    const bars: Array<[number, number, number, number, THREE.Material]> = [
      [0.35, 0.18, 0.7, 7.15, rust],
      [0.9, 0.18, 1.15, 5.4, rust2],
      [0.4, 0.18, 1.6, 6.5, rust3],
      [1.2, 0.36, 0.85, 4.3, rust2],
      [0.55, 0.36, 1.35, 6.05, rust],
      [1.45, 0.47, 1.35, 3.7, rust3],
    ];
    for (const [x, y, z, len, mat] of bars) {
      addBox(lib, root, mat, x, y, z, len, 0.11, 0.07);
    }
    for (const x of [1.2, 3.75, 5.9]) {
      addBox(lib, root, timber, x, 0.29, 0.65, 0.12, 0.07, 1.2, 0.6);
    }

    const links: Array<[number, number, number, number]> = [
      [2.35, 0.72, 0.62, 0.2],
      [2.5, 0.84, 0.95, 1.1],
      [2.62, 0.9, 1.3, 0.4],
      [2.75, 0.82, 1.65, 0.9],
      [2.9, 0.68, 2.0, 0.3],
      [3.05, 0.52, 2.28, 1.2],
    ];
    for (const [x, y, z, rot] of links) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.016, 6, 8)), chain);
      link.position.set(x, y, z);
      link.rotation.y = rot;
      link.rotation.x = Math.PI / 2;
      link.castShadow = true;
      root.add(link);
    }

    clump(lib, root, weed, 0.3, 0.35, 0.26);
    clump(lib, root, weed, 7.5, 2.7, 0.32);
    clump(lib, root, weed, 0.4, 2.85, 0.22);
    return root;
  },
};
