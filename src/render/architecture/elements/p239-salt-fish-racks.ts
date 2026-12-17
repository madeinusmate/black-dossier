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
  id: 'p239-salt-fish-racks',
  name: 'Salt-fish racks',
  place: 'Hong Kong harbour',
  footprint: { w: 5.4, d: 2.3 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3e4744', roughness: 0.68, metalness: 0.06 });
    const bamboo = lib.standard('planks', { tint: '#c9a45c', roughness: 0.84 });
    const board = lib.standard('planks', { tint: '#b9925a', roughness: 0.88 });
    const fish = lib.color('#efe4d0', { roughness: 0.78 });
    const salt = lib.color('#f7f4ee', { roughness: 0.95 });
    const rust = lib.standard('brick', { tint: '#8a4e34', roughness: 0.8, metalness: 0.2 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(5.15, 2.05, 0.7)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(2.7, 0.01, 1.15);
    group.add(pad);
    addBox(lib, group, wet, 0.4, 0.012, 0.45, 4.5, 0.012, 1.35, 0.5);

    const postX = [0.55, 2.6, 4.65];
    for (const x of postX) {
      addBox(lib, group, bamboo, x, 0, 0.5, 0.07, 1.72, 0.07, 0.15);
      addBox(lib, group, bamboo, x, 0, 1.4, 0.07, 1.72, 0.07, 0.15);
    }
    addBox(lib, group, bamboo, 0.5, 1.02, 0.52, 4.2, 0.045, 0.05, 0.2);
    addBox(lib, group, bamboo, 0.5, 1.02, 1.42, 4.2, 0.045, 0.05, 0.2);
    addBox(lib, group, bamboo, 0.5, 1.48, 0.52, 4.2, 0.04, 0.05, 0.2);
    addBox(lib, group, bamboo, 0.5, 1.48, 1.42, 4.2, 0.04, 0.05, 0.2);
    addBox(lib, group, board, 0.55, 1.0, 0.62, 4.1, 0.025, 0.72, 0.35);
    addBox(lib, group, board, 0.55, 1.46, 0.62, 4.1, 0.022, 0.72, 0.35);

    for (let i = 0; i < 8; i++) {
      const x = 0.7 + i * 0.48;
      const skew = (i % 3) * 0.015;
      addBox(lib, group, fish, x, 1.025, 0.7 + skew, 0.36, 0.018, 0.09, 0.12);
      addBox(lib, group, fish, x + 0.02, 1.025, 0.84, 0.32, 0.016, 0.08, 0.12);
      if (i % 2 === 0) {
        addBox(lib, group, fish, x + 0.04, 1.482, 0.74, 0.3, 0.016, 0.08, 0.1);
        addBox(lib, group, fish, x + 0.06, 1.482, 0.88, 0.28, 0.014, 0.075, 0.1);
      }
    }

    const flakes: Array<[number, number]> = [[0.9, 0.68], [1.6, 1.05], [2.3, 0.75], [3.1, 1.12], [3.8, 0.7], [4.3, 0.98], [2.0, 1.2], [3.4, 0.85]];
    for (const [x, z] of flakes) addBox(lib, group, salt, x, 1.026, z, 0.08, 0.008, 0.05, 0.06);
    addBox(lib, group, salt, 1.4, 1.484, 0.8, 0.14, 0.008, 0.08, 0.06);
    addBox(lib, group, salt, 3.2, 1.484, 0.95, 0.1, 0.008, 0.06, 0.06);
    addBox(lib, group, rust, 4.7, 0, 0.85, 0.28, 0.16, 0.22, 0.15);
    addBox(lib, group, salt, 4.75, 0.16, 0.9, 0.18, 0.02, 0.12, 0.08);

    return group;
  },
};
