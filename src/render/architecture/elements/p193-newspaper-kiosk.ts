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
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p193-newspaper-kiosk',
  name: 'Newspaper kiosk',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 3.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8e8a82', roughness: 0.97 });
    const green = lib.standard('planks', { tint: '#1e3a2c', roughness: 0.84 });
    const greenDark = lib.color('#14261c', { roughness: 0.8 });
    const paper = [
      lib.color('#f4efe4', { roughness: 0.88 }),
      lib.color('#e7dcc4', { roughness: 0.9 }),
      lib.color('#d8cfc0', { roughness: 0.9 }),
      lib.color('#f7f3ea', { roughness: 0.86 }),
      lib.color('#c9b89a', { roughness: 0.9 }),
    ];
    const red = lib.color('#9a2e2a', { roughness: 0.7 });
    const bulb = lib.color('#f3e2a8', { roughness: 0.3, emissive: '#e8c56a', emissiveIntensity: 0.6 });
    const matWet = lib.color('#3a4038', { roughness: 0.28, metalness: 0.05 });
    const stool = lib.standard('planks', { tint: '#6a5340', roughness: 0.88 });
    const iron = lib.color('#2a2e30', { roughness: 0.45, metalness: 0.6 });

    addBox(lib, group, sett, 0.08, 0, 0.08, 3.2, 0.06, 2.4, 0.8);
    addBox(lib, group, matWet, 0.85, 0.06, 0.15, 0.7, 0.02, 0.45, 0.3);

    addBox(lib, group, green, 0.7, 0.08, 0.7, 2.05, 1.85, 0.08, 0.5);
    addBox(lib, group, green, 0.7, 0.08, 1.85, 2.05, 1.85, 0.08, 0.5);
    addBox(lib, group, green, 0.7, 0.08, 0.78, 0.08, 1.85, 1.07, 0.5);
    addBox(lib, group, green, 2.67, 0.08, 0.78, 0.08, 1.85, 1.07, 0.5);
    addBox(lib, group, greenDark, 0.66, 1.88, 0.66, 2.16, 0.1, 1.32, 0.5);
    addBox(lib, group, green, 0.78, 1.12, 0.62, 0.7, 0.72, 0.06, 0.3);
    addBox(lib, group, green, 1.55, 1.35, 0.62, 1.05, 0.5, 0.06, 0.3);

    addBox(lib, group, greenDark, 0.85, 0.78, 0.42, 1.55, 0.06, 0.28, 0.25);
    addBox(lib, group, paper[0]!, 0.95, 0.84, 0.48, 0.42, 0.015, 0.22, 0.15);
    addBox(lib, group, paper[2]!, 1.45, 0.86, 0.52, 0.35, 0.02, 0.16, 0.12);

    const clip = paper;
    for (let i = 0; i < 5; i++) {
      const mat = clip[i] ?? paper[0]!;
      addBox(lib, group, mat, 0.82 + i * 0.22, 1.42, 0.58, 0.16, 0.38, 0.02, 0.15);
      addBox(lib, group, iron, 0.86 + i * 0.22, 1.76, 0.56, 0.08, 0.04, 0.03, 0.1);
    }
    addBox(lib, group, red, 0.84, 1.72, 0.55, 0.14, 0.06, 0.015, 0.1);
    addBox(lib, group, paper[3]!, 1.7, 1.22, 0.58, 0.55, 0.22, 0.015, 0.15);

    addBox(lib, group, stool, 1.85, 0.1, 1.15, 0.32, 0.04, 0.32, 0.2);
    addBox(lib, group, stool, 1.9, 0.14, 1.2, 0.05, 0.38, 0.05, 0.15);
    addBox(lib, group, stool, 2.08, 0.14, 1.2, 0.05, 0.38, 0.05, 0.15);
    addBox(lib, group, stool, 1.9, 0.14, 1.38, 0.05, 0.38, 0.05, 0.15);
    addBox(lib, group, stool, 2.08, 0.14, 1.38, 0.05, 0.38, 0.05, 0.15);

    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.06, 8, 6)), bulb);
    lamp.position.set(1.7, 1.78, 1.25);
    group.add(lamp);

    return group;
  },
};
