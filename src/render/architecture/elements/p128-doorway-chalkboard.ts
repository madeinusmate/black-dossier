import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 1.9;
const D = 0.85;

export const element: ArchitectureElement = {
  id: 'p128-doorway-chalkboard',
  name: 'Doorway chalkboard',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const lime = lib.color('#efe4cc', { roughness: 0.92 });
    const timber = lib.color('#8a5a32', { roughness: 0.86 });
    const timberDark = lib.color('#5c3a22', { roughness: 0.9 });
    const timberPale = lib.color('#a86c3e', { roughness: 0.84 });
    const gap = lib.color('#3a2818', { roughness: 0.95 });
    const iron = lib.color('#6e7276', { roughness: 0.45, metalness: 0.6 });
    const board = lib.color('#16181a', { roughness: 0.7 });
    const chalk = lib.color('#f4f1e8', { roughness: 0.88 });
    const chalkDim = lib.color('#d5d0c4', { roughness: 0.9 });
    const step = lib.color('#c8bba6', { roughness: 0.94 });
    const nail = lib.color('#c5c8cc', { roughness: 0.35, metalness: 0.75 });
    const twine = lib.color('#c2b48a', { roughness: 0.9 });

    box(step, 0.15, 0, 0.08, 1.6, 0.06, 0.7);
    box(lime, 0.08, 0, 0.22, 0.16, 2.25, 0.42);
    box(lime, 1.66, 0, 0.22, 0.16, 2.25, 0.42);
    box(lime, 0.24, 2.12, 0.22, 1.42, 0.16, 0.42);

    const doorX = 0.32;
    const doorZ = 0.34;
    const doorW = 1.26;
    const doorH = 2.05;
    const plankW = 0.29;
    const tones = [timber, timberPale, timber, timberDark];
    for (let i = 0; i < 4; i += 1) {
      box(tones[i] ?? timber, doorX + i * (plankW + 0.016), 0.06, doorZ, plankW, doorH, 0.045);
      if (i < 3) box(gap, doorX + (i + 1) * plankW + i * 0.016, 0.06, doorZ + 0.01, 0.016, doorH, 0.03);
    }
    box(timberDark, doorX, 0.06, doorZ - 0.02, doorW, 0.08, 0.07);
    box(timberDark, doorX, 1.98, doorZ - 0.02, doorW, 0.1, 0.07);

    box(iron, doorX + 0.02, 0.4, doorZ - 0.015, 0.05, 0.16, 0.02);
    box(iron, doorX + 0.02, 1.45, doorZ - 0.015, 0.05, 0.16, 0.02);
    box(iron, doorX + doorW - 0.14, 1.05, doorZ + 0.04, 0.08, 0.04, 0.03);

    const boardX = 0.62;
    const boardY = 1.22;
    const boardZ = doorZ + 0.045;
    box(board, boardX, boardY, boardZ, 0.62, 0.46, 0.02);
    box(timberDark, boardX - 0.02, boardY - 0.02, boardZ - 0.008, 0.66, 0.5, 0.012);

    const cy = boardY + 0.04;
    const cz = boardZ + 0.02;
    box(chalk, boardX + 0.06, cy + 0.3, cz, 0.18, 0.02, 0.008);
    box(chalk, boardX + 0.06, cy + 0.24, cz, 0.28, 0.018, 0.008);
    box(chalk, boardX + 0.06, cy + 0.18, cz, 0.12, 0.018, 0.008);
    box(chalkDim, boardX + 0.06, cy + 0.12, cz, 0.22, 0.016, 0.008);
    box(chalk, boardX + 0.38, cy + 0.28, cz, 0.05, 0.05, 0.008);
    box(chalk, boardX + 0.46, cy + 0.28, cz, 0.05, 0.05, 0.008);
    box(chalkDim, boardX + 0.38, cy + 0.2, cz, 0.05, 0.05, 0.008);
    box(chalk, boardX + 0.46, cy + 0.2, cz, 0.05, 0.05, 0.008);

    const digit = (n: number, x: number, y: number) => {
      const s = 0.016;
      const h = 0.008;
      const map: Record<number, Array<[number, number, number, number]>> = {
        4: [
          [0, 0.04, s, 0.05],
          [0, 0.04, 0.07, s],
          [0.054, 0, s, 0.09],
        ],
        7: [
          [0, 0.074, 0.07, s],
          [0.054, 0, s, 0.09],
        ],
      };
      (map[n] ?? []).forEach(([ox, oy, w, dh]) => {
        box(chalk, x + ox, y + oy, cz, w, dh, h);
      });
    };
    digit(4, boardX + 0.1, cy);
    digit(7, boardX + 0.28, cy);

    box(nail, boardX + 0.29, boardY + 0.48, boardZ + 0.01, 0.02, 0.02, 0.025);
    box(twine, boardX + 0.292, boardY + 0.16, boardZ + 0.02, 0.012, 0.32, 0.012);
    box(twine, boardX + 0.292, boardY + 0.08, boardZ + 0.02, 0.012, 0.08, 0.012);
    box(twine, boardX + 0.27, boardY + 0.05, boardZ + 0.02, 0.05, 0.012, 0.012);
    box(twine, boardX + 0.27, boardY + 0.05, boardZ + 0.02, 0.012, 0.04, 0.012);
    box(twine, boardX + 0.308, boardY + 0.05, boardZ + 0.02, 0.012, 0.04, 0.012);

    return group;
  },
};
