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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p547-four-poles',
  name: 'Four poles',
  place: 'Panmunjom',
  footprint: { w: 11.6, d: 3.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const gravel = lib.standard('rock', { tint: '#e0d8cc', roughness: 0.97 });
    const concrete = lib.standard('concrete', { tint: '#c8c4ba', roughness: 0.92 });
    const concreteDark = lib.standard('concrete', { tint: '#a7a39b', roughness: 0.94 });
    const white = lib.color('#f7f5f0', { roughness: 0.55 });
    const rope = lib.color('#d9d3c4', { roughness: 0.8 });
    const steel = lib.color('#8a8e92', { roughness: 0.4, metalness: 0.6 });
    const cloths = [
      lib.color('#f4f0e4', { roughness: 0.86 }),
      lib.color('#8eabbe', { roughness: 0.84 }),
      lib.color('#6d7344', { roughness: 0.88 }),
      lib.color('#d7dbdf', { roughness: 0.82 }),
    ];
    const hoists = [
      lib.color('#c4b49a', { roughness: 0.84 }),
      lib.color('#3e5e78', { roughness: 0.8 }),
      lib.color('#3e4428', { roughness: 0.86 }),
      lib.color('#8e949c', { roughness: 0.78 }),
    ];
    const ballGeo = lib.track(new THREE.SphereGeometry(0.055, 10, 8));

    addBox(lib, group, gravel, 0.4, 0, 0.35, 10.8, 0.05, 3.0, 0.75);

    const raisePole = (x: number, cloth: THREE.Material, hoist: THREE.Material, droop: number): void => {
      addBox(lib, group, concrete, x - 0.3, 0.05, 1.2, 0.6, 0.14, 0.6, 0.35);
      addBox(lib, group, concreteDark, x - 0.22, 0.19, 1.28, 0.44, 0.05, 0.44, 0.3);
      addCyl(lib, group, white, x, 2.715, 1.5, 0.042, 4.95, 10);
      const ball = new THREE.Mesh(ballGeo, white);
      ball.position.set(x, 5.24, 1.5);
      ball.castShadow = true;
      group.add(ball);
      addBox(lib, group, rope, x + 0.045, 1.15, 1.54, 0.012, 3.9, 0.012, 0.1);
      addBox(lib, group, steel, x + 0.02, 1.22, 1.46, 0.08, 0.025, 0.045, 0.08);
      addBox(lib, group, steel, x + 0.035, 1.28, 1.45, 0.025, 0.08, 0.03, 0.08);
      addBox(lib, group, hoist, x - 0.016, 4.28, 1.6, 0.03, 0.74, 0.07, 0.12);
      addBox(lib, group, cloth, x - 0.012, 4.3, 1.66, 0.022, 0.7, 0.62, 0.25);
      addBox(lib, group, cloth, x - 0.01, 4.14 - droop, 2.24, 0.018, 0.56, 0.5, 0.25);
    };

    const poles = [1.5, 4.15, 6.8, 9.45];
    const droops = [0, 0.06, 0.12, 0.04];
    for (let i = 0; i < poles.length; i++) {
      const x = poles[i]!;
      const cloth = cloths[i]!;
      const hoist = hoists[i]!;
      raisePole(x, cloth, hoist, droops[i]!);
    }

    return group;
  },
};
