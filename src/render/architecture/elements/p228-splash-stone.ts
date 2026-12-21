import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p228-splash-stone',
  name: 'Splash stone',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 2.6, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3c4448', { roughness: 0.4, metalness: 0.14 });
    const settWet = lib.color('#1e282e', { roughness: 0.14, metalness: 0.26 });
    const brick = lib.color('#7a4034', { roughness: 0.88 });
    const mortar = lib.color('#8a8176', { roughness: 0.95 });
    const zinc = lib.color('#d2d8dc', { roughness: 0.26, metalness: 0.78 });
    const zincDark = lib.color('#8e969c', { roughness: 0.38, metalness: 0.62 });
    const granite = lib.color('#8e8a84', { roughness: 0.7 });
    const graniteDark = lib.color('#5e5a54', { roughness: 0.62 });
    const moss = lib.color('#3e6a38', { roughness: 0.96 });
    const mossDark = lib.color('#2c4e28', { roughness: 0.97 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4; j++) {
        const mat = (i + j) % 2 === 0 ? sett : settWet;
        box(mat, 0.08 + i * 0.48, 0, 0.08 + j * 0.55, 0.44, 0.06, 0.5);
      }
    }
    box(brick, 0.16, 0.06, 1.58, 2.26, 2.15, 0.46);
    for (let i = 0; i < 6; i++) box(mortar, 0.16, 0.32 + i * 0.3, 1.56, 2.26, 0.02, 0.03);
    box(zinc, 1.12, 0.28, 1.4, 0.1, 1.82, 0.11);
    box(zincDark, 1.08, 1.55, 1.46, 0.18, 0.04, 0.16);
    box(zincDark, 1.08, 0.85, 1.46, 0.18, 0.035, 0.14);
    box(zinc, 1.04, 0.14, 1.12, 0.26, 0.1, 0.32);
    box(zincDark, 1.1, 0.22, 1.18, 0.14, 0.08, 0.12);
    box(granite, 0.7, 0.06, 0.58, 0.98, 0.07, 0.78);
    box(graniteDark, 0.82, 0.12, 0.7, 0.42, 0.015, 0.28);
    box(settWet, 0.62, 0.06, 0.5, 1.15, 0.012, 0.95);
    box(moss, 0.72, 0.13, 0.6, 0.22, 0.03, 0.16);
    box(mossDark, 1.4, 0.13, 1.05, 0.2, 0.025, 0.22);
    box(moss, 0.95, 0.13, 1.18, 0.28, 0.02, 0.12);
    box(moss, 0.4, 0.06, 0.85, 0.16, 0.02, 0.1);
    box(mossDark, 1.7, 0.06, 0.72, 0.14, 0.02, 0.12);

    return group;
  },
};
