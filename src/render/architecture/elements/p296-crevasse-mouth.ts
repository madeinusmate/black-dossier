import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p296-crevasse-mouth',
  name: 'Crevasse mouth',
  place: 'Arctic station',
  footprint: { w: 11.6, d: 7 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.color('#f7f9fc', { roughness: 0.93 });
    const shade = lib.color('#d5deea', { roughness: 0.95 });
    const bridge = lib.color('#f4f7fb', { roughness: 0.9 });
    const inner = lib.color('#1a4560', { roughness: 0.55 });
    const dark = lib.color('#070b10', { roughness: 0.96 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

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

    const cz = 3.45;
    const sections: Array<[number, number, number, number]> = [
      [1.55, 2.05, 0.98, 0.46],
      [3.6, 2.05, 0.8, 0.36],
      [5.65, 2.05, 0.72, 0.32],
      [7.7, 2.15, 0.6, 0.26],
    ];
    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      if (!section) continue;
      const [x, w, half, darkHalf] = section;
      box(dark, w, 0.05, darkHalf * 2, x, 0.015, cz - darkHalf);
      const innerHalf = half * 0.62;
      box(inner, w, 0.12, innerHalf - darkHalf, x, 0.04, cz - innerHalf);
      box(inner, w, 0.12, innerHalf - darkHalf, x, 0.04, cz + darkHalf);
      box(ice, w, 0.2, half - innerHalf, x, 0.08, cz - half);
      box(ice, w, 0.2, half - innerHalf, x, 0.08, cz + innerHalf);
      const lipZ = cz - half - 0.32;
      const lipZ2 = cz + half + 0.32;
      lump(i % 2 === 0 ? snow : shade, x + w * 0.3, 0, lipZ, 0.38, 0.22 + n01(i, 1) * 0.16, 0.3);
      lump(i % 2 === 0 ? shade : snow, x + w * 0.72, 0, lipZ - 0.08, 0.32, 0.16 + n01(i, 2) * 0.12, 0.26);
      lump(snow, x + w * 0.35, 0, lipZ2, 0.36, 0.2 + n01(i, 3) * 0.14, 0.28);
      lump(shade, x + w * 0.75, 0, lipZ2 + 0.06, 0.3, 0.15 + n01(i, 4) * 0.12, 0.24);
    }

    const sag: Array<[number, number, number, number]> = [
      [2.28, 0.42, 0.42, 0.16],
      [2.82, 0.32, 0.24, 0.1],
      [3.28, 0.26, 0.1, 0.07],
      [3.7, 0.3, 0.22, 0.09],
      [4.15, 0.4, 0.4, 0.15],
    ];
    for (let i = 0; i < sag.length; i++) {
      const part = sag[i];
      if (!part) continue;
      box(i % 2 === 0 ? bridge : snow, 1.25, part[3], part[1], 4.2, part[2], part[0]);
    }
    box(shade, 0.4, 0.06, 0.22, 4.55, 0.12, 3.22);
    box(bridge, 0.28, 0.08, 0.18, 5.15, 0.06, 3.35);
    box(snow, 0.22, 0.07, 0.16, 4.85, 0.07, 3.7);

    lump(snow, 0.7, 0, 1.1, 0.4, 0.16, 0.32);
    lump(shade, 10.6, 0, 1.3, 0.45, 0.18, 0.34);
    lump(snow, 10.5, 0, 5.8, 0.42, 0.15, 0.3);
    lump(shade, 0.85, 0, 5.9, 0.38, 0.14, 0.28);

    return group;
  },
};
