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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1)), mat);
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
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.05, 0.03, h * 0.65, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p445-rail-gate',
  name: 'Rail gate',
  place: 'Chop gauge yard',
  footprint: { w: 9.2, d: 6.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const pipe = lib.color('#e7e4dc', { roughness: 0.48, metalness: 0.22 });
    const stain = lib.color('#b7aa90', { roughness: 0.7, metalness: 0.12 });
    const chain = lib.color('#5c6166', { roughness: 0.4, metalness: 0.58 });
    const board = lib.color('#d9d4c6', { roughness: 0.82 });
    const band = lib.color('#8a3a32', { roughness: 0.7 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    const zL = 2.55;
    const zR = 3.95;
    const gateX = 4.42;
    const zS = 1.25;
    const zN = 5.2;

    addBox(lib, root, cinder, 0, 0, 0, 9.2, 0.06, 6.6, 1.5);
    addBox(lib, root, dust, 5.6, 0.06, 0.45, 1.5, 0.012, 0.6);

    for (let x = 0.3; x < 8.7; x += 0.68) {
      addBox(lib, root, sleeperMat, x, 0.06, 1.95, 0.18, 0.1, 2.6, 1);
    }
    addRail(lib, root, railMat, 0.2, zL, 9.0, 0.22);
    addRail(lib, root, railMat, 0.2, zR, 9.0, 0.22);

    addCyl(lib, root, pipe, gateX, 0.84, zS, 0.055, 1.56, 10, 'y');
    addCyl(lib, root, pipe, gateX, 0.84, zN, 0.055, 1.56, 10, 'y');
    addCyl(lib, root, pipe, gateX, 0.58, (zS + zN) / 2, 0.042, zN - zS, 8, 'z');
    addCyl(lib, root, pipe, gateX, 0.98, (zS + zN) / 2, 0.042, zN - zS, 8, 'z');
    addCyl(lib, root, pipe, gateX, 1.32, (zS + zN) / 2, 0.042, zN - zS, 8, 'z');
    addBox(lib, root, stain, gateX + 0.03, 0.52, zS + 0.25, 0.025, 0.05, zN - zS - 0.5);
    slopeZ(lib, root, pipe, gateX - 0.03, 0.045, 0.04, 0.58, zS + 0.12, 1.28, zN - 0.12);

    addBox(lib, root, chain, gateX - 0.12, 0.7, zS - 0.02, 0.04, 0.28, 0.08);
    addBox(lib, root, chain, gateX - 0.12, 1.15, zS - 0.02, 0.04, 0.22, 0.08);
    const links: Array<[number, number, number]> = [
      [4.22, 1.12, 1.4],
      [4.08, 0.96, 1.52],
      [4.0, 0.78, 1.62],
      [4.1, 0.64, 1.74],
      [4.24, 0.56, 1.86],
    ];
    for (const [x, y, z] of links) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.014, 6, 8)), chain);
      link.position.set(x, y, z);
      link.rotation.y = 0.6;
      link.castShadow = true;
      root.add(link);
    }

    addBox(lib, root, board, gateX + 0.05, 1.02, 2.95, 0.04, 0.4, 0.52);
    addBox(lib, root, band, gateX + 0.07, 1.18, 3.02, 0.02, 0.07, 0.38);

    clump(lib, root, weed, 0.35, 0.4, 0.3);
    clump(lib, root, weed, 8.3, 5.85, 0.34);
    clump(lib, root, weed, 0.4, 5.7, 0.24);
    clump(lib, root, weed, 7.6, 0.45, 0.22);
    return root;
  },
};
