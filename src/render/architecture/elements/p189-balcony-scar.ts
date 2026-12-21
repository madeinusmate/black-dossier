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
  tile = 0.7,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p189-balcony-scar',
  name: 'Balcony scar',
  place: 'East Berlin',
  footprint: { w: 4.2, d: 0.85 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c9bba6', roughness: 0.96 });
    const missing = lib.standard('plaster', { tint: '#8a7d6c', roughness: 0.98 });
    const brick = lib.standard('brick', { tint: '#b85a46', roughness: 0.9 });
    const brickNew = lib.standard('brick', { tint: '#c46a52', roughness: 0.86 });
    const iron = lib.color('#3a322e', { roughness: 0.55, metalness: 0.62 });
    const rust = lib.color('#8a4a32', { roughness: 0.88, metalness: 0.18 });
    const soot = lib.color('#2a2622', { roughness: 0.98 });

    addBox(lib, group, plaster, 0.08, 0, 0.08, 4.02, 5.4, 0.36, 1.4);
    addBox(lib, group, missing, 0.7, 2.55, 0.42, 2.35, 0.08, 0.04, 0.3);
    addBox(lib, group, missing, 0.55, 2.15, 0.4, 0.18, 1.15, 0.05, 0.25);
    addBox(lib, group, missing, 2.95, 2.2, 0.4, 0.14, 0.9, 0.05, 0.25);

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 9; col++) {
        const newer = row < 4;
        addBox(
          lib,
          group,
          newer ? brickNew : brick,
          0.95 + col * 0.23,
          2.72 + row * 0.12,
          0.42,
          0.21,
          0.1,
          0.06,
          0.2,
        );
      }
    }
    addBox(lib, group, soot, 1.1, 2.68, 0.46, 1.8, 0.04, 0.03, 0.2);

    const stubs = [1.15, 1.7, 2.35, 2.9];
    for (const x of stubs) {
      addBox(lib, group, iron, x, 2.58, 0.44, 0.08, 0.08, 0.28, 0.15);
      addBox(lib, group, rust, x - 0.02, 2.2, 0.46, 0.12, 0.4, 0.03, 0.15);
      addBox(lib, group, rust, x + 0.01, 1.7, 0.45, 0.05, 0.55, 0.02, 0.12);
    }
    addBox(lib, group, rust, 1.2, 2.5, 0.47, 1.7, 0.03, 0.02, 0.15);

    finishWall(group, lib, 'sandstone', 0.08, 0.08, 4.02, 5.4, 0.36);
    return group;
  },
};
