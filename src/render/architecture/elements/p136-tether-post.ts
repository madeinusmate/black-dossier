import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 2.8;
const D = 2.7;

export const element: ArchitectureElement = {
  id: 'p136-tether-post',
  name: 'Tether post',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const plaster = lib.color('#eadcbe', { roughness: 0.94 });
    const plasterShade = lib.color('#d5c6a6', { roughness: 0.96 });
    const worn = lib.color('#6e6458', { roughness: 0.98 });
    const wornDeep = lib.color('#4a433c', { roughness: 0.99 });
    const timber = lib.color('#8a8d90', { roughness: 0.86 });
    const timberDark = lib.color('#5c6064', { roughness: 0.9 });
    const iron = lib.color('#5a5e62', { roughness: 0.45, metalness: 0.62 });
    const ironDark = lib.color('#3a3e42', { roughness: 0.5, metalness: 0.5 });
    const bowl = lib.color('#8d6234', { roughness: 0.78 });
    const bowlDark = lib.color('#3a2a1c', { roughness: 0.7 });
    const water = lib.color('#3d4e52', { roughness: 0.18, metalness: 0.1 });
    const parapet = lib.color('#f0e4c8', { roughness: 0.9 });

    box(plaster, 0, 0, 0, W, 0.06, D);
    box(plasterShade, 0.2, 0.06, 0.3, 0.8, 0.012, 0.5);
    box(parapet, 0, 0.06, D - 0.22, W, 0.42, 0.22);
    box(parapet, 0, 0.06, 0, 0.14, 0.28, D - 0.22);

    const cx = 1.25;
    const cz = 1.35;
    for (let ring = 0; ring < 2; ring += 1) {
      const r = ring === 0 ? 0.42 : 0.68;
      const n = ring === 0 ? 8 : 14;
      const mat = ring === 0 ? wornDeep : worn;
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * r;
        const z = cz + Math.sin(a) * r;
        box(mat, x - 0.09, 0.06, z - 0.06, 0.18, 0.012, 0.12);
      }
    }
    box(wornDeep, cx - 0.16, 0.062, cz - 0.16, 0.32, 0.01, 0.32);

    box(timberDark, cx - 0.07, 0.07, cz - 0.07, 0.14, 0.04, 0.14);
    box(timber, cx - 0.055, 0.11, cz - 0.055, 0.11, 0.78, 0.11);
    box(timberDark, cx - 0.04, 0.5, cz - 0.06, 0.08, 0.12, 0.12);
    box(timber, cx - 0.07, 0.86, cz - 0.07, 0.14, 0.04, 0.14);

    const ringY = 0.58;
    box(iron, cx - 0.1, ringY, cz - 0.1, 0.2, 0.03, 0.028);
    box(iron, cx - 0.1, ringY, cz + 0.072, 0.2, 0.03, 0.028);
    box(iron, cx - 0.1, ringY, cz - 0.1, 0.028, 0.03, 0.2);
    box(ironDark, cx + 0.072, ringY, cz - 0.1, 0.028, 0.03, 0.2);

    box(ironDark, cx - 0.015, 0.16, cz - 0.14, 0.03, 0.42, 0.03);
    const links: Array<[number, number, number]> = [
      [cx - 0.02, cz - 0.22, 0.2],
      [cx + 0.08, cz - 0.32, 0.7],
      [cx + 0.18, cz - 0.4, 0.35],
      [cx + 0.3, cz - 0.46, 0.9],
      [cx + 0.42, cz - 0.5, 0.4],
      [cx + 0.54, cz - 0.58, 1.0],
      [cx + 0.62, cz - 0.7, 0.55],
    ];
    links.forEach(([x, z, yaw]) => {
      const mesh = box(iron, x, 0.065, z, 0.1, 0.02, 0.035);
      mesh.rotation.y = yaw;
    });

    const bx = 1.95;
    const bz = 0.42;
    box(bowlDark, bx, 0.06, bz, 0.36, 0.06, 0.3);
    box(bowl, bx, 0.12, bz, 0.36, 0.1, 0.03);
    box(bowl, bx, 0.12, bz + 0.27, 0.36, 0.1, 0.03);
    box(bowl, bx, 0.12, bz, 0.03, 0.1, 0.3);
    box(bowl, bx + 0.33, 0.12, bz, 0.03, 0.1, 0.3);
    box(water, bx + 0.04, 0.14, bz + 0.04, 0.28, 0.03, 0.22);

    return group;
  },
};
