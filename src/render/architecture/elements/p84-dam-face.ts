import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p84-dam-face',
  name: 'Dam face',
  place: 'Bratsk dam',
  footprint: { w: 24, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p84-dam-face';

    const chalk = lib.standard('concrete', { tint: '#c8c3b6', roughness: 0.96 });
    const mid = lib.standard('concrete', { tint: '#8d9088', roughness: 0.94 });
    const fresh = lib.standard('concrete', { tint: '#5c635e', roughness: 0.9 });
    const joint = lib.color('#3a403c', { roughness: 0.98, metalness: 0 });
    const seep = lib.standard('concrete', { tint: '#1a2420', roughness: 1 });
    const tie = lib.color('#141614', { roughness: 0.72, metalness: 0.18 });
    const road = lib.color('#2e3236', { roughness: 0.97, metalness: 0.02 });
    const kerb = lib.color('#d8d4cc', { roughness: 0.7, metalness: 0 });
    const parapetMat = lib.standard('concrete', { tint: '#6a706c', roughness: 0.93 });

    const tone = (i: number): THREE.Material => {
      if (i < 2) return chalk;
      if (i < 4) return mid;
      return fresh;
    };

    const x0 = 2;
    const bayW = 20;
    const liftH = 3;
    const lifts = 7;
    const zBack = 1.2;
    const zFace0 = 14.2;
    const batter = 1.08;

    const faceZ = (i: number): number => zFace0 - i * batter;
    const backZ = (i: number): number => zBack + i * 0.04;

    for (let i = 0; i < lifts; i += 1) {
      const y = i * liftH;
      const z0 = backZ(i);
      const z1 = faceZ(i);
      const d = z1 - z0;
      box(lib, group, tone(i), bayW, liftH - 0.06, d, x0, y, z0);
      box(lib, group, joint, 0.16, liftH, d, x0, y, z0, 1);
      box(lib, group, joint, 0.16, liftH, d, x0 + bayW - 0.16, y, z0, 1);
      if (i < lifts - 1) {
        box(lib, group, joint, bayW + 0.08, 0.14, 0.22, x0 - 0.04, y + liftH - 0.12, z1 - 0.06, 1);
      }
    }

    const plugGeo = lib.track(new THREE.BoxGeometry(0.22, 0.22, 0.28));
    for (let i = 0; i < lifts; i += 1) {
      const z1 = faceZ(i);
      for (let j = 0; j < 8; j += 1) {
        const plug = new THREE.Mesh(plugGeo, tie);
        plug.position.set(x0 + 1.35 + j * 2.35, i * liftH + 1.45, z1 + 0.02);
        group.add(plug);
      }
    }

    const stains: Array<[number, number]> = [
      [5.1, 0.42],
      [10.4, 0.95],
      [16.2, 0.55],
    ];
    for (let i = 0; i < 5; i += 1) {
      const z1 = faceZ(i);
      for (const stain of stains) {
        const sx = stain[0];
        const sw = stain[1] * (1 + (4 - i) * 0.18);
        box(lib, group, seep, sw, liftH * 0.92, 0.06, sx, i * liftH + 0.12, z1 - 0.01, 1.2);
      }
    }
    box(lib, group, seep, 2.4, 1.6, 0.08, 9.3, 0.2, faceZ(0) - 0.02, 1);

    const crestY = lifts * liftH;
    const topFace = faceZ(lifts - 1);
    box(lib, group, road, 19.4, 0.22, 5.15, 2.3, crestY, 1.85, 1.4);
    box(lib, group, kerb, 19.2, 0.06, 0.08, 2.4, crestY + 0.22, 1.95, 0.5);
    box(lib, group, kerb, 19.2, 0.06, 0.08, 2.4, crestY + 0.22, 6.85, 0.5);

    const parapetY = crestY + 0.22;
    const lipZ = topFace - 0.46;
    box(lib, group, parapetMat, 6.2, 0.92, 0.4, 2.05, parapetY, lipZ);
    box(lib, group, parapetMat, 5.4, 0.92, 0.4, 9.15, parapetY, lipZ);
    box(lib, group, parapetMat, 5.6, 0.92, 0.4, 16.15, parapetY, lipZ);
    box(lib, group, parapetMat, 19.6, 0.64, 0.34, 2.2, parapetY, 1.52);

    box(lib, group, mid, 20.6, 0.32, 2.55, 1.7, 0, zFace0);
    box(lib, group, joint, 20.2, 0.22, 0.28, 1.9, 0.32, zFace0 - 0.02, 1);

    return group;
  },
};
