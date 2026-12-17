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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p556-mud-scrape',
  name: 'Mud scrape',
  place: 'Panmunjom',
  footprint: { w: 4.8, d: 3.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#6a4a32', roughness: 0.99 });
    const mudDark = lib.standard('dirt', { tint: '#4a321f', roughness: 1 });
    const clean = lib.standard('planks', { tint: '#e6dcc8', roughness: 0.84 });
    const cleanDark = lib.standard('planks', { tint: '#d4c8b0', roughness: 0.86 });
    const canvas = lib.color('#6a7044', { roughness: 0.92 });
    const canvasDark = lib.color('#51562f', { roughness: 0.94 });
    const steel = lib.color('#9aa0a4', { roughness: 0.34, metalness: 0.7 });
    const rope = lib.color('#c4b496', { roughness: 0.85 });

    addBox(lib, group, mud, 0.2, 0, 0.1, 4.4, 0.04, 1.48, 0.7);
    addBox(lib, group, cleanDark, 0.7, 0, 1.58, 3.4, 0.03, 2.1, 0.6);

    addBox(lib, group, canvas, 0.7, 0.04, 1.5, 1.15, 1.9, 0.08, 0.5);
    addBox(lib, group, canvas, 2.95, 0.04, 1.5, 1.15, 1.9, 0.08, 0.5);
    addBox(lib, group, canvasDark, 1.82, 1.68, 1.48, 1.16, 0.26, 0.1, 0.3);
    addBox(lib, group, canvas, 0.66, 0.04, 1.56, 0.08, 1.86, 2.05, 0.5);
    addBox(lib, group, canvas, 4.04, 0.04, 1.56, 0.08, 1.86, 2.05, 0.5);
    addBox(lib, group, canvasDark, 0.74, 1.86, 1.58, 3.32, 0.05, 1.95, 0.45);
    addBox(lib, group, canvas, 1.7, 0.35, 1.6, 0.16, 1.25, 0.18, 0.3);
    addBox(lib, group, canvas, 2.94, 0.35, 1.6, 0.16, 1.25, 0.18, 0.3);
    addBox(lib, group, rope, 1.78, 1.45, 1.62, 0.04, 0.16, 0.04, 0.08);
    addBox(lib, group, rope, 2.98, 1.45, 1.62, 0.04, 0.16, 0.04, 0.08);

    addBox(lib, group, steel, 1.72, 0.045, 1.46, 1.36, 0.028, 0.07, 0.12);
    addBox(lib, group, steel, 1.72, 0.04, 1.44, 1.36, 0.075, 0.022, 0.1);
    const boltGeo = lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6));
    for (const x of [1.9, 2.25, 2.6, 2.9]) {
      const bolt = new THREE.Mesh(boltGeo, steel);
      bolt.position.set(x, 0.07, 1.495);
      group.add(bolt);
    }

    for (let i = 0; i < 6; i++) {
      addBox(lib, group, i % 2 === 0 ? clean : cleanDark, 1.05, 0.03, 1.68 + i * 0.3, 2.7, 0.035, 0.26, 0.45);
    }

    const lumpGeo = lib.track(new THREE.SphereGeometry(0.16, 8, 6));
    const lumps: Array<[number, number, number, number, number]> = [
      [2.1, 0.78, 1.05, 0.5, 1.05],
      [2.5, 1.05, 0.85, 0.42, 0.95],
      [1.85, 1.12, 0.7, 0.36, 0.8],
      [2.35, 1.28, 0.9, 0.4, 0.7],
    ];
    for (const [x, z, sx, sy, sz] of lumps) {
      const lump = new THREE.Mesh(lumpGeo, mudDark);
      lump.scale.set(sx, sy, sz);
      lump.position.set(x, 0.04 + 0.16 * sy, z);
      lump.castShadow = true;
      lump.receiveShadow = true;
      group.add(lump);
    }
    addBox(lib, group, mudDark, 1.85, 0.04, 1.32, 1.1, 0.02, 0.14, 0.2);

    return group;
  },
};
