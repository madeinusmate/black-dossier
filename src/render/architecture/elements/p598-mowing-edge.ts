import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p598-mowing-edge',
  name: 'Mowing edge',
  place: 'Cuba cane',
  footprint: { w: 16, d: 11 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const cut = lib.standard('dirt', { tint: '#c46248', roughness: 0.94 });
    const scalp = lib.standard('dirt', { tint: '#8d3f2c', roughness: 0.96 });
    const lawn = lib.standard('foliage', { tint: '#6a8f3a', roughness: 0.9 });
    const long = lib.standard('foliage', { tint: '#2f7a34', roughness: 0.86 });
    const blade = lib.standard('foliage', { tint: '#1e5c28', roughness: 0.84 });
    const stone = lib.color('#f4f1ea', { roughness: 0.92 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(15.6, 10.6, 1.5)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(8, 0.015, 5.5);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, lawn, 0.35, 0, 0.25, 15.3, 0.1, 2.15, 0.6);
    addBox(lib, root, cut, 0.28, 0.02, 2.38, 15.45, 0.05, 0.95, 0.7);
    addBox(lib, root, long, 0.35, 0, 3.28, 15.3, 0.22, 7.35, 0.7);
    addBox(lib, root, scalp, 2.2, 0.1, 0.7, 1.4, 0.03, 0.7, 0.4);
    addBox(lib, root, scalp, 11.4, 0.1, 1.3, 1.8, 0.03, 0.55, 0.4);

    for (let i = 0; i < 22; i++) {
      const x = 0.55 + i * 0.7;
      addBox(lib, root, lawn, x, 0.1, 2.05, 0.025, 0.07, 0.02, 0.15);
    }

    for (let col = 0; col < 11; col++) {
      for (let row = 0; row < 5; row++) {
        const x = 0.85 + col * 1.38;
        const z = 3.65 + row * 1.32;
        const h = 0.78 + ((col * 3 + row * 2) % 5) * 0.07;
        addBox(lib, root, blade, x, 0.18, z, 0.03, h, 0.02, 0.15);
        addBox(lib, root, long, x + 0.07, 0.18, z + 0.05, 0.025, h * 0.86, 0.02, 0.15);
      }
    }

    for (let i = 0; i < 20; i++) {
      const x = 0.6 + i * 0.76;
      addBox(lib, root, blade, x, 0.07, 3.2, 0.028, 0.98, 0.02, 0.15);
    }

    addBox(lib, root, stone, 7.15, 0.07, 2.52, 0.62, 0.3, 0.4, 0.25);
    addBox(lib, root, stone, 7.4, 0.07, 2.78, 0.28, 0.18, 0.22, 0.2);
    addBox(lib, root, stone, 6.95, 0.07, 2.7, 0.22, 0.12, 0.18, 0.2);

    return root;
  },
};
