import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  tile = 0.4,
): void => {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p217-bakery-rail',
  name: 'Bakery rail',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.2, d: 1.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#e4d8c4', roughness: 0.94 });
    const frame = lib.standard('planks', { tint: '#4a3828', roughness: 0.86 });
    const tin = lib.color('#d8dde0', { roughness: 0.22, metalness: 0.82 });
    const crust = lib.color('#c48a48', { roughness: 0.78 });
    const flour = lib.color('#f4f0e6', { roughness: 0.95 });
    const paper = lib.color('#f7f3e6', { roughness: 0.8 });
    const ink = lib.color('#8a2a24', { roughness: 0.7 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#e8f0f0',
      roughness: 0.05,
      metalness: 0.02,
      transparent: true,
      opacity: 0.28,
    }));
    const steam = lib.track(new THREE.MeshStandardMaterial({
      color: '#f4f7f6',
      roughness: 0.2,
      metalness: 0,
      transparent: true,
      opacity: 0.35,
    }));
    const sett = lib.standard('cobble', { tint: '#8a8680', roughness: 0.97 });

    addBox(lib, group, sett, 0.08, 0, 0.05, 4.0, 0.05, 0.35, 0.5);
    addBox(lib, group, plaster, 0.1, 0, 0.7, 3.95, 3.1, 0.38, 1);
    addBox(lib, group, frame, 0.45, 0.85, 0.62, 3.2, 0.1, 0.12, 0.3);
    addBox(lib, group, frame, 0.45, 2.15, 0.62, 3.2, 0.1, 0.12, 0.3);
    addBox(lib, group, frame, 0.45, 0.85, 0.62, 0.1, 1.4, 0.12, 0.25);
    addBox(lib, group, frame, 3.55, 0.85, 0.62, 0.1, 1.4, 0.12, 0.25);
    addBox(lib, group, glass, 0.6, 1.0, 0.58, 2.9, 1.1, 0.03, 0.4);
    addBox(lib, group, steam, 1.3, 1.25, 0.55, 0.8, 0.45, 0.02, 0.2);
    addBox(lib, group, steam, 2.3, 1.55, 0.54, 0.55, 0.28, 0.015, 0.15);

    addBox(lib, group, tin, 0.75, 1.55, 0.48, 2.55, 0.035, 0.06, 0.15);
    const roll = lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 8));
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(roll, crust);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(0.95 + i * 0.3, 1.42, 0.5);
      group.add(mesh);
      addBox(lib, group, tin, 0.92 + i * 0.3, 1.48, 0.46, 0.015, 0.08, 0.015, 0.05);
    }
    addBox(lib, group, flour, 0.7, 0.9, 0.66, 0.45, 0.04, 0.08, 0.15);
    addBox(lib, group, flour, 2.6, 0.95, 0.64, 0.3, 0.03, 0.1, 0.1);
    addBox(lib, group, paper, 1.7, 2.35, 0.64, 0.7, 0.28, 0.02, 0.15);
    addBox(lib, group, ink, 1.82, 2.48, 0.62, 0.45, 0.05, 0.012, 0.08);

    finishWall(group, lib, 'sandstone', 0.1, 0.7, 3.95, 3.1, 0.38);
    return group;
  },
};
