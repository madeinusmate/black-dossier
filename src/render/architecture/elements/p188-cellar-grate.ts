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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p188-cellar-grate',
  name: 'Cellar grate',
  place: 'East Berlin',
  footprint: { w: 4.4, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#9a958c', roughness: 0.96 });
    const settDark = lib.standard('cobble', { tint: '#6a6660', roughness: 0.98 });
    const stone = lib.standard('rock', { tint: '#b7b1a6', roughness: 0.9 });
    const chip = lib.standard('rock', { tint: '#8d877e', roughness: 0.95 });
    const iron = lib.color('#2a2e32', { roughness: 0.4, metalness: 0.7 });
    const coal = lib.color('#161412', { roughness: 0.98 });
    const dust = lib.color('#2a2724', { roughness: 1 });
    const lip = lib.standard('rock', { tint: '#6e5848', roughness: 0.94 });

    const geo = lib.track(worldUvBox(0.26, 0.06, 0.16, 0.3));
    for (let x = 0.12; x < 4.15; x += 0.3) {
      for (let z = 0.12; z < 3.15; z += 0.2) {
        const inSlot = x > 1.15 && x < 2.85 && z > 1.05 && z < 2.15;
        if (inSlot) continue;
        const dusty = x > 0.8 && x < 3.3 && z > 0.7 && z < 2.5;
        const mesh = new THREE.Mesh(geo, dusty ? settDark : sett);
        mesh.position.set(x + 0.13, 0.18, z + 0.08);
        group.add(mesh);
      }
    }

    addBox(lib, group, coal, 1.25, 0.02, 1.15, 1.7, 0.08, 1.05, 0.4);
    addBox(lib, group, dust, 1.35, 0.1, 1.25, 1.5, 0.04, 0.85, 0.3);
    addBox(lib, group, stone, 1.12, 0.16, 1.02, 1.95, 0.1, 0.14, 0.35);
    addBox(lib, group, stone, 1.12, 0.16, 2.18, 1.95, 0.1, 0.16, 0.35);
    addBox(lib, group, stone, 1.08, 0.16, 1.14, 0.16, 0.12, 1.08, 0.35);
    addBox(lib, group, chip, 2.88, 0.14, 1.14, 0.18, 0.08, 0.72, 0.3);
    addBox(lib, group, chip, 1.55, 0.22, 0.96, 0.28, 0.05, 0.1, 0.2);
    addBox(lib, group, lip, 1.2, 0.24, 2.28, 1.55, 0.08, 0.22, 0.3);
    addBox(lib, group, coal, 1.35, 0.28, 2.32, 0.7, 0.04, 0.16, 0.2);
    addBox(lib, group, dust, 2.55, 0.22, 1.7, 0.55, 0.03, 0.7, 0.25);
    addBox(lib, group, dust, 0.85, 0.2, 1.45, 0.28, 0.025, 0.4, 0.2);

    for (let i = 0; i < 8; i++) {
      addBox(lib, group, iron, 1.32 + i * 0.2, 0.26, 1.18, 0.045, 0.04, 0.98, 0.2);
    }
    addBox(lib, group, iron, 1.22, 0.26, 1.22, 1.75, 0.035, 0.05, 0.2);
    addBox(lib, group, iron, 1.22, 0.26, 2.05, 1.75, 0.035, 0.05, 0.2);
    addBox(lib, group, iron, 1.28, 0.3, 1.55, 1.6, 0.025, 0.04, 0.15);

    return group;
  },
};
