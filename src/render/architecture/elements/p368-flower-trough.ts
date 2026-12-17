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
  if (w < 0.004 || h < 0.004 || d < 0.004) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p368-flower-trough',
  name: 'Flower trough',
  place: 'Bornholmer',
  footprint: { w: 7.4, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const ground = lib.standard('concrete', { tint: '#7c7872', roughness: 0.96 });
    const concrete = lib.standard('concrete', { tint: '#b7b2a8', roughness: 0.92 });
    const aggregate = lib.standard('concrete', { tint: '#8a8680', roughness: 0.97 });
    const soil = lib.standard('dirt', { tint: '#3f3428', roughness: 1 });
    const stem = lib.color('#3d5a30', { roughness: 0.85 });
    const leaf = lib.color('#4f7038', { roughness: 0.8 });
    const red = lib.color('#c4564a', { roughness: 0.6 });
    const yellow = lib.color('#e2c15a', { roughness: 0.55 });
    const white = lib.color('#f3f0ea', { roughness: 0.5 });
    const pink = lib.color('#d4788a', { roughness: 0.58 });
    const paintRed = lib.color('#c42525', { roughness: 0.48 });
    const paintWhite = lib.color('#f4f1ea', { roughness: 0.48 });

    addBox(lib, group, ground, 0, 0, 0, 7.4, 0.04, 2.2, 0.6);

    const x0 = 0.42;
    const z0 = 0.5;
    const length = 6.45;
    const depth = 1.15;
    const wall = 0.11;
    addBox(lib, group, concrete, x0, 0.04, z0, length, 0.12, depth, 0.4);
    addBox(lib, group, concrete, x0, 0.16, z0 + depth - wall, length, 0.66, wall, 0.35);
    addBox(lib, group, concrete, x0 + length - wall, 0.16, z0, wall, 0.66, depth, 0.3);
    addBox(lib, group, concrete, x0, 0.16, z0 + 0.42, wall, 0.48, depth - 0.42, 0.3);
    addBox(lib, group, concrete, x0 + 0.72, 0.16, z0, length - 0.72, 0.66, wall, 0.35);
    addBox(lib, group, aggregate, x0 + 0.42, 0.16, z0, 0.28, 0.22, wall, 0.2);
    addBox(lib, group, soil, 0.9, 0.16, 0.7, 5.7, 0.38, 0.78, 0.35);

    const chunk = new THREE.Group();
    addBox(lib, chunk, concrete, 0, 0, 0, 0.22, 0.14, 0.16, 0.15);
    addBox(lib, chunk, aggregate, 0.04, 0.1, 0.02, 0.12, 0.05, 0.1, 0.1);
    chunk.position.set(0.12, 0.04, 0.28);
    chunk.rotation.y = 0.5;
    group.add(chunk);

    const flowers: Array<[number, number, number, THREE.Material]> = [
      [1.25, 0.95, 0.32, red],
      [2.15, 1.15, 0.22, yellow],
      [3.05, 0.9, 0.36, white],
      [4.0, 1.12, 0.18, pink],
      [4.9, 0.98, 0.28, red],
      [5.85, 1.08, 0.2, yellow],
    ];
    for (const [x, z, h, bloom] of flowers) {
      const plant = new THREE.Group();
      addBox(lib, plant, stem, 0, 0, 0, 0.012, h, 0.012, 0.08);
      addBox(lib, plant, leaf, -0.02, h * 0.45, 0, 0.06, 0.012, 0.02, 0.08);
      addBox(lib, plant, bloom, -0.02, h, -0.015, 0.05, 0.035, 0.04, 0.08);
      plant.position.set(x, 0.54, z);
      plant.rotation.z = (x % 0.5) - 0.2;
      group.add(plant);
    }

    const endX = x0 + length;
    for (let i = 0; i < 4; i++) {
      addBox(
        lib,
        group,
        i % 2 === 0 ? paintRed : paintWhite,
        endX,
        0.28 + i * 0.1,
        z0 + 0.28,
        0.015,
        0.1,
        0.55,
        0.1,
      );
    }

    return group;
  },
};
