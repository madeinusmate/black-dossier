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
  tile = 1.2,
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
  tile = 1.4,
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
  tile = 1.6,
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

const addMound = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  height: number,
  seed: number,
): void => {
  const rings = 7;
  const segs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const vert = (i: number, j: number): [number, number, number] => {
    const v = i / rings;
    const u = (j / segs) * Math.PI * 2;
    const rad = Math.sin(v * Math.PI * 0.5);
    const fall = Math.cos(v * Math.PI * 0.5);
    const wobble = 1 + 0.05 * Math.sin(u * 3 + seed) + 0.03 * Math.cos(v * 5 + seed);
    return [cx + Math.cos(u) * rx * rad * wobble, Math.max(0, height * fall ** 0.8), cz + Math.sin(u) * rz * rad * wobble];
  };
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const p0 = vert(i, j);
      const p1 = vert(i, j + 1);
      const p2 = vert(i + 1, j + 1);
      const p3 = vert(i + 1, j);
      for (const p of [p0, p1, p2, p0, p2, p1, p0, p2, p3, p0, p3, p2]) {
        positions.push(p[0], p[1], p[2]);
        uvs.push(p[0] / 1.2, p[2] / 1.2);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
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
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, 1.1);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, 1.1);
  }
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const brick = lib.standard('brick', { tint: '#8d4b3c', roughness: 0.94 });
  const plaster = lib.standard('plaster', { tint: '#c4b49a', roughness: 0.96 });
  const plasterDark = lib.standard('plaster', { tint: '#8a7d6c', roughness: 0.97 });
  const char = lib.color('#1c1816', { roughness: 0.94 });
  const dust = lib.standard('dirt', { tint: '#7a6a58', roughness: 0.98 });
  const tile = lib.standard('roof_tiles', { tint: '#6a4036', roughness: 0.9 });
  const timber = lib.color('#3a2c24', { roughness: 0.9 });

  const bays = [
    { x: 0.45, w: 2.55, h: 11.15 },
    { x: 3.0, w: 2.75, h: 13.65 },
    { x: 5.75, w: 2.5, h: 9.55 },
    { x: 8.25, w: 2.7, h: 12.35 },
    { x: 10.95, w: 2.4, h: 7.85 },
  ];
  const wallZ = 10.35;
  const wallT = 0.58;
  const winW = 1.16;

  for (const bay of bays) {
    const holes: Hole[] = [];
    const wx = bay.x + (bay.w - winW) / 2;
    const rows = [0, 3.4, 6.6, 9.8];
    for (const y of rows) {
      const h = y === 0 ? 2.6 : 1.62;
      if (y + h < bay.h - 0.28) holes.push({ x: wx, y, w: winW, h });
    }
    addPiercedWallX(lib, group, brick, bay.x, wallZ, bay.w, bay.h, wallT, holes);
    addBox(lib, group, char, bay.x + 0.15, bay.h - 0.35, wallZ + 0.08, bay.w * 0.55, 0.28, wallT - 0.1, 0.6);
    addBox(lib, group, brick, bay.x + bay.w * 0.2, bay.h, wallZ + 0.12, 0.28, 0.22, 0.32, 0.4);
    addBox(lib, group, brick, bay.x + bay.w * 0.62, bay.h - 0.05, wallZ + 0.2, 0.22, 0.38, 0.24, 0.4);

    const pier = (bay.w - winW) / 2;
    if (pier > 0.2) {
      addBox(lib, group, plaster, bay.x + 0.08, 2.75, wallZ + wallT, pier - 0.14, Math.min(3.4, bay.h - 3.1), 0.07, 0.8);
      addBox(lib, group, plasterDark, bay.x + bay.w - pier + 0.06, 0.4, wallZ + wallT, pier - 0.16, Math.min(2.1, bay.h - 0.8), 0.06, 0.8);
    }
    if (bay.h > 7) {
      addBox(lib, group, plaster, bay.x + 0.2, 6.15, wallZ + wallT, bay.w - 0.45, 0.38, 0.05, 0.7);
    }
    for (const y of [3.2, 6.4, 9.6]) {
      if (y < bay.h - 0.8) {
        addRod(lib, group, timber, bay.x + bay.w * 0.35, y, wallZ - 0.02, bay.x + bay.w * 0.42, y - 0.45, wallZ - 1.15, 0.07);
        addBox(lib, group, char, wx, y + (y === 0 ? 2.5 : 1.55), wallZ + wallT - 0.02, winW, 0.1, 0.08, 0.4);
      }
    }
  }

  addPiercedWallX(lib, group, brick, 0.4, 7.15, 0.5, 12.3, 3.2, [
    { x: 0.4, y: 1.2, w: 0.5, h: 1.7 },
    { x: 0.4, y: 4.6, w: 0.5, h: 1.55 },
    { x: 0.4, y: 8.0, w: 0.5, h: 1.4 },
  ]);
  addBox(lib, group, brick, 0.4, 0, 4.15, 0.5, 8.5, 3.0, 1);
  addBox(lib, group, brick, 0.4, 0, 1.05, 0.5, 4.7, 3.1, 1);
  addBox(lib, group, char, 0.48, 8.2, 6.4, 0.34, 0.22, 0.7, 0.4);
  addFace(lib, group, brick, [
    [0.4, 12.3, 7.15],
    [0.9, 12.3, 7.15],
    [0.9, 8.5, 4.4],
    [0.4, 8.5, 4.4],
  ]);

  addFace(lib, group, tile, [
    [3.15, 13.45, 10.85],
    [5.55, 13.4, 10.9],
    [5.65, 12.55, 9.55],
    [3.25, 12.6, 9.5],
  ]);
  addFace(lib, group, tile, [
    [3.35, 12.55, 9.5],
    [5.45, 12.45, 9.55],
    [5.7, 10.15, 7.7],
    [3.55, 10.35, 7.65],
  ]);
  addRod(lib, group, timber, 3.4, 13.35, 10.7, 4.3, 11.4, 8.2, 0.08);
  addRod(lib, group, timber, 4.3, 11.4, 8.2, 4.7, 9.1, 6.6, 0.06);
  addBox(lib, group, tile, 4.5, 8.55, 6.15, 0.7, 0.08, 0.55, 0.5);
  addBox(lib, group, char, 3.5, 13.2, 10.55, 1.8, 0.12, 0.35, 0.4);

  addMound(lib, group, dust, 6.4, 6.3, 2.1, 1.55, 1.65, 2);
  addMound(lib, group, brick, 8.6, 5.4, 1.35, 1.15, 1.15, 5);
  const chunks: Array<[number, number, number, number, number, number]> = [
    [4.2, 0, 5.6, 0.55, 0.32, 0.4],
    [5.1, 0, 6.8, 0.4, 0.48, 0.35],
    [7.4, 0, 5.1, 0.62, 0.28, 0.45],
    [9.2, 0.2, 6.2, 0.35, 0.4, 0.3],
    [3.6, 0, 4.4, 0.48, 0.22, 0.5],
    [10.4, 0, 5.8, 0.4, 0.36, 0.42],
    [6.8, 0.3, 7.1, 0.3, 0.24, 0.28],
    [2.4, 0, 7.4, 0.7, 0.4, 0.45],
  ];
  for (const [x, y, z, w, h, d] of chunks) addBox(lib, group, brick, x, y, z, w, h, d, 0.4);
  addBox(lib, group, plaster, 5.4, 0, 4.8, 0.5, 0.16, 0.4, 0.4);
  addBox(lib, group, plaster, 8.1, 0.1, 6.6, 0.42, 0.12, 0.32, 0.4);
  addBox(lib, group, plasterDark, 11.15, 0, 11.15, 0.55, 0.2, 0.4, 0.4);
  addBox(lib, group, plaster, 1.2, 0, 11.2, 0.7, 0.18, 0.45, 0.4);
  addBox(lib, group, brick, 6.6, 0, 11.25, 0.35, 0.28, 0.3, 0.3);
  addGround(lib, group, dust, 1.5, 2.2, 10.5, 7.6, 0.015, 1.6);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p25-burned-shell',
  name: 'Burned-out shell',
  place: 'East Berlin',
  footprint: { w: 14, d: 12 },
  build,
};
