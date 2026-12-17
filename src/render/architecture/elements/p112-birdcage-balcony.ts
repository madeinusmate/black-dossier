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
  id: 'p112-birdcage-balcony',
  name: 'Birdcage balcony',
  place: 'Algiers casbah',
  footprint: { w: 2.4, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f2e8ce', { roughness: 0.94, metalness: 0.02 });
    const iron = lib.color('#3a3e44', { roughness: 0.5, metalness: 0.5 });
    const wire = lib.color('#8d9298', { roughness: 0.4, metalness: 0.45 });
    const cloth = lib.color('#d8c4a0', { roughness: 0.9, metalness: 0.02 });
    const wood = lib.color('#8b6b48', { roughness: 0.86, metalness: 0.04 });

    box(lib, group, lime, 0, 0.6, 0.1, 2.4, 2.2, 0.32);
    box(lib, group, wood, 0.35, 1.15, 0.35, 1.7, 0.08, 1.05);
    box(lib, group, iron, 0.35, 1.23, 0.35, 1.7, 0.04, 0.04);
    box(lib, group, iron, 0.35, 1.23, 1.36, 1.7, 0.04, 0.04);
    box(lib, group, iron, 0.35, 1.23, 0.35, 0.04, 0.55, 1.05);
    box(lib, group, iron, 2.01, 1.23, 0.35, 0.04, 0.55, 1.05);
    box(lib, group, wire, 0.7, 1.3, 0.55, 0.03, 0.7, 0.03);
    box(lib, group, wire, 0.95, 1.3, 0.55, 0.03, 0.7, 0.03);
    box(lib, group, wire, 1.2, 1.3, 0.55, 0.03, 0.7, 0.03);
    box(lib, group, wire, 0.7, 1.95, 0.55, 0.55, 0.03, 0.45);
    box(lib, group, cloth, 0.68, 1.45, 0.52, 0.55, 0.5, 0.04);
    box(lib, group, cloth, 0.68, 1.9, 0.52, 0.58, 0.05, 0.5);
    return group;
  },
};
