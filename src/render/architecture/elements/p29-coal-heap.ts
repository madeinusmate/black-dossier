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
  tile = 1,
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
  y = 0.015,
  tile = 1,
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
  const rings = 8;
  const segs = 14;
  const positions: number[] = [];
  const uvs: number[] = [];
  const vert = (i: number, j: number): [number, number, number] => {
    const v = i / rings;
    const u = (j / segs) * Math.PI * 2;
    const rad = Math.sin(v * Math.PI * 0.5);
    const fall = Math.cos(v * Math.PI * 0.5);
    const wobble = 1 + 0.06 * Math.sin(u * 4 + seed) + 0.04 * Math.cos(v * 6 + seed * 1.7);
    return [cx + Math.cos(u) * rx * rad * wobble, Math.max(0, height * fall ** 0.75), cz + Math.sin(u) * rz * rad * wobble];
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

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const plaster = lib.standard('plaster', { tint: '#cbbda6', roughness: 0.94 });
  const coal = lib.color('#141618', { roughness: 0.97, metalness: 0.04 });
  const dust = lib.color('#2a2c2e', { roughness: 0.98 });
  const timber = lib.standard('planks', { tint: '#6a5340', roughness: 0.9 });
  const blade = lib.color('#5c6064', { roughness: 0.42, metalness: 0.62 });
  const handle = lib.color('#6b5342', { roughness: 0.86 });
  const ground = lib.standard('dirt', { tint: '#6e5e4c', roughness: 0.98 });

  addGround(lib, group, ground, 0.15, 0.15, 7.7, 5.6, 0.012, 1.2);
  addBox(lib, group, plaster, 0.25, 0, 0.22, 7.5, 3.25, 0.48, 1.4);
  addBox(lib, group, dust, 1.35, 0.15, 0.7, 4.5, 1.7, 0.04, 0.8);
  addFace(lib, group, coal, [
    [2.1, 1.15, 0.72],
    [5.3, 1.15, 0.72],
    [3.7, 2.35, 0.72],
  ]);
  addBox(lib, group, dust, 3.35, 0.4, 0.7, 0.55, 1.7, 0.03, 0.4);

  addMound(lib, group, coal, 3.55, 1.95, 1.42, 1.15, 1.46, 3);
  addMound(lib, group, coal, 4.35, 2.15, 0.55, 0.42, 0.72, 8);

  addBox(lib, group, timber, 1.7, 0, 3.15, 3.85, 0.46, 0.08, 0.5);
  addBox(lib, group, timber, 1.62, 0, 2.55, 0.1, 0.72, 0.7, 0.4);
  addBox(lib, group, timber, 5.48, 0, 2.55, 0.1, 0.72, 0.7, 0.4);
  addBox(lib, group, timber, 1.7, 0, 2.55, 0.08, 0.4, 0.62, 0.4);
  addBox(lib, group, timber, 5.45, 0, 2.55, 0.08, 0.4, 0.62, 0.4);

  addRod(lib, group, handle, 6.05, 0.08, 3.35, 6.85, 1.22, 2.55, 0.028);
  addBox(lib, group, blade, 5.85, 0.02, 3.15, 0.42, 0.04, 0.32, 0.3);

  const lump = lib.track(new THREE.SphereGeometry(0.11, 8, 6));
  for (const [x, y, z, s] of [
    [2.4, 0.14, 3.55, 1.1],
    [3.1, 0.12, 3.7, 0.8],
    [4.6, 0.16, 3.6, 1.3],
    [5.2, 0.12, 3.45, 0.7],
    [3.8, 0.14, 3.85, 0.9],
  ] as const) {
    const mesh = new THREE.Mesh(lump, coal);
    mesh.position.set(x, y, z);
    mesh.scale.set(s, s * 0.7, s);
    group.add(mesh);
  }
  addGround(lib, group, dust, 1.8, 3.2, 4.2, 1.3, 0.02, 0.8);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p29-coal-heap',
  name: 'Coal heap',
  place: 'East Berlin',
  footprint: { w: 8, d: 6 },
  build,
};
