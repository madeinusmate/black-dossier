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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p331-fallen-plaster-at-the-water',
  name: 'Fallen plaster at the water',
  place: 'Venice',
  front: '-z',
  footprint: { w: 6.8, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p331-fallen-plaster-at-the-water';
    const brick = lib.standard('brick', { tint: '#a34436', roughness: 0.94 });
    const brickDeep = lib.standard('brick', { tint: '#6e3028', roughness: 0.97 });
    const plaster = lib.standard('plaster', { tint: '#efe4d2', roughness: 0.9 });
    const edge = lib.color('#f6f3ec', { roughness: 0.62 });
    const algae = lib.color('#2a684c', { roughness: 0.96 });
    const stone = lib.standard('rock', { tint: '#e4ddd0', roughness: 0.84 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    put(group, lib, stone, 0.15, 0, 0.12, 6.5, 0.1, 1.55, 0.55);
    put(group, lib, water, 0.28, 0.08, 0.2, 6.2, 0.2, 1.28, 0.7);

    put(group, lib, brick, 0.4, 0, 1.95, 6.0, 3.45, 0.46, 0.32);
    put(group, lib, brickDeep, 0.4, 0, 1.88, 6.0, 0.46, 0.08, 0.25);
    put(group, lib, algae, 0.5, 0.1, 1.84, 1.6, 0.22, 0.05, 0.2);
    put(group, lib, algae, 2.3, 0.08, 1.84, 2.2, 0.18, 0.05, 0.18);
    put(group, lib, algae, 4.7, 0.12, 1.84, 1.45, 0.2, 0.05, 0.18);

    put(group, lib, plaster, 0.5, 0.52, 1.82, 5.8, 2.78, 0.1, 0.45);
    put(group, lib, edge, 0.48, 0.48, 1.78, 1.7, 0.07, 0.08, 0.15);
    put(group, lib, edge, 2.35, 0.49, 1.78, 1.9, 0.06, 0.08, 0.15);
    put(group, lib, edge, 4.45, 0.48, 1.78, 1.75, 0.07, 0.08, 0.15);
    put(group, lib, edge, 0.5, 0.52, 1.78, 0.06, 0.7, 0.06, 0.12);
    put(group, lib, edge, 6.15, 0.52, 1.78, 0.06, 0.55, 0.06, 0.12);

    put(group, lib, stone, 0.4, 3.22, 1.8, 6.0, 0.14, 0.2, 0.35);
    put(group, lib, plaster, 0.55, 3.36, 1.9, 5.7, 0.08, 0.4, 0.4);

    const shard = (
      x: number,
      z: number,
      w: number,
      d: number,
      rot: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, 0.07, d, 0.22)), plaster);
      mesh.position.set(x, 0.2, z);
      mesh.rotation.y = rot;
      mesh.rotation.z = 0.18;
      group.add(mesh);
    };
    shard(1.15, 0.72, 0.62, 0.34, 0.4);
    shard(2.15, 0.95, 0.4, 0.26, -0.5);
    shard(3.55, 0.68, 0.7, 0.36, 0.25);
    shard(4.85, 0.88, 0.48, 0.3, -0.35);
    put(group, lib, edge, 2.7, 0.16, 0.55, 0.5, 0.05, 0.28, 0.15);
    put(group, lib, edge, 5.35, 0.18, 0.78, 0.36, 0.06, 0.22, 0.12);
    put(group, lib, brick, 3.9, 0.18, 0.82, 0.18, 0.06, 0.14, 0.12);

    finishWall(group, lib, 'istrian', 0.4, 1.95, 6, 3.45, 0.46);
    return group;
  },
};
