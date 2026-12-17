import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 6.5;
const D = 4.6;

export const element: ArchitectureElement = {
  id: 'p135-market-steps',
  name: 'Market steps',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const stone = lib.color('#d7cebc', { roughness: 0.94 });
    const stoneDark = lib.color('#b3a894', { roughness: 0.96 });
    const worn = lib.color('#a89880', { roughness: 0.98 });
    const lime = lib.color('#efe4cc', { roughness: 0.9 });
    const reed = lib.color('#c2a36a', { roughness: 0.9 });
    const reedDark = lib.color('#8d6a3c', { roughness: 0.92 });
    const clothRed = lib.color('#8c3030', { roughness: 0.88 });
    const clothBlue = lib.color('#2c3d66', { roughness: 0.86 });
    const clothCream = lib.color('#e6d7b0', { roughness: 0.9 });
    const ground = lib.color('#cbbca4', { roughness: 0.97 });

    box(ground, 0, 0, 0, W, 0.04, 0.28);

    const x0 = 0.22;
    const width = 6.0;
    const riser = 0.09;
    const tread = 0.42;
    const z0 = 0.22;

    for (let i = 0; i < 6; i += 1) {
      const top = (i + 1) * riser;
      const z = z0 + i * tread;
      box(i % 2 === 0 ? stone : stoneDark, x0, 0, z, width, top, tread + 0.06);
      box(worn, x0 + 2.15, top, z + 0.08, 1.7, 0.012, tread - 0.12);
      box(stoneDark, x0 + 0.4, top, z + 0.02, 0.35, 0.01, 0.08);
      box(stoneDark, x0 + width - 0.7, top, z + tread - 0.1, 0.28, 0.012, 0.07);
    }

    const landY = 6 * riser;
    const landZ = z0 + 6 * tread;
    box(stone, x0, 0, landZ, width, landY + 0.04, 1.4);
    box(worn, x0 + 2.15, landY + 0.04, landZ + 0.35, 1.7, 0.012, 0.7);
    box(stoneDark, x0, landY + 0.04, landZ + 1.32, width, 0.06, 0.08);

    for (let i = 0; i < 6; i += 1) {
      const top = (i + 1) * riser + 0.04;
      const z = z0 + i * tread;
      box(lime, 0.04, 0, z, 0.16, top + 0.35, tread);
      box(lime, x0 + width + 0.02, 0, z, 0.16, top + 0.35, tread);
    }
    box(lime, 0.04, 0, landZ, 0.16, landY + 0.45, 1.4);
    box(lime, x0 + width + 0.02, 0, landZ, 0.16, landY + 0.45, 1.4);

    const basket = (x: number, y: number, z: number, s: number) => {
      box(reedDark, x, y, z, s, 0.04, s);
      box(reed, x, y + 0.04, z, 0.025, 0.16, s);
      box(reed, x + s - 0.025, y + 0.04, z, 0.025, 0.16, s);
      box(reed, x, y + 0.04, z, s, 0.16, 0.025);
      box(reed, x, y + 0.04, z + s - 0.025, s, 0.16, 0.025);
      box(reedDark, x + s * 0.2, y + 0.2, z - 0.01, s * 0.6, 0.02, 0.02);
    };

    basket(0.4, 0.18, 0.7, 0.38);
    basket(0.48, 0.27, 1.15, 0.32);
    basket(5.45, 0.18, 0.78, 0.36);
    basket(5.35, 0.36, 1.55, 0.36);
    basket(0.42, 0.45, 1.96, 0.32);
    basket(5.55, 0.45, 1.98, 0.28);
    basket(0.55, landY + 0.04, landZ + 0.25, 0.42);
    basket(5.4, landY + 0.04, landZ + 0.85, 0.36);

    box(clothRed, 0.46, 0.38, 0.74, 0.28, 0.025, 0.3);
    box(clothRed, 0.38, 0.22, 0.78, 0.08, 0.16, 0.16);
    box(clothBlue, 5.5, 0.38, 0.82, 0.26, 0.02, 0.28);
    box(clothCream, 5.4, 0.56, 1.58, 0.26, 0.02, 0.28);
    box(clothBlue, 5.34, 0.4, 1.66, 0.06, 0.16, 0.14);
    box(clothCream, 0.46, 0.65, 2.0, 0.22, 0.02, 0.22);
    box(clothRed, 0.6, landY + 0.24, landZ + 0.32, 0.32, 0.02, 0.28);
    box(clothBlue, 5.46, landY + 0.24, landZ + 0.9, 0.26, 0.018, 0.24);
    box(clothCream, 5.15, 0.27, 1.2, 0.22, 0.015, 0.16);

    return group;
  },
};
