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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slope = (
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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 0.5)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p580-thatch-checkpoint',
  name: 'Thatch checkpoint',
  place: 'Cuba cane',
  footprint: { w: 10.2, d: 6.2 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const road = lib.standard('dirt', { tint: '#7a3424', roughness: 1 });
    const trunk = lib.standard('planks', { tint: '#8a6238', roughness: 0.92 });
    const palm = lib.standard('planks', { tint: '#c6a15a', roughness: 0.96 });
    const palmDark = lib.standard('planks', { tint: '#a07c40', roughness: 0.97 });
    const frond = lib.standard('foliage', { tint: '#6d8638', roughness: 0.94 });
    const white = lib.color('#f3f1ea', { roughness: 0.62 });
    const red = lib.color('#a61e1e', { roughness: 0.58 });
    const seat = lib.standard('planks', { tint: '#6e4e32', roughness: 0.9 });

    addBox(lib, root, earth, 0, 0, 0, 10.2, 0.06, 6.2, 1.2);
    addBox(lib, root, road, 0, 0.06, 2.05, 10.2, 0.03, 2.15, 1);

    const posts: ReadonlyArray<readonly [number, number]> = [
      [2.05, 1.6],
      [2.05, 4.25],
      [7.55, 1.6],
      [7.55, 4.25],
    ];
    for (const [x, z] of posts) addBox(lib, root, trunk, x, 0.09, z, 0.14, 2.5, 0.14, 0.3);
    addBox(lib, root, trunk, 1.9, 2.52, 1.55, 5.85, 0.1, 0.14, 0.35);
    addBox(lib, root, trunk, 1.9, 2.52, 4.25, 5.85, 0.1, 0.14, 0.35);
    addBox(lib, root, trunk, 2.05, 2.52, 1.6, 0.14, 0.1, 2.8, 0.3);
    addBox(lib, root, trunk, 7.55, 2.52, 1.6, 0.14, 0.1, 2.8, 0.3);

    slope(lib, root, palm, 1.45, 6.9, 0.1, 2.55, 1.2, 3.2, 2.95);
    slope(lib, root, palmDark, 1.55, 6.7, 0.07, 2.62, 1.35, 3.12, 2.9);
    slope(lib, root, palm, 1.45, 6.9, 0.1, 3.2, 2.95, 2.55, 4.7);
    slope(lib, root, palmDark, 1.55, 6.7, 0.07, 3.12, 3.05, 2.62, 4.55);
    addBox(lib, root, palmDark, 1.5, 3.12, 2.8, 6.8, 0.1, 0.28, 0.3);
    addBox(lib, root, frond, 1.55, 2.28, 1.15, 0.55, 0.28, 0.08, 0.2);
    addBox(lib, root, frond, 3.4, 2.25, 1.18, 0.7, 0.32, 0.07, 0.2);
    addBox(lib, root, frond, 5.6, 2.22, 1.12, 0.6, 0.34, 0.08, 0.2);
    addBox(lib, root, frond, 7.2, 2.26, 4.72, 0.65, 0.3, 0.08, 0.2);
    addBox(lib, root, frond, 2.4, 2.24, 4.75, 0.5, 0.3, 0.07, 0.2);

    addBox(lib, root, trunk, 4.95, 0.09, 1.85, 0.12, 1.05, 0.12, 0.25);
    const arm = new THREE.Group();
    arm.position.set(5.01, 1.02, 1.95);
    arm.rotation.x = -0.32;
    addBox(lib, arm, white, -0.05, -0.05, 0, 0.1, 0.1, 2.45, 0.2);
    addBox(lib, arm, red, -0.06, -0.06, 0.28, 0.12, 0.12, 0.32, 0.15);
    addBox(lib, arm, red, -0.06, -0.06, 1.02, 0.12, 0.12, 0.32, 0.15);
    addBox(lib, arm, red, -0.06, -0.06, 1.76, 0.12, 0.12, 0.32, 0.15);
    root.add(arm);

    addBox(lib, root, seat, 3.15, 0.09, 1.05, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, root, seat, 3.55, 0.09, 1.05, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, root, seat, 3.15, 0.09, 1.38, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, root, seat, 3.55, 0.09, 1.38, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, root, seat, 3.08, 0.45, 1.0, 0.56, 0.05, 0.48, 0.25);

    return root;
  },
};
