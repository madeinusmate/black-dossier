import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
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
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p119-fish-crates',
  name: 'Fish crates',
  place: 'Algiers casbah',
  footprint: { w: 1.85, d: 1.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const pale = lib.color('#eadcc4', { roughness: 0.84, metalness: 0.03 });
    const wood = lib.color('#cbb892', { roughness: 0.88, metalness: 0.04 });
    const wet = lib.color('#1c2830', { roughness: 0.42, metalness: 0.08 });
    const wetSheen = lib.color('#3d5560', { roughness: 0.28, metalness: 0.12 });
    const melt = lib.color('#d5e6ea', { roughness: 0.22, metalness: 0.04 });
    const iron = lib.color('#3e4448', { roughness: 0.5, metalness: 0.62 });
    const stone = lib.color('#b7b2a8', { roughness: 0.94, metalness: 0.03 });

    box(lib, group, stone, 0.08, 0, 0.08, 1.65, 0.03, 1.5);

    const crate = (x: number, y: number, z: number) => {
      const cw = 0.7;
      const cd = 0.46;
      const ch = 0.28;
      box(lib, group, wood, x, y, z, 0.04, ch, 0.04);
      box(lib, group, wood, x + cw - 0.04, y, z, 0.04, ch, 0.04);
      box(lib, group, wood, x, y, z + cd - 0.04, 0.04, ch, 0.04);
      box(lib, group, wood, x + cw - 0.04, y, z + cd - 0.04, 0.04, ch, 0.04);
      for (let i = 0; i < 4; i++) {
        box(lib, group, pale, x + 0.03, y + 0.015, z + 0.05 + i * 0.1, cw - 0.06, 0.016, 0.04);
      }
      for (let i = 0; i < 3; i++) {
        const sy = y + 0.07 + i * 0.08;
        box(lib, group, pale, x + 0.03, sy, z, cw - 0.06, 0.028, 0.016);
        box(lib, group, pale, x + 0.03, sy, z + cd - 0.016, cw - 0.06, 0.028, 0.016);
        box(lib, group, wood, x, sy, z + 0.03, 0.016, 0.028, cd - 0.06);
        box(lib, group, wood, x + cw - 0.016, sy, z + 0.03, 0.016, 0.028, cd - 0.06);
      }
    };

    crate(0.4, 0.03, 0.72);
    crate(0.48, 0.31, 0.78);
    crate(0.36, 0.59, 0.68);

    box(lib, group, melt, 0.5, 0.87, 0.78, 0.42, 0.012, 0.28);
    box(lib, group, wetSheen, 0.62, 0.62, 0.66, 0.08, 0.2, 0.02);

    box(lib, group, wet, 0.32, 0.03, 0.62, 0.95, 0.015, 0.28);
    box(lib, group, wet, 0.42, 0.03, 0.4, 0.7, 0.014, 0.24);
    box(lib, group, wetSheen, 0.52, 0.032, 0.24, 0.46, 0.012, 0.18);
    box(lib, group, wet, 0.6, 0.03, 0.12, 0.28, 0.016, 0.16);

    box(lib, group, iron, 0.55, 0.03, 0.06, 0.4, 0.02, 0.16);
    box(lib, group, wet, 0.58, 0.035, 0.08, 0.34, 0.012, 0.12);
    for (let i = 0; i < 5; i++) {
      box(lib, group, iron, 0.58 + i * 0.07, 0.045, 0.07, 0.015, 0.012, 0.14);
    }

    return group;
  },
};
