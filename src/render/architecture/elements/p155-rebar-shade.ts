import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p155-rebar-shade',
  name: 'Rebar shade',
  place: 'Syria pump station',
  footprint: { w: 4.5, d: 4.3 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const rebar = lib.color('#6a6248', { roughness: 0.55, metalness: 0.62 });
    const rust = lib.color('#8a4a2e', { roughness: 0.8, metalness: 0.3 });
    const cloth = lib.color('#c4a56c', { roughness: 0.96 });
    const clothDark = lib.color('#a08048', { roughness: 0.97 });
    const wood = lib.standard('planks', { tint: '#7a5a38', roughness: 0.9 });
    const can = lib.color('#8d8880', { roughness: 0.7, metalness: 0.35 });

    addBox(lib, group, sand, 0.12, 0, 0.12, 4.25, 0.03, 4.05, 1.2);

    const rods: Array<[number, number, number, number, number]> = [
      [0.5, 0.55, 1.55, 0.85, 1.35],
      [3.85, 0.6, 1.72, 3.45, 1.4],
      [0.55, 3.55, 1.42, 0.95, 2.55],
      [3.75, 3.5, 1.64, 3.35, 2.6],
    ];
    rods.forEach(([x, z, h, bx, bz]) => {
      addSpan(lib, group, rebar, x, 0.04, z, x, h, z, 0.016);
      addSpan(lib, group, rebar, x, h, z, bx, h + 0.12, bz, 0.014);
      addSpan(lib, group, rust, x, h - 0.02, z, x + (bx - x) * 0.35, h + 0.08, z + (bz - z) * 0.35, 0.01);
    });

    addBox(lib, group, cloth, 0.7, 1.58, 1.25, 3.0, 0.035, 1.55, 0.45);
    addBox(lib, group, clothDark, 0.85, 1.6, 1.35, 1.4, 0.02, 0.7, 0.3);
    addBox(lib, group, cloth, 2.55, 1.22, 2.55, 0.7, 0.4, 0.03, 0.25);
    addBox(lib, group, clothDark, 3.15, 1.5, 1.3, 0.45, 0.08, 0.35, 0.2);
    addSpan(lib, group, rebar, 0.85, 1.67, 1.35, 3.45, 1.62, 1.35, 0.01);
    addSpan(lib, group, rebar, 0.95, 1.55, 2.7, 3.35, 1.7, 2.7, 0.01);

    addBox(lib, group, wood, 1.55, 0.03, 1.85, 0.045, 0.4, 0.045, 0.1);
    addBox(lib, group, wood, 2.05, 0.03, 1.85, 0.045, 0.4, 0.045, 0.1);
    addBox(lib, group, wood, 1.55, 0.03, 2.25, 0.045, 0.4, 0.045, 0.1);
    addBox(lib, group, wood, 2.05, 0.03, 2.25, 0.045, 0.4, 0.045, 0.1);
    addBox(lib, group, wood, 1.48, 0.42, 1.78, 0.68, 0.045, 0.55, 0.2);

    addBox(lib, group, can, 2.7, 0.03, 1.15, 0.26, 0.42, 0.18, 0.15);
    addBox(lib, group, rust, 2.74, 0.2, 1.12, 0.18, 0.12, 0.02, 0.1);
    addBox(lib, group, can, 2.76, 0.45, 1.18, 0.14, 0.06, 0.12, 0.1);
    addSpan(lib, group, rebar, 2.72, 0.48, 1.16, 2.72, 0.58, 1.28, 0.012);
    addSpan(lib, group, rebar, 2.94, 0.48, 1.16, 2.94, 0.58, 1.28, 0.012);
    addSpan(lib, group, rebar, 2.72, 0.58, 1.28, 2.94, 0.58, 1.28, 0.012);

    return group;
  },
};
