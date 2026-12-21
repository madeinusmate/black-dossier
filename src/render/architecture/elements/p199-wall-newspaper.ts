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
  id: 'p199-wall-newspaper',
  name: 'Wall newspaper',
  place: 'East Berlin',
  footprint: { w: 3.4, d: 0.55 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#cbbda8', roughness: 0.96 });
    const paste = lib.color('#e6dcc4', { roughness: 0.95 });
    const news = lib.color('#efe8d8', { roughness: 0.9 });
    const old = lib.color('#c8b89a', { roughness: 0.94 });
    const older = lib.color('#a89880', { roughness: 0.96 });
    const mast = lib.color('#9a2420', { roughness: 0.75 });
    const fresh = lib.color('#f7f4ec', { roughness: 0.82 });
    const ink = lib.color('#1c1a18', { roughness: 0.8 });

    addBox(lib, group, plaster, 0.08, 0, 0.04, 3.2, 2.9, 0.28, 1);
    addBox(lib, group, paste, 0.45, 0.7, 0.3, 2.4, 1.7, 0.015, 0.4);
    addBox(lib, group, older, 0.4, 0.62, 0.31, 1.15, 0.85, 0.012, 0.3);
    addBox(lib, group, older, 1.7, 1.55, 0.31, 0.9, 0.55, 0.01, 0.25);
    addBox(lib, group, old, 0.7, 0.85, 0.325, 1.6, 1.15, 0.012, 0.35);
    addBox(lib, group, old, 1.85, 0.75, 0.33, 0.7, 0.4, 0.01, 0.2);
    addBox(lib, group, news, 0.85, 1.05, 0.34, 1.35, 0.95, 0.012, 0.3);
    addBox(lib, group, mast, 0.9, 1.82, 0.355, 1.15, 0.1, 0.01, 0.15);
    addBox(lib, group, ink, 0.95, 1.45, 0.36, 0.9, 0.025, 0.008, 0.1);
    addBox(lib, group, ink, 0.95, 1.35, 0.36, 0.7, 0.018, 0.008, 0.1);
    addBox(lib, group, ink, 0.95, 1.22, 0.36, 1.0, 0.018, 0.008, 0.1);
    addBox(lib, group, fresh, 1.55, 1.15, 0.37, 0.95, 0.72, 0.012, 0.25);
    addBox(lib, group, mast, 1.62, 1.72, 0.385, 0.7, 0.07, 0.008, 0.1);
    addBox(lib, group, ink, 1.65, 1.4, 0.39, 0.6, 0.02, 0.006, 0.08);
    addBox(lib, group, older, 0.55, 2.05, 0.32, 0.45, 0.18, 0.01, 0.15);
    addBox(lib, group, news, 2.15, 1.95, 0.345, 0.35, 0.28, 0.01, 0.12);
    addBox(lib, group, paste, 1.2, 0.78, 0.35, 0.4, 0.12, 0.008, 0.1);

    finishWall(group, lib, 'sandstone', 0.08, 0.04, 3.2, 2.9, 0.28);
    return group;
  },
};
