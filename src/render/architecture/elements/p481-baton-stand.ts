import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p481-baton-stand',
  name: 'Baton stand',
  place: 'Moscow parade',
  footprint: { w: 5.6, d: 3.6 },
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

    const road = lib.color('#3e4044', { roughness: 0.94 });
    const seam = lib.color('#2e3034', { roughness: 0.96 });
    const concrete = lib.color('#c4c0b6', { roughness: 0.86 });
    const concreteDark = lib.color('#a8a49a', { roughness: 0.9 });
    const line = lib.color('#f3f3ee', { roughness: 0.6 });
    const cable = lib.color('#1a1a1a', { roughness: 0.7, metalness: 0.15 });
    const cover = lib.color('#8a8e92', { roughness: 0.45, metalness: 0.4 });

    add(road, 0, 0, 0, 5.6, 0.06, 3.6);
    add(seam, 0, 0.06, 1.15, 5.6, 0.008, 0.03);
    add(line, 0.12, 0.06, 1.82, 1.75, 0.014, 0.11);
    add(line, 3.55, 0.06, 1.82, 1.85, 0.014, 0.11);

    add(concrete, 2.15, 0.06, 1.42, 1.05, 0.14, 0.95);
    add(concrete, 2.35, 0.06, 2.28, 0.65, 0.14, 0.3);
    add(concrete, 2.35, 0.06, 1.16, 0.65, 0.14, 0.3);
    add(concrete, 3.1, 0.06, 1.6, 0.32, 0.14, 0.58);
    add(concrete, 1.9, 0.06, 1.6, 0.32, 0.14, 0.58);
    add(concreteDark, 2.95, 0.07, 2.12, 0.28, 0.12, 0.28);
    add(concreteDark, 2.12, 0.07, 2.12, 0.28, 0.12, 0.28);
    add(concreteDark, 2.95, 0.07, 1.32, 0.28, 0.12, 0.28);
    add(concreteDark, 2.12, 0.07, 1.32, 0.28, 0.12, 0.28);
    add(concrete, 2.4, 0.2, 1.68, 0.55, 0.025, 0.45);

    add(cover, 3.28, 0.2, 1.82, 0.16, 0.03, 0.12);
    add(cable, 3.4, 0.06, 1.86, 1.95, 0.03, 0.035);
    add(cable, 5.28, 0.06, 1.86, 0.03, 0.03, 0.55);
    add(cable, 4.6, 0.07, 1.8, 0.12, 0.025, 0.08);

    return group;
  },
};
