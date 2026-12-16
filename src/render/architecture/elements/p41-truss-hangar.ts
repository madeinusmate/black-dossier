import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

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
  tile = 2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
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
  tile = 2.2,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const span = Math.hypot(dx, dy);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(span, thick, depth, tile)), mat);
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

const beam = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  w = 0.1,
  h = 0.16,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, len, 0.8)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

const truss = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z: number,
  xL: number,
  xR: number,
  eave: number,
  ridge: number,
): void => {
  const mid = (xL + xR) / 2;
  beam(lib, group, mat, xL, eave, z, xR, eave, z, 0.12, 0.18);
  beam(lib, group, mat, xL, eave, z, mid, ridge, z, 0.1, 0.16);
  beam(lib, group, mat, xR, eave, z, mid, ridge, z, 0.1, 0.16);
  beam(lib, group, mat, mid, eave, z, mid, ridge, z, 0.1, 0.14);
  const q1 = xL + (mid - xL) * 0.5;
  const q3 = mid + (xR - mid) * 0.5;
  const y1 = eave + (ridge - eave) * 0.5;
  beam(lib, group, mat, q1, eave, z, q1, y1, z, 0.08, 0.12);
  beam(lib, group, mat, q3, eave, z, q3, y1, z, 0.08, 0.12);
  beam(lib, group, mat, xL, eave, z, q1, y1, z, 0.07, 0.1);
  beam(lib, group, mat, q1, eave, z, mid, ridge, z, 0.07, 0.1);
  beam(lib, group, mat, mid, ridge, z, q3, eave, z, 0.07, 0.1);
  beam(lib, group, mat, q3, y1, z, xR, eave, z, 0.07, 0.1);
};

