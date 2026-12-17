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

export const element: ArchitectureElement = {
  id: 'p588-fuel-pit',
  name: 'Fuel pit',
  place: 'Cuba cane',
  footprint: { w: 6.4, d: 4.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const cut = lib.standard('dirt', { tint: '#6a2818', roughness: 1 });
    const rubber = lib.color('#141210', { roughness: 0.78, metalness: 0.04 });
    const cap = lib.color('#2a2c28', { roughness: 0.5, metalness: 0.4 });
    const board = lib.standard('planks', { tint: '#a07a48', roughness: 0.9 });
    const hose = lib.color('#1a1a1a', { roughness: 0.7 });

    addBox(lib, root, earth, 0, 0, 0, 6.4, 0.62, 1.05, 0.7);
    addBox(lib, root, earth, 0, 0, 3.4, 6.4, 0.62, 1.2, 0.7);
    addBox(lib, root, earth, 0, 0, 1.05, 1.25, 0.62, 2.35, 0.6);
    addBox(lib, root, earth, 5.15, 0, 1.05, 1.25, 0.62, 0.85, 0.55);
    addBox(lib, root, earth, 5.15, 0, 2.55, 1.25, 0.62, 0.85, 0.55);
    addBox(lib, root, cut, 1.25, 0, 1.05, 3.9, 0.05, 2.35, 0.45);
    addBox(lib, root, cut, 3.6, 0.05, 1.9, 0.7, 0.02, 0.45, 0.2);

    const loaf = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.85, 18, 12)), rubber);
    loaf.scale.set(1.5, 0.48, 0.78);
    loaf.position.set(3.05, 0.55, 2.2);
    loaf.castShadow = true;
    loaf.receiveShadow = true;
    root.add(loaf);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 8)), cap);
    neck.position.set(3.55, 0.92, 2.15);
    neck.castShadow = true;
    root.add(neck);

    addBox(lib, root, board, 1.4, 0.62, 1.02, 2.35, 0.06, 0.34, 0.3);

    addBox(lib, root, hose, 3.7, 0.7, 2.05, 0.55, 0.06, 0.06, 0.1);
    addBox(lib, root, hose, 4.2, 0.55, 2.05, 0.08, 0.2, 0.06, 0.1);
    addBox(lib, root, hose, 4.2, 0.5, 2.05, 0.9, 0.06, 0.06, 0.1);
    addBox(lib, root, hose, 5.05, 0.42, 1.95, 0.06, 0.14, 0.06, 0.1);
    addBox(lib, root, hose, 5.05, 0.38, 1.95, 1.05, 0.05, 0.05, 0.1);

    return root;
  },
};
