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
  tile = 0.8,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p379-tank-ditch',
  name: 'Tank ditch',
  place: 'Bornholmer',
  footprint: { w: 14.2, d: 11.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const grass = lib.standard('grass', { tint: '#5d7038', roughness: 0.96 });
    const earth = lib.standard('dirt', { tint: '#6a543c', roughness: 0.98 });
    const cut = lib.standard('dirt', { tint: '#4a3c2e', roughness: 0.99 });
    const bottom = lib.color('#1c2218', { roughness: 0.72, metalness: 0.06 });
    const wet = lib.track(new THREE.MeshStandardMaterial({
      color: '#141c16',
      roughness: 0.4,
      metalness: 0.08,
    }));
    const concrete = lib.standard('concrete', { tint: '#8d8982', roughness: 0.94 });
    const chip = lib.standard('concrete', { tint: '#6e6a64', roughness: 0.96 });

    addBox(lib, group, earth, 0.12, 0, 0.28, 2.55, 1.5, 10.6, 1.2);
    addBox(lib, group, grass, 0.12, 1.5, 0.28, 2.55, 0.1, 10.6, 0.9);

    addBox(lib, group, concrete, 2.18, 1.6, 0.4, 0.55, 0.14, 4.15, 0.45);
    addBox(lib, group, concrete, 2.18, 1.6, 5.15, 0.55, 0.14, 5.45, 0.45);
    addBox(lib, group, chip, 2.48, 1.6, 4.58, 0.32, 0.1, 0.48, 0.3);

    addBox(lib, group, cut, 2.62, 0.05, 0.38, 0.12, 1.5, 10.4, 0.7);
    addBox(lib, group, earth, 2.74, 0, 0.35, 0.32, 1.16, 10.5, 0.8);
    addBox(lib, group, earth, 3.06, 0, 0.35, 0.28, 0.72, 10.5, 0.8);
    addBox(lib, group, earth, 3.34, 0, 0.35, 0.26, 0.34, 10.5, 0.8);

    addBox(lib, group, bottom, 3.6, 0, 0.35, 4.9, 0.1, 10.5, 1);
    addBox(lib, group, wet, 4.35, 0.1, 1.3, 3.2, 0.035, 8.5, 1.2);
    addBox(lib, group, concrete, 3.78, 0.1, 4.7, 0.42, 0.12, 0.48, 0.3);

    addBox(lib, group, earth, 8.5, 0, 0.35, 0.5, 0.32, 10.5, 0.8);
    addBox(lib, group, earth, 9.0, 0, 0.35, 0.5, 0.62, 10.5, 0.8);
    addBox(lib, group, earth, 9.5, 0, 0.35, 0.52, 0.95, 10.5, 0.8);
    addBox(lib, group, earth, 10.02, 0, 0.35, 0.5, 1.25, 10.5, 0.8);
    addBox(lib, group, earth, 10.52, 0, 0.35, 0.48, 1.48, 10.5, 0.8);

    addBox(lib, group, earth, 11.0, 0, 0.28, 2.95, 1.5, 10.6, 1.2);
    addBox(lib, group, grass, 11.0, 1.5, 0.28, 2.95, 0.1, 10.6, 0.9);

    addBox(lib, group, grass, 0.4, 1.6, 2.2, 0.35, 0.08, 0.7, 0.3);
    addBox(lib, group, grass, 12.2, 1.6, 7.4, 0.5, 0.07, 0.4, 0.3);

    return group;
  },
};
