import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p476-coal-box',
  name: 'Coal box',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 4.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const add = (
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
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const yard = lib.color('#5e564c', { roughness: 0.96 });
    const stair = lib.color('#9a958c', { roughness: 0.9 });
    const stairDark = lib.color('#7c7870', { roughness: 0.92 });
    const wall = lib.color('#c8bba6', { roughness: 0.88 });
    const door = lib.color('#3a2c22', { roughness: 0.84 });
    const frame = lib.color('#2a2118', { roughness: 0.8 });
    const chest = lib.color('#161310', { roughness: 0.78 });
    const lid = lib.color('#221c18', { roughness: 0.74 });
    const hinge = lib.color('#8d9298', { roughness: 0.38, metalness: 0.7 });
    const coal = lib.color('#121212', { roughness: 0.95 });
    const dust = lib.color('#2c2926', { roughness: 1 });
    const handle = lib.color('#6a6248', { roughness: 0.55, metalness: 0.35 });

    add(yard, 0, 0, 0, 4.8, 0.04, 3.6);
    add(wall, 0.15, 0, 3.05, 4.45, 2.45, 0.28);
    add(frame, 0.36, 0.58, 2.92, 1.06, 1.78, 0.08);
    add(door, 0.46, 0.62, 2.96, 0.86, 1.66, 0.07);
    add(handle, 1.14, 1.4, 2.9, 0.06, 0.12, 0.08);
    add(stair, 0.34, 0.04, 2.68, 1.12, 0.54, 0.36);
    add(stairDark, 0.34, 0.54, 2.66, 1.16, 0.08, 0.4);

    const treads = [
      [0.28, 0.04, 1.12],
      [0.32, 0.18, 1.54],
      [0.36, 0.32, 1.96],
      [0.4, 0.46, 2.36],
    ];
    for (let i = 0; i < treads.length; i += 1) {
      const tread = treads[i];
      if (!tread) continue;
      const x = tread[0] ?? 0;
      const y = tread[1] ?? 0;
      const z = tread[2] ?? 0;
      add(stair, x, y, z, 1.2 - i * 0.06, 0.14, 0.46);
      add(stairDark, x, y + 0.12, z, 1.2 - i * 0.06, 0.02, 0.06);
    }

    add(chest, 2.2, 0.04, 1.82, 1.7, 0.7, 0.98);
    add(chest, 2.26, 0.16, 1.76, 0.06, 0.5, 0.06);
    add(chest, 3.78, 0.16, 1.76, 0.06, 0.5, 0.06);
    add(lid, 2.16, 0.74, 1.78, 1.78, 0.07, 1.04);
    add(hinge, 2.45, 0.7, 2.72, 0.16, 0.14, 0.1);
    add(hinge, 2.95, 0.7, 2.72, 0.16, 0.14, 0.1);
    add(hinge, 3.5, 0.7, 2.72, 0.16, 0.14, 0.1);
    add(hinge, 2.48, 0.78, 2.74, 0.1, 0.04, 0.06);
    add(hinge, 2.98, 0.78, 2.74, 0.1, 0.04, 0.06);
    add(hinge, 3.53, 0.78, 2.74, 0.1, 0.04, 0.06);
    add(handle, 2.9, 0.78, 1.74, 0.28, 0.04, 0.06);

    add(dust, 2.05, 0.04, 1.45, 1.9, 0.015, 0.4);
    add(dust, 3.85, 0.04, 1.9, 0.35, 0.012, 0.7);
    add(dust, 2.4, 0.81, 1.9, 0.55, 0.012, 0.22);
    add(coal, 2.15, 0.04, 1.5, 0.16, 0.1, 0.12);
    add(coal, 2.38, 0.04, 1.62, 0.12, 0.08, 0.14);
    add(coal, 3.7, 0.04, 1.58, 0.14, 0.09, 0.11);
    add(coal, 3.55, 0.04, 1.42, 0.1, 0.07, 0.1);
    add(dust, 3.95, 0.2, 3.02, 0.04, 0.55, 0.16);

    return group;
  },
};
