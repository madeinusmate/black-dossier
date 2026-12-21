import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p223-ash-bins',
  name: 'Ash bins',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.4, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4146', { roughness: 0.4, metalness: 0.15 });
    const settWet = lib.color('#242c32', { roughness: 0.2, metalness: 0.22 });
    const brick = lib.color('#734033', { roughness: 0.9 });
    const mortar = lib.color('#8a8174', { roughness: 0.95 });
    const zinc = lib.color('#c9d0d4', { roughness: 0.34, metalness: 0.7 });
    const dent = lib.color('#8a9298', { roughness: 0.48, metalness: 0.55 });
    const lid = lib.color('#b7c0c4', { roughness: 0.32, metalness: 0.68 });
    const coal = lib.color('#141210', { roughness: 0.62, metalness: 0.16 });
    const ash = lib.color('#b7b7b2', { roughness: 0.94 });
    const ashDark = lib.color('#8e8e88', { roughness: 0.96 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 4.28, 0.06, 2.28);
    box(settWet, 0.4, 0.06, 0.2, 3.4, 0.012, 0.7);
    box(brick, 0.15, 0.06, 1.62, 4.05, 1.15, 0.42);
    for (let i = 0; i < 4; i++) box(mortar, 0.15, 0.28 + i * 0.24, 1.6, 4.05, 0.02, 0.04);

    const bins = [
      { x: 0.32, h: 0.7 },
      { x: 1.28, h: 0.82 },
      { x: 2.24, h: 0.66 },
      { x: 3.2, h: 0.76 },
    ];
    const bz = 0.72;
    const bw = 0.7;
    const bd = 0.58;
    for (let i = 0; i < bins.length; i++) {
      const b = bins[i];
      if (!b) continue;
      box(zinc, b.x, 0.08, bz, bw, b.h, 0.03);
      box(zinc, b.x, 0.08, bz + bd - 0.03, bw, b.h, 0.03);
      box(zinc, b.x, 0.08, bz, 0.03, b.h, bd);
      box(zinc, b.x + bw - 0.03, 0.08, bz, 0.03, b.h, bd);
      box(dent, b.x + 0.04, 0.08, bz + 0.04, bw - 0.08, 0.03, bd - 0.08);
      box(coal, b.x + 0.08, b.h - 0.02, bz + 0.08, bw - 0.16, 0.05, bd - 0.16);
      if (i === 0) box(dent, b.x + 0.16, 0.38, bz - 0.02, 0.28, 0.2, 0.045);
      if (i === 1) box(dent, b.x - 0.02, 0.18, bz + 0.14, 0.05, 0.26, 0.22);
      if (i === 2) box(dent, b.x + 0.08, 0.16, bz - 0.025, 0.5, 0.16, 0.05);
      if (i === 3) box(dent, b.x + bw - 0.02, 0.32, bz + 0.1, 0.05, 0.22, 0.28);
      const shift = i % 2 === 0 ? 0.06 : -0.02;
      box(lid, b.x + 0.04 + shift, b.h + 0.06, bz + 0.02, bw * 0.52, 0.03, bd - 0.08);
      box(lid, b.x + bw * 0.5, b.h + 0.1, bz + 0.1, bw * 0.46, 0.028, bd - 0.16);
      box(coal, b.x + bw - 0.16, b.h + 0.04, bz + 0.12, 0.04, 0.07, 0.04);
      box(zinc, b.x + 0.1, b.h + 0.12, bz + bd * 0.4, 0.03, 0.12, 0.03);
      box(zinc, b.x + bw - 0.13, b.h + 0.12, bz + bd * 0.4, 0.03, 0.12, 0.03);
      box(zinc, b.x + 0.1, b.h + 0.22, bz + bd * 0.4, bw - 0.23, 0.025, 0.03);
      const ax = b.x + 0.08 + i * 0.04;
      box(ash, ax, 0.08, 0.18 + (i % 2) * 0.08, 0.36 + i * 0.02, 0.04, 0.22);
      box(ashDark, ax + 0.08, 0.11, 0.28, 0.16, 0.035, 0.12);
    }

    return group;
  },
};
