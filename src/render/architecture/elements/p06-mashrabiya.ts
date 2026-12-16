import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 7.4;
const D = 2.55;

export const element: ArchitectureElement = {
  id: 'p06-mashrabiya',
  name: 'Mashrabiya oriel',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const dirt = lib.color('#7a8072', { roughness: 0.97 });
    const dark = lib.color('#241c18', { roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6a4630', roughness: 0.8 });
    const lattice = lib.color('#3a2a20', { roughness: 0.72 });
    const lane = lib.standard('cobble', { tint: '#d9d0c0', roughness: 0.95 });

    const wallT = 0.52;
    const x0 = 2.55;
    const x1 = 4.55;
    const z0 = wallT;
    const z1 = wallT + 0.9;
    const y0 = 3.22;
    const y1 = 5.72;

    addBox(group, lib, dirt, 0, 0, 0, W, 0.4, wallT);
    addBox(group, lib, lime, 0, 0.4, 0, W, y0 - 0.4, wallT);
    addBox(group, lib, lime, 0, y0, 0, x0 + 0.08, y1 - y0, wallT);
    addBox(group, lib, lime, x1 - 0.08, y0, 0, W - (x1 - 0.08), y1 - y0, wallT);
    addBox(group, lib, lime, 0, y1, 0, W, 0.9, wallT);
    addBox(group, lib, dark, x0 + 0.12, y0 + 0.12, 0.06, x1 - x0 - 0.24, y1 - y0 - 0.24, 0.22);

    addBox(group, lib, lane, 0, 0.02, wallT, W, 0.06, D - wallT, 1.1);

    addBox(group, lib, timber, x0, y0, z0, x1 - x0, 0.1, z1 - z0, 0.55);
    addBox(group, lib, timber, x0 - 0.06, y1 - 0.08, z0 - 0.02, x1 - x0 + 0.12, 0.12, z1 - z0 + 0.08, 0.55);
    addBox(group, lib, timber, x0, y0, z0, 0.08, y1 - y0, 0.08, 0.4);
    addBox(group, lib, timber, x1 - 0.08, y0, z0, 0.08, y1 - y0, 0.08, 0.4);
    addBox(group, lib, timber, x0, y0, z1 - 0.08, 0.08, y1 - y0, 0.08, 0.4);
    addBox(group, lib, timber, x1 - 0.08, y0, z1 - 0.08, 0.08, y1 - y0, 0.08, 0.4);

    const spindle = (x: number, y: number, z: number, h: number, alongZ: boolean): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.024, h, 6)), lattice);
      mesh.position.set(x, y + h / 2, z);
      if (alongZ) mesh.rotation.x = Math.PI / 2;
      group.add(mesh);
    };

    const faceH = y1 - y0 - 0.28;
    const faceY = y0 + 0.16;
    addBox(group, lib, dark, x0 + 0.14, faceY, z1 - 0.14, x1 - x0 - 0.28, faceH, 0.04);
    for (let i = 0; i <= 18; i++) {
      const x = x0 + 0.12 + (i * (x1 - x0 - 0.24)) / 18;
      spindle(x, faceY, z1 - 0.05, faceH, false);
    }
    for (let i = 0; i <= 20; i++) {
      const y = faceY + (i * faceH) / 20;
      addBox(group, lib, lattice, x0 + 0.1, y, z1 - 0.07, x1 - x0 - 0.2, 0.04, 0.045, 0.3);
    }
    for (const x of [x0 + 0.05, x1 - 0.05]) {
      for (let i = 0; i <= 8; i++) {
        const z = z0 + 0.12 + (i * (z1 - z0 - 0.24)) / 8;
        spindle(x, faceY, z, faceH, false);
      }
      for (let i = 0; i <= 16; i++) {
        const y = faceY + (i * faceH) / 16;
        addBox(group, lib, lattice, x - 0.045, y, z0 + 0.1, 0.04, 0.036, z1 - z0 - 0.2, 0.3);
      }
    }

    for (const bx of [x0 + 0.25, (x0 + x1) / 2, x1 - 0.4]) {
      addBox(group, lib, timber, bx, y0 - 0.28, z0 + 0.05, 0.12, 0.16, 0.28, 0.35);
      addBox(group, lib, timber, bx, y0 - 0.16, z0 + 0.22, 0.12, 0.14, 0.32, 0.35);
      addBox(group, lib, timber, bx, y0 - 0.06, z0 + 0.42, 0.1, 0.1, 0.32, 0.35);
    }

    return group;
  },
};
