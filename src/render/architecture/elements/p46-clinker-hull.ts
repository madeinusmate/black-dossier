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
  tile = 1.1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const pole = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  radius: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius * 1.08, len, 7)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

const face = (
  positions: number[],
  indices: number[],
  a: number,
  b: number,
  c: number,
  ox: number,
  oy: number,
  oz: number,
): void => {
  const ax = positions[a * 3] ?? 0;
  const ay = positions[a * 3 + 1] ?? 0;
  const az = positions[a * 3 + 2] ?? 0;
  const bx = positions[b * 3] ?? 0;
  const by = positions[b * 3 + 1] ?? 0;
  const bz = positions[b * 3 + 2] ?? 0;
  const cx = positions[c * 3] ?? 0;
  const cy = positions[c * 3 + 1] ?? 0;
  const cz = positions[c * 3 + 2] ?? 0;
  const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
  const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
  const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (nx * ox + ny * oy + nz * oz >= 0) indices.push(a, b, c);
  else indices.push(a, c, b);
};

const quad = (
  positions: number[],
  indices: number[],
  a: number,
  b: number,
  c: number,
  d: number,
  ox: number,
  oy: number,
  oz: number,
): void => {
  face(positions, indices, a, b, c, ox, oy, oz);
  face(positions, indices, a, c, d, ox, oy, oz);
};

const commit = (lib: MaterialLibrary, group: THREE.Group, mat: THREE.Material, positions: number[], indices: number[]): void => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

const STERN = 2.35;
const LENGTH = 7.55;
const ZC = 4.35;

const beamAt = (t: number): number => {
  const belly = Math.sin(Math.PI * t) ** 0.75;
  const bow = Math.max(0, (t - 0.74) / 0.26);
  const stern = Math.max(0, (0.07 - t) / 0.07);
  return (0.16 + 0.92 * belly) * (1 - bow ** 1.15 * 0.9) * (1 - stern * 0.35);
};

const sheerAt = (t: number): number => 0.64 + t ** 2.1 * 0.82 + (1 - t) ** 3 * 0.18;

const keelAt = (t: number): number => 0.62 + Math.sin(t * Math.PI) * 0.05 + Math.max(0, (t - 0.62) / 0.38) ** 2 * 0.5;

const addStrake = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  v0: number,
  v1: number,
  band: number,
): void => {
  const positions: number[] = [];
  const indices: number[] = [];
  const steps = 16;
  const id = (i: number, which: number): number => i * 8 + which;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = STERN + t * LENGTH;
    const yLo = keelAt(t) + sheerAt(t) * v0;
    const yHi = keelAt(t) + sheerAt(t) * v1;
    const half = beamAt(t) * (0.56 + band * 0.06) + band * 0.012;
    for (const sign of [1, -1]) {
      const zOut = ZC + sign * half;
      positions.push(x, yLo, zOut, x, yHi, zOut, x, yHi, zOut, x, Math.max(0.08, yLo - 0.05), zOut + sign * 0.028);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (const side of [0, 1]) {
      const sign = side === 0 ? 1 : -1;
      const oLo = id(i, side * 4);
      const oHi = id(i, side * 4 + 1);
      const lip = id(i, side * 4 + 3);
      const oLo2 = id(i + 1, side * 4);
      const oHi2 = id(i + 1, side * 4 + 1);
      const lip2 = id(i + 1, side * 4 + 3);
      quad(positions, indices, oLo, oLo2, oHi2, oHi, 0, 0.15, sign);
      quad(positions, indices, oLo, lip, lip2, oLo2, 0, -0.2, sign);
    }
  }
  commit(lib, group, mat, positions, indices);
};

const addCover = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  snow: THREE.Material,
): void => {
  const positions: number[] = [];
  const indices: number[] = [];
  const snowP: number[] = [];
  const snowI: number[] = [];
  const steps = 10;
  const across = 8;
  const id = (i: number, j: number): number => i * (across + 1) + j;
  for (let i = 0; i <= steps; i++) {
    const t = 0.3 + (0.38 * i) / steps;
    const x = STERN + t * LENGTH;
    const gun = keelAt(t) + sheerAt(t);
    const half = beamAt(t) * 0.92;
    for (let j = 0; j <= across; j++) {
      const s = j / across * 2 - 1;
      const sag = (1 - s * s) * 0.26;
      const y = gun - 0.04 - sag;
      const z = ZC + s * half;
      positions.push(x, y, z);
      const load = (1 - s * s) * 0.16 + 0.03;
      snowP.push(x, y + load, z);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < across; j++) {
      const a = id(i, j);
      const b = id(i, j + 1);
      const c = id(i + 1, j);
      const d = id(i + 1, j + 1);
      quad(positions, indices, a, c, d, b, 0, 1, 0);
      quad(snowP, snowI, a, c, d, b, 0, 1, 0);
    }
  }
  commit(lib, group, mat, positions, indices);
  commit(lib, group, snow, snowP, snowI);
};

