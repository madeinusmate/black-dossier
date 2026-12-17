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

export const element: ArchitectureElement = {
  id: 'p101-sabat',
  name: 'Sabat',
  place: 'Algiers casbah',
  footprint: { w: 6.4, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#efe4c8', { roughness: 0.94, metalness: 0.02 });
    const limeDark = lib.color('#d7c9a4', { roughness: 0.96, metalness: 0.02 });
    const board = lib.color('#6b5340', { roughness: 0.9, metalness: 0.04 });
    const soot = lib.color('#3a332c', { roughness: 0.98, metalness: 0.02 });
    const stone = lib.color('#b7ab96', { roughness: 0.92, metalness: 0.03 });
    const glass = lib.color('#8aa4a8', { roughness: 0.2, metalness: 0.08 });

    box(lib, group, stone, 0, 0, 0, 6.4, 0.08, 4.6);
    box(lib, group, lime, 0, 0.08, 0, 1.35, 5.4, 4.6);
    box(lib, group, lime, 5.05, 0.08, 0, 1.35, 5.4, 4.6);
    box(lib, group, board, 1.35, 2.28, 0.15, 3.7, 0.14, 4.3);
    box(lib, group, soot, 1.55, 2.2, 0.4, 3.3, 0.06, 3.6);
    box(lib, group, limeDark, 1.35, 2.42, 0, 3.7, 2.7, 0.28);
    box(lib, group, limeDark, 1.35, 2.42, 4.32, 3.7, 2.7, 0.28);
    box(lib, group, lime, 1.35, 5.12, 0, 3.7, 0.28, 4.6);
    box(lib, group, limeDark, 1.55, 2.7, 4.46, 0.7, 0.85, 0.14);
    box(lib, group, glass, 1.68, 2.88, 4.52, 0.44, 0.5, 0.06);
    box(lib, group, soot, 1.7, 0.08, 1.6, 2.9, 0.02, 1.4);
    return group;
  },
};
