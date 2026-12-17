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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p397-four-power-line',
  name: 'Four-power line',
  place: 'Vienna canal',
  footprint: { w: 14, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p397-four-power-line';
    const stone = lib.standard('rock', { tint: '#d4cec2', roughness: 0.9 });
    const stoneB = lib.standard('rock', { tint: '#b7b1a6', roughness: 0.88 });
    const paint = lib.color('#f4f1ea', { roughness: 0.55 });
    const worn = lib.color('#c8c2b4', { roughness: 0.7 });
    const post = lib.standard('planks', { tint: '#5c4634', roughness: 0.86 });
    const paper = lib.color('#efe6d4', { roughness: 0.85 });
    const red = lib.color('#8e2e2e', { roughness: 0.7 });
    const white = lib.color('#f7f4ee', { roughness: 0.65 });
    const blue = lib.color('#24385c', { roughness: 0.68 });
    const yellow = lib.color('#d4b15a', { roughness: 0.55 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.4 });

    for (let ix = 0; ix < 8; ix++) {
      for (let iz = 0; iz < 5; iz++) {
        put(group, lib, (ix + iz) % 2 === 0 ? stone : stoneB, 0.3 + ix * 1.68, 0, 0.35 + iz * 1.45, 1.58, 0.1, 1.35, 0.8);
      }
    }

    put(group, lib, paint, 1.15, 0.1, 3.55, 11.7, 0.035, 0.28, 0.3);
    put(group, lib, worn, 4.2, 0.12, 3.58, 2.4, 0.02, 0.18, 0.2);
    put(group, lib, paint, 1.15, 0.1, 3.42, 0.18, 0.04, 0.54, 0.2);
    put(group, lib, paint, 12.67, 0.1, 3.42, 0.18, 0.04, 0.54, 0.2);

    put(group, lib, post, 0.85, 0.1, 3.45, 0.14, 1.7, 0.14, 0.3);
    put(group, lib, iron, 0.8, 1.75, 3.4, 0.24, 0.06, 0.24, 0.2);
    put(group, lib, paper, 1.02, 0.85, 3.28, 0.02, 0.7, 0.48, 0.3);
    for (let i = 0; i < 5; i++) {
      put(group, lib, i % 2 === 0 ? red : white, 1.04, 0.9 + i * 0.1, 3.48, 0.015, 0.08, 0.26, 0.1);
    }
    put(group, lib, blue, 1.04, 1.22, 3.32, 0.02, 0.28, 0.18, 0.15);

    put(group, lib, post, 13.0, 0.1, 3.45, 0.14, 1.7, 0.14, 0.3);
    put(group, lib, iron, 12.95, 1.75, 3.4, 0.24, 0.06, 0.24, 0.2);
    put(group, lib, red, 12.78, 0.85, 3.28, 0.02, 0.72, 0.48, 0.3);
    put(group, lib, yellow, 12.76, 1.08, 3.44, 0.015, 0.16, 0.16, 0.1);
    put(group, lib, yellow, 12.76, 1.13, 3.4, 0.015, 0.06, 0.24, 0.1);

    return group;
  },
};
