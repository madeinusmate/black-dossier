import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p229-wet-groove',
  name: 'Wet groove',
  place: 'East Berlin',
  footprint: { w: 5.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#4a504e', { roughness: 0.55, metalness: 0.1 });
    const settWet = lib.color('#2a3338', { roughness: 0.22, metalness: 0.2 });
    const zinc = lib.color('#b7c0c4', { roughness: 0.32, metalness: 0.7 });
    const coal = lib.color('#141210', { roughness: 0.4, metalness: 0.35 });
    const water = lib.color('#0c1418', { roughness: 0.06, metalness: 0.42 });
    const oil = lib.color('#1a140c', { roughness: 0.12, metalness: 0.28 });
    const oilSheen = lib.color('#24302a', { roughness: 0.08, metalness: 0.32 });
    const paper = lib.color('#efeae2', { roughness: 0.7 });
    const tip = lib.color('#c45a28', { roughness: 0.55 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    for (let i = 0; i < 11; i++) {
      for (let j = 0; j < 4; j++) {
        if (j === 1) continue;
        const mat = (i + j) % 2 === 0 ? sett : settWet;
        box(mat, 0.08 + i * 0.48, 0, 0.08 + j * 0.62, 0.44, 0.07, 0.54);
      }
    }
    box(zinc, 0.1, 0.05, 0.78, 5.15, 0.07, 0.1);
    box(zinc, 0.1, 0.05, 1.08, 5.15, 0.07, 0.1);
    box(coal, 0.12, 0.04, 0.88, 5.1, 0.045, 0.2);
    box(water, 1.15, 0.085, 0.93, 2.55, 0.02, 0.1);
    box(water, 1.4, 0.1, 0.96, 1.1, 0.012, 0.045);
    box(oil, 3.35, 0.07, 1.38, 0.62, 0.015, 0.34);
    box(oilSheen, 3.5, 0.082, 1.48, 0.28, 0.012, 0.16);
    box(paper, 2.15, 0.07, 1.24, 0.08, 0.02, 0.02);
    box(tip, 2.22, 0.07, 1.24, 0.025, 0.02, 0.02);
    box(settWet, 0.2, 0.07, 1.22, 0.7, 0.012, 0.08);

    return group;
  },
};
