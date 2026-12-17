import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p293-two-kinds-of-track',
  name: 'Two kinds of track',
  place: 'Arctic station',
  footprint: { w: 9.6, d: 8.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#d5deea', { roughness: 0.95 });
    const lip = lib.color('#e7eef5', { roughness: 0.92 });
    const skiShadow = lib.color('#7ea3bf', { roughness: 0.86 });
    const bootShadow = lib.color('#2c4a62', { roughness: 0.9 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const field: Array<[number, number, number, number, number]> = [
      [1.1, 1.0, 0.55, 0.16, 0.4],
      [2.4, 1.4, 0.6, 0.2, 0.45],
      [3.6, 0.9, 0.5, 0.14, 0.35],
      [7.2, 1.2, 0.55, 0.18, 0.4],
      [8.4, 1.6, 0.5, 0.15, 0.38],
      [1.3, 5.2, 0.6, 0.22, 0.45],
      [2.6, 6.4, 0.55, 0.18, 0.5],
      [3.4, 7.3, 0.45, 0.16, 0.4],
      [7.0, 5.6, 0.6, 0.24, 0.48],
      [8.2, 6.8, 0.55, 0.2, 0.42],
      [1.5, 7.5, 0.4, 0.14, 0.35],
      [8.5, 4.6, 0.4, 0.12, 0.32],
      [0.9, 2.15, 0.35, 0.12, 0.3],
      [8.55, 7.6, 0.32, 0.1, 0.28],
    ];
    for (let i = 0; i < field.length; i++) {
      const f = field[i];
      if (!f) continue;
      lump(i % 2 === 0 ? snow : shade, f[0], 0, f[1], f[2], f[3], f[4]);
    }

    for (let i = 0; i < 10; i++) {
      const x = 0.35 + i * 0.9;
      const rise = 0.07 + n01(i, 1) * 0.07;
      box(skiShadow, 0.88, 0.035, 0.14, x, 0.015, 3.08);
      box(skiShadow, 0.88, 0.035, 0.14, x, 0.015, 3.58);
      box(ice, 0.88, 0.02, 0.08, x, 0.04, 3.11);
      box(ice, 0.88, 0.02, 0.08, x, 0.04, 3.61);
      const crossing = x > 4.7 && x < 5.9;
      if (!crossing) {
        box(lip, 0.82, rise, 0.12, x + 0.03, 0.02, 2.88);
        box(shade, 0.78, rise * 0.7, 0.1, x + 0.05, 0.02, 3.26);
        box(lip, 0.8, rise * 0.9, 0.11, x + 0.02, 0.02, 3.76);
        box(snow, 0.76, rise * 0.65, 0.1, x + 0.06, 0.02, 3.42);
      }
    }

    const prints = [0.55, 1.15, 1.75, 2.35, 2.95, 3.2, 3.7, 4.35, 4.95, 5.55, 6.2, 6.85, 7.5];
    for (let i = 0; i < prints.length; i++) {
      const z = prints[i] ?? 0;
      const onSki = Math.abs(z - 3.15) < 0.2 || Math.abs(z - 3.65) < 0.2;
      const wallH = onSki ? 0.24 : 0.18;
      const px = 5.08;
      box(bootShadow, 0.34, 0.04, 0.2, px, 0.02, z);
      box(bootShadow, 0.22, 0.035, 0.14, px + 0.06, 0.025, z + 0.2);
      box(snow, 0.07, wallH, 0.34, px - 0.06, 0.02, z - 0.02);
      box(shade, 0.07, wallH * 0.92, 0.34, px + 0.32, 0.02, z - 0.02);
      box(lip, 0.36, wallH * 0.85, 0.07, px - 0.01, 0.02, z - 0.06);
      if (onSki) box(skiShadow, 0.36, 0.025, 0.12, px - 0.01, 0.055, z + 0.02);
    }

    return group;
  },
};
