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
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p201-sector-sign',
  name: 'Sector sign',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 5.2, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#918c84', roughness: 0.97 });
    const court = lib.standard('cobble', { tint: '#6a6660', roughness: 0.98 });
    const plaster = lib.standard('plaster', { tint: '#c4b6a2', roughness: 0.96 });
    const board = lib.color('#f4f1ea', { roughness: 0.72 });
    const ink = lib.color('#161616', { roughness: 0.65 });
    const chip = lib.standard('planks', { tint: '#c4b496', roughness: 0.9 });
    const post = lib.standard('planks', { tint: '#6a5848', roughness: 0.88 });
    const wire = lib.color('#8a9094', { roughness: 0.35, metalness: 0.7 });
    const rail = lib.color('#c5c8cc', { roughness: 0.28, metalness: 0.84 });

    addBox(lib, group, sett, 0.1, 0, 1.7, 5.0, 0.07, 2.55, 0.9);
    addBox(lib, group, court, 1.6, 0.02, 0.1, 1.7, 0.06, 1.65, 0.7);
    addBox(lib, group, plaster, 0.1, 0, 0.1, 0.4, 3.2, 1.5, 1);
    addBox(lib, group, rail, 0.2, 0.07, 2.55, 4.8, 0.06, 0.07, 0.2);
    addBox(lib, group, rail, 0.2, 0.07, 3.45, 4.8, 0.06, 0.07, 0.2);

    addBox(lib, group, post, 3.35, 0.08, 1.85, 0.12, 2.15, 0.12, 0.2);
    addBox(lib, group, board, 2.55, 1.55, 1.72, 1.15, 0.72, 0.05, 0.3);
    addBox(lib, group, chip, 3.35, 1.85, 1.7, 0.12, 0.1, 0.04, 0.1);
    const letters = [2.68, 2.88, 3.08, 3.32];
    const widths = [0.12, 0.1, 0.14, 0.16];
    for (let i = 0; i < letters.length; i++) {
      addBox(lib, group, ink, letters[i]!, 1.85, 1.68, widths[i]!, 0.22, 0.015, 0.1);
    }
    addBox(lib, group, ink, 2.75, 1.68, 1.66, 0.55, 0.035, 0.012, 0.08);
    addBox(lib, group, ink, 3.55, 1.78, 1.66, 0.22, 0.05, 0.02, 0.08);
    addBox(lib, group, ink, 3.7, 1.84, 1.64, 0.12, 0.05, 0.02, 0.08);
    addBox(lib, group, wire, 3.15, 2.15, 1.78, 0.02, 0.12, 0.02, 0.08);
    addBox(lib, group, wire, 3.62, 2.15, 1.78, 0.02, 0.12, 0.02, 0.08);

    return group;
  },
};
