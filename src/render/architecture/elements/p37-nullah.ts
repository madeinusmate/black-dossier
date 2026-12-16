import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p37-nullah',
  name: 'Nullah',
  place: 'Hong Kong harbour',
  footprint: { w: 20, d: 26 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p37-nullah';

    const concrete = lib.standard('concrete', { tint: '#c8c3b8', roughness: 0.94 });
    const stained = lib.standard('concrete', { tint: '#7a756c', roughness: 0.96 });
    const slick = lib.color('#5c615c', { roughness: 0.72 });
    const weed = lib.color('#4d6a34', { roughness: 0.9 });
    const weedDry = lib.color('#6a7040', { roughness: 0.9 });
    const plaster = lib.standard('plaster', { tint: '#d9d0c2', roughness: 0.92 });
    const plasterB = lib.standard('plaster', { tint: '#c4b8a4', roughness: 0.93 });
    const glass = lib.color('#2e363a', { roughness: 0.34, metalness: 0.14 });
    const timber = lib.standard('planks', { tint: '#6d4c32', roughness: 0.88 });
    const iron = lib.color('#2a2e30', { roughness: 0.42, metalness: 0.62 });
    const grime = lib.color('#3e4a44', { roughness: 0.9 });
    const waterMat = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#3e6a72' }));

    const walk = 1.48;
    const slabZ = 15.15;
    const slabD = 2.7;
    const innerL = 8.15;
    const innerR = 11.85;

    addBox(group, lib, 7.55, walk, 26, 0, 0, 0, concrete, 2.4);
    addBox(group, lib, 7.55, walk, 26, 12.45, 0, 0, concrete, 2.4);
    addBox(group, lib, 0.6, walk, 26, 7.55, 0, 0, stained, 1.6);
    addBox(group, lib, 0.6, walk, 26, innerR, 0, 0, stained, 1.6);
    addBox(group, lib, 0.6, 0.18, slabZ, 7.55, walk, 0, concrete, 1.2);
    addBox(group, lib, 0.6, 0.18, 26 - (slabZ + slabD), 7.55, walk, slabZ + slabD, concrete, 1.2);
    addBox(group, lib, 0.6, 0.18, slabZ, innerR, walk, 0, concrete, 1.2);
    addBox(group, lib, 0.6, 0.18, 26 - (slabZ + slabD), innerR, walk, slabZ + slabD, concrete, 1.2);

    addBox(group, lib, innerR - innerL, 0.12, 26, innerL, 0, 0, stained, 1.5);
    addBox(group, lib, 1.5, 0.04, 26, 9.25, 0.12, 0, slick, 1.2);
    addBox(group, lib, 0.05, 0.55, 26, innerL, 0.12, 0, grime, 1);
    addBox(group, lib, 0.05, 0.55, 26, innerR - 0.05, 0.12, 0, grime, 1);
    for (const x of [8.35, 11.45]) {
      for (const z of [1.2, 4.8, 9.4, 13.1, 19.6, 23.4]) {
        addBox(group, lib, 0.08, 0.7, 0.16, x, 0.2, z, stained, 0.3);
      }
    }

    addBox(group, lib, 5.3, 0.3, slabD, 7.35, walk - 0.28, slabZ, concrete, 1.4);
    addBox(group, lib, 5.1, 0.06, 0.12, 7.45, walk - 0.02, slabZ, stained, 0.4);
    addBox(group, lib, 5.1, 0.06, 0.12, 7.45, walk - 0.02, slabZ + slabD - 0.12, stained, 0.4);

    for (let i = 0; i < 8; i++) {
      addBox(group, lib, innerR - innerL - 0.2, 0.05, 0.06, innerL + 0.1, 0.28, 2.55 + i * 0.22, iron, 0.3);
    }
    for (const x of [8.7, 9.7, 10.7]) {
      addBox(group, lib, 0.06, 0.05, 1.7, x, 0.3, 2.5, iron, 0.3);
    }

    const clumps: Array<[number, number, number]> = [
      [8.22, 1.6, 0],
      [11.55, 3.4, 1],
      [8.18, 7.8, 0],
      [11.6, 10.2, 1],
      [8.25, 14.4, 0],
      [11.5, 18.8, 1],
      [8.2, 21.5, 0],
      [11.58, 24.2, 1],
    ];
    for (const [x, z, kind] of clumps) {
      const mat = kind === 0 ? weed : weedDry;
      addBox(group, lib, 0.1, 0.28, 0.08, x, 0.14, z, mat, 0.2);
      addBox(group, lib, 0.22, 0.08, 0.06, x - 0.06, 0.32, z, mat, 0.2);
    }

    addBox(group, lib, 7.05, 5.05, 21.4, 0.28, walk, 2.3, plaster, 1.6);
    addBox(group, lib, 7.0, 3.85, 18.6, 12.72, walk, 3.6, plasterB, 1.6);
    addBox(group, lib, 0.9, 2.05, 0.08, 3.1, walk, 23.7, timber, 0.5);
    addBox(group, lib, 0.85, 1.9, 0.08, 14.4, walk, 22.2, timber, 0.5);
    addBox(group, lib, 0.07, 1.25, 1.1, 7.33, 3.15, 8.2, timber, 0.4);
    addBox(group, lib, 0.05, 1.0, 0.86, 7.37, 3.27, 8.32, glass, 0.3);
    addBox(group, lib, 0.07, 1.15, 0.95, 7.33, 4.45, 14.6, timber, 0.4);
    addBox(group, lib, 0.05, 0.9, 0.72, 7.37, 4.57, 14.71, glass, 0.3);
    addBox(group, lib, 0.07, 1.15, 1.0, 12.65, 3.05, 9.1, timber, 0.4);
    addBox(group, lib, 0.05, 0.9, 0.78, 12.63, 3.17, 9.21, glass, 0.3);
    addBox(group, lib, 0.07, 1.05, 0.9, 12.65, 3.35, 15.4, timber, 0.4);
    addBox(group, lib, 0.05, 0.82, 0.68, 12.63, 3.46, 15.51, glass, 0.3);
    addBox(group, lib, 1.05, 1.2, 0.07, 2.15, 3.2, 23.7, timber, 0.4);
    addBox(group, lib, 0.82, 0.96, 0.05, 2.26, 3.32, 23.74, glass, 0.3);
    addBox(group, lib, 1.0, 1.1, 0.07, 15.3, 3.05, 22.2, timber, 0.4);
    addBox(group, lib, 0.78, 0.86, 0.05, 15.41, 3.17, 22.24, glass, 0.3);
    addBox(group, lib, 0.45, 1.6, 0.08, 7.05, walk + 0.2, 12.4, stained, 0.4);
    addBox(group, lib, 0.08, 2.4, 0.1, 12.55, walk, 8.2, lib.color('#6a7074', { roughness: 0.6, metalness: 0.3 }));

    const water = new THREE.Mesh(lib.track(worldUvPlane(3.45, 25.7, 1.8)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(10, 0.24, 12.95);
    group.add(water);

    return group;
  },
};
