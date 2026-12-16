import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 9.4;
const D = 7.2;

export const element: ArchitectureElement = {
  id: 'p08-broken-parapet',
  name: 'Broken parapet',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const roofLime = lib.color('#f7f2e6', { roughness: 0.9 });
    const copingMat = lib.color('#b7b2a8', { roughness: 0.88 });
    const spoutMat = lib.color('#c4beb2', { roughness: 0.86 });

    const wallH = 2.28;
    const slab = 0.22;
    const top = wallH + slab;

    addBox(group, lib, lime, 0, 0, 0, W, wallH, 0.42);
    addBox(group, lib, lime, 0, 0, D - 0.42, W, wallH, 0.42);
    addBox(group, lib, lime, 0, 0, 0.42, 0.42, wallH, D - 0.84);
    addBox(group, lib, lime, W - 0.42, 0, 0.42, 0.42, wallH, D - 0.84);
    addBox(group, lib, roofLime, 0.08, wallH, 0.08, W - 0.16, slab, D - 0.16);

    const northZ = 6.48;
    const northT = 0.3;
    const runs: Array<[number, number, number]> = [
      [0.12, 2.05, 1.06],
      [2.17, 0.92, 0.4],
      [3.09, 1.65, 1.02],
      [4.74, 0.68, 0.26],
      [5.42, 1.4, 0.98],
      [6.82, 0.82, 0.48],
      [7.64, 1.55, 1.08],
    ];
    for (const run of runs) {
      addBox(group, lib, lime, run[0], top, northZ, run[1], run[2], northT);
    }

    const coping = (x: number, z: number, w: number, d: number, y: number, h: number): void => {
      addBox(group, lib, copingMat, x, y, z, w, h, d, 0.6);
    };
    const layCoping = (x0: number, x1: number, z: number, d: number, y: number, gapAt: number): void => {
      let x = x0;
      const lengths = [0.62, 0.44, 0.7, 0.38, 0.55, 0.48];
      let n = 0;
      while (x < x1 - 0.2) {
        const len = lengths[n % lengths.length] ?? 0.5;
        if (x + len > x1) break;
        const missing = Math.abs(x - gapAt) < 0.35;
        if (!missing) coping(x, z, len, d, y, 0.12 + (n % 3) * 0.02);
        x += len + (missing ? 0.42 : 0.04);
        n += 1;
      }
    };

    layCoping(0.12, 2.17, northZ - 0.04, 0.38, top + 1.06, -1);
    layCoping(3.09, 4.74, northZ - 0.03, 0.36, top + 1.02, 3.55);
    layCoping(5.42, 6.82, northZ - 0.02, 0.34, top + 0.98, -1);
    layCoping(7.64, 9.19, northZ - 0.04, 0.38, top + 1.08, 8.15);

    addBox(group, lib, lime, 0.15, top, 0.12, W - 0.3, 1.0, 0.26);
    layCoping(0.2, W - 0.3, 0.08, 0.34, top + 1.0, -1);

    addBox(group, lib, lime, 0.12, top, 0.38, 0.26, 1.02, 2.4);
    addBox(group, lib, lime, 0.12, top, 2.78, 0.26, 0.46, 0.7);
    addBox(group, lib, lime, 0.12, top, 3.48, 0.26, 1.0, D - 3.48 - 0.7);
    layCoping(0.08, 0.46, 0.4, 0.55, top + 1.02, -1);
    layCoping(0.08, 0.46, 3.5, 0.5, top + 1.0, 3.7);

    addBox(group, lib, lime, W - 0.4, top, 0.4, 0.28, 1.0, 2.2);
    addBox(group, lib, lime, W - 0.4, top, 2.6, 0.28, 0.38, 0.85);
    addBox(group, lib, lime, W - 0.4, top, 3.45, 0.28, 1.04, 2.7);
    layCoping(W - 0.46, W - 0.08, 0.45, 0.6, top + 1.0, -1);
    layCoping(W - 0.46, W - 0.08, 3.5, 0.7, top + 1.04, -1);

    const spout = new THREE.Group();
    spout.position.set(7.05, top + 0.42, northZ + northT - 0.04);
    spout.rotation.x = 0.18;
    const sole = new THREE.Mesh(lib.track(worldUvBox(0.26, 0.06, 0.42, 0.4)), spoutMat);
    sole.position.set(0.13, 0.03, 0.21);
    spout.add(sole);
    const cheekL = new THREE.Mesh(lib.track(worldUvBox(0.05, 0.09, 0.42, 0.4)), spoutMat);
    cheekL.position.set(0.025, 0.08, 0.21);
    spout.add(cheekL);
    const cheekR = new THREE.Mesh(lib.track(worldUvBox(0.05, 0.09, 0.42, 0.4)), spoutMat);
    cheekR.position.set(0.235, 0.08, 0.21);
    spout.add(cheekR);
    group.add(spout);

    return group;
  },
};
