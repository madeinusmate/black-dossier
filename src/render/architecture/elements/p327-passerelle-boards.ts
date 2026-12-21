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
  id: 'p327-passerelle-boards',
  name: 'Passerelle boards',
  place: 'Venice',
  front: '-z',
  footprint: { w: 7.4, d: 2.85 },
  build: (lib) => {
    const group = new THREE.Group();
    const pave = lib.color('#e3ddd0', { roughness: 0.92 });
    const dampGround = lib.color('#6a7064', { roughness: 0.7 });
    const plaster = lib.color('#efe6d8', { roughness: 0.9 });
    const brick = lib.standard('brick', { tint: '#7a4030', roughness: 0.94 });
    const trestle = lib.color('#8a6240', { roughness: 0.84 });
    const pale = lib.color('#e6d5b4', { roughness: 0.78 });
    const paleAlt = lib.color('#f0e2c8', { roughness: 0.74 });
    const damp = lib.color('#5c6848', { roughness: 0.88 });

    box(lib, group, pave, 7.4, 0.05, 2.85, 0, 0, 0, 0.6);
    box(lib, group, dampGround, 0.9, 0.01, 0.55, 2.15, 0.05, 1.78, 0.3);
    box(lib, group, brick, 6.85, 0.9, 0.26, 0.28, 0.05, 2.22, 0.45);
    box(lib, group, plaster, 6.85, 1.3, 0.28, 0.28, 0.95, 2.2, 0.55);

    [0, 0.5, 1].forEach((footY) => {
      const beamY = footY + 0.42;
      const foot = footY === 0 ? 0.05 : footY;
      box(lib, group, trestle, 1.15, 0.08, 0.18, 0.55, beamY, 1.68, 0.25);
      span(lib, group, trestle, 0.026, [0.68, foot, 1.72], [0.98, beamY + 0.02, 1.77]);
      span(lib, group, trestle, 0.026, [1.58, foot, 1.72], [1.28, beamY + 0.02, 1.77]);
      span(lib, group, trestle, 0.026, [0.68, foot, 1.84], [0.98, beamY + 0.02, 1.77]);
      span(lib, group, trestle, 0.026, [1.58, foot, 1.84], [1.28, beamY + 0.02, 1.77]);
    });

    for (let i = 0; i < 6; i += 1) {
      const y = 0.08 + i * 0.055;
      box(lib, group, i % 2 === 0 ? pale : paleAlt, 4.55, 0.04, 0.26, 2.2, y, 1.94, 0.35);
      box(lib, group, damp, 0.42, 0.042, 0.26, 2.2, y, 1.94, 0.2);
      box(lib, group, damp, 0.42, 0.042, 0.26, 6.33, y, 1.94, 0.2);
    }
    return group;
  },
};
