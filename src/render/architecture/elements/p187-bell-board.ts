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
  tile = 0.5,
): void => {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p187-bell-board',
  name: 'Bell board',
  place: 'East Berlin',
  footprint: { w: 3.6, d: 1.05 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#cbbda8', roughness: 0.96 });
    const plasterWorn = lib.standard('plaster', { tint: '#8d8274', roughness: 0.98 });
    const door = lib.color('#241f1c', { roughness: 0.88 });
    const doorChip = lib.color('#6b5e50', { roughness: 0.9 });
    const board = lib.standard('planks', { tint: '#6a5340', roughness: 0.88 });
    const boardBare = lib.standard('planks', { tint: '#8a7058', roughness: 0.9 });
    const brass = lib.color('#b08a3e', { roughness: 0.32, metalness: 0.72 });
    const brassDark = lib.color('#7a6230', { roughness: 0.4, metalness: 0.64 });
    const cloth = lib.color('#8d3a3a', { roughness: 0.92 });
    const scraps = [
      lib.color('#efe6d4', { roughness: 0.9 }),
      lib.color('#d8c7a4', { roughness: 0.92 }),
      lib.color('#c9c2b4', { roughness: 0.94 }),
      lib.color('#e7d3a8', { roughness: 0.9 }),
      lib.color('#f4efe4', { roughness: 0.88 }),
      lib.color('#b7c0c4', { roughness: 0.9 }),
      lib.color('#e4d2b0', { roughness: 0.93 }),
      lib.color('#ddd4c6', { roughness: 0.91 }),
    ];
    const ink = lib.color('#1c1a18', { roughness: 0.8 });

    addBox(lib, group, plaster, 0.08, 0, 0.08, 3.4, 2.75, 0.34, 1.2);
    addBox(lib, group, plasterWorn, 0.2, 0, 0.4, 0.9, 0.55, 0.03, 0.4);
    addBox(lib, group, door, 0.22, 0.04, 0.4, 0.86, 2.18, 0.05, 0.5);
    addBox(lib, group, doorChip, 0.28, 0.08, 0.45, 0.22, 0.4, 0.02, 0.2);
    addBox(lib, group, doorChip, 0.7, 1.15, 0.45, 0.28, 0.16, 0.02, 0.2);
    addBox(lib, group, ink, 0.58, 1.05, 0.46, 0.06, 0.1, 0.03, 0.15);
    addBox(lib, group, boardBare, 1.22, 1.18, 0.4, 2.15, 1.15, 0.045, 0.6);
    addBox(lib, group, board, 1.28, 1.24, 0.44, 2.02, 1.02, 0.04, 0.55);
    addBox(lib, group, plasterWorn, 1.3, 1.22, 0.48, 0.35, 0.12, 0.01, 0.2);

    const bellGeo = lib.track(new THREE.SphereGeometry(0.055, 8, 6));
    const widths = [0.16, 0.22, 0.11, 0.19, 0.14, 0.24, 0.12, 0.18];
    const heights = [0.07, 0.1, 0.06, 0.12, 0.08, 0.09, 0.13, 0.07];
    for (let i = 0; i < 8; i++) {
      const x = 1.4 + i * 0.24;
      const y = 1.78 + (i % 3 === 0 ? 0.06 : i % 3 === 1 ? -0.04 : 0);
      const bell = new THREE.Mesh(bellGeo, i % 2 === 0 ? brass : brassDark);
      bell.position.set(x, y, 0.58);
      bell.scale.set(1, 1.15, 1);
      group.add(bell);
      addBox(lib, group, ink, x - 0.01, y - 0.07, 0.5, 0.02, 0.08, 0.02, 0.1);
      const plate = scraps[i] ?? scraps[0]!;
      const pw = widths[i] ?? 0.14;
      const ph = heights[i] ?? 0.08;
      addBox(lib, group, plate, x - pw / 2, y - 0.22 - (i % 2) * 0.04, 0.49, pw, ph, 0.012, 0.15);
      addBox(lib, group, ink, x - pw / 2 + 0.02, y - 0.19 - (i % 2) * 0.04, 0.505, pw * 0.55, 0.012, 0.008, 0.1);
    }

    addBox(lib, group, cloth, 1.84, 1.22, 0.56, 0.045, 0.32, 0.02, 0.15);
    addBox(lib, group, cloth, 1.83, 1.18, 0.55, 0.07, 0.05, 0.035, 0.12);
    addBox(lib, group, brass, 1.36, 2.22, 0.48, 1.9, 0.035, 0.03, 0.2);

    finishWall(group, lib, 'sandstone', 0.08, 0.08, 3.4, 2.75, 0.34);
    return group;
  },
};
