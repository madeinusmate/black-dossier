import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p361-dragon-teeth',
  name: 'Dragon teeth',
  place: 'Bornholmer',
  footprint: { w: 12.8, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const grass = lib.standard('grass', { tint: '#5a7040', roughness: 0.98 });
    const dirt = lib.standard('dirt', { tint: '#6a5438', roughness: 0.97 });
    const concrete = lib.standard('concrete', { tint: '#9a968e', roughness: 0.93 });
    const stain = lib.standard('concrete', { tint: '#7e7a72', roughness: 0.96 });
    const moss = lib.standard('foliage', { tint: '#3f6a32', roughness: 0.95 });
    const blade = lib.color('#6d8a48', { roughness: 0.9 });

    addBox(lib, group, grass, 0, 0, 0, 12.8, 0.045, 5.6, 0.7);

    const toothGeo = lib.track(new THREE.ConeGeometry(0.58, 1.02, 4));
    const placeTooth = (x: number, z: number, mossy: boolean): void => {
      addBox(lib, group, dirt, x - 0.5, 0.03, z - 0.5, 1.0, 0.03, 1.0, 0.3);
      const tooth = new THREE.Mesh(toothGeo, mossy ? stain : concrete);
      tooth.position.set(x, 0.56, z);
      tooth.rotation.y = Math.PI / 4;
      group.add(tooth);
      if (mossy) {
        addBox(lib, group, moss, x - 0.22, 0.08, z + 0.02, 0.32, 0.07, 0.26, 0.2);
        addBox(lib, group, moss, x - 0.08, 0.16, z + 0.12, 0.16, 0.05, 0.14, 0.15);
      }
    };

    const rowA = [1.15, 2.85, 4.55, 6.25, 7.95, 9.65, 11.35];
    const rowB = [2.0, 3.7, 5.4, 7.1, 8.8, 10.5];
    rowA.forEach((x, i) => placeTooth(x, 1.45, i % 2 === 0));
    rowB.forEach((x, i) => placeTooth(x, 3.6, i % 2 === 1));

    const tufts: Array<[number, number]> = [
      [1.95, 2.45],
      [3.65, 2.5],
      [5.35, 2.4],
      [7.05, 2.55],
      [8.75, 2.42],
      [10.45, 2.5],
      [1.2, 2.7],
      [6.3, 2.85],
      [11.2, 2.65],
      [4.5, 4.55],
      [8.0, 4.6],
    ];
    for (const [x, z] of tufts) {
      const clump = new THREE.Group();
      addBox(lib, clump, blade, 0, 0, 0, 0.02, 0.22, 0.045, 0.1);
      addBox(lib, clump, blade, 0.04, 0, 0.02, 0.018, 0.16, 0.04, 0.1);
      addBox(lib, clump, blade, -0.02, 0, 0.03, 0.016, 0.18, 0.03, 0.1);
      clump.position.set(x, 0.05, z);
      clump.rotation.y = x * 0.4;
      group.add(clump);
    }

    return group;
  },
};
