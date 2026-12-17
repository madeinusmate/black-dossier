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
  tile = 0.6,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p212-wallpaper-wall',
  name: 'Wallpaper wall',
  place: 'East Berlin',
  footprint: { w: 6.4, d: 0.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const brick = lib.standard('brick', { tint: '#8d4034', roughness: 0.93 });
    const floral = lib.color('#c45a62', { roughness: 0.88 });
    const stripe = lib.color('#d8c48a', { roughness: 0.86 });
    const green = lib.color('#6a8a72', { roughness: 0.88 });
    const blue = lib.color('#7a92a4', { roughness: 0.86 });
    const faded = lib.color('#e4d4c0', { roughness: 0.9 });
    const soot = lib.color('#2a2420', { roughness: 0.98 });
    const hearth = lib.standard('brick', { tint: '#5a3028', roughness: 0.94 });
    const floor = lib.color('#6a5844', { roughness: 0.9 });
    const sky = lib.color('#b7c6ce', { roughness: 0.7 });
    const plaster = lib.standard('plaster', { tint: '#cbbda8', roughness: 0.95 });

    addBox(lib, group, brick, 0.08, 0, 0.06, 6.15, 8.2, 0.28, 0.8);
    addBox(lib, group, floor, 0.2, 3.95, 0.32, 5.9, 0.06, 0.08, 0.2);
    addBox(lib, group, floor, 0.2, 0.08, 0.32, 5.9, 0.05, 0.06, 0.15);

    addBox(lib, group, floral, 0.35, 4.2, 0.34, 2.3, 2.5, 0.03, 0.5);
    addBox(lib, group, stripe, 2.8, 4.25, 0.34, 1.7, 2.35, 0.03, 0.45);
    addBox(lib, group, green, 4.65, 4.3, 0.34, 1.35, 2.2, 0.03, 0.4);
    addBox(lib, group, blue, 0.4, 0.4, 0.34, 2.05, 2.7, 0.03, 0.45);
    addBox(lib, group, faded, 2.6, 0.45, 0.34, 1.55, 2.4, 0.03, 0.4);
    addBox(lib, group, floral, 4.3, 0.5, 0.34, 1.6, 2.15, 0.03, 0.4);

    addBox(lib, group, plaster, 0.45, 4.55, 0.37, 0.35, 0.55, 0.015, 0.15);
    addBox(lib, group, floral, 3.05, 5.4, 0.375, 0.4, 0.25, 0.012, 0.1);
    addBox(lib, group, stripe, 2.9, 4.4, 0.375, 0.08, 1.6, 0.01, 0.1);
    addBox(lib, group, stripe, 3.3, 4.4, 0.375, 0.08, 1.6, 0.01, 0.1);

    addBox(lib, group, hearth, 2.55, 0.12, 0.36, 1.15, 0.95, 0.12, 0.3);
    addBox(lib, group, soot, 2.7, 0.35, 0.46, 0.85, 0.55, 0.04, 0.25);
    addBox(lib, group, soot, 2.85, 1.05, 0.38, 0.5, 0.7, 0.02, 0.2);
    addBox(lib, group, hearth, 2.45, 1.05, 0.34, 0.16, 0.35, 0.08, 0.15);
    addBox(lib, group, hearth, 3.65, 1.05, 0.34, 0.16, 0.35, 0.08, 0.15);

    addBox(lib, group, sky, 4.85, 5.15, 0.08, 0.85, 1.15, 0.04, 0.3);
    addBox(lib, group, brick, 4.75, 4.95, 0.3, 0.08, 1.45, 0.08, 0.2);
    addBox(lib, group, brick, 5.7, 4.95, 0.3, 0.08, 1.45, 0.08, 0.2);
    addBox(lib, group, brick, 4.8, 6.32, 0.3, 0.95, 0.1, 0.08, 0.2);

    return group;
  },
};
