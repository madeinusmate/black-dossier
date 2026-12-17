import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p237-nullah-grate',
  name: 'Nullah grate',
  place: 'Hong Kong harbour',
  footprint: { w: 6.6, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#626864', roughness: 0.94 });
    const wet = lib.standard('concrete', { tint: '#3e4744', roughness: 0.7, metalness: 0.08 });
    const iron = lib.color('#5a534c', { roughness: 0.46, metalness: 0.72 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.8, metalness: 0.32 });
    const bag = lib.color('#d7d3c4', { roughness: 0.9 });
    const leaf = lib.color('#6a7a48', { roughness: 0.85 });
    const bottle = lib.color('#2f6a62', { roughness: 0.35, metalness: 0.15 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a3a34',
      roughness: 0.18,
      metalness: 0.2,
      transparent: true,
      opacity: 0.9,
    }));

    const pad = new THREE.Mesh(lib.track(worldUvPlane(6.3, 4.3, 0.9)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(3.3, 0.008, 2.3);
    group.add(pad);

    addBox(lib, group, water, 0.9, 0, 1.15, 4.85, 0.22, 2.35, 0.8);
    addBox(lib, group, concrete, 0.35, 0, 0.25, 5.9, 0.62, 0.85, 0.6);
    addBox(lib, group, concrete, 0.35, 0, 3.55, 5.9, 0.62, 0.8, 0.6);
    addBox(lib, group, wet, 0.5, 0.62, 0.35, 2.2, 0.02, 0.6, 0.3);
    addBox(lib, group, concrete, 0.4, 0, 1.05, 0.45, 0.58, 2.5, 0.4);
    addBox(lib, group, concrete, 5.55, 0, 1.05, 0.55, 0.58, 2.5, 0.4);

    for (let i = 0; i < 15; i++) {
      const mat = i % 4 === 0 ? rust : iron;
      addBox(lib, group, mat, 1.05, 0.5, 1.22 + i * 0.148, 4.15, 0.07, 0.045, 0.2);
    }
    addBox(lib, group, iron, 1.15, 0.44, 1.18, 0.1, 0.1, 2.28, 0.25);
    addBox(lib, group, iron, 2.95, 0.44, 1.18, 0.12, 0.12, 2.28, 0.25);
    addBox(lib, group, rust, 4.75, 0.44, 1.18, 0.1, 0.1, 2.28, 0.25);
    addBox(lib, group, iron, 0.78, 0.52, 1.15, 0.28, 0.1, 2.4, 0.25);

    for (let i = 0; i < 5; i++) {
      const knuckle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 8)), iron);
      knuckle.rotation.z = Math.PI / 2;
      knuckle.position.set(0.9, 0.6, 1.4 + i * 0.48);
      group.add(knuckle);
    }

    addBox(lib, group, bag, 1.15, 0.57, 1.7, 0.34, 0.06, 0.22, 0.15);
    addBox(lib, group, bag, 1.35, 0.6, 2.15, 0.22, 0.08, 0.28, 0.12);
    addBox(lib, group, leaf, 1.55, 0.57, 2.7, 0.18, 0.025, 0.1, 0.08);
    addBox(lib, group, leaf, 1.9, 0.57, 1.95, 0.14, 0.02, 0.12, 0.08);
    addBox(lib, group, bottle, 1.7, 0.57, 3.05, 0.07, 0.07, 0.2, 0.08);
    addBox(lib, group, rust, 2.15, 0.57, 2.4, 0.16, 0.04, 0.16, 0.1);

    return group;
  },
};
