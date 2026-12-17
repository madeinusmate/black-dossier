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
  id: 'p121-tea-brazier',
  name: 'Tea brazier',
  place: 'Algiers casbah',
  footprint: { w: 1.5, d: 1.25 },
  build: (lib) => {
    const group = new THREE.Group();
    const iron = lib.color('#2a2726', { roughness: 0.72, metalness: 0.58 });
    const ironHot = lib.color('#3a2a24', { roughness: 0.64, metalness: 0.5 });
    const ash = lib.color('#9a9590', { roughness: 0.96, metalness: 0.04 });
    const ashDark = lib.color('#6e6a64', { roughness: 0.94, metalness: 0.05 });
    const coal = lib.color('#2a120c', { roughness: 0.8, metalness: 0.12, emissive: '#ff4d18', emissiveIntensity: 1.15 });
    const ember = lib.color('#ffb060', { roughness: 0.4, metalness: 0.08, emissive: '#ff6a22', emissiveIntensity: 1.6 });
    const brass = lib.color('#d4b06a', { roughness: 0.34, metalness: 0.74 });
    const brassDark = lib.color('#8a6a38', { roughness: 0.42, metalness: 0.66 });
    const wood = lib.color('#8a623c', { roughness: 0.86, metalness: 0.04 });
    const woodDark = lib.color('#5c3e28', { roughness: 0.9, metalness: 0.04 });
    const glass = lib.color('#d5ebe6', { roughness: 0.18, metalness: 0.08 });
    const tea = lib.color('#6a3418', { roughness: 0.4, metalness: 0.06 });

    box(lib, group, ash, 0.12, 0, 0.18, 0.7, 0.015, 0.62);
    box(lib, group, ashDark, 0.22, 0.015, 0.28, 0.4, 0.012, 0.35);
    box(lib, group, ash, 0.55, 0, 0.55, 0.18, 0.02, 0.12);
    box(lib, group, ashDark, 0.18, 0, 0.62, 0.14, 0.018, 0.1);

    box(lib, group, iron, 0.28, 0, 0.32, 0.04, 0.14, 0.04);
    box(lib, group, iron, 0.52, 0, 0.32, 0.04, 0.14, 0.04);
    box(lib, group, iron, 0.28, 0, 0.54, 0.04, 0.14, 0.04);
    box(lib, group, iron, 0.52, 0, 0.54, 0.04, 0.14, 0.04);
    cyl(lib, group, iron, 0.2, 0.2, 0.035, 0.42, 0.16, 0.45, 12);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.172, 0.028, 6, 14)), ironHot);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.42, 0.2, 0.45);
    group.add(rim);
    cyl(lib, group, coal, 0.11, 0.13, 0.07, 0.42, 0.22, 0.45, 8);
    cyl(lib, group, ember, 0.035, 0.03, 0.04, 0.38, 0.26, 0.42, 6);
    cyl(lib, group, ember, 0.025, 0.02, 0.035, 0.48, 0.25, 0.5, 6);
    box(lib, group, ash, 0.32, 0.2, 0.36, 0.08, 0.02, 0.05);
    box(lib, group, ashDark, 0.48, 0.2, 0.52, 0.06, 0.018, 0.04);

    box(lib, group, brass, 0.78, 0.02, 0.22, 0.46, 0.016, 0.32);
    box(lib, group, brassDark, 0.78, 0.03, 0.22, 0.46, 0.02, 0.012);
    box(lib, group, brassDark, 0.78, 0.03, 0.528, 0.46, 0.02, 0.012);
    box(lib, group, brassDark, 0.78, 0.03, 0.22, 0.012, 0.02, 0.32);
    box(lib, group, brassDark, 1.228, 0.03, 0.22, 0.012, 0.02, 0.32);

    cyl(lib, group, glass, 0.018, 0.02, 0.07, 0.9, 0.075, 0.32, 8);
    cyl(lib, group, tea, 0.014, 0.014, 0.03, 0.9, 0.06, 0.32, 8);
    cyl(lib, group, glass, 0.018, 0.02, 0.065, 1.05, 0.07, 0.38, 8);
    cyl(lib, group, glass, 0.016, 0.018, 0.06, 1.16, 0.068, 0.3, 8);
    cyl(lib, group, tea, 0.012, 0.012, 0.025, 1.16, 0.055, 0.3, 8);

    cyl(lib, group, wood, 0.16, 0.16, 0.035, 1.12, 0.4, 0.82, 8);
    box(lib, group, woodDark, 1.02, 0, 0.72, 0.035, 0.385, 0.035);
    box(lib, group, woodDark, 1.2, 0, 0.72, 0.035, 0.385, 0.035);
    box(lib, group, woodDark, 1.1, 0, 0.9, 0.035, 0.385, 0.035);

    return group;
  },
};
