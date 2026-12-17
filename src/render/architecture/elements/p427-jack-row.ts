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

const addRail = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  z: number,
  x1: number,
  y: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(x1 - x0, 0.12, 0.07)), mat);
  mesh.position.set((x0 + x1) / 2, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p427-jack-row',
  name: 'Jack row',
  place: 'Chop gauge yard',
  footprint: { w: 11, d: 6.2 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2e261c', roughness: 0.94 });
    const oak = lib.standard('planks', { tint: '#6a5034', roughness: 0.88 });
    const railMat = lib.color('#6a3c2c', { roughness: 0.7, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.42, metalness: 0.64 });
    const wheelMat = lib.color('#2a2e32', { roughness: 0.4, metalness: 0.6 });
    const grease = lib.color('#14120e', { roughness: 0.24, metalness: 0.16 });
    const timber = lib.standard('planks', { tint: '#4a3c2c', roughness: 0.9 });
    const weed = lib.standard('foliage', { tint: '#686636', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 11, 0.06, 6.2, 1.5);
    const zL = 2.24;
    const zR = 3.96;
    for (let x = 0.45; x < 10.4; x += 0.74) {
      addBox(lib, root, sleeperMat, x, 0.06, zL - 0.4, 0.22, 0.1, zR - zL + 0.8, 1.1);
    }
    addRail(lib, root, railMat, 0.4, zL, 10.6, 0.22);
    addRail(lib, root, railMat, 0.4, zR, 10.6, 0.22);

    const wheelY = 1.16;
    const radius = 0.4;
    for (const x of [2.9, 8.05]) {
      for (const [z, flange] of [
        [zL, 0.055],
        [zR, -0.055],
      ] as Array<[number, number]>) {
        addCyl(lib, root, wheelMat, x, wheelY, z, radius, 0.1, 14, 'z');
        addCyl(lib, root, wheelMat, x, wheelY, z + flange, radius + 0.06, 0.03, 12, 'z');
      }
      addCyl(lib, root, steel, x, wheelY, (zL + zR) / 2, 0.05, zR - zL, 8, 'z');
      addBox(lib, root, steel, x - 0.85, wheelY + 0.08, zL - 0.16, 1.7, 0.12, 0.1);
      addBox(lib, root, steel, x - 0.85, wheelY + 0.08, zR + 0.06, 1.7, 0.12, 0.1);
    }

    addBox(lib, root, timber, 1.55, 1.46, 2.02, 7.9, 0.16, 0.14, 1.2);
    addBox(lib, root, timber, 1.55, 1.46, 4.04, 7.9, 0.16, 0.14, 1.2);
    addBox(lib, root, timber, 1.55, 1.64, 2.1, 7.9, 0.08, 2.05, 1.2);
    addBox(lib, root, steel, 1.45, 1.5, 2.15, 0.14, 0.55, 1.9);
    addBox(lib, root, steel, 9.4, 1.5, 2.15, 0.14, 0.55, 1.9);
    addBox(lib, root, timber, 1.7, 1.72, 2.2, 7.6, 0.55, 0.08);
    addBox(lib, root, timber, 1.7, 1.72, 3.95, 7.6, 0.55, 0.08);

    const jacks: Array<[number, number]> = [
      [2.15, 2.02],
      [2.15, 3.98],
      [8.45, 2.02],
      [8.45, 3.98],
    ];
    for (const [x, z] of jacks) {
      addBox(lib, root, steel, x, 0.06, z, 0.34, 0.05, 0.34);
      addCyl(lib, root, steel, x + 0.17, 0.62, z + 0.17, 0.045, 1.02, 10, 'y');
      for (let i = 0; i < 7; i++) {
        addCyl(lib, root, steel, x + 0.17, 0.22 + i * 0.13, z + 0.17, 0.07, 0.02, 8, 'y');
      }
      addBox(lib, root, steel, x + 0.02, 1.14, z + 0.02, 0.3, 0.05, 0.3);
      addBox(lib, root, oak, x + 0.04, 1.19, z + 0.04, 0.26, 0.14, 0.26, 0.8);
      addBox(lib, root, oak, x + 0.06, 1.33, z + 0.07, 0.22, 0.13, 0.2, 0.8);
    }
    addBox(lib, root, grease, 2.05, 0.06, 1.85, 0.55, 0.015, 0.7);
    addBox(lib, root, weed, 0.3, 0.06, 0.35, 0.04, 0.32, 0.04);
    addBox(lib, root, weed, 10.3, 0.06, 5.5, 0.04, 0.26, 0.04);
    addBox(lib, root, weed, 0.25, 0.06, 5.55, 0.035, 0.2, 0.035);
    return root;
  },
};
