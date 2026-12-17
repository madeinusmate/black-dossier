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
  id: 'p321-fondamenta-bollard',
  name: 'Fondamenta bollard',
  place: 'Venice',
  footprint: { w: 3.6, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#efeae0', { roughness: 0.88 });
    const chip = lib.color('#d5cfc2', { roughness: 0.96 });
    const stain = lib.color('#b7b1a4', { roughness: 0.92 });
    const iron = lib.color('#16181b', { roughness: 0.38, metalness: 0.72 });
    const ironEdge = lib.color('#2a2e33', { roughness: 0.3, metalness: 0.66 });
    const hemp = lib.color('#b7a07a', { roughness: 0.9 });
    const fray = lib.color('#e2d2b0', { roughness: 0.95 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, stone, 2.7, 0.46, 1.7, 0.15, 0, 0.2, 0.55);
    box(lib, group, stone, 0.55, 0.46, 1.35, 2.85, 0, 0.2, 0.45);
    box(lib, group, stain, 0.35, 0.28, 0.18, 2.7, 0.1, 1.55, 0.2);
    box(lib, group, chip, 0.16, 0.08, 0.12, 2.95, 0.02, 1.78, 0.15);
    box(lib, group, chip, 0.08, 0.05, 0.07, 3.15, 0.01, 1.62, 0.1);
    box(lib, group, water, 3.6, 0.16, 1.2, 0, 0, 2.0, 0.7);

    const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.11, 0.52, 12)), iron);
    stem.position.set(1.25, 0.72, 1.15);
    group.add(stem);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.1, 0.05, 12)), ironEdge);
    neck.position.set(1.25, 0.98, 1.15);
    group.add(neck);
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.27, 0.24, 0.12, 16)), iron);
    cap.position.set(1.25, 1.07, 1.15);
    group.add(cap);
    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), ironEdge);
    dome.position.set(1.25, 1.12, 1.15);
    group.add(dome);
    const flange = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 12)), iron);
    flange.position.set(1.25, 0.48, 1.15);
    group.add(flange);

    span(lib, group, hemp, 0.022, [1.25, 0.9, 1.28], [1.7, 0.55, 1.85]);
    span(lib, group, hemp, 0.02, [1.7, 0.55, 1.85], [2.15, 0.28, 2.45]);
    span(lib, group, fray, 0.006, [2.15, 0.28, 2.45], [2.38, 0.18, 2.62]);
    span(lib, group, fray, 0.005, [2.15, 0.28, 2.45], [2.28, 0.16, 2.72]);
    span(lib, group, fray, 0.005, [2.15, 0.28, 2.45], [2.42, 0.22, 2.4]);
    span(lib, group, fray, 0.004, [2.15, 0.28, 2.45], [2.2, 0.14, 2.5]);
    return group;
  },
};
