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

export const element: ArchitectureElement = {
  id: 'p589-camo-net',
  name: 'Camo net',
  place: 'Cuba cane',
  footprint: { w: 8.4, d: 7.2 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const pole = lib.standard('planks', { tint: '#6a5438', roughness: 0.9 });
    const green = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#3d6a32',
        roughness: 0.94,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
      }),
    );
    const brown = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#6a4a2c',
        roughness: 0.96,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
      }),
    );
    const pale = lib.color('#d9dde0', { roughness: 0.4, metalness: 0.46 });
    const steel = lib.color('#6a7074', { roughness: 0.42, metalness: 0.55 });
    const shadow = lib.color('#1c1e16', { roughness: 1 });

    addBox(lib, root, earth, 0, 0, 0, 8.4, 0.05, 7.2, 1.1);
    addBox(lib, root, shadow, 1.3, 0.05, 1.6, 5.4, 0.02, 4.2, 0.8);

    const poles: ReadonlyArray<readonly [number, number]> = [
      [0.45, 0.45],
      [7.7, 0.45],
      [0.45, 6.45],
      [7.7, 6.45],
    ];
    for (const [x, z] of poles) addBox(lib, root, pole, x, 0.05, z, 0.1, 2.45, 0.1, 0.2);

    const strips: ReadonlyArray<readonly [number, number, number, number, number, THREE.Material]> = [
      [0.7, 2.15, 0.7, 6.9, 0.22, green],
      [0.85, 1.95, 1.7, 6.5, 0.18, brown],
      [0.7, 2.05, 2.85, 3.1, 0.2, green],
      [4.6, 2.0, 2.7, 2.9, 0.16, brown],
      [0.9, 1.85, 3.7, 6.4, 0.2, green],
      [1.0, 2.1, 4.7, 6.2, 0.18, brown],
      [0.75, 1.9, 5.7, 6.7, 0.22, green],
      [0.7, 2.05, 0.85, 0.2, 5.4, brown],
      [2.15, 1.9, 0.8, 0.18, 5.6, green],
      [3.5, 2.12, 3.15, 0.16, 3.5, brown],
      [5.0, 1.95, 0.9, 0.2, 5.5, green],
      [6.4, 2.08, 0.75, 0.18, 5.7, brown],
      [2.35, 1.76, 2.15, 3.15, 1.05, brown],
    ];
    for (const [x, y, z, w, d, mat] of strips) addBox(lib, root, mat, x, y, z, w, 0.04, d, 0.35);

    const dish = new THREE.Group();
    dish.position.set(3.9, 1.72, 2.55);
    dish.rotation.x = -0.4;
    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.72, 0.22, 18)), pale);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    dish.add(bowl);
    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.7, 0.028, 8, 16)), pale);
    lip.rotation.x = Math.PI / 2;
    lip.castShadow = true;
    dish.add(lip);
    const feed = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8)), steel);
    feed.position.y = 0.2;
    dish.add(feed);
    root.add(dish);

    return root;
  },
};
