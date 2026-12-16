import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 1.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const geo = lib.track(worldUvBox(w, h, d, tile));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addGround = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  w: number,
  d: number,
  y = 0.02,
  tile = 1.6,
): void => {
  const geo = lib.track(worldUvPlane(w, d, tile));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x + w / 2, y, z + d / 2);
  group.add(mesh);
};

const addFace = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  pts: ReadonlyArray<readonly [number, number, number]>,
  tile = 2.2,
): void => {
  const a = pts[0];
  const b = pts[1];
  const c = pts[2];
  if (!a || !b || !c) return;
  const positions: number[] = [];
  const uvs: number[] = [];
  const pushTri = (
    p: readonly [number, number, number],
    q: readonly [number, number, number],
    r: readonly [number, number, number],
  ): void => {
    for (const v of [p, q, r]) {
      positions.push(v[0], v[1], v[2]);
      uvs.push(v[0] / tile, (v[2] + v[1]) / tile);
    }
  };
  pushTri(a, b, c);
  pushTri(a, c, b);
  const d = pts[3];
  if (d) {
    pushTri(a, c, d);
    pushTri(a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const geo = lib.track(new THREE.CylinderGeometry(radius, radius, len, 5));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

type Hole = { x: number; y: number; w: number; h: number };

const addPiercedWallX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  z0: number,
  w: number,
  h: number,
  t: number,
  holes: readonly Hole[],
): void => {
  const x1 = x0 + w;
  const ys = new Set<number>([0, h]);
  const local = holes
    .map((hole) => ({
      x0: Math.max(x0, hole.x),
      x1: Math.min(x1, hole.x + hole.w),
      y0: Math.max(0, hole.y),
      y1: Math.min(h, hole.y + hole.h),
    }))
    .filter((hole) => hole.x1 - hole.x0 > 0.02 && hole.y1 - hole.y0 > 0.02);
  for (const hole of local) {
    ys.add(hole.y0);
    ys.add(hole.y1);
  }
  const bands = [...ys].sort((p, q) => p - q);
  for (let i = 0; i < bands.length - 1; i++) {
    const yA = bands[i]!;
    const yB = bands[i + 1]!;
    if (yB - yA < 0.02) continue;
    const mid = (yA + yB) / 2;
    const cuts = local.filter((hole) => hole.y0 < mid && mid < hole.y1).sort((p, q) => p.x0 - q.x0);
    let cursor = x0;
    for (const cut of cuts) {
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, 1.4);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, 1.4);
  }
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const brick = lib.standard('brick', { tint: '#7a4034', roughness: 0.93 });
  const pier = lib.standard('brick', { tint: '#5e322c', roughness: 0.9 });
  const slate = lib.standard('roof_slate', { tint: '#3a4148', roughness: 0.82, metalness: 0.12 });
  const glass = lib.color('#c5d5de', { roughness: 0.12, metalness: 0.28 });
  const steel = lib.color('#6a7074', { roughness: 0.42, metalness: 0.72 });
  const soot = lib.color('#241f1c', { roughness: 0.96 });
  const doorMat = lib.standard('planks', { tint: '#4a4038', roughness: 0.88 });
  const concrete = lib.standard('concrete', { tint: '#8d8a82', roughness: 0.94 });
  const apron = lib.standard('concrete', { tint: '#9a968c', roughness: 0.96 });
  const iron = lib.color('#2c3033', { roughness: 0.5, metalness: 0.6 });

  const x0 = 0.7;
  const x1 = 22.8;
  const length = x1 - x0;
  const farZ = 1.4;
  const nearZ = 8.45;
  const t = 0.42;
  const wallH = 4.12;
  const doorX = 5.4;
  const doorW = 5.0;

  addPiercedWallX(lib, group, brick, x0, nearZ, length, wallH, t, [{ x: doorX, y: 0, w: doorW, h: 3.38 }]);
  addPiercedWallX(lib, group, brick, x0, farZ, length, wallH, t, [
    { x: 3.2, y: 2.35, w: 1.4, h: 0.85 },
    { x: 8.4, y: 2.35, w: 1.4, h: 0.85 },
    { x: 14.2, y: 2.35, w: 1.4, h: 0.85 },
    { x: 19.2, y: 2.35, w: 1.4, h: 0.85 },
  ]);
  addBox(lib, group, brick, x0, 0, farZ, t, wallH, nearZ + t - farZ, 1.4);
  addBox(lib, group, brick, x1 - t, 0, farZ, t, wallH, nearZ + t - farZ, 1.4);

  for (const x of [0.55, 5.15, 10.25, 15.7, 22.15]) {
    addBox(lib, group, pier, x, 0, nearZ + t - 0.08, 0.42, wallH + 0.08, 0.55, 0.8);
  }
  addBox(lib, group, pier, 0.55, 0, farZ - 0.2, 0.38, wallH, 0.34, 0.6);
  addBox(lib, group, pier, 22.25, 0, farZ - 0.12, 0.38, wallH, 0.28, 0.6);

  addBox(lib, group, steel, 4.9, 3.38, nearZ + 0.28, 8.2, 0.16, 0.22, 0.5);
  addBox(lib, group, steel, 4.9, 3.52, nearZ + 0.34, 8.2, 0.06, 0.1, 0.3);
  addBox(lib, group, doorMat, 7.85, 0.08, nearZ + t + 0.02, 4.55, 3.18, 0.1, 0.9);
  addBox(lib, group, iron, 7.95, 3.22, nearZ + t - 0.02, 4.35, 0.08, 0.08, 0.3);
  addBox(lib, group, soot, doorX - 0.15, 3.5, nearZ + t, doorW + 0.5, 0.58, 0.04, 0.6);
  addBox(lib, group, steel, doorX - 0.1, 3.28, nearZ + 0.08, doorW + 0.2, 0.14, t + 0.12, 0.4);

  addGround(lib, group, concrete, x0 + 0.5, farZ + t + 0.05, length - 1, nearZ - farZ - t - 0.1, 0.02, 2);
  addBox(lib, group, apron, 0.45, 0, 9.15, 23.1, 0.08, 2.55, 1.6);

  const zLo = 1.15;
  const zHi = 9.15;
  const y0 = 4.12;
  const y1 = 6.42;
  const bays = 4;
  const bayW = length / bays;
  const steep = 0.95;
  for (let i = 0; i < bays; i++) {
    const xA = x0 + i * bayW;
    const xB = xA + bayW - steep;
    const xC = xA + bayW;
    addFace(lib, group, slate, [
      [xA, y0, zLo],
      [xA, y0, zHi],
      [xB, y1, zHi],
      [xB, y1, zLo],
    ]);
    addFace(lib, group, glass, [
      [xB, y1, zLo],
      [xB, y1, zHi],
      [xC, y0, zHi],
      [xC, y0, zLo],
    ]);
    addBox(lib, group, steel, xB - 0.06, y1 - 0.02, zLo, 0.12, 0.1, zHi - zLo, 0.4);
    addBox(lib, group, iron, xC - 0.08, y0, zLo, 0.16, 0.08, zHi - zLo, 0.4);
    for (const z of [2.2, 4.0, 5.8, 7.6]) {
      addRod(lib, group, steel, xB, y1, z, xC, y0, z, 0.03);
    }
    addRod(lib, group, steel, xB, y1 - 0.05, zLo + 0.15, xB, y1 - 0.05, zHi - 0.15, 0.025);
    addRod(lib, group, steel, (xB + xC) / 2, (y0 + y1) / 2, zLo + 0.2, (xB + xC) / 2, (y0 + y1) / 2, zHi - 0.2, 0.025);
  }
  for (const z of [2.4, 4.3, 6.4, 8.2]) {
    addRod(lib, group, iron, x0 + bayW, y0 + 0.05, z, x0 + bayW * 2 - steep, y1 - 0.15, z, 0.045);
  }

  return group;
};

export const element: ArchitectureElement = {
  id: 'p24-brick-workshop',
  name: 'Brick workshop',
  place: 'East Berlin',
  footprint: { w: 24, d: 12 },
  build,
};
