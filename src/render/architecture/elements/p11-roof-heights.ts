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
  tile = 1.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 24;
const D = 10.4;

export const element: ArchitectureElement = {
  id: 'p11-roof-heights',
  name: 'Three roof heights',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const limeA = lib.color('#f4eee2', { roughness: 0.92 });
    const limeB = lib.color('#efe4d2', { roughness: 0.93 });
    const roofA = lib.color('#f8f3e8', { roughness: 0.9 });
    const roofB = lib.color('#f3ead8', { roughness: 0.9 });
    const riserMat = lib.color('#ddd4c6', { roughness: 0.94 });
    const limestone = lib.color('#d9d1c0', { roughness: 0.88 });
    const landingMat = lib.color('#cfc6b4', { roughness: 0.9 });

    const slab = 0.18;
    const lowWall = 3.02;
    const midWall = 3.82;
    const highWall = 5.22;
    const lowTop = lowWall + slab;
    const midTop = midWall + slab;
    const highTop = highWall + slab;
    const parapet = 0.9;
    const stairZ = 4.05;
    const stairD = 1.2;

    const shell = (x: number, w: number, h: number, mat: THREE.Material, east: boolean, west: boolean): void => {
      if (west) addBox(group, lib, mat, x, 0, 0, 0.4, h, D);
      if (east) addBox(group, lib, mat, x + w - 0.4, 0, 0, 0.4, h, D);
      addBox(group, lib, mat, x, 0, 0, w, h, 0.4);
      addBox(group, lib, mat, x, 0, D - 0.4, w, h, 0.4);
    };

    shell(0, 8, lowWall, limeA, false, true);
    shell(8, 8, midWall, riserMat, false, true);
    shell(16, 8, highWall, riserMat, true, true);
    addBox(group, lib, limeB, 4, 0, 0.4, 0.28, lowWall, D - 0.8);
    addBox(group, lib, limeB, 12, 0, 0.4, 0.28, midWall, D - 0.8);
    addBox(group, lib, limeA, 20, 0, 0.4, 0.28, highWall, D - 0.8);

    const plate = (x: number, y: number, matL: THREE.Material, matR: THREE.Material): void => {
      addBox(group, lib, matL, x, y, 0, 4, slab, D);
      addBox(group, lib, matR, x + 4, y, 0, 4, slab, D);
    };
    plate(0, lowWall, roofA, roofB);
    plate(8, midWall, roofA, roofB);
    plate(16, highWall, roofA, roofB);

    const rim = (x: number, w: number, y: number, north: boolean, south: boolean, west: boolean, east: boolean): void => {
      if (south) addBox(group, lib, limeA, x, y, 0, w, parapet, 0.18);
      if (north) addBox(group, lib, limeA, x, y, D - 0.18, w, parapet, 0.18);
      if (west) addBox(group, lib, limeA, x, y, 0.18, 0.18, parapet, D - 0.36);
      if (east) addBox(group, lib, limeA, x + w - 0.18, y, 0.18, 0.18, parapet, D - 0.36);
    };
    rim(0, 8, lowTop, true, true, true, false);
    rim(8, 8, midTop, true, true, false, false);
    rim(16, 8, highTop, true, true, false, true);
    addBox(group, lib, limeA, 8, midTop, 0.18, 0.18, parapet, stairZ - 0.18);
    addBox(group, lib, limeA, 8, midTop, stairZ + stairD, 0.18, parapet, D - (stairZ + stairD) - 0.18);
    addBox(group, lib, limeA, 16, highTop, 0.18, 0.18, parapet, stairZ - 0.18);
    addBox(group, lib, limeA, 16, highTop, stairZ + stairD, 0.18, parapet, D - (stairZ + stairD) - 0.18);

    const flight = (
      xEnd: number,
      y0: number,
      y1: number,
      count: number,
    ): void => {
      const rise = (y1 - y0) / count;
      const going = 0.34;
      const run = count * going;
      const x0 = xEnd - run;
      addBox(group, lib, landingMat, x0 - 1, y0, stairZ, 1, 0.04, stairD, 0.75);
      addBox(group, lib, landingMat, xEnd, y1, stairZ, 1, 0.04, stairD, 0.75);
      for (let i = 0; i < count; i++) {
        addBox(group, lib, limestone, x0 + i * going, y0 + 0.04 + i * rise, stairZ, going + 0.025, rise, stairD, 0.65);
        addBox(group, lib, limeA, x0 + i * going, y0 + 0.04 + i * rise, stairZ + stairD, going, rise + 0.42, 0.15);
      }
    };
    flight(8, lowTop, midTop, 5);
    flight(16, midTop, highTop, 8);

    return group;
  },
};
