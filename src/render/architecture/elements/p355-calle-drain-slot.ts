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
  tile = 0.55,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p355-calle-drain-slot',
  name: 'Calle drain slot',
  place: 'Venice',
  footprint: { w: 2.9, d: 12.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#f2eee6', { roughness: 0.9 });
    const stoneDark = lib.color('#d5cfc3', { roughness: 0.94 });
    const damp = lib.color('#b7b1a4', { roughness: 0.96 });
    const channel = lib.color('#2c2a28', { roughness: 0.72 });
    const iron = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.7 });
    const glint = lib.color('#d7e4df', { roughness: 0.08, metalness: 0.35 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, damp, 0.06, 0, 0.08, 0.36, 0.42, 12.35, 0.5);
    addBox(lib, group, stone, 0.06, 0.42, 0.08, 0.36, 2.7, 12.35, 0.8);
    addBox(lib, group, stoneDark, 0.04, 3.05, 0.06, 0.42, 0.16, 12.42, 0.6);
    addBox(lib, group, damp, 2.48, 0, 0.08, 0.36, 0.42, 12.35, 0.5);
    addBox(lib, group, stone, 2.48, 0.42, 0.08, 0.36, 2.7, 12.35, 0.8);
    addBox(lib, group, stoneDark, 2.44, 3.05, 0.06, 0.42, 0.16, 12.42, 0.6);

    addBox(lib, group, stone, 0.42, 0.02, 0.16, 0.86, 0.07, 11.55, 0.6);
    addBox(lib, group, stone, 1.52, 0.02, 0.16, 0.96, 0.07, 11.55, 0.6);
    addBox(lib, group, channel, 1.28, 0, 0.18, 0.24, 0.045, 11.35, 0.35);
    addBox(lib, group, water, 1.32, 0.04, 2.4, 0.16, 0.018, 6.8, 0.25);
    addBox(lib, group, glint, 1.34, 0.055, 7.1, 0.1, 0.012, 1.6, 0.15);

    addBox(lib, group, stone, 0.42, 0.02, 0.08, 2.06, 0.08, 0.14, 0.3);
    addBox(lib, group, stone, 0.42, 0.02, 11.62, 2.06, 0.1, 0.32, 0.35);

    addBox(lib, group, iron, 1.26, 0.02, 11.28, 0.28, 0.045, 0.025, 0.08);
    addBox(lib, group, iron, 1.26, 0.02, 11.5, 0.28, 0.045, 0.025, 0.08);
    for (let i = 0; i < 7; i++) {
      addBox(lib, group, iron, 1.28, 0.025, 11.3 + i * 0.034, 0.24, 0.02, 0.016, 0.06);
    }

    return group;
  },
};
