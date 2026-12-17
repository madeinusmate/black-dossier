import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p225-tenement-aerial',
  name: 'Tenement aerial',
  place: 'East Berlin',
  footprint: { w: 3.6, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.color('#d4cbb8', { roughness: 0.92 });
    const stain = lib.color('#8a8174', { roughness: 0.94 });
    const brick = lib.color('#7a4034', { roughness: 0.88 });
    const sett = lib.color('#3a4146', { roughness: 0.4, metalness: 0.14 });
    const settWet = lib.color('#243038', { roughness: 0.18, metalness: 0.22 });
    const coal = lib.color('#141210', { roughness: 0.75 });
    const zinc = lib.color('#c5ccd0', { roughness: 0.32, metalness: 0.72 });
    const timber = lib.color('#6a5038', { roughness: 0.86 });
    const wire = lib.color('#1c1c1e', { roughness: 0.4, metalness: 0.48 });
    const ceramic = lib.color('#f3efe6', { roughness: 0.42 });
    const ring = lib.color('#8a4a32', { roughness: 0.55 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.08, 0, 0.64, 3.44, 0.06, 1.02);
    box(settWet, 0.2, 0.06, 0.7, 3.1, 0.015, 0.28);
    box(plaster, 0.12, 0, 0.18, 0.5, 4.4, 0.34);
    box(plaster, 1.48, 0, 0.18, 0.38, 4.4, 0.34);
    box(plaster, 2.72, 0, 0.18, 0.72, 4.4, 0.34);
    box(plaster, 0.62, 0, 0.18, 0.86, 1.32, 0.34);
    box(plaster, 1.86, 0, 0.18, 0.86, 1.38, 0.34);
    box(plaster, 0.62, 2.42, 0.18, 0.86, 1.98, 0.34);
    box(plaster, 1.86, 2.48, 0.18, 0.86, 1.92, 0.34);
    box(coal, 0.66, 1.32, 0.26, 0.78, 1.05, 0.16);
    box(coal, 1.9, 1.38, 0.26, 0.78, 1.04, 0.16);
    box(zinc, 0.6, 1.28, 0.48, 0.9, 0.045, 0.08);
    box(zinc, 1.84, 1.34, 0.48, 0.9, 0.045, 0.08);
    box(brick, 0.1, 0, 0.48, 0.12, 4.4, 0.08);
    box(brick, 3.32, 0, 0.48, 0.12, 4.4, 0.08);
    box(brick, 0.14, 2.15, 0.5, 3.28, 0.08, 0.05);
    box(stain, 0.7, 1.5, 0.52, 0.08, 1.6, 0.02);
    box(stain, 2.15, 2.2, 0.52, 0.06, 1.3, 0.02);
    box(stain, 3.05, 0.4, 0.52, 0.1, 2.2, 0.02);

    box(timber, 0.28, 4.32, 0.26, 0.1, 1.65, 0.1);
    box(timber, 0.14, 5.82, 0.28, 0.46, 0.05, 0.06);
    box(zinc, 0.22, 4.26, 0.2, 0.22, 0.08, 0.22);
    box(wire, 0.18, 4.55, 0.54, 0.02, 1.25, 0.018);
    box(wire, 0.5, 4.7, 0.54, 0.02, 1.1, 0.018);

    const run = (x0: number, y0: number, x1: number, y1: number) => {
      const n = 6;
      for (let s = 0; s < n; s++) {
        const t0 = s / n;
        const t1 = (s + 1) / n;
        const xa = x0 + (x1 - x0) * t0;
        const xb = x0 + (x1 - x0) * t1;
        const ya = y0 + (y1 - y0) * t0;
        const yb = y0 + (y1 - y0) * t1;
        const xLo = Math.min(xa, xb);
        const yLo = Math.min(ya, yb);
        box(wire, xLo, yLo, 0.54, Math.max(0.02, Math.abs(xb - xa)), 0.016, 0.016);
        box(wire, Math.min(xa, xb), yLo, 0.54, 0.016, Math.max(0.02, Math.abs(yb - ya)), 0.016);
      }
      box(ceramic, x1 - 0.04, y1 - 0.04, 0.46, 0.09, 0.12, 0.1);
      box(ring, x1 - 0.02, y1 - 0.01, 0.48, 0.05, 0.04, 0.08);
    };
    run(0.34, 5.88, 0.32, 3.55);
    run(0.36, 5.88, 0.98, 3.82);
    run(0.36, 5.88, 1.62, 2.65);
    run(0.36, 5.88, 2.22, 3.3);
    run(0.36, 5.88, 3.08, 1.92);

    return group;
  },
};
