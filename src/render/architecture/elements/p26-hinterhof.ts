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
  tile = 1.4,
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
  tile = 1.3,
): void => {
  const geo = lib.track(worldUvPlane(w, d, tile));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x + w / 2, y, z + d / 2);
  group.add(mesh);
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
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, 1.6);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, 1.6);
  }
};

const addPiercedWallZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  z0: number,
  t: number,
  d: number,
  h: number,
  holes: ReadonlyArray<{ z: number; y: number; d: number; h: number }>,
): void => {
  const z1 = z0 + d;
  const ys = new Set<number>([0, h]);
  const local = holes
    .map((hole) => ({
      z0: Math.max(z0, hole.z),
      z1: Math.min(z1, hole.z + hole.d),
      y0: Math.max(0, hole.y),
      y1: Math.min(h, hole.y + hole.h),
    }))
    .filter((hole) => hole.z1 - hole.z0 > 0.02 && hole.y1 - hole.y0 > 0.02);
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
    const cuts = local.filter((hole) => hole.y0 < mid && mid < hole.y1).sort((p, q) => p.z0 - q.z0);
    let cursor = z0;
    for (const cut of cuts) {
      if (cut.z0 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, cut.z0 - cursor, 1.6);
      cursor = Math.max(cursor, cut.z1);
    }
    if (z1 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, z1 - cursor, 1.6);
  }
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const stucco = lib.standard('plaster', { tint: '#b3a48e', roughness: 0.96 });
  const stain = lib.standard('plaster', { tint: '#6d6458', roughness: 0.98 });
  const damp = lib.standard('plaster', { tint: '#4a453e', roughness: 0.98 });
  const timber = lib.standard('planks', { tint: '#6d5844', roughness: 0.88 });
  const railMat = lib.standard('planks', { tint: '#5a4636', roughness: 0.86 });
  const cobble = lib.standard('cobble', { tint: '#8a8680', roughness: 0.97 });
  const iron = lib.color('#3a3e42', { roughness: 0.48, metalness: 0.55 });
  const coal = lib.color('#1a1c1e', { roughness: 0.96 });
  const bin = lib.color('#2e3430', { roughness: 0.8 });

  const wallH = 12.7;
  const t = 0.42;
  const entryZ = 13.7;
  const entryX = 0.45;
  const entryW = 15.1;
  const archX = 6.5;
  const archW = 3.3;

  const entryHoles: Hole[] = [
    { x: archX, y: 0, w: archW, h: 2.95 },
    { x: archX + 0.28, y: 2.95, w: archW - 0.56, h: 0.24 },
    { x: archX + 0.62, y: 3.19, w: archW - 1.24, h: 0.2 },
    { x: 1.2, y: 0.7, w: 0.95, h: 1.9 },
    { x: 3.55, y: 0.7, w: 0.95, h: 1.9 },
    { x: 10.35, y: 0.7, w: 0.95, h: 1.9 },
    { x: 12.65, y: 0.7, w: 0.95, h: 1.9 },
  ];
  for (const y of [4.0, 7.2, 10.25]) {
    for (const x of [1.2, 3.7, 6.85, 10.15, 12.6]) entryHoles.push({ x, y, w: 0.95, h: y > 10 ? 1.5 : 1.65 });
  }
  addPiercedWallX(lib, group, stucco, entryX, entryZ, entryW, wallH, t, entryHoles);
  addBox(lib, group, stucco, entryX - 0.06, wallH, entryZ - 0.06, entryW + 0.12, 0.16, t + 0.14, 0.8);

  const farHoles: Hole[] = [];
  for (const y of [4.05, 7.25, 10.3]) {
    for (const x of [2.4, 5.5, 8.7, 11.8]) farHoles.push({ x, y, w: 0.85, h: 1.5 });
  }
  addPiercedWallX(lib, group, stucco, 0.45, 0.35, 15.1, wallH, t, farHoles);
  addBox(lib, group, stucco, 0.4, wallH, 0.28, 15.2, 0.16, t + 0.12, 0.8);

  const westHoles = [
    { z: 4.4, y: 0, d: 0.95, h: 2.15 },
    { z: 2.5, y: 4.15, d: 0.8, h: 1.45 },
    { z: 5.6, y: 4.15, d: 0.8, h: 1.45 },
    { z: 8.5, y: 4.15, d: 0.8, h: 1.45 },
    { z: 11.2, y: 4.15, d: 0.8, h: 1.45 },
    { z: 2.5, y: 7.35, d: 0.8, h: 1.45 },
    { z: 5.6, y: 7.35, d: 0.8, h: 1.45 },
    { z: 8.5, y: 7.35, d: 0.8, h: 1.45 },
    { z: 11.2, y: 7.35, d: 0.8, h: 1.45 },
    { z: 2.5, y: 10.4, d: 0.8, h: 1.4 },
    { z: 6.2, y: 10.4, d: 0.8, h: 1.4 },
    { z: 9.6, y: 10.4, d: 0.8, h: 1.4 },
  ];
  addPiercedWallZ(lib, group, stucco, 0.45, 0.77, t, 12.93, wallH, westHoles);
  addPiercedWallZ(lib, group, stucco, 15.13, 0.77, t, 12.93, wallH, [
    { z: 3.2, y: 4.1, d: 0.85, h: 1.5 },
    { z: 6.8, y: 4.1, d: 0.85, h: 1.5 },
    { z: 10.2, y: 4.1, d: 0.85, h: 1.5 },
    { z: 3.2, y: 7.3, d: 0.85, h: 1.5 },
    { z: 6.8, y: 7.3, d: 0.85, h: 1.5 },
    { z: 10.2, y: 7.3, d: 0.85, h: 1.5 },
    { z: 4.5, y: 10.35, d: 0.85, h: 1.4 },
    { z: 8.8, y: 10.35, d: 0.85, h: 1.4 },
  ]);

  addBox(lib, group, stain, 0.87, 0, 0.8, 0.04, 1.35, 12.6, 1);
  addBox(lib, group, stain, 0.9, 0, 0.78, 14.1, 1.15, 0.04, 1);
  addBox(lib, group, damp, 0.9, 0.2, 3.1, 0.03, 1.8, 0.35, 0.4);
  addBox(lib, group, stain, 1.3, 0, entryZ - 0.04, 4.8, 0.9, 0.04, 0.8);
  addBox(lib, group, stain, 10.1, 0, entryZ - 0.04, 4.6, 0.9, 0.04, 0.8);

  const deck = 1.2;
  const levels = [3.2, 6.4, 9.6];
  for (const y of levels) {
    addBox(lib, group, timber, 0.87, y - 0.08, 0.77, deck, 0.08, 12.7, 0.9);
    addBox(lib, group, timber, 2.07, y - 0.08, 0.77, 12.95, 0.08, deck, 0.9);
    for (let z = 1.1; z < 13.2; z += 1.15) {
      addBox(lib, group, railMat, 0.95, y - 0.22, z, 0.08, 0.14, 0.9, 0.4);
    }
    for (let x = 2.4; x < 14.6; x += 1.2) {
      addBox(lib, group, railMat, x, y - 0.22, 0.85, 0.85, 0.14, 0.08, 0.4);
    }
  }
  const railGaps = [
    [0.9, 4.65],
    [5.55, 7.75],
    [8.65, 10.85],
    [11.75, 13.35],
  ];
  for (const y of levels) {
    for (const span of railGaps) {
      const z0 = span[0]!;
      const z1 = span[1]!;
      addBox(lib, group, railMat, 1.96, y + 0.42, z0, 0.06, 0.06, z1 - z0, 0.4);
      addBox(lib, group, railMat, 1.96, y + 0.88, z0, 0.06, 0.07, z1 - z0, 0.4);
    }
    addBox(lib, group, railMat, 2.15, y + 0.88, 1.9, 12.7, 0.07, 0.06, 0.4);
    addBox(lib, group, railMat, 2.15, y + 0.42, 1.9, 12.7, 0.06, 0.06, 0.4);
  }
  for (let z = 1.3; z < 13.4; z += 1.7) {
    addBox(lib, group, railMat, 1.92, 0, z, 0.1, 10.55, 0.1, 0.5);
  }
  for (let x = 2.5; x < 14.8; x += 1.8) {
    addBox(lib, group, railMat, x, 0, 1.88, 0.1, 10.55, 0.1, 0.5);
  }
  for (const y of levels) {
    for (let z = 1.4; z < 13.2; z += 1.7) addBox(lib, group, railMat, 1.9, y, z, 0.08, 0.9, 0.08, 0.3);
    for (let x = 2.6; x < 14.6; x += 1.8) addBox(lib, group, railMat, x, y, 1.86, 0.08, 0.9, 0.08, 0.3);
  }

  const steps = 36;
  const rise = 9.6 / steps;
  const going = 0.26;
  const stairX = 2.14;
  const stairZ = 2.2;
  for (let i = 0; i < steps; i++) {
    const y = (i + 1) * rise;
    const z = stairZ + i * going;
    addBox(lib, group, timber, stairX, y - 0.06, z, 1.05, 0.06, going - 0.05, 0.6);
  }
  addRod(lib, group, railMat, stairX + 0.06, 0.15, stairZ, stairX + 0.06, 9.55, stairZ + 35 * going, 0.045);
  addRod(lib, group, railMat, stairX + 0.98, 0.15, stairZ, stairX + 0.98, 9.55, stairZ + 35 * going, 0.045);
  addRod(lib, group, railMat, stairX + 1.02, 1.05, stairZ, stairX + 1.02, 10.55, stairZ + 35 * going, 0.04);
  addBox(lib, group, railMat, stairX, 0, stairZ - 0.08, 0.1, 1.1, 0.1, 0.3);
  addBox(lib, group, railMat, stairX + 0.95, 9.5, stairZ + 35 * going, 0.1, 1.15, 0.1, 0.3);

  addGround(lib, group, cobble, 0.95, 0.85, 14.05, 12.7, 0.02, 1.2);
  addBox(lib, group, iron, 0.92, 1.05, 6.4, 0.28, 0.08, 0.08, 0.2);
  addRod(lib, group, iron, 1.02, 0.35, 6.44, 1.02, 1.1, 6.44, 0.03);
  addBox(lib, group, damp, 0.9, 0.15, 6.15, 0.03, 0.9, 0.55, 0.3);
  addBox(lib, group, bin, 12.4, 0, 2.15, 0.7, 0.85, 0.55, 0.6);
  addBox(lib, group, bin, 13.2, 0, 2.2, 0.62, 0.7, 0.5, 0.6);
  addBox(lib, group, coal, 13.15, 0, 3.15, 0.9, 0.38, 0.7, 0.5);
  addBox(lib, group, coal, 13.4, 0.28, 3.35, 0.4, 0.22, 0.35, 0.4);
  addBox(lib, group, timber, 12.2, 0, 1.15, 0.08, 0.7, 0.9, 0.4);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p26-hinterhof',
  name: 'Hinterhof galleries',
  place: 'East Berlin',
  footprint: { w: 16, d: 15 },
  build,
};
