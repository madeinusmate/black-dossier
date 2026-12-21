import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  id: 'p123-number-tile',
  name: 'Number tile',
  place: 'Algiers casbah',
  footprint: { w: 1.7, d: 0.55 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#efe6c8', { roughness: 0.94, metalness: 0.02 });
    const limeDark = lib.color('#d9d0b4', { roughness: 0.96, metalness: 0.02 });
    const limeWet = lib.color('#f4f0e2', { roughness: 0.88, metalness: 0.02 });
    const timber = lib.color('#5c4030', { roughness: 0.86, metalness: 0.05 });
    const timberDark = lib.color('#3a281c', { roughness: 0.9, metalness: 0.06 });
    const gap = lib.color('#1c1612', { roughness: 0.95, metalness: 0.04 });
    const tile = lib.color('#f4f7fb', { roughness: 0.4, metalness: 0.08 });
    const blue = lib.color('#1d4e89', { roughness: 0.38, metalness: 0.1 });
    const crack = lib.color('#5c564c', { roughness: 0.96, metalness: 0.03 });

    box(lib, group, lime, 0.08, 0, 0.06, 1.52, 2.15, 0.28);
    box(lib, group, limeDark, 0.08, 0, 0.32, 0.55, 0.7, 0.03);
    box(lib, group, gap, 0.14, 0.02, 0.32, 0.42, 1.95, 0.045);
    box(lib, group, timber, 0.1, 0, 0.06, 0.06, 2.05, 0.34);
    box(lib, group, timber, 0.5, 0, 0.06, 0.06, 2.05, 0.34);
    box(lib, group, timberDark, 0.1, 1.95, 0.06, 0.46, 0.08, 0.34);
    box(lib, group, timberDark, 0.16, 0.9, 0.35, 0.38, 0.04, 0.06);

    box(lib, group, tile, 0.78, 1.42, 0.34, 0.2, 0.2, 0.02);
    box(lib, group, blue, 0.8, 1.56, 0.358, 0.07, 0.012, 0.006);
    box(lib, group, blue, 0.828, 1.46, 0.358, 0.014, 0.1, 0.006);
    box(lib, group, blue, 0.8, 1.46, 0.358, 0.045, 0.012, 0.006);
    box(lib, group, blue, 0.9, 1.56, 0.358, 0.05, 0.012, 0.006);
    box(lib, group, blue, 0.9, 1.5, 0.358, 0.05, 0.012, 0.006);
    box(lib, group, blue, 0.9, 1.46, 0.358, 0.05, 0.012, 0.006);
    box(lib, group, blue, 0.9, 1.472, 0.358, 0.014, 0.1, 0.006);
    box(lib, group, blue, 0.936, 1.472, 0.358, 0.014, 0.1, 0.006);

    const split = box(lib, group, crack, 0.84, 1.5, 0.362, 0.14, 0.012, 0.008);
    split.rotation.z = 0.62;
    box(lib, group, crack, 0.9, 1.48, 0.36, 0.01, 0.06, 0.012);

    box(lib, group, limeWet, 0.74, 1.46, 0.33, 0.08, 0.14, 0.05);
    box(lib, group, lime, 0.76, 1.58, 0.345, 0.05, 0.06, 0.03);
    box(lib, group, limeDark, 0.7, 1.4, 0.3, 0.12, 0.08, 0.04);

    finishWall(group, lib, 'limestone', 0.08, 0.06, 1.52, 2.15, 0.28);
    return group;
  },
};
