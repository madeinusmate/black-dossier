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

const slopeX = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  z: number,
  depth: number,
  thick: number,
  y0: number,
  x0: number,
  y1: number,
  x1: number,
): void => {
  const dy = y1 - y0;
  const dx = x1 - x0;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(Math.hypot(dx, dy), thick, depth, 0.9)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + depth / 2);
  mesh.rotation.z = Math.atan2(dy, dx);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clumpAt = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, y, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, y, z + 0.06, 0.035, h * 0.7, 0.03);
  addBox(lib, parent, mat, x + 0.02, y, z + 0.1, 0.03, h * 0.45, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p454-catch-siding',
  name: 'Catch siding',
  place: 'Chop gauge yard',
  footprint: { w: 15.5, d: 5.2 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const fill = lib.standard('dirt', { tint: '#4a463e', roughness: 0.98 });
    const sand = lib.standard('dirt', { tint: '#c6b48a', roughness: 0.96 });
    const sandDark = lib.standard('dirt', { tint: '#a89070', roughness: 0.95 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const rail = lib.color('#6b3e2e', { roughness: 0.7, metalness: 0.42 });
    const weed = lib.standard('foliage', { tint: '#6a7038', roughness: 0.97 });
    const dry = lib.standard('foliage', { tint: '#8a8448', roughness: 0.96 });

    const zL = 1.85;
    const zR = 3.25;
    const x0 = 0.45;
    const x1 = 12.35;
    const y0 = 0.22;
    const y1 = 1.58;
    const yAt = (x: number): number => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);

    addBox(lib, root, cinder, 0, 0, 0, 15.5, 0.05, 5.2, 1.6);
    for (let i = 0; i < 16; i += 1) {
      const x = 0.5 + i * 0.72;
      const yRail = yAt(x);
      const sleeperY = yRail - 0.16;
      addBox(lib, root, sleeper, x, sleeperY, zL - 0.55, 0.22, 0.1, zR - zL + 1.1, 0.85);
      if (sleeperY > 0.08) {
        addBox(lib, root, fill, x - 0.2, 0.05, zL - 0.7, 0.7, sleeperY - 0.05, zR - zL + 1.4, 1.2);
      }
    }
    slopeX(lib, root, rail, zL - 0.035, 0.07, 0.12, y0, x0, y1, x1);
    slopeX(lib, root, rail, zR - 0.035, 0.07, 0.12, y0, x0, y1, x1);

    addBox(lib, root, sandDark, 10.5, 0.05, 1.15, 1.5, 0.5, 2.9, 1.1);
    addBox(lib, root, sand, 11.35, 0.05, 0.95, 1.3, 1.15, 3.2, 1.1);
    addBox(lib, root, sand, 11.95, 0.05, 0.75, 2.0, 1.78, 3.6, 1.2);
    addBox(lib, root, sand, 13.5, 0.05, 1.15, 1.6, 1.15, 2.8, 1);
    addBox(lib, root, sandDark, 12.3, 1.78, 1.4, 1.15, 0.32, 2.1, 0.9);
    addBox(lib, root, sand, 14.4, 0.05, 1.5, 0.8, 0.4, 2.0, 0.8);

    clumpAt(lib, root, weed, 0.3, 0.05, 0.4, 0.28);
    clumpAt(lib, root, dry, 4.2, 0.5, 1.55, 0.32);
    clumpAt(lib, root, weed, 7.4, 0.85, 3.15, 0.36);
    clumpAt(lib, root, dry, 10.6, 0.55, 1.3, 0.4);
    clumpAt(lib, root, weed, 11.5, 1.2, 3.6, 0.34);
    clumpAt(lib, root, dry, 12.6, 2.1, 2.2, 0.38);
    clumpAt(lib, root, weed, 13.8, 1.2, 1.4, 0.42);
    clumpAt(lib, root, dry, 14.55, 0.45, 2.35, 0.28);
    return root;
  },
};
