import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p324-corner-guard',
  name: 'Corner guard',
  place: 'Venice',
  footprint: { w: 2.6, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#f2eee4', { roughness: 0.84 });
    const stoneShade = lib.color('#ddd6c8', { roughness: 0.9 });
    const pave = lib.color('#e4dfd4', { roughness: 0.92 });
    const plateMat = lib.track(
      new THREE.MeshStandardMaterial({ color: '#d5d8de', roughness: 0.14, metalness: 0.9, side: THREE.DoubleSide }),
    );
    const plateBack = lib.track(
      new THREE.MeshStandardMaterial({ color: '#8e939a', roughness: 0.28, metalness: 0.8, side: THREE.DoubleSide }),
    );
    const boltMat = lib.color('#2a2e32', { roughness: 0.35, metalness: 0.7 });

    const arrisX = 0.95;
    const arrisZ = 0.88;
    const radius = 0.2;
    const cx = arrisX + radius;
    const cz = arrisZ + radius;

    box(lib, group, pave, 2.6, 0.06, 2.6, 0, 0, 0, 0.6);
    box(lib, group, stone, 1.28, 1.68, 0.34, cx - 0.04, 0.06, arrisZ, 0.55);
    box(lib, group, stone, 0.34, 1.68, 1.22, arrisX, 0.06, cz - 0.04, 0.55);
    box(lib, group, stoneShade, 0.22, 0.1, 0.34, cx - 0.04, 0.06, arrisZ, 0.2);
    box(lib, group, stoneShade, 0.34, 0.1, 0.22, arrisX, 0.06, cz - 0.04, 0.2);

    const outer = new THREE.Mesh(
      lib.track(new THREE.CylinderGeometry(0.21, 0.21, 0.32, 14, 1, true, Math.PI, Math.PI / 2)),
      plateMat,
    );
    outer.position.set(cx, 0.5, cz);
    group.add(outer);
    const inner = new THREE.Mesh(
      lib.track(new THREE.CylinderGeometry(0.188, 0.188, 0.32, 14, 1, true, Math.PI, Math.PI / 2)),
      plateBack,
    );
    inner.position.set(cx, 0.5, cz);
    group.add(inner);

    const boltAt = (x: number, y: number, z: number, axis: 'x' | 'z'): void => {
      const bolt = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 6)), boltMat);
      if (axis === 'z') bolt.rotation.x = Math.PI / 2;
      else bolt.rotation.z = Math.PI / 2;
      bolt.position.set(x, y, z);
      group.add(bolt);
    };
    boltAt(1.28, 0.4, 0.87, 'z');
    boltAt(1.28, 0.6, 0.87, 'z');
    boltAt(0.94, 0.4, 1.22, 'x');
    boltAt(0.94, 0.6, 1.22, 'x');
    return group;
  },
};
