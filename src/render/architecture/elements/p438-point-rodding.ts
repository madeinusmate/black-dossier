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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.06, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p438-point-rodding',
  name: 'Point rodding',
  place: 'Chop gauge yard',
  footprint: { w: 16, d: 5.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#3a3024', roughness: 0.92 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const rod = lib.color('#4e5256', { roughness: 0.48, metalness: 0.58 });
    const steel = lib.color('#5c6166', { roughness: 0.4, metalness: 0.62 });
    const grease = lib.color('#14120e', { roughness: 0.28, metalness: 0.12 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 16, 0.06, 5.4, 1.5);
    addBox(lib, root, dust, 2.2, 0.06, 0.35, 1.8, 0.012, 0.5);

    for (let x = 0.35; x < 15.5; x += 0.72) {
      addBox(lib, root, sleeperMat, x, 0.06, 2.6, 0.18, 0.1, 2.45, 1);
    }
    addRail(lib, root, railMat, 0.25, 3.15, 15.75, 0.22);
    addRail(lib, root, railMat, 0.25, 4.55, 15.75, 0.22);

    for (let i = 0; i < 9; i++) {
      const x = 0.55 + i * 1.45;
      if (x > 12.3 && x < 14.3) continue;
      addBox(lib, root, timber, x, 0.06, 0.42, 0.16, 0.1, 0.95, 0.7);
      addBox(lib, root, steel, x + 0.02, 0.16, 0.48, 0.05, 0.1, 0.05);
      addBox(lib, root, steel, x + 0.02, 0.16, 1.22, 0.05, 0.1, 0.05);
      addCyl(lib, root, steel, x + 0.08, 0.24, 0.62, 0.055, 0.08, 8, 'z');
      addCyl(lib, root, steel, x + 0.08, 0.24, 1.18, 0.055, 0.08, 8, 'z');
      addBox(lib, root, grease, x - 0.02, 0.28, 0.55, 0.14, 0.02, 0.16);
    }

    addBox(lib, root, rod, 0.3, 0.28, 0.56, 12.35, 0.08, 0.09);
    addBox(lib, root, rod, 0.3, 0.28, 1.12, 12.35, 0.08, 0.09);
    addBox(lib, root, rod, 14.15, 0.28, 0.56, 1.5, 0.08, 0.09);

    addBox(lib, root, steel, 12.7, 0.06, 0.4, 1.35, 0.08, 1.15);
    addBox(lib, root, steel, 13.2, 0.14, 0.55, 0.1, 0.55, 0.55);
    addCyl(lib, root, steel, 13.25, 0.42, 0.82, 0.06, 0.12, 8, 'x');
    addBox(lib, root, grease, 13.05, 0.4, 0.7, 0.18, 0.03, 0.22);
    const crank = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.08, 0.48, 0.08)), rod);
    crank.position.set(13.45, 0.5, 1.05);
    crank.rotation.x = -0.7;
    crank.castShadow = true;
    crank.receiveShadow = true;
    root.add(crank);
    addBox(lib, root, rod, 13.15, 0.3, 1.05, 0.55, 0.08, 0.08);
    addBox(lib, root, steel, 12.55, 0.3, 0.5, 0.12, 0.1, 0.22);
    addBox(lib, root, steel, 14.05, 0.3, 0.5, 0.12, 0.1, 0.22);

    clump(lib, root, weed, 0.35, 1.7, 0.26);
    clump(lib, root, weed, 15.2, 1.85, 0.32);
    clump(lib, root, weed, 8.4, 5.0, 0.24);
    return root;
  },
};
