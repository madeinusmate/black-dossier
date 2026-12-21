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
  tile = 0.4,
): void => {
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBeam = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02 || thick < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(thick, len, thick, 0.2)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p369-sector-board',
  name: 'Sector board',
  place: 'Bornholmer',
  front: '-z',
  footprint: { w: 6.2, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.color('#343638', { roughness: 0.94 });
    const concrete = lib.standard('concrete', { tint: '#8e8a84', roughness: 0.94 });
    const steel = lib.color('#9aa0a6', { roughness: 0.36, metalness: 0.7 });
    const board = lib.color('#f4f3ef', { roughness: 0.7 });
    const ink = lib.color('#141414', { roughness: 0.62 });

    addBox(lib, group, asphalt, 0, 0, 0, 6.2, 0.05, 2.6, 0.7);
    addBox(lib, group, concrete, 1.2, 0.04, 1.05, 0.4, 0.1, 0.4, 0.25);
    addBox(lib, group, concrete, 4.45, 0.04, 1.05, 0.4, 0.1, 0.4, 0.25);
    addBox(lib, group, steel, 1.32, 0.12, 1.07, 0.1, 3.0, 0.1, 0.2);
    addBox(lib, group, steel, 4.6, 0.12, 1.07, 0.1, 3.0, 0.1, 0.2);

    addBox(lib, group, board, 0.7, 1.3, 1.02, 4.75, 1.8, 0.05, 0.45);
    addBox(lib, group, steel, 0.66, 1.26, 1.0, 4.83, 0.04, 0.07, 0.15);
    addBox(lib, group, steel, 0.66, 3.06, 1.0, 4.83, 0.04, 0.07, 0.15);
    addBox(lib, group, steel, 0.66, 1.26, 1.0, 0.04, 1.84, 0.07, 0.15);
    addBox(lib, group, steel, 5.45, 1.26, 1.0, 0.04, 1.84, 0.07, 0.15);

    const line = (y: number, h: number, x: number, widths: number[], gap: number): void => {
      let cursor = x;
      for (const w of widths) {
        addBox(lib, group, ink, cursor, y, 1.006, w, h, 0.02, 0.1);
        cursor += w + gap;
      }
    };

    line(2.72, 0.12, 1.05, [0.66, 0.3, 0.72, 0.24, 0.5, 0.38], 0.06);
    line(2.4, 0.07, 1.05, [0.16, 0.28, 0.12, 0.34, 0.18, 0.22, 0.4, 0.14, 0.26], 0.04);
    line(2.12, 0.07, 1.05, [0.22, 0.14, 0.36, 0.2, 0.48, 0.12, 0.3, 0.18, 0.24, 0.16], 0.045);
    line(1.84, 0.065, 1.05, [0.3, 0.18, 0.42, 0.14, 0.26, 0.5, 0.2], 0.05);
    line(1.58, 0.065, 1.05, [0.24, 0.4, 0.16, 0.28], 0.05);

    addBeam(lib, group, steel, 1.4, 1.7, 1.17, 1.55, 0.16, 2.15, 0.04);
    addBeam(lib, group, steel, 4.68, 1.7, 1.17, 4.85, 0.16, 2.15, 0.04);

    return group;
  },
};
