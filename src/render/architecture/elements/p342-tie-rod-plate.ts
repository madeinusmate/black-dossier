import * as THREE from 'three';
import { finishWall } from '../masonry';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.32,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p342-tie-rod-plate',
  name: 'Tie-rod plate',
  place: 'Venice',
  front: '-z',
  footprint: { w: 5.8, d: 1.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p342-tie-rod-plate';
    const brick = lib.standard('brick', { tint: '#a34636', roughness: 0.94 });
    const brickDark = lib.standard('brick', { tint: '#7a382e', roughness: 0.96 });
    const mortar = lib.standard('plaster', { tint: '#d9d0c2', roughness: 0.92 });
    const iron = lib.color('#1a1c1f', { roughness: 0.38, metalness: 0.76 });
    const rust = lib.color('#8a4630', { roughness: 0.88, metalness: 0.18 });

    put(group, lib, brick, 0.2, 0, 0.4, 5.2, 3.4, 0.42, 0.3);
    put(group, lib, brick, 5.15, 0, 0.4, 0.4, 3.4, 0.55, 0.3);
    put(group, lib, mortar, 0.2, 0.7, 0.36, 5.15, 0.04, 0.05, 0.15);
    put(group, lib, mortar, 0.2, 1.55, 0.36, 5.15, 0.035, 0.05, 0.15);
    put(group, lib, mortar, 0.2, 2.45, 0.36, 5.15, 0.04, 0.05, 0.15);
    put(group, lib, brickDark, 0.35, 1.85, 0.34, 0.7, 0.4, 0.06, 0.2);

    const dot = (x: number, y: number): void => {
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.13, 0.02, 6, 14)), rust);
      ring.position.set(x, y, 0.34);
      group.add(ring);
      const plate = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.09, 0.045, 14)), iron);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(x, y, 0.32);
      group.add(plate);
      const nut = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 6)), iron);
      nut.rotation.x = Math.PI / 2;
      nut.position.set(x, y, 0.29);
      group.add(nut);
    };
    dot(1.15, 2.15);
    dot(2.55, 0.85);
    dot(3.9, 2.55);
    dot(4.7, 1.35);

    const curl = (x: number, y: number): void => {
      const stain = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.2, 0.018, 5, 14)), rust);
      stain.position.set(x, y, 0.35);
      group.add(stain);
      const upper = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.15, 0.028, 6, 12, Math.PI)), iron);
      upper.position.set(x - 0.05, y + 0.13, 0.3);
      group.add(upper);
      const lower = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.15, 0.028, 6, 12, Math.PI)), iron);
      lower.rotation.z = Math.PI;
      lower.position.set(x + 0.05, y - 0.13, 0.3);
      group.add(lower);
      put(group, lib, iron, x - 0.03, y - 0.04, 0.26, 0.06, 0.1, 0.04, 0.08);
    };
    curl(1.9, 2.7);
    curl(3.35, 1.55);

    finishWall(group, lib, 'istrian', 0.2, 0.4, 5.2, 3.4, 0.42);
    return group;
  },
};
