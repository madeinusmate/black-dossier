import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p318-slip-rollers',
  name: 'Slip rollers',
  place: 'Venice',
  footprint: { w: 6.6, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#d9d4c8', { roughness: 0.9 });
    const wet = lib.color('#5e6864', { roughness: 0.55, metalness: 0.08 });
    const timber = lib.color('#3a2a1c', { roughness: 0.78 });
    const timberEnd = lib.color('#2a1c12', { roughness: 0.7 });
    const grease = lib.color('#10110f', { roughness: 0.28, metalness: 0.22 });
    const wedgeMat = lib.color('#6b5034', { roughness: 0.86 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, stone, 6.2, 0.22, 2.55, 0.2, 0, 0.32, 0.55);
    box(lib, group, wet, 5.5, 0.03, 1.9, 0.45, 0.22, 0.62, 0.4);
    box(lib, group, water, 5.3, 0.015, 1.55, 0.55, 0.248, 0.78, 0.5);
    box(lib, group, timberEnd, 5.15, 0.08, 0.1, 0.4, 0.22, 0.58, 0.25);
    box(lib, group, timberEnd, 5.15, 0.08, 0.1, 0.4, 0.22, 2.35, 0.25);

    for (let i = 0; i < 9; i += 1) {
      const r = i % 3 === 0 ? 0.13 : 0.115;
      const roller = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, 1.62, 12)), timber);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(0.72 + i * 0.48, 0.22 + r, 1.55);
      group.add(roller);
      const capA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.05, 10)), grease);
      capA.rotation.x = Math.PI / 2;
      capA.position.set(0.72 + i * 0.48, 0.22 + r, 0.76);
      group.add(capA);
      const capB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.05, 10)), grease);
      capB.rotation.x = Math.PI / 2;
      capB.position.set(0.72 + i * 0.48, 0.22 + r, 2.34);
      group.add(capB);
      box(lib, group, grease, 0.2, 0.02, 0.55, 0.62 + i * 0.48, 0.25, 1.28, 0.15);
    }

    box(lib, group, grease, 1.4, 0.025, 0.35, 2.2, 0.25, 1.85, 0.2);
    const wedge = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.15, 0.42, 3)), wedgeMat);
    wedge.rotation.z = Math.PI / 2;
    wedge.position.set(5.35, 0.37, 1.55);
    group.add(wedge);
    box(lib, group, grease, 0.18, 0.03, 0.22, 5.15, 0.25, 1.44, 0.1);
    return group;
  },
};
