import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p230-coal-chute-hood',
  name: 'Coal chute hood',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 2.8, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3c4448', { roughness: 0.42, metalness: 0.14 });
    const settWet = lib.color('#2a3338', { roughness: 0.2, metalness: 0.2 });
    const brick = lib.color('#734033', { roughness: 0.9 });
    const mortar = lib.color('#8a8174', { roughness: 0.95 });
    const iron = lib.color('#121214', { roughness: 0.4, metalness: 0.55 });
    const ironDark = lib.color('#0c0c0e', { roughness: 0.48, metalness: 0.42 });
    const zinc = lib.color('#c5ccd0', { roughness: 0.3, metalness: 0.74 });
    const coal = lib.color('#1a1816', { roughness: 0.85 });
    const step = lib.color('#6a6660', { roughness: 0.78 });
    const stepWorn = lib.color('#4e4a44', { roughness: 0.84 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 2.68, 0.06, 1.2);
    box(settWet, 0.4, 0.06, 0.35, 1.7, 0.012, 0.7);
    box(brick, 0.16, 0.06, 1.22, 2.46, 1.4, 0.52);
    for (let i = 0; i < 5; i++) box(mortar, 0.16, 0.28 + i * 0.24, 1.2, 2.46, 0.018, 0.03);
    box(step, 0.58, 0.06, 0.68, 0.3, 0.11, 0.46);
    box(step, 1.62, 0.06, 0.68, 0.3, 0.11, 0.46);
    box(stepWorn, 0.88, 0.06, 0.72, 0.74, 0.05, 0.4);
    box(ironDark, 0.9, 0.18, 1.14, 0.86, 0.78, 0.06);
    box(iron, 0.96, 0.24, 1.16, 0.74, 0.66, 0.04);
    box(coal, 0.98, 0.2, 1.12, 0.7, 0.06, 0.04);
    box(iron, 0.92, 0.28, 1.12, 0.04, 0.5, 0.05);
    box(iron, 1.7, 0.28, 1.12, 0.04, 0.5, 0.05);
    box(zinc, 1.58, 0.5, 1.1, 0.1, 0.035, 0.07);
    box(zinc, 1.61, 0.46, 1.08, 0.03, 0.1, 0.04);
    box(iron, 0.8, 0.96, 0.68, 1.08, 0.06, 0.52);
    box(iron, 0.88, 0.86, 0.5, 0.92, 0.05, 0.24);
    box(ironDark, 0.94, 0.78, 0.38, 0.8, 0.045, 0.16);
    box(iron, 0.8, 0.48, 0.66, 0.05, 0.5, 0.52);
    box(iron, 1.83, 0.48, 0.66, 0.05, 0.5, 0.52);
    box(coal, 0.7, 0.06, 0.55, 0.05, 0.03, 0.04);
    box(coal, 1.05, 0.11, 0.82, 0.04, 0.025, 0.035);
    box(coal, 1.35, 0.06, 0.48, 0.06, 0.02, 0.04);
    box(coal, 1.72, 0.11, 0.9, 0.035, 0.02, 0.03);
    box(coal, 0.95, 0.06, 0.32, 0.04, 0.02, 0.03);
    box(coal, 1.5, 0.06, 0.28, 0.05, 0.025, 0.04);
    box(coal, 2.05, 0.06, 0.6, 0.04, 0.02, 0.035);

    return group;
  },
};