export const element: ArchitectureElement = {
  id: 'p46-clinker-hull',
  name: 'Clinker hull on stocks',
  place: 'Arctic station',
  footprint: { w: 14, d: 9 },
  build: (lib) => {
    const group = new THREE.Group();
    const tar = lib.color('#1a1714', { roughness: 0.78 });
    const tar2 = lib.color('#2a241e', { roughness: 0.8 });
    const blue = lib.color('#3e6274', { roughness: 0.62 });
    const blue2 = lib.color('#56788a', { roughness: 0.6 });
    const white = lib.color('#e4ddd0', { roughness: 0.7 });
    const gunwale = lib.color('#2f4d5c', { roughness: 0.64 });
    const logMat = lib.standard('planks', { tint: '#6b5038', roughness: 0.95 });
    const canvas = lib.color('#cbb892', { roughness: 0.93 });
    const snow = lib.standard('snow', { roughness: 0.9 });

    const bands: Array<[number, number, THREE.Material]> = [
      [0, 0.24, tar],
      [0.16, 0.4, tar2],
      [0.32, 0.56, blue],
      [0.48, 0.72, blue2],
      [0.64, 0.88, white],
      [0.8, 1, gunwale],
    ];
    bands.forEach(([v0, v1, mat], band) => {
      addStrake(lib, group, mat, v0, v1, band);
    });

    box(lib, group, tar, LENGTH * 0.72, 0.14, 0.12, STERN + 0.15, 0.5, ZC - 0.06, 0.8);
    for (let i = 0; i < 5; i++) {
      const v = (i + 0.5) / 5;
      const y = keelAt(0) + sheerAt(0) * v;
      const half = beamAt(0) * (0.32 + 0.7 * v) + 0.02;
      const h = sheerAt(0) / 5 * 0.86;
      const mat = i < 2 ? tar : i === 4 ? white : blue;
      box(lib, group, mat, 0.07, h, half * 2, STERN - 0.06, y - h * 0.15, ZC - half, 0.6);
    }
    pole(lib, group, tar, 0.07, STERN + LENGTH - 0.05, keelAt(1) - 0.04, ZC, STERN + LENGTH - 0.35, keelAt(0.92) + sheerAt(0.92), ZC);

    for (const t of [0.18, 0.48, 0.76]) {
      const x = STERN + t * LENGTH;
      const geo = lib.track(new THREE.CylinderGeometry(0.13, 0.14, 2.5, 7));
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, logMat);
      mesh.position.set(x, 0.14, ZC);
      group.add(mesh);
      pole(lib, group, logMat, 0.08, x, 0.2, ZC - 1.05, x, keelAt(t) - 0.02, ZC - 0.42);
      pole(lib, group, logMat, 0.08, x, 0.2, ZC + 1.05, x, keelAt(t) - 0.02, ZC + 0.42);
      box(lib, group, logMat, 0.28, 0.1, 0.16, x - 0.14, 0.26, ZC - 0.72, 0.5);
      box(lib, group, logMat, 0.28, 0.1, 0.16, x - 0.14, 0.26, ZC + 0.56, 0.5);
    }

    addCover(lib, group, canvas, snow);

    const mast = lib.track(new THREE.CylinderGeometry(0.055, 0.08, 6.4, 7));
    mast.rotateZ(Math.PI / 2);
    const mastMesh = new THREE.Mesh(mast, logMat);
    mastMesh.position.set(6.3, 0.22, ZC + 1.55);
    group.add(mastMesh);
    box(lib, group, logMat, 0.35, 0.16, 0.2, 4.3, 0.08, ZC + 1.42, 0.5);
    box(lib, group, logMat, 0.35, 0.16, 0.2, 7.6, 0.08, ZC + 1.42, 0.5);
    box(lib, group, snow, 1.4, 0.08, 0.7, 5.4, 1.15, ZC + 0.2, 0.8);

    return group;
  },
};
