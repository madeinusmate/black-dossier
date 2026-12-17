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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addDisc = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  rx: number,
  rz: number,
  y: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1, 1, 0.02, 24)), mat);
  mesh.scale.set(rx, 1, rz);
  mesh.position.set(x, y, z);
  group.add(mesh);
};

const addRing = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  radius: number,
  tube: number,
  y: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.TorusGeometry(radius, tube, 6, 36)), mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p176-oil-rainbow',
  name: 'Oil rainbow',
  place: 'Syria pump station',
  footprint: { w: 5.4, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const grit = lib.color('#8a7860', { roughness: 0.95 });
    const pale = lib.color('#efe6d2', { roughness: 0.9 });
    const grease = lib.color('#12100e', { roughness: 0.16, metalness: 0.42 });
    const soot = lib.color('#2a241c', { roughness: 0.35, metalness: 0.2 });
    const violet = lib.color('#6a3878', { roughness: 0.22, metalness: 0.35 });
    const teal = lib.color('#2f6a62', { roughness: 0.2, metalness: 0.32 });
    const gold = lib.color('#c4a04a', { roughness: 0.24, metalness: 0.4 });
    const blue = lib.color('#3a5088', { roughness: 0.22, metalness: 0.34 });

    addBox(lib, group, sand, 0.12, 0, 0.12, 5.15, 0.04, 4.55, 0.8);

    const cx = 2.7;
    const cz = 2.4;
    addDisc(lib, group, grease, cx, cz, 0.72, 0.6, 0.055);
    addDisc(lib, group, grease, cx + 0.28, cz - 0.12, 0.48, 0.4, 0.06);
    addDisc(lib, group, soot, cx - 0.15, cz + 0.22, 1.05, 0.85, 0.05);
    addRing(lib, group, violet, cx + 0.04, cz - 0.02, 1.18, 0.028, 0.07);
    addRing(lib, group, teal, cx - 0.02, cz + 0.03, 1.28, 0.022, 0.074);
    addRing(lib, group, gold, cx + 0.03, cz, 1.38, 0.018, 0.078);
    addRing(lib, group, blue, cx, cz - 0.02, 1.48, 0.016, 0.082);

    const stones: Array<[number, number, number, number]> = [
      [1.35, 1.55, 0.07, 0.04],
      [3.9, 1.2, 0.05, 0.035],
      [4.05, 3.15, 0.06, 0.03],
      [1.55, 3.35, 0.05, 0.04],
      [2.15, 0.7, 0.08, 0.035],
      [3.4, 3.7, 0.06, 0.028],
      [4.5, 2.2, 0.04, 0.03],
      [0.7, 2.5, 0.07, 0.04],
    ];
    stones.forEach(([x, z, w, h], i) => {
      addBox(lib, group, i % 2 === 0 ? grit : pale, x, 0.04, z, w, h, w * 0.8, 0.08);
    });

    return group;
  },
};
