import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p492-pigeon-spikes',
  name: 'Pigeon spikes',
  place: 'Moscow parade',
  footprint: { w: 7.8, d: 3.2 },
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

    const plaster = lib.color('#c4bfb2', { roughness: 0.88 });
    const stain = lib.color('#a39886', { roughness: 0.9 });
    const stone = lib.color('#a39e92', { roughness: 0.8 });
    const stoneDark = lib.color('#7d7870', { roughness: 0.86 });
    const steel = lib.color('#b7bcc2', { roughness: 0.28, metalness: 0.82 });
    const rust = lib.color('#8a6248', { roughness: 0.55, metalness: 0.4 });
    const white = lib.color('#f6f3ec', { roughness: 0.72 });
    const cream = lib.color('#e4dfd2', { roughness: 0.8 });
    const moss = lib.color('#3e5340', { roughness: 0.95 });
    const tar = lib.color('#3a3c3a', { roughness: 0.94 });

    addBox(group, plaster, 0.28, 0, 1.02, 7.25, 1.7, 0.9);
    addBox(group, stain, 1.6, 0.35, 0.96, 0.9, 0.85, 0.06);
    addBox(group, stain, 4.4, 0.2, 0.96, 0.4, 1.15, 0.06);
    addBox(group, stone, 0.16, 1.48, 0.46, 7.48, 0.16, 1.2);
    addBox(group, stoneDark, 0.16, 1.46, 0.46, 7.48, 0.03, 0.08);
    addBox(group, tar, 0.4, 1.58, 1.85, 7.0, 0.08, 1.15);
    addBox(group, moss, 0.5, 1.44, 1.05, 6.8, 0.03, 0.08);

    const corbels = [0.7, 2.15, 3.6, 5.05, 6.45];
    for (const x of corbels) {
      addBox(group, stoneDark, x, 1.12, 0.62, 0.18, 0.36, 0.38);
    }

    for (let i = 0; i < 46; i += 1) {
      if (i % 17 === 8) continue;
      const x = 0.48 + i * 0.15;
      const broken = i % 13 === 4;
      const mat = broken ? rust : steel;
      const h = broken ? 0.045 : 0.07 + (i % 4) * 0.012;
      for (const z of [0.72, 0.98]) {
        const cone = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.008, h, 4)), mat);
        cone.position.set(x, 1.64 + h / 2, z);
        group.add(cone);
      }
    }

    const streaks: Array<[number, number, number, number, THREE.Material]> = [
      [1.15, 0.82, 0.16, 0.52, white],
      [1.85, 1.02, 0.28, 0.3, cream],
      [2.45, 0.68, 0.12, 0.68, white],
      [3.35, 0.9, 0.22, 0.4, cream],
      [4.15, 0.58, 0.14, 0.78, white],
      [4.9, 1.05, 0.32, 0.28, cream],
      [5.65, 0.72, 0.12, 0.58, white],
      [6.45, 0.88, 0.18, 0.46, cream],
      [2.95, 1.18, 0.36, 0.16, white],
    ];
    for (const [x, y, w, h, mat] of streaks) {
      addBox(group, mat, x, y, 0.94, w, h, 0.07);
    }
    addBox(group, white, 2.2, 1.64, 1.22, 0.22, 0.04, 0.16);
    addBox(group, cream, 4.55, 1.64, 1.28, 0.3, 0.035, 0.12);
    addBox(group, white, 6.1, 1.64, 1.18, 0.16, 0.03, 0.14);

    return group;
  },
};
