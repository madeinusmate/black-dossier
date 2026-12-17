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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

const addPole = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  length: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, length, 8)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.z = Math.PI / 2;
  mesh.castShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p553-stretcher',
  name: 'Stretcher',
  place: 'Panmunjom',
  footprint: { w: 3.4, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#6a4c34', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#7a5a3c', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#4a3424', roughness: 0.92 });
    const canvas = lib.color('#6d7346', { roughness: 0.9 });
    const canvasDark = lib.color('#545a34', { roughness: 0.92 });
    const blanket = lib.color('#5e6840', { roughness: 0.94 });
    const grip = lib.color('#2a241c', { roughness: 0.8 });

    addBox(lib, group, mud, 0.15, 0, 0.2, 3.1, 0.03, 1.4, 0.6);

    addPole(lib, group, timber, 1.7, 0.7, 0.5, 0.028, 2.95);
    addPole(lib, group, timber, 1.7, 0.7, 1.25, 0.028, 2.95);
    addPole(lib, group, grip, 0.38, 0.7, 0.5, 0.032, 0.18);
    addPole(lib, group, grip, 0.38, 0.7, 1.25, 0.032, 0.18);
    addPole(lib, group, grip, 3.02, 0.7, 0.5, 0.032, 0.18);
    addPole(lib, group, grip, 3.02, 0.7, 1.25, 0.032, 0.18);

    addBox(lib, group, canvas, 0.68, 0.685, 0.54, 2.05, 0.018, 0.67, 0.35);
    addBox(lib, group, canvasDark, 1.15, 0.67, 0.62, 1.1, 0.016, 0.5, 0.3);
    addBox(lib, group, timberDark, 0.82, 0.655, 0.52, 0.045, 0.04, 0.71, 0.15);
    addBox(lib, group, timberDark, 2.5, 0.655, 0.52, 0.045, 0.04, 0.71, 0.15);

    for (const x of [0.9, 2.4]) {
      addBox(lib, group, timber, x, 0.03, 0.36, 0.06, 0.62, 0.06, 0.2);
      addBox(lib, group, timber, x, 0.03, 1.32, 0.06, 0.62, 0.06, 0.2);
      addBox(lib, group, timberDark, x - 0.03, 0.64, 0.36, 0.12, 0.04, 1.02, 0.2);
    }

    addBox(lib, group, blanket, 2.12, 0.705, 0.62, 0.42, 0.028, 0.4, 0.25);
    addBox(lib, group, blanket, 2.18, 0.733, 0.66, 0.32, 0.022, 0.32, 0.2);
    addBox(lib, group, canvasDark, 2.26, 0.755, 0.7, 0.2, 0.016, 0.22, 0.15);

    return group;
  },
};
