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
  id: 'p102-casbah-gate',
  name: 'Casbah gate',
  place: 'Algiers casbah',
  footprint: { w: 9.2, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const rubble = lib.color('#b7a48a', { roughness: 0.96, metalness: 0.03 });
    const lime = lib.color('#efe6d2', { roughness: 0.92, metalness: 0.02 });
    const timber = lib.color('#5c4030', { roughness: 0.84, metalness: 0.05 });
    const iron = lib.color('#3e4248', { roughness: 0.55, metalness: 0.45 });
    const crest = lib.color('#c8b48a', { roughness: 0.7, metalness: 0.12 });

    box(lib, group, rubble, 0, 0, 0.4, 2.1, 7.2, 2.8);
    box(lib, group, rubble, 7.1, 0, 0.4, 2.1, 7.2, 2.8);
    box(lib, group, lime, 0.2, 4.6, 0.55, 1.7, 2.3, 2.5);
    box(lib, group, lime, 7.3, 4.6, 0.55, 1.7, 2.3, 2.5);
    box(lib, group, rubble, 1.6, 4.35, 0.55, 6, 0.7, 2.5);
    box(lib, group, lime, 2.2, 5.05, 0.7, 4.8, 2.1, 2.2);
    box(lib, group, lime, 2.2, 7.15, 0.5, 4.8, 0.35, 2.6);
    box(lib, group, crest, 4.15, 6.15, 2.85, 0.9, 0.7, 0.08);
    box(lib, group, timber, 2.15, 0.1, 1.15, 0.12, 3.9, 1.35);
    const leaf = box(lib, group, timber, 2.2, 0.1, 1.2, 2.4, 3.85, 0.12);
    leaf.position.set(2.26, 2.02, 1.85);
    leaf.rotation.y = 0.85;
    for (let row = 0; row < 4; row += 1) {
      box(lib, group, iron, 2.35, 0.55 + row * 0.85, 1.22, 0.08, 0.08, 0.1);
    }
    box(lib, group, timber, 7.35, 0.2, 0.7, 0.9, 2.1, 0.12);
    box(lib, group, rubble, 2.1, 3.55, 1.35, 0.55, 0.7, 0.7);
    box(lib, group, rubble, 6.5, 3.55, 1.35, 0.55, 0.7, 0.7);
    return group;
  },
};
