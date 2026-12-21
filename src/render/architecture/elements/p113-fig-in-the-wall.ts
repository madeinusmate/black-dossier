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

const cyl = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p113-fig-in-the-wall',
  name: 'Fig in the wall',
  place: 'Algiers casbah',
  footprint: { w: 3.6, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#efe6cf', { roughness: 0.94, metalness: 0.02 });
    const limeDark = lib.color('#d5cbb0', { roughness: 0.96, metalness: 0.02 });
    const crack = lib.color('#6a6156', { roughness: 0.98, metalness: 0.02 });
    const trunk = lib.color('#e4cba8', { roughness: 0.88, metalness: 0.03 });
    const trunkDark = lib.color('#c4a47c', { roughness: 0.9, metalness: 0.04 });
    const root = lib.color('#d2b48c', { roughness: 0.92, metalness: 0.03 });
    const leaf = lib.color('#1a3322', { roughness: 0.92, metalness: 0.02 });
    const leafMid = lib.color('#274833', { roughness: 0.9, metalness: 0.02 });
    const fruit = lib.color('#6a3458', { roughness: 0.55, metalness: 0.04 });

    box(lib, group, limeDark, 0.08, 0, 0.35, 3.35, 0.08, 1.15);
    box(lib, group, lime, 0.15, 0.08, 0.48, 1.22, 2.85, 0.4);
    box(lib, group, lime, 2.02, 0.08, 0.48, 1.38, 2.85, 0.4);
    box(lib, group, lime, 1.2, 1.92, 0.46, 0.98, 1.01, 0.44);
    box(lib, group, limeDark, 0.2, 0.08, 0.86, 1.05, 0.55, 0.06);
    box(lib, group, limeDark, 2.15, 0.4, 0.86, 1.1, 0.7, 0.05);

    box(lib, group, crack, 1.28, 0.12, 0.42, 0.1, 1.85, 0.14);
    box(lib, group, crack, 1.88, 0.2, 0.44, 0.12, 1.62, 0.12);
    box(lib, group, crack, 1.42, 0.55, 0.4, 0.48, 0.08, 0.1);
    box(lib, group, crack, 1.5, 1.15, 0.4, 0.08, 0.55, 0.1);
    box(lib, group, lime, 1.32, 0.18, 0.95, 0.22, 0.16, 0.1);
    box(lib, group, limeDark, 1.78, 0.42, 1.02, 0.18, 0.12, 0.08);
    box(lib, group, lime, 0.55, 0, 1.15, 0.28, 0.1, 0.2);
    box(lib, group, limeDark, 1.95, 0, 1.25, 0.22, 0.08, 0.16);

    const stem = cyl(lib, group, trunk, 0.19, 0.22, 2.35, 1.66, 1.28, 1.12, 8);
    stem.rotation.z = -0.2;
    stem.rotation.x = 0.12;
    const fork = cyl(lib, group, trunkDark, 0.1, 0.13, 1.25, 1.92, 2.28, 1.22, 7);
    fork.rotation.z = 0.85;
    fork.rotation.x = 0.18;
    cyl(lib, group, trunkDark, 0.07, 0.09, 0.7, 1.42, 2.05, 1.05, 6);

    box(lib, group, root, 1.15, 0.28, 0.88, 0.55, 0.07, 0.1);
    box(lib, group, root, 1.05, 0.45, 0.9, 0.08, 0.4, 0.08);
    box(lib, group, root, 1.62, 0.22, 0.9, 0.08, 0.55, 0.09);
    box(lib, group, root, 1.72, 0.55, 0.92, 0.48, 0.06, 0.08);
    box(lib, group, root, 2.05, 0.7, 0.88, 0.36, 0.05, 0.07);
    box(lib, group, root, 1.38, 0.85, 0.9, 0.28, 0.05, 0.06);
    box(lib, group, trunkDark, 1.48, 1.15, 0.86, 0.06, 0.9, 0.05);

    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      const radius = 0.98 * Math.sqrt(i / 12);
      const foliage = new THREE.Mesh(lib.track(new THREE.DodecahedronGeometry(1, 0)), i % 3 ? leafMid : leaf);
      foliage.position.set(1.72 + Math.sin(a) * radius, 2.98 - radius * 0.61, 1.19 + Math.cos(a) * radius * 0.63);
      foliage.scale.set(0.66, 0.45, 0.56);
      foliage.rotation.y = a;
      group.add(foliage);
    }

    const fig = (x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.045, 7, 6)), fruit);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    fig(1.15, 2.12, 0.85);
    fig(1.7, 2.18, 1.35);
    fig(2.15, 2.22, 0.95);
    fig(0.85, 2.28, 1.15);
    fig(2.45, 2.2, 1.45);

    return group;
  },
};
