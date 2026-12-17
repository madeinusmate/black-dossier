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
  addBox(lib, parent, mat, x, 0.05, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.06, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p451-timber-wagon',
  name: 'Timber wagon',
  place: 'Chop gauge yard',
  footprint: { w: 12.6, d: 6.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#6a4e38', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.93 });
    const pale = lib.standard('planks', { tint: '#e0d0ae', roughness: 0.9 });
    const end = lib.standard('planks', { tint: '#c4a878', roughness: 0.86 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.44, metalness: 0.58 });
    const chain = lib.color('#1c1c1c', { roughness: 0.38, metalness: 0.62 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    const zL = 2.5;
    const zR = 3.9;
    addBox(lib, root, cinder, 0, 0, 0, 12.6, 0.05, 6.4, 1.5);
    addBox(lib, root, dust, 4.2, 0.05, 0.35, 3.2, 0.01, 0.55);
    for (let x = 0.4; x < 12.0; x += 0.7) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.5, 0.22, 0.1, zR - zL + 1.0, 0.9);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(11.7, 0.12, 0.07)), rail);
      mesh.position.set(6.25, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(zL);
    addRail(zR);

    const axle = (x: number): void => {
      addCyl(lib, root, steel, x, 0.74, zL, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zR, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zL + 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, zR - 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, 3.2, 0.04, 1.25, 8, 'z');
    };
    axle(3.0);
    axle(9.2);

    addBox(lib, root, dark, 1.9, 0.96, 2.7, 8.5, 0.14, 0.12, 0.8);
    addBox(lib, root, dark, 1.9, 0.96, 3.6, 8.5, 0.14, 0.12, 0.8);
    addBox(lib, root, timber, 1.75, 0.82, 2.15, 0.16, 0.32, 2.1, 0.7);
    addBox(lib, root, timber, 10.4, 0.82, 2.15, 0.16, 0.32, 2.1, 0.7);
    addCyl(lib, root, steel, 1.58, 0.98, 2.55, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 1.58, 0.98, 3.85, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 10.7, 0.98, 2.55, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 10.7, 0.98, 3.85, 0.1, 0.24, 10, 'x');

    addBox(lib, root, timber, 2.05, 1.1, 2.05, 8.2, 0.1, 2.3, 0.8);
    const stake = (x: number, z: number): void => {
      addBox(lib, root, dark, x, 1.2, z, 0.1, 0.85, 0.1, 0.4);
    };
    stake(2.7, 2.08);
    stake(5.1, 2.08);
    stake(7.6, 2.08);
    stake(9.5, 2.08);
    stake(2.7, 4.22);
    stake(5.1, 4.22);
    stake(7.6, 4.22);
    stake(9.5, 4.22);

    const log = (x: number, y: number, r: number): void => {
      addCyl(lib, root, pale, x, y, 3.2, r, 4.7, 10, 'z');
      addCyl(lib, root, end, x, y, 0.82, r * 0.98, 0.06, 10, 'z');
      addCyl(lib, root, end, x, y, 5.58, r * 0.98, 0.06, 10, 'z');
    };
    log(3.3, 1.38, 0.2);
    log(4.4, 1.36, 0.21);
    log(5.6, 1.4, 0.19);
    log(6.8, 1.37, 0.2);
    log(8.1, 1.39, 0.2);
    log(3.85, 1.72, 0.19);
    log(5.15, 1.74, 0.2);
    log(6.5, 1.7, 0.18);
    log(7.7, 1.73, 0.19);
    log(4.6, 2.05, 0.17);
    log(6.2, 2.08, 0.18);

    span(lib, root, chain, 4.5, 1.45, 2.15, 4.5, 2.28, 3.2, 0.016);
    span(lib, root, chain, 4.5, 2.28, 3.2, 4.5, 1.45, 4.25, 0.016);
    span(lib, root, chain, 7.2, 1.5, 2.15, 7.2, 2.32, 3.15, 0.016);
    span(lib, root, chain, 7.2, 2.32, 3.15, 7.2, 1.5, 4.25, 0.016);
    span(lib, root, chain, 9.55, 1.9, 4.22, 9.7, 1.25, 4.45, 0.014);
    span(lib, root, chain, 9.7, 1.25, 4.45, 9.4, 1.18, 4.7, 0.014);

    clump(lib, root, weed, 0.3, 0.4, 0.3);
    clump(lib, root, weed, 11.6, 0.45, 0.36);
    clump(lib, root, weed, 11.7, 5.7, 0.28);
    clump(lib, root, weed, 0.35, 5.6, 0.24);
    return root;
  },
};
