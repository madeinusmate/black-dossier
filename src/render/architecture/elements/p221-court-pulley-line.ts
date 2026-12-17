import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p221-court-pulley-line',
  name: 'Court pulley line',
  place: 'East Berlin',
  footprint: { w: 5.6, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4146', { roughness: 0.4, metalness: 0.14 });
    const brick = lib.color('#7a4034', { roughness: 0.88 });
    const brickDark = lib.color('#5c3028', { roughness: 0.92 });
    const mortar = lib.color('#8a8176', { roughness: 0.96 });
    const iron = lib.color('#16181a', { roughness: 0.36, metalness: 0.66 });
    const zinc = lib.color('#c4ccd0', { roughness: 0.3, metalness: 0.72 });
    const hemp = lib.color('#8d7044', { roughness: 0.9 });
    const wicker = lib.color('#c4a36c', { roughness: 0.88 });
    const wickerDark = lib.color('#8a6840', { roughness: 0.9 });
    const coal = lib.color('#12100e', { roughness: 0.7 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 5.48, 0.06, 2.08);
    box(brick, 0.1, 0.06, 0.16, 0.32, 2.46, 1.86);
    box(brick, 0.1, 2.52, 0.16, 0.32, 0.84, 0.58);
    box(brickDark, 0.1, 2.52, 1.5, 0.32, 0.84, 0.52);
    box(brick, 0.1, 3.36, 0.16, 0.32, 0.9, 1.86);
    box(coal, 0.14, 2.58, 0.78, 0.24, 0.72, 0.68);
    box(zinc, 0.06, 2.48, 0.72, 0.42, 0.05, 0.84);
    box(zinc, 0.06, 3.32, 0.72, 0.42, 0.045, 0.84);
    for (let i = 0; i < 7; i++) box(mortar, 0.08, 0.32 + i * 0.28, 0.14, 0.36, 0.018, 1.9);

    box(iron, 0.4, 2.95, 0.95, 0.08, 0.28, 0.28);
    box(zinc, 0.46, 3.02, 1.02, 0.06, 0.14, 0.06);
    box(zinc, 0.46, 3.02, 1.16, 0.06, 0.14, 0.06);
    box(zinc, 0.46, 3.02, 1.02, 0.06, 0.06, 0.2);
    box(zinc, 0.46, 3.16, 1.02, 0.06, 0.06, 0.2);
    box(iron, 0.44, 3.08, 1.08, 0.1, 0.04, 0.08);

    box(iron, 5.12, 0.06, 0.92, 0.1, 2.35, 0.1);
    box(iron, 5.02, 0.06, 0.82, 0.3, 0.06, 0.3);
    box(hemp, 5.08, 2.15, 0.95, 0.16, 0.08, 0.08);

    const run = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, n: number) => {
      for (let s = 0; s < n; s++) {
        const t0 = s / n;
        const t1 = (s + 1) / n;
        const xa = x0 + (x1 - x0) * t0;
        const xb = x0 + (x1 - x0) * t1;
        const ya = y0 + (y1 - y0) * t0;
        const yb = y0 + (y1 - y0) * t1;
        const za = z0 + (z1 - z0) * t0;
        const yLo = Math.min(ya, yb);
        const rise = Math.max(0.02, Math.abs(ya - yb));
        const span = Math.max(0.02, xb - xa);
        box(hemp, xa, yLo, za, span, 0.028, 0.028);
        box(hemp, xb - 0.02, yLo, za, 0.02, rise, 0.028);
      }
    };
    run(0.52, 3.1, 1.08, 5.08, 2.22, 0.98, 12);

    const bx = 4.35;
    const by = 1.15;
    const bz = 0.78;
    for (let i = 0; i < 5; i++) {
      box(i % 2 === 0 ? wicker : wickerDark, bx, by + i * 0.055, bz, 0.38, 0.02, 0.025);
      box(i % 2 === 0 ? wicker : wickerDark, bx, by + i * 0.055, bz + 0.28, 0.38, 0.02, 0.025);
    }
    box(wicker, bx, by, bz, 0.025, 0.28, 0.3);
    box(wicker, bx + 0.355, by, bz, 0.025, 0.28, 0.3);
    box(wickerDark, bx, by, bz, 0.38, 0.025, 0.3);
    box(hemp, bx + 0.06, by + 0.26, bz + 0.14, 0.025, 1.05, 0.025);
    box(hemp, bx + 0.3, by + 0.26, bz + 0.14, 0.025, 1.05, 0.025);
    box(coal, bx + 0.08, by + 0.02, bz + 0.06, 0.22, 0.04, 0.18);

    return group;
  },
};
