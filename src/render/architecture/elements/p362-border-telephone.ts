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
  if (w < 0.004 || h < 0.004 || d < 0.004) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p362-border-telephone',
  name: 'Border telephone',
  place: 'Bornholmer',
  footprint: { w: 3.6, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const grit = lib.standard('dirt', { tint: '#6e5c44', roughness: 0.98 });
    const concrete = lib.standard('concrete', { tint: '#8e8a82', roughness: 0.94 });
    const mesh = lib.color('#8a9096', { roughness: 0.42, metalness: 0.6 });
    const steel = lib.color('#c5c8cc', { roughness: 0.28, metalness: 0.78 });
    const darkSteel = lib.color('#3a3e42', { roughness: 0.45, metalness: 0.6 });
    const black = lib.color('#161616', { roughness: 0.55 });
    const cord = lib.color('#1c1c1c', { roughness: 0.7 });

    addBox(lib, group, grit, 0, 0, 0, 3.6, 0.04, 2.8, 0.5);
    addBox(lib, group, concrete, 1.52, 0.03, 1.22, 0.36, 0.08, 0.36, 0.25);

    const postX = 1.64;
    const postZ = 1.32;
    addBox(lib, group, concrete, postX, 0.08, postZ, 0.14, 2.15, 0.14, 0.3);

    const addPanel = (x0: number, x1: number): void => {
      for (let i = 0; i <= 5; i++) {
        const y = 0.2 + i * 0.32;
        addBox(lib, group, mesh, x0, y, postZ + 0.05, x1 - x0, 0.012, 0.012, 0.2);
      }
      for (let x = x0 + 0.04; x < x1; x += 0.18) {
        addBox(lib, group, mesh, x, 0.2, postZ + 0.058, 0.012, 1.6, 0.012, 0.2);
      }
    };
    addPanel(0.15, 1.6);
    addPanel(1.82, 3.4);

    const boxX = 1.5;
    const boxY = 1.18;
    const boxZ = 0.95;
    addBox(lib, group, steel, boxX, boxY, boxZ + 0.16, 0.4, 0.52, 0.035, 0.15);
    addBox(lib, group, steel, boxX, boxY + 0.48, boxZ, 0.4, 0.04, 0.18, 0.12);
    addBox(lib, group, steel, boxX, boxY, boxZ, 0.4, 0.04, 0.18, 0.12);
    addBox(lib, group, steel, boxX, boxY, boxZ, 0.03, 0.52, 0.18, 0.12);
    addBox(lib, group, steel, boxX + 0.37, boxY, boxZ, 0.03, 0.52, 0.18, 0.12);
    addBox(lib, group, darkSteel, boxX + 0.04, boxY + 0.05, boxZ + 0.04, 0.32, 0.4, 0.12, 0.1);

    addBox(lib, group, steel, boxX + 0.1, boxY + 0.3, boxZ - 0.015, 0.05, 0.035, 0.03, 0.08);
    addBox(lib, group, steel, boxX + 0.24, boxY + 0.3, boxZ - 0.015, 0.05, 0.035, 0.03, 0.08);

    const hand = new THREE.Group();
    addBox(lib, hand, black, 0.015, 0.02, 0, 0.045, 0.16, 0.035, 0.08);
    addBox(lib, hand, black, 0, 0.15, -0.008, 0.075, 0.045, 0.05, 0.08);
    addBox(lib, hand, black, 0, 0, -0.008, 0.075, 0.04, 0.048, 0.08);
    hand.position.set(boxX + 0.16, boxY + 0.16, boxZ - 0.02);
    hand.rotation.z = 0.15;
    group.add(hand);

    addBox(lib, group, cord, boxX + 0.2, boxY + 0.08, boxZ - 0.01, 0.012, 0.1, 0.012, 0.08);
    addBox(lib, group, cord, boxX + 0.2, boxY + 0.07, boxZ + 0.02, 0.012, 0.012, 0.1, 0.08);
    addBox(lib, group, cord, boxX + 0.22, boxY + 0.12, boxZ + 0.08, 0.08, 0.012, 0.012, 0.08);

    addBox(lib, group, darkSteel, postX + 0.14, 1.35, postZ + 0.04, 0.045, 0.045, 0.08, 0.1);
    addBox(lib, group, darkSteel, postX + 0.15, 0.12, postZ + 0.05, 0.04, 1.28, 0.04, 0.12);
    addBox(lib, group, darkSteel, postX + 0.15, 0.08, postZ + 0.08, 0.04, 0.04, 0.85, 0.12);
    addBox(lib, group, concrete, 2.15, 0.04, 1.35, 0.22, 0.08, 0.16, 0.15);

    return group;
  },
};
