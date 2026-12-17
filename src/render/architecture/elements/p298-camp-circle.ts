import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p298-camp-circle',
  name: 'Camp circle',
  place: 'Arctic station',
  footprint: { w: 6.8, d: 6.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#8b877f', { roughness: 0.94 });
    const stoneDark = lib.color('#5f5c56', { roughness: 0.96 });
    const lichen = lib.color('#d06a22', { roughness: 0.84 });
    const lichenDeep = lib.color('#e08948', { roughness: 0.8 });
    const snow = lib.color('#f5f7fb', { roughness: 0.94 });
    const shade = lib.color('#d0dae8', { roughness: 0.96 });

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 7, 5)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const cx = 3.4;
    const cz = 3.4;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.15;
      const rad = 1.92 + n01(i, 1) * 0.14;
      const sx = 0.26 + n01(i, 2) * 0.2;
      const sy = 0.15 + n01(i, 3) * 0.2;
      const sz = 0.22 + n01(i, 4) * 0.18;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      box(i % 2 === 0 ? stone : stoneDark, sx, sy, sz, x - sx / 2, 0, z - sz / 2);
      if (i % 3 === 0) {
        box(i % 2 === 0 ? lichen : lichenDeep, sx * 0.42, 0.035, sz * 0.38, x - sx * 0.12, sy, z - sz * 0.08);
      }
      const g = a + Math.PI / 14;
      lump(i % 2 === 0 ? snow : shade, cx + Math.cos(g) * 1.9, 0, cz + Math.sin(g) * 1.9, 0.16, 0.06 + n01(i, 6) * 0.05, 0.14);
    }

    lump(snow, 3.15, 0, 2.7, 0.28, 0.08, 0.22);
    lump(shade, 3.7, 0, 3.9, 0.22, 0.1, 0.2);
    lump(snow, 2.85, 0, 3.55, 0.18, 0.06, 0.16);
    lump(shade, 1.05, 0, 1.1, 0.36, 0.12, 0.28);
    lump(snow, 5.7, 0, 1.15, 0.34, 0.14, 0.26);
    lump(shade, 1.15, 0, 5.55, 0.32, 0.11, 0.24);
    lump(snow, 5.55, 0, 5.6, 0.3, 0.13, 0.22);

    return group;
  },
};
