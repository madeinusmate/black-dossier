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
  addBox(lib, parent, mat, x + 0.07, 0.06, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p439-gang-trolley',
  name: 'Gang trolley',
  place: 'Chop gauge yard',
  footprint: { w: 6.8, d: 4.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#5a4634', roughness: 0.88 });
    const deck = lib.standard('planks', { tint: '#6a543c', roughness: 0.86 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const steel = lib.color('#5c6166', { roughness: 0.42, metalness: 0.6 });
    const wheelMat = lib.color('#2e3236', { roughness: 0.38, metalness: 0.64 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    const zL = 1.5;
    const zR = 2.9;
    const railY = 0.22;

    addBox(lib, root, cinder, 0, 0, 0, 6.8, 0.06, 4.4, 1.3);
    addBox(lib, root, dust, 0.4, 0.06, 3.4, 1.5, 0.012, 0.55);

    for (let x = 0.3; x < 6.3; x += 0.7) {
      addBox(lib, root, sleeperMat, x, 0.06, 0.95, 0.18, 0.1, 2.5, 1);
    }
    addRail(lib, root, railMat, 0.2, zL, 6.55, railY);
    addRail(lib, root, railMat, 0.2, zR, 6.55, railY);

    const xs = [2.15, 3.95];
    const zs = [zL, zR];
    for (const x of xs) {
      for (const z of zs) {
        addCyl(lib, root, wheelMat, x, 0.5, z, 0.22, 0.08, 12, 'z');
        addCyl(lib, root, wheelMat, x, 0.5, z + (z === zL ? -0.06 : 0.06), 0.27, 0.025, 10, 'z');
      }
      addCyl(lib, root, steel, x, 0.5, 2.2, 0.04, 1.55, 8, 'z');
    }
    addBox(lib, root, timber, 1.7, 0.58, 1.15, 2.7, 0.08, 0.1, 0.6);
    addBox(lib, root, timber, 1.7, 0.58, 3.05, 2.7, 0.08, 0.1, 0.6);
    addBox(lib, root, deck, 1.75, 0.74, 1.1, 2.6, 0.08, 2.15, 0.8);

    addBox(lib, root, steel, 2.85, 0.82, 1.95, 0.1, 0.22, 0.08);
    addBox(lib, root, steel, 2.85, 0.82, 2.25, 0.1, 0.22, 0.08);
    addCyl(lib, root, steel, 2.9, 1.02, 2.14, 0.035, 0.38, 8, 'z');
    const lever = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.07, 1.02, 0.07)), timber);
    lever.position.set(3.05, 1.38, 2.14);
    lever.rotation.z = -0.4;
    lever.castShadow = true;
    root.add(lever);
    addBox(lib, root, timber, 3.28, 1.72, 2.02, 0.16, 0.05, 0.22);

    addBox(lib, root, timber, 1.95, 0.82, 1.55, 0.42, 0.22, 0.32, 0.5);
    addBox(lib, root, steel, 2.02, 1.04, 1.62, 0.28, 0.04, 0.18);
    addBox(lib, root, steel, 2.28, 0.86, 2.55, 0.35, 0.05, 0.08);

    clump(lib, root, weed, 0.35, 0.4, 0.26);
    clump(lib, root, weed, 5.9, 3.7, 0.32);
    clump(lib, root, weed, 0.4, 3.85, 0.22);
    return root;
  },
};
