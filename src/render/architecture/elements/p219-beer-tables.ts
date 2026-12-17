import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p219-beer-tables',
  name: 'Beer tables',
  place: 'East Berlin',
  footprint: { w: 6, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.color('#3a4046', { roughness: 0.42, metalness: 0.16 });
    const settWet = lib.color('#1c242c', { roughness: 0.16, metalness: 0.28 });
    const shine = lib.color('#0e1418', { roughness: 0.08, metalness: 0.34 });
    const gravel = lib.color('#6e675c', { roughness: 0.96 });
    const pebble = lib.color('#5a534a', { roughness: 0.92 });
    const scrub = lib.color('#d2c2a4', { roughness: 0.74 });
    const worn = lib.color('#efe4d0', { roughness: 0.62 });
    const iron = lib.color('#1a1c1e', { roughness: 0.38, metalness: 0.68 });
    const stave = lib.color('#8a6844', { roughness: 0.82 });
    const hoop = lib.color('#c5ccd0', { roughness: 0.3, metalness: 0.74 });
    const paper = lib.color('#f0d9a4', { roughness: 0.78, emissive: '#e8a040', emissiveIntensity: 0.32 });

    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(sett, 0.06, 0, 0.06, 5.88, 0.06, 3.48);
    box(gravel, 0.28, 0.06, 0.22, 5.45, 0.035, 3.15);
    box(pebble, 0.55, 0.09, 0.4, 0.08, 0.03, 0.06);
    box(pebble, 3.8, 0.09, 2.9, 0.1, 0.025, 0.07);
    box(pebble, 5.2, 0.09, 0.55, 0.06, 0.02, 0.05);
    box(pebble, 1.1, 0.09, 3.05, 0.07, 0.02, 0.05);

    const tables = [
      { x: 0.4, z: 0.52, w: 3.1, d: 0.66 },
      { x: 0.62, z: 2.02, w: 2.8, d: 0.6 },
    ];
    for (const t of tables) {
      box(scrub, t.x, 0.74, t.z, t.w, 0.05, t.d);
      box(worn, t.x + 0.18, 0.79, t.z + 0.14, t.w - 0.55, 0.012, t.d * 0.35);
      box(iron, t.x + 0.08, 0.26, t.z + t.d * 0.42, t.w - 0.16, 0.028, 0.028);
      const feet = [
        [t.x + 0.08, t.z + 0.08],
        [t.x + 0.08, t.z + t.d - 0.14],
        [t.x + t.w - 0.14, t.z + 0.08],
        [t.x + t.w - 0.14, t.z + t.d - 0.14],
      ];
      for (const [lx, lz] of feet) box(iron, lx ?? 0, 0.095, lz ?? 0, 0.06, 0.645, 0.06);
      const benches = [
        { x: t.x + 0.12, z: t.z - 0.32, w: t.w - 0.24 },
        { x: t.x + 0.12, z: t.z + t.d + 0.08, w: t.w - 0.24 },
      ];
      for (const b of benches) {
        box(scrub, b.x, 0.42, b.z, b.w, 0.042, 0.24);
        box(iron, b.x + 0.05, 0.095, b.z + 0.03, 0.04, 0.325, 0.04);
        box(iron, b.x + 0.05, 0.095, b.z + 0.16, 0.04, 0.325, 0.04);
        box(iron, b.x + b.w - 0.09, 0.095, b.z + 0.03, 0.04, 0.325, 0.04);
        box(iron, b.x + b.w - 0.09, 0.095, b.z + 0.16, 0.04, 0.325, 0.04);
      }
    }

    box(stave, 4.28, 0.1, 1.02, 0.66, 0.78, 0.66);
    box(stave, 4.24, 0.14, 1.22, 0.05, 0.68, 0.26);
    box(stave, 4.93, 0.14, 1.22, 0.05, 0.68, 0.26);
    box(stave, 4.46, 0.14, 0.98, 0.3, 0.68, 0.05);
    box(hoop, 4.22, 0.22, 0.96, 0.78, 0.035, 0.78);
    box(hoop, 4.22, 0.48, 0.96, 0.78, 0.04, 0.78);
    box(hoop, 4.22, 0.74, 0.96, 0.78, 0.035, 0.78);
    box(scrub, 4.32, 0.86, 1.06, 0.58, 0.04, 0.58);
    box(iron, 4.55, 0.84, 1.28, 0.08, 0.03, 0.08);

    box(iron, 5.42, 0.1, 1.28, 0.06, 1.58, 0.06);
    box(iron, 4.48, 1.62, 1.3, 1.0, 0.025, 0.025);
    box(paper, 4.46, 1.18, 1.16, 0.26, 0.36, 0.26);
    box(iron, 4.44, 1.16, 1.14, 0.3, 0.028, 0.3);
    box(iron, 4.44, 1.52, 1.14, 0.3, 0.028, 0.3);
    box(iron, 4.44, 1.16, 1.14, 0.028, 0.38, 0.028);
    box(iron, 4.71, 1.16, 1.14, 0.028, 0.38, 0.028);
    box(iron, 4.44, 1.16, 1.41, 0.028, 0.38, 0.028);
    box(iron, 4.71, 1.16, 1.41, 0.028, 0.38, 0.028);

    box(settWet, 4.72, 0.1, 2.2, 0.52, 0.016, 0.07);
    box(settWet, 4.72, 0.1, 2.58, 0.52, 0.016, 0.07);
    box(settWet, 4.72, 0.1, 2.2, 0.07, 0.016, 0.45);
    box(settWet, 5.17, 0.1, 2.2, 0.07, 0.016, 0.45);
    box(shine, 4.86, 0.112, 2.32, 0.24, 0.012, 0.2);

    return group;
  },
};
