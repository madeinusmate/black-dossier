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

const slope = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 0.35)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p582-billboard',
  name: 'Billboard',
  place: 'Cuba cane',
  footprint: { w: 6.8, d: 2.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const mound = lib.standard('dirt', { tint: '#c45a3c', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#7a5a3a', roughness: 0.9 });
    const board = lib.standard('planks', { tint: '#e6d7b8', roughness: 0.88 });
    const figure = lib.color('#c4492a', { roughness: 0.78 });
    const disk = lib.color('#e6c27a', { roughness: 0.7 });
    const ink = lib.color('#2c241c', { roughness: 0.8 });
    const sun = lib.color('#e07a32', { roughness: 0.66 });

    addBox(lib, root, earth, 0, 0, 0, 6.8, 0.05, 2.8, 0.9);
    addBox(lib, root, mound, 0.45, 0.05, 0.45, 0.7, 0.12, 0.85, 0.35);
    addBox(lib, root, mound, 5.45, 0.05, 0.5, 0.75, 0.14, 0.9, 0.35);

    addBox(lib, root, timber, 0.72, 0.05, 0.78, 0.16, 3.3, 0.16, 0.3);
    addBox(lib, root, timber, 5.82, 0.05, 0.78, 0.16, 3.3, 0.16, 0.3);
    addBox(lib, root, board, 0.5, 1.5, 0.8, 5.7, 1.85, 0.08, 0.6);
    addBox(lib, root, timber, 0.5, 1.42, 0.76, 5.7, 0.08, 0.12, 0.25);
    addBox(lib, root, timber, 0.5, 3.28, 0.76, 5.7, 0.08, 0.12, 0.25);

    addBox(lib, root, sun, 1.05, 2.85, 0.7, 0.36, 0.36, 0.04, 0.15);
    addBox(lib, root, ink, 0.85, 1.72, 0.7, 5.0, 0.06, 0.03, 0.15);
    const head = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14)), disk);
    head.rotation.x = Math.PI / 2;
    head.position.set(3.35, 2.95, 0.72);
    head.castShadow = true;
    root.add(head);
    addBox(lib, root, figure, 3.05, 2.15, 0.68, 0.58, 0.62, 0.045, 0.2);
    addBox(lib, root, figure, 2.85, 1.82, 0.68, 0.98, 0.38, 0.045, 0.2);
    addBox(lib, root, ink, 3.55, 2.4, 0.66, 0.7, 0.07, 0.04, 0.15);
    addBox(lib, root, ink, 2.95, 1.8, 0.66, 0.08, 0.4, 0.04, 0.12);
    addBox(lib, root, ink, 3.65, 1.8, 0.66, 0.08, 0.4, 0.04, 0.12);

    slope(lib, root, timber, 1.05, 0.12, 0.1, 0.12, 2.35, 2.55, 0.95);
    addBox(lib, root, timber, 5.7, 1.7, 0.96, 0.1, 0.1, 1.15, 0.25);

    return root;
  },
};
