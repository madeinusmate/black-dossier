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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p345-shop-sandbags',
  name: 'Shop sandbags',
  place: 'Venice',
  front: '-z',
  footprint: { w: 4.0, d: 3.0 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p345-shop-sandbags';
    const brick = lib.standard('brick', { tint: '#9c4336', roughness: 0.93 });
    const plaster = lib.standard('plaster', { tint: '#e7dcc8', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#f3eee6', roughness: 0.5 });
    const dark = lib.color('#17191c', { roughness: 0.92 });
    const jute = lib.color('#c2a15e', { roughness: 0.94 });
    const juteDark = lib.color('#8d7040', { roughness: 0.9 });
    const wet = lib.color('#5c4a30', { roughness: 0.42 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.7 });
    const wood = lib.standard('planks', { tint: '#6a4c34', roughness: 0.88 });

    put(group, lib, stone, 0.2, 0, 0.15, 3.6, 0.08, 1.15, 0.4);
    put(group, lib, brick, 0.25, 0, 1.05, 0.55, 2.45, 1.55, 0.32);
    put(group, lib, brick, 3.2, 0, 1.05, 0.55, 2.45, 1.55, 0.32);
    put(group, lib, brick, 0.25, 0, 2.45, 3.5, 2.45, 0.35, 0.32);
    put(group, lib, plaster, 0.8, 0.15, 2.32, 2.4, 2.05, 0.08, 0.4);
    put(group, lib, dark, 0.85, 0.12, 1.2, 2.3, 2.05, 1.2, 0.45);
    put(group, lib, brick, 0.25, 2.2, 0.95, 3.5, 0.28, 0.28, 0.3);
    put(group, lib, plaster, 0.45, 2.35, 0.85, 3.1, 0.4, 0.12, 0.3);

    put(group, lib, stone, 0.85, 0.08, 0.85, 2.3, 0.1, 0.42, 0.25);
    put(group, lib, stone, 0.9, 0.18, 0.92, 2.2, 0.04, 0.28, 0.2);

    const bag = (x: number, sag: number): void => {
      put(group, lib, jute, x, 0.22, 0.95, 0.48, 0.22 - sag, 0.34, 0.25);
      put(group, lib, juteDark, x + 0.04, 0.22, 0.98, 0.4, 0.08, 0.28, 0.2);
      put(group, lib, wet, x + 0.03, 0.4 - sag, 0.97, 0.42, 0.045, 0.3, 0.15);
      const tie = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.06, 0.012, 4, 8)), juteDark);
      tie.rotation.y = Math.PI / 2;
      tie.position.set(x + 0.24, 0.36 - sag, 1.12);
      group.add(tie);
    };
    bag(0.95, 0);
    bag(1.48, 0.03);
    bag(2.5, 0.01);

    put(group, lib, wood, 0.78, 0.12, 1.2, 0.08, 2.05, 0.85, 0.3);
    put(group, lib, iron, 0.8, 1.15, 1.55, 0.05, 0.08, 0.06, 0.08);
    put(group, lib, iron, 2.55, 0.28, 0.78, 0.08, 0.04, 0.16, 0.08);

    return group;
  },
};
