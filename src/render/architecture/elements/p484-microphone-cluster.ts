import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p484-microphone-cluster',
  name: 'Microphone cluster',
  place: 'Moscow parade',
  footprint: { w: 3.6, d: 1.7 },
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

    const ground = lib.color('#5e5a54', { roughness: 0.94 });
    const rail = lib.color('#4a4e52', { roughness: 0.42, metalness: 0.55 });
    const mic = lib.color('#161616', { roughness: 0.38, metalness: 0.32 });
    const grille = lib.color('#2c2c2c', { roughness: 0.55, metalness: 0.4 });
    const tape = lib.color('#8a7a62', { roughness: 0.9 });
    const cable = lib.color('#1a1a1a', { roughness: 0.72, metalness: 0.12 });

    add(ground, 0, 0, 0, 3.6, 0.04, 1.7);
    add(rail, 0.22, 0, 0.82, 0.08, 1.16, 0.08);
    add(rail, 3.28, 0, 0.82, 0.08, 1.16, 0.08);
    add(rail, 0.22, 1.12, 0.83, 3.14, 0.05, 0.06);
    add(rail, 0.28, 0, 0.78, 0.16, 0.04, 0.16);
    add(rail, 3.16, 0, 0.78, 0.16, 0.04, 0.16);

    const xs = [0.72, 1.62, 2.52];
    for (let i = 0; i < xs.length; i += 1) {
      const x = xs[i] ?? 0;
      add(rail, x, 1.17, 0.8, 0.12, 0.045, 0.09);
      add(mic, x + 0.04, 1.21, 0.82, 0.04, 0.12, 0.04);
      add(mic, x + 0.01, 1.3, 0.52, 0.08, 0.07, 0.34);
      add(grille, x, 1.28, 0.44, 0.1, 0.09, 0.12);
      add(tape, x - 0.005, 1.285, 0.66, 0.095, 0.085, 0.06);
      add(cable, x + 0.045, 1.08, 0.84, 0.02, 0.08, 0.02);
    }

    add(cable, 0.78, 1.07, 0.9, 2.15, 0.025, 0.028);
    add(tape, 1.55, 1.055, 0.88, 0.08, 0.045, 0.05);
    add(cable, 3.28, 0.12, 0.9, 0.028, 0.96, 0.028);
    add(cable, 3.28, 0.04, 0.9, 0.028, 0.028, 0.55);

    return group;
  },
};
