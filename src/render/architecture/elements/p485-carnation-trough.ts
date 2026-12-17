import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p485-carnation-trough',
  name: 'Carnation trough',
  place: 'Moscow parade',
  footprint: { w: 10.4, d: 4.2 },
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

    const granite = lib.color('#6a6e68', { roughness: 0.78 });
    const damp = lib.color('#4a524e', { roughness: 0.34, metalness: 0.08 });
    const timber = lib.color('#6e4a32', { roughness: 0.86 });
    const timberDark = lib.color('#4a3122', { roughness: 0.9 });
    const cloth = lib.color('#a31822', { roughness: 0.8 });
    const clothDeep = lib.color('#7a1218', { roughness: 0.84 });
    const wood = lib.color('#8a5c3c', { roughness: 0.82 });
    const iron = lib.color('#5c6368', { roughness: 0.42, metalness: 0.62 });
    const soil = lib.color('#2a221c', { roughness: 1 });
    const leaf = lib.color('#2f6a34', { roughness: 0.9 });
    const leafDark = lib.color('#1c4a28', { roughness: 0.92 });
    const reds = [
      lib.color('#d01218', { roughness: 0.72 }),
      lib.color('#a80e14', { roughness: 0.76 }),
      lib.color('#e24b46', { roughness: 0.68 }),
      lib.color('#8e161c', { roughness: 0.78 }),
    ];
    const pale = lib.color('#f3e4e2', { roughness: 0.7 });

    addBox(group, granite, 0, 0, 0, 10.4, 0.05, 4.2);
    addBox(group, damp, 0.25, 0.05, 0.12, 9.7, 0.012, 1.35);

    const postX = [1.4, 3.55, 6.15, 8.55];
    const postZ = [1.85, 3.55];
    for (const x of postX) {
      for (const z of postZ) {
        addBox(group, timberDark, x, 0.05, z, 0.14, 0.78, 0.14);
      }
    }

    for (let i = 0; i < 6; i += 1) {
      const plank = i % 2 === 0 ? timber : timberDark;
      addBox(group, plank, 1.15, 0.83, 1.58 + i * 0.38, 8.15, 0.07, 0.34);
    }

    addBox(group, cloth, 0.9, 0.1, 1.36, 8.55, 0.95, 0.1);
    for (let i = 0; i < 8; i += 1) {
      addBox(group, i % 2 === 0 ? clothDeep : cloth, 1.15 + i * 1.02, 0.12, 1.3, 0.16, 0.88, 0.05);
    }
    addBox(group, clothDeep, 0.9, 0.1, 1.46, 0.12, 0.95, 2.35);
    addBox(group, clothDeep, 9.33, 0.1, 1.46, 0.12, 0.95, 2.35);

    addBox(group, wood, 1.2, 0.58, 0.78, 7.95, 0.07, 0.52);
    addBox(group, timberDark, 1.12, 0.65, 0.7, 8.12, 0.24, 0.07);
    addBox(group, timber, 1.12, 0.65, 1.24, 8.12, 0.28, 0.08);
    addBox(group, timberDark, 1.12, 0.65, 0.7, 0.08, 0.28, 0.62);
    addBox(group, timberDark, 9.16, 0.65, 0.7, 0.08, 0.28, 0.62);
    addBox(group, soil, 1.28, 0.65, 0.84, 7.78, 0.07, 0.34);
    for (const x of [2.4, 5.15, 7.7]) {
      addBox(group, iron, x, 0.62, 0.68, 0.04, 0.32, 0.66);
    }

    for (let i = 0; i < 22; i += 1) {
      const x = 1.4 + i * 0.35;
      const z = 0.9 + (i % 3) * 0.08;
      const h = 0.16 + (i % 5) * 0.035;
      const bloom = i % 11 === 0 ? pale : (reds[i % 4] ?? pale);
      addBox(group, bloom, x, 0.74, z, 0.12, h, 0.11);
      addBox(group, reds[(i + 1) % 4] ?? pale, x + 0.05, 0.78, z + 0.06, 0.09, h * 0.75, 0.09);
      addBox(group, i % 2 === 0 ? leaf : leafDark, x + 0.02, 0.7, 0.72, 0.1, 0.08, 0.16);
      addBox(group, leafDark, x + 0.08, 0.72, z + 0.02, 0.04, h * 0.55, 0.04);
    }

    const petalX = [1.8, 3.1, 4.6, 6.4, 8.2];
    for (let i = 0; i < petalX.length; i += 1) {
      addBox(group, reds[i % 4] ?? pale, petalX[i] ?? 0, 0.062, 0.28 + (i % 2) * 0.18, 0.07, 0.015, 0.05);
    }

    addBox(group, timber, 9.5, 0.78, 2.15, 0.32, 0.08, 1.15);
    addBox(group, timberDark, 9.78, 0.42, 2.15, 0.28, 0.08, 1.15);
    addBox(group, timber, 10.02, 0.1, 2.15, 0.26, 0.08, 1.15);
    addBox(group, timberDark, 9.48, 0.08, 2.12, 0.8, 0.78, 0.07);
    addBox(group, timberDark, 9.48, 0.08, 3.26, 0.8, 0.78, 0.07);

    return group;
  },
};
