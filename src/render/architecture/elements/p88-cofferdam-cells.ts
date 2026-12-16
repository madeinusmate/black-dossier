import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 19.4) * 43758.5453;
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
  tile = 1.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSheet = (
  group: THREE.Group,
  geo: THREE.BoxGeometry,
  mat: THREE.Material,
  x: number,
  z: number,
  angle: number,
  h: number,
  width: number,
): void => {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(1, h, width);
  mesh.rotation.y = -angle;
  mesh.position.set(x, h / 2, z);
  group.add(mesh);
  const rib = new THREE.Mesh(geo, mat);
  rib.scale.set(1.25, h + 0.08, Math.min(0.22, width * 0.32));
  rib.rotation.y = -angle;
  rib.position.set(x + Math.cos(angle) * 0.16, (h + 0.08) / 2, z + Math.sin(angle) * 0.16);
  group.add(rib);
};

export const element: ArchitectureElement = {
  id: 'p88-cofferdam-cells',
  name: 'Cofferdam cells',
  place: 'Bratsk dam',
  footprint: { w: 24, d: 22 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p88-cofferdam-cells';

    const steel = lib.color('#667074', { roughness: 0.46, metalness: 0.7 });
    const rust = lib.color('#7a4a32', { roughness: 0.68, metalness: 0.4 });
    const mud = lib.standard('dirt', { tint: '#4a3b2c', roughness: 1 });
    const mudWet = lib.standard('dirt', { tint: '#3a3228', roughness: 0.96 });
    const capMat = lib.standard('concrete', { tint: '#8d9088', roughness: 0.92 });
    const plank = lib.standard('planks', { tint: '#6d5844', roughness: 0.9 });
    const plankDark = lib.standard('planks', { tint: '#4a3a2c', roughness: 0.92 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3c6068',
      roughness: 0.16,
      metalness: 0.08,
      transparent: true,
      opacity: 0.6,
    }));
    const stain = lib.color('#1e2c2a', { roughness: 0.85, metalness: 0.1 });

    const sheetGeo = lib.track(new THREE.BoxGeometry(0.18, 1, 1));

    box(lib, group, water, 23.2, 0.22, 21.2, 0.4, 0.92, 0.4, 4);

    const ring = (cx: number, cz: number, r: number, count: number, capped: boolean): void => {
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const h = capped ? (i % 3 === 0 ? 3.55 : 2.52) : 2.55 + hash(i + cx) * 1.35;
        const width = ((Math.PI * 2 * r) / count) * 1.14;
        const mat = i % 6 === 0 ? rust : steel;
        addSheet(group, sheetGeo, mat, cx + Math.cos(angle) * r, cz + Math.sin(angle) * r, angle, h, width);
      }
      const tide = new THREE.Mesh(lib.track(new THREE.TorusGeometry(r + 0.05, 0.07, 6, 20)), stain);
      tide.rotation.x = Math.PI / 2;
      tide.position.set(cx, 1.14, cz);
      group.add(tide);
    };

    const ax = 6.3;
    const az = 6.4;
    const ar = 3.05;
    ring(ax, az, ar, 20, false);
    const mudA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(ar - 0.7, ar - 0.7, 0.28, 18)), mud);
    mudA.position.set(ax, 1.32, az);
    group.add(mudA);
    box(lib, group, plank, 2.4, 0.06, 0.28, ax - 1.5, 1.46, az - 0.2, 0.6);
    box(lib, group, plankDark, 1.6, 0.06, 0.26, ax - 0.2, 1.48, az + 0.55, 0.6);

    const bx = 17;
    const bz = 6.8;
    const br = 3.2;
    ring(bx, bz, br, 22, true);
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(br - 0.48, br - 0.48, 0.4, 20)), capMat);
    cap.position.set(bx, 2.55, bz);
    group.add(cap);

    const cx = 5.6;
    const cz = 13.5;
    const cw = 9.4;
    const cd = 5.5;
    const nx = 16;
    const nz = 10;
    for (let i = 0; i < nx; i += 1) {
      const px = cx + (i + 0.5) * (cw / nx);
      const width = (cw / nx) * 1.12;
      addSheet(group, sheetGeo, i % 5 === 0 ? rust : steel, px, cz, -Math.PI / 2, 2.3 + hash(i + 4) * 1.4, width);
      addSheet(group, sheetGeo, i % 7 === 2 ? rust : steel, px, cz + cd, Math.PI / 2, 2.45 + hash(i + 30) * 1.2, width);
    }
    for (let i = 0; i < nz; i += 1) {
      const pz = cz + (i + 0.5) * (cd / nz);
      const width = (cd / nz) * 1.12;
      addSheet(group, sheetGeo, steel, cx, pz, Math.PI, 2.35 + hash(i + 60) * 1.25, width);
      addSheet(group, sheetGeo, i % 4 === 1 ? rust : steel, cx + cw, pz, 0, 2.5 + hash(i + 80) * 1.15, width);
    }
    box(lib, group, mudWet, cw - 0.9, 0.22, cd - 0.9, cx + 0.45, 1.2, cz + 0.45, 1.2);
    for (let i = 0; i < 8; i += 1) {
      if (i === 3) continue;
      box(lib, group, i % 2 === 0 ? plank : plankDark, cw - 1.5, 0.07, 0.32, cx + 0.75, 1.4, cz + 0.7 + i * 0.52, 0.7);
    }

    const walk = (x0: number, z0: number, x1: number, z1: number, boards: number): void => {
      box(lib, group, plankDark, Math.abs(x1 - x0) + 0.2, 0.1, 0.12, Math.min(x0, x1) - 0.1, 1.38, z0 - 0.28, 0.5);
      box(lib, group, plankDark, Math.abs(x1 - x0) + 0.2, 0.1, 0.12, Math.min(x0, x1) - 0.1, 1.38, z0 + 0.28, 0.5);
      for (let i = 0; i < boards; i += 1) {
        const t = boards === 1 ? 0.5 : i / (boards - 1);
        const x = x0 + (x1 - x0) * t;
        const z = z0 + (z1 - z0) * t;
        const board = new THREE.Mesh(lib.track(worldUvBox(0.34, 0.06, 1.05, 0.5)), plank);
        board.position.set(x, 1.52, z);
        board.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
        group.add(board);
      }
    };
    walk(9.4, 6.55, 13.7, 6.9, 12);

    const x0 = 14.5;
    const z0 = 10.05;
    const x1 = 13.2;
    const z1 = 13.45;
    for (let i = 0; i < 8; i += 1) {
      const t = i / 7;
      const board = new THREE.Mesh(lib.track(worldUvBox(1.05, 0.06, 0.32, 0.5)), i % 2 ? plankDark : plank);
      board.position.set(x0 + (x1 - x0) * t, 1.52, z0 + (z1 - z0) * t);
      board.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
      group.add(board);
    }
    box(lib, group, plank, 0.12, 1.35, 0.12, 9.2, 0.2, 6.15, 0.4);
    box(lib, group, plank, 0.12, 1.35, 0.12, 13.5, 0.2, 6.55, 0.4);
    box(lib, group, plank, 0.12, 1.35, 0.12, 14.2, 0.2, 10.2, 0.4);
    box(lib, group, plank, 0.12, 1.35, 0.12, 13.0, 0.2, 13.2, 0.4);

    return group;
  },
};
