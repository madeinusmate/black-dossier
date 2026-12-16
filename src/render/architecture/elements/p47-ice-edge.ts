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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slab = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  pts: Array<[number, number]>,
  top: number,
  thick: number,
  tilt = 0,
): void => {
  const first = pts[0];
  if (!first) return;
  const shape = new THREE.Shape();
  shape.moveTo(first[0], first[1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (!p) continue;
    shape.lineTo(p[0], p[1]);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, top, 0);
  if (tilt !== 0) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    if (bb) {
      const cx = (bb.min.x + bb.max.x) / 2;
      const cy = (bb.min.y + bb.max.y) / 2;
      const cz = (bb.min.z + bb.max.z) / 2;
      geo.translate(-cx, -cy, -cz);
      const mesh = new THREE.Mesh(lib.track(geo), mat);
      mesh.position.set(cx, cy + 0.22, cz);
      mesh.rotation.z = tilt;
      group.add(mesh);
      return;
    }
  }
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

const rock = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  seed: number,
): void => {
  const geo = worldUvBox(w, h, d, 1.3);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (py < -h * 0.45) continue;
    pos.setXYZ(
      i,
      px + (n01(i, seed) - 0.5) * w * 0.22,
      py + (n01(i, seed + 1) - 0.4) * h * 0.16,
      pz + (n01(i, seed + 2) - 0.5) * d * 0.22,
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p47-ice-edge',
  name: 'Fjord ice edge',
  place: 'Arctic station',
  footprint: { w: 26, d: 20 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.standard('snow', { roughness: 0.9 });
    const blown = lib.standard('snow', { tint: '#d5e2ee', roughness: 0.72 });
    const grey = lib.color('#9aa7b2', { roughness: 0.48, metalness: 0.06 });
    const greyDark = lib.color('#6e7c88', { roughness: 0.55, metalness: 0.05 });
    const water = lib.color('#070b10', { roughness: 0.16, metalness: 0.28 });
    const rockMat = lib.standard('rock', { tint: '#6a655c', roughness: 0.97 });
    const wet = lib.standard('rock', { tint: '#3c4344', roughness: 0.9 });
    const crack = lib.color('#1a2128', { roughness: 0.7 });

    const iceOuter: Array<[number, number]> = [
      [0.45, 6.5],
      [2.3, 3.7],
      [4.5, 6.9],
      [6.7, 4.15],
      [8.9, 7.35],
      [11.1, 4.9],
      [13.3, 7.7],
      [15.5, 5.15],
      [17.9, 8.15],
      [20.3, 5.5],
      [22.7, 8.5],
      [25.45, 6.15],
      [25.5, 19.55],
      [0.4, 19.55],
    ];
    const lead: Array<[number, number]> = [
      [11.55, 7.15],
      [10.95, 8.4],
      [10.35, 10.6],
      [10.05, 13.4],
      [11.45, 15.55],
      [12.85, 13.35],
      [12.25, 10.2],
      [13.15, 8.15],
      [12.15, 6.85],
    ];

    slab(lib, group, water, [
      [0.55, 0.4],
      [0.4, 7.15],
      [2.55, 4.55],
      [4.75, 7.55],
      [6.95, 5.35],
      [9.2, 8.15],
      [10.7, 6.55],
      [10.4, 10.5],
      [10.1, 13.7],
      [11.5, 15.85],
      [12.95, 13.5],
      [12.35, 10.35],
      [13.35, 7.55],
      [14.15, 8.7],
      [16.15, 6.35],
      [18.5, 9.05],
      [20.9, 6.75],
      [23.3, 9.25],
      [25.45, 7.4],
      [25.5, 0.45],
      [14.2, 0.35],
    ], 0.045, 0.035);

    const iceShape = new THREE.Shape();
    const ice0 = iceOuter[0];
    if (ice0) {
      iceShape.moveTo(ice0[0], ice0[1]);
      for (let i = 1; i < iceOuter.length; i++) {
        const p = iceOuter[i];
        if (!p) continue;
        iceShape.lineTo(p[0], p[1]);
      }
      const hole = new THREE.Path();
      const h0 = lead[0];
      if (h0) {
        hole.moveTo(h0[0], h0[1]);
        for (let i = 1; i < lead.length; i++) {
          const p = lead[i];
          if (!p) continue;
          hole.lineTo(p[0], p[1]);
        }
        iceShape.holes.push(hole);
      }
      const geo = new THREE.ExtrudeGeometry(iceShape, { depth: 0.2, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0.22, 0);
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y < 0.16) continue;
        const x = pos.getX(i);
        const z = pos.getZ(i);
        pos.setY(i, y + (n01(i, 4) - 0.45) * 0.06 + Math.sin(x * 0.7 + z * 0.4) * 0.03);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      group.add(new THREE.Mesh(lib.track(geo), snow));
    }

    slab(lib, group, blown, [
      [1.2, 12.4],
      [6.8, 11.2],
      [8.4, 15.6],
      [3.2, 17.2],
    ], 0.3, 0.06);
    slab(lib, group, grey, [
      [16.4, 13.2],
      [21.2, 12.4],
      [22.4, 16.8],
      [17.2, 17.4],
    ], 0.28, 0.05);

    slab(lib, group, grey, [
      [2.6, 5.2],
      [4.8, 4.6],
      [5.6, 6.8],
      [3.4, 7.2],
    ], 0.2, 0.16, 0.14);
    slab(lib, group, greyDark, [
      [6.2, 6.1],
      [8.4, 5.2],
      [9.2, 7.4],
      [6.8, 7.8],
    ], 0.18, 0.14, -0.1);
    slab(lib, group, grey, [
      [13.6, 6.4],
      [16.2, 5.6],
      [17.0, 8.0],
      [14.2, 8.3],
    ], 0.2, 0.15, 0.12);
    slab(lib, group, snow, [
      [18.6, 6.8],
      [21.2, 6.0],
      [22.4, 8.2],
      [19.4, 8.6],
    ], 0.24, 0.12, -0.08);
    slab(lib, group, greyDark, [
      [10.6, 11.4],
      [12.2, 10.8],
      [12.8, 13.2],
      [11.0, 13.6],
    ], 0.16, 0.1, 0.18);

    const cracks: Array<[number, number, number, number]> = [
      [3.2, 8.4, 5.6, 10.2],
      [5.6, 10.2, 7.4, 9.2],
      [8.8, 11.5, 12.2, 13.4],
      [14.4, 10.6, 17.8, 12.8],
      [17.8, 12.8, 19.4, 11.2],
      [4.2, 14.6, 9.6, 16.2],
    ];
    for (const [x0, z0, x1, z1] of cracks) {
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      const mesh = new THREE.Mesh(lib.track(worldUvBox(len, 0.025, 0.07, 0.5)), crack);
      mesh.position.set((x0 + x1) / 2, 0.3, (z0 + z1) / 2);
      mesh.rotation.y = -Math.atan2(dz, dx);
      group.add(mesh);
    }

    rock(lib, group, wet, 3.4, 0.42, 2.2, 17.4, 0, 6.2, 1);
    rock(lib, group, rockMat, 4.2, 0.78, 2.6, 19.2, 0, 7.6, 2);
    rock(lib, group, rockMat, 3.6, 1.15, 3.0, 18.4, 0, 10.2, 3);
    rock(lib, group, wet, 3.8, 0.55, 2.1, 21.0, 0, 5.0, 4);
    rock(lib, group, rockMat, 3.3, 1.35, 3.6, 21.4, 0, 8.8, 5);
    rock(lib, group, rockMat, 2.4, 0.9, 2.2, 16.8, 0.35, 9.4, 6);
    box(lib, group, snow, 2.4, 0.16, 1.5, 19.6, 1.12, 10.6, 1.2);
    box(lib, group, snow, 1.8, 0.14, 1.7, 21.8, 1.28, 9.4, 1.1);
    box(lib, group, snow, 1.6, 0.1, 1.1, 19.8, 0.74, 8.0, 1);

    return group;
  },
};
