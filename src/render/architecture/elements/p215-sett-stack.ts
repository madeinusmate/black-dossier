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
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p215-sett-stack',
  name: 'Sett stack',
  place: 'East Berlin',
  footprint: { w: 3.2, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const street = lib.standard('cobble', { tint: '#8a8680', roughness: 0.97 });
    const granA = lib.standard('rock', { tint: '#b7b2a8', roughness: 0.9 });
    const granB = lib.standard('rock', { tint: '#8e8a84', roughness: 0.92 });
    const chip = lib.standard('rock', { tint: '#d4cfc4', roughness: 0.88 });
    const sand = lib.color('#c2b48a', { roughness: 0.98 });
    const wood = lib.standard('planks', { tint: '#6a5340', roughness: 0.88 });
    const iron = lib.color('#3a3e42', { roughness: 0.4, metalness: 0.65 });
    const string = lib.color('#e8e2d4', { roughness: 0.7 });

    addBox(lib, group, street, 0.08, 0, 0.08, 3.0, 0.05, 2.4, 0.7);
    addBox(lib, group, sand, 0.55, 0.05, 0.55, 1.35, 0.04, 1.15, 0.4);

    const sw = 0.22;
    const sd = 0.14;
    const sh = 0.1;
    for (let layer = 0; layer < 8; layer++) {
      const y = 0.09 + layer * sh;
      for (let col = 0; col < 5; col++) {
        for (let row = 0; row < 6; row++) {
          const chipped = layer === 7 && col === 4 && row === 2;
          const mat = chipped ? chip : (layer + col + row) % 3 === 0 ? granB : granA;
          const jog = layer % 2 === 0 ? 0 : 0.04;
          addBox(lib, group, mat, 0.7 + col * sw + jog, y, 0.7 + row * sd, sw - 0.02, sh - 0.012, sd - 0.015, 0.2);
        }
      }
    }

    addBox(lib, group, wood, 2.15, 0.06, 0.85, 0.08, 0.95, 0.08, 0.15);
    addBox(lib, group, iron, 2.05, 0.95, 0.78, 0.28, 0.04, 0.16, 0.12);
    addBox(lib, group, wood, 2.28, 0.35, 1.55, 0.55, 0.04, 0.1, 0.15);
    addBox(lib, group, string, 0.65, 0.9, 0.62, 1.25, 0.012, 0.012, 0.08);
    addBox(lib, group, string, 0.65, 0.15, 0.62, 0.015, 0.76, 0.012, 0.08);
    addBox(lib, group, sand, 2.05, 0.05, 1.7, 0.4, 0.03, 0.35, 0.2);

    return group;
  },
};
