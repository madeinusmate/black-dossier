import * as THREE from 'three';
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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const cylY = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg = 10,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p386-fiaker-stand',
  name: 'Fiaker stand',
  place: 'Vienna canal',
  footprint: { w: 13, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p386-fiaker-stand';
    const stone = lib.standard('rock', { tint: '#d4cec2', roughness: 0.9 });
    const wet = lib.standard('rock', { tint: '#8d887e', roughness: 0.55 });
    const iron = lib.color('#1c1e22', { roughness: 0.42, metalness: 0.72 });
    const timber = lib.standard('planks', { tint: '#6a4a32', roughness: 0.84 });
    const timberDark = lib.standard('planks', { tint: '#3e2c22', roughness: 0.8 });
    const brass = lib.color('#c6a15a', { roughness: 0.34, metalness: 0.68 });
    const moss = lib.standard('foliage', { tint: '#3f5c34', roughness: 0.98 });
    const troughWater = lib.track(new THREE.MeshStandardMaterial({
      color: '#5a6848',
      transparent: true,
      opacity: 0.78,
      roughness: 0.22,
    }));
    const wheelWood = lib.standard('planks', { tint: '#5c4030', roughness: 0.78 });

    put(group, lib, stone, 0.25, 0, 0.3, 12.5, 0.08, 7.4, 0.9);
    put(group, lib, wet, 3.6, 0.08, 2.15, 5.8, 0.03, 3.5, 0.7);
    put(group, lib, wet, 0.4, 0.08, 5.8, 4.2, 0.025, 1.6, 0.6);

    put(group, lib, iron, 4.55, 0.38, 3.25, 3.9, 0.08, 1.35, 0.4);
    put(group, lib, iron, 4.55, 0.46, 3.25, 0.08, 0.42, 1.35, 0.3);
    put(group, lib, iron, 8.37, 0.46, 3.25, 0.08, 0.42, 1.35, 0.3);
    put(group, lib, iron, 4.55, 0.46, 3.25, 3.9, 0.42, 0.08, 0.3);
    put(group, lib, iron, 4.55, 0.46, 4.52, 3.9, 0.42, 0.08, 0.3);
    put(group, lib, iron, 4.45, 0.86, 3.15, 4.1, 0.06, 1.55, 0.3);
    put(group, lib, troughWater, 4.75, 0.7, 3.42, 3.5, 0.1, 1.02, 0.4);
    [
      [4.7, 3.4],
      [8.15, 3.4],
      [4.7, 4.35],
      [8.15, 4.35],
    ].forEach(([x, z]) => {
      put(group, lib, iron, x ?? 0, 0.08, z ?? 0, 0.1, 0.32, 0.1, 0.2);
      put(group, lib, moss, (x ?? 0) - 0.08, 0.1, (z ?? 0) - 0.06, 0.28, 0.06, 0.24, 0.2);
    });

    put(group, lib, timberDark, 0.55, 0.95, 2.85, 2.7, 0.62, 1.85, 0.8);
    put(group, lib, timber, 0.75, 1.52, 3.15, 1.15, 0.42, 1.25, 0.5);
    put(group, lib, timber, 0.7, 1.9, 3.35, 0.12, 0.45, 0.9, 0.3);
    put(group, lib, iron, 3.05, 1.05, 3.15, 0.16, 0.55, 1.25, 0.3);
    put(group, lib, timber, 3.15, 1.08, 3.2, 3.35, 0.07, 0.09, 0.4);
    put(group, lib, timber, 3.15, 1.08, 4.28, 3.35, 0.07, 0.09, 0.4);
    put(group, lib, iron, 3.1, 1.02, 3.15, 0.12, 0.08, 1.22, 0.2);
    put(group, lib, brass, 0.85, 1.62, 3.4, 0.16, 0.22, 0.08, 0.2);

    const wheel = (cx: number, cz: number): void => {
      const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 14)), iron);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(cx, 0.64, cz);
      group.add(tire);
      const disc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 12)), wheelWood);
      disc.rotation.z = Math.PI / 2;
      disc.position.set(cx, 0.64, cz);
      group.add(disc);
      const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8)), brass);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(cx, 0.64, cz);
      group.add(hub);
    };
    wheel(1.15, 2.72);
    wheel(2.55, 2.72);
    wheel(1.15, 4.82);
    wheel(2.55, 4.82);

    cylY(group, lib, brass, 11.35, 0.08, 1.85, 0.07, 2.15, 10);
    cylY(group, lib, brass, 11.35, 2.2, 1.85, 0.13, 0.16, 10);
    put(group, lib, brass, 11.22, 1.45, 1.96, 0.26, 0.38, 0.04, 0.2);
    put(group, lib, iron, 11.28, 1.58, 1.99, 0.14, 0.04, 0.02, 0.15);
    put(group, lib, iron, 11.28, 1.68, 1.99, 0.14, 0.04, 0.02, 0.15);
    put(group, lib, brass, 11.2, 0.08, 1.7, 0.3, 0.08, 0.3, 0.2);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.08, 0.012, 6, 12)), brass);
    ring.position.set(11.48, 1.15, 1.85);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);

    return group;
  },
};
