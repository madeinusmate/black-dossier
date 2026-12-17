import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

type Lib = Parameters<ArchitectureElement['build']>[0];

const box = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const cyl = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: 'x' | 'y' | 'z',
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p501-formwork-stack',
  name: 'Formwork stack',
  place: 'Bratsk dam',
  footprint: { w: 6.6, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#542016', { roughness: 0.95, metalness: 0.02 });
    const concrete = lib.color('#b5b1a5', { roughness: 0.92, metalness: 0.02 });
    const ply = lib.color('#c4a36a', { roughness: 0.86, metalness: 0.03 });
    const plyDark = lib.color('#8d6a3c', { roughness: 0.9, metalness: 0.03 });
    const steel = lib.color('#5c6166', { roughness: 0.45, metalness: 0.7 });
    const steelDark = lib.color('#3e4448', { roughness: 0.5, metalness: 0.62 });
    const paint = lib.color('#a33a28', { roughness: 0.7, metalness: 0.08 });

    box(lib, group, mud, 0, 0, 0, 6.6, 0.05, 4.4);
    box(lib, group, concrete, 0.3, 0.05, 0.3, 2.7, 0.08, 1.55);

    let y = 0.13;
    for (let i = 0; i < 16; i += 1) {
      box(lib, group, i % 2 === 0 ? ply : plyDark, 0.4, y, 0.42, 2.44, 0.018, 1.22);
      y += 0.018;
      if (i === 5 || i === 11) {
        box(lib, group, steel, 0.38, y, 0.4, 2.48, 0.04, 1.26);
        y += 0.04;
        for (let r = 0; r < 4; r += 1) {
          box(lib, group, steelDark, 0.55 + r * 0.55, y - 0.04, 0.38, 0.04, 0.04, 1.3);
        }
      }
    }
    box(lib, group, mudDark, 0.4, 0.13, 0.4, 2.44, 0.06, 0.08);

    for (let i = 0; i < 8; i += 1) {
      const x = 3.45 + i * 0.07;
      box(lib, group, i % 2 === 0 ? steel : steelDark, x, 0.12, 0.5, 0.055, 1.62, 2.35);
      box(lib, group, mud, x, 0.12, 0.5, 0.055, 0.18, 2.35);
    }
    box(lib, group, steel, 3.35, 0.08, 0.42, 0.7, 0.08, 0.12);
    box(lib, group, steel, 3.35, 0.08, 2.78, 0.7, 0.08, 0.12);

    const glyphs: Record<string, string[]> = {
      '5': ['111', '100', '111', '001', '111'],
      '9': ['111', '101', '111', '001', '111'],
    };
    const stamp = (digit: string, oz: number) => {
      const rows = glyphs[digit];
      if (!rows) return;
      for (let ry = 0; ry < rows.length; ry += 1) {
        const row = rows[ry];
        if (!row) continue;
        for (let rx = 0; rx < 3; rx += 1) {
          if (row[rx] !== '1') continue;
          box(lib, group, paint, 3.99, 0.72 + (4 - ry) * 0.07, oz + rx * 0.07, 0.03, 0.06, 0.06);
        }
      }
    };
    stamp('5', 1.15);
    stamp('9', 1.48);

    box(lib, group, steel, 0.55, 0.05, 2.85, 2.2, 0.1, 0.14);
    box(lib, group, steelDark, 0.55, 0.15, 2.88, 2.2, 0.06, 0.08);
    box(lib, group, plyDark, 1.1, 0.05, 3.25, 0.9, 0.08, 0.7);
    cyl(lib, group, steel, 5.5, 0.16, 3.5, 0.1, 0.55, 'z');
    box(lib, group, mudDark, 4.6, 0.04, 0.35, 1.6, 0.04, 3.6);

    return group;
  },
};
