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
  addBox(lib, parent, mat, x, 0.05, z, 0.04, h, 0.035);
  addBox(lib, parent, mat, x + 0.07, 0.05, z + 0.04, 0.03, h * 0.65, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p447-chalk-board',
  name: 'Chalk board',
  place: 'Chop gauge yard',
  footprint: { w: 2.9, d: 1.7 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#5c4634', roughness: 0.9 });
    const board = lib.color('#16181a', { roughness: 0.62 });
    const chalk = lib.color('#f4f0e2', { roughness: 0.88 });
    const nail = lib.color('#c4c6c8', { roughness: 0.32, metalness: 0.7 });
    const rag = lib.color('#8d846c', { roughness: 0.95 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 2.9, 0.05, 1.7, 1.2);
    addBox(lib, root, dust, 0.4, 0.05, 0.85, 1.8, 0.01, 0.45);

    addBox(lib, root, timber, 0.38, 0.05, 0.48, 0.1, 2.15, 0.1, 0.5);
    addBox(lib, root, timber, 2.32, 0.05, 0.48, 0.1, 2.15, 0.1, 0.5);
    addBox(lib, root, timber, 0.42, 0.72, 0.52, 0.12, 1.28, 0.08);
    addBox(lib, root, timber, 2.28, 0.72, 0.52, 0.12, 1.28, 0.08);
    addBox(lib, root, timber, 0.48, 0.68, 0.5, 1.86, 0.08, 0.1, 0.6);
    addBox(lib, root, timber, 0.48, 1.96, 0.5, 1.86, 0.08, 0.1, 0.6);
    addBox(lib, root, board, 0.56, 0.76, 0.58, 1.7, 1.2, 0.035);

    const stroke = (x: number, y: number, w: number, h: number, rot = 0): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, 0.012)), chalk);
      mesh.position.set(x, y, 0.628);
      mesh.rotation.z = rot;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    stroke(0.78, 1.55, 0.028, 0.34);
    stroke(0.74, 1.39, 0.1, 0.026, 0.15);
    stroke(0.98, 1.68, 0.16, 0.026, 0.08);
    stroke(1.05, 1.52, 0.03, 0.22, -0.35);
    stroke(0.96, 1.4, 0.16, 0.024);
    stroke(1.22, 1.66, 0.14, 0.026);
    stroke(1.16, 1.52, 0.026, 0.26);
    stroke(1.28, 1.52, 0.026, 0.26);
    stroke(1.22, 1.4, 0.14, 0.024, -0.06);
    stroke(1.55, 1.62, 0.03, 0.28, 0.12);
    stroke(1.48, 1.48, 0.16, 0.026);
    stroke(1.86, 1.7, 0.22, 0.03, -0.4);
    stroke(1.78, 1.48, 0.026, 0.22);
    stroke(0.86, 1.05, 0.15, 0.026, 0.1);
    stroke(0.8, 0.95, 0.026, 0.2);
    stroke(0.94, 0.95, 0.026, 0.2);
    stroke(0.87, 0.86, 0.16, 0.024);
    stroke(1.18, 1.08, 0.16, 0.026, 0.2);
    stroke(1.26, 0.96, 0.03, 0.2, -0.5);
    stroke(1.12, 0.88, 0.14, 0.024);
    stroke(1.5, 0.98, 0.03, 0.3, 0.08);

    addBox(lib, root, chalk, 0.62, 0.7, 0.6, 0.55, 0.012, 0.05);

    addCyl(lib, root, nail, 2.12, 1.82, 0.64, 0.012, 0.07, 6, 'z');
    addCyl(lib, root, nail, 2.12, 1.82, 0.68, 0.022, 0.012, 8, 'z');
    addBox(lib, root, rag, 2.02, 1.42, 0.66, 0.16, 0.28, 0.02);
    addBox(lib, root, rag, 2.08, 1.18, 0.68, 0.12, 0.22, 0.016);
    const fold = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.1, 0.16, 0.016)), rag);
    fold.position.set(2.18, 1.28, 0.69);
    fold.rotation.z = 0.35;
    fold.castShadow = true;
    root.add(fold);

    clump(lib, root, weed, 0.15, 0.2, 0.28);
    clump(lib, root, weed, 2.45, 1.25, 0.34);
    clump(lib, root, weed, 0.2, 1.3, 0.22);
    return root;
  },
};
