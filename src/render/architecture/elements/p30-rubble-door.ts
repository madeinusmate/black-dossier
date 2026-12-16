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
  tile = 0.8,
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
  tile = 1.2,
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
    const wobble = 1 + 0.05 * Math.sin(u * 3 + seed) + 0.03 * Math.cos(v * 4 + seed);
    return [cx + Math.cos(u) * rx * rad * wobble, Math.max(0, height * fall ** 0.78), cz + Math.sin(u) * rz * rad * wobble];
  };
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const p0 = vert(i, j);
      const p1 = vert(i, j + 1);
      const p2 = vert(i + 1, j + 1);
      const p3 = vert(i + 1, j);
      for (const p of [p0, p1, p2, p0, p2, p1, p0, p2, p3, p0, p3, p2]) {
        positions.push(p[0], p[1], p[2]);
        uvs.push(p[0], p[2]);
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
  const brick = lib.standard('brick', { tint: '#8a4a3a', roughness: 0.94 });
  const dust = lib.standard('dirt', { tint: '#8a7b68', roughness: 0.98 });
  const plaster = lib.standard('plaster', { tint: '#c8bba4', roughness: 0.96 });
  const timber = lib.color('#5c4636', { roughness: 0.9 });
  const char = lib.color('#3a3028', { roughness: 0.92 });
  const stone = lib.standard('rock', { tint: '#9a9286', roughness: 0.93 });

  addGround(lib, group, dust, 0.3, 0.4, 7.4, 6.2, 0.012, 1.3);

  addMound(lib, group, dust, 2.05, 3.45, 1.12, 1.28, 1.9, 4);
  addMound(lib, group, brick, 5.75, 3.55, 1.15, 1.22, 1.72, 9);

  const chunks: Array<[number, number, number, number, number, number, THREE.Material]> = [
    [1.15, 0, 2.4, 0.45, 0.28, 0.35, brick],
    [1.7, 0.15, 4.6, 0.38, 0.42, 0.3, brick],
    [2.55, 0, 2.15, 0.5, 0.22, 0.4, plaster],
    [4.7, 0, 2.05, 0.55, 0.3, 0.32, brick],
    [5.4, 0.2, 4.85, 0.4, 0.36, 0.28, brick],
    [6.35, 0, 2.7, 0.48, 0.24, 0.4, dust],
    [6.5, 0.1, 4.3, 0.35, 0.4, 0.3, plaster],
    [1.4, 0, 5.15, 0.6, 0.2, 0.35, brick],
    [5.9, 0, 5.4, 0.42, 0.26, 0.38, brick],
    [2.7, 0.35, 4.9, 0.28, 0.2, 0.22, plaster],
    [0.7, 0, 3.5, 0.55, 0.32, 0.45, dust],
    [6.9, 0, 3.6, 0.4, 0.3, 0.5, brick],
  ];
  for (const [x, y, z, w, h, d, mat] of chunks) addBox(lib, group, mat, x, y, z, w, h, d, 0.4);

  addBox(lib, group, timber, 3.22, 0, 3.25, 0.16, 2.18, 0.26, 0.4);
  addBox(lib, group, timber, 4.22, 0, 3.25, 0.16, 2.18, 0.26, 0.4);
  addBox(lib, group, timber, 3.22, 2.02, 3.25, 1.16, 0.16, 0.26, 0.4);

  const lintel = new THREE.Group();
  lintel.position.set(5.15, 0.32, 2.15);
  lintel.rotation.z = 0.48;
  const lintelGeo = lib.track(worldUvBox(1.55, 0.18, 0.22, 0.5));
  const lintelMesh = new THREE.Mesh(lintelGeo, stone);
  lintelMesh.position.set(0.78, 0, 0);
  lintel.add(lintelMesh);
  group.add(lintel);

  addRod(lib, group, char, 5.5, 0.7, 3.9, 6.4, 1.15, 4.55, 0.04);
  addRod(lib, group, timber, 1.6, 0.5, 3.2, 2.35, 1.05, 2.7, 0.035);
  addRod(lib, group, char, 5.9, 0.4, 3.15, 6.55, 0.85, 2.55, 0.03);
  addBox(lib, group, plaster, 4.55, 0, 4.55, 0.5, 0.1, 0.35, 0.3);
  addBox(lib, group, brick, 2.85, 0, 5.55, 0.32, 0.18, 0.28, 0.3);

  return group;
};

export const element: ArchitectureElement = {
  id: 'p30-rubble-door',
  name: 'Rubble with a door frame',
  place: 'East Berlin',
  footprint: { w: 8, d: 7 },
  build,
};