const wheel = (lib: MaterialLibrary, group: THREE.Group, mat: THREE.Material, x: number, y: number, z: number): void => {
  const geo = lib.track(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.z = Math.PI / 2;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p41-truss-hangar',
  name: 'Truss hangar',
  place: 'Arctic station',
  footprint: { w: 26, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    const iron = lib.standard('corrugated', { tint: '#6d7270', roughness: 0.78, metalness: 0.35 });
    const ironDark = lib.standard('corrugated', { tint: '#4a4f4d', roughness: 0.84, metalness: 0.3 });
    const steel = lib.color('#c5ccd1', { roughness: 0.42, metalness: 0.72 });
    const black = lib.color('#121418', { roughness: 0.9 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const gravel = lib.standard('dirt', { tint: '#6e675c', roughness: 0.96 });
    const olive = lib.color('#3c4634', { roughness: 0.8 });
    const glass = lib.color('#9eb4c4', { roughness: 0.15, metalness: 0.35 });
    const rubber = lib.color('#1a1c1e', { roughness: 0.9 });

    const xL = 2.1;
    const xR = 23.9;
    const zBack = 1.3;
    const zFront = 14.05;
    const eave = 5.35;
    const ridge = 8.5;
    const mid = (xL + xR) / 2;

    box(lib, group, iron, 0.18, eave, zFront - zBack, xL, 0, zBack, 2);
    box(lib, group, iron, 0.18, eave, zFront - zBack, xR - 0.18, 0, zBack, 2);
    box(lib, group, iron, xR - xL - 0.36, eave, 0.18, xL + 0.18, 0, zBack, 2);
    gableZ(lib, group, ironDark, zBack, 0.18, [
      [xL + 0.18, eave],
      [xR - 0.18, eave],
      [mid, ridge],
    ]);

    box(lib, group, black, xR - xL - 0.5, eave - 0.2, 0.08, xL + 0.25, 0.1, zBack + 0.2, 2);
    box(lib, group, black, 0.08, eave - 0.15, zFront - zBack - 0.6, xL + 0.22, 0.08, zBack + 0.3, 2);
    box(lib, group, black, 0.08, eave - 0.15, zFront - zBack - 0.6, xR - 0.3, 0.08, zBack + 0.3, 2);
    box(lib, group, black, xR - xL - 0.7, 0.08, zFront - zBack - 0.55, xL + 0.35, 0.02, zBack + 0.28, 2.4);

    slopeX(lib, group, iron, zBack - 0.15, zFront - zBack + 0.45, 0.1, xL - 0.15, eave, mid, ridge, 2.4);
    slopeX(lib, group, iron, zBack - 0.15, zFront - zBack + 0.45, 0.1, xR + 0.15, eave, mid, ridge, 2.4);

    const snowZ = zBack + 0.2;
    const snowD = zFront - zBack - 0.15;
    for (let i = 0; i < 5; i++) {
      const z = snowZ + i * (snowD / 5);
      const d = snowD / 5 + 0.25;
      const lift = 0.12 + n01(i, 3) * 0.16;
      slopeX(lib, group, snow, z, d, 0.16 + n01(i, 4) * 0.12, xR + 0.05, eave + lift, mid + 0.3, ridge + 0.06, 1.8);
    }
    let lipZ = zBack + 0.4;
    let k = 0;
    while (lipZ < zFront - 0.2) {
      const d = 0.45 + n01(k, 6) * 0.7;
      const drop = 0.2 + n01(k, 7) * 0.45;
      box(lib, group, snow, 0.35 + n01(k, 8) * 0.35, drop, d, xR - 0.05, eave - drop * 0.2, lipZ, 1);
      lipZ += d * 0.75;
      k += 1;
    }

    box(lib, group, ironDark, 10.4, 5.18, 0.12, 2.4, 0.1, zFront - 0.16, 1.6);
    for (let i = 0; i < 4; i++) {
      box(lib, group, steel, 10.2, 0.08, 0.08, 2.5, 0.45 + i * 1.2, zFront - 0.02, 0.5);
    }
    beam(lib, group, steel, 2.35, 0.15, zFront, 2.35, eave, zFront, 0.16, 0.22);
    beam(lib, group, steel, 13.05, 0.15, zFront, 13.05, eave + 0.05, zFront, 0.18, 0.24);
    beam(lib, group, steel, xR - 0.2, 0.15, zFront, xR - 0.2, eave, zFront, 0.16, 0.22);

    const leaf = new THREE.Group();
    leaf.position.set(13.15, 0, zFront - 0.08);
    leaf.rotation.y = 0.98;
    const leafMat = iron;
    box(lib, leaf, leafMat, 1.25, 5.05, 0.1, 0.08, 0.12, -0.05, 1.5);
    box(lib, leaf, leafMat, 7.85, 5.05, 0.1, 2.4, 0.12, -0.05, 1.5);
    box(lib, leaf, leafMat, 1.05, 2.95, 0.1, 1.35, 2.22, -0.05, 1.2);
    box(lib, leaf, steel, 1.2, 0.08, 0.12, 1.28, 2.14, -0.08, 0.4);
    box(lib, leaf, steel, 1.2, 0.08, 0.12, 1.28, 0.12, -0.08, 0.4);
    box(lib, leaf, steel, 0.08, 2.1, 0.12, 1.28, 0.14, -0.08, 0.4);
    box(lib, leaf, steel, 0.08, 2.1, 0.12, 2.4, 0.14, -0.08, 0.4);
    box(lib, leaf, black, 0.9, 1.9, 0.04, 1.42, 0.22, -0.02, 0.4);
    for (let i = 0; i < 4; i++) {
      box(lib, leaf, steel, 9.9, 0.07, 0.06, 0.15, 0.5 + i * 1.15, 0.04, 0.4);
    }
    group.add(leaf);

    truss(lib, group, steel, zFront - 0.45, xL + 0.15, xR - 0.15, eave, ridge - 0.08);
    for (const z of [11.6, 8.8, 6.0, 3.2]) {
      truss(lib, group, steel, z, xL + 0.35, xR - 0.35, eave - 0.05, ridge - 0.2);
    }

    const vx = 20.15;
    const vz = 8.4;
    box(lib, group, olive, 2.35, 0.85, 4.6, vx, 0.55, vz, 1.2);
    box(lib, group, olive, 2.15, 1.35, 1.7, vx + 0.1, 1.25, vz + 2.9, 1);
    box(lib, group, glass, 1.7, 0.48, 0.06, vx + 0.32, 1.85, vz + 4.52, 0.4);
    box(lib, group, black, 2.05, 0.12, 2.4, vx + 0.15, 1.38, vz + 0.3, 0.8);
    wheel(lib, group, rubber, vx + 0.15, 0.48, vz + 0.7);
    wheel(lib, group, rubber, vx + 2.2, 0.48, vz + 0.7);
    wheel(lib, group, rubber, vx + 0.15, 0.48, vz + 3.7);
    wheel(lib, group, rubber, vx + 2.2, 0.48, vz + 3.7);

    box(lib, group, gravel, 12.4, 0.06, 3.3, 6.6, 0, zFront + 0.05, 2.2);
    box(lib, group, snow, 3.2, 0.18, 6.5, 0.4, 0, 3.2, 1.5);
    box(lib, group, snow, 1.4, 0.28, 2.2, 0.8, 0, 10.4, 1.2);

    return group;
  },
};
