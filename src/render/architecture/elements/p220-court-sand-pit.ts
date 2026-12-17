import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p220-court-sand-pit',
  name: 'Court sand pit',
  place: 'East Berlin',
  footprint: { w: 4.2, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3c4348', { roughness: 0.4, metalness: 0.14 });
    const settWet = lib.color('#2a3338', { roughness: 0.22, metalness: 0.2 });
    const board = lib.color('#7e8386', { roughness: 0.78, metalness: 0.08 });
    const boardDark = lib.color('#5c6164', { roughness: 0.84 });
    const sand = lib.color('#e6d4ae', { roughness: 0.94 });
    const damp = lib.color('#c4b08a', { roughness: 0.88 });
    const puddle = lib.color('#1a2830', { roughness: 0.1, metalness: 0.3 });
    const water = lib.color('#102028', { roughness: 0.06, metalness: 0.42 });
    const zinc = lib.color('#d0d6da', { roughness: 0.28, metalness: 0.76 });
    const zincDark = lib.color('#8e969c', { roughness: 0.4, metalness: 0.62 });
    const coal = lib.color('#141210', { roughness: 0.5, metalness: 0.2 });
    const grip = lib.color('#6a5340', { roughness: 0.86 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 4.08, 0.06, 4.08);
    box(settWet, 0.4, 0.06, 0.35, 0.9, 0.012, 0.35);
    box(settWet, 3.1, 0.06, 3.35, 0.7, 0.012, 0.4);

    const o = 0.58;
    const len = 3.04;
    const t = 0.08;
    box(board, o, 0.06, o, len, 0.3, t);
    box(board, o, 0.06, o + len - t, len, 0.3, t);
    box(board, o, 0.06, o + t, t, 0.3, len - t * 2);
    box(board, o + len - t, 0.06, o + t, t, 0.3, len - t * 2);
    box(boardDark, o, 0.32, o, len, 0.035, t);
    box(boardDark, o, 0.32, o + len - t, len, 0.035, t);
    box(boardDark, o - 0.02, 0.06, o - 0.02, 0.06, 0.34, 0.06);
    box(boardDark, o + len - 0.04, 0.06, o - 0.02, 0.06, 0.34, 0.06);
    box(boardDark, o - 0.02, 0.06, o + len - 0.04, 0.06, 0.34, 0.06);
    box(boardDark, o + len - 0.04, 0.06, o + len - 0.04, 0.06, 0.34, 0.06);
    box(zincDark, o + 0.4, 0.18, o - 0.01, 0.03, 0.03, 0.02);
    box(zincDark, o + 2.4, 0.18, o - 0.01, 0.03, 0.03, 0.02);
    box(zincDark, o + len - 0.01, 0.18, o + 0.8, 0.02, 0.03, 0.03);

    box(sand, o + t + 0.02, 0.06, o + t + 0.02, len - t * 2 - 0.04, 0.12, len - t * 2 - 0.04);
    box(damp, 1.35, 0.175, 1.45, 0.95, 0.02, 0.7);
    box(puddle, 1.55, 0.19, 1.62, 0.62, 0.018, 0.42);
    box(water, 1.68, 0.2, 1.74, 0.28, 0.015, 0.16);

    box(zinc, 2.72, 0.18, 0.95, 0.32, 0.24, 0.28);
    box(zincDark, 2.69, 0.4, 0.92, 0.38, 0.028, 0.34);
    box(coal, 2.78, 0.36, 1.01, 0.2, 0.03, 0.16);
    box(zincDark, 2.74, 0.42, 0.97, 0.025, 0.14, 0.025);
    box(zincDark, 3.0, 0.42, 0.97, 0.025, 0.14, 0.025);
    box(zincDark, 2.74, 0.54, 0.97, 0.285, 0.022, 0.025);

    box(grip, 1.15, 0.18, 2.28, 0.07, 0.028, 0.4);
    box(zinc, 1.05, 0.185, 2.62, 0.26, 0.02, 0.16);
    box(zincDark, 1.12, 0.2, 2.58, 0.12, 0.035, 0.05);

    return group;
  },
};
