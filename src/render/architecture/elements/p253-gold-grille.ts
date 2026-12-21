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
  if (w < 0.006 || h < 0.006 || d < 0.006) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p253-gold-grille',
  name: 'Gold grille',
  place: 'Hong Kong harbour',
  front: '-z',
  footprint: { w: 3.6, d: 2.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#555c58', roughness: 0.5, metalness: 0.06 });
    const plaster = lib.standard('plaster', { tint: '#c8c0b2', roughness: 0.9 });
    const red = lib.color('#8f1e28', { roughness: 0.55 });
    const redDeep = lib.color('#5c121c', { roughness: 0.6 });
    const gold = lib.color('#e0c15a', { roughness: 0.28, metalness: 0.72 });
    const goldDark = lib.color('#8a6a32', { roughness: 0.35, metalness: 0.7 });
    const zinc = lib.color('#aeb6b2', { roughness: 0.34, metalness: 0.64 });
    const glow = lib.color('#ffb07a', { roughness: 0.45, emissive: '#ff7a3c', emissiveIntensity: 0.85 });
    const bulb = lib.color('#fff1c8', { roughness: 0.2, emissive: '#ffd28a', emissiveIntensity: 1.1 });

    addBox(lib, group, concrete, 0, 0, 0.15, 3.6, 0.05, 2.5, 0.5);
    addBox(lib, group, plaster, 0, 0, 0, 0.42, 3.05, 0.2, 0.5);
    addBox(lib, group, plaster, 3.18, 0, 0, 0.42, 3.05, 0.2, 0.5);
    addBox(lib, group, plaster, 0.42, 2.48, 0, 2.76, 0.57, 0.2, 0.45);
    addBox(lib, group, plaster, 0.42, 0, 0, 2.76, 0.08, 0.2, 0.3);
    addBox(lib, group, red, 0.48, 0.08, 0.35, 0.1, 2.28, 1.9, 0.4);
    addBox(lib, group, red, 3.05, 0.05, 0.35, 0.12, 2.3, 2.05, 0.45);
    addBox(lib, group, redDeep, 0.55, 0.08, 2.25, 2.5, 2.15, 0.1, 0.4);
    addBox(lib, group, glow, 0.7, 0.7, 2.2, 2.2, 1.3, 0.04, 0.3);
    addBox(lib, group, glow, 0.65, 2.15, 0.55, 2.3, 0.06, 1.5, 0.25);
    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.08, 8, 6)), bulb);
    lamp.position.set(1.8, 2.05, 1.3);
    group.add(lamp);
    for (let s = 0; s < 3; s++) {
      addBox(lib, group, zinc, 0.7, 0.55 + s * 0.55, 0.7, 2.2, 0.04, 0.28, 0.15);
      for (let b = 0; b < 4; b++) addBox(lib, group, gold, 0.85 + b * 0.5, 0.59 + s * 0.55, 0.78, 0.1, 0.22, 0.1, 0.1);
    }

    addBox(lib, group, goldDark, 0.42, 2.38, 0.16, 2.75, 0.06, 0.08, 0.1);
    addBox(lib, group, goldDark, 0.42, 0.05, 0.16, 2.75, 0.05, 0.08, 0.1);
    for (let i = 0; i < 32; i++) {
      addBox(lib, group, gold, 0.5 + i * 0.072, 0.1, 0.22, 0.012, 2.28, 0.012, 0.08);
    }
    for (let i = 0; i < 8; i++) {
      addBox(lib, group, gold, 2.86 + (i % 2) * 0.016, 0.1, 0.26 + i * 0.028, 0.016, 2.28, 0.02, 0.08);
    }
    addBox(lib, group, goldDark, 0.46, 1.2, 0.18, 2.46, 0.045, 0.05, 0.1);
    addBox(lib, group, zinc, 2.35, 1.02, 0.16, 0.1, 0.16, 0.06, 0.08);
    const shackle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.008, 5, 8)), zinc);
    shackle.position.set(2.4, 1.16, 0.2);
    group.add(shackle);

    addBox(lib, group, red, 0.7, 2.55, 0.02, 2.2, 0.38, 0.06, 0.2);
    addBox(lib, group, gold, 0.9, 2.68, 0.0, 1.8, 0.06, 0.03, 0.08);
    addBox(lib, group, gold, 1.05, 2.8, 0.0, 0.35, 0.08, 0.03, 0.08);
    addBox(lib, group, gold, 1.6, 2.78, 0.0, 0.7, 0.07, 0.03, 0.08);

    return group;
  },
};
