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
  tile = 0.7,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p196-cleared-lot-garden',
  name: 'Cleared-lot garden',
  place: 'East Berlin',
  footprint: { w: 12.5, d: 10.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const soil = lib.standard('dirt', { tint: '#3a2c22', roughness: 0.98 });
    const path = lib.standard('dirt', { tint: '#6a5844', roughness: 0.95 });
    const plaster = lib.standard('plaster', { tint: '#b7a894', roughness: 0.97 });
    const brick = lib.standard('brick', { tint: '#9a4638', roughness: 0.93 });
    const rubble = lib.standard('brick', { tint: '#6e4036', roughness: 0.96 });
    const stake = lib.color('#e4d8c0', { roughness: 0.86 });
    const leaf = lib.standard('foliage', { tint: '#3f6a32', roughness: 0.92 });
    const leafPale = lib.standard('foliage', { tint: '#6a8a48', roughness: 0.9 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(11.6, 9.4, 1.6)), soil);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(6.25, 0.04, 5.2);
    group.add(ground);

    addBox(lib, group, plaster, 0.15, 0, 0.2, 0.42, 3.6, 9.6, 1.2);
    addBox(lib, group, plaster, 11.9, 0, 0.35, 0.42, 2.8, 8.4, 1.2);
    addBox(lib, group, brick, 0.2, 0, 9.7, 8.4, 2.2, 0.4, 0.8);
    addBox(lib, group, brick, 0.55, 1.6, 0.18, 1.1, 0.7, 0.28, 0.4);
    addBox(lib, group, rubble, 10.4, 0.05, 9.2, 1.5, 0.35, 0.7, 0.4);
    addBox(lib, group, rubble, 0.7, 0.04, 0.7, 0.8, 0.22, 0.45, 0.3);
    addBox(lib, group, rubble, 10.8, 0.04, 1.1, 0.6, 0.18, 0.4, 0.3);

    addBox(lib, group, path, 5.55, 0.05, 0.7, 0.85, 0.03, 8.5, 0.6);

    const beds = [1.15, 2.35, 7.05, 8.35];
    for (const x of beds) {
      addBox(lib, group, soil, x, 0.06, 1.3, 1.15, 0.08, 7.4, 0.8);
      for (let z = 1.5; z < 8.4; z += 0.7) {
        addBox(lib, group, stake, x + 0.08, 0.12, z, 0.04, 0.45, 0.04, 0.1);
        addBox(lib, group, stake, x + 1.0, 0.12, z, 0.04, 0.42, 0.04, 0.1);
        if (z % 1.4 < 0.8) {
          addBox(lib, group, leaf, x + 0.25, 0.16, z + 0.08, 0.28, 0.08, 0.18, 0.2);
        } else {
          addBox(lib, group, leafPale, x + 0.55, 0.15, z, 0.16, 0.06, 0.22, 0.15);
        }
      }
    }
    addBox(lib, group, leaf, 3.7, 0.14, 4.2, 0.35, 0.1, 0.22, 0.2);
    addBox(lib, group, rubble, 9.6, 0.05, 6.4, 1.1, 0.28, 0.55, 0.35);

    return group;
  },
};
