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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p385-white-crossing-line',
  name: 'White crossing line',
  place: 'Bornholmer',
  footprint: { w: 8.2, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.standard('concrete', { tint: '#1c1e22', roughness: 0.97, grayscale: true });
    const crack = lib.color('#121416', { roughness: 0.98 });
    const white = lib.color('#f4f1ea', { roughness: 0.58 });
    const worn = lib.color('#3a3c40', { roughness: 0.94 });
    const scuff = lib.color('#6a6862', { roughness: 0.9 });

    const road = new THREE.Mesh(lib.track(worldUvPlane(7.85, 5.25, 1.5)), asphalt);
    road.rotation.x = -Math.PI / 2;
    road.position.set(4.1, 0.008, 2.8);
    group.add(road);

    addBox(lib, group, white, 2.45, 0.02, 0.35, 3.25, 0.04, 4.9, 0.35);
    addBox(lib, group, white, 2.45, 0.055, 0.35, 0.22, 0.02, 4.9, 0.25);
    addBox(lib, group, white, 5.48, 0.055, 0.35, 0.22, 0.02, 4.9, 0.25);

    const wear: Array<[number, number, number]> = [
      [3.4, 0.55, 0.7],
      [3.55, 1.5, 0.85],
      [3.35, 2.55, 1.1],
      [3.6, 3.8, 0.75],
      [3.4, 4.6, 0.5],
    ];
    for (const [x, z, d] of wear) {
      addBox(lib, group, worn, x, 0.06, z, 1.25, 0.02, d, 0.3);
    }
    addBox(lib, group, scuff, 3.7, 0.075, 1.1, 0.7, 0.02, 3.2, 0.25);
    addBox(lib, group, worn, 3.9, 0.07, 2.2, 0.4, 0.025, 0.55, 0.2);
    addBox(lib, group, asphalt, 4.15, 0.065, 3.15, 0.35, 0.02, 0.4, 0.2);

    addBox(lib, group, crack, 0.4, 0.02, 1.1, 1.6, 0.02, 0.04, 0.15);
    addBox(lib, group, crack, 6.1, 0.02, 0.8, 0.04, 0.02, 2.4, 0.15);
    addBox(lib, group, crack, 1.2, 0.02, 4.4, 2.8, 0.02, 0.035, 0.15);
    addBox(lib, group, crack, 5.9, 0.02, 3.6, 1.7, 0.02, 0.04, 0.15);

    return group;
  },
};
