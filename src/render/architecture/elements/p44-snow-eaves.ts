import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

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
  tile = 1.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slopeX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z: number,
  depth: number,
  thick: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tile = 1.4,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const span = Math.hypot(dx, dy);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(span, thick, depth, tile)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + depth / 2);
  mesh.rotation.z = Math.atan2(dy, dx);
  group.add(mesh);
};

const gableZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z: number,
  thick: number,
  points: Array<[number, number]>,
): void => {
  const first = points[0];
  if (!first) return;
  const shape = new THREE.Shape();
  shape.moveTo(first[0], first[1]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (!p) continue;
    shape.lineTo(p[0], p[1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.translate(0, 0, z);
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

export const element: ArchitectureElement = {
  id: 'p44-snow-eaves',
  name: 'Unequal snow eaves',
  place: 'Arctic station',
  footprint: { w: 26, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    const red = lib.standard('planks', { tint: '#8d2a24', roughness: 0.9 });
    const grey = lib.standard('planks', { tint: '#8a8176', roughness: 0.94, grayscale: true });
    const iron = lib.standard('corrugated', { tint: '#5e6468', roughness: 0.72, metalness: 0.4 });
    const snow = lib.standard('snow', { roughness: 0.88 });
    const crust = lib.standard('snow', { tint: '#e4e9ee', roughness: 0.96 });
    const ice = lib.color('#e9f3f8', { roughness: 0.22, metalness: 0.08 });
    const shade = lib.standard('snow', { tint: '#c5d2de', roughness: 0.94 });

    const hut = (
      x0: number,
      x1: number,
      z0: number,
      z1: number,
      eave: number,
      ridge: number,
      wall: THREE.Material,
    ): void => {
      const mid = (x0 + x1) / 2;
      box(lib, group, wall, x1 - x0, eave, z1 - z0, x0, 0, z0, 1.4);
      gableZ(lib, group, wall, z1 - 0.12, 0.12, [
        [x0, eave],
        [x1, eave],
        [mid, ridge],
      ]);
      gableZ(lib, group, wall, z0, 0.12, [
        [x0, eave],
        [mid, ridge],
        [x1, eave],
      ]);
      const depth = z1 - z0 + 0.5;
      slopeX(lib, group, wall, z0 - 0.2, depth, 0.08, x0 - 0.18, eave, mid, ridge);
      slopeX(lib, group, wall, z0 - 0.2, depth, 0.08, x1 + 0.18, eave, mid, ridge);
    };

    hut(0.75, 5.45, 2.5, 8.7, 2.18, 5.05, red);
    const steepMid = 3.1;
    const steepZ = 2.35;
    const steepD = 6.5;
    slopeX(lib, group, snow, steepZ, steepD, 0.16, 0.7, 2.32, steepMid, 5.12);
    for (let i = 0; i < 4; i++) {
      const z = 2.5 + i * 1.55;
      slopeX(lib, group, i % 2 ? shade : snow, z, 1.7, 0.2 + n01(i, 1) * 0.18, 5.55, 2.28 + n01(i, 2) * 0.2, steepMid + 0.15, 5.08);
    }
    let zLip = 2.45;
    let n = 0;
    while (zLip < 8.5) {
      const d = 0.28 + n01(n, 4) * 0.42;
      const reach = 0.28 + n01(n, 5) * 0.55;
      const drop = 0.2 + n01(n, 6) * 0.45;
      box(lib, group, snow, reach, drop, d, 5.5, 2.05 - drop * 0.35, zLip, 0.7);
      zLip += d * 0.72;
      n += 1;
    }
    for (let i = 0; i < 11; i++) {
      const len = 0.28 + n01(i, 9) * 0.85;
      const z = 2.7 + i * 0.52;
      box(lib, group, ice, 0.05, len, 0.045, 5.85 + n01(i, 10) * 0.35, 1.85 - len, z, 0.3);
    }

    hut(7.55, 14.55, 3.15, 9.35, 2.02, 2.72, grey);
    const lowMid = 11.05;
    slopeX(lib, group, crust, 3.0, 6.5, 0.38, 7.4, 2.12, lowMid, 2.95);
    slopeX(lib, group, crust, 3.0, 6.5, 0.42, 14.7, 2.08, lowMid, 2.98);
    const roll = lib.track(new THREE.CylinderGeometry(0.28, 0.28, 6.3, 10));
    roll.rotateX(Math.PI / 2);
    const rollMesh = new THREE.Mesh(roll, crust);
    rollMesh.position.set(lowMid, 2.95, 6.25);
    group.add(rollMesh);
    box(lib, group, snow, 0.55, 0.22, 6.2, 7.25, 1.92, 3.15, 1);
    box(lib, group, snow, 0.5, 0.18, 5.8, 14.35, 1.9, 3.3, 1);

    hut(16.25, 24.35, 2.7, 9.15, 2.12, 3.82, iron);
    const bareMid = 20.3;
    slopeX(lib, group, snow, 2.6, 6.7, 0.2, 24.45, 2.28, bareMid + 0.05, 3.9);
    box(lib, group, shade, 0.7, 0.55, 2.4, 23.7, 0.9, 4.2, 1);
    box(lib, group, snow, 0.45, 0.4, 1.6, 24.05, 1.15, 6.8, 1);

    return group;
  },
};
