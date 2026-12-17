import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p480-parade-kerb',
  name: 'Parade kerb',
  place: 'Moscow parade',
  footprint: { w: 8.8, d: 2.7 },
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

    const walk = lib.color('#b7b2a8', { roughness: 0.9 });
    const walkDark = lib.color('#9c978e', { roughness: 0.92 });
    const road = lib.color('#3a3c3e', { roughness: 0.94 });
    const tar = lib.color('#2a2c2e', { roughness: 0.96 });
    const granite = lib.color('#8e9296', { roughness: 0.72, metalness: 0.08 });
    const graniteDark = lib.color('#6e7378', { roughness: 0.78, metalness: 0.06 });
    const joint = lib.color('#4a4c4e', { roughness: 0.9 });
    const white = lib.color('#f4f6f2', { roughness: 0.55 });
    const drip = lib.color('#e7ece4', { roughness: 0.62 });

    add(walk, 0, 0, 0, 8.8, 0.1, 0.7);
    add(walkDark, 0, 0.1, 0.34, 8.8, 0.008, 0.012);
    add(road, 0, 0, 0.92, 8.8, 0.08, 1.75);
    add(tar, 4.2, 0.08, 0.95, 0.04, 0.008, 1.68);

    const blocks = [0.18, 3.02, 5.86];
    for (let i = 0; i < blocks.length; i += 1) {
      const x = blocks[i] ?? 0;
      add(i === 1 ? graniteDark : granite, x, 0.08, 0.66, 2.72, 0.18, 0.28);
      add(granite, x + 0.08, 0.26, 0.7, 2.56, 0.025, 0.2);
    }
    add(joint, 2.9, 0.08, 0.66, 0.12, 0.16, 0.28);
    add(joint, 5.74, 0.08, 0.66, 0.12, 0.16, 0.28);

    add(white, 0.3, 0.28, 0.74, 8.15, 0.016, 0.1);
    add(white, 6.35, 0.27, 0.82, 0.1, 0.02, 0.16);
    add(drip, 6.37, 0.12, 0.9, 0.055, 0.16, 0.08);
    add(drip, 6.34, 0.08, 0.96, 0.12, 0.02, 0.22);
    add(white, 6.4, 0.08, 1.16, 0.05, 0.012, 0.16);

    return group;
  },
};
