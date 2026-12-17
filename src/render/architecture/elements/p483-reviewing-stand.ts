import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p483-reviewing-stand',
  name: 'Reviewing stand',
  place: 'Moscow parade',
  footprint: { w: 6.6, d: 4.2 },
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

    const ground = lib.color('#6a624e', { roughness: 0.96 });
    const timber = lib.color('#6b4e36', { roughness: 0.86 });
    const timberDark = lib.color('#4a3424', { roughness: 0.88 });
    const roof = lib.color('#5c4030', { roughness: 0.84 });
    const seat = lib.color('#7a5a3c', { roughness: 0.8 });
    const rail = lib.color('#3e342c', { roughness: 0.7 });
    const cloth = lib.color('#a31818', { roughness: 0.82 });
    const clothDark = lib.color('#7a1010', { roughness: 0.86 });
    const mic = lib.color('#161616', { roughness: 0.4, metalness: 0.3 });
    const step = lib.color('#8d8478', { roughness: 0.9 });

    add(ground, 0, 0, 0, 6.6, 0.04, 4.2);
    add(timberDark, 0.85, 0.04, 1.35, 0.12, 1.9, 0.12);
    add(timberDark, 5.2, 0.04, 1.35, 0.12, 1.9, 0.12);
    add(timberDark, 0.85, 0.04, 3.15, 0.12, 1.9, 0.12);
    add(timberDark, 5.2, 0.04, 3.15, 0.12, 1.9, 0.12);
    for (let i = 0; i < 5; i += 1) {
      add(timber, 0.78 + i * 0.92, 0.58, 1.28, 0.84, 0.08, 2.05);
    }
    add(timberDark, 1.1, 0.32, 1.4, 0.1, 0.28, 1.85);
    add(timberDark, 2.6, 0.32, 1.4, 0.1, 0.28, 1.85);
    add(timberDark, 4.2, 0.32, 1.4, 0.1, 0.28, 1.85);

    for (let i = 0; i < 5; i += 1) {
      add(roof, 0.5 + i * 1.05, 1.9, 1.05, 0.98, 0.07, 2.45);
    }
    add(timberDark, 0.7, 1.84, 1.15, 4.85, 0.08, 0.1);
    add(timberDark, 0.7, 1.84, 3.25, 4.85, 0.08, 0.1);

    add(rail, 0.95, 1.12, 1.22, 4.35, 0.05, 0.05);
    add(rail, 1.05, 0.66, 1.2, 0.05, 0.48, 0.05);
    add(rail, 2.4, 0.66, 1.2, 0.05, 0.48, 0.05);
    add(rail, 3.8, 0.66, 1.2, 0.05, 0.48, 0.05);
    add(rail, 5.15, 0.66, 1.2, 0.05, 0.48, 0.05);

    const seats = [1.2, 2.65, 4.05];
    for (let i = 0; i < seats.length; i += 1) {
      const x = seats[i] ?? 0;
      add(seat, x, 0.66, 2.05, 0.08, 0.26, 0.08);
      add(seat, x + 0.4, 0.66, 2.05, 0.08, 0.26, 0.08);
      add(seat, x, 0.66, 2.45, 0.08, 0.26, 0.08);
      add(seat, x + 0.4, 0.66, 2.45, 0.08, 0.26, 0.08);
      add(seat, x, 0.9, 2.02, 0.5, 0.06, 0.5);
      add(seat, x + 0.02, 0.96, 2.46, 0.46, 0.4, 0.06);
      add(timberDark, x - 0.02, 0.9, 2.08, 0.04, 0.28, 0.4);
      add(timberDark, x + 0.48, 0.9, 2.08, 0.04, 0.28, 0.4);
    }

    add(cloth, 1.7, 0.46, 1.2, 1.55, 0.68, 0.05);
    add(clothDark, 1.85, 0.38, 1.14, 0.45, 0.42, 0.04);
    add(cloth, 3.15, 1.1, 1.2, 0.35, 0.1, 0.05);

    add(mic, 4.55, 1.17, 1.16, 0.04, 0.16, 0.04);
    add(mic, 4.5, 1.3, 0.95, 0.08, 0.07, 0.22);
    add(mic, 4.48, 1.28, 0.86, 0.1, 0.09, 0.1);
    add(mic, 4.56, 0.4, 1.22, 0.025, 0.74, 0.025);

    add(step, 5.15, 0.44, 1.9, 0.48, 0.22, 0.7);
    add(step, 5.5, 0.24, 1.85, 0.52, 0.2, 0.78);
    add(step, 5.9, 0.04, 1.8, 0.55, 0.2, 0.86);

    return group;
  },
};
