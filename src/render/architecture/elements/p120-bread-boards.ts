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
  n = 10,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p120-bread-boards',
  name: 'Bread boards',
  place: 'Algiers casbah',
  footprint: { w: 1.75, d: 1.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const board = lib.color('#f0e2c8', { roughness: 0.82, metalness: 0.03 });
    const boardDark = lib.color('#d2bc96', { roughness: 0.86, metalness: 0.03 });
    const edge = lib.color('#b89a6c', { roughness: 0.8, metalness: 0.04 });
    const flour = lib.color('#f7f4ea', { roughness: 0.95, metalness: 0.01 });
    const flourShade = lib.color('#e6e0d0', { roughness: 0.94, metalness: 0.02 });

    box(lib, group, flour, 0.08, 0, 0.12, 1.52, 0.012, 1.12);
    box(lib, group, flourShade, 0.22, 0.012, 0.28, 0.7, 0.008, 0.62);
    box(lib, group, flour, 0.9, 0.012, 0.32, 0.55, 0.008, 0.4);

    const rounds: Array<[number, number, number]> = [
      [0.5, 0.04, 0.52],
      [0.52, 0.066, 0.5],
      [0.48, 0.092, 0.54],
      [0.51, 0.118, 0.51],
      [0.49, 0.144, 0.53],
    ];
    for (let i = 0; i < rounds.length; i++) {
      const [x, y, z] = rounds[i]!;
      cyl(lib, group, i % 2 === 0 ? board : boardDark, 0.26, 0.26, 0.022, x, y, z, 12);
      cyl(lib, group, edge, 0.26, 0.26, 0.008, x, y + 0.012, z, 12);
    }
    cyl(lib, group, flour, 0.3, 0.3, 0.008, 0.49, 0.162, 0.53, 12);

    box(lib, group, board, 0.86, 0.02, 0.36, 0.62, 0.02, 0.22);
    box(lib, group, boardDark, 0.9, 0.04, 0.4, 0.58, 0.02, 0.2);
    box(lib, group, board, 0.84, 0.06, 0.34, 0.64, 0.02, 0.24);
    box(lib, group, edge, 0.88, 0.08, 0.42, 0.56, 0.018, 0.18);
    box(lib, group, flour, 0.92, 0.098, 0.44, 0.4, 0.008, 0.14);

    const lean = box(lib, group, board, 0.96, 0.27, 0.72, 0.64, 0.02, 0.24);
    lean.rotation.z = 0.9;
    box(lib, group, flourShade, 1.05, 0.012, 0.78, 0.28, 0.008, 0.16);

    return group;
  },
};
