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
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p400-pawlatsche',
  name: 'Pawlatsche',
  place: 'Vienna canal',
  footprint: { w: 14, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p400-pawlatsche';
    const plaster = lib.standard('plaster', { tint: '#e6dfd2', roughness: 0.93 });
    const court = lib.standard('cobble', { tint: '#9a948a', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.84 });
    const rail = lib.color('#1c1e22', { roughness: 0.42, metalness: 0.62 });
    const door = lib.standard('planks', { tint: '#4a3428', roughness: 0.8 });
    const stone = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.86 });
    const glass = lib.color('#1c2830', { roughness: 0.18, metalness: 0.15 });

    put(group, lib, court, 3.3, 0, 3.3, 7.4, 0.06, 7.4, 0.8);
    put(group, lib, stone, 0.3, 0, 0.3, 3.05, 7.7, 0.35, 1.2);
    put(group, lib, stone, 0.3, 0, 0.3, 0.35, 7.7, 13.4, 1.2);
    put(group, lib, stone, 10.65, 0, 0.3, 3.05, 7.7, 0.35, 1.2);
    put(group, lib, plaster, 0.65, 0, 0.65, 2.55, 7.55, 12.7, 1.4);
    put(group, lib, plaster, 10.8, 0, 0.65, 2.7, 7.55, 12.7, 1.4);
    put(group, lib, plaster, 3.15, 0, 0.65, 7.5, 7.55, 2.45, 1.4);

    const gallery = (y: number): void => {
      put(group, lib, timber, 3.15, y, 3.15, 1.15, 0.1, 7.7, 0.6);
      put(group, lib, timber, 9.7, y, 3.15, 1.15, 0.1, 7.7, 0.6);
      put(group, lib, timber, 4.2, y, 3.15, 5.6, 0.1, 1.15, 0.6);
      put(group, lib, rail, 3.15, y + 0.1, 10.75, 1.15, 0.9, 0.04, 0.3);
      put(group, lib, rail, 9.7, y + 0.1, 10.75, 1.15, 0.9, 0.04, 0.3);
      put(group, lib, rail, 4.25, y + 0.1, 4.22, 5.5, 0.9, 0.04, 0.3);
      for (let i = 0; i < 5; i++) {
        put(group, lib, rail, 3.28 + i * 0.22, y + 0.15, 10.7, 0.03, 0.8, 0.03, 0.15);
        put(group, lib, rail, 9.82 + i * 0.22, y + 0.15, 10.7, 0.03, 0.8, 0.03, 0.15);
      }
      for (let i = 0; i < 8; i++) {
        put(group, lib, rail, 4.4 + i * 0.62, y + 0.15, 4.16, 0.03, 0.8, 0.03, 0.15);
      }
      [3.4, 6.2, 8.8].forEach((z) => {
        put(group, lib, timber, 3.2, y, z, 0.12, 2.35, 0.12, 0.3);
        put(group, lib, timber, 10.68, y, z, 0.12, 2.35, 0.12, 0.3);
      });
      [5.1, 7.4, 9.6].forEach((x) => {
        put(group, lib, timber, x, y, 3.2, 0.12, 2.35, 0.12, 0.3);
      });
    };
    gallery(2.45);
    gallery(4.85);
    put(group, lib, timber, 3.15, 0.06, 3.15, 1.15, 0.08, 7.7, 0.5);
    put(group, lib, timber, 9.7, 0.06, 3.15, 1.15, 0.08, 7.7, 0.5);
    put(group, lib, timber, 4.2, 0.06, 3.15, 5.6, 0.08, 1.15, 0.5);

    const doors = (y: number): void => {
      put(group, lib, door, 3.05, y + 0.15, 4.3, 0.06, 1.9, 0.75, 0.4);
      put(group, lib, door, 3.05, y + 0.15, 7.6, 0.06, 1.9, 0.75, 0.4);
      put(group, lib, door, 10.9, y + 0.15, 5.1, 0.06, 1.9, 0.75, 0.4);
      put(group, lib, door, 6.4, y + 0.15, 2.95, 0.75, 1.9, 0.06, 0.4);
      put(group, lib, glass, 3.12, y + 1.25, 4.5, 0.04, 0.45, 0.35, 0.2);
      put(group, lib, glass, 6.55, y + 1.25, 3.02, 0.4, 0.45, 0.04, 0.2);
    };
    doors(0);
    doors(2.45);
    doors(4.85);

    for (let i = 0; i < 8; i++) {
      const y = i * 0.28;
      const z = 10.55 - i * 0.42;
      put(group, lib, stone, 4.55, y, z, 1.15, 0.14, 0.4, 0.4);
      put(group, lib, rail, 4.5, y + 0.14, z, 0.04, 0.85, 0.4, 0.2);
    }
    put(group, lib, rail, 4.5, 0.9, 7.4, 0.04, 0.04, 3.3, 0.2);

    return group;
  },
};
