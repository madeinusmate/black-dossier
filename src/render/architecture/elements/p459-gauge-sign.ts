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

const span = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 5)), mat);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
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
  id: 'p459-gauge-sign',
  name: 'Gauge sign',
  place: 'Chop gauge yard',
  footprint: { w: 7.8, d: 5.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#5c4634', roughness: 0.9 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const white = lib.color('#e8e2d4', { roughness: 0.82 });
    const black = lib.color('#16181a', { roughness: 0.55 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 7.8, 0.05, 5.6, 1.4);
    addBox(lib, root, dust, 2.8, 0.05, 3.6, 1.6, 0.01, 1.2);

    for (let x = 0.35; x < 3.1; x += 0.6) {
      addBox(lib, root, sleeper, x, 0.06, 0.7, 0.2, 0.1, 2.9, 0.8);
    }
    const broad = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(2.9, 0.12, 0.07)), rail);
      mesh.position.set(1.8, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    broad(1.15);
    broad(3.05);

    for (let x = 3.75; x < 7.2; x += 0.6) {
      addBox(lib, root, sleeper, x, 0.06, 1.15, 0.2, 0.1, 2.15, 0.8);
    }
    const narrow = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(3.4, 0.12, 0.07)), rail);
      mesh.position.set(5.5, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    narrow(1.55);
    narrow(2.8);
    addBox(lib, root, timber, 3.25, 0.06, 0.85, 0.4, 0.14, 2.5, 0.7);

    const board = new THREE.Group();
    addBox(lib, board, timber, -0.64, 0, -0.03, 1.28, 1.52, 0.05, 0.5);
    addBox(lib, board, white, -0.54, 0.1, 0.02, 1.08, 1.32, 0.03);
    addBox(lib, board, black, -0.46, 0.28, 0.05, 0.52, 0.12, 0.08);
    addBox(lib, board, black, 0.16, 0.28, 0.05, 0.28, 0.12, 0.08);
    addBox(lib, board, black, -0.4, 0.55, 0.05, 0.32, 0.04, 0.03);
    span(lib, board, black, -0.4, 0.64, 0.07, -0.52, 0.57, 0.07, 0.016);
    span(lib, board, black, -0.4, 0.5, 0.07, -0.52, 0.57, 0.07, 0.016);
    addBox(lib, board, black, 0.12, 0.78, 0.05, 0.3, 0.04, 0.03);
    span(lib, board, black, 0.42, 0.87, 0.07, 0.54, 0.8, 0.07, 0.016);
    span(lib, board, black, 0.42, 0.73, 0.07, 0.54, 0.8, 0.07, 0.016);
    board.position.set(3.55, 0.36, 4.25);
    board.rotation.z = -0.16;
    root.add(board);

    addBox(lib, root, timber, 3.15, 0.05, 4.15, 0.1, 1.35, 0.1, 0.5);
    addBox(lib, root, timber, 3.2, 0.7, 4.2, 0.08, 0.5, 0.08);

    clump(lib, root, weed, 3.15, 3.55, 0.28);
    clump(lib, root, weed, 0.3, 0.35, 0.24);
    clump(lib, root, weed, 7.1, 0.4, 0.3);
    clump(lib, root, weed, 7.15, 4.7, 0.26);
    return root;
  },
};
