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
  addBox(lib, parent, mat, x + 0.07, 0.05, z + 0.04, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p458-hydrant-puddle',
  name: 'Hydrant puddle',
  place: 'Chop gauge yard',
  footprint: { w: 4.2, d: 4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const damp = lib.standard('dirt', { tint: '#2a2c28', roughness: 0.7 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const red = lib.color('#b42318', { roughness: 0.48, metalness: 0.28 });
    const redDark = lib.color('#7c1814', { roughness: 0.55, metalness: 0.25 });
    const water = lib.color('#12161a', { roughness: 0.08, metalness: 0.22 });
    const scale = lib.color('#e7e2d6', { roughness: 0.62 });
    const hose = lib.color('#2a2c28', { roughness: 0.72, metalness: 0.08 });
    const steel = lib.color('#8a8e92', { roughness: 0.4, metalness: 0.55 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 4.2, 0.05, 4, 1.3);
    addBox(lib, root, dust, 0.2, 0.05, 0.25, 0.9, 0.008, 0.6);
    addCyl(lib, root, damp, 2.25, 0.06, 2.15, 1.15, 0.012, 20, 'y');
    addCyl(lib, root, water, 2.25, 0.072, 2.15, 0.98, 0.016, 24, 'y');
    const crust = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.95, 0.035, 6, 16)), scale);
    crust.rotation.x = Math.PI / 2;
    crust.position.set(2.25, 0.08, 2.15);
    crust.receiveShadow = true;
    root.add(crust);
    addBox(lib, root, scale, 1.7, 0.08, 1.55, 0.16, 0.03, 0.1);
    addBox(lib, root, scale, 2.7, 0.08, 2.7, 0.12, 0.025, 0.14);
    addBox(lib, root, scale, 1.45, 0.08, 2.35, 0.1, 0.02, 0.08);

    addCyl(lib, root, steel, 1.55, 0.1, 1.9, 0.2, 0.06, 10, 'y');
    addCyl(lib, root, red, 1.55, 0.48, 1.9, 0.13, 0.62, 12, 'y');
    addCyl(lib, root, redDark, 1.55, 0.84, 1.9, 0.15, 0.12, 12, 'y');
    addCyl(lib, root, red, 1.55, 0.96, 1.9, 0.09, 0.1, 10, 'y');
    addCyl(lib, root, steel, 1.74, 0.62, 1.9, 0.05, 0.12, 8, 'x');
    addCyl(lib, root, steel, 1.82, 0.62, 1.9, 0.07, 0.04, 8, 'x');
    addBox(lib, root, scale, 1.42, 0.12, 1.78, 0.26, 0.08, 0.24);
    addBox(lib, root, scale, 1.48, 0.2, 1.82, 0.14, 0.12, 0.16);
    span(lib, root, steel, 1.55, 0.96, 1.9, 1.55, 0.78, 2.08, 0.012);

    span(lib, root, hose, 1.84, 0.62, 1.9, 2.15, 0.28, 1.7, 0.04);
    span(lib, root, hose, 2.15, 0.28, 1.7, 2.7, 0.12, 2.05, 0.04);
    span(lib, root, hose, 2.7, 0.12, 2.05, 2.85, 0.1, 2.55, 0.04);
    span(lib, root, hose, 2.85, 0.1, 2.55, 2.4, 0.09, 2.7, 0.04);
    span(lib, root, hose, 2.4, 0.09, 2.7, 2.05, 0.09, 2.4, 0.04);

    clump(lib, root, weed, 0.2, 3.4, 0.3);
    clump(lib, root, weed, 3.7, 0.3, 0.24);
    return root;
  },
};
