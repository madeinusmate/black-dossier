import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p222-court-toilet',
  name: 'Court toilet',
  place: 'East Berlin',
  footprint: { w: 3.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3c4348', { roughness: 0.42, metalness: 0.14 });
    const slab = lib.color('#4a5552', { roughness: 0.18, metalness: 0.16 });
    const slabDark = lib.color('#2c3836', { roughness: 0.14, metalness: 0.22 });
    const wash = lib.color('#e4dfd4', { roughness: 0.9 });
    const drip = lib.color('#cfc6b6', { roughness: 0.92 });
    const brick = lib.color('#7a4034', { roughness: 0.88 });
    const mortar = lib.color('#8d8478', { roughness: 0.95 });
    const coal = lib.color('#141210', { roughness: 0.72 });
    const zinc = lib.color('#c5ccd0', { roughness: 0.32, metalness: 0.7 });
    const door = lib.color('#d9d3c6', { roughness: 0.8 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 3.08, 0.055, 2.68);
    box(slab, 1.15, 0.055, 0.1, 0.82, 0.04, 0.28);
    box(slabDark, 1.18, 0.09, 0.4, 0.76, 0.028, 0.26);
    box(slab, 1.2, 0.055, 0.7, 0.74, 0.045, 0.32);

    const sx = 0.9;
    const sz = 1.05;
    const sw = 1.65;
    const sd = 1.4;
    const sh = 2.0;
    box(wash, sx, 0.08, sz + sd - 0.12, sw, sh, 0.12);
    box(wash, sx, 0.08, sz, 0.12, sh, sd);
    box(wash, sx + sw - 0.12, 0.08, sz, 0.12, sh, sd);
    box(wash, sx, 0.08, sz, 0.4, sh, 0.12);
    box(wash, sx + sw - 0.4, 0.08, sz, 0.4, sh, 0.12);
    box(wash, sx + 0.4, 1.72, sz, sw - 0.8, 0.36, 0.12);
    box(brick, sx - 0.01, 0.08, sz - 0.01, sw + 0.02, 0.28, 0.05);
    box(brick, sx + sw - 0.04, 0.36, sz + 0.3, 0.05, 0.45, 0.55);
    box(mortar, sx, 0.34, sz - 0.015, sw, 0.02, 0.04);
    box(drip, sx + 0.2, 0.7, sz - 0.015, 0.08, 0.7, 0.02);
    box(drip, sx + 1.2, 1.1, sz - 0.015, 0.06, 0.5, 0.02);

    box(door, sx + 0.42, 0.12, sz - 0.02, 0.8, 1.58, 0.05);
    box(zinc, sx + 0.44, 0.85, sz - 0.035, 0.04, 0.1, 0.02);
    box(zinc, sx + 1.12, 0.95, sz - 0.04, 0.06, 0.04, 0.025);
    const cx = 1.72;
    const cy = 1.15;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.35 + (i / 8) * Math.PI * 1.25;
      box(coal, cx + Math.cos(a) * 0.13, cy + Math.sin(a) * 0.16, sz - 0.03, 0.04, 0.04, 0.02);
    }

    box(coal, sx + sw - 0.02, 1.48, sz + 0.48, 0.03, 0.06, 0.28);
    box(wash, sx + sw - 0.015, 1.42, sz + 0.46, 0.03, 0.035, 0.32);
    box(wash, sx + sw - 0.015, 1.56, sz + 0.46, 0.03, 0.035, 0.32);
    box(wash, sx + sw - 0.015, 1.7, sz + 0.46, 0.03, 0.035, 0.32);
    box(zinc, sx + sw - 0.01, 1.78, sz + 0.5, 0.025, 0.04, 0.22);

    box(zinc, sx - 0.08, sh + 0.02, sz - 0.06, sw + 0.16, 0.05, sd * 0.55);
    box(zinc, sx - 0.04, sh + 0.06, sz + sd * 0.42, sw + 0.08, 0.045, sd * 0.55);
    box(coal, sx + 0.15, sh + 0.07, sz + 0.2, 0.35, 0.02, 0.22);

    return group;
  },
};
