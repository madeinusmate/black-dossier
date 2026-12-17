import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p479-bronze-rail',
  name: 'Bronze rail',
  place: 'Moscow parade',
  footprint: { w: 6.0, d: 3.4 },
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

    const ground = lib.color('#6e6a62', { roughness: 0.94 });
    const stone = lib.color('#e7e1d4', { roughness: 0.78, metalness: 0.02 });
    const joint = lib.color('#cfc6b4', { roughness: 0.86 });
    const bronze = lib.color('#c48a45', { roughness: 0.2, metalness: 0.84 });
    const bronzeDark = lib.color('#8d6230', { roughness: 0.32, metalness: 0.72 });

    add(ground, 0, 0, 0, 6.0, 0.05, 3.4);
    for (let i = 0; i < 6; i += 1) {
      const x = 0.4 + i * 0.72;
      const y = 0.05 + i * 0.14;
      add(stone, x, y, 0.7, 0.74, 0.14, 1.9);
      add(joint, x, y + 0.12, 0.7, 0.03, 0.02, 1.9);
      add(stone, x - 0.03, y + 0.1, 0.68, 0.05, 0.035, 1.94);
    }
    add(stone, 4.7, 0.89, 0.7, 1.05, 0.14, 1.9);
    add(joint, 4.7, 1.0, 0.7, 1.05, 0.02, 0.04);

    add(bronzeDark, 0.48, 0.05, 0.84, 0.1, 1.08, 0.1);
    add(bronze, 0.5, 1.08, 0.86, 0.06, 0.08, 0.06);
    for (let i = 1; i < 6; i += 1) {
      const x = 0.55 + i * 0.72;
      const y = 0.19 + i * 0.14;
      add(bronzeDark, x, y, 0.86, 0.06, 0.86, 0.06);
      add(bronze, x - 0.01, y + 0.78, 0.9, 0.08, 0.04, 0.035);
    }
    for (let i = 0; i < 5; i += 1) {
      add(bronze, 0.55 + i * 0.72, 1.02 + i * 0.14, 0.87, 0.74, 0.05, 0.045);
    }
    add(bronzeDark, 5.4, 1.03, 0.82, 0.09, 0.92, 0.09);
    add(bronze, 4.15, 1.68, 0.87, 0.7, 0.05, 0.045);
    add(bronze, 4.8, 1.86, 0.87, 0.68, 0.05, 0.045);
    add(bronze, 0.52, 0.55, 0.9, 0.04, 0.04, 0.28);
    add(bronze, 5.42, 1.4, 0.88, 0.04, 0.04, 0.22);

    return group;
  },
};
