import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const hash = (x: number, y: number): number => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p190-pocked-plaster',
  name: 'Pocked plaster',
  place: 'East Berlin',
  footprint: { w: 5.2, d: 0.55 },
  build: (lib) => {
    const group = new THREE.Group();
    const brick = lib.standard('brick', { tint: '#9a4638', roughness: 0.93 });
    const plaster = lib.standard('plaster', { tint: '#d5cbb8', roughness: 0.95 });
    const patchA = lib.standard('plaster', { tint: '#efe8da', roughness: 0.9 });
    const patchB = lib.standard('plaster', { tint: '#c8bfae', roughness: 0.94 });
    const chip = lib.color('#e7dfd0', { roughness: 0.88 });

    addBox(lib, group, brick, 0.06, 0, 0.04, 5.05, 3.6, 0.22, 0.7);

    const pits: Array<[number, number]> = [];
    for (let i = 0; i < 28; i++) {
      const px = 0.25 + hash(i, 2) * 4.6;
      const py = 0.3 + hash(i, 9) * 3.05;
      pits.push([px, py]);
    }
    const inPit = (x: number, y: number): boolean => {
      for (const [px, py] of pits) {
        if (Math.abs(x - px) < 0.11 && Math.abs(y - py) < 0.09) return true;
      }
      return false;
    };

    const cell = 0.22;
    for (let x = 0.12; x < 5.0; x += cell) {
      for (let y = 0.08; y < 3.5; y += cell) {
        if (inPit(x, y)) continue;
        addBox(lib, group, plaster, x, y, 0.24, cell - 0.02, cell - 0.02, 0.08, 0.4);
      }
    }

    for (const [px, py] of pits) {
      const deep = hash(px, py) > 0.55;
      if (deep) {
        addBox(lib, group, brick, px - 0.04, py - 0.03, 0.22, 0.16, 0.12, 0.04, 0.2);
      }
      addBox(lib, group, chip, px + 0.06, py - 0.08, 0.28, 0.05, 0.03, 0.03, 0.1);
    }

    addBox(lib, group, patchA, 0.7, 2.15, 0.32, 0.55, 0.38, 0.05, 0.3);
    addBox(lib, group, patchB, 3.15, 0.85, 0.32, 0.42, 0.48, 0.045, 0.3);
    addBox(lib, group, patchA, 2.1, 1.35, 0.31, 0.28, 0.22, 0.04, 0.25);

    finishWall(group, lib, 'sandstone', 0.06, 0.04, 5.05, 3.6, 0.22);
    return group;
  },
};
