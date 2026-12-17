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
  id: 'p264-ferry-chain',
  name: 'Ferry chain',
  place: 'Hong Kong harbour',
  footprint: { w: 7.5, d: 3.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const deck = lib.standard('planks', { tint: '#8a7352', roughness: 0.9 });
    const worn = lib.standard('planks', { tint: '#5e5142', roughness: 0.94 });
    const pale = lib.standard('planks', { tint: '#c2ad8c', roughness: 0.86 });
    const white = lib.color('#e4e2da', { roughness: 0.62 });
    const scuff = lib.color('#b7b3a8', { roughness: 0.8 });
    const iron = lib.color('#16181a', { roughness: 0.38, metalness: 0.72 });
    const rust = lib.color('#b85a2e', { roughness: 0.74, metalness: 0.4 });
    const salt = lib.color('#e6e2d6', { roughness: 0.9 });
    const hemp = lib.color('#a88450', { roughness: 0.95 });

    for (let i = 0; i < 11; i++) {
      const mat = i % 4 === 0 ? worn : i % 5 === 0 ? pale : deck;
      const short = i === 6;
      addBox(lib, group, mat, short ? 0.4 : 0.18, 0.02, 0.18 + i * 0.3, short ? 6.2 : 7.1, 0.12, 0.26, 0.6);
    }
    addBox(lib, group, worn, 2.1, 0.14, 0.9, 2.8, 0.02, 1.5, 0.5);
    addBox(lib, group, salt, 4.6, 0.14, 1.4, 0.7, 0.025, 0.35, 0.2);

    addBox(lib, group, white, 1.02, 0.14, 1.52, 0.14, 1.02, 0.14, 0.2);
    addBox(lib, group, white, 5.82, 0.14, 1.52, 0.14, 1.02, 0.14, 0.2);
    addBox(lib, group, scuff, 1.0, 1.12, 1.5, 0.18, 0.05, 0.18, 0.15);
    addBox(lib, group, scuff, 5.8, 1.12, 1.5, 0.18, 0.05, 0.18, 0.15);
    addBox(lib, group, rust, 1.04, 0.14, 1.54, 0.1, 0.08, 0.1, 0.1);
    addBox(lib, group, rust, 5.84, 0.14, 1.54, 0.1, 0.12, 0.1, 0.1);
    addBox(lib, group, iron, 1.14, 0.72, 1.64, 0.08, 0.08, 0.1, 0.1);
    addBox(lib, group, iron, 5.78, 0.72, 1.64, 0.1, 0.08, 0.1, 0.1);

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.05, 0.018, 6, 8)), iron);
      link.position.set(1.28 + t * 4.45, 0.78 - Math.sin(t * Math.PI) * 0.22, 1.72);
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }
    addBox(lib, group, rust, 3.2, 0.52, 1.66, 0.14, 0.05, 0.08, 0.1);
    addBox(lib, group, hemp, 4.15, 0.58, 1.68, 0.08, 0.04, 0.05, 0.1);

    addBox(lib, group, white, 1.28, 0.2, 1.02, 0.05, 0.92, 0.05, 0.15);
    addBox(lib, group, white, 2.22, 0.2, 1.02, 0.05, 0.92, 0.05, 0.15);
    addBox(lib, group, white, 1.28, 1.05, 1.02, 0.99, 0.045, 0.045, 0.15);
    addBox(lib, group, white, 1.28, 0.58, 1.02, 0.99, 0.04, 0.04, 0.15);
    addBox(lib, group, white, 1.28, 0.2, 1.02, 0.99, 0.045, 0.045, 0.15);
    addBox(lib, group, iron, 1.22, 0.55, 1.5, 0.04, 0.28, 0.04, 0.1);
    addBox(lib, group, iron, 1.22, 0.95, 1.5, 0.04, 0.16, 0.04, 0.1);
    addBox(lib, group, rust, 2.18, 0.62, 0.98, 0.08, 0.08, 0.06, 0.1);

    return group;
  },
};
