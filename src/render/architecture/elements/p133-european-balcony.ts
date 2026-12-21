import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 3.0;
const D = 1.8;

export const element: ArchitectureElement = {
  id: 'p133-european-balcony',
  name: 'European balcony',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const stone = lib.color('#e4d7c2', { roughness: 0.88 });
    const stoneDark = lib.color('#cbbba4', { roughness: 0.9 });
    const stoneDeep = lib.color('#b5a48c', { roughness: 0.92 });
    const interior = lib.color('#2a2622', { roughness: 0.95 });
    const shutter = lib.color('#8d9194', { roughness: 0.72 });
    const shutterDark = lib.color('#6a6e72', { roughness: 0.78 });
    const iron = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.62 });
    const slate = lib.color('#3e4650', { roughness: 0.7 });
    const slateEdge = lib.color('#2c333a', { roughness: 0.75 });
    const glass = lib.color('#243034', { roughness: 0.16, metalness: 0.1 });

    const wallZ = 1.18;
    const wallD = 0.46;
    const wallH = 3.28;
    const pierL = 0.16;
    const pierR = 2.28;
    const pierW = 0.56;

    box(stone, pierL, 0, wallZ, pierW, wallH, wallD);
    box(stone, pierR, 0, wallZ, pierW, wallH, wallD);
    box(stoneDark, 0.16, 0, wallZ, 2.68, 0.72, wallD);
    box(stone, 0.72, 2.78, wallZ, 1.56, 0.5, wallD);

    for (let i = 0; i < 8; i += 1) {
      const long = i % 2 === 0;
      box(i % 2 === 0 ? stoneDark : stone, pierL - 0.02, 0.12 + i * 0.38, wallZ - 0.04, long ? 0.28 : 0.16, 0.32, 0.06);
      box(i % 2 === 0 ? stone : stoneDark, pierR + (long ? 0.26 : 0.38), 0.12 + i * 0.38, wallZ - 0.04, long ? 0.28 : 0.16, 0.32, 0.06);
    }

    box(stoneDeep, 0.14, wallH - 0.1, wallZ - 0.06, 2.72, 0.12, wallD + 0.1);
    box(stone, 0.1, wallH + 0.02, wallZ - 0.1, 2.8, 0.08, wallD + 0.16);

    const winX = 0.74;
    const winY = 0.74;
    const winW = 1.52;
    const winH = 2.02;
    box(interior, winX, winY, wallZ + 0.08, winW, winH, 0.12);
    box(glass, winX + 0.72, winY + 0.15, wallZ - 0.01, 0.7, winH - 0.28, 0.02);

    box(slate, winX - 0.04, 0.68, wallZ - 0.16, winW + 0.08, 0.06, 0.2);
    box(slateEdge, winX - 0.04, 0.66, wallZ - 0.18, winW + 0.08, 0.025, 0.04);

    box(shutter, winX + 0.04, winY + 0.06, wallZ - 0.05, 0.7, winH - 0.12, 0.035);
    box(shutterDark, winX + 0.08, winY + 0.7, wallZ - 0.055, 0.62, 0.04, 0.02);
    box(shutterDark, winX + 0.08, winY + 1.35, wallZ - 0.055, 0.62, 0.04, 0.02);
    box(shutter, 2.16, winY + 0.06, 0.32, 0.04, winH - 0.12, 0.72);
    box(shutterDark, 2.145, winY + 0.7, 0.38, 0.02, 0.04, 0.58);
    box(shutterDark, 2.145, winY + 1.35, 0.38, 0.02, 0.04, 0.58);
    box(iron, 2.14, winY + 0.2, wallZ - 0.02, 0.03, 0.08, 0.03);
    box(iron, 2.14, winY + winH - 0.28, wallZ - 0.02, 0.03, 0.08, 0.03);

    const deckY = 0.7;
    const deckZ = 0.28;
    const deckD = 0.88;
    const deckX = 0.5;
    const deckW = 2.0;
    box(iron, deckX, deckY, deckZ, deckW, 0.035, 0.05);
    box(iron, deckX, deckY, deckZ + deckD - 0.05, deckW, 0.035, 0.05);
    box(iron, deckX, deckY, deckZ, 0.05, 0.035, deckD);
    box(iron, deckX + deckW - 0.05, deckY, deckZ, 0.05, 0.035, deckD);
    for (let i = 0; i < 8; i += 1) {
      box(iron, deckX + 0.12 + i * 0.23, deckY + 0.01, deckZ + 0.08, 0.04, 0.02, deckD - 0.16);
    }
    box(iron, deckX + 0.15, deckY - 0.16, wallZ - 0.08, 0.04, 0.16, 0.08);
    box(iron, deckX + deckW - 0.2, deckY - 0.16, wallZ - 0.08, 0.04, 0.16, 0.08);
    box(iron, deckX + 0.9, deckY - 0.14, wallZ - 0.06, 0.04, 0.14, 0.06);

    const railY = deckY + 0.04;
    const railH = 0.82;
    box(iron, deckX, railY + railH, deckZ, deckW, 0.03, 0.03);
    box(iron, deckX, railY + 0.08, deckZ, deckW, 0.025, 0.025);
    box(iron, deckX, railY + railH, deckZ, 0.03, 0.03, deckD);
    box(iron, deckX + deckW - 0.03, railY + railH, deckZ, 0.03, 0.03, deckD);
    for (let i = 0; i < 11; i += 1) {
      box(iron, deckX + 0.08 + i * 0.175, railY, deckZ, 0.02, railH, 0.02);
    }
    for (let i = 0; i < 4; i += 1) {
      box(iron, deckX, railY, deckZ + 0.12 + i * 0.18, 0.02, railH, 0.02);
      box(iron, deckX + deckW - 0.02, railY, deckZ + 0.12 + i * 0.18, 0.02, railH, 0.02);
    }

    return group;
  },
};
