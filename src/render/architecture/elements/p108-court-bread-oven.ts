import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p108-court-bread-oven',
  name: 'Court bread oven',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const clay = lib.color('#d8b48a', { roughness: 0.92, metalness: 0.02 });
    const clayDark = lib.color('#b88962', { roughness: 0.94, metalness: 0.02 });
    const soot = lib.color('#2c2926', { roughness: 0.98, metalness: 0.02 });
    const wood = lib.color('#a67c52', { roughness: 0.88, metalness: 0.04 });
    const mouth = lib.color('#1a1614', { roughness: 0.95, metalness: 0.02 });

    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), clay);
    dome.position.set(1.25, 0.35, 1.15);
    group.add(dome);
    box(lib, group, clayDark, 0.45, 0, 0.45, 1.6, 0.38, 1.4);
    box(lib, group, mouth, 0.85, 0.28, 1.55, 0.7, 0.42, 0.18);
    box(lib, group, soot, 0.78, 0.68, 1.58, 0.84, 0.28, 0.06);
    box(lib, group, wood, 1.85, 0, 0.35, 0.12, 0.12, 0.7);
    box(lib, group, wood, 2.05, 0.08, 0.4, 0.1, 0.1, 0.55);
    box(lib, group, wood, 1.95, 0.16, 0.5, 0.08, 0.08, 0.4);
    const peel = box(lib, group, wood, 0.2, 0.1, 1.7, 0.08, 1.15, 0.28);
    peel.rotation.z = -0.28;
    peel.position.set(0.48, 0.85, 1.82);
    return group;
  },
};
