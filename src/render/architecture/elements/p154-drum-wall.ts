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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p154-drum-wall',
  name: 'Drum wall',
  place: 'Syria pump station',
  footprint: { w: 9.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const white = lib.color('#e7e2d6', { roughness: 0.78, metalness: 0.18 });
    const rust = lib.color('#8d4a2c', { roughness: 0.84, metalness: 0.28 });
    const steel = lib.color('#8a8680', { roughness: 0.55, metalness: 0.45 });
    const timber = lib.color('#6e5034', { roughness: 0.9 });

    addBox(lib, group, sand, 0.12, 0, 0.1, 9.15, 0.04, 2.35, 1.2);

    const drumGeo = lib.track(new THREE.CylinderGeometry(0.32, 0.32, 0.84, 14));
    const rimGeo = lib.track(new THREE.CylinderGeometry(0.345, 0.345, 0.05, 14));
    const placeDrum = (x: number, course: number, rusty: boolean, tilt = 0): void => {
      const y = 0.04 + 0.32 + course * 0.66;
      const body = new THREE.Mesh(drumGeo, rusty ? rust : white);
      body.rotation.x = Math.PI / 2;
      body.rotation.z = tilt;
      body.position.set(x, y, 1.32);
      group.add(body);
      [-0.39, 0.39].forEach((dz) => {
        const rim = new THREE.Mesh(rimGeo, steel);
        rim.rotation.x = Math.PI / 2;
        rim.rotation.z = tilt;
        rim.position.set(x, y, 1.32 + dz);
        group.add(rim);
      });
    };

    const bottom = [0.62, 1.28, 1.94, 2.6, 3.26, 5.28, 5.94, 6.6, 7.26, 7.92, 8.58];
    bottom.forEach((x, i) => {
      placeDrum(x, 0, i % 3 === 1, i === 4 ? 0.08 : 0);
    });
    const top = [0.95, 1.61, 2.27, 2.93, 5.55, 6.21, 6.87, 7.53, 8.2];
    top.forEach((x, i) => {
      placeDrum(x, 1, i % 2 === 0, i === 2 ? -0.06 : 0);
    });

    addBox(lib, group, timber, 3.85, 0.04, 1.05, 0.08, 0.72, 0.08, 0.12);
    addBox(lib, group, timber, 4.55, 0.04, 1.05, 0.08, 0.72, 0.08, 0.12);
    addBox(lib, group, timber, 3.85, 0.28, 1.02, 0.78, 0.06, 0.28, 0.15);
    addBox(lib, group, timber, 3.9, 0.52, 1.08, 0.68, 0.05, 0.18, 0.12);
    placeDrum(4.2, 0, true, 0);

    const leaks: Array<[number, number, number, number]> = [
      [1.0, 0.55, 0.16, 0.22],
      [1.7, 0.42, 0.22, 0.16],
      [2.5, 0.62, 0.14, 0.28],
      [3.2, 0.48, 0.2, 0.18],
      [4.15, 0.4, 0.28, 0.14],
      [5.5, 0.58, 0.15, 0.2],
      [6.6, 0.45, 0.24, 0.15],
      [7.7, 0.6, 0.13, 0.24],
      [8.4, 0.5, 0.18, 0.12],
    ];
    leaks.forEach(([x, z, r, h]) => {
      const pile = new THREE.Mesh(lib.track(new THREE.ConeGeometry(r, h, 6)), sand);
      pile.position.set(x, 0.04 + h / 2, z);
      group.add(pile);
    });
    addBox(lib, group, sand, 3.7, 0.04, 0.35, 1.3, 0.05, 0.55, 0.3);
    addBox(lib, group, sand, 4.3, 0.04, 1.55, 0.35, 0.08, 0.4, 0.2);

    return group;
  },
};
