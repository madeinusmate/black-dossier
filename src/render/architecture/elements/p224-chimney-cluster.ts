import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p224-chimney-cluster',
  name: 'Chimney cluster',
  place: 'East Berlin',
  footprint: { w: 3.4, d: 2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4044', { roughness: 0.38, metalness: 0.12 });
    const brick = lib.color('#7a4034', { roughness: 0.88 });
    const brickDark = lib.color('#5e322a', { roughness: 0.92 });
    const mortar = lib.color('#8c8378', { roughness: 0.96 });
    const clay = lib.color('#a86848', { roughness: 0.84 });
    const clayDark = lib.color('#7a4634', { roughness: 0.88 });
    const soot = lib.color('#161412', { roughness: 0.7, metalness: 0.12 });
    const wire = lib.color('#8a9298', { roughness: 0.35, metalness: 0.6 });
    const zinc = lib.color('#c5ccd0', { roughness: 0.32, metalness: 0.7 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(brickDark, 0.1, 0, 0.22, 3.2, 0.1, 1.5);
    box(sett, 0.18, 0.1, 1.22, 3.02, 0.05, 0.55);
    box(zinc, 0.16, 0.1, 1.12, 3.08, 0.025, 0.08);
    box(brick, 0.2, 0.12, 0.4, 3.0, 1.82, 0.7);
    for (let i = 0; i < 6; i++) box(mortar, 0.18, 0.32 + i * 0.26, 1.08, 3.04, 0.02, 0.035);
    box(brickDark, 0.2, 1.9, 0.36, 3.0, 0.08, 0.78);

    const pots = [
      { x: 0.34, h: 0.4, pot: clay },
      { x: 0.82, h: 0.66, pot: clayDark },
      { x: 1.3, h: 0.32, pot: clay },
      { x: 1.78, h: 0.84, pot: clayDark },
      { x: 2.28, h: 0.5, pot: clay },
      { x: 2.76, h: 0.58, pot: clayDark },
    ];
    for (let i = 0; i < pots.length; i++) {
      const p = pots[i];
      if (!p) continue;
      const top = 1.98 + p.h;
      box(p.pot, p.x, 1.98, 0.56, 0.28, p.h, 0.34);
      box(soot, p.x + 0.06, top - 0.02, 0.64, 0.16, 0.03, 0.18);
      const stainH = 0.42 + (i % 3) * 0.14;
      box(soot, p.x + 0.06, 1.9 - stainH, 1.11, 0.08, stainH, 0.02);
      if (i === 3) {
        box(clay, p.x - 0.02, top, 0.54, 0.16, 0.04, 0.32);
        box(clayDark, p.x + 0.16, top + 0.03, 0.58, 0.16, 0.04, 0.26);
        box(soot, p.x + 0.13, top, 0.6, 0.05, 0.025, 0.22);
      } else {
        box(i % 2 === 0 ? clay : clayDark, p.x - 0.03, top, 0.52, 0.34, 0.045, 0.4);
      }
    }

    const stay = (x0: number, y0: number, x1: number, y1: number) => {
      const n = 4;
      for (let s = 0; s < n; s++) {
        const t0 = s / n;
        const t1 = (s + 1) / n;
        const xa = x0 + (x1 - x0) * t0;
        const xb = x0 + (x1 - x0) * t1;
        const ya = y0 + (y1 - y0) * t0;
        const yb = y0 + (y1 - y0) * t1;
        const xLo = Math.min(xa, xb);
        const yLo = Math.min(ya, yb);
        box(wire, xLo, yLo, 1.12, Math.max(0.02, Math.abs(xb - xa)), 0.02, 0.02);
        box(wire, xb - 0.015, yLo, 1.12, 0.02, Math.max(0.02, Math.abs(ya - yb)), 0.02);
      }
    };
    stay(0.95, 1.88, 1.2, 1.35);
    stay(1.95, 1.9, 2.25, 1.28);
    stay(2.9, 1.88, 3.12, 1.32);
    box(wire, 0.92, 1.84, 1.1, 0.04, 0.04, 0.03);
    box(wire, 1.92, 1.86, 1.1, 0.04, 0.04, 0.03);
    box(wire, 2.88, 1.84, 1.1, 0.04, 0.04, 0.03);

    return group;
  },
};
