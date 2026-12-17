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
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p149-pack-frame',
  name: 'Pack frame',
  place: 'Syria pump station',
  footprint: { w: 2.3, d: 1.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2ae', roughness: 0.98 });
    const wood = lib.standard('planks', { tint: '#7a5838', roughness: 0.9 });
    const woodDark = lib.color('#4e3824', { roughness: 0.9 });
    const rope = lib.color('#c4a56c', { roughness: 0.95 });
    const cream = lib.color('#e6dcc4', { roughness: 0.94 });
    const band = lib.color('#7a3030', { roughness: 0.92 });
    const hessian = lib.color('#b99258', { roughness: 0.95 });

    addBox(lib, group, sand, 0.08, 0, 0.08, 2.12, 0.03, 1.52, 0.6);

    const posts: Array<[number, number]> = [
      [0.62, 0.48],
      [1.42, 0.48],
      [0.7, 1.05],
      [1.34, 1.05],
    ];
    posts.forEach(([x, z]) => {
      addBox(lib, group, wood, x, 0.03, z, 0.055, 1.48, 0.055, 0.15);
    });

    [0.16, 0.62, 1.12, 1.4].forEach((y) => {
      addBox(lib, group, woodDark, 0.62, y, 0.49, 0.85, 0.04, 0.04, 0.12);
      addBox(lib, group, woodDark, 0.7, y, 1.06, 0.68, 0.04, 0.04, 0.12);
    });
    [0.2, 0.85, 1.38].forEach((y) => {
      addBox(lib, group, wood, 0.63, y, 0.5, 0.045, 0.04, 0.6, 0.12);
      addBox(lib, group, wood, 1.42, y, 0.5, 0.045, 0.04, 0.6, 0.12);
    });

    addSpan(lib, group, woodDark, 0.66, 0.2, 0.52, 1.42, 1.35, 0.52, 0.018);
    addSpan(lib, group, woodDark, 0.74, 0.22, 1.08, 1.36, 1.32, 1.08, 0.018);
    addSpan(lib, group, rope, 0.64, 1.38, 0.5, 0.78, 1.22, 0.55, 0.01);
    addSpan(lib, group, rope, 1.44, 1.4, 0.5, 1.3, 1.22, 0.58, 0.01);
    addSpan(lib, group, rope, 0.72, 0.85, 1.08, 0.9, 0.7, 1.02, 0.01);

    const stripes = [cream, band, hessian, cream, band, hessian];
    stripes.forEach((mat, i) => {
      const roll = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 8)), mat);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0.78 + i * 0.15, 0.95, 0.78);
      group.add(roll);
    });
    addSpan(lib, group, rope, 0.72, 1.08, 0.78, 1.7, 1.08, 0.78, 0.012);
    addSpan(lib, group, rope, 0.78, 0.82, 0.66, 1.62, 0.82, 0.9, 0.01);
    addSpan(lib, group, rope, 0.85, 1.1, 0.62, 0.85, 0.8, 0.94, 0.01);
    addSpan(lib, group, rope, 1.45, 1.1, 0.62, 1.45, 0.8, 0.94, 0.01);

    [hessian, cream, band, hessian].forEach((mat, i) => {
      const roll = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 8)), mat);
      roll.rotation.x = Math.PI / 2;
      roll.position.set(1.05, 0.2, 0.55 + i * 0.13);
      group.add(roll);
    });

    [cream, band, hessian, cream, band].forEach((mat, i) => {
      addBox(lib, group, mat, 1.55, 0.35 + i * 0.16, 0.62, 0.025, 0.14, 0.42, 0.12);
    });
    addSpan(lib, group, rope, 1.52, 0.4, 0.7, 1.58, 1.15, 0.95, 0.008);

    return group;
  },
};
