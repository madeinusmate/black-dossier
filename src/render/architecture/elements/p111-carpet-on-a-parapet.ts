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
  id: 'p111-carpet-on-a-parapet',
  name: 'Carpet on a parapet',
  place: 'Algiers casbah',
  footprint: { w: 2.8, d: 1.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f4ead2', { roughness: 0.94, metalness: 0.02 });
    const red = lib.color('#8d3b3b', { roughness: 0.88, metalness: 0.02 });
    const cream = lib.color('#e6d3b0', { roughness: 0.9, metalness: 0.02 });
    const rope = lib.color('#c2a36a', { roughness: 0.85, metalness: 0.04 });
    const dust = lib.color('#b7a48a', { roughness: 0.95, metalness: 0.02 });

    box(lib, group, lime, 0.15, 0, 0.35, 2.5, 1.15, 0.28);
    box(lib, group, red, 0.35, 1.1, 0.28, 2.05, 0.06, 0.42);
    box(lib, group, red, 0.4, 0.15, 0.55, 1.95, 0.95, 0.05);
    box(lib, group, cream, 0.55, 0.35, 0.58, 0.18, 0.6, 0.03);
    box(lib, group, cream, 1.15, 0.45, 0.58, 0.22, 0.4, 0.03);
    box(lib, group, cream, 1.7, 0.28, 0.58, 0.16, 0.7, 0.03);
    box(lib, group, dust, 0.5, 0.12, 0.56, 1.7, 0.08, 0.04);
    box(lib, group, rope, 0.3, 1.12, 0.22, 0.08, 0.08, 0.55);
    box(lib, group, rope, 2.25, 1.12, 0.22, 0.08, 0.08, 0.55);
    return group;
  },
};
