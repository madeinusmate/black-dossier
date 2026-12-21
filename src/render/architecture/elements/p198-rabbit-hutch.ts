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
  tile = 0.35,
): void => {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p198-rabbit-hutch',
  name: 'Rabbit hutch',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 3.4, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const court = lib.standard('cobble', { tint: '#6e6a64', roughness: 0.97 });
    const wall = lib.standard('plaster', { tint: '#a89884', roughness: 0.96 });
    const board = lib.standard('planks', { tint: '#8a6a48', roughness: 0.9 });
    const chewed = lib.standard('planks', { tint: '#c4a070', roughness: 0.92 });
    const wire = lib.color('#9aa0a4', { roughness: 0.35, metalness: 0.75 });
    const tin = lib.color('#8d9290', { roughness: 0.4, metalness: 0.55 });
    const straw = lib.color('#d8c07a', { roughness: 0.95 });
    const bowl = lib.color('#c8c4bc', { roughness: 0.55 });

    addBox(lib, group, court, 0.08, 0, 0.08, 3.2, 0.05, 1.35, 0.6);
    addBox(lib, group, wall, 0.08, 0, 1.45, 3.2, 1.9, 0.32, 1);

    const legs = [
      [0.55, 1.55],
      [1.85, 1.55],
      [0.55, 0.55],
      [1.85, 0.55],
    ] as const;
    for (const [x, z] of legs) addBox(lib, group, board, x, 0.05, z, 0.06, 0.48, 0.06, 0.15);
    addBox(lib, group, board, 0.45, 0.52, 0.48, 1.55, 0.06, 1.15, 0.4);
    addBox(lib, group, straw, 0.55, 0.58, 0.58, 1.15, 0.05, 0.85, 0.3);
    addBox(lib, group, board, 0.45, 0.52, 1.5, 1.55, 0.55, 0.06, 0.3);
    addBox(lib, group, chewed, 0.5, 0.55, 0.42, 0.7, 0.28, 0.05, 0.2);
    addBox(lib, group, chewed, 0.62, 0.62, 0.4, 0.18, 0.08, 0.04, 0.1);

    for (let i = 0; i < 8; i++) {
      addBox(lib, group, wire, 0.5 + i * 0.18, 0.58, 0.5, 0.015, 0.42, 1.05, 0.15);
    }
    for (let i = 0; i < 6; i++) {
      addBox(lib, group, wire, 0.48, 0.62 + (i % 2) * 0.16, 0.55 + i * 0.16, 1.48, 0.015, 0.015, 0.1);
    }
    addBox(lib, group, tin, 0.38, 1.02, 0.4, 1.7, 0.04, 1.28, 0.4);
    addBox(lib, group, tin, 0.42, 1.06, 0.48, 1.55, 0.03, 0.08, 0.2);

    addBox(lib, group, board, 2.05, 0.12, 0.85, 0.7, 0.04, 0.28, 0.2);
    addBox(lib, group, board, 2.15, 0.28, 0.9, 0.45, 0.04, 0.22, 0.15);
    const ramp = new THREE.Mesh(lib.track(worldUvBox(0.85, 0.04, 0.28, 0.3)), board);
    ramp.position.set(2.35, 0.32, 0.95);
    ramp.rotation.z = -0.45;
    group.add(ramp);

    const dish = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.07, 0.04, 8)), bowl);
    dish.position.set(1.35, 0.66, 1.15);
    group.add(dish);

    return group;
  },
};
