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
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p452-tarped-wagon',
  name: 'Tarped wagon',
  place: 'Chop gauge yard',
  footprint: { w: 12.8, d: 4.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#5e4836', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.93 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.4, metalness: 0.6 });
    const show = lib.color('#b7bcc2', { roughness: 0.34, metalness: 0.68 });
    const tarp = lib.color('#8e9086', { roughness: 0.94, metalness: 0.02 });
    const rope = lib.color('#6a5a3c', { roughness: 0.9 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    const zL = 1.6;
    const zR = 3.0;
    addBox(lib, root, cinder, 0, 0, 0, 12.8, 0.05, 4.6, 1.5);
    addBox(lib, root, dust, 8.6, 0.05, 3.3, 1.6, 0.01, 0.8);
    for (let x = 0.4; x < 12.2; x += 0.7) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.5, 0.22, 0.1, zR - zL + 1.0, 0.9);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(11.9, 0.12, 0.07)), rail);
      mesh.position.set(6.35, 0.22, z);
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
      addCyl(lib, root, steel, x, 0.74, 2.3, 0.04, 1.25, 8, 'z');
    };
    axle(3.1);
    axle(9.4);

    addBox(lib, root, dark, 1.9, 0.96, 1.85, 8.6, 0.14, 0.1, 0.8);
    addBox(lib, root, dark, 1.9, 0.96, 2.65, 8.6, 0.14, 0.1, 0.8);
    addBox(lib, root, timber, 1.75, 0.82, 1.3, 0.14, 0.3, 2.0, 0.7);
    addBox(lib, root, timber, 10.55, 0.82, 1.3, 0.14, 0.3, 2.0, 0.7);
    addCyl(lib, root, steel, 1.6, 0.98, 1.7, 0.1, 0.22, 10, 'x');
    addCyl(lib, root, steel, 1.6, 0.98, 2.9, 0.1, 0.22, 10, 'x');
    addCyl(lib, root, steel, 10.82, 0.98, 1.7, 0.1, 0.22, 10, 'x');
    addCyl(lib, root, steel, 10.82, 0.98, 2.9, 0.1, 0.22, 10, 'x');
    addBox(lib, root, timber, 2.05, 1.1, 1.28, 8.4, 0.1, 2.05, 0.8);

    addBox(lib, root, steel, 3.6, 1.22, 1.55, 1.7, 0.8, 1.15);
    addCyl(lib, root, steel, 6.15, 1.78, 2.25, 0.48, 0.16, 14, 'z');
    addCyl(lib, root, steel, 5.55, 1.55, 2.25, 0.07, 0.7, 8, 'x');
    addBox(lib, root, steel, 6.7, 1.22, 1.7, 1.1, 0.7, 0.9);

    addBox(lib, root, show, 9.05, 1.2, 2.55, 0.85, 0.78, 0.7);
    addBox(lib, root, show, 9.7, 1.28, 2.7, 0.12, 0.55, 0.48);
    addCyl(lib, root, steel, 9.78, 1.48, 2.82, 0.025, 0.04, 6, 'x');
    addCyl(lib, root, steel, 9.78, 1.68, 2.82, 0.025, 0.04, 6, 'x');
    addCyl(lib, root, steel, 9.78, 1.48, 3.05, 0.025, 0.04, 6, 'x');
    addCyl(lib, root, steel, 9.78, 1.68, 3.05, 0.025, 0.04, 6, 'x');

    addBox(lib, root, tarp, 2.2, 2.05, 1.22, 6.85, 0.1, 1.85);
    addBox(lib, root, tarp, 4.8, 2.15, 1.55, 2.2, 0.22, 1.35);
    addBox(lib, root, tarp, 2.25, 1.25, 1.18, 6.7, 0.85, 0.08);
    addBox(lib, root, tarp, 2.25, 1.25, 2.95, 6.7, 0.7, 0.08);
    addBox(lib, root, tarp, 8.85, 1.28, 1.28, 0.08, 0.78, 1.35);
    addBox(lib, root, tarp, 2.15, 1.35, 1.25, 0.1, 0.75, 1.7);
    addBox(lib, root, dark, 2.4, 1.18, 1.2, 0.08, 0.08, 0.1);
    addBox(lib, root, dark, 5.2, 1.18, 1.18, 0.08, 0.08, 0.1);
    addBox(lib, root, dark, 7.6, 1.18, 1.18, 0.08, 0.08, 0.1);
    addBox(lib, root, dark, 2.4, 1.18, 3.05, 0.08, 0.08, 0.1);
    addBox(lib, root, dark, 5.2, 1.18, 3.05, 0.08, 0.08, 0.1);

    span(lib, root, rope, 2.55, 1.22, 1.25, 3.4, 2.18, 2.15, 0.015);
    span(lib, root, rope, 3.4, 2.18, 2.15, 2.55, 1.22, 3.05, 0.015);
    span(lib, root, rope, 5.3, 1.22, 1.22, 6.1, 2.35, 2.2, 0.015);
    span(lib, root, rope, 6.1, 2.35, 2.2, 5.3, 1.22, 3.05, 0.015);
    span(lib, root, rope, 7.7, 1.22, 1.22, 8.2, 2.12, 2.1, 0.015);
    span(lib, root, rope, 8.2, 2.12, 2.1, 7.4, 1.55, 2.85, 0.015);

    clump(lib, root, weed, 0.3, 0.35, 0.28);
    clump(lib, root, weed, 11.9, 0.4, 0.34);
    clump(lib, root, weed, 12.0, 3.95, 0.26);
    clump(lib, root, weed, 0.35, 3.9, 0.22);
    return root;
  },
};
