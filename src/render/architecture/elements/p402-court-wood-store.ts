import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p402-court-wood-store',
  name: 'Court wood store',
  place: 'Vienna canal',
  footprint: { w: 6.2, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p402-court-wood-store';
    const court = lib.standard('cobble', { tint: '#9a948a', roughness: 0.96 });
    const bark = lib.standard('planks', { tint: '#5a4030', roughness: 0.95 });
    const split = lib.standard('planks', { tint: '#e2d0b0', roughness: 0.86 });
    const splitDark = lib.standard('planks', { tint: '#c4a878', roughness: 0.84 });
    const tarp = lib.color('#2a2e32', { roughness: 0.88 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.55 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.84 });
    const handle = lib.standard('planks', { tint: '#8a6844', roughness: 0.8 });

    put(group, lib, court, 0.2, 0, 0.2, 5.8, 0.06, 5.0, 0.7);
    put(group, lib, timber, 0.35, 2.15, 0.35, 4.6, 0.12, 1.7, 0.6);
    put(group, lib, timber, 0.4, 1.15, 0.45, 0.12, 1.05, 0.12, 0.3);
    put(group, lib, timber, 4.7, 1.15, 0.45, 0.12, 1.05, 0.12, 0.3);
    put(group, lib, iron, 0.45, 2.27, 1.95, 4.4, 0.04, 0.04, 0.2);
    for (let i = 0; i < 8; i++) {
      put(group, lib, iron, 0.7 + i * 0.5, 2.27, 0.5, 0.03, 0.45, 0.03, 0.15);
    }

    for (let row = 0; row < 8; row++) {
      const y = 0.08 + row * 0.16;
      const inset = (row % 2) * 0.08;
      for (let i = 0; i < 7; i++) {
        const mat = (row + i) % 3 === 0 ? splitDark : split;
        put(group, lib, mat, 0.55 + inset + i * 0.42, y, 0.55, 0.36, 0.14, 1.15, 0.4);
      }
    }
    put(group, lib, tarp, 0.4, 1.28, 0.4, 3.5, 0.06, 1.45, 0.5);
    put(group, lib, tarp, 3.5, 1.15, 0.55, 0.55, 0.2, 1.2, 0.4);

    put(group, lib, iron, 4.55, 0.08, 2.55, 0.04, 0.28, 0.16, 0.2);
    put(group, lib, handle, 4.7, 0.28, 2.58, 0.42, 0.05, 0.08, 0.2);
    for (let i = 0; i < 14; i++) {
      put(group, lib, bark, 0.5 + (i % 7) * 0.35, 0.06, 2.3 + Math.floor(i / 7) * 0.45, 0.22, 0.03, 0.12, 0.2);
    }

    return group;
  },
};
