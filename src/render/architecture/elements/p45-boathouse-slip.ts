import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile = 1.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
  tile = 1.2,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, tile)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  group.add(mesh);
};

const slopeX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z: number,
  depth: number,
  thick: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const span = Math.hypot(dx, dy);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(span, thick, depth, 1.5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + depth / 2);
  mesh.rotation.z = Math.atan2(dy, dx);
  group.add(mesh);
};

const gableZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z: number,
  thick: number,
  points: Array<[number, number]>,
): void => {
  const first = points[0];
  if (!first) return;
  const shape = new THREE.Shape();
  shape.moveTo(first[0], first[1]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (!p) continue;
    shape.lineTo(p[0], p[1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.translate(0, 0, z);
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

const slab = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  pts: Array<[number, number]>,
  top: number,
  thick: number,
): void => {
  const first = pts[0];
  if (!first) return;
  const shape = new THREE.Shape();
  shape.moveTo(first[0], first[1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (!p) continue;
    shape.lineTo(p[0], p[1]);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, top, 0);
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

export const element: ArchitectureElement = {
  id: 'p45-boathouse-slip',
  name: 'Boathouse slip',
  place: 'Arctic station',
  footprint: { w: 16, d: 24 },
  build: (lib) => {
    const group = new THREE.Group();
    const tar = lib.standard('planks', { tint: '#2a211c', roughness: 0.93 });
    const tarLite = lib.standard('planks', { tint: '#3d3128', roughness: 0.9 });
    const worn = lib.standard('planks', { tint: '#6a543c', roughness: 0.88 });
    const black = lib.color('#14120f', { roughness: 0.94 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const iceMat = lib.standard('snow', { tint: '#c5d0d8', roughness: 0.55 });
    const iceBare = lib.color('#8ea0ae', { roughness: 0.4, metalness: 0.08 });
    const water = lib.color('#0b1218', { roughness: 0.18, metalness: 0.22 });

    const x0 = 3.5;
    const x1 = 12.1;
    const z0 = 1.5;
    const z1 = 11.7;
    const eave = 2.7;
    const ridge = 3.45;
    const mid = (x0 + x1) / 2;
    const floorY = 1.28;

    box(lib, group, tar, 0.16, eave, z1 - z0, x0, 0, z0, 1.4);
    box(lib, group, tar, 0.16, eave, z1 - z0, x1 - 0.16, 0, z0, 1.4);
    box(lib, group, tar, x1 - x0 - 0.32, eave, 0.16, x0 + 0.16, 0, z0, 1.4);
    gableZ(lib, group, tar, z0, 0.16, [
      [x0 + 0.16, eave],
      [mid, ridge],
      [x1 - 0.16, eave],
    ]);
    box(lib, group, black, x1 - x0 - 0.4, eave - 0.2, 0.08, x0 + 0.2, 0.08, z0 + 0.18, 1);
    box(lib, group, black, x1 - x0 - 0.5, 0.1, z1 - z0 - 0.4, x0 + 0.25, floorY, z0 + 0.2, 1.5);
    slopeX(lib, group, tar, z0 - 0.1, z1 - z0 + 0.35, 0.08, x0 - 0.2, eave, mid, ridge);
    slopeX(lib, group, tar, z0 - 0.1, z1 - z0 + 0.35, 0.08, x1 + 0.2, eave, mid, ridge);
    slopeX(lib, group, snow, z0 + 0.2, z1 - z0 - 0.3, 0.1, x0 - 0.05, eave + 0.12, mid, ridge + 0.06);
    box(lib, group, tarLite, 0.18, eave - floorY, 0.18, x0 + 0.15, floorY, z1 - 0.2, 0.6);
    box(lib, group, tarLite, 0.18, eave - floorY, 0.18, x1 - 0.33, floorY, z1 - 0.2, 0.6);
    box(lib, group, tar, x1 - x0, 0.14, 0.16, x0, eave - 0.02, z1 - 0.12, 0.8);

    const slipX = 6.15;
    const plankW = 0.26;
    const gap = 0.07;
    for (let i = 0; i < 9; i++) {
      const x = slipX + i * (plankW + gap);
      const mat = i % 3 === 0 ? worn : tarLite;
      slopeZ(lib, group, mat, x, plankW, 0.07, floorY, z1 - 0.15, 0.22, 20.15, 1.1);
      if (i < 2 || i > 6) {
        slopeZ(lib, group, snow, x - 0.02, plankW + 0.04, 0.1, floorY + 0.12, z1 + 0.2, 0.36, 19.4, 1);
      }
    }
    for (const z of [13.4, 15.6, 17.8]) {
      const geo = lib.track(new THREE.CylinderGeometry(0.09, 0.09, 3.05, 8));
      geo.rotateZ(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, tar);
      const y = floorY - ((z - (z1 - 0.15)) / (20.15 - (z1 - 0.15))) * (floorY - 0.22) + 0.02;
      mesh.position.set(slipX + 1.55, y, z);
      group.add(mesh);
    }

    slab(lib, group, water, [
      [1.1, 16.6],
      [2.6, 18.4],
      [4.4, 17.2],
      [6.2, 19.1],
      [8.5, 17.5],
      [10.8, 19.4],
      [13.2, 17.8],
      [14.8, 19.6],
      [15.4, 23.5],
      [0.5, 23.6],
      [0.7, 18.8],
    ], 0.05, 0.04);

    slab(lib, group, iceMat, [
      [3.2, 18.1],
      [5.4, 17.6],
      [6.1, 19.4],
      [4.2, 20.2],
      [3.0, 19.2],
    ], 0.18, 0.12);
    slab(lib, group, iceBare, [
      [7.4, 18.6],
      [9.8, 18.0],
      [10.6, 19.8],
      [8.8, 20.6],
      [7.1, 19.7],
    ], 0.22, 0.16);
    slab(lib, group, iceMat, [
      [11.2, 18.4],
      [13.6, 17.9],
      [14.4, 19.5],
      [12.6, 20.8],
      [10.8, 19.6],
    ], 0.16, 0.14);
    slab(lib, group, snow, [
      [5.8, 19.8],
      [8.2, 19.2],
      [9.4, 21.2],
      [7.2, 22.1],
      [5.2, 21.0],
    ], 0.28, 0.1);
    slab(lib, group, iceBare, [
      [1.6, 19.4],
      [3.4, 20.2],
      [2.8, 22.4],
      [1.2, 21.6],
    ], 0.2, 0.18);
    slab(lib, group, iceMat, [
      [12.8, 20.6],
      [14.6, 21.2],
      [13.8, 23.0],
      [11.6, 22.4],
    ], 0.24, 0.12);

    return group;
  },
};
