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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p218-butcher-tiles',
  name: 'Butcher tiles',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.4, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#6e6a62', roughness: 0.98 });
    const muck = lib.color('#3a342c', { roughness: 0.96 });
    const tile = lib.color('#f4f6f4', { roughness: 0.35, metalness: 0.04 });
    const grout = lib.color('#c8ccc8', { roughness: 0.6 });
    const border = lib.color('#7a2424', { roughness: 0.4, metalness: 0.08 });
    const marble = lib.color('#e8e4dc', { roughness: 0.28, metalness: 0.06 });
    const sawdust = lib.color('#6a3a2a', { roughness: 0.95 });
    const hook = lib.color('#c8ccd0', { roughness: 0.25, metalness: 0.8 });
    const plaster = lib.standard('plaster', { tint: '#c4b6a2', roughness: 0.96 });
    const rail = lib.color('#d5d8dc', { roughness: 0.2, metalness: 0.85 });

    addBox(lib, group, sett, 0.08, 0, 0.08, 4.2, 0.06, 1.35, 0.7);
    addBox(lib, group, muck, 1.3, 0.06, 0.35, 1.6, 0.02, 0.7, 0.3);
    addBox(lib, group, plaster, 0.1, 0, 1.55, 1.15, 3.2, 0.4, 1);
    addBox(lib, group, plaster, 3.15, 0, 1.55, 1.1, 3.2, 0.4, 1);
    addBox(lib, group, plaster, 1.15, 2.55, 1.55, 2.05, 0.65, 0.4, 0.8);

    const placeTile = (x: number, y: number, z: number, w: number, h: number, d: number): void => {
      addBox(lib, group, tile, x, y, z, w, h, d, 0.25);
    };
    for (let i = 0; i < 6; i++) {
      placeTile(1.2, 0.15 + i * 0.38, 1.5, 0.08, 0.34, 1.55);
      placeTile(3.1, 0.15 + i * 0.38, 1.5, 0.08, 0.34, 1.55);
      addBox(lib, group, grout, 1.2, 0.48 + i * 0.38, 1.52, 0.09, 0.02, 1.5, 0.1);
    }
    for (let i = 0; i < 5; i++) {
      placeTile(1.35, 0.08, 1.55 + i * 0.32, 1.7, 0.08, 0.28);
    }
    addBox(lib, group, border, 1.18, 0.12, 1.48, 0.06, 2.3, 0.06, 0.15);
    addBox(lib, group, border, 3.14, 0.12, 1.48, 0.06, 2.3, 0.06, 0.15);
    addBox(lib, group, border, 1.22, 2.35, 1.48, 1.95, 0.08, 0.06, 0.15);
    addBox(lib, group, marble, 1.35, 0.1, 1.42, 1.7, 0.08, 0.18, 0.2);
    addBox(lib, group, sawdust, 1.5, 0.16, 1.7, 0.9, 0.03, 0.7, 0.25);
    addBox(lib, group, sawdust, 2.4, 0.08, 0.9, 0.4, 0.02, 0.25, 0.15);
    addBox(lib, group, rail, 1.4, 1.85, 1.58, 1.55, 0.03, 0.03, 0.1);
    addBox(lib, group, hook, 1.85, 1.55, 1.55, 0.04, 0.28, 0.04, 0.08);
    addBox(lib, group, hook, 1.82, 1.52, 1.52, 0.1, 0.04, 0.04, 0.08);
    addBox(lib, group, hook, 2.45, 1.58, 1.55, 0.04, 0.25, 0.04, 0.08);

    return group;
  },
};
