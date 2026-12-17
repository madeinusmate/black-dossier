import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p240-rope-walk',
  name: 'Rope walk',
  place: 'Hong Kong harbour',
  footprint: { w: 18.6, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6a6e6a', roughness: 0.96 });
    const worn = lib.standard('concrete', { tint: '#4e5552', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#3a4240', roughness: 0.7, metalness: 0.05 });
    const tar = lib.color('#1c1a18', { roughness: 0.55, metalness: 0.08 });
    const timber = lib.standard('planks', { tint: '#8d6844', roughness: 0.88 });
    const rope = lib.color('#cbb58a', { roughness: 0.9 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.78, metalness: 0.3 });

    const yard = new THREE.Mesh(lib.track(worldUvPlane(18.2, 3.5, 1.2)), concrete);
    yard.rotation.x = -Math.PI / 2;
    yard.position.set(9.3, 0.008, 1.9);
    group.add(yard);
    addBox(lib, group, worn, 1.25, 0.01, 1.0, 15.7, 0.04, 1.7, 0.8);
    addBox(lib, group, wet, 1.5, 0.045, 1.45, 15.2, 0.015, 0.7, 0.6);

    const line = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.042, 0.042, 15, 8)), rope);
    line.rotation.z = Math.PI / 2;
    line.position.set(9.2, 0.72, 1.85);
    group.add(line);
    const strand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.018, 0.018, 15, 6)), rope);
    strand.rotation.z = Math.PI / 2;
    strand.position.set(9.2, 0.755, 1.89);
    group.add(strand);

    for (let i = 0; i < 6; i++) {
      const x = 1.7 + i * 3;
      addBox(lib, group, timber, x, 0, 0.72, 0.12, 0.92, 0.12, 0.2);
      addBox(lib, group, timber, x, 0, 2.8, 0.12, 0.92, 0.12, 0.2);
      addBox(lib, group, rust, x + 0.01, 0.66, 1.78, 0.1, 0.04, 0.14, 0.08);
    }

    const stains: Array<[number, number, number]> = [
      [2.4, 1.2, 0.7],
      [5.1, 1.85, 0.55],
      [8.2, 1.15, 0.9],
      [11.4, 2.05, 0.6],
      [14.6, 1.35, 0.75],
      [16.5, 1.7, 0.4],
    ];
    for (const [x, z, w] of stains) addBox(lib, group, tar, x, 0.055, z, w, 0.012, 0.32, 0.25);

    addBox(lib, group, tar, 0.45, 0, 1.4, 0.55, 0.32, 0.4, 0.2);
    addBox(lib, group, rust, 0.55, 0.32, 1.5, 0.28, 0.06, 0.22, 0.12);
    addBox(lib, group, timber, 17.5, 0, 1.35, 0.7, 0.18, 0.9, 0.3);

    return group;
  },
};
