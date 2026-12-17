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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p563-kitchen-shed',
  name: 'Kitchen shed',
  place: 'Cuba cane',
  footprint: { w: 7.2, d: 6 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const earthDark = lib.color('#6a3024', { roughness: 0.97 });
    const post = lib.color('#6a4a30', { roughness: 0.92 });
    const postDark = lib.color('#3e2c1c', { roughness: 0.94 });
    const thatch = lib.color('#c9a24e', { roughness: 0.96 });
    const thatchDeep = lib.color('#a48438', { roughness: 0.97 });
    const thatchPale = lib.color('#d8b56a', { roughness: 0.94 });
    const soot = lib.color('#1a1612', { roughness: 0.9 });
    const clay = lib.color('#c4623c', { roughness: 0.78 });
    const clayDark = lib.color('#8a4030', { roughness: 0.84 });

    addBox(lib, group, earth, 0.2, 0, 0.15, 6.8, 0.06, 5.7, 1.2);

    const posts: Array<[number, number]> = [
      [1.25, 1.15],
      [5.55, 1.15],
      [1.25, 4.35],
      [5.55, 4.35],
    ];
    for (const [x, z] of posts) {
      addBox(lib, group, post, x, 0.06, z, 0.14, 2.02, 0.14, 0.35);
      addBox(lib, group, postDark, x - 0.02, 0.06, z - 0.02, 0.18, 0.1, 0.18, 0.2);
    }

    addBox(lib, group, post, 1.25, 2.02, 1.22, 4.44, 0.1, 0.12, 0.4);
    addBox(lib, group, post, 1.25, 2.02, 4.3, 4.44, 0.1, 0.12, 0.4);
    addBox(lib, group, postDark, 1.28, 2.02, 1.22, 0.12, 0.1, 3.2, 0.4);
    addBox(lib, group, postDark, 5.52, 2.02, 1.22, 0.12, 0.1, 3.2, 0.4);

    addBox(lib, group, thatchDeep, 0.55, 2.1, 0.42, 6.05, 0.12, 5.05, 0.7);
    addBox(lib, group, thatch, 0.72, 2.2, 0.58, 5.7, 0.1, 4.7, 0.65);
    addBox(lib, group, thatchPale, 1.05, 2.28, 0.85, 5.05, 0.08, 4.15, 0.55);
    addBox(lib, group, thatchDeep, 2.15, 2.34, 1.7, 2.8, 0.08, 2.4, 0.5);
    addBox(lib, group, thatch, 0.48, 2.08, 0.35, 6.2, 0.05, 0.28, 0.35);
    addBox(lib, group, thatch, 0.48, 2.08, 5.22, 6.2, 0.05, 0.28, 0.35);
    addBox(lib, group, thatchPale, 0.42, 2.06, 0.5, 0.22, 0.06, 4.9, 0.3);
    addBox(lib, group, thatchPale, 6.5, 2.06, 0.5, 0.22, 0.06, 4.9, 0.3);

    for (let i = 0; i < 8; i++) {
      const x = 0.85 + i * 0.7;
      addBox(lib, group, i % 2 === 0 ? thatchDeep : thatch, x, 1.72, 0.48, 0.08, 0.38, 0.16, 0.2);
      addBox(lib, group, i % 2 === 0 ? thatch : thatchPale, x + 0.2, 1.74, 5.28, 0.08, 0.34, 0.18, 0.2);
    }

    addBox(lib, group, soot, 2.55, 0.06, 2.35, 0.85, 0.025, 0.62, 0.25);
    addBox(lib, group, soot, 2.75, 0.08, 2.5, 0.42, 0.015, 0.3, 0.2);
    addBox(lib, group, soot, 1.33, 0.2, 1.2, 0.03, 0.7, 0.1, 0.15);
    addBox(lib, group, earthDark, 2.35, 0.07, 2.15, 1.2, 0.015, 0.95, 0.4);

    const jar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.2, 0.36, 8)), clay);
    jar.position.set(4.55, 0.24, 3.35);
    group.add(jar);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 8)), clayDark);
    neck.position.set(4.55, 0.47, 3.35);
    group.add(neck);
    const lip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.11, 0.035, 8)), clay);
    lip.position.set(4.55, 0.535, 3.35);
    group.add(lip);

    return group;
  },
};
