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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p399-mascaron',
  name: 'Mascaron',
  place: 'Vienna canal',
  footprint: { w: 5.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p399-mascaron';
    const plaster = lib.standard('plaster', { tint: '#e7dfd2', roughness: 0.92 });
    const stone = lib.standard('rock', { tint: '#d8d2c6', roughness: 0.78 });
    const stoneDark = lib.standard('rock', { tint: '#b7b0a4', roughness: 0.84 });
    const soot = lib.color('#2a2622', { roughness: 0.95 });
    const crack = lib.color('#4a453e', { roughness: 0.9 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.65 });
    const door = lib.standard('planks', { tint: '#4a3428', roughness: 0.8 });
    const pave = lib.standard('rock', { tint: '#cfc8ba', roughness: 0.9 });

    put(group, lib, pave, 0.2, 0, 1.7, 4.8, 0.08, 0.95, 0.6);
    put(group, lib, plaster, 0.25, 0, 0.25, 4.7, 5.4, 0.28, 1.1);
    put(group, lib, stone, 1.15, 0, 0.48, 0.28, 2.7, 0.32, 0.4);
    put(group, lib, stone, 3.75, 0, 0.48, 0.28, 2.7, 0.32, 0.4);
    put(group, lib, door, 1.5, 0.06, 0.58, 2.2, 2.45, 0.08, 0.6);
    put(group, lib, iron, 3.4, 1.15, 0.66, 0.08, 0.16, 0.04, 0.15);

    for (let i = 0; i <= 7; i++) {
      const a = Math.PI - (i / 7) * Math.PI;
      const cx = 2.6 + Math.cos(a) * 1.28;
      const cy = 2.55 + Math.sin(a) * 0.85;
      const voussoir = new THREE.Mesh(lib.track(worldUvBox(0.32, 0.22, 0.36, 0.3)), i === 4 ? stoneDark : stone);
      voussoir.position.set(cx, cy, 0.68);
      voussoir.rotation.z = a - Math.PI / 2;
      group.add(voussoir);
    }

    put(group, lib, stone, 2.22, 3.15, 0.55, 0.76, 0.85, 0.42, 0.4);
    put(group, lib, stoneDark, 2.28, 3.78, 0.72, 0.64, 0.12, 0.22, 0.2);
    put(group, lib, soot, 2.38, 3.55, 0.9, 0.12, 0.08, 0.06, 0.1);
    put(group, lib, soot, 2.68, 3.55, 0.9, 0.12, 0.08, 0.06, 0.1);
    put(group, lib, stone, 2.5, 3.38, 0.88, 0.14, 0.22, 0.16, 0.2);
    put(group, lib, soot, 2.42, 3.28, 0.92, 0.32, 0.05, 0.04, 0.1);
    put(group, lib, stone, 2.18, 3.42, 0.7, 0.12, 0.28, 0.12, 0.15);
    put(group, lib, stone, 2.9, 3.42, 0.7, 0.12, 0.28, 0.12, 0.15);
    const split = new THREE.Mesh(lib.track(worldUvBox(0.03, 0.7, 0.02, 0.1)), crack);
    split.position.set(2.95, 3.45, 0.96);
    split.rotation.z = 0.35;
    group.add(split);

    put(group, lib, stone, 1.05, 4.15, 0.7, 3.1, 0.12, 0.85, 0.4);
    put(group, lib, stone, 0.95, 4.27, 0.85, 3.3, 0.08, 0.55, 0.3);
    for (let i = 0; i < 8; i++) {
      put(group, lib, iron, 1.2 + i * 0.36, 4.35, 1.28, 0.03, 0.42, 0.03, 0.15);
    }
    put(group, lib, iron, 1.15, 4.74, 1.15, 2.9, 0.03, 0.04, 0.15);
    put(group, lib, iron, 1.15, 4.35, 1.15, 0.04, 0.42, 0.16, 0.15);
    put(group, lib, iron, 3.98, 4.35, 1.15, 0.04, 0.42, 0.16, 0.15);

    finishWall(group, lib, 'istrian', 0.25, 0.25, 4.7, 5.4, 0.28);
    return group;
  },
};
