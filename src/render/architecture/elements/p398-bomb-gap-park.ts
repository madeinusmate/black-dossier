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

const windowHole = (
  group: THREE.Group,
  lib: MaterialLibrary,
  frame: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  face: 'x' | 'z',
): void => {
  if (face === 'z') {
    put(group, lib, frame, x, y, z, w, 0.08, depth, 0.4);
    put(group, lib, frame, x, y + h - 0.08, z, w, 0.08, depth, 0.4);
    put(group, lib, frame, x, y, z, 0.08, h, depth, 0.4);
    put(group, lib, frame, x + w - 0.08, y, z, 0.08, h, depth, 0.4);
  } else {
    put(group, lib, frame, x, y, z, depth, 0.08, w, 0.4);
    put(group, lib, frame, x, y + h - 0.08, z, depth, 0.08, w, 0.4);
    put(group, lib, frame, x, y, z, depth, h, 0.08, 0.4);
    put(group, lib, frame, x, y, z + w - 0.08, depth, h, 0.08, 0.4);
  }
};

export const element: ArchitectureElement = {
  id: 'p398-bomb-gap-park',
  name: 'Bomb-gap park',
  place: 'Vienna canal',
  footprint: { w: 16, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p398-bomb-gap-park';
    const plaster = lib.standard('plaster', { tint: '#e4dccf', roughness: 0.94 });
    const scar = lib.standard('plaster', { tint: '#b7a898', roughness: 0.96 });
    const brick = lib.standard('brick', { tint: '#7a4034', roughness: 0.92 });
    const gravel = lib.standard('dirt', { tint: '#8a8274', roughness: 0.98 });
    const gravelDark = lib.standard('dirt', { tint: '#5c564c', roughness: 1 });
    const lime = lib.color('#f3efe4', { roughness: 0.7 });
    const soot = lib.color('#2a2622', { roughness: 0.95 });
    const stone = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.86 });
    const frame = lib.color('#efe8da', { roughness: 0.6 });

    put(group, lib, gravel, 4.15, 0, 1.2, 7.7, 0.08, 9.4, 0.8);
    put(group, lib, gravelDark, 4.4, 0.08, 1.5, 2.2, 0.03, 3.4, 0.5);
    put(group, lib, gravelDark, 9.2, 0.08, 6.2, 2.1, 0.03, 2.8, 0.5);

    [1.7, 4.3, 6.9].forEach((z) => {
      put(group, lib, lime, 4.7, 0.1, z, 6.5, 0.02, 0.1, 0.2);
    });
    [5.6, 7.4, 9.2].forEach((x) => {
      put(group, lib, lime, x, 0.1, 1.7, 0.1, 0.02, 1.15, 0.2);
      put(group, lib, lime, x, 0.1, 4.3, 0.1, 0.02, 1.15, 0.2);
      put(group, lib, lime, x, 0.1, 6.9, 0.1, 0.02, 1.15, 0.2);
    });

    const pier = (x: number, z: number, w: number, d: number, h: number): void => {
      put(group, lib, plaster, x, 0, z, w, h, d, 1.2);
    };
    pier(0.35, 0.4, 0.42, 11.2, 7.4);
    pier(0.77, 0.4, 3.15, 0.4, 6.6);
    pier(0.77, 10.7, 3.15, 0.42, 7.8);
    pier(12.7, 0.4, 0.42, 11.2, 7.1);
    pier(11.85, 0.4, 0.85, 0.4, 6.9);
    pier(11.85, 10.7, 0.85, 0.42, 8.1);
    put(group, lib, scar, 3.5, 4.8, 0.4, 0.42, 1.7, 2.4, 0.6);
    put(group, lib, brick, 3.5, 2.2, 2.6, 0.08, 1.4, 1.1, 0.4);
    put(group, lib, scar, 12.55, 5.4, 7.2, 0.2, 1.1, 1.6, 0.4);

    windowHole(group, lib, frame, 1.15, 1.3, 10.95, 1.05, 1.7, 0.18, 'z');
    windowHole(group, lib, frame, 2.55, 1.3, 10.95, 1.05, 1.7, 0.18, 'z');
    windowHole(group, lib, frame, 1.15, 3.7, 11.0, 1.05, 1.85, 0.16, 'z');
    windowHole(group, lib, frame, 2.55, 3.7, 11.0, 1.05, 1.85, 0.16, 'z');
    windowHole(group, lib, frame, 1.35, 6.05, 10.95, 0.9, 1.15, 0.16, 'z');
    windowHole(group, lib, frame, 12.95, 1.25, 10.95, 1.15, 1.65, 0.18, 'z');
    windowHole(group, lib, frame, 14.3, 1.25, 10.95, 1.0, 1.65, 0.18, 'z');
    windowHole(group, lib, frame, 13.1, 3.65, 11.0, 1.15, 1.8, 0.16, 'z');
    windowHole(group, lib, frame, 14.4, 3.65, 11.0, 0.9, 1.8, 0.16, 'z');

    put(group, lib, brick, 4.55, 0, 0.55, 6.9, 3.4, 0.38, 0.7);
    put(group, lib, soot, 6.55, 0.15, 0.93, 1.15, 0.9, 0.08, 0.3);
    put(group, lib, stone, 6.35, 1.05, 0.9, 1.55, 0.12, 0.22, 0.3);
    put(group, lib, stone, 6.95, 1.17, 0.95, 0.16, 0.55, 0.12, 0.2);
    put(group, lib, stone, 7.15, 1.17, 0.95, 0.16, 0.42, 0.12, 0.2);
    put(group, lib, plaster, 6.7, 1.7, 0.88, 0.85, 0.55, 0.08, 0.3);
    put(group, lib, soot, 6.85, 1.85, 0.96, 0.55, 0.28, 0.04, 0.2);
    put(group, lib, brick, 4.55, 3.4, 0.55, 2.2, 2.6, 0.28, 0.5);
    put(group, lib, brick, 9.15, 3.4, 0.55, 2.3, 1.8, 0.28, 0.5);

    put(group, lib, stone, 0.3, 0, 10.55, 3.7, 0.16, 0.28, 0.4);
    put(group, lib, stone, 11.8, 0, 10.55, 3.85, 0.16, 0.28, 0.4);

    return group;
  },
};
