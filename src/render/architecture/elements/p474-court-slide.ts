import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p474-court-slide',
  name: 'Court slide',
  place: 'Moscow parade',
  footprint: { w: 7.4, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const add = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const dirt = lib.color('#6a523c', { roughness: 0.98 });
    const grit = lib.color('#7a6248', { roughness: 0.97 });
    const sand = lib.color('#e0cd9a', { roughness: 0.94 });
    const sandDark = lib.color('#c4ae78', { roughness: 0.96 });
    const board = lib.color('#8a6a42', { roughness: 0.9 });
    const paint = lib.color('#3f738c', { roughness: 0.48, metalness: 0.28 });
    const chip = lib.color('#b7b3ac', { roughness: 0.62, metalness: 0.4 });
    const rust = lib.color('#8a4030', { roughness: 0.78, metalness: 0.22 });
    const steel = lib.color('#6a7076', { roughness: 0.45, metalness: 0.55 });
    const rail = lib.color('#4e565c', { roughness: 0.4, metalness: 0.58 });

    add(dirt, 0, 0, 0, 7.4, 0.05, 4.2);
    add(grit, 0.3, 0.05, 0.4, 2.4, 0.015, 3.2);
    add(sand, 4.65, 0.05, 0.85, 2.4, 0.1, 2.4);
    add(sandDark, 4.9, 0.14, 1.1, 1.9, 0.045, 1.9);
    add(board, 4.55, 0.05, 0.75, 2.6, 0.16, 0.08);
    add(board, 4.55, 0.05, 3.25, 2.6, 0.16, 0.08);
    add(board, 4.55, 0.05, 0.75, 0.08, 0.16, 2.58);
    add(board, 7.07, 0.05, 0.75, 0.08, 0.16, 2.58);

    add(paint, 0.48, 1.5, 1.32, 1.22, 0.08, 1.15);
    add(steel, 0.58, 0.05, 1.4, 0.08, 1.48, 0.08);
    add(steel, 0.62, 0.05, 2.28, 0.08, 1.48, 0.08);
    add(steel, 1.48, 0.05, 1.4, 0.08, 1.48, 0.08);
    add(steel, 1.52, 0.05, 2.28, 0.08, 1.48, 0.08);
    for (let i = 0; i < 5; i += 1) {
      add(steel, 0.62, 0.32 + i * 0.24, 1.48, 0.94, 0.04, 0.05);
      add(steel, 0.62, 0.32 + i * 0.24, 2.28, 0.98, 0.04, 0.05);
    }
    add(rail, 0.55, 1.95, 1.38, 1.1, 0.045, 0.045);
    add(rail, 0.55, 1.58, 1.36, 0.05, 0.4, 0.05);
    add(rail, 1.55, 1.58, 1.36, 0.05, 0.4, 0.05);
    add(rail, 0.55, 1.95, 2.4, 1.1, 0.045, 0.045);

    for (let i = 0; i < 8; i += 1) {
      const x = 1.62 + i * 0.44;
      const y = 1.36 - i * 0.15;
      add(paint, x, y, 1.48, 0.46, 0.055, 0.8);
      add(rail, x, y + 0.02, 1.36, 0.46, 0.1, 0.08);
      add(rail, x, y + 0.02, 2.28, 0.46, 0.1, 0.08);
    }
    add(chip, 2.15, 1.265, 1.7, 0.14, 0.012, 0.1);
    add(rust, 2.7, 1.115, 1.95, 0.16, 0.012, 0.12);
    add(chip, 3.48, 0.815, 1.62, 0.1, 0.012, 0.14);
    add(rust, 4.0, 0.665, 1.85, 0.16, 0.012, 0.09);
    add(chip, 4.78, 0.365, 1.7, 0.12, 0.012, 0.11);

    add(steel, 1.72, 0.05, 1.55, 0.07, 1.31, 0.07);
    add(steel, 1.72, 0.05, 2.12, 0.07, 1.31, 0.07);
    add(steel, 3.0, 0.05, 1.55, 0.07, 0.86, 0.07);
    add(steel, 3.0, 0.05, 2.12, 0.07, 0.86, 0.07);
    add(steel, 4.25, 0.05, 1.58, 0.07, 0.42, 0.07);
    add(steel, 4.25, 0.05, 2.1, 0.07, 0.42, 0.07);

    return group;
  },
};
