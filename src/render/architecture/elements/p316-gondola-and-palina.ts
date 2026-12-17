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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const span = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  a: [number, number, number],
  b: [number, number, number],
): void => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p316-gondola-and-palina',
  name: 'Gondola and palina',
  place: 'Venice',
  footprint: { w: 13.2, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const hull = lib.color('#121316', { roughness: 0.58, metalness: 0.08 });
    const hullRim = lib.color('#07080a', { roughness: 0.42, metalness: 0.16 });
    const sole = lib.color('#2a140f', { roughness: 0.84 });
    const brass = lib.color('#c4a15a', { roughness: 0.32, metalness: 0.74 });
    const brassDark = lib.color('#8a6a32', { roughness: 0.4, metalness: 0.62 });
    const red = lib.color('#a61f30', { roughness: 0.5, metalness: 0.08 });
    const blue = lib.color('#1a3d86', { roughness: 0.5, metalness: 0.08 });
    const algae = lib.color('#1a4036', { roughness: 0.9 });
    const rope = lib.color('#8d734c', { roughness: 0.88 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, water, 13.2, 0.2, 4.6, 0, 0, 0, 0.8);

    box(lib, group, hull, 8.6, 0.34, 0.96, 1.7, 0.06, 1.82, 0.6);
    box(lib, group, hull, 6.4, 0.16, 1.16, 2.7, 0.1, 1.72, 0.6);
    box(lib, group, hull, 1.35, 0.28, 0.7, 0.55, 0.12, 1.95, 0.4);
    box(lib, group, hull, 0.85, 0.22, 0.5, 0.28, 0.2, 2.05, 0.35);
    box(lib, group, hull, 1.2, 0.26, 0.62, 10.15, 0.16, 1.99, 0.4);
    box(lib, group, hull, 0.7, 0.2, 0.4, 11.2, 0.24, 2.1, 0.3);
    box(lib, group, hullRim, 8.7, 0.07, 0.05, 1.65, 0.38, 1.78, 0.2);
    box(lib, group, hullRim, 8.7, 0.07, 0.05, 1.65, 0.38, 2.76, 0.2);
    box(lib, group, sole, 7.4, 0.04, 0.62, 2.2, 0.28, 1.99, 0.3);
    box(lib, group, hull, 0.55, 0.08, 0.7, 4.4, 0.36, 1.95, 0.25);
    box(lib, group, hull, 0.42, 0.1, 0.08, 6.1, 0.32, 2.22, 0.15);

    const spineX = 11.82;
    box(lib, group, brass, 0.055, 1.22, 0.14, spineX, 0.38, 2.16, 0.12);
    box(lib, group, brassDark, 0.09, 0.16, 0.2, spineX - 0.02, 1.52, 2.13, 0.1);
    box(lib, group, brass, 0.16, 0.08, 0.1, spineX + 0.04, 1.6, 2.18, 0.1);
    [0.52, 0.68, 0.84, 1.0, 1.16, 1.32].forEach((y, i) => {
      const len = 0.24 + (i % 3) * 0.04;
      box(lib, group, i % 2 === 0 ? brass : brassDark, len, 0.028, 0.055, spineX + 0.04, y, 2.2, 0.08);
    });

    const poleX = 0.48;
    const poleZ = 0.52;
    const bandH = 0.26;
    for (let i = 0; i < 10; i += 1) {
      const mesh = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.075, 0.075, bandH * 0.94, 10)),
        i % 2 === 0 ? red : blue,
      );
      mesh.position.set(poleX, 0.24 + bandH * (i + 0.5), poleZ);
      group.add(mesh);
    }
    const sleeve = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.082, 0.09, 0.24, 10)), algae);
    sleeve.position.set(poleX, 0.12, poleZ);
    group.add(sleeve);
    const cap = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 10, 8)), brass);
    cap.position.set(poleX, 0.24 + bandH * 10, poleZ);
    group.add(cap);

    span(lib, group, rope, 0.018, [poleX, 0.72, poleZ], [1.15, 0.46, 1.95]);
    return group;
  },
};
