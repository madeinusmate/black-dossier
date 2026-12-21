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
  id: 'p343-parish-door',
  name: 'Parish door',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.8, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p343-parish-door';
    const brick = lib.standard('brick', { tint: '#9c4336', roughness: 0.94 });
    const plaster = lib.standard('plaster', { tint: '#e8decc', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#f1ebe2', roughness: 0.72 });
    const worn = lib.standard('rock', { tint: '#cfc4b2', roughness: 0.9 });
    const dark = lib.color('#1a1614', { roughness: 0.9 });
    const cloth = lib.color('#6e2430', { roughness: 0.85 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.7 });
    const algae = lib.color('#2a684c', { roughness: 0.95 });
    const glow = lib.color('#ffd8a8', { emissive: '#e39a48', emissiveIntensity: 0.45, roughness: 0.45 });

    put(group, lib, brick, 0.3, 0, 2.05, 3.2, 3.15, 0.75, 0.32);
    put(group, lib, plaster, 0.45, 0.7, 1.94, 2.9, 2.3, 0.08, 0.4);
    put(group, lib, algae, 0.45, 0, 1.9, 2.85, 0.18, 0.06, 0.2);

    put(group, lib, stone, 0.6, 0, 0.3, 2.3, 0.16, 1.2, 0.4);
    put(group, lib, algae, 0.75, 0.16, 0.45, 1.6, 0.025, 0.85, 0.2);
    put(group, lib, stone, 0.8, 0.16, 0.95, 1.9, 0.16, 0.85, 0.35);
    put(group, lib, stone, 1.05, 0.32, 1.5, 1.2, 0.14, 0.6, 0.3);
    put(group, lib, worn, 2.15, 0.32, 1.55, 0.32, 0.07, 0.38, 0.25);
    put(group, lib, worn, 1.4, 0.46, 1.7, 0.42, 0.02, 0.28, 0.15);

    put(group, lib, stone, 1.15, 0.46, 1.9, 1.02, 1.78, 0.18, 0.25);
    put(group, lib, dark, 1.28, 0.52, 1.84, 0.76, 1.6, 0.12, 0.2);
    put(group, lib, stone, 1.08, 2.18, 1.86, 1.16, 0.12, 0.24, 0.2);
    put(group, lib, iron, 1.88, 1.28, 1.82, 0.05, 0.08, 0.05, 0.08);

    const curtain = new THREE.Mesh(lib.track(worldUvBox(0.26, 1.28, 0.02, 0.25)), cloth);
    curtain.position.set(1.52, 1.4, 1.9);
    curtain.rotation.y = 0.1;
    group.add(curtain);
    const fold = new THREE.Mesh(lib.track(worldUvBox(0.14, 1.05, 0.02, 0.2)), cloth);
    fold.position.set(1.7, 1.32, 1.92);
    fold.rotation.y = -0.18;
    group.add(fold);

    put(group, lib, dark, 2.48, 1.35, 1.98, 0.38, 0.52, 0.16, 0.2);
    put(group, lib, stone, 2.4, 1.28, 1.9, 0.08, 0.66, 0.12, 0.12);
    put(group, lib, stone, 2.84, 1.28, 1.9, 0.08, 0.66, 0.12, 0.12);
    put(group, lib, stone, 2.44, 1.88, 1.9, 0.46, 0.08, 0.14, 0.12);
    put(group, lib, stone, 2.56, 1.4, 1.88, 0.14, 0.26, 0.08, 0.12);
    put(group, lib, glow, 2.59, 1.38, 1.86, 0.06, 0.08, 0.04, 0.08);

    finishWall(group, lib, 'istrian', 0.3, 2.05, 3.2, 3.15, 0.75);
    return group;
  },
};
