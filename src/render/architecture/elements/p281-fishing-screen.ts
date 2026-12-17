import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile = 1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const post = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 1.1, h, 6)), mat);
  mesh.position.set(x, y + h / 2, z);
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p281-fishing-screen',
  name: 'Fishing screen',
  place: 'Arctic station',
  footprint: { w: 5.6, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const canvas = lib.color('#8e918a', { roughness: 0.93 });
    const canvasDark = lib.color('#6e726c', { roughness: 0.95 });
    const pole = lib.standard('planks', { tint: '#4a3828', roughness: 0.92 });
    const rope = lib.color('#1c1814', { roughness: 0.58 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const shade = lib.standard('snow', { tint: '#c5d4e4', roughness: 0.95 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.45, color: '#c5e2f4', roughness: 0.14 }));
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.88, color: '#101820', roughness: 0.16, metalness: 0.18 }));
    const wood = lib.standard('planks', { tint: '#7a5a38', roughness: 0.9 });
    const line = lib.color('#d7d3c6', { roughness: 0.7 });

    for (let i = 0; i < 8; i++) {
      box(lib, group, i % 2 === 0 ? snow : shade, 0.9, 0.12 + (i % 3) * 0.06, 0.55, 0.2 + (i % 4) * 1.3, 0, i < 4 ? 0.15 : 4.05, 0.8);
    }
    box(lib, group, ice, 4.6, 0.04, 3.4, 0.45, 0.02, 0.7, 1.2);
    box(lib, group, snow, 0.8, 0.2, 0.35, 0.3, 0.04, 0.85, 0.6);
    box(lib, group, shade, 0.45, 0.1, 0.28, 0.55, 0.18, 1.05, 0.4);
    box(lib, group, snow, 0.7, 0.16, 0.4, 4.4, 0.03, 3.9, 0.6);

    post(lib, group, pole, 0.035, 1.65, 0.85, 0.05, 1.55);
    post(lib, group, pole, 0.035, 1.62, 2.7, 0.05, 1.48);
    post(lib, group, pole, 0.035, 1.68, 4.45, 0.05, 1.58);
    box(lib, group, canvas, 1.7, 1.35, 0.04, 0.9, 0.22, 1.62, 0.8);
    box(lib, group, canvasDark, 1.55, 1.28, 0.035, 2.75, 0.28, 1.5, 0.8);
    box(lib, group, canvas, 0.35, 0.22, 0.06, 1.55, 1.35, 1.7, 0.4);
    box(lib, group, canvasDark, 0.4, 0.18, 0.05, 3.4, 1.4, 1.42, 0.3);
    box(lib, group, pole, 3.7, 0.05, 0.05, 0.85, 1.58, 1.52, 0.3);

    span(lib, group, rope, 0.01, [0.85, 1.6, 1.55], [0.35, 0.12, 0.55]);
    span(lib, group, rope, 0.01, [4.45, 1.62, 1.58], [5.15, 0.12, 0.6]);
    span(lib, group, rope, 0.01, [2.7, 1.55, 1.48], [2.55, 0.1, 0.4]);
    box(lib, group, pole, 0.06, 0.12, 0.06, 0.32, 0.02, 0.5, 0.2);
    box(lib, group, pole, 0.06, 0.12, 0.06, 5.1, 0.02, 0.55, 0.2);

    box(lib, group, wood, 0.32, 0.08, 0.32, 2.35, 0.42, 2.55, 0.4);
    post(lib, group, wood, 0.02, 0.42, 2.42, 0.05, 2.62);
    post(lib, group, wood, 0.02, 0.42, 2.6, 0.05, 2.62);
    post(lib, group, wood, 0.02, 0.42, 2.42, 0.05, 2.8);
    post(lib, group, wood, 0.02, 0.42, 2.6, 0.05, 2.8);

    box(lib, group, water, 0.55, 0.08, 0.42, 2.85, 0, 3.35, 0.4);
    box(lib, group, ice, 0.7, 0.05, 0.12, 2.78, 0.06, 3.28, 0.3);
    box(lib, group, ice, 0.12, 0.05, 0.55, 2.78, 0.05, 3.32, 0.3);
    span(lib, group, line, 0.004, [2.5, 0.48, 2.7], [3.05, 0.12, 3.5]);
    box(lib, group, line, 0.04, 0.16, 0.04, 2.4, 0.46, 2.45, 0.2);

    box(lib, group, shade, 1.6, 0.08, 0.35, 1.1, 0, 1.85, 0.5);
    box(lib, group, snow, 0.5, 0.14, 0.25, 4.5, 0.02, 1.7, 0.4);

    return group;
  },
};
