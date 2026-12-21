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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p195-shop-sign-in-rubble',
  name: 'Shop sign in rubble',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 6.4, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#b7a894', roughness: 0.97 });
    const brick = lib.standard('brick', { tint: '#a14a3a', roughness: 0.92 });
    const rubble = lib.standard('brick', { tint: '#7a4036', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#5a4636', roughness: 0.9 });
    const glass = lib.color('#14120f', { roughness: 0.18, metalness: 0.35 });
    const gold = lib.color('#d4b15a', { roughness: 0.32, metalness: 0.7 });
    const crack = lib.color('#efe6d4', { roughness: 0.5 });
    const soot = lib.color('#1c1916', { roughness: 1 });
    const sett = lib.standard('cobble', { tint: '#8d8982', roughness: 0.97 });

    addBox(lib, group, sett, 0.1, 0, 0.1, 6.15, 0.06, 1.35, 0.8);
    addBox(lib, group, plaster, 0.15, 0, 2.55, 1.35, 3.4, 0.42, 1);
    addBox(lib, group, plaster, 4.85, 0, 2.55, 1.35, 2.6, 0.42, 1);
    addBox(lib, group, timber, 1.35, 2.35, 2.48, 3.55, 0.22, 0.28, 0.4);
    addBox(lib, group, soot, 1.5, 0.05, 2.7, 3.3, 1.7, 0.15, 0.6);
    addBox(lib, group, brick, 1.7, 0.15, 2.85, 0.55, 1.15, 0.28, 0.35);
    addBox(lib, group, brick, 3.6, 0.2, 3.05, 0.7, 0.85, 0.32, 0.3);

    const pile = [
      [1.85, 0.06, 1.55, 0.32, 0.14, 0.18],
      [2.2, 0.08, 1.7, 0.22, 0.1, 0.16],
      [2.55, 0.18, 1.6, 0.28, 0.12, 0.14],
      [3.15, 0.06, 1.85, 0.36, 0.16, 0.2],
      [3.55, 0.12, 1.55, 0.24, 0.1, 0.18],
      [4.05, 0.06, 1.75, 0.3, 0.18, 0.16],
      [2.9, 0.22, 1.85, 0.2, 0.08, 0.14],
    ] as const;
    for (const [x, y, z, w, h, d] of pile) addBox(lib, group, rubble, x, y, z, w, h, d, 0.25);

    const sign = new THREE.Mesh(lib.track(worldUvBox(2.15, 0.06, 0.72, 0.4)), glass);
    sign.position.set(3.15, 0.48, 1.85);
    sign.rotation.z = -0.18;
    sign.rotation.x = 0.08;
    group.add(sign);
    const letters = [0.28, 0.55, 0.82, 1.15, 1.48, 1.72];
    for (const lx of letters) {
      addBox(lib, group, gold, 2.15 + lx, 0.42 + lx * 0.03, 1.62, 0.1, 0.035, 0.28, 0.1);
    }
    addBox(lib, group, crack, 3.35, 0.5, 1.7, 0.02, 0.03, 0.45, 0.1);
    addBox(lib, group, crack, 2.7, 0.4, 1.95, 0.35, 0.02, 0.02, 0.1);
    addBox(lib, group, timber, 4.2, 0.06, 1.4, 0.85, 0.12, 0.16, 0.3);

    return group;
  },
};
