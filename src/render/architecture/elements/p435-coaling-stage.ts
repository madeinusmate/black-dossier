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

const slopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.1)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addRail = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  z: number,
  x1: number,
  y: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(x1 - x0, 0.12, 0.07)), mat);
  mesh.position.set((x0 + x1) / 2, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.06, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.035, h * 0.66, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p435-coaling-stage',
  name: 'Coaling stage',
  place: 'Chop gauge yard',
  footprint: { w: 12, d: 8.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#4a3c2c', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#2a2218', roughness: 0.94 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const coal = lib.color('#16181a', { roughness: 0.94 });
    const coal2 = lib.color('#2a2826', { roughness: 0.92 });
    const dust = lib.standard('dirt', { tint: '#6a6258', roughness: 1 });
    const pale = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });

    const zL = 6.15;
    const zR = 7.45;

    addBox(lib, root, cinder, 0, 0, 0, 12, 0.06, 8.4, 1.6);
    addBox(lib, root, pale, 5.4, 0.06, 6.4, 1.8, 0.015, 1.1);
    addBox(lib, root, dust, 6.0, 0.07, 5.7, 1.2, 0.02, 0.8);

    const posts: Array<[number, number]> = [
      [0.55, 0.5],
      [4.7, 0.5],
      [0.55, 3.45],
      [4.7, 3.45],
    ];
    for (const [x, z] of posts) {
      addBox(lib, root, dark, x, 0.06, z, 0.16, 2.4, 0.16, 0.8);
    }
    addBox(lib, root, timber, 0.45, 2.28, 0.4, 4.5, 0.14, 0.14, 1);
    addBox(lib, root, timber, 0.45, 2.28, 3.5, 4.5, 0.14, 0.14, 1);
    addBox(lib, root, timber, 0.45, 2.28, 0.4, 0.14, 0.14, 3.24, 1);
    addBox(lib, root, timber, 4.8, 2.28, 0.4, 0.14, 0.14, 3.24, 1);
    addBox(lib, root, dark, 0.5, 2.4, 0.48, 4.35, 0.1, 3.1, 1.1);

    const lumps: Array<[number, number, number, number, number, number]> = [
      [0.7, 2.5, 0.65, 0.9, 0.42, 0.7],
      [1.7, 2.5, 0.7, 1.1, 0.55, 0.85],
      [2.9, 2.5, 0.6, 0.85, 0.48, 1.0],
      [3.7, 2.5, 1.5, 0.7, 0.36, 0.8],
      [0.85, 2.5, 1.7, 1.0, 0.6, 0.9],
      [2.0, 2.5, 1.85, 1.3, 0.7, 1.05],
      [3.3, 2.5, 2.4, 0.9, 0.4, 0.7],
      [1.2, 2.95, 1.15, 0.7, 0.32, 0.55],
      [2.4, 3.05, 1.4, 0.8, 0.28, 0.6],
      [1.6, 2.5, 2.7, 0.85, 0.38, 0.55],
    ];
    lumps.forEach(([x, y, z, w, h, d], i) => {
      addBox(lib, root, i % 2 === 0 ? coal : coal2, x, y, z, w, h, d);
    });

    slopeZ(lib, root, timber, 5.15, 0.08, 0.28, 2.5, 3.55, 1.72, 6.2);
    slopeZ(lib, root, dark, 5.23, 0.72, 0.06, 2.32, 3.6, 1.55, 6.25);
    slopeZ(lib, root, timber, 5.95, 0.08, 0.28, 2.5, 3.55, 1.72, 6.2);
    addBox(lib, root, coal, 5.35, 2.15, 3.7, 0.5, 0.22, 0.45);
    addBox(lib, root, coal2, 5.4, 1.7, 5.5, 0.4, 0.16, 0.35);
    addBox(lib, root, coal, 6.15, 0.08, 6.35, 0.35, 0.1, 0.28);

    addBox(lib, root, timber, 1.15, 0.06, 0.12, 0.08, 2.4, 0.08, 0.7);
    addBox(lib, root, timber, 1.62, 0.06, 0.12, 0.08, 2.4, 0.08, 0.7);
    for (let i = 0; i < 8; i++) {
      addBox(lib, root, timber, 1.15, 0.32 + i * 0.26, 0.14, 0.55, 0.04, 0.045);
    }

    for (let x = 0.4; x < 11.4; x += 0.72) {
      addBox(lib, root, sleeperMat, x, 0.06, 5.6, 0.2, 0.1, 2.4, 1);
    }
    addRail(lib, root, railMat, 0.3, zL, 11.65, 0.22);
    addRail(lib, root, railMat, 0.3, zR, 11.65, 0.22);

    clump(lib, root, weed, 0.3, 4.4, 0.36);
    clump(lib, root, weed, 10.6, 5.15, 0.3);
    clump(lib, root, weed, 8.4, 7.85, 0.28);
    return root;
  },
};
