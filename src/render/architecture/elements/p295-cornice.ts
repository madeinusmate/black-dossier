import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p295-cornice',
  name: 'Cornice',
  place: 'Arctic station',
  footprint: { w: 9.2, d: 6.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.color('#f6f8fb', { roughness: 0.93 });
    const shade = lib.color('#d0dbe8', { roughness: 0.95 });
    const packed = lib.color('#e7eef6', { roughness: 0.9 });
    const shadow = lib.color('#3e5162', { roughness: 0.96 });
    const crackDark = lib.color('#1c3344', { roughness: 0.9 });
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

    lump(snow, 0.75, 0, 1.25, 0.45, 0.22, 0.4);
    lump(shade, 1.35, 0, 3.05, 0.55, 0.36, 0.48);
    lump(snow, 1.55, 0, 5.15, 0.48, 0.42, 0.42);
    lump(shade, 2.25, 0, 1.85, 0.5, 0.58, 0.42);
    lump(snow, 2.65, 0, 4.05, 0.46, 0.72, 0.48);
    lump(packed, 3.15, 0, 2.45, 0.38, 0.86, 0.38);
    lump(shade, 3.2, 0, 5.25, 0.4, 0.64, 0.36);
    lump(snow, 1.9, 0.4, 3.4, 0.35, 0.22, 0.3);
    lump(shade, 2.5, 0.55, 2.2, 0.28, 0.16, 0.24);

    box(packed, 0.7, 0.55, 1.3, 2.7, 0.15, 0.55);
    box(snow, 0.65, 0.8, 1.15, 2.85, 0.2, 1.9);
    box(shade, 0.6, 0.95, 1.2, 2.9, 0.18, 3.15);
    box(packed, 0.55, 0.7, 1.25, 2.95, 0.22, 4.45);
    box(snow, 0.5, 0.5, 0.9, 3.05, 0.35, 5.6);

    box(crackDark, 0.1, 0.72, 5.6, 3.58, 0.38, 0.6);
    box(ice, 0.05, 0.66, 5.35, 3.7, 0.42, 0.72);
    box(ice, 0.04, 0.28, 1.1, 3.66, 0.55, 2.4);

    const lips: Array<[number, number, number, number, number, number]> = [
      [3.98, 1.5, 0.45, 1.05, 0.96, 0.26],
      [4.05, 1.8, 1.55, 1.05, 1.0, 0.22],
      [3.96, 2.05, 2.65, 1.05, 0.92, 0.28],
      [4.08, 1.65, 3.75, 1.1, 1.02, 0.2],
      [4.02, 1.55, 4.95, 1.15, 0.94, 0.24],
    ];
    for (let i = 0; i < lips.length; i++) {
      const lip = lips[i];
      if (!lip) continue;
      const [x, w, z, d, y, h] = lip;
      box(i % 2 === 0 ? snow : packed, w, h, d, x, y, z);
      box(shade, w * 0.48, 0.09, d * 0.55, x + w * 0.28, y + h, z + d * 0.22);
      box(snow, 0.34, 0.16, d * 0.78, x + w - 0.06, y - 0.12, z + d * 0.1);
      box(shadow, w * 0.46, 0.05, d * 0.68, x + w * 0.48, y - 0.07, z + d * 0.15);
      box(shadow, 0.3, 0.045, d * 0.58, x + w - 0.04, y - 0.18, z + d * 0.2);
      lump(snow, x + w * 0.45, y + h, z + d * 0.5, 0.26, 0.07 + (i % 3) * 0.025, 0.2);
    }

    lump(snow, 3.88, 0.92, 1.7, 0.2, 0.1, 0.16);
    lump(packed, 3.9, 0.96, 4.4, 0.18, 0.09, 0.16);

    lump(shade, 7.05, 0, 1.45, 0.48, 0.14, 0.36);
    lump(snow, 7.55, 0, 3.15, 0.52, 0.18, 0.4);
    lump(shade, 8.15, 0, 5.05, 0.42, 0.12, 0.34);
    lump(snow, 6.95, 0, 5.35, 0.38, 0.16, 0.32);
    lump(packed, 8.4, 0, 2.05, 0.34, 0.1, 0.28);

    return group;
  },
};
