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
      uvs.push(v[0] / 2, v[2] / 2);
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

const addSag = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  sag: number,
  radius: number,
): void => {
  const steps = 8;
  let px = ax;
  let py = ay;
  let pz = az;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t - sag * (1 - (2 * t - 1) ** 2);
    const z = az + (bz - az) * t;
    addRod(lib, group, mat, px, py, pz, x, y, z, radius);
    px = x;
    py = y;
    pz = z;
  }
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

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const stucco = lib.standard('plaster', { tint: '#b7a890', roughness: 0.95 });
  const tile = lib.standard('roof_tiles', { tint: '#6a4c40', roughness: 0.88 });
  const iron = lib.color('#2a2d31', { roughness: 0.4, metalness: 0.72 });
  const wire = lib.color('#1a1c20', { roughness: 0.35, metalness: 0.8 });
  const lampIron = lib.color('#3c4146', { roughness: 0.45, metalness: 0.6 });
  const glow = lib.color('#f0d2a4', { roughness: 0.35, emissive: '#c47a32', emissiveIntensity: 0.55 });
  const pave = lib.standard('concrete', { tint: '#8a877f', roughness: 0.95 });
  const bed = lib.standard('concrete', { tint: '#5a564e', roughness: 0.94 });
  const rail = lib.color('#8d9296', { roughness: 0.35, metalness: 0.82 });

  const holes: Hole[] = [];
  for (const y of [1.05, 3.85]) {
    for (const x of [1.3, 3.9, 6.5, 9.1, 11.7, 14.3]) holes.push({ x, y, w: 0.95, h: 1.6 });
  }
  addPiercedWallX(lib, group, stucco, 0.4, 0.28, 17.2, 6.5, 0.42, holes);
  addBox(lib, group, stucco, 0.25, 6.28, 0.4, 17.5, 0.26, 0.72, 1);
  addFace(lib, group, tile, [
    [0.35, 6.62, 0.45],
    [17.65, 6.62, 0.45],
    [17.65, 7.48, 1.55],
    [0.35, 7.48, 1.55],
  ]);

  const addPole = (x: number, z: number): void => {
    const geo = lib.track(new THREE.CylinderGeometry(0.05, 0.09, 9.15, 8));
    const mesh = new THREE.Mesh(geo, iron);
    mesh.position.set(x, 4.575, z);
    group.add(mesh);
    addBox(lib, group, iron, x - 0.18, 0, z - 0.18, 0.36, 0.08, 0.36, 0.3);
    const cap = lib.track(new THREE.CylinderGeometry(0.02, 0.05, 0.18, 6));
    const capMesh = new THREE.Mesh(cap, iron);
    capMesh.position.set(x, 9.22, z);
    group.add(capMesh);
  };
  for (const x of [1.35, 16.15]) {
    addPole(x, 2.25);
    addPole(x, 10.5);
    addBox(lib, group, iron, x - 0.05, 7.75, 2.25, 0.1, 0.1, 1.7, 0.3);
    addBox(lib, group, iron, x - 0.05, 7.75, 8.75, 0.1, 0.1, 1.75, 0.3);
    addRod(lib, group, iron, x, 6.7, 2.25, x, 7.8, 3.9, 0.035);
    addRod(lib, group, iron, x, 6.7, 10.5, x, 7.8, 8.85, 0.035);
    addSag(lib, group, wire, x, 7.85, 3.95, x, 7.85, 8.75, 0.34, 0.022);
    addRod(lib, group, wire, x, 7.51, 6.35, x, 6.55, 6.35, 0.016);
    const disc = lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8));
    const a = new THREE.Mesh(disc, iron);
    a.position.set(x, 7.88, 3.95);
    a.rotation.x = Math.PI / 2;
    group.add(a);
    const b = new THREE.Mesh(disc, iron);
    b.position.set(x, 7.88, 8.75);
    b.rotation.x = Math.PI / 2;
    group.add(b);
  }

  addSag(lib, group, wire, 0.4, 6.15, 6.35, 1.35, 6.55, 6.35, 0.12, 0.028);
  addSag(lib, group, wire, 1.35, 6.55, 6.35, 16.15, 6.55, 6.35, 0.42, 0.03);
  addSag(lib, group, wire, 16.15, 6.55, 6.35, 17.6, 6.15, 6.35, 0.12, 0.028);
  addSag(lib, group, wire, 1.35, 6.95, 6.35, 16.15, 6.95, 6.35, 0.28, 0.02);

  const lampGeo = lib.track(new THREE.CylinderGeometry(0.045, 0.07, 4.55, 8));
  const lampPole = new THREE.Mesh(lampGeo, lampIron);
  lampPole.position.set(8.8, 2.275, 10.65);
  group.add(lampPole);
  addBox(lib, group, lampIron, 8.62, 0, 10.48, 0.36, 0.08, 0.36, 0.3);
  addBox(lib, group, lampIron, 8.72, 4.35, 9.85, 0.12, 0.08, 0.85, 0.3);
  addBox(lib, group, lampIron, 8.55, 4.15, 9.7, 0.46, 0.08, 0.28, 0.3);
  addBox(lib, group, glow, 8.62, 4.23, 9.76, 0.32, 0.22, 0.16, 0.2);

  addGround(lib, group, pave, 0.2, 1.7, 17.6, 1.7, 0.04, 1.4);
  addGround(lib, group, pave, 0.2, 9.35, 17.6, 2.15, 0.04, 1.4);
  addBox(lib, group, bed, 0.3, 0, 5.25, 17.4, 0.07, 2.2, 1.4);
  addBox(lib, group, rail, 0.45, 0.07, 5.72, 17.1, 0.12, 0.08, 0.4);
  addBox(lib, group, rail, 0.45, 0.07, 6.95, 17.1, 0.12, 0.08, 0.4);
  for (let x = 0.8; x < 17.4; x += 0.95) addBox(lib, group, iron, x, 0.05, 5.55, 0.16, 0.05, 1.6, 0.4);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p28-tram-wires',
  name: 'Tram span wires',
  place: 'East Berlin',
  footprint: { w: 18, d: 12 },
  build,
};
