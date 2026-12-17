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

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slopeX = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  z: number,
  depth: number,
  thick: number,
  y0: number,
  x0: number,
  y1: number,
  x1: number,
): void => {
  const dy = y1 - y0;
  const dx = x1 - x0;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(Math.hypot(dx, dy), thick, depth, 0.8)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + depth / 2);
  mesh.rotation.z = Math.atan2(dy, dx);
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
  addBox(lib, parent, mat, x, 0.05, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.07, 0.05, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p449-cattle-wagon',
  name: 'Cattle wagon',
  place: 'Chop gauge yard',
  footprint: { w: 13.2, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#7a5a3c', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3e3024', roughness: 0.93 });
    const straw = lib.color('#d2c07a', { roughness: 0.95 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.44, metalness: 0.58 });
    const weed = lib.standard('foliage', { tint: '#686432', roughness: 0.97 });

    const zL = 1.7;
    const zR = 3.1;
    addBox(lib, root, cinder, 0, 0, 0, 13.2, 0.05, 4.8, 1.5);
    addBox(lib, root, dust, 9.4, 0.05, 1.5, 2.2, 0.012, 1.8);
    for (let x = 0.4; x < 12.5; x += 0.7) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.55, 0.22, 0.1, zR - zL + 1.1, 0.9);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(12.2, 0.12, 0.07)), rail);
      mesh.position.set(6.5, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(zL);
    addRail(zR);

    const axle = (x: number): void => {
      addCyl(lib, root, steel, x, 0.74, zL, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zR, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zL + 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, zR - 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, 2.4, 0.04, 1.25, 8, 'z');
    };
    axle(3.1);
    axle(7.4);

    addBox(lib, root, dark, 2.15, 0.96, 1.9, 6.3, 0.14, 0.1, 0.8);
    addBox(lib, root, dark, 2.15, 0.96, 2.8, 6.3, 0.14, 0.1, 0.8);
    addBox(lib, root, timber, 2.05, 0.84, 1.4, 0.14, 0.3, 2.0, 0.7);
    addCyl(lib, root, steel, 1.9, 0.98, 1.85, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 1.9, 0.98, 2.95, 0.1, 0.24, 10, 'x');

    addBox(lib, root, timber, 2.25, 1.12, 1.4, 6.15, 0.08, 2.0, 0.8);
    addBox(lib, root, dark, 2.25, 1.2, 1.32, 6.15, 0.1, 0.1);
    addBox(lib, root, dark, 2.25, 1.2, 3.38, 6.15, 0.1, 0.1);
    addBox(lib, root, dark, 2.25, 2.85, 1.32, 6.15, 0.1, 0.1);
    addBox(lib, root, dark, 2.25, 2.85, 3.38, 6.15, 0.1, 0.1);
    for (let i = 0; i < 22; i += 1) {
      const x = 2.32 + i * 0.28;
      addBox(lib, root, timber, x, 1.28, 1.32, 0.07, 1.58, 0.08, 0.45);
      addBox(lib, root, timber, x, 1.28, 3.4, 0.07, 1.58, 0.08, 0.45);
    }
    for (let i = 0; i < 6; i += 1) {
      const z = 1.5 + i * 0.3;
      addBox(lib, root, timber, 2.28, 1.28, z, 0.08, 1.58, 0.08, 0.45);
    }
    addBox(lib, root, dark, 2.25, 2.05, 1.38, 6.15, 0.08, 0.08);
    addBox(lib, root, dark, 2.25, 2.05, 3.34, 6.15, 0.08, 0.08);

    for (let i = 0; i < 7; i += 1) {
      addBox(lib, root, dark, 2.4 + i * 0.85, 2.98, 1.45, 0.55, 0.06, 1.9, 0.6);
    }

    addBox(lib, root, straw, 2.5, 1.2, 1.6, 1.4, 0.12, 1.55);
    addBox(lib, root, straw, 4.1, 1.2, 1.7, 1.8, 0.18, 1.3);
    addBox(lib, root, straw, 6.1, 1.2, 1.55, 1.5, 0.1, 1.6);
    addBox(lib, root, straw, 3.2, 1.28, 2.2, 0.7, 0.08, 0.5);
    addBox(lib, root, straw, 5.2, 1.3, 1.85, 0.9, 0.14, 0.7);
    addBox(lib, root, straw, 7.2, 1.2, 1.9, 0.8, 0.16, 1.0);

    slopeX(lib, root, timber, 1.5, 0.28, 0.05, 1.18, 8.4, 0.14, 11.35);
    slopeX(lib, root, timber, 1.95, 0.28, 0.05, 1.18, 8.4, 0.14, 11.35);
    slopeX(lib, root, timber, 2.4, 0.28, 0.05, 1.18, 8.4, 0.14, 11.35);
    slopeX(lib, root, timber, 2.85, 0.28, 0.05, 1.18, 8.4, 0.14, 11.35);
    slopeX(lib, root, dark, 1.38, 0.08, 0.06, 1.35, 8.35, 0.28, 11.4);
    slopeX(lib, root, dark, 3.18, 0.08, 0.06, 1.35, 8.35, 0.28, 11.4);
    addBox(lib, root, straw, 8.6, 1.16, 1.7, 0.7, 0.06, 1.4);

    clump(lib, root, weed, 0.3, 0.35, 0.32);
    clump(lib, root, weed, 12.2, 0.4, 0.4);
    clump(lib, root, weed, 11.6, 4.2, 0.28);
    clump(lib, root, weed, 0.45, 4.15, 0.24);
    return root;
  },
};
