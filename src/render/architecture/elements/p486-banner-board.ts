import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p486-banner-board',
  name: 'Banner board',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 13.5, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();

    const addBox = (
      parent: THREE.Group,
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
      parent.add(mesh);
      return mesh;
    };

    const granite = lib.color('#7a756e', { roughness: 0.8 });
    const graniteDark = lib.color('#5e5a54', { roughness: 0.84 });
    const timber = lib.color('#6b4630', { roughness: 0.86 });
    const timberDark = lib.color('#4a3022', { roughness: 0.9 });
    const red = lib.color('#b11218', { roughness: 0.62 });
    const redDeep = lib.color('#7c1016', { roughness: 0.7 });
    const white = lib.color('#f4f1ea', { roughness: 0.68 });
    const bolt = lib.color('#8a9094', { roughness: 0.35, metalness: 0.7 });

    addBox(group, granite, 0, 0, 0, 13.5, 0.045, 3.6);
    for (let i = 0; i < 8; i += 1) {
      addBox(group, graniteDark, 0.4 + i * 1.6, 0.045, 0.35, 0.04, 0.008, 2.9);
    }

    addBox(group, timberDark, 0.42, 0.045, 1.18, 0.22, 3.9, 0.22);
    addBox(group, timberDark, 12.72, 0.045, 1.18, 0.22, 3.9, 0.22);
    addBox(group, timber, 0.5, 0.045, 2.35, 0.16, 3.15, 0.16);
    addBox(group, timber, 12.78, 0.045, 2.35, 0.16, 3.15, 0.16);
    addBox(group, timberDark, 0.48, 0.2, 1.38, 0.14, 0.1, 1.05);
    addBox(group, timberDark, 12.78, 0.2, 1.38, 0.14, 0.1, 1.05);
    addBox(group, timber, 0.64, 2.35, 1.22, 0.42, 0.12, 0.16);
    addBox(group, timber, 12.31, 2.35, 1.22, 0.42, 0.12, 0.16);
    addBox(group, bolt, 0.4, 0.045, 1.12, 0.26, 0.025, 0.34);
    addBox(group, bolt, 12.7, 0.045, 1.12, 0.26, 0.025, 0.34);

    addBox(group, redDeep, 1.2, 1.34, 1.34, 10.95, 2.32, 0.06);
    addBox(group, red, 1.18, 1.32, 1.28, 11.0, 2.38, 0.06);
    addBox(group, timber, 1.05, 1.18, 1.1, 0.16, 2.66, 0.22);
    addBox(group, timber, 12.15, 1.18, 1.1, 0.16, 2.66, 0.22);
    addBox(group, timberDark, 1.05, 3.68, 1.1, 11.26, 0.16, 0.22);
    addBox(group, timberDark, 1.05, 1.18, 1.1, 11.26, 0.16, 0.22);

    const boltSpots: Array<[number, number]> = [
      [1.08, 1.24],
      [1.08, 3.7],
      [12.18, 1.24],
      [12.18, 3.7],
    ];
    for (const [x, y] of boltSpots) {
      addBox(group, bolt, x, y, 1.06, 0.05, 0.05, 0.04);
    }

    addBox(group, white, 1.55, 1.5, 1.24, 9.85, 0.045, 0.04);
    addBox(group, white, 1.55, 3.38, 1.24, 9.85, 0.045, 0.04);

    const marks: Array<[number, number, number, number]> = [
      [1.62, 1.68, 0.16, 1.4],
      [1.8, 2.82, 0.46, 0.16],
      [2.28, 1.95, 0.15, 0.62],
      [2.72, 1.66, 0.18, 0.5],
      [2.72, 2.32, 0.18, 0.7],
      [3.02, 1.66, 0.38, 0.14],
      [3.7, 1.78, 0.14, 1.25],
      [3.86, 2.55, 0.4, 0.14],
      [4.55, 2.12, 0.52, 0.18],
      [4.72, 1.7, 0.16, 0.42],
      [5.4, 1.68, 0.18, 1.48],
      [5.72, 1.68, 0.2, 0.38],
      [5.7, 2.72, 0.48, 0.16],
      [6.5, 2.02, 0.16, 0.95],
      [6.68, 2.02, 0.36, 0.15],
      [6.9, 2.32, 0.15, 0.62],
      [7.42, 1.66, 0.55, 0.18],
      [7.55, 1.86, 0.15, 1.18],
      [8.28, 1.74, 0.17, 0.78],
      [8.28, 2.7, 0.17, 0.42],
      [8.52, 2.18, 0.32, 0.15],
      [9.12, 1.68, 0.15, 1.42],
      [9.4, 2.52, 0.42, 0.15],
      [9.42, 1.82, 0.28, 0.14],
      [10.12, 1.9, 0.16, 1.08],
      [10.4, 1.68, 0.16, 0.72],
      [10.28, 2.88, 0.46, 0.14],
      [11.02, 2.08, 0.5, 0.2],
      [11.12, 1.7, 0.14, 0.36],
    ];
    for (const [x, y, w, h] of marks) {
      addBox(group, white, x, y, 1.24, w, h, 0.04);
    }

    return group;
  },
};
