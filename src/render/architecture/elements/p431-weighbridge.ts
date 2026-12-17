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

const slopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.2)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.035, h * 0.7, 0.03);
  addBox(lib, parent, mat, x - 0.03, 0.06, z + 0.07, 0.03, h * 0.48, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p431-weighbridge',
  name: 'Weighbridge',
  place: 'Chop gauge yard',
  footprint: { w: 16, d: 9 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#4a3a28', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#2a2218', roughness: 0.94 });
    const roof = lib.standard('corrugated', { tint: '#5a564c', roughness: 0.84, metalness: 0.22 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const steel = lib.color('#5c6166', { roughness: 0.46, metalness: 0.58 });
    const pit = lib.color('#100e0c', { roughness: 0.97 });
    const cheek = lib.color('#4a4e52', { roughness: 0.5, metalness: 0.52 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    const zL = 3.15;
    const zR = 4.55;
    const railY = 0.22;

    addBox(lib, root, cinder, 0, 0, 0, 16, 0.06, 9, 1.6);
    addBox(lib, root, dust, 6.4, 0.06, 6.9, 1.8, 0.012, 0.7);
    addBox(lib, root, dust, 11.4, 0.06, 2.2, 2.2, 0.012, 0.9);

    for (let x = 0.4; x < 4.7; x += 0.7) {
      addBox(lib, root, sleeperMat, x, 0.06, 2.55, 0.2, 0.1, 2.55, 1);
    }
    for (let x = 11.2; x < 15.5; x += 0.7) {
      addBox(lib, root, sleeperMat, x, 0.06, 2.55, 0.2, 0.1, 2.55, 1);
    }
    addRail(lib, root, railMat, 0.3, zL, 4.95, railY);
    addRail(lib, root, railMat, 0.3, zR, 4.95, railY);
    addRail(lib, root, railMat, 11.05, zL, 15.7, railY);
    addRail(lib, root, railMat, 11.05, zR, 15.7, railY);

    addBox(lib, root, pit, 5.25, 0.07, 2.5, 5.55, 0.05, 2.65);
    addBox(lib, root, cheek, 5.15, 0.06, 2.42, 5.75, 0.24, 0.14);
    addBox(lib, root, cheek, 5.15, 0.06, 5.05, 5.75, 0.24, 0.14);
    addBox(lib, root, cheek, 5.15, 0.06, 2.42, 0.16, 0.32, 2.77);
    addBox(lib, root, cheek, 10.74, 0.06, 2.42, 0.16, 0.32, 2.77);
    addBox(lib, root, steel, 5.4, 0.12, 2.85, 5.25, 0.1, 0.12);
    addBox(lib, root, steel, 5.4, 0.12, 4.72, 5.25, 0.1, 0.12);
    addBox(lib, root, steel, 6.15, 0.14, 2.8, 0.12, 0.1, 2.05);
    addBox(lib, root, steel, 8.0, 0.14, 2.8, 0.12, 0.1, 2.05);
    addBox(lib, root, steel, 9.85, 0.14, 2.8, 0.12, 0.1, 2.05);
    addBox(lib, root, steel, 5.45, 0.2, 2.95, 5.15, 0.05, 1.85);
    addCyl(lib, root, steel, 6.3, 0.22, 3.85, 0.07, 1.7, 10, 'z');
    addCyl(lib, root, steel, 9.7, 0.22, 3.85, 0.07, 1.7, 10, 'z');
    addBox(lib, root, cheek, 5.5, 0.16, 2.7, 0.1, 0.48, 2.25);
    addBox(lib, root, cheek, 10.45, 0.16, 2.7, 0.1, 0.48, 2.25);
    addBox(lib, root, steel, 7.55, 0.24, 2.7, 0.85, 0.55, 0.55);
    addRail(lib, root, railMat, 5.9, zL, 10.3, 0.3);
    addRail(lib, root, railMat, 5.9, zR, 10.3, 0.3);
    addBox(lib, root, steel, 7.15, 0.4, 3.85, 1.7, 0.08, 0.08);

    const hx = 6.05;
    const hz = 5.65;
    const hw = 2.55;
    const hd = 2.05;
    const eave = 2.05;
    addBox(lib, root, dark, hx, 0.06, hz, hw, 0.1, hd, 1);
    addBox(lib, root, timber, hx, 0.16, hz, 0.12, eave - 0.16, hd, 1);
    addBox(lib, root, timber, hx + hw - 0.12, 0.16, hz, 0.12, eave - 0.16, hd, 1);
    addBox(lib, root, timber, hx, 0.16, hz + hd - 0.12, hw, eave - 0.16, 0.12, 1);
    addBox(lib, root, timber, hx, 0.16, hz, 0.7, eave - 0.16, 0.12, 1);
    addBox(lib, root, timber, hx + 1.7, 0.16, hz, hw - 1.7, eave - 0.16, 0.12, 1);
    addBox(lib, root, timber, hx + 0.7, 1.72, hz, 1.0, eave - 1.72, 0.12, 1);
    addBox(lib, root, pit, hx + 0.82, 0.2, hz + 0.04, 0.76, 1.45, 0.06);
    addBox(lib, root, timber, hx + 1.15, 0.9, hz + hd - 0.12, 0.9, 0.7, 0.12);
    addBox(lib, root, pit, hx + 1.28, 1.05, hz + hd - 0.1, 0.64, 0.42, 0.04);
    slopeZ(lib, root, roof, hx - 0.12, hw + 0.24, 0.08, eave, hz - 0.1, eave + 0.46, hz + hd / 2);
    slopeZ(lib, root, roof, hx - 0.12, hw + 0.24, 0.08, eave + 0.46, hz + hd / 2, eave, hz + hd + 0.1);
    addBox(lib, root, steel, 7.15, 0.55, 5.22, 0.08, 0.08, 1.35);
    slopeZ(lib, root, timber, 7.12, 0.08, 0.08, 1.25, 6.45, 0.62, 5.28);
    addCyl(lib, root, steel, 7.16, 0.7, 5.55, 0.04, 0.22, 8, 'x');
    addBox(lib, root, dark, 6.85, 0.06, 5.4, 0.55, 0.08, 0.28, 0.6);

    clump(lib, root, weed, 0.45, 1.1, 0.36);
    clump(lib, root, weed, 14.6, 6.4, 0.42);
    clump(lib, root, weed, 5.3, 7.5, 0.28);
    clump(lib, root, weed, 12.8, 1.4, 0.32);
    return root;
  },
};
