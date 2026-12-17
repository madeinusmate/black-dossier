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
  id: 'p109-butcher-awning',
  name: 'Butcher awning',
  place: 'Algiers casbah',
  footprint: { w: 3.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const timber = lib.color('#8a6a48', { roughness: 0.86, metalness: 0.04 });
    const cloth = lib.color('#8d3a3a', { roughness: 0.9, metalness: 0.02 });
    const fade = lib.color('#a86a62', { roughness: 0.92, metalness: 0.02 });
    const iron = lib.color('#3c4046', { roughness: 0.5, metalness: 0.5 });
    const block = lib.color('#6e6256', { roughness: 0.8, metalness: 0.04 });
    const stain = lib.color('#4a3030', { roughness: 0.7, metalness: 0.05 });
    const gutter = lib.color('#5c584e', { roughness: 0.65, metalness: 0.1 });

    box(lib, group, timber, 0.15, 0, 0.2, 0.1, 2.2, 0.1);
    box(lib, group, timber, 3.4, 0, 0.2, 0.1, 2.2, 0.1);
    box(lib, group, timber, 0.15, 0, 2.15, 0.1, 2.05, 0.1);
    box(lib, group, timber, 3.4, 0, 2.15, 0.1, 2.05, 0.1);
    const left = box(lib, group, cloth, 0.2, 2.05, 0.25, 1.7, 0.06, 2.05);
    left.rotation.z = 0.12;
    left.position.set(1.05, 2.15, 1.28);
    const right = box(lib, group, fade, 1.85, 1.9, 0.3, 1.7, 0.06, 1.95);
    right.rotation.z = -0.18;
    right.position.set(2.7, 2.02, 1.28);
    for (let i = 0; i < 4; i += 1) {
      box(lib, group, iron, 0.7 + i * 0.55, 1.55, 0.85, 0.04, 0.28, 0.04);
      box(lib, group, iron, 0.66 + i * 0.55, 1.5, 0.82, 0.12, 0.04, 0.08);
    }
    box(lib, group, block, 1.35, 0, 1.35, 0.7, 0.72, 0.55);
    box(lib, group, stain, 1.42, 0.7, 1.42, 0.55, 0.03, 0.4);
    box(lib, group, gutter, 0.3, 0, 2.35, 3.1, 0.06, 0.14);
    return group;
  },
};
