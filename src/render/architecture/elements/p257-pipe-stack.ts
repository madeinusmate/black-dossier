import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p257-pipe-stack',
  name: 'Pipe stack',
  place: 'Hong Kong harbour',
  front: '-z',
  footprint: { w: 1.75, d: 0.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c2baac', roughness: 0.9 });
    const concrete = lib.standard('concrete', { tint: '#555c58', roughness: 0.5, metalness: 0.06 });
    const zinc = lib.color('#c5ccc8', { roughness: 0.28, metalness: 0.78 });
    const zincDark = lib.color('#8e9692', { roughness: 0.34, metalness: 0.7 });
    const rust = lib.color('#8a4630', { roughness: 0.72, metalness: 0.35 });
    const rustDark = lib.color('#5c2e22', { roughness: 0.8, metalness: 0.28 });
    const stain = lib.color('#3a342c', { roughness: 0.4, metalness: 0.08 });
    const wet = lib.color('#2a3330', { roughness: 0.18, metalness: 0.2 });
    const cloth = lib.color('#3d5c78', { roughness: 0.9 });
    const bracket = lib.color('#9aa19c', { roughness: 0.4, metalness: 0.62 });

    addBox(lib, group, plaster, 0.05, 0, 0.52, 1.6, 4.25, 0.22, 0.55);
    addBox(lib, group, concrete, 0, 0, 0.15, 1.75, 0.04, 0.7, 0.4);

    const pipe = (x: number, z: number, r: number, h: number, mat: THREE.Material): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, h / 2 + 0.02, z);
      group.add(mesh);
    };
    pipe(0.38, 0.28, 0.045, 4.05, zinc);
    pipe(0.55, 0.22, 0.07, 4.12, rust);
    pipe(0.74, 0.32, 0.035, 3.7, zincDark);
    pipe(0.9, 0.2, 0.055, 4.08, zinc);
    pipe(1.08, 0.3, 0.08, 3.95, rustDark);
    pipe(1.28, 0.22, 0.04, 4.1, zinc);

    const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 8)), zincDark);
    collar.position.set(0.9, 2.35, 0.2);
    group.add(collar);
    const rag = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.022, 6, 10)), cloth);
    rag.rotation.x = Math.PI / 2;
    rag.position.set(0.9, 2.42, 0.2);
    group.add(rag);
    addBox(lib, group, cloth, 0.96, 2.22, 0.16, 0.08, 0.16, 0.05, 0.1);

    [1.15, 2.4, 3.45].forEach((y) => {
      addBox(lib, group, bracket, 0.28, y, 0.14, 1.12, 0.04, 0.28, 0.12);
      addBox(lib, group, bracket, 0.28, y - 0.02, 0.38, 0.08, 0.08, 0.18, 0.1);
      addBox(lib, group, bracket, 1.28, y - 0.02, 0.38, 0.08, 0.08, 0.18, 0.1);
    });

    addBox(lib, group, stain, 0.82, 1.15, 0.5, 0.16, 1.2, 0.02, 0.15);
    addBox(lib, group, stain, 0.74, 0.15, 0.5, 0.32, 1.05, 0.02, 0.2);
    addBox(lib, group, wet, 0.7, 0.04, 0.22, 0.4, 0.015, 0.28, 0.15);
    addBox(lib, group, rust, 0.52, 0.02, 0.16, 0.1, 0.35, 0.06, 0.1);

    return group;
  },
};
