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
  tile = 0.55,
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
  id: 'p576-red-cliff',
  name: 'Red cliff',
  place: 'Cuba cane',
  front: '-z',
  footprint: { w: 12, d: 7 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const clay = lib.standard('dirt', { tint: '#b24a32', roughness: 0.96 });
    const deep = lib.standard('dirt', { tint: '#6e2a1c', roughness: 1 });
    const pale = lib.standard('dirt', { tint: '#d7b39a', roughness: 0.94 });
    const rootMat = lib.color('#e6d7c2', { roughness: 0.88 });

    addBox(lib, root, earth, 0, 0, 0, 12, 0.08, 7, 1.2);
    addBox(lib, root, deep, 0.25, 0.08, 3.4, 11.5, 2.4, 3.3, 1.1);
    addBox(lib, root, clay, 0.4, 2.35, 3.25, 7.2, 1.35, 3.45, 0.9);
    addBox(lib, root, earth, 6.8, 2.2, 3.35, 4.7, 1.7, 3.3, 1);
    addBox(lib, root, pale, 0.2, 3.7, 3.5, 11.55, 0.7, 3.25, 0.8);
    addBox(lib, root, clay, 1.1, 0.08, 2.9, 2.2, 1.8, 0.55, 0.6);
    addBox(lib, root, deep, 4.4, 0.08, 3.05, 2.6, 2.6, 0.42, 0.55);
    addBox(lib, root, earth, 8.2, 0.08, 2.85, 2.4, 1.35, 0.6, 0.5);
    addBox(lib, root, pale, 2.4, 1.6, 3.22, 0.28, 1.5, 0.2, 0.3);
    addBox(lib, root, pale, 7.1, 0.9, 3.18, 0.18, 2.2, 0.16, 0.25);

    const clods: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
      [0.8, 0.08, 2.2, 0.46, 0.3, 0.38],
      [1.5, 0.08, 1.45, 0.32, 0.2, 0.28],
      [2.3, 0.08, 2.35, 0.55, 0.34, 0.4],
      [3.2, 0.08, 1.7, 0.28, 0.18, 0.24],
      [4.1, 0.08, 1.25, 0.5, 0.26, 0.34],
      [5.1, 0.08, 2.15, 0.36, 0.22, 0.3],
      [6.0, 0.08, 1.55, 0.42, 0.3, 0.36],
      [6.9, 0.08, 2.3, 0.3, 0.16, 0.24],
      [7.8, 0.08, 1.35, 0.48, 0.24, 0.32],
      [8.8, 0.08, 2.05, 0.34, 0.2, 0.28],
      [9.8, 0.08, 1.5, 0.4, 0.28, 0.3],
      [10.6, 0.08, 2.25, 0.36, 0.18, 0.26],
      [3.5, 0.08, 2.45, 0.24, 0.16, 0.2],
      [7.4, 0.08, 2.5, 0.22, 0.14, 0.18],
    ];
    for (const [x, y, z, w, h, d] of clods) addBox(lib, root, clay, x, y, z, w, h, d, 0.22);

    addCyl(lib, root, rootMat, 2.1, 2.55, 3.05, 0.035, 0.75, 6, 'z');
    addCyl(lib, root, rootMat, 3.6, 3.35, 2.95, 0.02, 0.9, 5, 'z');
    addCyl(lib, root, rootMat, 5.2, 1.7, 3.05, 0.028, 0.65, 6, 'z');
    addCyl(lib, root, rootMat, 7.4, 2.85, 2.9, 0.04, 0.95, 6, 'z');
    addCyl(lib, root, rootMat, 9.3, 3.85, 3.2, 0.022, 0.7, 5, 'z');
    addCyl(lib, root, rootMat, 10.5, 1.45, 3.0, 0.03, 0.7, 6, 'z');
    addCyl(lib, root, rootMat, 4.2, 4.15, 4.4, 0.018, 0.5, 5, 'y');
    addCyl(lib, root, rootMat, 8.6, 4.2, 5.1, 0.016, 0.42, 5, 'y');

    return root;
  },
};
