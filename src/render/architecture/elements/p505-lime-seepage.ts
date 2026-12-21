import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

type Lib = Parameters<ArchitectureElement['build']>[0];

const box = (
  lib: Lib,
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
};

const cyl = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: 'x' | 'y' | 'z',
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 6)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p505-lime-seepage',
  name: 'Lime seepage',
  place: 'Bratsk dam',
  front: '-z',
  footprint: { w: 7.2, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const concrete = lib.color('#b3afa4', { roughness: 0.9, metalness: 0.02 });
    const board = lib.color('#9a968c', { roughness: 0.88, metalness: 0.02 });
    const joint = lib.color('#4e5856', { roughness: 0.55, metalness: 0.04 });
    const lime = lib.color('#f4f1ea', { roughness: 0.9, metalness: 0.01 });
    const limeMid = lib.color('#e6e0d4', { roughness: 0.92, metalness: 0.01 });
    const limeEdge = lib.color('#d4cec2', { roughness: 0.94, metalness: 0.01 });
    const weep = lib.color('#d8d2c6', { roughness: 0.7, metalness: 0.05 });

    box(lib, group, mud, 0, 0, 0, 7.2, 0.04, 2.6);
    box(lib, group, concrete, 0.3, 0, 0.7, 6.6, 3.5, 0.72);
    for (let i = 0; i < 6; i += 1) {
      box(lib, group, board, 0.35, 0.28 + i * 0.5, 0.66, 6.5, 0.015, 0.04);
    }
    box(lib, group, joint, 2.45, 2.78, 0.58, 2.1, 0.07, 0.14);
    cyl(lib, group, weep, 3.5, 2.7, 0.52, 0.03, 0.16, 'z');

    box(lib, group, lime, 3.2, 2.38, 0.46, 0.42, 0.4, 0.05);
    box(lib, group, lime, 2.85, 1.92, 0.44, 1.1, 0.5, 0.05);
    box(lib, group, limeMid, 2.35, 1.28, 0.42, 2.05, 0.68, 0.045);
    box(lib, group, limeMid, 1.8, 0.55, 0.4, 3.15, 0.78, 0.04);
    box(lib, group, limeEdge, 1.4, 0.06, 0.38, 3.95, 0.52, 0.035);
    box(lib, group, limeEdge, 1.15, 0.12, 0.4, 0.4, 1.2, 0.03);
    box(lib, group, limeEdge, 5.15, 0.18, 0.4, 0.5, 1.05, 0.03);

    const drip = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.035, 7, 6)), lime);
    drip.position.set(3.45, 0.1, 0.36);
    group.add(drip);

    for (let i = 0; i < 4; i += 1) {
      cyl(lib, group, joint, 0.85 + i * 1.5, 1.55, 0.68, 0.025, 0.05, 'z');
    }

    box(lib, group, mud, 0.15, 0.04, 0.02, 6.9, 0.03, 0.32);
    box(lib, group, mud, 0.2, 0.04, 1.55, 6.8, 0.03, 0.9);

    return group;
  },
};
