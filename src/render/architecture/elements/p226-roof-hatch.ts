import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p226-roof-hatch',
  name: 'Roof hatch',
  place: 'East Berlin',
  footprint: { w: 3.6, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4046', { roughness: 0.36, metalness: 0.16 });
    const tile = lib.color('#7a4034', { roughness: 0.86 });
    const tileDark = lib.color('#5c3028', { roughness: 0.9 });
    const tar = lib.color('#12100e', { roughness: 0.48, metalness: 0.14 });
    const timber = lib.color('#5a4636', { roughness: 0.84 });
    const pane = lib.color('#d5dde2', { roughness: 0.62, metalness: 0.08 });
    const iron = lib.color('#1a1c1e', { roughness: 0.34, metalness: 0.64 });
    const zinc = lib.color('#c5ccd0', { roughness: 0.3, metalness: 0.72 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.08, 0, 0.04, 3.44, 0.05, 0.14);
    box(zinc, 0.12, 0.05, 0.06, 3.36, 0.055, 0.1);

    for (let i = 0; i < 7; i++) {
      const z = 0.22 + i * 0.34;
      const y = 0.08 + i * 0.12;
      const mat = i % 2 === 0 ? tile : tileDark;
      const overlaps = z + 0.38 > 1.2 && z < 2.2;
      if (!overlaps) {
        box(mat, 0.12, y, z, 3.36, 0.05, 0.38);
      } else {
        box(mat, 0.12, y, z, 1.03, 0.05, 0.38);
        box(mat, 2.4, y, z, 1.08, 0.05, 0.38);
        box(tar, 1.15, y, z, 1.25, 0.03, 0.38);
      }
    }

    box(tar, 1.05, 0.66, 1.12, 1.48, 0.045, 1.16);
    box(timber, 1.12, 0.7, 1.18, 1.32, 0.07, 0.07);
    box(timber, 1.12, 0.7, 2.14, 1.32, 0.07, 0.07);
    box(timber, 1.12, 0.7, 1.18, 0.07, 0.07, 1.03);
    box(timber, 2.37, 0.7, 1.18, 0.07, 0.07, 1.03);
    box(pane, 1.24, 0.77, 1.32, 1.06, 0.025, 0.74);
    box(timber, 1.2, 0.78, 1.26, 1.14, 0.028, 0.06);
    box(timber, 1.2, 0.78, 2.04, 1.14, 0.028, 0.06);
    box(timber, 1.2, 0.78, 1.26, 0.06, 0.028, 0.84);
    box(timber, 2.28, 0.78, 1.26, 0.06, 0.028, 0.84);
    box(iron, 1.58, 0.81, 1.62, 0.045, 0.09, 0.04);
    box(iron, 1.88, 0.81, 1.62, 0.045, 0.09, 0.04);
    box(iron, 1.58, 0.88, 1.62, 0.345, 0.03, 0.04);
    box(tar, 1.08, 0.7, 1.14, 0.08, 0.02, 1.12);
    box(tar, 2.42, 0.7, 1.14, 0.08, 0.02, 1.12);

    return group;
  },
};
