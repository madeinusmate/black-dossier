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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p577-limestone-sink',
  name: 'Limestone sink',
  place: 'Cuba cane',
  footprint: { w: 12, d: 10 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const path = lib.standard('dirt', { tint: '#7a3424', roughness: 1 });
    const stone = lib.standard('rock', { tint: '#e4dfd2', roughness: 0.94 });
    const stoneDark = lib.standard('rock', { tint: '#b7b2a4', roughness: 0.97 });
    const stain = lib.standard('dirt', { tint: '#a24a34', roughness: 1 });
    const frond = lib.standard('foliage', { tint: '#2f6a34', roughness: 0.92 });
    const waterMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#163238',
        roughness: 0.16,
        metalness: 0.08,
        transparent: true,
        opacity: 0.92,
      }),
    );

    addBox(lib, root, earth, 0, 0, 0, 12, 0.08, 10, 1.3);
    addBox(lib, root, path, 5.15, 0.08, 0.15, 2.15, 0.04, 3.7, 0.8);
    addBox(lib, root, path, 5.5, 0.08, 3.5, 1.5, 0.03, 1.1, 0.6);

    const rocks: ReadonlyArray<readonly [number, number, number, number, number, THREE.Material]> = [
      [4.15, 7.15, 1.55, 0.7, 1.05, stone],
      [5.75, 7.55, 1.9, 0.82, 1.15, stoneDark],
      [7.7, 7.25, 1.45, 0.58, 0.95, stone],
      [8.55, 5.35, 1.15, 0.74, 1.7, stone],
      [8.25, 3.85, 0.95, 0.46, 1.25, stoneDark],
      [3.45, 4.85, 1.05, 0.68, 1.65, stone],
      [3.85, 6.55, 0.85, 0.52, 1.05, stoneDark],
      [5.35, 3.45, 0.85, 0.22, 0.6, stone],
      [7.15, 3.4, 0.6, 0.16, 0.5, stain],
      [6.05, 5.35, 0.38, 0.14, 0.3, stoneDark],
      [7.05, 6.15, 0.28, 0.1, 0.22, stone],
    ];
    for (const [x, z, w, h, d, mat] of rocks) addBox(lib, root, mat, x, 0.08, z, w, h, d, 0.45);

    const pool = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.55, 1.4, 0.07, 18)), waterMat);
    pool.position.set(6.45, 0.12, 5.75);
    pool.receiveShadow = true;
    root.add(pool);

    const fernAt = (x: number, y: number, z: number, ry: number): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(0.08, 0.62, 0.34, 0.2)), frond);
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      mesh.rotation.z = 0.35;
      mesh.castShadow = true;
      root.add(mesh);
    };
    fernAt(5.1, 0.95, 7.7, 0.4);
    fernAt(6.5, 1.05, 8.15, 1.1);
    fernAt(8.0, 0.85, 7.6, 2.2);
    fernAt(9.15, 0.95, 6.1, -0.6);
    fernAt(3.9, 0.9, 5.5, 0.8);
    fernAt(4.3, 0.78, 7.0, 1.6);
    fernAt(8.7, 0.7, 4.5, -1.2);

    return root;
  },
};
