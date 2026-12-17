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
  tile = 0.55,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p389-marble-table',
  name: 'Marble table',
  place: 'Vienna canal',
  footprint: { w: 4.4, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p389-marble-table';
    const flag = lib.standard('rock', { tint: '#d9d3c6', roughness: 0.9 });
    const flagB = lib.standard('rock', { tint: '#b7b1a4', roughness: 0.78 });
    const wet = lib.standard('rock', { tint: '#7e7a72', roughness: 0.42 });
    const marble = lib.color('#f4f1ea', { roughness: 0.28, metalness: 0.04 });
    const vein = lib.color('#c9c3b8', { roughness: 0.35 });
    const iron = lib.color('#1c1e22', { roughness: 0.38, metalness: 0.7 });
    const beech = lib.standard('planks', { tint: '#4a3428', roughness: 0.74 });
    const ringMat = lib.color('#c8b48a', { roughness: 0.45, metalness: 0.25 });

    for (let ix = 0; ix < 5; ix++) {
      for (let iz = 0; iz < 5; iz++) {
        const wetStone = ix === 2 && iz >= 2;
        const mat = wetStone ? wet : (ix + iz) % 2 === 0 ? flag : flagB;
        put(group, lib, mat, 0.2 + ix * 0.8, 0, 0.15 + iz * 0.78, 0.74, 0.07, 0.72, 0.5);
      }
    }

    const top = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.46, 0.46, 0.045, 20)), marble);
    top.position.set(2.15, 0.76, 2.15);
    group.add(top);
    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.45, 0.012, 6, 20)), vein);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(2.15, 0.76, 2.15);
    group.add(lip);
    put(group, lib, vein, 1.85, 0.782, 2.05, 0.55, 0.006, 0.02, 0.2);

    const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.07, 0.58, 8)), iron);
    stem.position.set(2.15, 0.44, 2.15);
    group.add(stem);
    const foot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.32, 0.04, 12)), iron);
    foot.position.set(2.15, 0.12, 2.15);
    group.add(foot);
    put(group, lib, iron, 1.82, 0.08, 2.08, 0.66, 0.04, 0.06, 0.2);
    put(group, lib, iron, 2.08, 0.08, 1.82, 0.06, 0.04, 0.66, 0.2);

    const cup = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.008, 6, 14)), ringMat);
    cup.rotation.x = Math.PI / 2;
    cup.position.set(2.32, 0.79, 1.98);
    group.add(cup);

    put(group, lib, beech, 2.85, 0.46, 1.85, 0.38, 0.035, 0.38, 0.3);
    put(group, lib, iron, 2.88, 0.1, 1.88, 0.03, 0.38, 0.03, 0.2);
    put(group, lib, iron, 3.17, 0.1, 1.88, 0.03, 0.38, 0.03, 0.2);
    put(group, lib, iron, 2.88, 0.1, 2.17, 0.03, 0.38, 0.03, 0.2);
    put(group, lib, iron, 3.17, 0.1, 2.17, 0.03, 0.38, 0.03, 0.2);
    const back = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.012, 5, 12, Math.PI)), iron);
    back.position.set(3.22, 0.72, 2.04);
    back.rotation.y = Math.PI / 2;
    group.add(back);
    put(group, lib, iron, 3.18, 0.48, 1.9, 0.025, 0.22, 0.025, 0.15);
    put(group, lib, iron, 3.18, 0.48, 2.16, 0.025, 0.22, 0.025, 0.15);

    return group;
  },
};
