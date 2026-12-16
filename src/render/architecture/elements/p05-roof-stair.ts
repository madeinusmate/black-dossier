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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 15.2;
const D = 8.4;

export const element: ArchitectureElement = {
  id: 'p05-roof-stair',
  name: 'External roof stair',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const roofLime = lib.color('#f7f2e6', { roughness: 0.9 });
    const riserMat = lib.color('#e4dcd0', { roughness: 0.94 });
    const limestone = lib.color('#d9d1c0', { roughness: 0.88 });
    const landingMat = lib.color('#cfc6b4', { roughness: 0.9 });

    const lowWall = 2.88;
    const highWall = 4.08;
    const slab = 0.18;
    const lowTop = lowWall + slab;
    const highTop = highWall + slab;
    const joint = 8.15;
    const stairZ = 3.15;
    const stairD = 1.2;
    const going = 0.34;
    const rise = 0.15;
    const flightX = 5.83;
    const steps = 8;

    addBox(group, lib, lime, 0, 0, 0, 0.42, lowWall, D);
    addBox(group, lib, lime, 0, 0, 0, joint, lowWall, 0.4);
    addBox(group, lib, lime, 0, 0, D - 0.4, joint, lowWall, 0.4);
    addBox(group, lib, riserMat, joint, 0, 0, 0.4, highWall, stairZ);
    addBox(group, lib, riserMat, joint, 0, stairZ + stairD, 0.4, highWall, D - (stairZ + stairD));
    addBox(group, lib, riserMat, joint, 0, stairZ, 0.4, lowWall, stairD);
    addBox(group, lib, lime, joint, 0, 0, W - joint, highWall, 0.4);
    addBox(group, lib, lime, joint, 0, D - 0.4, W - joint, highWall, 0.4);
    addBox(group, lib, lime, W - 0.42, 0, 0, 0.42, highWall, D);

    addBox(group, lib, roofLime, 0, lowWall, 0, joint, slab, stairZ);
    addBox(group, lib, roofLime, 0, lowWall, stairZ + stairD, joint, slab, D - stairZ - stairD);
    addBox(group, lib, roofLime, 0, lowWall, stairZ, flightX, slab, stairD);
    addBox(group, lib, roofLime, flightX, lowWall, stairZ, joint - flightX, slab, stairD);

    addBox(group, lib, roofLime, joint, highWall, 0, W - joint, slab, stairZ);
    addBox(group, lib, roofLime, joint, highWall, stairZ + stairD, W - joint, slab, D - stairZ - stairD);
    addBox(group, lib, roofLime, joint, highWall, stairZ, 0.4, slab, stairD);
    addBox(group, lib, roofLime, joint + 0.4 + 1, highWall, stairZ, W - (joint + 1.4), slab, stairD);

    addBox(group, lib, landingMat, flightX - 1, lowTop, stairZ, 1, 0.04, stairD, 0.8);
    addBox(group, lib, landingMat, joint + 0.4, highTop, stairZ, 1, 0.04, stairD, 0.8);

    for (let i = 0; i < steps; i++) {
      addBox(
        group,
        lib,
        limestone,
        flightX + i * going,
        lowTop + 0.04 + i * rise,
        stairZ,
        going + 0.03,
        rise,
        stairD,
        0.7,
      );
      addBox(
        group,
        lib,
        lime,
        flightX + i * going,
        lowTop + 0.04 + i * rise,
        stairZ + stairD,
        going,
        rise + 0.46,
        0.16,
      );
    }

    const parapet = 0.88;
    addBox(group, lib, lime, 0, lowTop, 0, joint, parapet, 0.18);
    addBox(group, lib, lime, 0, lowTop, D - 0.18, joint, parapet, 0.18);
    addBox(group, lib, lime, 0, lowTop, 0.18, 0.18, parapet, D - 0.36);
    addBox(group, lib, lime, joint, highTop, 0, W - joint, parapet, 0.18);
    addBox(group, lib, lime, joint, highTop, D - 0.18, W - joint, parapet, 0.18);
    addBox(group, lib, lime, W - 0.18, highTop, 0.18, 0.18, parapet, D - 0.36);
    addBox(group, lib, lime, joint, highTop, 0.18, 0.18, parapet, stairZ - 0.18);
    addBox(group, lib, lime, joint, highTop, stairZ + stairD, 0.18, parapet, D - (stairZ + stairD) - 0.18);

    return group;
  },
};
