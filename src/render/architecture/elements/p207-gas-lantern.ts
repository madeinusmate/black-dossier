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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p207-gas-lantern',
  name: 'Gas lantern',
  place: 'East Berlin',
  footprint: { w: 2.4, d: 1.35 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c9bba6', roughness: 0.96 });
    const stain = lib.color('#3a342c', { roughness: 0.98 });
    const iron = lib.color('#1a1c1e', { roughness: 0.38, metalness: 0.74 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#9aa8a4',
      roughness: 0.22,
      metalness: 0.08,
      transparent: true,
      opacity: 0.45,
    }));
    const warm = lib.color('#e7c27a', { roughness: 0.35, emissive: '#e0a040', emissiveIntensity: 0.85 });
    const soot = lib.color('#2a241e', { roughness: 0.95 });

    addBox(lib, group, plaster, 0.08, 0, 0.08, 2.2, 3.4, 0.32, 1);
    addBox(lib, group, stain, 1.15, 2.15, 0.38, 0.55, 0.7, 0.03, 0.25);
    addBox(lib, group, soot, 1.28, 2.55, 0.4, 0.22, 0.28, 0.02, 0.15);

    addBox(lib, group, iron, 1.35, 2.05, 0.38, 0.08, 0.08, 0.72, 0.15);
    addBox(lib, group, iron, 1.32, 1.55, 0.95, 0.06, 0.52, 0.06, 0.12);
    addBox(lib, group, iron, 1.36, 1.95, 0.39, 0.06, 0.16, 0.42, 0.12);
    for (const x of [1.21, 1.48]) {
      for (const z of [0.81, 1.08]) addBox(lib, group, iron, x, 1.35, z, 0.03, 0.32, 0.03);
    }
    addBox(lib, group, glass, 1.22, 1.35, 0.82, 0.28, 0.32, 0.28, 0.2);
    addBox(lib, group, warm, 1.3, 1.48, 0.9, 0.12, 0.08, 0.12, 0.1);
    addBox(lib, group, iron, 1.18, 1.66, 0.78, 0.36, 0.04, 0.36, 0.15);
    addBox(lib, group, iron, 1.2, 1.32, 0.8, 0.32, 0.04, 0.32, 0.15);
    addBox(lib, group, iron, 0.55, 1.15, 0.4, 0.04, 1.15, 0.04, 0.1);
    addBox(lib, group, iron, 0.48, 2.22, 0.38, 0.16, 0.04, 0.08, 0.1);
    addBox(lib, group, iron, 0.48, 1.15, 0.38, 0.16, 0.04, 0.08, 0.1);

    finishWall(group, lib, 'sandstone', 0.08, 0.08, 2.2, 3.4, 0.32);
    return group;
  },
};
