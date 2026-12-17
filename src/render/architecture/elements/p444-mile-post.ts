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

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.06, z, 0.04, h, 0.035);
  addBox(lib, parent, mat, x + 0.06, 0.06, z + 0.04, 0.03, h * 0.55, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p444-mile-post',
  name: 'Mile post',
  place: 'Chop gauge yard',
  footprint: { w: 2.4, d: 1.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const concrete = lib.standard('concrete', { tint: '#8a877e', roughness: 0.94 });
    const concreteDark = lib.standard('concrete', { tint: '#6a6760', roughness: 0.95 });
    const ochre = lib.color('#c4a15a', { roughness: 0.78 });
    const faded = lib.color('#6a6e78', { roughness: 0.8 });
    const arrow = lib.color('#8a3a32', { roughness: 0.72 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 2.4, 0.06, 1.8, 1.1);
    addBox(lib, root, dust, 0.9, 0.06, 0.3, 0.7, 0.01, 0.4);

    addBox(lib, root, concreteDark, 0.22, 0.06, 0.62, 0.38, 0.1, 0.32, 0.4);
    addBox(lib, root, concrete, 0.28, 0.16, 0.66, 0.26, 1.28, 0.22, 0.45);
    addBox(lib, root, ochre, 0.54, 0.95, 0.7, 0.025, 0.28, 0.14);
    addBox(lib, root, faded, 0.54, 0.58, 0.71, 0.025, 0.24, 0.12);
    addBox(lib, root, ochre, 0.5, 0.88, 0.64, 0.03, 0.035, 0.025);
    addBox(lib, root, faded, 0.62, 0.07, 0.95, 0.05, 0.01, 0.03);
    addBox(lib, root, ochre, 0.85, 0.065, 0.55, 0.045, 0.008, 0.03);
    addBox(lib, root, faded, 1.05, 0.065, 1.05, 0.04, 0.008, 0.025);

    const armA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.32, 0.045, 0.04)), arrow);
    armA.position.set(0.9, 0.48, 0.68);
    armA.rotation.y = 0.6;
    armA.castShadow = true;
    root.add(armA);
    const armB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.32, 0.045, 0.04)), arrow);
    armB.position.set(0.9, 0.48, 0.86);
    armB.rotation.y = -0.6;
    armB.castShadow = true;
    root.add(armB);

    clump(lib, root, weed, 1.7, 1.25, 0.22);
    return root;
  },
};
