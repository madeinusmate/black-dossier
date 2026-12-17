import * as THREE from 'three';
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

const cyl = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p118-spice-sacks',
  name: 'Spice sacks',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 2 },
  build: (lib) => {
    const group = new THREE.Group();
    const jute = lib.color('#c2a36a', { roughness: 0.92, metalness: 0.03 });
    const juteDark = lib.color('#8d7048', { roughness: 0.94, metalness: 0.03 });
    const red = lib.color('#c4382a', { roughness: 0.88, metalness: 0.02 });
    const redDust = lib.color('#a83228', { roughness: 0.96, metalness: 0.02 });
    const yellow = lib.color('#e2b143', { roughness: 0.86, metalness: 0.02 });
    const yellowDust = lib.color('#c99a32', { roughness: 0.95, metalness: 0.02 });
    const iron = lib.color('#4a4e52', { roughness: 0.45, metalness: 0.7 });
    const brass = lib.color('#c6a15a', { roughness: 0.36, metalness: 0.72 });

    box(lib, group, redDust, 0.12, 0, 0.18, 1.7, 0.02, 1.35);
    box(lib, group, yellowDust, 0.85, 0, 0.55, 1.15, 0.018, 1.15);
    box(lib, group, red, 0.2, 0.02, 0.28, 0.7, 0.012, 0.55);
    box(lib, group, yellow, 1.05, 0.02, 0.7, 0.85, 0.012, 0.7);

    const sack = (
      x: number,
      z: number,
      w: number,
      d: number,
      h: number,
      spice: THREE.Material,
      dust: THREE.Material,
    ) => {
      box(lib, group, dust, x - 0.12, 0.02, z - 0.1, w + 0.28, 0.015, d + 0.24);
      box(lib, group, jute, x, 0.03, z, w, h, d);
      box(lib, group, juteDark, x + 0.04, 0.03 + h * 0.45, z - 0.005, w - 0.08, 0.03, d + 0.01);
      box(lib, group, spice, x + 0.06, 0.03 + h - 0.05, z + 0.05, w - 0.12, 0.05, d - 0.1);
      const flapN = box(lib, group, jute, x + 0.04, 0.03 + h, z - 0.01, w - 0.08, 0.07, 0.02);
      flapN.rotation.x = 0.55;
      const flapS = box(lib, group, juteDark, x + 0.04, 0.03 + h, z + d - 0.02, w - 0.08, 0.07, 0.02);
      flapS.rotation.x = -0.5;
      const flapW = box(lib, group, jute, x - 0.01, 0.03 + h, z + 0.04, 0.02, 0.07, d - 0.08);
      flapW.rotation.z = -0.5;
      const flapE = box(lib, group, juteDark, x + w - 0.02, 0.03 + h, z + 0.04, 0.02, 0.07, d - 0.08);
      flapE.rotation.z = 0.45;
    };

    sack(0.28, 0.4, 0.4, 0.32, 0.42, red, redDust);
    sack(0.72, 0.38, 0.36, 0.34, 0.7, yellow, yellowDust);
    sack(1.15, 0.5, 0.42, 0.3, 0.55, red, redDust);
    sack(0.48, 0.85, 0.38, 0.3, 0.92, yellow, yellowDust);
    sack(1.02, 0.95, 0.34, 0.32, 0.38, red, redDust);

    const panL = cyl(lib, group, brass, 0.07, 0.06, 0.02, 1.95, 0.42, 0.4, 8);
    const panR = cyl(lib, group, brass, 0.07, 0.06, 0.02, 2.28, 0.4, 0.4, 8);
    box(lib, group, iron, 1.82, 0.03, 0.32, 0.28, 0.04, 0.16);
    box(lib, group, iron, 2.05, 0.07, 0.36, 0.03, 0.32, 0.03);
    box(lib, group, iron, 1.86, 0.37, 0.36, 0.46, 0.018, 0.02);
    box(lib, group, iron, 1.94, 0.16, 0.39, 0.012, 0.24, 0.012);
    box(lib, group, iron, 2.26, 0.14, 0.39, 0.012, 0.24, 0.012);
    box(lib, group, red, 1.9, 0.43, 0.36, 0.05, 0.012, 0.05);

    cyl(lib, group, iron, 0.05, 0.04, 0.03, 0.35, 0.055, 1.55, 8);
    const handle = box(lib, group, iron, 0.38, 0.08, 1.53, 0.22, 0.018, 0.018);
    handle.rotation.z = 0.4;
    box(lib, group, yellow, 0.32, 0.07, 1.52, 0.04, 0.012, 0.04);

    panL.rotation.x = 0.04;
    panR.rotation.x = -0.05;

    return group;
  },
};
