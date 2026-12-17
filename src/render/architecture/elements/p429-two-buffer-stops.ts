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
  addBox(lib, parent, mat, x + 0.09, 0.06, z + 0.06, 0.035, h * 0.65, 0.03);
  addBox(lib, parent, mat, x - 0.03, 0.06, z + 0.08, 0.03, h * 0.45, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p429-two-buffer-stops',
  name: 'Two buffer stops',
  place: 'Chop gauge yard',
  footprint: { w: 16, d: 9 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#4a3c2a', roughness: 0.9 });
    const heavyWood = lib.standard('planks', { tint: '#2a2218', roughness: 0.93 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const steel = lib.color('#5a5e62', { roughness: 0.44, metalness: 0.6 });
    const lamp = lib.color('#c4281c', { roughness: 0.4, emissive: '#ff2a18', emissiveIntensity: 0.45 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.96 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 16, 0.06, 9, 1.6);
    addBox(lib, root, dust, 10.2, 0.06, 4.2, 2.4, 0.012, 1.6);

    const lightL = 1.6;
    const lightR = 3.0;
    const heavyL = 5.44;
    const heavyR = 7.16;
    for (let x = 0.4; x < 10.7; x += 0.72) {
      addBox(lib, root, sleeperMat, x, 0.06, lightL - 0.36, 0.2, 0.1, lightR - lightL + 0.72, 1);
      addBox(lib, root, sleeperMat, x, 0.06, heavyL - 0.42, 0.22, 0.11, heavyR - heavyL + 0.84, 1.1);
    }
    addRail(lib, root, railMat, 0.35, lightL, 11.05, 0.22);
    addRail(lib, root, railMat, 0.35, lightR, 11.05, 0.22);
    addRail(lib, root, railMat, 0.35, heavyL, 11.15, 0.23);
    addRail(lib, root, railMat, 0.35, heavyR, 11.15, 0.23);

    addBox(lib, root, timber, 11.55, 0.06, lightL - 0.12, 0.16, 0.95, 0.16, 0.7);
    addBox(lib, root, timber, 11.55, 0.06, lightR - 0.04, 0.16, 0.95, 0.16, 0.7);
    addBox(lib, root, timber, 11.45, 0.48, lightL - 0.18, 0.28, 0.22, lightR - lightL + 0.36, 0.9);
    addCyl(lib, root, steel, 11.38, 0.6, lightL, 0.1, 0.22, 10, 'x');
    addCyl(lib, root, steel, 11.38, 0.6, lightR, 0.1, 0.22, 10, 'x');
    addBox(lib, root, steel, 11.22, 0.5, lightL - 0.1, 0.08, 0.2, 0.2);
    addBox(lib, root, steel, 11.22, 0.5, lightR - 0.1, 0.08, 0.2, 0.2);

    addBox(lib, root, heavyWood, 12.05, 0.06, heavyL - 0.2, 0.36, 1.25, 0.36, 1);
    addBox(lib, root, heavyWood, 12.05, 0.06, heavyR - 0.16, 0.36, 1.25, 0.36, 1);
    addBox(lib, root, heavyWood, 11.95, 0.42, heavyL - 0.28, 0.5, 0.55, heavyR - heavyL + 0.56, 1.1);
    addBox(lib, root, steel, 11.85, 0.55, heavyL - 0.32, 0.12, 0.28, heavyR - heavyL + 0.64);
    addCyl(lib, root, steel, 11.72, 0.72, heavyL, 0.22, 0.32, 12, 'x');
    addCyl(lib, root, steel, 11.72, 0.72, heavyR, 0.22, 0.32, 12, 'x');
    addBox(lib, root, steel, 11.5, 0.58, heavyL - 0.18, 0.1, 0.28, 0.36);
    addBox(lib, root, steel, 11.5, 0.58, heavyR - 0.18, 0.1, 0.28, 0.36);
    addBox(lib, root, steel, 12.15, 1.15, 6.15, 0.08, 0.28, 0.08);
    const lens = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 10, 8)), lamp);
    lens.position.set(12.19, 1.48, 6.19);
    lens.castShadow = true;
    root.add(lens);

    clump(lib, root, weed, 11.2, 4.15, 0.42);
    clump(lib, root, weed, 12.7, 1.15, 0.34);
    clump(lib, root, weed, 13.4, 7.9, 0.48);
    clump(lib, root, weed, 0.4, 4.4, 0.26);
    clump(lib, root, weed, 12.9, 4.55, 0.3);
    return root;
  },
};
