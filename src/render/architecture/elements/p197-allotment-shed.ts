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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p197-allotment-shed',
  name: 'Allotment shed',
  place: 'East Berlin',
  footprint: { w: 4.6, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const soil = lib.standard('dirt', { tint: '#4a3a2c', roughness: 0.97 });
    const board = lib.standard('planks', { tint: '#7a7874', roughness: 0.9 });
    const boardDark = lib.standard('planks', { tint: '#5a5854', roughness: 0.92 });
    const felt = lib.color('#1c1a18', { roughness: 0.96 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c9d4d0',
      roughness: 0.15,
      metalness: 0.04,
      transparent: true,
      opacity: 0.45,
    }));
    const iron = lib.color('#2a2c2e', { roughness: 0.4, metalness: 0.65 });
    const can = lib.color('#3d6a48', { roughness: 0.45, metalness: 0.35 });
    const leaf = lib.standard('foliage', { tint: '#4a6a32', roughness: 0.92 });

    addBox(lib, group, soil, 0.1, 0, 0.1, 4.35, 0.05, 3.55, 1);
    addBox(lib, group, leaf, 0.25, 0.05, 0.3, 0.8, 0.08, 2.6, 0.4);
    addBox(lib, group, board, 1.15, 0.05, 0.7, 0.08, 1.85, 2.15, 0.5);
    addBox(lib, group, boardDark, 3.05, 0.05, 0.7, 0.08, 1.85, 2.15, 0.5);
    addBox(lib, group, board, 1.23, 0.05, 2.75, 1.82, 1.85, 0.08, 0.5);
    addBox(lib, group, board, 1.23, 0.85, 0.62, 0.55, 1.05, 0.06, 0.4);
    addBox(lib, group, boardDark, 2.35, 0.05, 0.62, 0.7, 1.85, 0.06, 0.4);
    addBox(lib, group, felt, 1.05, 1.88, 0.58, 2.15, 0.08, 2.35, 0.6);
    addBox(lib, group, felt, 1.2, 1.96, 0.75, 1.85, 0.04, 2.05, 0.5);

    addBox(lib, group, glass, 1.38, 1.15, 0.58, 0.32, 0.38, 0.02, 0.2);
    addBox(lib, group, boardDark, 1.32, 1.1, 0.6, 0.04, 0.48, 0.03, 0.1);
    addBox(lib, group, boardDark, 1.66, 1.1, 0.6, 0.04, 0.48, 0.03, 0.1);
    addBox(lib, group, iron, 1.95, 0.95, 0.58, 0.06, 0.1, 0.04, 0.1);
    addBox(lib, group, can, 0.45, 0.05, 2.85, 0.16, 0.28, 0.16, 0.15);
    addBox(lib, group, can, 0.62, 0.18, 2.7, 0.28, 0.04, 0.04, 0.1);
    const spout = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.03, 0.22, 6)), can);
    spout.position.set(0.55, 0.22, 2.78);
    spout.rotation.z = 0.9;
    group.add(spout);

    return group;
  },
};
