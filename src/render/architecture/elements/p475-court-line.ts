import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p475-court-line',
  name: 'Court line',
  place: 'Moscow parade',
  footprint: { w: 7.8, d: 3.2 },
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

    const court = lib.color('#6d5642', { roughness: 0.98 });
    const wall = lib.color('#cbbfaa', { roughness: 0.9 });
    const wallDark = lib.color('#b3a690', { roughness: 0.92 });
    const frame = lib.color('#ddd6c8', { roughness: 0.75 });
    const glass = lib.color('#9eb8c4', { roughness: 0.18, metalness: 0.12 });
    const line = lib.color('#d2d2cc', { roughness: 0.7 });
    const pulley = lib.color('#5c6368', { roughness: 0.4, metalness: 0.6 });
    const red = lib.color('#c4473c', { roughness: 0.88 });
    const cream = lib.color('#e4dcc8', { roughness: 0.9 });
    const blue = lib.color('#2f4f86', { roughness: 0.88 });
    const green = lib.color('#5f7a42', { roughness: 0.9 });
    const yellow = lib.color('#d2b15a', { roughness: 0.88 });

    add(court, 0, 0, 0, 7.8, 0.05, 3.2);
    add(wall, 0.12, 0, 0.28, 0.42, 1.15, 2.6);
    add(wall, 0.12, 2.2, 0.28, 0.42, 0.7, 2.6);
    add(wall, 0.12, 1.15, 0.28, 0.42, 1.05, 0.62);
    add(wall, 0.12, 1.15, 2.05, 0.42, 1.05, 0.83);
    add(wallDark, 0.08, 0, 0.22, 0.5, 0.1, 2.72);
    add(glass, 0.5, 1.22, 0.98, 0.03, 0.9, 0.98);
    add(frame, 0.5, 1.12, 0.9, 0.06, 0.08, 1.14);
    add(frame, 0.5, 2.1, 0.9, 0.06, 0.08, 1.14);
    add(frame, 0.5, 1.12, 0.9, 0.06, 1.06, 0.08);
    add(frame, 0.5, 1.12, 1.96, 0.06, 1.06, 0.08);

    add(wall, 7.22, 0, 0.28, 0.4, 2.9, 2.6);
    add(wallDark, 7.18, 0, 0.22, 0.48, 0.1, 2.72);

    add(pulley, 0.52, 2.02, 1.28, 0.08, 0.22, 0.08);
    add(pulley, 0.46, 2.1, 1.28, 0.2, 0.06, 0.08);
    add(pulley, 0.5, 2.06, 1.22, 0.12, 0.14, 0.05);
    add(pulley, 0.48, 2.16, 1.18, 0.08, 0.06, 0.28);

    add(line, 0.5, 2.16, 1.38, 2.5, 0.028, 0.028);
    add(line, 2.85, 2.1, 1.38, 2.3, 0.028, 0.028);
    add(line, 5.0, 2.16, 1.38, 2.35, 0.028, 0.028);
    add(pulley, 7.12, 2.08, 1.32, 0.12, 0.08, 0.1);

    const shirts: Array<[THREE.Material, number, number]> = [
      [red, 1.35, 0.78],
      [cream, 2.55, 0.66],
      [blue, 3.75, 0.84],
      [green, 4.95, 0.6],
      [yellow, 6.15, 0.72],
    ];
    for (let i = 0; i < shirts.length; i += 1) {
      const shirt = shirts[i];
      if (!shirt) continue;
      const [mat, x, h] = shirt;
      add(mat, x, 2.12 - h, 1.32, 0.48, h, 0.045);
      add(mat, x + 0.08, 2.08, 1.3, 0.32, 0.08, 0.06);
      add(line, x + 0.18, 2.14, 1.36, 0.08, 0.04, 0.05);
    }

    return group;
  },
};
