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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addPole = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rTop: number,
  rBot: number,
  h: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rTop, rBot, h, 10)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p564-clay-jar',
  name: 'Clay jar',
  place: 'Cuba cane',
  footprint: { w: 2.8, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const timber = lib.color('#6b4a30', { roughness: 0.9 });
    const timberDark = lib.color('#3e2a1c', { roughness: 0.93 });
    const clay = lib.color('#c4623c', { roughness: 0.72 });
    const clayDeep = lib.color('#a04e32', { roughness: 0.78 });
    const clayRim = lib.color('#d2784e', { roughness: 0.66 });
    const wet = lib.color('#4a2c22', { roughness: 0.55 });
    const wetDark = lib.color('#2e1c16', { roughness: 0.48 });

    addBox(lib, group, earth, 0.08, 0, 0.08, 2.64, 0.05, 2.34, 0.8);

    const sx = 0.72;
    const sz = 0.48;
    const legs: Array<[number, number]> = [
      [sx, sz],
      [sx + 0.86, sz],
      [sx, sz + 0.62],
      [sx + 0.86, sz + 0.62],
    ];
    for (const [x, z] of legs) {
      addBox(lib, group, timber, x, 0.05, z, 0.08, 0.66, 0.08, 0.2);
    }
    addBox(lib, group, timberDark, sx, 0.28, sz + 0.28, 0.94, 0.06, 0.08, 0.2);
    addBox(lib, group, timberDark, sx + 0.42, 0.28, sz, 0.08, 0.06, 0.7, 0.2);
    addBox(lib, group, timber, sx - 0.04, 0.68, sz - 0.04, 1.06, 0.07, 0.8, 0.35);
    addBox(lib, group, timberDark, sx + 0.08, 0.75, sz + 0.06, 0.78, 0.04, 0.1, 0.2);
    addBox(lib, group, timberDark, sx + 0.08, 0.75, sz + 0.28, 0.78, 0.04, 0.1, 0.2);
    addBox(lib, group, timberDark, sx + 0.08, 0.75, sz + 0.5, 0.78, 0.04, 0.1, 0.2);

    const jx = 1.24;
    const jz = 0.86;
    addPole(lib, group, clayDeep, jx, 0.79, jz, 0.24, 0.2, 0.16);
    addPole(lib, group, clay, jx, 0.95, jz, 0.38, 0.26, 0.22);
    addPole(lib, group, clay, jx, 1.17, jz, 0.34, 0.38, 0.16);
    addPole(lib, group, clayDeep, jx, 1.33, jz, 0.18, 0.3, 0.14);
    addPole(lib, group, clayRim, jx, 1.47, jz, 0.15, 0.14, 0.1);
    addPole(lib, group, clay, jx, 1.57, jz, 0.2, 0.16, 0.045);

    addBox(lib, group, wetDark, jx + 0.28, 0.95, jz - 0.02, 0.025, 0.28, 0.05, 0.1);

    const cup = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.048, 0.08, 8)), clayRim);
    cup.position.set(1.78, 0.79, 0.7);
    group.add(cup);
    const cupWell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.036, 0.02, 8)), wet);
    cupWell.position.set(1.78, 0.82, 0.7);
    group.add(cupWell);

    const patch = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.42, 0.02, 12)), wet);
    patch.position.set(1.35, 0.07, 1.85);
    group.add(patch);
    const patchCore = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.18, 0.018, 8)), wetDark);
    patchCore.position.set(1.48, 0.085, 1.78);
    group.add(patchCore);

    return group;
  },
};
