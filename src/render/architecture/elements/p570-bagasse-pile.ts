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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addLump = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  sy: number,
  sx = 1,
  sz = 1,
): void => {
  const lump = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 10, 8)), mat);
  lump.scale.set(sx, sy, sz);
  lump.position.set(x, y, z);
  group.add(lump);
};

export const element: ArchitectureElement = {
  id: 'p570-bagasse-pile',
  name: 'Bagasse pile',
  place: 'Cuba cane',
  footprint: { w: 10, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const path = lib.color('#3a2a22', { roughness: 0.96 });
    const pathEdge = lib.color('#5a3a2a', { roughness: 0.95 });
    const fiber = lib.color('#e6d7a8', { roughness: 0.96 });
    const fiberPale = lib.color('#f3e6c2', { roughness: 0.94 });
    const fiberDeep = lib.color('#cbb98a', { roughness: 0.97 });
    const dust = lib.color('#efe6d2', { roughness: 0.9 });

    addBox(lib, group, earth, 0.15, 0, 0.15, 9.7, 0.05, 7.7, 1.4);
    addBox(lib, group, path, 0.3, 0.05, 0.4, 3.6, 0.04, 1.15, 0.8);
    addBox(lib, group, path, 3.2, 0.055, 1.05, 2.4, 0.035, 1.45, 0.7);
    addBox(lib, group, pathEdge, 0.45, 0.07, 0.55, 2.8, 0.015, 0.35, 0.4);

    addLump(lib, group, fiber, 6.15, 1.32, 4.35, 2.15, 0.58, 1.12, 1);
    addLump(lib, group, fiberPale, 7.15, 1.85, 4.7, 1.45, 0.66, 1.05, 0.95);
    addLump(lib, group, fiberDeep, 5.15, 1.55, 3.7, 1.35, 0.7, 1.1, 1.05);
    addLump(lib, group, fiber, 6.55, 2.15, 3.85, 1.15, 0.62, 1, 1.1);
    addLump(lib, group, fiberPale, 5.7, 2.05, 4.85, 1.05, 0.68);

    const shreds: Array<[number, number, number, number, number]> = [
      [4.3, 1.15, 3.4, 0.7, 0.4],
      [7.8, 1.4, 5.3, 0.55, -0.5],
      [6.9, 2.35, 4.15, 0.5, 0.8],
      [5.2, 1.9, 4.55, 0.48, -0.2],
      [7.3, 1.05, 3.6, 0.6, 0.3],
      [4.8, 0.7, 4.6, 0.45, 1.1],
    ];
    for (const [x, y, z, len, tilt] of shreds) {
      const bit = new THREE.Mesh(lib.track(worldUvBox(len, 0.03, 0.08, 0.2)), fiberDeep);
      bit.position.set(x, y, z);
      bit.rotation.z = tilt;
      bit.rotation.y = tilt * 0.6;
      group.add(bit);
    }

    const motes: Array<[number, number]> = [
      [0.8, 0.7],
      [1.5, 1.05],
      [2.3, 0.6],
      [3.1, 1.2],
      [3.8, 1.55],
      [4.4, 1.9],
      [1.1, 1.25],
      [2.6, 0.95],
    ];
    for (const [x, z] of motes) {
      addBox(lib, group, dust, x, 0.09, z, 0.1, 0.015, 0.08, 0.1);
    }

    return group;
  },
};
