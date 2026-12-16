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
  tile = 1.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const pole = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  sides = 6,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r1, r0, len, sides)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p43-drying-rack',
  name: 'Fish-drying rack',
  place: 'Arctic station',
  footprint: { w: 16, d: 9 },
  build: (lib) => {
    const group = new THREE.Group();
    const wood = lib.standard('planks', { tint: '#8d8478', roughness: 0.94, grayscale: true });
    const woodDark = lib.standard('planks', { tint: '#5e564c', roughness: 0.96, grayscale: true });
    const rope = lib.color('#6a5e4e', { roughness: 0.92 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#7b756c', roughness: 0.98 });

    const xs = [1.55, 3.75, 5.95, 8.15, 10.35, 12.55];
    const zS = 2.05;
    const zN = 6.55;
    const zA = 4.3;
    const yA = 5.5;
    const y0 = 0.22;

    for (let f = 0; f < xs.length; f++) {
      const x = xs[f] ?? 0;
      box(lib, group, stone, 0.42, 0.2, 0.36, x - 0.21, 0, zS - 0.16, 0.8);
      box(lib, group, stone, 0.42, 0.2, 0.36, x - 0.21, 0, zN - 0.18, 0.8);
      pole(lib, group, f % 2 === 0 ? wood : woodDark, 0.075, 0.05, x, y0, zS, x, yA, zA);
      pole(lib, group, f % 2 === 0 ? woodDark : wood, 0.075, 0.05, x, y0, zN, x, yA, zA);
      if (f % 2 === 0) {
        pole(lib, group, woodDark, 0.04, 0.035, x, 1.15, zS + 0.35, x, 2.4, zN - 0.55);
      }
    }

    const first = xs[0] ?? 0;
    const last = xs[xs.length - 1] ?? 0;
    const levels = [0.32, 0.5, 0.68, 0.86];
    for (const f of levels) {
      const y = y0 + (yA - y0) * f;
      const zSouth = zS + (zA - zS) * f;
      const zNorth = zN + (zA - zN) * f;
      pole(lib, group, wood, 0.05, 0.045, first, y, zSouth, last, y + 0.06, zSouth - 0.04);
      pole(lib, group, wood, 0.05, 0.045, first, y, zNorth, last, y + 0.04, zNorth + 0.05);
    }
    pole(lib, group, woodDark, 0.055, 0.04, first, yA, zA, last, yA + 0.05, zA);

    const snowY = y0 + (yA - y0) * 0.86;
    const snowZS = zS + (zA - zS) * 0.86;
    const snowZN = zN + (zA - zN) * 0.86;
    let sx = first;
    let i = 0;
    while (sx < last - 0.2) {
      const len = 0.45 + n01(i, 2) * 0.7;
      if (n01(i, 3) > 0.25) {
        pole(lib, group, snow, 0.09, 0.07, sx, snowY + 0.06, snowZS, sx + len, snowY + 0.1, snowZS);
        pole(lib, group, snow, 0.08, 0.06, sx + 0.1, snowY + 0.05, snowZN, sx + len * 0.8, snowY + 0.12, snowZN);
      }
      if (n01(i, 4) > 0.4) {
        box(lib, group, snow, 0.28, 0.12, 0.22, sx, yA + 0.02, zA - 0.1, 0.5);
      }
      sx += len + 0.25;
      i += 1;
    }

    const netA = xs[1] ?? 0;
    const netB = xs[3] ?? 0;
    const netZ = 3.15;
    for (let row = 0; row < 6; row++) {
      const y = 1.7 + row * 0.48;
      const sag = 0.16 + n01(row, 8) * 0.1;
      const mid = (netA + netB) / 2;
      pole(lib, group, rope, 0.012, 0.012, netA, y, netZ, mid, y - sag, netZ + 0.05);
      pole(lib, group, rope, 0.012, 0.012, mid, y - sag, netZ + 0.05, netB, y - 0.02, netZ);
    }
    for (let col = 0; col < 7; col++) {
      const x = netA + ((netB - netA) * col) / 6;
      pole(lib, group, rope, 0.01, 0.01, x, 1.65, netZ - 0.02, x + 0.05, 4.35, netZ + 0.08);
    }

    const coil = lib.track(new THREE.TorusGeometry(0.28, 0.04, 6, 14));
    coil.rotateX(Math.PI / 2);
    const coilMesh = new THREE.Mesh(coil, rope);
    coilMesh.position.set(2.3, 0.08, 3.4);
    group.add(coilMesh);
    pole(lib, group, rope, 0.018, 0.012, 2.55, 0.1, 3.35, 3.7, 0.85, 2.4);

    return group;
  },
};
