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
  tile = 0.7,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p192-static-tram',
  name: 'Static tram',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 10.2, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8f8b84', roughness: 0.97 });
    const cream = lib.color('#e6d7b4', { roughness: 0.55, metalness: 0.08 });
    const red = lib.color('#8e2c2a', { roughness: 0.5, metalness: 0.1 });
    const dark = lib.color('#1a1c1e', { roughness: 0.7 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#b7c8c6',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.35,
    }));
    const leaf = lib.color('#4e6a38', { roughness: 0.9 });
    const board = lib.color('#f4efe2', { roughness: 0.75 });
    const ink = lib.color('#1c1a18', { roughness: 0.7 });
    const rail = lib.color('#c5c8cc', { roughness: 0.26, metalness: 0.88 });
    const iron = lib.color('#2e3236', { roughness: 0.42, metalness: 0.7 });
    const pole = lib.color('#4a4038', { roughness: 0.7 });

    addBox(lib, group, sett, 0.15, 0, 0.2, 9.85, 0.07, 3.4, 1.1);
    addBox(lib, group, rail, 0.2, 0.07, 1.35, 9.75, 0.07, 0.08, 0.2);
    addBox(lib, group, rail, 0.2, 0.07, 2.45, 9.75, 0.07, 0.08, 0.2);

    addBox(lib, group, red, 1.15, 0.55, 0.85, 7.7, 0.55, 2.15, 1);
    addBox(lib, group, cream, 1.25, 1.08, 0.92, 7.5, 1.35, 2.0, 1);
    addBox(lib, group, cream, 1.55, 2.4, 1.05, 6.9, 0.22, 1.75, 0.8);
    addBox(lib, group, red, 1.2, 2.58, 0.98, 7.6, 0.12, 1.9, 0.6);
    addBox(lib, group, dark, 1.05, 0.42, 1.55, 0.22, 0.55, 0.75, 0.3);
    addBox(lib, group, dark, 8.75, 0.42, 1.55, 0.22, 0.55, 0.75, 0.3);

    const windowXs = [1.55, 2.85, 4.15, 5.45, 6.75];
    for (const x of windowXs) {
      addBox(lib, group, dark, x, 1.28, 0.88, 0.85, 0.85, 0.04, 0.3);
      if (x !== 4.15) addBox(lib, group, glass, x + 0.04, 1.34, 0.86, 0.76, 0.72, 0.025, 0.25);
    }
    addBox(lib, group, leaf, 4.28, 1.32, 0.84, 0.22, 0.08, 0.04, 0.15);
    addBox(lib, group, leaf, 4.55, 1.28, 0.82, 0.14, 0.05, 0.05, 0.1);

    addBox(lib, group, iron, 1.7, 0.28, 1.15, 0.08, 0.28, 1.55, 0.2);
    addBox(lib, group, iron, 7.9, 0.28, 1.15, 0.08, 0.28, 1.55, 0.2);
    const wheel = lib.track(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12));
    for (const x of [1.85, 2.7, 7.15, 8.0]) {
      for (const z of [1.22, 2.58]) {
        const mesh = new THREE.Mesh(wheel, iron);
        mesh.rotation.x = Math.PI / 2;
        mesh.position.set(x, 0.38, z);
        group.add(mesh);
      }
    }

    addBox(lib, group, pole, 2.4, 2.65, 1.7, 1.6, 0.06, 0.06, 0.2);
    addBox(lib, group, pole, 6.1, 2.65, 1.85, 1.4, 0.05, 0.05, 0.2);
    addBox(lib, group, board, 4.55, 2.15, 0.8, 0.7, 0.28, 0.04, 0.2);
    addBox(lib, group, ink, 4.68, 2.24, 0.78, 0.42, 0.08, 0.02, 0.1);
    addBox(lib, group, leaf, 1.2, 0.5, 1.7, 0.18, 0.04, 0.22, 0.15);
    addBox(lib, group, leaf, 1.35, 0.48, 1.95, 0.12, 0.03, 0.16, 0.1);
    addBox(lib, group, dark, 1.35, 0.55, 1.45, 0.55, 0.08, 0.95, 0.3);

    return group;
  },
};
