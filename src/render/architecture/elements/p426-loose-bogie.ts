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

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.035, h * 0.7, 0.03);
  addBox(lib, parent, mat, x - 0.04, 0.06, z + 0.07, 0.03, h * 0.5, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p426-loose-bogie',
  name: 'Loose bogie',
  place: 'Chop gauge yard',
  footprint: { w: 5.8, d: 4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3a3834', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const steel = lib.color('#5a5e62', { roughness: 0.46, metalness: 0.6 });
    const wheelMat = lib.color('#2e3236', { roughness: 0.38, metalness: 0.64 });
    const grease = lib.color('#14120e', { roughness: 0.26, metalness: 0.18 });
    const weed = lib.standard('foliage', { tint: '#6a6836', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const chalk = lib.color('#e4dcc8', { roughness: 0.72 });

    addBox(lib, root, cinder, 0, 0, 0, 5.8, 0.06, 4, 1.4);
    addBox(lib, root, dust, 0.4, 0.06, 0.35, 2.2, 0.012, 1.1);
    addBox(lib, root, timber, 1.2, 0.06, 0.55, 0.38, 0.24, 2.9, 1.1);
    addBox(lib, root, timber, 3.95, 0.06, 0.55, 0.38, 0.24, 2.9, 1.1);
    addBox(lib, root, grease, 1.28, 0.3, 0.95, 0.22, 0.02, 0.36);
    addBox(lib, root, grease, 4.02, 0.3, 2.55, 0.22, 0.02, 0.4);

    const wheelY = 0.68;
    const radius = 0.38;
    const pairs: Array<[number, number, number]> = [
      [1.39, 1.15, 0.055],
      [1.39, 2.85, -0.055],
      [4.14, 1.15, 0.055],
      [4.14, 2.85, -0.055],
    ];
    for (const [x, z, flange] of pairs) {
      addCyl(lib, root, wheelMat, x, wheelY, z, radius, 0.1, 14, 'z');
      addCyl(lib, root, wheelMat, x, wheelY, z + flange, radius + 0.06, 0.03, 12, 'z');
      addBox(lib, root, grease, x - 0.09, wheelY - 0.08, z - 0.08, 0.18, 0.1, 0.16);
    }
    addCyl(lib, root, steel, 1.39, wheelY, 2.0, 0.05, 1.7, 8, 'z');
    addCyl(lib, root, steel, 4.14, wheelY, 2.0, 0.05, 1.7, 8, 'z');

    addBox(lib, root, steel, 0.72, 0.46, 0.38, 4.05, 0.62, 0.1);
    addBox(lib, root, steel, 0.72, 0.46, 3.48, 4.05, 0.62, 0.1);
    for (const x of [1.22, 3.97]) {
      addBox(lib, root, steel, x, 0.4, 0.46, 0.32, 0.28, 0.22);
      addBox(lib, root, steel, x, 0.4, 3.28, 0.32, 0.28, 0.22);
    }
    for (const z of [0.4, 3.5]) {
      addBox(lib, root, steel, 1.55, 0.52, z, 0.7, 0.035, 0.08);
      addBox(lib, root, steel, 1.55, 0.56, z, 0.7, 0.03, 0.08);
      addBox(lib, root, steel, 1.55, 0.6, z, 0.7, 0.025, 0.08);
    }
    addBox(lib, root, steel, 2.25, 0.9, 0.55, 0.95, 0.2, 2.85);
    addCyl(lib, root, grease, 2.72, 1.12, 2.0, 0.22, 0.12, 12, 'y');
    addBox(lib, root, timber, 2.45, 1.18, 1.7, 0.55, 0.06, 0.4);
    addBox(lib, root, chalk, 2.55, 1.24, 1.78, 0.08, 0.16, 0.03);
    addBox(lib, root, chalk, 2.68, 1.24, 1.78, 0.16, 0.04, 0.03);
    addBox(lib, root, chalk, 2.68, 1.36, 1.78, 0.16, 0.04, 0.03);

    clump(lib, root, weed, 0.25, 0.3, 0.28);
    clump(lib, root, weed, 5.15, 3.35, 0.36);
    clump(lib, root, weed, 0.3, 3.4, 0.22);
    return root;
  },
};
