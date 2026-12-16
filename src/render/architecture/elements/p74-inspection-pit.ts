import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p74-inspection-pit',
  name: 'Inspection pit',
  place: 'Chop gauge yard',
  footprint: { w: 16, d: 6 },
  build: (lib) => {
    const root = new THREE.Group();
    const L = 16;
    const D = 6;
    const pitX0 = 2.15;
    const pitX1 = 13.35;
    const pitZ0 = 2.5;
    const pitZ1 = 3.5;
    const lip = 0.1;
    const floorY = lip - 1.2;
    const pitW = pitX1 - pitX0;
    const pitD = pitZ1 - pitZ0;

    const concrete = lib.standard('concrete', { tint: '#7a766c', roughness: 0.94 });
    const oily = lib.standard('concrete', { tint: '#4a463e', roughness: 0.58, metalness: 0.08 });
    const pitDark = lib.color('#0c0b0a', { roughness: 0.97 });
    const oil = lib.color('#161410', { roughness: 0.24, metalness: 0.2 });
    const railMat = lib.color('#2b2d30', { roughness: 0.4, metalness: 0.68 });
    const board = lib.standard('planks', { tint: '#5c4a36', roughness: 0.9 });
    const lamp = lib.color('#ffd9a6', { roughness: 0.3, emissive: '#ffaa42', emissiveIntensity: 1.3 });
    const hood = lib.color('#2a2c2e', { roughness: 0.5, metalness: 0.5 });

    addBox(lib, root, concrete, 0, 0, 0, L, lip, pitZ0, 2.4);
    addBox(lib, root, concrete, 0, 0, pitZ1, L, lip, D - pitZ1, 2.4);
    addBox(lib, root, concrete, 0, 0, pitZ0, pitX0, lip, pitD, 2.4);
    addBox(lib, root, concrete, pitX1, 0, pitZ0, L - pitX1, lip, pitD, 2.4);
    addBox(lib, root, oily, 1.6, lip - 0.002, pitZ0 - 0.55, pitX1 - 1.2, 0.02, 0.55, 1.6);
    addBox(lib, root, oily, 1.6, lip - 0.002, pitZ1, pitX1 - 1.2, 0.02, 0.55, 1.6);

    addBox(lib, root, pitDark, pitX0, floorY - 0.1, pitZ0, pitW, 0.1, pitD);
    addBox(lib, root, pitDark, pitX0, floorY, pitZ0 - 0.1, pitW, lip - floorY, 0.1);
    addBox(lib, root, pitDark, pitX0, floorY, pitZ1, pitW, lip - floorY, 0.1);
    addBox(lib, root, pitDark, pitX1, floorY, pitZ0, 0.1, lip - floorY, pitD);
    addBox(lib, root, oil, pitX0 + 1.2, floorY + 0.004, pitZ0 + 0.28, 4.2, 0.015, 0.22);
    addBox(lib, root, oil, pitX0 + 6.1, floorY + 0.004, pitZ0 + 0.45, 2.4, 0.015, 0.18);
    addBox(lib, root, pitDark, pitX0 + 7.4, floorY + 0.01, pitZ0 + 0.38, 0.55, 0.02, 0.24);

    const steps = 6;
    const tread = 0.28;
    const rise = 1.2 / steps;
    for (let i = 0; i < steps; i++) {
      const top = lip - rise * (i + 1);
      const h = top - floorY;
      addBox(lib, root, concrete, pitX0 + i * tread, floorY, pitZ0 + 0.06, tread + 0.01, h, pitD - 0.12, 1.2);
    }
    addBox(lib, root, hood, pitX0 + 0.08, lip * 0.4, pitZ0 + 0.02, 0.04, 0.7, 0.04);
    addBox(lib, root, hood, pitX0 + 0.08, lip * 0.4, pitZ1 - 0.06, 0.04, 0.7, 0.04);

    const railY = lip + 0.14;
    const railSouth = pitZ0 - 0.22;
    const railNorth = pitZ1 + 0.22;
    const southRail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(L - 0.7, 0.12, 0.07)), railMat);
    southRail.position.set(L / 2, railY, railSouth);
    southRail.castShadow = true;
    southRail.receiveShadow = true;
    root.add(southRail);
    const northRail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(L - 0.7, 0.12, 0.07)), railMat);
    northRail.position.set(L / 2, railY, railNorth);
    northRail.castShadow = true;
    northRail.receiveShadow = true;
    root.add(northRail);
    for (let x = 0.4; x < pitX0 - 0.1; x += 0.7) {
      addBox(lib, root, concrete, x, lip, railSouth - 0.35, 0.22, 0.06, railNorth - railSouth + 0.7, 1.4);
    }
    for (let x = pitX1 + 0.15; x < L - 0.45; x += 0.7) {
      addBox(lib, root, concrete, x, lip, railSouth - 0.35, 0.22, 0.06, railNorth - railSouth + 0.7, 1.4);
    }

    for (let x = 11.35; x < 13.15; x += 0.32) {
      addBox(lib, root, board, x, lip + 0.02, pitZ0 - 0.08, 0.2, 0.05, pitD + 0.16, 0.9);
    }

    addBox(lib, root, hood, 8.15, floorY + 0.35, pitZ1 - 0.02, 0.28, 0.22, 0.12);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), lamp);
    bulb.position.set(8.29, floorY + 0.4, pitZ1 - 0.02);
    root.add(bulb);

    addBox(lib, root, oil, 3.4, lip + 0.001, pitZ0 - 0.42, 1.8, 0.012, 0.32);
    addBox(lib, root, oil, 9.2, lip + 0.001, pitZ1 + 0.08, 2.2, 0.012, 0.36);

    return root;
  },
};
