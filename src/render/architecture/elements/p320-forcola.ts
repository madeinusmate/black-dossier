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
  tile = 0.25,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p320-forcola',
  name: 'Forcola',
  place: 'Venice',
  footprint: { w: 1.7, d: 1.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#ebe6da', { roughness: 0.84 });
    const walnut = lib.color('#3a2416', { roughness: 0.62, metalness: 0.04 });
    const carved = lib.color('#2a1810', { roughness: 0.5 });
    const hollow = lib.color('#140e0a', { roughness: 0.9 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.68 });
    const rope = lib.color('#8d7044', { roughness: 0.9 });

    box(lib, group, stone, 0.7, 0.14, 0.7, 0.5, 0, 0.5, 0.35);
    box(lib, group, stone, 0.46, 0.1, 0.46, 0.62, 0.14, 0.62, 0.25);
    const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.13, 0.08, 12)), iron);
    collar.position.set(0.85, 0.28, 0.85);
    group.add(collar);
    const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.07, 0.78, 10)), walnut);
    stem.position.set(0.85, 0.68, 0.85);
    group.add(stem);

    box(lib, group, carved, 0.1, 0.22, 0.12, 0.8, 1.02, 0.79, 0.12);
    box(lib, group, walnut, 0.09, 0.36, 0.1, 0.72, 1.08, 0.8, 0.12);
    box(lib, group, walnut, 0.08, 0.18, 0.09, 0.66, 1.28, 0.8, 0.1);
    box(lib, group, carved, 0.07, 0.12, 0.08, 0.62, 1.4, 0.81, 0.08);
    box(lib, group, walnut, 0.16, 0.08, 0.1, 0.86, 1.04, 0.8, 0.1);
    box(lib, group, carved, 0.08, 0.14, 0.08, 0.98, 1.08, 0.81, 0.08);
    box(lib, group, hollow, 0.07, 0.1, 0.05, 0.84, 1.16, 0.78, 0.08);
    box(lib, group, carved, 0.05, 0.2, 0.14, 0.78, 1.12, 0.9, 0.1);
    const volute = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.02, 6, 10, Math.PI * 1.2)), walnut);
    volute.rotation.y = Math.PI / 2;
    volute.position.set(0.78, 1.22, 0.96);
    group.add(volute);

    for (let i = 0; i < 4; i += 1) {
      const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.014, 6, 14)), rope);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0.85, 0.2 + i * 0.028, 0.85);
      group.add(coil);
    }
    const tail = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6)), rope);
    tail.rotation.z = Math.PI / 2.6;
    tail.position.set(1.12, 0.24, 0.98);
    group.add(tail);
    return group;
  },
};
