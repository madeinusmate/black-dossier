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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p401-bassena',
  name: 'Bassena',
  place: 'Vienna canal',
  footprint: { w: 4.8, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p401-bassena';
    const plaster = lib.standard('plaster', { tint: '#e6dfd2', roughness: 0.93 });
    const tile = lib.color('#f4f1ea', { roughness: 0.45 });
    const tileDark = lib.color('#cbbfa8', { roughness: 0.5 });
    const worn = lib.standard('planks', { tint: '#6a5844', roughness: 0.9 });
    const wet = lib.standard('planks', { tint: '#3a342c', roughness: 0.55 });
    const basin = lib.color('#f7f4ee', { roughness: 0.32 });
    const stain = lib.color('#3f6a48', { roughness: 0.7 });
    const brass = lib.color('#c6a15a', { roughness: 0.3, metalness: 0.72 });
    const cup = lib.color('#efe6d4', { roughness: 0.6 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.5 });

    put(group, lib, plaster, 0.2, 0, 0.2, 0.28, 3.2, 3.8, 1);
    put(group, lib, plaster, 0.2, 0, 0.2, 4.3, 3.2, 0.28, 1);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 4; j++) {
        put(group, lib, (i + j) % 2 === 0 ? tile : tileDark, 0.55 + i * 0.22, 1.05, 0.55 + j * 0.22, 0.2, 0.03, 0.2, 0.2);
      }
    }
    put(group, lib, worn, 0.5, 0, 1.7, 3.9, 0.1, 2.2, 0.6);
    put(group, lib, wet, 0.7, 0.1, 0.7, 1.6, 0.02, 1.3, 0.4);

    for (let i = 0; i < 5; i++) {
      put(group, lib, worn, 2.3, i * 0.22, 1.85 + i * 0.38, 1.3, 0.1, 0.36, 0.4);
    }
    put(group, lib, iron, 2.25, 0.15, 1.9, 0.04, 0.9, 1.9, 0.2);
    put(group, lib, iron, 3.55, 0.15, 3.55, 0.04, 0.7, 0.04, 0.15);

    put(group, lib, basin, 0.7, 1.15, 0.7, 0.7, 0.16, 0.48, 0.3);
    put(group, lib, basin, 0.7, 1.31, 0.7, 0.06, 0.12, 0.48, 0.2);
    put(group, lib, basin, 1.34, 1.31, 0.7, 0.06, 0.12, 0.48, 0.2);
    put(group, lib, basin, 0.7, 1.31, 0.7, 0.7, 0.12, 0.06, 0.2);
    put(group, lib, stain, 0.82, 1.2, 0.78, 0.28, 0.04, 0.22, 0.15);
    put(group, lib, stain, 0.55, 1.15, 0.85, 0.12, 0.35, 0.16, 0.15);
    const tap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8)), brass);
    tap.rotation.z = Math.PI / 2;
    tap.position.set(0.78, 1.55, 0.94);
    group.add(tap);
    const spout = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6)), brass);
    spout.position.set(0.95, 1.48, 0.94);
    group.add(spout);
    put(group, lib, brass, 0.52, 1.5, 0.88, 0.1, 0.08, 0.12, 0.15);
    const mug = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.04, 0.08, 8)), cup);
    mug.position.set(1.2, 1.36, 0.95);
    group.add(mug);
    put(group, lib, wet, 0.85, 1.32, 0.82, 0.22, 0.015, 0.16, 0.1);

    return group;
  },
};
