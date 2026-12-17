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
  id: 'p279-freight-sled',
  name: 'Freight sled',
  place: 'Arctic station',
  footprint: { w: 8.4, d: 2.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const ash = lib.standard('planks', { tint: '#cbb892', roughness: 0.84 });
    const ashDark = lib.standard('planks', { tint: '#8d7048', roughness: 0.9 });
    const steel = lib.color('#4c555c', { roughness: 0.38, metalness: 0.78 });
    const hide = lib.color('#8a5a32', { roughness: 0.86 });
    const canvas = lib.color('#d7d1c2', { roughness: 0.92 });
    const canvasShade = lib.color('#b7b1a2', { roughness: 0.94 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c5d2e0', roughness: 0.96 });
    const rope = lib.color('#1c1814', { roughness: 0.62, metalness: 0.04 });

    const runner = (z: number): void => {
      box(lib, group, steel, 6.15, 0.045, 0.055, 1.35, 0.06, z, 0.4);
      const nose = new THREE.Mesh(lib.track(worldUvBox(0.85, 0.04, 0.05, 0.3)), steel);
      nose.position.set(1.15, 0.28, z + 0.025);
      nose.rotation.z = 0.72;
      group.add(nose);
      box(lib, group, ashDark, 5.9, 0.08, 0.07, 1.45, 0.1, z - 0.008, 0.5);
    };
    runner(0.48);
    runner(1.95);

    for (let i = 0; i < 7; i++) {
      box(lib, group, ash, 0.12, 0.08, 1.55, 1.7 + i * 0.82, 0.2, 0.48, 0.5);
    }
    for (let i = 0; i < 9; i++) {
      box(lib, group, i % 2 === 0 ? ash : ashDark, 5.7, 0.035, 0.12, 1.55, 0.28, 0.55 + i * 0.15, 0.6);
    }
    box(lib, group, ashDark, 0.08, 0.55, 0.08, 1.7, 0.18, 0.5, 0.3);
    box(lib, group, ashDark, 0.08, 0.55, 0.08, 1.7, 0.18, 1.9, 0.3);
    box(lib, group, ashDark, 0.08, 0.42, 0.08, 6.9, 0.2, 0.55, 0.3);
    box(lib, group, ashDark, 0.08, 0.42, 0.08, 6.9, 0.2, 1.85, 0.3);

    box(lib, group, ashDark, 1.35, 0.62, 0.95, 3.35, 0.34, 0.78, 0.7);
    box(lib, group, ash, 1.28, 0.08, 0.88, 3.38, 0.96, 0.82, 0.5);
    for (let i = 0; i < 4; i++) {
      box(lib, group, canvas, 0.32, 0.08, 1.05, 3.32 + i * 0.32, 1.02, 0.72, 0.6);
      box(lib, group, canvasShade, 0.22, 0.16, 0.08, 3.4 + i * 0.3, 0.9, 0.7, 0.4);
    }
    box(lib, group, canvas, 0.18, 0.28, 0.9, 3.28, 0.74, 0.8, 0.5);
    box(lib, group, canvasShade, 0.16, 0.22, 0.7, 4.55, 0.8, 0.9, 0.4);

    span(lib, group, hide, 0.012, [3.4, 1.05, 0.85], [4.55, 1.05, 1.55]);
    span(lib, group, hide, 0.012, [3.45, 0.7, 0.78], [4.6, 0.7, 1.6]);
    span(lib, group, hide, 0.01, [3.5, 1.02, 0.9], [3.5, 0.4, 0.55]);
    span(lib, group, hide, 0.01, [4.5, 1.02, 1.5], [4.5, 0.4, 1.95]);
    span(lib, group, rope, 0.016, [1.15, 0.42, 0.55], [0.45, 0.28, 1.15]);
    span(lib, group, rope, 0.016, [1.15, 0.42, 1.95], [0.45, 0.28, 1.35]);
    span(lib, group, rope, 0.014, [0.45, 0.28, 1.15], [0.45, 0.28, 1.35]);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.06, 0.012, 5, 10)), steel);
    ring.position.set(0.48, 0.3, 1.25);
    group.add(ring);

    box(lib, group, shade, 6.4, 0.06, 0.16, 1.2, 0, 0.4, 0.5);
    box(lib, group, shade, 6.4, 0.05, 0.14, 1.2, 0, 1.9, 0.5);
    box(lib, group, snow, 1.4, 0.16, 0.4, 0.3, 0, 0.2, 0.7);
    box(lib, group, snow, 1.1, 0.22, 0.35, 6.6, 0, 2.15, 0.6);
    box(lib, group, shade, 0.6, 0.1, 0.28, 2.4, 0.04, 2.25, 0.4);
    box(lib, group, snow, 0.45, 0.14, 0.22, 7.6, 0.08, 0.35, 0.4);

    return group;
  },
};
