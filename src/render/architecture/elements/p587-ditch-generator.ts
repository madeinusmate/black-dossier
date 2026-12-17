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
  id: 'p587-ditch-generator',
  name: 'Ditch generator',
  place: 'Cuba cane',
  footprint: { w: 7.2, d: 5.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const cut = lib.standard('dirt', { tint: '#6e2c1e', roughness: 1 });
    const iron = lib.color('#6e7378', { roughness: 0.48, metalness: 0.62 });
    const ironDark = lib.color('#3e4448', { roughness: 0.55, metalness: 0.5 });
    const board = lib.standard('planks', { tint: '#8a6844', roughness: 0.9 });
    const cable = lib.color('#141414', { roughness: 0.7 });

    addBox(lib, root, earth, 0, 0, 0, 7.2, 0.55, 1.25, 0.8);
    addBox(lib, root, earth, 0, 0, 4.15, 7.2, 0.55, 1.45, 0.8);
    addBox(lib, root, earth, 0, 0, 1.25, 1.45, 0.55, 2.9, 0.7);
    addBox(lib, root, earth, 5.55, 0, 1.25, 0.7, 0.55, 1.15, 0.6);
    addBox(lib, root, earth, 5.55, 0, 3.05, 1.65, 0.55, 1.1, 0.6);
    addBox(lib, root, cut, 1.45, 0, 1.25, 4.1, 0.06, 2.9, 0.5);

    addBox(lib, root, ironDark, 2.35, 0.08, 2.05, 1.35, 0.48, 0.85, 0.3);
    addBox(lib, root, iron, 2.42, 0.56, 2.12, 1.2, 0.16, 0.7, 0.25);
    addBox(lib, root, ironDark, 2.5, 0.72, 2.22, 1.05, 0.08, 0.5, 0.2);
    addCyl(lib, root, iron, 2.55, 0.78, 2.55, 0.16, 0.22, 10, 'y');
    addCyl(lib, root, ironDark, 3.7, 0.4, 2.15, 0.11, 0.08, 10, 'z');
    addCyl(lib, root, ironDark, 3.85, 0.62, 2.7, 0.04, 0.7, 6, 'x');
    addBox(lib, root, iron, 3.55, 0.28, 1.85, 0.28, 0.22, 0.18, 0.15);
    addBox(lib, root, cable, 3.95, 0.22, 2.4, 0.9, 0.04, 0.04, 0.1);
    addBox(lib, root, cable, 4.8, 0.22, 2.4, 0.7, 0.04, 0.04, 0.1);
    addBox(lib, root, cable, 5.45, 0.22, 2.42, 1.5, 0.04, 0.04, 0.1);

    addBox(lib, root, board, 1.7, 0.55, 1.4, 1.5, 0.06, 0.42, 0.3);
    addBox(lib, root, board, 3.4, 0.55, 1.45, 1.35, 0.06, 0.4, 0.3);
    addBox(lib, root, board, 1.75, 0.55, 3.35, 2.4, 0.06, 0.42, 0.3);
    const lid = new THREE.Mesh(lib.track(worldUvBox(1.45, 0.06, 0.4, 0.3)), board);
    lid.position.set(3.5, 0.78, 2.55);
    lid.rotation.z = -0.42;
    lid.castShadow = true;
    lid.receiveShadow = true;
    root.add(lid);

    return root;
  },
};
