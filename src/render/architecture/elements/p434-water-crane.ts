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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.035, h * 0.7, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p434-water-crane',
  name: 'Water crane',
  place: 'Chop gauge yard',
  footprint: { w: 9, d: 7 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const concrete = lib.standard('concrete', { tint: '#6e6a62', roughness: 0.92 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const black = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.55 });
    const steel = lib.color('#5c6166', { roughness: 0.4, metalness: 0.6 });
    const canvas = lib.color('#c2b39a', { roughness: 0.92 });
    const canvasDark = lib.color('#8d7d64', { roughness: 0.9 });
    const wet = lib.color('#1c1e22', { roughness: 0.35, metalness: 0.08 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    const zL = 4.25;
    const zR = 5.55;
    const railY = 0.22;

    addBox(lib, root, cinder, 0, 0, 0, 9, 0.06, 7, 1.5);
    addBox(lib, root, dust, 6.2, 0.06, 1.2, 1.6, 0.012, 0.8);

    for (let x = 0.35; x < 8.4; x += 0.7) {
      if (x > 1.05 && x < 2.7) continue;
      addBox(lib, root, sleeperMat, x, 0.06, 3.75, 0.2, 0.1, 2.35, 1);
    }
    addRail(lib, root, railMat, 0.25, zL, 8.7, railY);
    addRail(lib, root, railMat, 0.25, zR, 8.7, railY);

    addBox(lib, root, wet, 1.15, 0.07, 3.8, 1.7, 0.04, 2.15);
    addBox(lib, root, concrete, 1.1, 0.06, 3.75, 1.8, 0.1, 0.1, 0.5);
    addBox(lib, root, concrete, 1.1, 0.06, 5.85, 1.8, 0.1, 0.1, 0.5);
    addBox(lib, root, concrete, 1.1, 0.06, 3.75, 0.1, 0.1, 2.2, 0.5);
    addBox(lib, root, concrete, 2.8, 0.06, 3.75, 0.1, 0.1, 2.2, 0.5);

    addBox(lib, root, concrete, 1.55, 0.06, 0.95, 0.9, 0.12, 0.7, 0.5);
    addCyl(lib, root, black, 2.0, 2.06, 1.3, 0.16, 4.0, 12, 'y');
    addCyl(lib, root, steel, 2.0, 3.86, 1.3, 0.26, 0.18, 12, 'y');
    addBox(lib, root, black, 1.88, 3.78, 1.25, 0.24, 0.14, 3.25);
    addBox(lib, root, black, 1.88, 3.78, 0.4, 0.24, 0.14, 0.9);
    addBox(lib, root, steel, 1.68, 3.35, 0.32, 0.64, 0.42, 0.42);
    slopeZ(lib, root, black, 1.9, 0.08, 0.08, 2.35, 1.4, 3.8, 3.5);
    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.025, 6, 12)), steel);
    wheel.position.set(2.22, 1.45, 1.3);
    wheel.rotation.y = Math.PI / 2;
    wheel.castShadow = true;
    root.add(wheel);

    const bag = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.3, 0.9, 10)), canvas);
    bag.position.set(2.0, 3.2, 4.35);
    bag.castShadow = true;
    bag.receiveShadow = true;
    root.add(bag);
    addCyl(lib, root, canvasDark, 2.0, 3.62, 4.35, 0.1, 0.12, 8, 'y');
    addCyl(lib, root, black, 2.0, 2.7, 4.35, 0.05, 0.22, 8, 'y');
    addBox(lib, root, black, 1.96, 3.7, 4.15, 0.08, 0.08, 0.35);

    clump(lib, root, weed, 0.4, 0.45, 0.32);
    clump(lib, root, weed, 7.6, 6.3, 0.4);
    clump(lib, root, weed, 8.2, 0.5, 0.26);
    clump(lib, root, weed, 0.35, 6.2, 0.3);
    return root;
  },
};
