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
  id: 'p536-latrine-screen',
  name: 'Latrine screen',
  place: 'Panmunjom',
  footprint: { w: 4.4, d: 3.9 },
  build: (lib) => {
    const root = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#5c4634', roughness: 1 });
    const worn = lib.standard('cobble', { tint: '#c2b6a0', roughness: 0.95 });
    const trench = lib.color('#2a241c', { roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#5c4634', roughness: 0.9 });
    const canvas = lib.color('#5a6238', { roughness: 0.93 });
    const canvasDark = lib.color('#3e4628', { roughness: 0.94 });

    addBox(lib, root, mud, 0, 0, 0, 4.4, 0.04, 3.9, 0.6);
    addBox(lib, root, worn, 1.25, 0.04, 0, 1.7, 0.025, 1.05, 0.35);
    addBox(lib, root, mud, 0.85, 0.04, 0.1, 0.35, 0.02, 0.9, 0.3);
    addBox(lib, root, mud, 3.0, 0.04, 0.15, 0.4, 0.02, 0.85, 0.3);

    const posts: Array<[number, number]> = [
      [0.85, 1.05],
      [3.45, 1.05],
      [0.85, 3.15],
      [3.45, 3.15],
    ];
    for (const [x, z] of posts) {
      addCyl(lib, root, timber, x, 1.05, z, 0.045, 2.1, 6, 'y');
    }

    addBox(lib, root, canvas, 0.83, 0.2, 1.05, 0.03, 1.7, 2.1, 0.45);
    addBox(lib, root, canvasDark, 0.8, 1.55, 1.1, 0.045, 0.28, 2.0, 0.3);
    addBox(lib, root, canvas, 3.42, 0.18, 1.05, 0.03, 1.72, 2.1, 0.45);
    addBox(lib, root, canvasDark, 3.45, 1.5, 1.15, 0.04, 0.32, 1.9, 0.3);
    addBox(lib, root, canvas, 0.85, 0.22, 3.13, 2.6, 1.62, 0.03, 0.45);
    addBox(lib, root, canvasDark, 0.95, 1.52, 3.1, 2.4, 0.26, 0.045, 0.3);
    addCyl(lib, root, canvas, 1.25, 1.2, 1.08, 0.07, 0.42, 8, 'z');

    addBox(lib, root, mud, 1.15, 0.04, 1.35, 2.05, 0.05, 1.55, 0.4);
    addBox(lib, root, trench, 1.85, 0.02, 1.7, 0.32, 0.035, 0.9, 0.2);
    addBox(lib, root, mud, 2.25, 0.09, 1.85, 0.45, 0.08, 0.28, 0.25);
    addBox(lib, root, mud, 2.4, 0.14, 2.05, 0.22, 0.06, 0.18, 0.2);

    return root;
  },
};
