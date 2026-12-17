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
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p256-laundry-pole',
  name: 'Laundry pole',
  place: 'Hong Kong harbour',
  footprint: { w: 2.6, d: 4.3 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c8c0b0', roughness: 0.9 });
    const stain = lib.standard('concrete', { tint: '#6a6458', roughness: 0.7 });
    const wet = lib.standard('concrete', { tint: '#4a514e', roughness: 0.35, metalness: 0.08 });
    const timber = lib.standard('planks', { tint: '#6b4a32', roughness: 0.86 });
    const bamboo = lib.standard('planks', { tint: '#d2a85c', roughness: 0.74 });
    const rope = lib.color('#c2b48a', { roughness: 0.9 });
    const white = lib.color('#e7e2d6', { roughness: 0.82 });
    const blue = lib.color('#3d5c78', { roughness: 0.8 });
    const faded = lib.color('#c46a62', { roughness: 0.84 });
    const cream = lib.color('#d9d0b4', { roughness: 0.82 });
    const dark = lib.color('#2a2724', { roughness: 0.9 });

    addBox(lib, group, plaster, 0, 0, 0, 2.6, 3.25, 0.26, 0.6);
    addBox(lib, group, stain, 0.2, 0, 0.2, 1.5, 1.1, 0.08, 0.35);
    addBox(lib, group, wet, 0, 0, 0.2, 2.6, 0.08, 0.7, 0.4);
    addBox(lib, group, timber, 0.62, 1.15, 0.22, 0.08, 1.15, 0.1, 0.2);
    addBox(lib, group, timber, 1.85, 1.15, 0.22, 0.08, 1.15, 0.1, 0.2);
    addBox(lib, group, timber, 0.62, 2.22, 0.22, 1.31, 0.08, 0.1, 0.2);
    addBox(lib, group, timber, 0.62, 1.15, 0.22, 1.31, 0.08, 0.12, 0.2);
    addBox(lib, group, dark, 0.7, 1.23, 0.18, 1.15, 0.99, 0.06, 0.25);
    addBox(lib, group, timber, 1.2, 1.23, 0.24, 0.05, 0.99, 0.04, 0.1);

    addRod(lib, group, bamboo, 1.28, 1.84, 0.22, 1.22, 1.72, 3.22, 0.04);
    addRod(lib, group, rope, 1.22, 1.74, 3.12, 2.2, 2.72, 0.24, 0.012);
    addBox(lib, group, timber, 2.05, 2.6, 0.2, 0.18, 0.16, 0.08, 0.12);

    const shirt = (z: number, mat: THREE.Material, h: number): void => {
      addBox(lib, group, bamboo, 1.16, 1.7, z, 0.1, 0.04, 0.05, 0.08);
      addBox(lib, group, mat, 1.02, 1.7 - h, z, 0.42, h, 0.03, 0.2);
      addBox(lib, group, mat, 0.9, 1.62 - h * 0.35, z, 0.14, h * 0.4, 0.025, 0.15);
      addBox(lib, group, mat, 1.42, 1.62 - h * 0.35, z, 0.14, h * 0.4, 0.025, 0.15);
    };
    shirt(0.85, white, 0.62);
    shirt(1.45, blue, 0.7);
    shirt(2.1, faded, 0.58);
    shirt(2.75, cream, 0.66);
    addBox(lib, group, wet, 1.05, 0, 1.95, 0.28, 0.02, 0.36, 0.15);

    return group;
  },
};
