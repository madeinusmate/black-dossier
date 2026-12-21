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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p326-stacked-chairs',
  name: 'Stacked chairs',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.2, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const wet = lib.color('#2c3330', { roughness: 0.32, metalness: 0.08 });
    const puddle = lib.color('#1a2826', { roughness: 0.2, metalness: 0.1 });
    const plaster = lib.color('#efe8dc', { roughness: 0.9 });
    const hoopMat = lib.color('#7a4a28', { roughness: 0.55, metalness: 0.04 });
    const seatMat = lib.color('#c6aa78', { roughness: 0.7 });
    const rope = lib.color('#cbb892', { roughness: 0.88 });
    const shutter = lib.color('#5c4632', { roughness: 0.82 });
    const frame = lib.color('#3a2c20', { roughness: 0.78 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.6 });

    box(lib, group, wet, 3.2, 0.04, 2.6, 0, 0, 0, 0.55);
    box(lib, group, puddle, 0.9, 0.01, 0.55, 0.7, 0.04, 0.45, 0.3);
    box(lib, group, plaster, 2.75, 2.2, 0.18, 0.22, 0.04, 2.22, 0.6);

    const sx = 1.02;
    const sz = 0.7;
    for (let i = 0; i < 9; i += 1) {
      const y = 0.4 + i * 0.12;
      box(lib, group, seatMat, 0.44, 0.028, 0.4, sx, y, sz, 0.2);
      const hoop = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.18, 0.014, 6, 12, Math.PI)), hoopMat);
      hoop.position.set(sx + 0.22, y + 0.028, sz + 0.4);
      group.add(hoop);
    }
    const legAt = (x: number, z: number): void => {
      const leg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.015, 0.018, 0.36, 6)), hoopMat);
      leg.position.set(x, 0.22, z);
      group.add(leg);
    };
    legAt(sx + 0.05, sz + 0.05);
    legAt(sx + 0.39, sz + 0.05);
    legAt(sx + 0.05, sz + 0.35);
    legAt(sx + 0.39, sz + 0.35);

    const tie = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.32, 0.012, 6, 16)), rope);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(sx + 0.22, 0.92, sz + 0.2);
    group.add(tie);
    box(lib, group, rope, 0.06, 0.04, 0.05, sx + 0.18, 0.9, sz - 0.08, 0.08);

    box(lib, group, frame, 0.78, 1.2, 0.06, 1.9, 0.8, 2.18, 0.15);
    for (let i = 0; i < 8; i += 1) {
      box(lib, group, shutter, 0.68, 0.1, 0.03, 1.95, 0.88 + i * 0.13, 2.17, 0.12);
    }
    box(lib, group, iron, 0.03, 1.05, 0.02, 2.25, 0.88, 2.16, 0.08);
    return group;
  },
};
