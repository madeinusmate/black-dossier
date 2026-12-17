import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p233-chopping-block',
  name: 'Chopping block',
  place: 'Hong Kong harbour',
  footprint: { w: 3.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5e6562', roughness: 0.97 });
    const wet = lib.standard('concrete', { tint: '#3a4440', roughness: 0.55, metalness: 0.08 });
    const wood = lib.standard('planks', { tint: '#a37848', roughness: 0.82 });
    const end = lib.standard('planks', { tint: '#c4a06a', roughness: 0.74 });
    const rust = lib.standard('brick', { tint: '#8d4c32', roughness: 0.7, metalness: 0.4 });
    const steel = lib.color('#c5c8c6', { roughness: 0.28, metalness: 0.82 });
    const handle = lib.standard('planks', { tint: '#6b442c', roughness: 0.8 });
    const dust = lib.color('#e2d2a4', { roughness: 0.95 });
    const dark = lib.color('#2a241c', { roughness: 0.9 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(3.2, 2.4, 0.7)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.7, 0.01, 1.3);
    group.add(pad);

    const block = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.38, 0.8, 18)), wood);
    block.position.set(1.15, 0.52, 1.2);
    group.add(block);
    const top = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.37, 0.37, 0.04, 18)), end);
    top.position.set(1.15, 0.92, 1.2);
    group.add(top);
    addBox(lib, group, dark, 1.15, 0.9, 1.175, 0.38, 0.035, 0.05, 0.12);
    addBox(lib, group, dark, 0.95, 0.925, 1.05, 0.16, 0.012, 0.012, 0.08);
    addBox(lib, group, dark, 1.05, 0.925, 1.28, 0.22, 0.01, 0.012, 0.08);

    const blade = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.11, 0.012, 0.08)), steel);
    blade.position.set(0.98, 1.02, 1.05);
    blade.rotation.z = -0.35;
    group.add(blade);
    const grip = new THREE.Mesh(lib.track(worldUvBox(0.045, 0.12, 0.028, 0.08)), handle);
    grip.position.set(0.9, 1.1, 1.05);
    grip.rotation.z = -0.35;
    group.add(grip);
    addBox(lib, group, rust, 0.86, 1.12, 1.04, 0.03, 0.02, 0.03, 0.08);

    addBox(lib, group, concrete, 1.52, 0.02, 1.08, 1.55, 0.07, 0.06, 0.2);
    addBox(lib, group, concrete, 1.52, 0.02, 1.28, 1.55, 0.07, 0.06, 0.2);
    addBox(lib, group, wet, 1.54, 0.03, 1.15, 1.5, 0.045, 0.12, 0.15);
    addBox(lib, group, rust, 2.85, 0, 1.02, 0.28, 0.06, 0.32, 0.15);

    const piles: Array<[number, number, number, number]> = [
      [0.72, 0.95, 0.16, 0.1],
      [0.86, 1.48, 0.22, 0.08],
      [1.4, 0.78, 0.14, 0.12],
      [1.55, 1.55, 0.18, 0.09],
      [1.7, 1.05, 0.1, 0.07],
      [0.62, 1.22, 0.12, 0.06],
    ];
    for (const [x, z, w, d] of piles) addBox(lib, group, dust, x, 0.015, z, w, 0.02, d, 0.08);

    return group;
  },
};
