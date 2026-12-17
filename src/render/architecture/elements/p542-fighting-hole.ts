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
  tile = 0.35,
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

export const element: ArchitectureElement = {
  id: 'p542-fighting-hole',
  name: 'Fighting hole',
  place: 'Panmunjom',
  footprint: { w: 4.3, d: 3.9 },
  build: (lib) => {
    const root = new THREE.Group();
    const grade = lib.standard('dirt', { tint: '#6a5340', roughness: 0.98 });
    const spoil = lib.standard('dirt', { tint: '#8a6a48', roughness: 0.97 });
    const spoilDark = lib.standard('dirt', { tint: '#5a4030', roughness: 1 });
    const hole = lib.color('#1a1612', { roughness: 0.95 });
    const cut = lib.color('#2c261e', { roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#6b5340', roughness: 0.9 });
    const tin = lib.color('#b7b8b0', { roughness: 0.4, metalness: 0.45 });

    addBox(lib, root, grade, 0.15, 0, 0.15, 4.0, 0.88, 1.15, 0.5);
    addBox(lib, root, grade, 0.15, 0, 1.3, 1.25, 0.88, 1.15, 0.5);
    addBox(lib, root, grade, 2.9, 0, 1.3, 1.25, 0.88, 1.15, 0.5);
    addBox(lib, root, grade, 0.15, 0, 2.45, 4.0, 0.88, 1.25, 0.5);

    addBox(lib, root, hole, 1.48, 0.02, 1.38, 1.34, 0.04, 0.98, 0.25);
    addBox(lib, root, cut, 1.45, 0.06, 1.3, 1.4, 0.82, 0.07, 0.2);
    addBox(lib, root, cut, 1.45, 0.06, 2.32, 1.4, 0.82, 0.08, 0.2);
    addBox(lib, root, cut, 1.4, 0.06, 1.36, 0.07, 0.82, 1.04, 0.2);
    addBox(lib, root, cut, 2.78, 0.06, 1.36, 0.07, 0.82, 1.04, 0.2);

    addBox(lib, root, spoil, 0.4, 0.88, 2.5, 3.4, 0.36, 0.72, 0.35);
    addBox(lib, root, spoilDark, 0.55, 0.88, 0.4, 3.1, 0.16, 0.55, 0.3);
    addBox(lib, root, spoilDark, 0.25, 0.88, 1.4, 0.85, 0.2, 1.0, 0.3);
    addBox(lib, root, spoilDark, 3.15, 0.88, 1.4, 0.85, 0.2, 1.0, 0.3);

    addBox(lib, root, timber, 1.65, 1.24, 2.62, 0.95, 0.04, 0.3, 0.2);
    addCyl(lib, root, tin, 2.95, 1.305, 2.9, 0.055, 0.12, 8, 'y');
    addCyl(lib, root, tin, 2.95, 1.37, 2.9, 0.06, 0.015, 8, 'y');

    const clods: Array<[number, number, number, number]> = [
      [1.1, 1.32, 2.7, 0.1],
      [2.15, 1.36, 3.0, 0.12],
      [3.3, 1.16, 1.7, 0.09],
      [0.7, 1.12, 0.7, 0.08],
    ];
    for (const [x, y, z, r] of clods) {
      const clod = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 7, 5)), spoil);
      clod.position.set(x, y, z);
      clod.castShadow = true;
      clod.receiveShadow = true;
      root.add(clod);
    }

    return root;
  },
};
