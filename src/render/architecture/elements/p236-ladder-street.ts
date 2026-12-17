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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p236-ladder-street',
  name: 'Ladder street',
  place: 'Hong Kong harbour',
  footprint: { w: 8.2, d: 12.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6a706c', roughness: 0.94 });
    const wet = lib.standard('concrete', { tint: '#4a524e', roughness: 0.72, metalness: 0.06 });
    const drain = lib.color('#2a3330', { roughness: 0.45, metalness: 0.15 });
    const plaster = lib.standard('plaster', { tint: '#b7ab96', roughness: 0.92 });
    const stain = lib.standard('plaster', { tint: '#8d7d68', roughness: 0.9 });
    const zinc = lib.standard('corrugated', { tint: '#8b908b', roughness: 0.6, metalness: 0.42 });
    const bamboo = lib.standard('planks', { tint: '#c4a15c', roughness: 0.86 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.8, metalness: 0.22 });
    const dark = lib.color('#141311', { roughness: 0.92 });
    const goods = lib.color('#d8c39a', { roughness: 0.88 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(8.0, 12.3, 1.2)), wet);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(4.1, 0.008, 6.3);
    group.add(pad);

    const z0 = 0.4;
    const tread = 0.64;
    const rise = 0.145;
    const count = 16;
    const stepX = 1.7;
    const stepW = 4.8;

    for (let i = 0; i < count; i++) {
      const z = z0 + i * tread;
      const yTop = (i + 1) * rise;
      addBox(lib, group, i % 2 === 0 ? concrete : wet, stepX, 0, z, stepW, yTop, tread - 0.025, 0.55);
      addBox(lib, group, drain, stepX + stepW / 2 - 0.09, yTop, z + 0.06, 0.18, 0.028, tread - 0.16, 0.15);
    }

    const top = count * rise;
    const landZ = z0 + count * tread;
    addBox(lib, group, concrete, stepX, 0, landZ, stepW, top, 1.25, 0.6);
    addBox(lib, group, drain, stepX + stepW / 2 - 0.09, top, landZ + 0.08, 0.18, 0.028, 1.05, 0.15);

    const shop = (x: number, z: number, w: number, d: number, floor: number, lane: number): void => {
      const backX = lane > 0 ? x : x + w - 0.14;
      addBox(lib, group, plaster, backX, 0, z, 0.14, floor + 2.25, d, 0.5);
      addBox(lib, group, stain, x, 0, z, w, floor + 2.05, 0.12, 0.4);
      addBox(lib, group, stain, x, 0, z + d - 0.12, w, floor + 1.65, 0.12, 0.4);
      const openX = lane > 0 ? x + w - 0.08 : x;
      addBox(lib, group, dark, openX, floor + 0.06, z + 0.28, 0.08, 1.55, d - 0.55, 0.2);
      const ax = lane > 0 ? x + w - 0.06 : x - 0.58;
      addBox(lib, group, zinc, ax, floor + 1.85, z + 0.22, 0.68, 0.03, d - 0.48, 0.3);
      addBox(lib, group, bamboo, x + (lane > 0 ? 0.18 : 0.42), floor, z + 0.4, 0.36, 0.3, 0.36, 0.2);
      addBox(lib, group, goods, x + (lane > 0 ? 0.24 : 0.48), floor + 0.3, z + 0.46, 0.24, 0.12, 0.24, 0.12);
      addBox(lib, group, rust, backX + (lane > 0 ? 0.14 : -0.03), floor + 1.15, z + d * 0.38, 0.03, 0.36, 0.42, 0.12);
    };

    shop(0.15, 0.45, 1.4, 2.5, rise, 1);
    shop(0.15, 5.5, 1.4, 2.6, 9 * rise, 1);
    shop(6.65, 2.15, 1.4, 2.45, 4 * rise, -1);
    shop(6.65, 7.7, 1.4, 2.5, 12 * rise, -1);
    addBox(lib, group, bamboo, 2.0, top, landZ + 0.35, 0.45, 0.4, 0.4, 0.2);
    addBox(lib, group, rust, 5.5, top, landZ + 0.55, 0.55, 0.28, 0.4, 0.2);

    return group;
  },
};
