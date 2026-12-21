import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p227-broken-dormer',
  name: 'Broken dormer',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.2, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4046', { roughness: 0.38, metalness: 0.14 });
    const tile = lib.color('#7a4034', { roughness: 0.86 });
    const tileDark = lib.color('#5e322a', { roughness: 0.9 });
    const tar = lib.color('#100e0c', { roughness: 0.55, metalness: 0.1 });
    const zinc = lib.color('#b7c0c4', { roughness: 0.36, metalness: 0.68 });
    const zincDark = lib.color('#6e767c', { roughness: 0.42, metalness: 0.55 });
    const coal = lib.color('#0c0b0a', { roughness: 0.8 });
    const cloth = lib.color('#d2cbb8', { roughness: 0.92 });
    const clothWet = lib.color('#8a8478', { roughness: 0.88 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.08, 0, 0.04, 4.02, 0.045, 0.12);
    box(zincDark, 0.12, 0.045, 0.05, 3.95, 0.04, 0.08);

    for (let i = 0; i < 7; i++) {
      const z = 0.2 + i * 0.4;
      const y = 0.06 + i * 0.13;
      const mat = i % 2 === 0 ? tile : tileDark;
      const overlaps = z + 0.42 > 1.2 && z < 2.5;
      if (!overlaps) {
        box(mat, 0.1, y, z, 3.95, 0.05, 0.42);
      } else {
        box(mat, 0.1, y, z, 1.05, 0.05, 0.42);
        box(mat, 2.85, y, z, 1.2, 0.05, 0.42);
        box(tar, 1.15, y, z, 1.7, 0.028, 0.42);
        if (i === 3) box(tileDark, 1.18, y + 0.01, z + 0.08, 0.22, 0.04, 0.18);
        if (i === 5) box(tile, 2.55, y + 0.01, z + 0.1, 0.26, 0.04, 0.16);
      }
    }

    box(zinc, 1.4, 0.58, 1.4, 0.07, 0.92, 1.02);
    box(zinc, 2.58, 0.58, 1.4, 0.07, 0.92, 1.02);
    box(zincDark, 1.4, 0.58, 1.4, 1.25, 0.08, 0.07);
    box(zincDark, 1.4, 1.32, 1.4, 1.25, 0.12, 0.07);
    box(zincDark, 1.4, 0.66, 1.4, 0.08, 0.66, 0.07);
    box(zincDark, 2.57, 0.66, 1.4, 0.08, 0.66, 0.07);
    box(coal, 1.52, 0.7, 1.48, 1.02, 0.58, 0.82);
    box(zinc, 1.32, 1.48, 1.34, 1.44, 0.05, 0.62);
    box(zinc, 1.36, 1.56, 1.88, 1.36, 0.045, 0.62);
    box(cloth, 1.62, 0.4, 1.24, 0.16, 0.52, 0.02);
    box(clothWet, 1.86, 0.34, 1.18, 0.14, 0.64, 0.02);
    box(cloth, 2.1, 0.48, 1.28, 0.18, 0.36, 0.018);
    box(tar, 1.22, 0.52, 1.22, 0.16, 0.02, 0.35);
    box(tar, 2.55, 0.62, 2.15, 0.28, 0.02, 0.3);

    return group;
  },
};
