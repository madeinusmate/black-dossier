import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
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
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p336-flooded-shop',
  name: 'Flooded shop',
  place: 'Venice',
  front: '-z',
  footprint: { w: 5.0, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p336-flooded-shop';
    const waterline = 0.9;
    const brick = lib.standard('brick', { tint: '#9d4336', roughness: 0.93 });
    const plaster = lib.standard('plaster', { tint: '#e6dcc8', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#f0ebe3', roughness: 0.55 });
    const stoneWet = lib.standard('rock', { tint: '#b7c2bc', roughness: 0.35 });
    const dark = lib.color('#1a1c1e', { roughness: 0.92 });
    const wood = lib.standard('planks', { tint: '#8a6240', roughness: 0.88 });
    const woodDark = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.68 });
    const wet = lib.color('#3d4a46', { roughness: 0.4 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    put(group, lib, stone, 0.2, 0, 0.15, 4.6, 0.08, 1.0, 0.45);
    put(group, lib, brick, 0.25, 0, 1.15, 0.32, 2.7, 2.9, 0.32);
    put(group, lib, brick, 4.42, 0, 1.15, 0.32, 2.7, 2.9, 0.32);
    put(group, lib, brick, 0.25, 0, 3.85, 4.5, 2.7, 0.35, 0.32);
    put(group, lib, plaster, 0.57, 1.15, 3.72, 3.85, 1.4, 0.08, 0.4);
    put(group, lib, dark, 0.6, 0.1, 1.3, 3.8, 2.15, 2.5, 0.5);
    put(group, lib, brick, 0.25, 2.45, 1.05, 4.5, 0.28, 0.28, 0.3);
    put(group, lib, plaster, 0.4, 2.55, 0.95, 4.2, 0.55, 0.12, 0.35);

    put(group, lib, stone, 0.7, 0.08, 0.85, 3.6, 0.12, 0.32, 0.3);
    put(group, lib, stoneWet, 0.78, 0.2, 0.9, 3.44, 0.04, 0.22, 0.2);

    put(group, lib, water, 0.62, 0.08, 1.2, 3.75, waterline - 0.08, 2.6, 0.8);
    put(group, lib, wet, 0.57, waterline - 0.04, 1.25, 0.04, 0.06, 2.5, 0.15);
    put(group, lib, wet, 4.38, waterline - 0.04, 1.25, 0.04, 0.06, 2.5, 0.15);
    put(group, lib, wet, 0.65, waterline - 0.04, 3.7, 3.7, 0.05, 0.04, 0.15);

    put(group, lib, wood, 0.75, waterline - 0.07, 3.35, 3.45, 0.07, 0.42, 0.35);
    put(group, lib, iron, 0.85, waterline - 0.16, 3.48, 0.04, 0.1, 0.04, 0.08);
    put(group, lib, iron, 3.95, waterline - 0.16, 3.5, 0.04, 0.1, 0.04, 0.08);
    put(group, lib, woodDark, 0.95, waterline, 3.42, 0.55, 0.32, 0.32, 0.25);
    put(group, lib, wood, 1.65, waterline, 3.4, 0.42, 0.4, 0.36, 0.25);
    put(group, lib, woodDark, 2.25, waterline, 3.48, 0.7, 0.26, 0.28, 0.25);
    put(group, lib, wood, 3.15, waterline, 3.4, 0.48, 0.36, 0.34, 0.25);

    put(group, lib, woodDark, 1.85, 0.12, 2.05, 0.5, waterline - 0.12, 0.42, 0.3);
    put(group, lib, wood, 1.88, waterline, 2.08, 0.34, 0.04, 0.28, 0.2);
    put(group, lib, wood, 1.92, waterline, 2.12, 0.04, 0.42, 0.04, 0.1);
    put(group, lib, wood, 2.14, waterline, 2.12, 0.04, 0.42, 0.04, 0.1);
    put(group, lib, wood, 1.92, waterline, 2.28, 0.04, 0.42, 0.04, 0.1);
    put(group, lib, wood, 2.14, waterline, 2.28, 0.04, 0.42, 0.04, 0.1);
    put(group, lib, woodDark, 1.86, waterline + 0.42, 2.06, 0.38, 0.05, 0.32, 0.2);

    return group;
  },
};
