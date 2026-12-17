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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.03, h * 0.65, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p437-semaphore-wires',
  name: 'Semaphore wires',
  place: 'Chop gauge yard',
  footprint: { w: 18, d: 4.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#4a3c2c', roughness: 0.9 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const wire = lib.color('#2c2e32', { roughness: 0.4, metalness: 0.45 });
    const pulley = lib.color('#5c6166', { roughness: 0.38, metalness: 0.62 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 18, 0.06, 4.4, 1.6);
    addBox(lib, root, dust, 8.2, 0.06, 1.55, 2.4, 0.01, 0.35);

    for (let x = 0.4; x < 17.4; x += 0.72) {
      addBox(lib, root, sleeperMat, x, 0.06, 2.05, 0.18, 0.1, 2.15, 1);
    }
    addRail(lib, root, railMat, 0.25, 2.6, 17.7, 0.22);
    addRail(lib, root, railMat, 0.25, 3.9, 17.7, 0.22);

    const zs = [1.02, 1.2, 1.38];
    const ys = [0.47, 0.51, 0.55];
    for (let i = 0; i < 3; i++) {
      addBox(lib, root, wire, 0.35, ys[i]!, zs[i]!, 17.3, 0.016, 0.016);
    }
    for (let i = 0; i < 8; i++) {
      const x = 0.7 + i * 2.15;
      addBox(lib, root, timber, x, 0.06, 0.48, 0.07, 0.58, 0.07, 0.5);
      addBox(lib, root, timber, x, 0.44, 0.52, 0.05, 0.045, 0.85, 0.4);
      addCyl(lib, root, pulley, x + 0.035, 0.5, 1.2, 0.055, 0.04, 8, 'x');
    }

    clump(lib, root, weed, 0.4, 1.7, 0.28);
    clump(lib, root, weed, 6.4, 1.65, 0.22);
    clump(lib, root, weed, 14.2, 0.35, 0.3);
    clump(lib, root, weed, 16.6, 1.85, 0.26);
    return root;
  },
};
