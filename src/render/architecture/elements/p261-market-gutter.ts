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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p261-market-gutter',
  name: 'Market gutter',
  place: 'Hong Kong harbour',
  footprint: { w: 7.2, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const tileA = lib.standard('concrete', { tint: '#8e928b', roughness: 0.9 });
    const tileB = lib.standard('concrete', { tint: '#6a706c', roughness: 0.84 });
    const wet = lib.standard('concrete', { tint: '#3c4643', roughness: 0.7 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.16,
    }));
    const iron = lib.color('#2a2c28', { roughness: 0.42, metalness: 0.62 });
    const rust = lib.color('#b85a2e', { roughness: 0.78, metalness: 0.35 });
    const hemp = lib.color('#b08a52', { roughness: 0.94 });
    const leaf = lib.standard('foliage', { tint: '#3f6a32', roughness: 0.9 });
    const paper = lib.color('#ddd4c2', { roughness: 0.88 });
    const wood = lib.standard('planks', { tint: '#7a6244', roughness: 0.9 });
    const fish = lib.color('#c5c8c2', { roughness: 0.45, metalness: 0.15 });

    addBox(lib, group, wet, 0.12, 0, 0.1, 6.9, 0.05, 4.15, 0.8);

    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 2; j++) {
        const beside = j === 1;
        addBox(
          lib,
          group,
          beside ? tileB : (i % 2 === 0 ? tileA : tileB),
          0.22 + i * 0.56,
          beside ? 0.05 : 0.07,
          0.16 + j * 0.52,
          0.5,
          beside ? 0.055 : 0.07,
          0.46,
          0.4,
        );
        addBox(
          lib,
          group,
          j === 0 ? tileB : tileA,
          0.22 + i * 0.56,
          0.07,
          2.48 + j * 0.52,
          0.5,
          0.07,
          0.46,
          0.4,
        );
      }
    }

    addBox(lib, group, wet, 0.18, 0.045, 1.28, 6.75, 0.06, 0.1, 0.3);
    addBox(lib, group, wet, 0.18, 0.045, 2.22, 6.75, 0.06, 0.1, 0.3);
    addBox(lib, group, wet, 0.2, 0.015, 1.4, 6.7, 0.04, 0.78, 0.5);
    addBox(lib, group, water, 0.28, 0.04, 1.5, 6.5, 0.04, 0.58, 0.6);

    for (let i = 0; i < 8; i++) {
      addBox(lib, group, i === 3 ? rust : iron, 5.05 + i * 0.14, 0.095, 1.36, 0.035, 0.03, 0.86, 0.12);
    }
    addBox(lib, group, iron, 5.0, 0.09, 1.52, 1.12, 0.025, 0.04, 0.12);
    addBox(lib, group, rust, 5.0, 0.09, 2.02, 1.12, 0.025, 0.04, 0.12);

    addBox(lib, group, leaf, 1.7, 0.075, 1.62, 0.24, 0.02, 0.12, 0.15);
    addBox(lib, group, paper, 2.85, 0.075, 1.8, 0.18, 0.02, 0.1, 0.12);
    addBox(lib, group, fish, 3.9, 0.08, 1.58, 0.16, 0.03, 0.06, 0.1);
    addBox(lib, group, hemp, 4.45, 0.075, 1.72, 0.22, 0.02, 0.03, 0.1);
    addBox(lib, group, leaf, 5.2, 0.105, 1.68, 0.16, 0.02, 0.1, 0.12);

    addBox(lib, group, wood, 0.3, 0.78, 0.18, 2.5, 0.05, 0.92, 0.5);
    addBox(lib, group, wood, 0.38, 0.08, 0.26, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 0.38, 0.08, 0.92, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 2.6, 0.08, 0.26, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 2.6, 0.08, 0.92, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, leaf, 0.55, 0.83, 0.35, 0.55, 0.1, 0.4, 0.25);
    addBox(lib, group, hemp, 1.55, 0.83, 0.42, 0.4, 0.18, 0.32, 0.25);

    addBox(lib, group, wood, 3.7, 0.78, 2.55, 2.7, 0.05, 0.95, 0.5);
    addBox(lib, group, wood, 3.8, 0.08, 2.64, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 3.8, 0.08, 3.3, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 6.2, 0.08, 2.64, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, wood, 6.2, 0.08, 3.3, 0.08, 0.7, 0.08, 0.2);
    addBox(lib, group, fish, 4.15, 0.83, 2.78, 0.75, 0.07, 0.42, 0.3);
    addBox(lib, group, paper, 5.35, 0.83, 2.85, 0.32, 0.02, 0.26, 0.2);

    return group;
  },
};
