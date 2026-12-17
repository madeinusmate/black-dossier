import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p209-root-lifted-setts',
  name: 'Root-lifted setts',
  place: 'East Berlin',
  footprint: { w: 6.4, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const settA = lib.standard('cobble', { tint: '#b0aba2', roughness: 0.94 });
    const settB = lib.standard('rock', { tint: '#7d7972', roughness: 0.95 });
    const gap = lib.color('#1c1a18', { roughness: 1 });
    const bark = lib.standard('planks', { tint: '#4a3828', roughness: 0.94 });
    const root = lib.color('#3a2c22', { roughness: 0.96 });

    const flat = lib.track(worldUvBox(0.32, 0.06, 0.2, 0.3));
    for (let x = 0.15; x < 6.1; x += 0.36) {
      for (let z = 0.2; z < 3.3; z += 0.24) {
        const along = x > 0.8 && x < 4.9 && z > 1.15 && z < 1.85;
        if (along) continue;
        const mesh = new THREE.Mesh(flat, (x + z) % 0.5 < 0.24 ? settA : settB);
        mesh.position.set(x + 0.16, 0.05, z + 0.1);
        group.add(mesh);
      }
    }

    addBox(lib, group, gap, 0.9, 0.01, 1.25, 3.9, 0.04, 0.45, 0.3);
    addBox(lib, group, root, 1.0, 0.04, 1.38, 3.6, 0.08, 0.16, 0.25);

    for (let i = 0; i < 10; i++) {
      const lift = 0.08 + (i < 5 ? i : 9 - i) * 0.06;
      const stone = new THREE.Mesh(lib.track(worldUvBox(0.34, 0.07, 0.22, 0.25)), i % 2 === 0 ? settA : settB);
      stone.position.set(1.15 + i * 0.36, 0.12 + lift, 1.48);
      stone.rotation.z = (i - 4.5) * 0.08;
      group.add(stone);
      const other = new THREE.Mesh(lib.track(worldUvBox(0.3, 0.06, 0.18, 0.25)), settB);
      other.position.set(1.2 + i * 0.35, 0.1 + lift * 0.7, 1.22);
      other.rotation.x = 0.35 + (i % 3) * 0.08;
      group.add(other);
    }

    const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.36, 2.4, 8)), bark);
    trunk.position.set(5.15, 1.25, 1.7);
    group.add(trunk);
    addBox(lib, group, root, 4.55, 0.06, 1.45, 0.7, 0.14, 0.28, 0.2);
    addBox(lib, group, gap, 4.7, 0.02, 1.3, 0.4, 0.03, 0.22, 0.15);

    return group;
  },
};
