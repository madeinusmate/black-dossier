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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p262-ice-and-sawdust',
  name: 'Ice and sawdust',
  place: 'Hong Kong harbour',
  footprint: { w: 3.6, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6d726e', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#4a524f', roughness: 0.68 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.12,
    }));
    const ice = lib.track(new THREE.MeshStandardMaterial({
      color: '#d7ebe8',
      transparent: true,
      opacity: 0.48,
      roughness: 0.08,
      metalness: 0.04,
    }));
    const iceWet = lib.track(new THREE.MeshStandardMaterial({
      color: '#9ec4be',
      transparent: true,
      opacity: 0.62,
      roughness: 0.18,
    }));
    const dust = lib.color('#e6dcc4', { roughness: 0.96 });
    const dustDark = lib.color('#cbb992', { roughness: 0.94 });
    const steel = lib.color('#8d9498', { roughness: 0.34, metalness: 0.72 });
    const rust = lib.color('#b85a2e', { roughness: 0.7, metalness: 0.4 });
    const wood = lib.standard('planks', { tint: '#8a6844', roughness: 0.9 });
    const fanMetal = lib.color('#5c6568', { roughness: 0.28, metalness: 0.66 });

    addBox(lib, group, concrete, 0.08, 0, 0.08, 3.42, 0.04, 2.6, 0.7);
    addBox(lib, group, wet, 0.12, 0.03, 0.55, 1.45, 0.025, 1.15, 0.4);
    addBox(lib, group, water, 0.18, 0.04, 0.62, 1.25, 0.03, 0.95, 0.5);

    addBox(lib, group, ice, 0.32, 0.06, 0.78, 0.68, 0.46, 0.52, 0.3);
    addBox(lib, group, iceWet, 0.32, 0.06, 0.78, 0.68, 0.08, 0.52, 0.25);
    addBox(lib, group, ice, 1.02, 0.06, 0.88, 0.16, 0.26, 0.36, 0.25);

    addBox(lib, group, dust, 0.22, 0.055, 1.4, 0.9, 0.03, 0.55, 0.2);
    addBox(lib, group, dustDark, 0.55, 0.06, 1.48, 0.35, 0.045, 0.28, 0.15);
    addBox(lib, group, dust, 1.05, 0.05, 1.15, 0.28, 0.025, 0.22, 0.12);
    addBox(lib, group, dust, 0.4, 0.05, 0.62, 0.22, 0.02, 0.16, 0.1);
    addBox(lib, group, dustDark, 1.15, 0.055, 0.7, 0.18, 0.03, 0.14, 0.1);

    addBox(lib, group, steel, 0.38, 0.07, 1.62, 0.7, 0.02, 0.12, 0.15);
    addBox(lib, group, rust, 0.38, 0.06, 1.6, 0.7, 0.02, 0.025, 0.1);
    addBox(lib, group, wood, 1.02, 0.07, 1.58, 0.14, 0.08, 0.05, 0.15);
    addBox(lib, group, wood, 1.04, 0.15, 1.59, 0.1, 0.04, 0.035, 0.1);
    addBox(lib, group, rust, 1.06, 0.09, 1.6, 0.025, 0.025, 0.025, 0.08);

    addBox(lib, group, wet, 2.05, 0.04, 0.22, 0.55, 0.03, 0.5, 0.3);
    addBox(lib, group, fanMetal, 2.18, 0.07, 0.32, 0.28, 0.04, 0.28, 0.2);
    addBox(lib, group, fanMetal, 2.29, 0.11, 0.43, 0.05, 0.72, 0.05, 0.15);
    addBox(lib, group, rust, 2.22, 0.78, 0.4, 0.18, 0.14, 0.16, 0.15);

    const cage = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.22, 0.012, 6, 14)), fanMetal);
    cage.rotation.y = Math.PI / 2;
    cage.position.set(2.2, 0.98, 0.46);
    group.add(cage);
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8)), fanMetal);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(2.2, 0.98, 0.46);
    group.add(hub);
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.015, 0.2, 0.07, 0.1)), steel);
      blade.position.set(2.19, 0.98, 0.46);
      blade.rotation.x = i * 2.094;
      group.add(blade);
    }
    addBox(lib, group, water, 2.3, 0.62, 0.38, 0.025, 0.1, 0.025, 0.08);
    addBox(lib, group, water, 2.16, 0.055, 0.28, 0.18, 0.02, 0.12, 0.1);

    addBox(lib, group, wood, 2.15, 0.04, 1.4, 0.9, 0.04, 0.08, 0.3);
    addBox(lib, group, wood, 2.15, 0.04, 2.05, 0.9, 0.04, 0.08, 0.3);
    addBox(lib, group, wood, 2.15, 0.04, 1.48, 0.08, 0.04, 0.57, 0.3);
    addBox(lib, group, wood, 2.97, 0.04, 1.48, 0.08, 0.04, 0.57, 0.3);
    addBox(lib, group, wood, 2.15, 0.08, 1.4, 0.06, 0.36, 0.06, 0.2);
    addBox(lib, group, wood, 2.99, 0.08, 1.4, 0.06, 0.36, 0.06, 0.2);
    addBox(lib, group, wood, 2.15, 0.08, 2.07, 0.06, 0.36, 0.06, 0.2);
    addBox(lib, group, wood, 2.99, 0.08, 2.07, 0.06, 0.36, 0.06, 0.2);
    addBox(lib, group, wood, 2.21, 0.2, 1.4, 0.78, 0.04, 0.05, 0.2);
    addBox(lib, group, wood, 2.21, 0.34, 2.08, 0.78, 0.04, 0.05, 0.2);
    addBox(lib, group, wet, 2.28, 0.08, 1.55, 0.55, 0.03, 0.4, 0.25);

    return group;
  },
};
