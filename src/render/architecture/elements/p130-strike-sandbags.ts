import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 3.8;
const D = 3.4;

export const element: ArchitectureElement = {
  id: 'p130-strike-sandbags',
  name: 'Strike sandbags',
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

    const roof = lib.color('#e6d8b8', { roughness: 0.95 });
    const roofStain = lib.color('#cbb892', { roughness: 0.97 });
    const parapet = lib.color('#efe3c8', { roughness: 0.9 });
    const parapetShade = lib.color('#d5c6a4', { roughness: 0.92 });
    const bagA = lib.color('#8d7a46', { roughness: 0.94 });
    const bagB = lib.color('#6f6136', { roughness: 0.96 });
    const bagC = lib.color('#a08a52', { roughness: 0.92 });
    const tie = lib.color('#4e452c', { roughness: 0.9 });
    const wood = lib.color('#8a623c', { roughness: 0.84 });
    const woodDark = lib.color('#5c3e26', { roughness: 0.88 });
    const tin = lib.color('#c5cac8', { roughness: 0.35, metalness: 0.62 });
    const tinDark = lib.color('#6a6e70', { roughness: 0.5, metalness: 0.4 });
    const lantern = lib.color('#1c1a18', { roughness: 0.55, metalness: 0.35 });
    const glow = lib.color('#ffb15a', { roughness: 0.4, emissive: '#e07020', emissiveIntensity: 0.65 });

    const roofH = 0.12;
    box(roof, 0, 0, 0, W, roofH, D);
    box(roofStain, 2.4, roofH, 2.15, 1.05, 0.012, 0.7);
    box(roofStain, 0.7, roofH, 2.4, 0.8, 0.01, 0.45);

    box(parapet, 0, roofH, 0, 0.16, 0.48, D);
    box(parapet, 0, roofH, 0, W, 0.48, 0.16);
    box(parapetShade, 0.16, roofH, 0.16, 0.06, 0.48, 0.06);

    const bag = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      box(mat, x, y, z, w, h, d);
      box(tie, x + w * 0.38, y + h * 0.35, z - 0.008, w * 0.12, h * 0.28, d + 0.012);
    };

    const y0 = roofH;
    bag(bagA, 0.28, y0, 0.26, 0.52, 0.2, 0.32);
    bag(bagB, 0.78, y0, 0.24, 0.5, 0.2, 0.34);
    bag(bagC, 1.26, y0, 0.3, 0.48, 0.18, 0.3);
    bag(bagB, 0.24, y0, 0.62, 0.34, 0.2, 0.46);
    bag(bagA, 0.22, y0, 1.08, 0.32, 0.2, 0.48);
    bag(bagC, 0.28, y0, 1.54, 0.3, 0.18, 0.42);
    bag(bagA, 0.62, y0, 0.58, 0.42, 0.18, 0.36);

    bag(bagC, 0.42, y0 + 0.18, 0.36, 0.46, 0.16, 0.3);
    bag(bagA, 0.9, y0 + 0.18, 0.32, 0.44, 0.16, 0.28);
    bag(bagB, 0.32, y0 + 0.18, 0.78, 0.3, 0.16, 0.4);
    bag(bagC, 0.55, y0 + 0.16, 0.7, 0.36, 0.15, 0.32);

    const stoolX = 1.35;
    const stoolZ = 1.05;
    box(wood, stoolX, y0, stoolZ, 0.06, 0.42, 0.06);
    box(wood, stoolX + 0.28, y0, stoolZ, 0.06, 0.42, 0.06);
    box(wood, stoolX, y0, stoolZ + 0.24, 0.06, 0.42, 0.06);
    box(wood, stoolX + 0.28, y0, stoolZ + 0.24, 0.06, 0.42, 0.06);
    box(woodDark, stoolX - 0.02, y0 + 0.42, stoolZ - 0.02, 0.38, 0.04, 0.32);
    box(wood, stoolX + 0.02, y0 + 0.18, stoolZ + 0.02, 0.3, 0.03, 0.03);
    box(wood, stoolX + 0.02, y0 + 0.18, stoolZ + 0.22, 0.3, 0.03, 0.03);

    box(tin, 1.18, y0 + 0.46, 1.12, 0.12, 0.1, 0.09);
    box(tinDark, 1.19, y0 + 0.55, 1.13, 0.1, 0.012, 0.07);
    box(tin, 1.2, y0, 1.42, 0.1, 0.08, 0.08);

    const lx = 0.95;
    const lz = 0.78;
    const ly = y0 + 0.32;
    box(lantern, lx, ly, lz, 0.14, 0.18, 0.1);
    box(lantern, lx + 0.03, ly + 0.18, lz + 0.02, 0.08, 0.03, 0.06);
    box(lantern, lx + 0.05, ly + 0.21, lz + 0.035, 0.04, 0.05, 0.03);
    box(glow, lx + 0.14, ly + 0.06, lz + 0.03, 0.012, 0.025, 0.04);
    box(lantern, lx + 0.02, ly - 0.02, lz + 0.02, 0.1, 0.02, 0.06);

    return group;
  },
};
