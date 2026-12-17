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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 6)), mat);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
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
  addBox(lib, parent, mat, x + 0.07, 0.05, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p453-derail',
  name: 'Derail',
  place: 'Chop gauge yard',
  footprint: { w: 4.6, d: 3.2 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const rail = lib.color('#6b3e2e', { roughness: 0.74, metalness: 0.4 });
    const red = lib.color('#c41818', { roughness: 0.45, metalness: 0.4 });
    const redDark = lib.color('#8e1218', { roughness: 0.5, metalness: 0.35 });
    const pin = lib.color('#c8ccd0', { roughness: 0.3, metalness: 0.7 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    const zL = 1.05;
    const zR = 2.45;
    addBox(lib, root, cinder, 0, 0, 0, 4.6, 0.05, 3.2, 1.2);
    addBox(lib, root, dust, 1.6, 0.05, 0.4, 1.4, 0.01, 0.45);
    for (let x = 0.35; x < 4.1; x += 0.62) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.48, 0.2, 0.1, zR - zL + 0.96, 0.8);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(3.9, 0.12, 0.07)), rail);
      mesh.position.set(2.3, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(zL);
    addRail(zR);

    addBox(lib, root, red, 1.85, 0.28, 2.34, 0.7, 0.05, 0.28);
    addBox(lib, root, redDark, 1.9, 0.16, 2.33, 0.55, 0.14, 0.04);
    addBox(lib, root, redDark, 1.9, 0.16, 2.53, 0.55, 0.14, 0.04);
    span(lib, root, red, 1.95, 0.34, 2.48, 2.45, 0.58, 2.48, 0.07);
    addBox(lib, root, red, 2.28, 0.48, 2.38, 0.22, 0.16, 0.2);
    addBox(lib, root, red, 1.78, 0.3, 2.3, 0.08, 0.1, 0.36);
    addBox(lib, root, pin, 2.02, 0.36, 2.28, 0.04, 0.04, 0.42);
    addBox(lib, root, red, 2.55, 0.28, 2.4, 0.28, 0.06, 0.08);
    span(lib, root, redDark, 2.55, 0.34, 2.44, 2.15, 0.18, 1.7, 0.012);
    addBox(lib, root, pin, 2.1, 0.16, 1.62, 0.08, 0.06, 0.16);

    clump(lib, root, weed, 0.25, 0.25, 0.26);
    clump(lib, root, weed, 3.9, 0.3, 0.32);
    clump(lib, root, weed, 4.05, 2.6, 0.22);
    clump(lib, root, weed, 0.3, 2.55, 0.28);
    return root;
  },
};
