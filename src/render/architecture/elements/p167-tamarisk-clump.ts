import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p167-tamarisk-clump',
  name: 'Tamarisk clump',
  place: 'Syria pump station',
  footprint: { w: 3.9, d: 3.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b4', roughness: 0.97 });
    const sandDeep = lib.color('#d9c4a4', { roughness: 0.95 });
    const stemMat = lib.color('#8a7358', { roughness: 0.92 });
    const leaf = lib.color('#8d9784', { roughness: 0.9 });
    const leafPale = lib.color('#a3aa96', { roughness: 0.88 });
    const leafDark = lib.color('#6e7868', { roughness: 0.92 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(3.7, 3.5, 1.3)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.95, 0.01, 1.85);
    group.add(ground);

    const stems: Array<[number, number, number]> = [
      [1.9, 1.75, 1.82],
      [1.35, 1.4, 1.45],
      [2.45, 1.55, 1.55],
      [1.6, 2.2, 1.4],
      [2.3, 2.25, 1.5],
      [0.85, 1.7, 1.1],
      [2.95, 1.85, 1.15],
      [1.2, 2.45, 0.95],
      [2.7, 2.5, 1.05],
      [1.85, 2.7, 0.9],
      [2.15, 0.85, 0.85],
      [0.6, 2.3, 0.72],
      [3.25, 1.4, 0.78],
      [1.45, 0.7, 0.68],
      [2.6, 1.05, 0.8],
      [2.95, 2.95, 0.7],
    ];
    const foliage = [leaf, leafPale, leafDark];

    stems.forEach(([sx, sz, sh], i) => {
      const stem = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.018, 0.032, sh, 5)),
        stemMat,
      );
      stem.position.set(sx, sh / 2, sz);
      group.add(stem);
      const twig = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.01, 0.016, sh * 0.55, 4)),
        stemMat,
      );
      twig.position.set(sx + 0.06, sh * 0.62, sz - 0.04);
      twig.rotation.z = 0.25;
      group.add(twig);

      const mat = foliage[i % foliage.length]!;
      addBox(lib, group, mat, sx - 0.28, sh - 0.22, sz - 0.22, 0.58, 0.2, 0.46, 0.3);
      addBox(lib, group, i % 2 === 0 ? leafPale : leafDark, sx - 0.14, sh - 0.05, sz - 0.12, 0.32, 0.18, 0.28, 0.25);
      addBox(lib, group, sandDeep, sx - 0.16, 0, sz - 0.14, 0.34, 0.12 + (i % 3) * 0.04, 0.3, 0.3);
    });

    addBox(lib, group, sand, 1.35, 0, 1.45, 0.9, 0.28, 0.7, 0.45);
    addBox(lib, group, sandDeep, 1.9, 0, 1.85, 0.7, 0.22, 0.55, 0.4);
    addBox(lib, group, sand, 2.2, 0, 1.3, 0.55, 0.16, 0.4, 0.35);

    return group;
  },
};
