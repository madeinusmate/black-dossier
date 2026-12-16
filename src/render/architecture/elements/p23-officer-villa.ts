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
  tile = 1.5,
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
  tile = 2.4,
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
  const geo = lib.track(new THREE.CylinderGeometry(radius, radius, len, 6));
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
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, 1.5);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, 1.5);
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
      if (cut.z0 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, cut.z0 - cursor, 1.5);
      cursor = Math.max(cursor, cut.z1);
    }
    if (z1 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, z1 - cursor, 1.5);
  }
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const cream = lib.standard('plaster', { tint: '#e6dcc8', roughness: 0.9 });
  const slate = lib.standard('roof_slate', { tint: '#2e3842', roughness: 0.78, metalness: 0.08 });
  const stone = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.86 });
  const hedgeMat = lib.standard('foliage', { tint: '#3c5634', roughness: 0.95 });
  const gravel = lib.color('#cbbfa8', { roughness: 0.94 });
  const dirt = lib.standard('dirt', { tint: '#8b7358', roughness: 0.98 });
  const shutter = lib.color('#2f4636', { roughness: 0.72 });
  const timber = lib.standard('planks', { tint: '#6a5342', roughness: 0.84 });
  const glass = lib.color('#243038', { roughness: 0.14, metalness: 0.4 });
  const bark = lib.color('#5e4938', { roughness: 0.92 });
  const brick = lib.standard('brick', { tint: '#8d4e40', roughness: 0.9 });
  const iron = lib.color('#3e4448', { roughness: 0.45, metalness: 0.55 });

  const x0 = 4;
  const x1 = 13.6;
  const z0 = 4.6;
  const z1 = 11.8;
  const t = 0.38;
  const wallH = 6.4;

  addGround(lib, group, dirt, 0.55, 0.55, 16.9, 14.15, 0.015, 1.8);
  addGround(lib, group, gravel, 7.65, 13.45, 1.85, 1.35, 0.04, 0.7);
  addBox(lib, group, stone, 0.2, 0, 15.05, 17.6, 0.06, 0.85, 1.2);

  const frontHoles: Hole[] = [
    { x: 7.95, y: 0.18, w: 1.2, h: 2.28 },
    { x: 5.15, y: 0.75, w: 0.95, h: 1.7 },
    { x: 11.35, y: 0.75, w: 0.95, h: 1.7 },
    { x: 5.15, y: 3.85, w: 0.95, h: 1.6 },
    { x: 8.05, y: 3.85, w: 1.05, h: 1.6 },
    { x: 11.35, y: 3.85, w: 0.95, h: 1.6 },
  ];
  addPiercedWallX(lib, group, cream, x0, z1 - t, x1 - x0, wallH, t, frontHoles);
  addPiercedWallX(lib, group, cream, x0, z0, x1 - x0, wallH, t, [
    { x: 5.3, y: 0.8, w: 0.9, h: 1.55 },
    { x: 10.5, y: 0.8, w: 0.9, h: 1.55 },
    { x: 5.3, y: 3.9, w: 0.9, h: 1.55 },
    { x: 10.5, y: 3.9, w: 0.9, h: 1.55 },
  ]);
  const sideHoles = [
    { z: 6.05, y: 0.8, d: 0.9, h: 1.55 },
    { z: 9.15, y: 0.8, d: 0.9, h: 1.55 },
    { z: 6.05, y: 3.9, d: 0.9, h: 1.55 },
    { z: 9.15, y: 3.9, d: 0.9, h: 1.55 },
  ];
  addPiercedWallZ(lib, group, cream, x0, z0, t, z1 - z0, wallH, sideHoles);
  addPiercedWallZ(lib, group, cream, x1 - t, z0, t, z1 - z0, wallH, sideHoles);

  const glaze = (x: number, y: number, z: number, w: number, h: number, d: number): void => {
    addBox(lib, group, glass, x, y, z, w, h, d, 0.5);
  };
  glaze(5.22, 0.88, z1 - 0.12, 0.8, 1.45, 0.03);
  glaze(11.42, 0.88, z1 - 0.12, 0.8, 1.45, 0.03);
  glaze(5.22, 3.98, z1 - 0.12, 0.8, 1.35, 0.03);
  glaze(8.15, 3.98, z1 - 0.12, 0.85, 1.35, 0.03);
  glaze(11.42, 3.98, z1 - 0.12, 0.8, 1.35, 0.03);

  const addShutters = (x: number, y: number, z: number, w: number, h: number): void => {
    addBox(lib, group, shutter, x - 0.3, y, z, 0.26, h, 0.06, 0.4);
    addBox(lib, group, shutter, x + w + 0.04, y, z, 0.26, h, 0.06, 0.4);
  };
  addShutters(5.15, 0.75, z1, 0.95, 1.7);
  addShutters(11.35, 0.75, z1, 0.95, 1.7);
  addShutters(5.15, 3.85, z1, 0.95, 1.6);
  addShutters(8.05, 3.85, z1, 1.05, 1.6);
  addShutters(11.35, 3.85, z1, 0.95, 1.6);
  addBox(lib, group, shutter, x0 - 0.02, 0.8, 5.72, 0.06, 1.55, 0.26, 0.4);
  addBox(lib, group, shutter, x0 - 0.02, 0.8, 9.15 + 0.94, 0.06, 1.55, 0.26, 0.4);
  addBox(lib, group, shutter, x1 - 0.04, 3.9, 5.72, 0.06, 1.55, 0.26, 0.4);
  addBox(lib, group, shutter, x1 - 0.04, 3.9, 9.15 + 0.94, 0.06, 1.55, 0.26, 0.4);

  const addQuoin = (cx: number, cz: number, xSign: number, zSign: number): void => {
    for (let i = 0; i < 10; i++) {
      const y = i * 0.64;
      const alongX = i % 2 === 0;
      const reachX = alongX ? 0.72 : 0.36;
      const reachZ = alongX ? 0.36 : 0.72;
      const proud = 0.06;
      const thick = 0.18;
      const zx = xSign > 0 ? cx : cx - reachX;
      const zz = zSign > 0 ? cz - proud : cz - thick + proud;
      addBox(lib, group, stone, zx, y, zz, reachX, 0.58, thick, 0.7);
      const xx = xSign > 0 ? cx - proud : cx - thick + proud;
      const xz = zSign > 0 ? cz : cz - reachZ;
      addBox(lib, group, stone, xx, y, xz, thick, 0.58, reachZ, 0.7);
    }
  };
  addQuoin(x0, z1, 1, -1);
  addQuoin(x1, z1, -1, -1);
  addQuoin(x0, z0, 1, 1);
  addQuoin(x1, z0, -1, 1);

  addBox(lib, group, stone, 6.5, 0, 13.15, 4.15, 0.12, 0.38, 0.8);
  addBox(lib, group, stone, 6.55, 0.12, 12.75, 4.05, 0.12, 0.42, 0.8);
  addBox(lib, group, stone, 6.4, 0.24, 11.75, 4.35, 0.1, 1.05, 0.8);
  addBox(lib, group, cream, 6.62, 0.34, 13.15, 0.22, 2.62, 0.22, 0.6);
  addBox(lib, group, cream, 10.3, 0.34, 13.15, 0.22, 2.62, 0.22, 0.6);
  addBox(lib, group, cream, 6.45, 2.96, 12.95, 4.25, 0.16, 0.48, 0.6);
  addBox(lib, group, slate, 6.3, 3.12, 11.65, 4.55, 0.1, 1.95, 1.2);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(7.95, 0.36, z1);
  doorPivot.rotation.y = 0.28;
  const doorGeo = lib.track(worldUvBox(1.12, 2.15, 0.06, 0.7));
  const doorMesh = new THREE.Mesh(doorGeo, timber);
  doorMesh.position.set(0.56, 1.075, 0.08);
  doorPivot.add(doorMesh);
  group.add(doorPivot);
  addBox(lib, group, iron, 8.85, 1.15, z1 + 0.02, 0.08, 0.16, 0.08, 0.2);

  const rx0 = 3.55;
  const rx1 = 14.05;
  const rz0 = 4.15;
  const rz1 = 12.25;
  const yE = 6.42;
  const yR = 8.58;
  const inset = (rz1 - rz0) / 2;
  const hx0 = rx0 + inset;
  const hx1 = rx1 - inset;
  const zc = (rz0 + rz1) / 2;
  addFace(lib, group, slate, [
    [rx0, yE, rz1],
    [rx1, yE, rz1],
    [hx1, yR, zc],
    [hx0, yR, zc],
  ]);
  addFace(lib, group, slate, [
    [rx1, yE, rz0],
    [rx0, yE, rz0],
    [hx0, yR, zc],
    [hx1, yR, zc],
  ]);
  addFace(lib, group, slate, [
    [rx0, yE, rz1],
    [hx0, yR, zc],
    [rx0, yE, rz0],
  ]);
  addFace(lib, group, slate, [
    [rx1, yE, rz0],
    [hx1, yR, zc],
    [rx1, yE, rz1],
  ]);
  addBox(lib, group, slate, hx0, yR, zc - 0.1, hx1 - hx0, 0.12, 0.2, 0.8);
  addBox(lib, group, brick, 9.15, 7.3, 8.05, 0.55, 2.15, 0.55, 0.5);
  addBox(lib, group, stone, 9.08, 9.45, 7.98, 0.7, 0.16, 0.7, 0.4);

  const wallT = 0.28;
  const gate0 = 7.4;
  const gate1 = 9.8;
  addBox(lib, group, stone, 0.4, 0, 14.7, gate0 - 0.4, 0.8, wallT, 0.8);
  addBox(lib, group, stone, gate1, 0, 14.7, 17.6 - gate1, 0.8, wallT, 0.8);
  addBox(lib, group, stone, 0.4, 0, 0.35, wallT, 0.8, 14.35, 0.8);
  addBox(lib, group, stone, 17.32, 0, 0.35, wallT, 0.8, 14.35, 0.8);
  addBox(lib, group, stone, 0.4, 0, 0.35, 17.2, 0.8, wallT, 0.8);
  addBox(lib, group, iron, gate0, 0.35, 14.78, 0.06, 0.42, 0.06, 0.2);
  addBox(lib, group, iron, gate1 - 0.06, 0.35, 14.78, 0.06, 0.42, 0.06, 0.2);

  const addHedgeRun = (x: number, z: number, w: number, d: number, alongX: boolean): void => {
    const step = alongX ? 1.35 : 1.2;
    const span = alongX ? w : d;
    const n = Math.max(1, Math.floor(span / step));
    for (let i = 0; i < n; i++) {
      const size = span / n - 0.06;
      const lift = 0.9 + ((i * 5) % 3) * 0.06;
      if (alongX) addBox(lib, group, hedgeMat, x + (span / n) * i, 0, z, size, lift, d, 0.8);
      else addBox(lib, group, hedgeMat, x, 0, z + (span / n) * i, w, lift, size, 0.8);
    }
  };
  addHedgeRun(0.75, 14.15, gate0 - 0.9, 0.5, true);
  addHedgeRun(gate1 + 0.1, 14.15, 17.2 - gate1, 0.5, true);
  addHedgeRun(0.78, 0.7, 0.48, 13.2, false);
  addHedgeRun(16.75, 0.7, 0.48, 13.2, false);

  const trunk = lib.track(new THREE.CylinderGeometry(0.1, 0.16, 4.4, 7));
  const trunkMesh = new THREE.Mesh(trunk, bark);
  trunkMesh.position.set(15.35, 2.2, 8.4);
  group.add(trunkMesh);
  addRod(lib, group, bark, 15.35, 2.1, 8.4, 16.45, 3.3, 8.9, 0.045);
  addRod(lib, group, bark, 15.35, 2.5, 8.4, 14.45, 3.55, 7.7, 0.04);
  addRod(lib, group, bark, 15.35, 3.0, 8.4, 16.3, 4.35, 7.85, 0.035);
  addRod(lib, group, bark, 15.35, 3.3, 8.4, 15.05, 4.55, 9.25, 0.032);
  addRod(lib, group, bark, 16.45, 3.3, 8.9, 16.9, 3.85, 9.35, 0.022);
  addRod(lib, group, bark, 14.45, 3.55, 7.7, 14.15, 4.15, 7.25, 0.02);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p23-officer-villa',
  name: 'Officer villa',
  place: 'East Berlin',
  footprint: { w: 18, d: 16 },
  build,
};
