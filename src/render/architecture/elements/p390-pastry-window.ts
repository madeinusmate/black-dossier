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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p390-pastry-window',
  name: 'Pastry window',
  place: 'Vienna canal',
  footprint: { w: 5.4, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p390-pastry-window';
    const plaster = lib.standard('plaster', { tint: '#efe6d6', roughness: 0.92 });
    const brass = lib.color('#b8924a', { roughness: 0.32, metalness: 0.72 });
    const gold = lib.color('#e2c56a', { roughness: 0.28, metalness: 0.64 });
    const tile = lib.color('#f3efe6', { roughness: 0.55 });
    const tileLine = lib.color('#c4b49a', { roughness: 0.6 });
    const doily = lib.color('#f7f4ee', { roughness: 0.9 });
    const cream = lib.color('#f6e7c4', { roughness: 0.7 });
    const chocolate = lib.color('#4a2e22', { roughness: 0.62 });
    const berry = lib.color('#8a3048', { roughness: 0.5 });
    const warm = lib.color('#ffc48a', { emissive: '#e07030', emissiveIntensity: 0.55, roughness: 0.6 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#e7f2f4',
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.06,
    }));
    const shelf = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5e6ea',
      transparent: true,
      opacity: 0.35,
      roughness: 0.08,
    }));
    const pave = lib.standard('rock', { tint: '#d4cec2', roughness: 0.9 });

    put(group, lib, pave, 0.15, 0, 1.7, 5.1, 0.08, 0.95, 0.6);
    put(group, lib, plaster, 0.15, 0, 0.2, 0.45, 2.7, 1.7, 1);
    put(group, lib, plaster, 4.8, 0, 0.2, 0.45, 2.7, 1.7, 1);
    put(group, lib, plaster, 0.15, 2.35, 0.2, 5.1, 0.35, 1.7, 1);
    put(group, lib, plaster, 0.6, 0, 0.2, 4.2, 0.42, 0.35, 0.8);

    for (let i = 0; i < 8; i++) {
      put(group, lib, i % 2 === 0 ? tile : tileLine, 0.7 + i * 0.48, 0.42, 0.55, 0.46, 0.06, 0.42, 0.3);
    }

    put(group, lib, brass, 0.62, 0.5, 1.55, 0.08, 1.82, 0.08, 0.3);
    put(group, lib, brass, 4.7, 0.5, 1.55, 0.08, 1.82, 0.08, 0.3);
    put(group, lib, brass, 0.62, 2.24, 1.55, 4.16, 0.08, 0.08, 0.3);
    put(group, lib, brass, 0.62, 0.5, 1.55, 4.16, 0.07, 0.08, 0.3);
    put(group, lib, brass, 2.62, 0.57, 1.58, 0.05, 1.67, 0.05, 0.2);
    put(group, lib, glass, 0.72, 0.58, 1.48, 3.96, 1.64, 0.03, 0.5);
    put(group, lib, warm, 0.85, 0.55, 0.55, 3.7, 0.04, 1.0, 0.4);

    [0.85, 1.35, 1.85].forEach((y) => {
      put(group, lib, shelf, 0.9, y, 0.7, 3.6, 0.02, 0.7, 0.4);
    });

    const cake = (x: number, y: number, z: number, mat: THREE.Material, h: number): void => {
      const disc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 10)), doily);
      disc.position.set(x, y + 0.02, z);
      group.add(disc);
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.075, h, 10)), mat);
      body.position.set(x, y + 0.02 + h / 2, z);
      group.add(body);
    };
    cake(1.25, 0.87, 1.05, cream, 0.08);
    cake(1.7, 0.87, 0.95, chocolate, 0.1);
    cake(2.2, 0.87, 1.1, berry, 0.07);
    cake(2.75, 0.87, 0.9, cream, 0.09);
    cake(3.3, 0.87, 1.05, chocolate, 0.08);
    cake(1.4, 1.37, 1.0, berry, 0.08);
    cake(2.05, 1.37, 0.95, cream, 0.11);
    cake(2.7, 1.37, 1.08, chocolate, 0.08);
    cake(3.4, 1.37, 0.92, cream, 0.07);
    cake(1.55, 1.87, 1.02, chocolate, 0.09);
    cake(2.35, 1.87, 0.95, berry, 0.08);
    cake(3.15, 1.87, 1.05, cream, 0.1);

    const letters = [0.9, 1.25, 1.55, 2.05, 2.4, 2.85, 3.25, 3.7];
    letters.forEach((x, i) => {
      put(group, lib, gold, x, 2.42, 1.62, i % 3 === 0 ? 0.16 : 0.1, 0.16, 0.03, 0.15);
    });

    return group;
  },
};
