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
  tile = 0.7,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.05) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius * 0.85, len, 5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p148-goat-hair-tent',
  name: 'Goat-hair tent',
  place: 'Syria pump station',
  footprint: { w: 12.2, d: 7.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const hair = lib.color('#14110e', { roughness: 0.99 });
    const hairEdge = lib.color('#241c16', { roughness: 0.98 });
    const soot = lib.color('#0c0b0a', { roughness: 0.96 });
    const pole = lib.color('#6b5036', { roughness: 0.9 });
    const rope = lib.color('#a08050', { roughness: 0.95 });
    const stone = lib.standard('rock', { tint: '#b3a48c', roughness: 0.96 });

    addBox(lib, group, sand, 0.2, 0, 0.2, 11.8, 0.04, 7.2, 1.6);
    addBox(lib, group, soot, 2.15, 0.04, 2.15, 7.5, 0.85, 3.15, 0.8);

    const hem: Array<[number, number, number, number, number]> = [
      [2.15, 0.04, 1.85, 1.7, 1.02],
      [3.85, 0.04, 1.82, 2.1, 1.18],
      [5.95, 0.04, 1.9, 1.5, 0.96],
      [7.45, 0.04, 1.8, 2.2, 1.12],
      [2.2, 0.04, 5.35, 1.9, 1.08],
      [4.1, 0.04, 5.42, 1.6, 1.22],
      [5.7, 0.04, 5.32, 2.0, 0.98],
      [7.7, 0.04, 5.4, 1.95, 1.14],
    ];
    hem.forEach(([x, y, z, w, h]) => {
      const depth = z < 3 ? 0.08 : 0.08;
      addBox(lib, group, hair, x, y, z, w, h, depth, 0.45);
      addBox(lib, group, hairEdge, x, y + h - 0.08, z - 0.01, w, 0.08, depth + 0.02, 0.3);
    });
    addBox(lib, group, hair, 9.55, 0.04, 1.95, 0.1, 1.16, 3.45, 0.5);
    addBox(lib, group, hairEdge, 9.5, 0.9, 2.4, 0.06, 0.28, 0.7, 0.25);
    addBox(lib, group, hairEdge, 9.48, 0.55, 4.3, 0.07, 0.4, 0.55, 0.25);

    addBox(lib, group, hair, 2.2, 1.28, 1.95, 2.3, 0.08, 3.45, 0.6);
    addBox(lib, group, hair, 4.4, 1.18, 2.05, 1.7, 0.07, 3.25, 0.55);
    addBox(lib, group, hair, 6.85, 1.36, 1.92, 2.7, 0.08, 3.5, 0.6);
    addBox(lib, group, hairEdge, 2.35, 1.22, 2.55, 1.8, 0.05, 1.5, 0.4);
    addBox(lib, group, hairEdge, 7.1, 1.3, 3.15, 1.4, 0.05, 1.2, 0.35);
    addBox(lib, group, soot, 6.15, 1.4, 3.15, 0.55, 0.04, 0.5, 0.2);

    const poles: Array<[number, number, number]> = [
      [2.45, 1.95, 1.68],
      [4.35, 3.7, 1.9],
      [6.15, 2.35, 1.52],
      [8.55, 4.85, 1.82],
      [8.7, 2.15, 1.46],
    ];
    poles.forEach(([x, z, h]) => {
      addSpan(lib, group, pole, x, 0.05, z, x + (z > 3 ? 0.08 : -0.06), h, z + 0.04, 0.045);
      addBox(lib, group, hair, x - 0.18, h - 0.12, z - 0.18, 0.4, 0.06, 0.4, 0.2);
    });

    const hole = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.28, 0.035, 5, 10)), soot);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(6.4, 1.46, 3.4);
    group.add(hole);

    const guys: Array<[number, number, number, number, number, number]> = [
      [2.2, 1.32, 1.95, 0.4, 0.06, 0.45],
      [2.25, 1.36, 5.45, 0.45, 0.06, 7.05],
      [9.7, 1.4, 1.95, 11.65, 0.06, 0.4],
      [9.65, 1.34, 5.5, 11.6, 0.06, 7.05],
      [5.2, 1.22, 1.88, 4.4, 0.05, 0.4],
      [6.8, 1.38, 5.4, 7.5, 0.05, 7.1],
    ];
    guys.forEach(([x0, y0, z0, x1, y1, z1]) => {
      addSpan(lib, group, rope, x0, y0, z0, x1, y1, z1, 0.012);
      addBox(lib, group, stone, x1 - 0.1, 0.04, z1 - 0.08, 0.22, 0.1, 0.16, 0.15);
    });

    addBox(lib, group, stone, 2.3, 0.04, 1.95, 0.28, 0.12, 0.2, 0.15);
    addBox(lib, group, stone, 7.8, 0.04, 5.25, 0.24, 0.14, 0.22, 0.15);
    addBox(lib, group, stone, 9.4, 0.04, 3.5, 0.2, 0.1, 0.18, 0.12);

    return group;
  },
};
