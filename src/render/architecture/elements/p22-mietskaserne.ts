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
  tile = 1.6,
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
  tile = 1.8,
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
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, tile);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, tile);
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
  tile = 1.8,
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
      if (cut.z0 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, cut.z0 - cursor, tile);
      cursor = Math.max(cursor, cut.z1);
    }
    if (z1 > cursor + 0.02) addBox(lib, group, mat, x0, yA, cursor, t, yB - yA, z1 - cursor, tile);
  }
};

const archHoles = (x: number): Hole[] => [
  { x, y: 0, w: 3.7, h: 2.9 },
  { x: x + 0.3, y: 2.9, w: 3.1, h: 0.26 },
  { x: x + 0.68, y: 3.16, w: 2.34, h: 0.22 },
  { x: x + 1.08, y: 3.38, w: 1.54, h: 0.18 },
];

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const stucco = lib.standard('plaster', { tint: '#b7a68c', roughness: 0.96 });
  const stuccoCourt = lib.standard('plaster', { tint: '#a39480', roughness: 0.97 });
  const stuccoDark = lib.standard('plaster', { tint: '#6e665c', roughness: 0.98 });
  const damp = lib.standard('plaster', { tint: '#7d7264', roughness: 0.98 });
  const passage = lib.standard('plaster', { tint: '#4e4943', roughness: 0.95 });
  const brick = lib.standard('brick', { tint: '#a45a46', roughness: 0.92 });
  const tile = lib.standard('roof_tiles', { tint: '#6b4a3e', roughness: 0.9 });
  const board = lib.standard('planks', { tint: '#5a4e42', roughness: 0.9 });
  const cobble = lib.standard('cobble', { tint: '#8f8b84', roughness: 0.97 });
  const stone = lib.standard('rock', { tint: '#9a948a', roughness: 0.94 });
  const stain = lib.color('#2c2926', { roughness: 0.98, metalness: 0.02 });
  const iron = lib.color('#3a3f44', { roughness: 0.46, metalness: 0.62 });
  const lace = lib.color('#e4dccb', { roughness: 0.82 });
  const pot = lib.color('#5c4036', { roughness: 0.84 });

  const wallX = 1;
  const wallW = 20;
  const frontZ = 13.55;
  const frontT = 0.5;
  const faceZ = frontZ + frontT;
  const backZ = 9.9;
  const backT = 0.42;
  const wallH = 16.35;
  const cols = [0.7, 3.15, 5.6, 8.05, 10.5, 12.95, 15.4, 17.85];
  const winW = 0.96;
  const archX = 9.15;

  const streetHoles: Hole[] = [...archHoles(archX)];
  for (let f = 0; f < 5; f++) {
    for (let c = 0; c < cols.length; c++) {
      if (f === 0 && (c === 3 || c === 4)) continue;
      const x = wallX + cols[c]!;
      const y = f === 0 ? 0.78 : f * 3.2 + 0.86;
      const h = f === 0 ? 2.05 : 1.84;
      streetHoles.push({ x, y, w: winW, h });
      addBox(lib, group, stuccoDark, x - 0.04, y - 0.07, faceZ, winW + 0.08, 0.08, 0.16, 0.6);
      addBox(lib, group, stucco, x - 0.06, y + h, faceZ - 0.02, winW + 0.12, 0.09, 0.14, 0.6);
      if (f === 2 && c === 1) {
        for (let p = 0; p < 4; p++) addBox(lib, group, board, x + 0.04, y + 0.12 + p * 0.46, faceZ, winW - 0.08, 0.34, 0.06, 0.7);
      } else if (f === 3 && c === 6) {
        addBox(lib, group, lace, x + 0.06, y + 0.12, frontZ + 0.16, 0.22, h - 0.24, 0.03, 0.4);
        addBox(lib, group, lace, x + winW - 0.28, y + 0.12, frontZ + 0.16, 0.22, h - 0.24, 0.03, 0.4);
      }
    }
  }
  addPiercedWallX(lib, group, stucco, wallX, frontZ, wallW, wallH, frontT, streetHoles);

  const courtHoles: Hole[] = [...archHoles(archX)];
  const pierCols = [2.35, 4.55, 7.0, 9.45, 11.9, 14.35, 16.8];
  for (let f = 1; f < 5; f++) {
    for (const local of pierCols) {
      courtHoles.push({ x: wallX + local, y: f * 3.2 + 0.95, w: 0.72, h: 1.6 });
    }
  }
  addPiercedWallX(lib, group, stuccoCourt, wallX, backZ, wallW, wallH, backT, courtHoles);

  const endHoles = [1, 2, 3, 4].map((f) => ({ z: 11.25, y: f * 3.2 + 0.9, d: 1.15, h: 1.6 }));
  addPiercedWallZ(lib, group, stucco, wallX, backZ + backT, 0.48, frontZ - (backZ + backT), wallH, endHoles);
  addPiercedWallZ(lib, group, stucco, wallX + wallW - 0.48, backZ + backT, 0.48, frontZ - (backZ + backT), wallH, endHoles);

  addBox(lib, group, passage, archX - 0.4, 0, backZ + backT, 0.4, 3.56, frontZ - (backZ + backT), 1.4);
  addBox(lib, group, passage, archX + 3.7, 0, backZ + backT, 0.4, 3.56, frontZ - (backZ + backT), 1.4);
  addBox(lib, group, passage, archX, 3.56, backZ + backT, 3.7, 0.16, frontZ - (backZ + backT), 1.4);
  addGround(lib, group, stone, archX, backZ + backT, 3.7, faceZ - (backZ + backT), 0.03, 1.1);

  addBox(lib, group, stucco, 0.7, 15.9, 13.85, 20.6, 0.42, 1.02, 1.5);
  addBox(lib, group, stuccoDark, 0.9, 16.28, 13.95, 20.2, 0.14, 0.78, 1.2);
  addBox(lib, group, stuccoDark, 0.85, 3.66, 13.9, 20.3, 0.16, 0.72, 1.2);
  addBox(lib, group, stuccoDark, 1.05, 0, faceZ, 7.9, 0.72, 0.05, 1);
  addBox(lib, group, stuccoDark, 13.05, 0, faceZ, 7.6, 0.72, 0.05, 1);
  addBox(lib, group, stain, 2.9, 0, faceZ, 1.15, 1.35, 0.04, 0.8);
  addBox(lib, group, damp, 4.4, 2.2, faceZ, 1.6, 2.4, 0.03, 1);
  addBox(lib, group, damp, 14.2, 8.4, faceZ, 2.1, 3.2, 0.03, 1);
  addBox(lib, group, stain, 16.8, 0, faceZ, 2.4, 0.45, 0.04, 0.8);

  for (const x of [3.4, 18.3]) {
    addRod(lib, group, iron, x, 0.08, 14.22, x, 15.85, 14.22, 0.045);
    addRod(lib, group, iron, x, 0.08, 14.22, x, 0.08, 14.55, 0.04);
    addBox(lib, group, iron, x - 0.08, 6.4, 14.05, 0.16, 0.08, 0.2, 0.3);
    addBox(lib, group, iron, x - 0.08, 12.2, 14.05, 0.16, 0.08, 0.2, 0.3);
  }

  addFace(lib, group, tile, [
    [1, 16.48, 13.75],
    [21, 16.48, 13.75],
    [21, 17.58, 11.55],
    [1, 17.58, 11.55],
  ]);
  addFace(lib, group, tile, [
    [21, 16.22, 9.75],
    [1, 16.22, 9.75],
    [1, 17.58, 11.55],
    [21, 17.58, 11.55],
  ]);
  addBox(lib, group, pot, 1.15, 17.5, 11.42, 19.7, 0.12, 0.22, 0.8);
  addBox(lib, group, board, 1, 16.15, 9.68, 20, 0.16, 0.1, 0.6);

  for (const x of [4.3, 11.0, 17.1]) {
    addBox(lib, group, brick, x, 16.7, 11.25, 0.66, 2.25, 0.7, 0.7);
    addBox(lib, group, pot, x - 0.04, 18.95, 11.2, 0.74, 0.22, 0.78, 0.4);
    const geo = lib.track(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8));
    const mesh = new THREE.Mesh(geo, pot);
    mesh.position.set(x + 0.33, 19.3, 11.6);
    group.add(mesh);
  }

  const sideHoles = [0.9, 4.15, 7.3].flatMap((y) =>
    [2.3, 5.4, 7.9].map((z) => ({ z, y, d: 0.82, h: 1.55 })),
  );
  addPiercedWallZ(lib, group, stuccoCourt, 1, 0.95, 0.46, 8.95, 9.7, sideHoles);
  addPiercedWallZ(lib, group, stuccoCourt, 20.54, 0.95, 0.46, 8.95, 9.7, sideHoles);
  const rearHoles: Hole[] = [];
  for (const local of [1.2, 4.1, 7.0, 9.9, 12.8, 15.7]) {
    for (const y of [0.85, 4.05, 7.25]) rearHoles.push({ x: 1 + local, y, w: 0.9, h: 1.6 });
  }
  addPiercedWallX(lib, group, stuccoCourt, 1, 0.4, 20, 9.7, 0.48, rearHoles);
  addFace(lib, group, tile, [
    [0.9, 9.65, 1.2],
    [21.1, 9.65, 1.2],
    [21.1, 10.75, 0.55],
    [0.9, 10.75, 0.55],
  ]);
  addFace(lib, group, tile, [
    [21.1, 9.6, 0.28],
    [0.9, 9.6, 0.28],
    [0.9, 10.75, 0.55],
    [21.1, 10.75, 0.55],
  ]);
  addBox(lib, group, brick, 6.2, 10.2, 0.4, 0.5, 1.15, 0.5, 0.5);

  addBox(lib, group, cobble, 0.15, 0, 14.05, 21.7, 0.07, 1.8, 1.2);
  addGround(lib, group, cobble, 1.55, 1.05, 18.9, 8.8, 0.025, 1.3);
  addBox(lib, group, stain, 10.3, 0.03, 1.3, 0.28, 0.02, 8.2, 0.4);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p22-mietskaserne',
  name: 'Mietskaserne',
  place: 'East Berlin',
  footprint: { w: 22, d: 16 },
  build,
};
