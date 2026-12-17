import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p181-hedgehog-of-cans',
  name: 'Hedgehog of cans',
  place: 'Syria pump station',
  footprint: { w: 6.8, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const worn = lib.color('#c4ae86', { roughness: 0.94 });
    const packed = lib.color('#b39a72', { roughness: 0.9 });
    const twig = lib.color('#8a7352', { roughness: 0.9 });
    const bark = lib.color('#6a5438', { roughness: 0.92 });
    const leaf = lib.color('#7d8a62', { roughness: 0.94 });
    const silver = lib.color('#d5d8dc', { roughness: 0.32, metalness: 0.82 });
    const rust = lib.color('#a24b28', { roughness: 0.68, metalness: 0.42 });

    addBox(lib, group, sand, 0.12, 0, 0.12, 6.55, 0.04, 5.35, 0.85);
    addBox(lib, group, worn, 0.2, 0.04, 2.15, 3.7, 0.035, 0.95, 0.5);
    addBox(lib, group, packed, 0.45, 0.06, 2.38, 3.2, 0.02, 0.48, 0.35);

    const stems: Array<[number, number, number, number]> = [
      [4.55, 1.7, 2.7, 0.035],
      [4.9, 2.15, 2.95, 0.045],
      [5.2, 1.55, 3.2, 0.03],
      [4.7, 1.35, 3.25, 0.028],
    ];
    stems.forEach(([x, h, z, r]) => {
      const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 0.7, r, h, 6)), bark);
      stem.position.set(x, h / 2, z);
      group.add(stem);
    });

    const twigs: Array<[number, number, number, number, number, number]> = [
      [4.7, 1.35, 2.75, 0.85, -0.8, 0.15],
      [4.95, 1.7, 2.85, 0.75, 0.6, -0.3],
      [5.05, 1.55, 3.15, 0.9, 0.2, 0.7],
      [4.6, 1.15, 3.15, 0.7, -0.5, 0.8],
      [5.15, 1.25, 3.0, 0.8, 0.9, -0.2],
      [4.85, 1.9, 2.7, 0.65, -0.4, -0.6],
      [5.0, 1.45, 3.4, 0.6, 0.3, 1.0],
      [4.45, 1.05, 2.9, 0.7, -1.0, 0.4],
    ];
    twigs.forEach(([x, y, z, len, rz, rx]) => {
      const branch = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.02, len, 5)), twig);
      branch.position.set(x, y, z);
      branch.rotation.z = rz;
      branch.rotation.x = rx;
      group.add(branch);
    });

    const puffs: Array<[number, number, number, number]> = [
      [4.35, 1.55, 2.55, 0.22],
      [5.35, 1.7, 3.35, 0.26],
      [4.9, 2.05, 2.55, 0.2],
      [5.25, 1.35, 2.7, 0.18],
      [4.4, 1.15, 3.35, 0.16],
      [5.45, 1.2, 3.05, 0.15],
    ];
    puffs.forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 7, 6)), leaf);
      puff.scale.set(1.2, 0.7, 1);
      puff.position.set(x, y, z);
      group.add(puff);
    });

    const cans: Array<[number, number, number, number, number, boolean]> = [
      [4.95, 1.62, 2.55, 0.8, 0.4, false],
      [5.3, 1.72, 3.25, 1.2, 0.2, true],
      [4.5, 1.28, 2.85, 0.4, 1.1, false],
      [5.15, 1.35, 2.75, 1.4, -0.5, true],
      [4.75, 1.85, 2.6, 0.6, 0.9, true],
      [5.4, 1.22, 3.15, 0.9, 0.7, false],
      [4.4, 1.05, 3.2, 1.1, -0.8, true],
      [5.05, 1.95, 3.0, 0.3, 1.3, false],
      [4.65, 1.48, 3.4, 1.5, 0.2, true],
    ];
    cans.forEach(([x, y, z, rx, rz, rusty]) => {
      const can = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 0.15, 8)), rusty ? rust : silver);
      can.position.set(x, y, z);
      can.rotation.x = rx;
      can.rotation.z = rz;
      group.add(can);
    });

    addBox(lib, group, worn, 3.7, 0.05, 2.55, 0.8, 0.02, 0.35, 0.2);

    return group;
  },
};
