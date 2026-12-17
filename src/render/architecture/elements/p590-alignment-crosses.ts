import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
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
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p590-alignment-crosses',
  name: 'Alignment crosses',
  place: 'Cuba cane',
  footprint: { w: 16, d: 16 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#c45a3c', roughness: 1 });
    const pad = lib.standard('concrete', { tint: '#8d8e88', roughness: 0.92 });
    const joint = lib.color('#5c5e5a', { roughness: 0.96 });
    const white = lib.color('#f7f4ee', { roughness: 0.55 });

    addBox(lib, root, earth, 0, 0, 0, 16, 0.05, 16, 1.6);
    addBox(lib, root, pad, 1.8, 0.05, 1.8, 6.1, 0.07, 12.4, 1.2);
    addBox(lib, root, pad, 8.0, 0.05, 1.8, 6.2, 0.07, 12.4, 1.2);
    addBox(lib, root, joint, 7.92, 0.12, 1.9, 0.08, 0.012, 12.2, 0.3);

    const paintCross = (cx: number, cz: number, arm: number, y = 0.125): void => {
      addBox(lib, root, white, cx - arm, y, cz - 0.07, arm * 2, 0.018, 0.14, 0.25);
      addBox(lib, root, white, cx - 0.07, y, cz - arm, 0.14, 0.018, arm * 2, 0.25);
    };
    paintCross(5, 5, 0.72);
    paintCross(11, 5, 0.72);
    paintCross(5, 11, 0.72);
    paintCross(11, 11, 0.72);

    addCyl(lib, root, white, 8, 0.14, 8, 0.42, 0.02, 20);
    addCyl(lib, root, pad, 8, 0.155, 8, 0.24, 0.018, 16);
    addCyl(lib, root, white, 8, 0.17, 8, 0.07, 0.016, 12);
    paintCross(8, 8, 0.28, 0.185);

    addBox(lib, root, dust, 0.2, 0.05, 0.3, 2.4, 0.04, 15.2, 0.7);
    addBox(lib, root, dust, 13.6, 0.05, 0.4, 2.1, 0.035, 14.6, 0.6);
    addBox(lib, root, dust, 1.6, 0.12, 1.7, 1.1, 0.02, 0.55, 0.3);
    addBox(lib, root, dust, 13.2, 0.12, 13.4, 0.9, 0.018, 0.7, 0.3);
    addBox(lib, root, dust, 1.7, 0.12, 13.5, 0.8, 0.016, 0.4, 0.25);
    addBox(lib, root, earth, 0, 0.05, 14.4, 16, 0.03, 1.6, 0.8);

    return root;
  },
};
