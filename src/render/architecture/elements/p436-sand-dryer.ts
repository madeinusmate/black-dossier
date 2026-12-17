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
  id: 'p436-sand-dryer',
  name: 'Sand dryer',
  place: 'Chop gauge yard',
  footprint: { w: 5.8, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#5a4634', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2e22', roughness: 0.93 });
    const rust = lib.color('#7a4030', { roughness: 0.72, metalness: 0.38 });
    const rustDark = lib.color('#4a2c22', { roughness: 0.66, metalness: 0.32 });
    const pipe = lib.color('#5c6166', { roughness: 0.45, metalness: 0.55 });
    const sand = lib.color('#e6d3a4', { roughness: 0.96 });
    const sandPale = lib.color('#f0e2bc', { roughness: 0.94 });
    const steel = lib.color('#6a6e72', { roughness: 0.4, metalness: 0.6 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 5.8, 0.06, 4.8, 1.3);
    addBox(lib, root, dust, 0.35, 0.06, 3.4, 1.3, 0.012, 0.7);

    addBox(lib, root, rustDark, 0.5, 0.06, 1.7, 0.08, 0.28, 0.08);
    addBox(lib, root, rustDark, 1.55, 0.06, 1.7, 0.08, 0.28, 0.08);
    addBox(lib, root, rustDark, 0.5, 0.06, 2.55, 0.08, 0.28, 0.08);
    addBox(lib, root, rustDark, 1.55, 0.06, 2.55, 0.08, 0.28, 0.08);
    addBox(lib, root, rust, 0.42, 0.34, 1.62, 1.28, 0.92, 1.05);
    addBox(lib, root, rustDark, 0.55, 0.48, 2.58, 0.7, 0.55, 0.04);
    addBox(lib, root, steel, 0.78, 0.68, 2.6, 0.08, 0.16, 0.03);
    addBox(lib, root, rustDark, 0.95, 1.26, 1.72, 0.28, 0.08, 0.28);
    addCyl(lib, root, pipe, 1.05, 1.72, 1.86, 0.07, 0.85, 8, 'y');
    addCyl(lib, root, pipe, 2.25, 2.12, 1.86, 0.06, 2.5, 8, 'x');
    addCyl(lib, root, pipe, 3.45, 1.7, 1.86, 0.05, 0.85, 8, 'y');

    addBox(lib, root, dark, 2.55, 0.06, 1.05, 1.85, 0.12, 1.45, 1);
    addBox(lib, root, timber, 2.55, 0.18, 1.05, 0.08, 0.85, 1.45, 0.8);
    addBox(lib, root, timber, 4.32, 0.18, 1.05, 0.08, 0.85, 1.45, 0.8);
    addBox(lib, root, timber, 2.55, 0.18, 1.05, 1.85, 0.85, 0.08, 0.8);
    addBox(lib, root, timber, 2.55, 0.18, 2.42, 1.85, 0.85, 0.08, 0.8);
    addBox(lib, root, sand, 2.7, 0.22, 1.2, 1.55, 0.62, 1.15);
    addBox(lib, root, sandPale, 2.9, 0.84, 1.35, 0.7, 0.22, 0.55);
    addBox(lib, root, sand, 3.4, 0.84, 1.6, 0.55, 0.16, 0.4);
    addBox(lib, root, sandPale, 3.05, 0.84, 1.9, 0.4, 0.12, 0.28);

    addBox(lib, root, steel, 4.55, 0.08, 2.7, 0.22, 0.035, 0.16);
    const handle = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.04, 0.52, 0.04)), timber);
    handle.position.set(4.7, 0.32, 2.82);
    handle.rotation.z = 0.55;
    handle.castShadow = true;
    root.add(handle);

    clump(lib, root, weed, 0.3, 0.4, 0.28);
    clump(lib, root, weed, 5.1, 4.15, 0.34);
    clump(lib, root, weed, 0.35, 4.2, 0.22);
    return root;
  },
};
