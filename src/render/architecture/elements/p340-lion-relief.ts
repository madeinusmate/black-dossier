import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p340-lion-relief',
  name: 'Lion relief',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.6, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p340-lion-relief';
    const brick = lib.standard('brick', { tint: '#9a4034', roughness: 0.94 });
    const plaster = lib.standard('plaster', { tint: '#e7dcc8', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#f2ece3', roughness: 0.7 });
    const worn = lib.standard('rock', { tint: '#d9d0c2', roughness: 0.86 });
    const soot = lib.color('#3a342e', { roughness: 0.9 });
    const dark = lib.color('#1a1614', { roughness: 0.88 });
    const iron = lib.color('#1c1e22', { roughness: 0.42, metalness: 0.66 });

    put(group, lib, brick, 0.25, 0, 0.7, 3.1, 3.65, 0.55, 0.32);
    put(group, lib, plaster, 0.4, 0.15, 0.58, 2.8, 3.3, 0.1, 0.4);
    put(group, lib, stone, 1.05, 0, 0.4, 1.15, 2.05, 0.16, 0.3);
    put(group, lib, dark, 1.16, 0.08, 0.32, 0.92, 1.88, 0.1, 0.25);
    put(group, lib, iron, 1.95, 1.05, 0.28, 0.06, 0.08, 0.04, 0.08);
    put(group, lib, stone, 0.95, 2.02, 0.42, 1.35, 0.1, 0.22, 0.25);

    put(group, lib, stone, 0.7, 2.22, 0.48, 2.15, 1.2, 0.1, 0.35);
    put(group, lib, worn, 1.15, 2.48, 0.36, 0.95, 0.36, 0.12, 0.25);
    put(group, lib, stone, 0.95, 2.62, 0.32, 0.34, 0.32, 0.14, 0.2);
    put(group, lib, worn, 0.82, 2.68, 0.28, 0.18, 0.12, 0.1, 0.15);
    put(group, lib, stone, 1.85, 2.4, 0.38, 0.28, 0.22, 0.1, 0.15);
    put(group, lib, worn, 1.15, 2.38, 0.3, 0.22, 0.1, 0.16, 0.12);
    put(group, lib, stone, 1.55, 2.32, 0.34, 0.16, 0.08, 0.18, 0.12);

    put(group, lib, stone, 1.25, 2.82, 0.4, 0.72, 0.4, 0.06, 0.2);
    put(group, lib, worn, 1.35, 3.05, 0.38, 0.4, 0.16, 0.05, 0.15);
    put(group, lib, stone, 1.95, 2.78, 0.4, 0.38, 0.22, 0.06, 0.15);
    put(group, lib, worn, 2.28, 2.16, 0.46, 0.14, 0.07, 0.08, 0.12);
    put(group, lib, soot, 1.7, 2.24, 0.42, 0.85, 0.28, 0.04, 0.2);
    put(group, lib, soot, 0.85, 2.3, 0.44, 0.35, 0.45, 0.03, 0.15);

    const tail = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.025, 5, 10, Math.PI)), worn);
    tail.position.set(2.15, 2.62, 0.4);
    group.add(tail);

    put(group, lib, stone, 0.55, 3.4, 0.55, 2.5, 0.12, 0.18, 0.3);

    finishWall(group, lib, 'istrian', 0.25, 0.7, 3.1, 3.65, 0.55);
    return group;
  },
};
