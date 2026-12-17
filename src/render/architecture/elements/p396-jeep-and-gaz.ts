import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const wheel = (
  group: THREE.Group,
  lib: MaterialLibrary,
  rubber: THREE.Material,
  hub: THREE.Material,
  x: number,
  y: number,
  z: number,
): void => {
  const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 12)), rubber);
  tire.rotation.z = Math.PI / 2;
  tire.position.set(x, y, z);
  group.add(tire);
  const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 8)), hub);
  cap.rotation.z = Math.PI / 2;
  cap.position.set(x, y, z);
  group.add(cap);
};

export const element: ArchitectureElement = {
  id: 'p396-jeep-and-gaz',
  name: 'Jeep and GAZ',
  place: 'Vienna canal',
  footprint: { w: 14, d: 6.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p396-jeep-and-gaz';
    const stone = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.9 });
    const kerb = lib.standard('rock', { tint: '#b7b1a4', roughness: 0.84 });
    const olive = lib.color('#4a5336', { roughness: 0.72 });
    const oliveDark = lib.color('#323828', { roughness: 0.78 });
    const canvas = lib.color('#6a6840', { roughness: 0.88 });
    const rubber = lib.color('#1a1c1e', { roughness: 0.9 });
    const glass = lib.color('#1c2830', { roughness: 0.12, metalness: 0.25 });
    const star = lib.color('#f4f1ea', { roughness: 0.6 });
    const red = lib.color('#8e2a2a', { roughness: 0.55 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.55 });

    put(group, lib, stone, 0.2, 0, 0.3, 13.6, 0.08, 4.3, 0.9);
    put(group, lib, kerb, 0.2, 0.08, 4.55, 13.6, 0.16, 0.22, 0.5);
    put(group, lib, stone, 0.2, 0.16, 4.77, 13.6, 0.08, 1.2, 0.7);

    put(group, lib, olive, 0.7, 0.42, 1.55, 3.15, 0.42, 1.45, 0.6);
    put(group, lib, olive, 0.85, 0.84, 1.7, 1.35, 0.28, 1.15, 0.4);
    put(group, lib, oliveDark, 2.15, 0.84, 1.62, 1.45, 0.55, 1.32, 0.4);
    put(group, lib, glass, 2.25, 1.05, 1.58, 0.9, 0.28, 0.05, 0.2);
    put(group, lib, iron, 2.15, 0.95, 1.55, 0.04, 0.45, 1.45, 0.2);
    put(group, lib, iron, 3.15, 0.95, 1.55, 0.04, 0.45, 1.45, 0.2);
    put(group, lib, canvas, 2.25, 1.38, 1.7, 0.85, 0.06, 1.15, 0.3);
    put(group, lib, iron, 0.55, 0.55, 2.05, 0.22, 0.28, 0.45, 0.2);
    put(group, lib, star, 1.15, 0.87, 2.15, 0.22, 0.02, 0.22, 0.15);
    put(group, lib, star, 1.22, 0.89, 2.05, 0.08, 0.02, 0.42, 0.1);
    put(group, lib, star, 1.05, 0.89, 2.22, 0.42, 0.02, 0.08, 0.1);
    wheel(group, lib, rubber, iron, 1.15, 0.4, 1.48);
    wheel(group, lib, rubber, iron, 3.15, 0.4, 1.48);
    wheel(group, lib, rubber, iron, 1.15, 0.4, 3.05);
    wheel(group, lib, rubber, iron, 3.15, 0.4, 3.05);
    const spare = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 10)), rubber);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0.78, 0.95, 2.28);
    group.add(spare);

    put(group, lib, oliveDark, 5.15, 0.4, 1.35, 4.6, 0.48, 1.85, 0.6);
    put(group, lib, olive, 5.35, 0.88, 1.5, 1.9, 0.42, 1.55, 0.4);
    put(group, lib, olive, 7.2, 0.88, 1.42, 2.25, 0.85, 1.72, 0.5);
    put(group, lib, canvas, 7.35, 1.73, 1.55, 1.95, 0.08, 1.45, 0.3);
    put(group, lib, glass, 7.45, 1.15, 1.38, 0.7, 0.42, 0.05, 0.2);
    put(group, lib, glass, 8.45, 1.15, 1.38, 0.7, 0.42, 0.05, 0.2);
    put(group, lib, glass, 9.38, 1.1, 1.85, 0.05, 0.42, 0.7, 0.2);
    put(group, lib, iron, 5.05, 0.62, 2.05, 0.18, 0.16, 0.4, 0.2);
    put(group, lib, red, 7.55, 1.15, 3.1, 0.28, 0.28, 0.03, 0.15);
    put(group, lib, star, 7.64, 1.24, 3.13, 0.1, 0.02, 0.02, 0.1);
    put(group, lib, red, 9.55, 0.95, 2.15, 0.12, 0.22, 0.28, 0.15);
    wheel(group, lib, rubber, iron, 6.05, 0.4, 1.28);
    wheel(group, lib, rubber, iron, 8.85, 0.4, 1.28);
    wheel(group, lib, rubber, iron, 6.05, 0.4, 3.25);
    wheel(group, lib, rubber, iron, 8.85, 0.4, 3.25);

    return group;
  },
};
