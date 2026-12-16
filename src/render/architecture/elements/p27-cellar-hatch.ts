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
  tile = 1.1,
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
  tile = 1.2,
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
      uvs.push(v[0], v[2]);
    }
  };
  pushTri(a, b, c);
  pushTri(a, c, b);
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
      if (cut.x0 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, cut.x0 - cursor, yB - yA, t, 1.4);
      cursor = Math.max(cursor, cut.x1);
    }
    if (x1 > cursor + 0.02) addBox(lib, group, mat, cursor, yA, z0, x1 - cursor, yB - yA, t, 1.4);
  }
};

const addRing = (lib: MaterialLibrary, group: THREE.Group, mat: THREE.Material, x: number, y: number, z: number): void => {
  const geo = lib.track(new THREE.TorusGeometry(0.07, 0.012, 6, 10));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const stucco = lib.standard('plaster', { tint: '#b5a48c', roughness: 0.95 });
  const stone = lib.standard('rock', { tint: '#a39c92', roughness: 0.93 });
  const worn = lib.standard('cobble', { tint: '#8e8982', roughness: 0.97 });
  const iron = lib.color('#4a4e52', { roughness: 0.48, metalness: 0.68 });
  const rust = lib.color('#6a4a38', { roughness: 0.72, metalness: 0.4 });
  const mouth = lib.color('#141618', { roughness: 0.95 });
  const stain = lib.color('#1a1918', { roughness: 0.98 });
  const soot = lib.color('#2a2724', { roughness: 0.97 });

  addBox(lib, group, worn, 0.15, 0, 0.2, 11.7, 0.08, 7.55, 1.3);
  addPiercedWallX(lib, group, stucco, 0.3, 4.2, 11.4, 3.75, 0.5, [
    { x: 1.15, y: 1.85, w: 1.05, h: 1.45 },
    { x: 9.55, y: 1.85, w: 1.05, h: 1.45 },
  ]);
  addBox(lib, group, stone, 0.2, 0, 4.15, 11.6, 0.22, 0.12, 0.6);

  const addPair = (x: number, z: number, leafMat: THREE.Material, openRight: boolean, chipped: boolean): void => {
    const w = 1.72;
    const d = 1.38;
    addBox(lib, group, stone, x, 0.08, z, w, 0.12, 0.1, 0.4);
    addBox(lib, group, stone, x, 0.08, z + d - 0.1, w, 0.12, 0.1, 0.4);
    addBox(lib, group, stone, x, 0.08, z, 0.1, 0.12, d, 0.4);
    addBox(lib, group, stone, x + w - 0.1, 0.08, z, 0.1, 0.12, d, 0.4);
    const leafW = chipped ? 0.68 : 0.74;
    const leafD = 1.16;
    addBox(lib, group, leafMat, x + 0.14, 0.12, z + 0.14, leafW, 0.045, leafD, 0.45);
    if (!openRight) {
      addBox(lib, group, leafMat, x + 0.14 + leafW + 0.04, 0.14, z + 0.14, leafW, 0.045, leafD, 0.45);
      addRing(lib, group, iron, x + 0.14 + leafW * 0.5, 0.2, z + 0.55);
      addRing(lib, group, iron, x + 0.18 + leafW + leafW * 0.5, 0.2, z + 0.7);
    } else {
      addRing(lib, group, iron, x + 0.14 + leafW * 0.5, 0.2, z + 0.55);
      addGround(lib, group, mouth, x + 0.16 + leafW, z + 0.16, leafW - 0.04, leafD - 0.06, 0.09, 0.4);
      const hinge = new THREE.Group();
      hinge.position.set(x + 0.18 + leafW, 0.16, z + 0.14 + leafD);
      hinge.rotation.x = 0.95;
      const geo = lib.track(worldUvBox(leafW, 0.045, leafD, 0.45));
      const mesh = new THREE.Mesh(geo, leafMat);
      mesh.position.set(leafW / 2, 0.02, -leafD / 2);
      hinge.add(mesh);
      group.add(hinge);
      addRing(lib, group, iron, x + 0.18 + leafW + leafW * 0.55, 0.72, z + 0.14 + leafD - 0.55);
    }
  };

  addPair(0.55, 5.15, iron, false, false);
  addPair(4.15, 5.05, iron, true, false);
  addPair(8.2, 5.25, rust, false, true);

  const hatch = new THREE.Group();
  hatch.position.set(6.55, 0.12, 5.72);
  hatch.rotation.x = 0.78;
  const hatchGeo = lib.track(worldUvBox(0.82, 0.05, 1.22, 0.4));
  const hatchMesh = new THREE.Mesh(hatchGeo, iron);
  hatchMesh.position.set(0.41, 0.025, -0.61);
  hatch.add(hatchMesh);
  group.add(hatch);
  addFace(lib, group, stain, [
    [6.4, 0.55, 4.72],
    [7.45, 0.55, 4.72],
    [6.92, 2.05, 4.72],
  ]);
  addBox(lib, group, soot, 6.25, 0.15, 4.7, 1.45, 1.15, 0.04, 0.5);
  addBox(lib, group, stain, 6.7, 1.2, 4.7, 0.45, 1.15, 0.035, 0.4);
  addGround(lib, group, soot, 6.35, 4.85, 1.3, 1.15, 0.09, 0.6);

  addBox(lib, group, stone, 2.8, 0.08, 3.4, 0.7, 0.02, 0.08, 0.3);
  addBox(lib, group, stone, 7.1, 0.08, 6.7, 0.9, 0.015, 0.06, 0.3);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p27-cellar-hatch',
  name: 'Cellar hatch and coal chute',
  place: 'East Berlin',
  footprint: { w: 12, d: 8 },
  build,
};
