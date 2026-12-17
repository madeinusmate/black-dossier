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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p164-skid-generator',
  name: 'Skid generator',
  place: 'Syria pump station',
  footprint: { w: 5.2, d: 3.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e3d1b0', roughness: 0.97 });
    const timber = lib.standard('planks', { tint: '#c4a882', roughness: 0.9 });
    const timberDark = lib.color('#8a6848', { roughness: 0.88 });
    const steel = lib.color('#7a7670', { roughness: 0.58, metalness: 0.55 });
    const steelDark = lib.color('#3a3834', { roughness: 0.7, metalness: 0.4 });
    const oil = lib.color('#161412', { roughness: 0.5, metalness: 0.08 });
    const canvas = lib.color('#b7a888', { roughness: 0.92 });
    const canvasShade = lib.color('#8f8468', { roughness: 0.9 });
    const canGreen = lib.color('#3e4a32', { roughness: 0.7, metalness: 0.16 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(5.0, 2.8, 1.4)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(2.6, 0.01, 1.45);
    group.add(ground);

    addBox(lib, group, timber, 0.35, 0.04, 0.82, 2.35, 0.16, 0.14, 0.7);
    addBox(lib, group, timber, 0.35, 0.04, 1.48, 2.35, 0.16, 0.14, 0.7);
    addBox(lib, group, timberDark, 0.5, 0.1, 0.82, 0.12, 0.1, 0.8, 0.3);
    addBox(lib, group, timberDark, 2.4, 0.1, 0.82, 0.14, 0.1, 0.8, 0.3);
    addBox(lib, group, timberDark, 1.35, 0.08, 0.88, 0.1, 0.08, 0.68, 0.25);

    addBox(lib, group, steel, 0.72, 0.22, 0.9, 1.4, 0.52, 0.62, 0.35);
    addBox(lib, group, steelDark, 0.88, 0.74, 1.0, 0.95, 0.14, 0.42, 0.25);
    addBox(lib, group, steel, 0.7, 0.32, 0.86, 0.04, 0.32, 0.7, 0.12);
    addBox(lib, group, steel, 0.78, 0.34, 0.86, 0.03, 0.28, 0.7, 0.1);
    addBox(lib, group, steel, 2.08, 0.48, 1.12, 0.22, 0.08, 0.08, 0.1);
    addBox(lib, group, oil, 0.9, 0.2, 1.05, 0.7, 0.03, 0.35, 0.2);
    addBox(lib, group, oil, 1.15, 0.02, 1.7, 0.85, 0.02, 0.45, 0.3);

    addBox(lib, group, canvas, 1.4, 0.88, 0.82, 0.78, 0.045, 0.82, 0.45);
    addBox(lib, group, canvasShade, 1.42, 0.38, 1.62, 0.72, 0.54, 0.045, 0.4);
    addBox(lib, group, canvas, 1.48, 0.02, 1.64, 0.66, 0.04, 0.85, 0.4);
    addBox(lib, group, canvasShade, 1.5, 0.04, 2.35, 0.4, 0.03, 0.28, 0.3);

    addBox(lib, group, canGreen, 2.85, 0, 1.0, 0.28, 0.4, 0.22, 0.2);
    addBox(lib, group, steel, 2.93, 0.4, 1.06, 0.08, 0.06, 0.08, 0.08);
    addBox(lib, group, steel, 2.95, 0.44, 1.08, 0.05, 0.04, 0.05, 0.06);

    addBox(lib, group, steelDark, 1.55, 0.4, 0.78, 0.12, 0.1, 0.1, 0.1);
    addBox(lib, group, oil, 1.62, 0.28, 0.7, 0.06, 0.16, 0.06, 0.08);
    addBox(lib, group, oil, 1.55, 0.12, 0.68, 0.55, 0.05, 0.06, 0.08);
    addBox(lib, group, oil, 2.05, 0.04, 0.78, 0.9, 0.045, 0.06, 0.08);
    addBox(lib, group, oil, 2.85, 0.03, 1.05, 0.7, 0.04, 0.055, 0.08);
    addBox(lib, group, oil, 3.45, 0.025, 1.35, 0.85, 0.04, 0.05, 0.08);
    addBox(lib, group, oil, 4.15, 0.02, 1.85, 0.75, 0.035, 0.05, 0.08);
    addBox(lib, group, steelDark, 4.82, 0.02, 1.95, 0.08, 0.04, 0.12, 0.08);

    return group;
  },
};
