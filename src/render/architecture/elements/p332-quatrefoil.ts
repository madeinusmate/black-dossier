import * as THREE from 'three';
import { finishWall } from '../masonry';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p332-quatrefoil',
  name: 'Quatrefoil',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.6, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p332-quatrefoil';
    const brick = lib.standard('brick', { tint: '#9a4034', roughness: 0.94 });
    const stone = lib.standard('rock', { tint: '#f0ebe2', roughness: 0.72 });
    const stoneDim = lib.standard('rock', { tint: '#d9d2c4', roughness: 0.8 });
    const dark = lib.color('#14161a', { roughness: 0.9 });
    const iron = lib.color('#1a1c1f', { roughness: 0.4, metalness: 0.74 });

    put(group, lib, brick, 0.18, 0, 1.25, 3.24, 3.4, 0.72, 0.32);
    put(group, lib, stoneDim, 0.18, 0, 1.18, 3.24, 0.16, 0.12, 0.3);
    put(group, lib, stone, 0.7, 1.15, 1.08, 2.2, 2.05, 0.16, 0.4);

    const cx = 1.8;
    const cy = 2.22;
    const lobe = (x: number, y: number): void => {
      const hole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 16)), dark);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(x, y, 1.22);
      group.add(hole);
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.24, 0.045, 6, 18)), stone);
      ring.position.set(x, y, 1.04);
      group.add(ring);
    };
    lobe(cx, cy + 0.26);
    lobe(cx, cy - 0.26);
    lobe(cx - 0.26, cy);
    lobe(cx + 0.26, cy);
    put(group, lib, dark, cx - 0.2, cy - 0.2, 1.12, 0.4, 0.4, 0.22, 0.2);

    put(group, lib, stone, 0.62, 1.08, 1.02, 0.16, 2.18, 0.14, 0.25);
    put(group, lib, stone, 2.82, 1.08, 1.02, 0.16, 2.18, 0.14, 0.25);
    put(group, lib, stone, 0.78, 3.1, 1.02, 2.04, 0.16, 0.14, 0.25);
    put(group, lib, stone, 0.78, 1.02, 1.02, 2.04, 0.14, 0.16, 0.25);

    put(group, lib, iron, 1.42, 2.2, 0.96, 0.76, 0.035, 0.04, 0.08);

    put(group, lib, stone, 1.02, 1.48, 0.48, 1.28, 0.08, 0.82, 0.3);
    put(group, lib, stoneDim, 2.15, 1.42, 0.55, 0.22, 0.06, 0.32, 0.2);
    put(group, lib, iron, 1.28, 1.16, 0.72, 0.07, 0.34, 0.32, 0.1);
    put(group, lib, iron, 1.2, 1.1, 0.78, 0.22, 0.06, 0.18, 0.1);
    put(group, lib, dark, 1.45, 1.36, 1.16, 0.7, 0.08, 0.08, 0.15);

    finishWall(group, lib, 'istrian', 0.18, 1.25, 3.24, 3.4, 0.72);
    return group;
  },
};
