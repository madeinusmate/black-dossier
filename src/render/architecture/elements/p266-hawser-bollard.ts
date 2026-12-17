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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p266-hawser-bollard',
  name: 'Hawser bollard',
  place: 'Hong Kong harbour',
  footprint: { w: 5.4, d: 4.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6a6e6c', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#4a524f', roughness: 0.72 });
    const iron = lib.color('#2c3034', { roughness: 0.46, metalness: 0.62 });
    const rust = lib.color('#c45c2a', { roughness: 0.74, metalness: 0.38 });
    const salt = lib.color('#e7e3d8', { roughness: 0.9 });
    const hemp = lib.color('#b08958', { roughness: 0.94 });
    const fray = lib.color('#d2bc90', { roughness: 0.96 });
    const tar = lib.color('#14110e', { roughness: 0.55 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.16,
    }));

    addBox(lib, group, concrete, 0.15, 0, 0.12, 5.05, 0.2, 2.42, 0.8);
    addBox(lib, group, wet, 0.2, 0.18, 1.7, 4.8, 0.03, 0.8, 0.5);
    addBox(lib, group, water, 0.18, 0, 2.48, 5.0, 0.07, 1.35, 1);
    addBox(lib, group, tar, 1.2, 0.2, 0.7, 0.9, 0.02, 0.85, 0.3);

    addBox(lib, group, iron, 1.4, 0.2, 0.86, 0.58, 0.08, 0.58, 0.25);
    addBox(lib, group, rust, 1.42, 0.2, 0.88, 0.22, 0.09, 0.22, 0.15);
    addBox(lib, group, salt, 1.78, 0.26, 0.9, 0.16, 0.03, 0.28, 0.15);

    const barrel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.13, 0.5, 10)), iron);
    barrel.position.set(1.69, 0.53, 1.15);
    group.add(barrel);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.12, 0.08, 10)), rust);
    neck.position.set(1.69, 0.78, 1.15);
    group.add(neck);
    const head = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.18, 0.14, 10)), iron);
    head.position.set(1.69, 0.88, 1.15);
    group.add(head);
    const crust = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10)), salt);
    crust.position.set(1.69, 0.96, 1.15);
    group.add(crust);
    addBox(lib, group, salt, 1.82, 0.78, 1.05, 0.08, 0.16, 0.12, 0.1);
    addBox(lib, group, rust, 1.5, 0.7, 1.22, 0.1, 0.18, 0.08, 0.1);

    const wrap = (
      x: number,
      y: number,
      z: number,
      r: number,
      len: number,
      rx: number,
      rz: number,
      mat: THREE.Material,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 8)), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, 0, rz);
      group.add(mesh);
    };

    wrap(1.69, 0.56, 1.38, 0.1, 0.52, 0, Math.PI / 2, hemp);
    wrap(1.69, 0.56, 0.92, 0.1, 0.46, 0, Math.PI / 2, hemp);
    wrap(1.46, 0.56, 1.15, 0.1, 0.36, Math.PI / 2, 0, tar);
    wrap(1.92, 0.56, 1.15, 0.1, 0.36, Math.PI / 2, 0, hemp);

    const runZ = [1.58, 1.92, 2.26, 2.6, 2.94, 3.28];
    const runY = [0.58, 0.52, 0.46, 0.4, 0.32, 0.26];
    for (let i = 0; i < runZ.length; i++) {
      wrap(1.69, runY[i] ?? 0.3, runZ[i] ?? 2, 0.1, 0.36, Math.PI / 2, 0, i === 1 ? tar : hemp);
    }
    wrap(1.69, 0.58, 1.58, 0.045, 0.3, Math.PI / 2, 0, tar);

    for (let i = 0; i < 5; i++) {
      const strand = new THREE.Mesh(lib.track(worldUvBox(0.03, 0.03, 0.2, 0.1)), i % 2 === 0 ? fray : hemp);
      strand.position.set(1.61 + i * 0.04, 0.24, 3.5);
      strand.rotation.x = (i - 2) * 0.16;
      strand.rotation.y = (i - 2) * 0.1;
      group.add(strand);
    }

    return group;
  },
};
