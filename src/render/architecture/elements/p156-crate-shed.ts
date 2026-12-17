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
  tile = 0.35,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 4)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p156-crate-shed',
  name: 'Crate shed',
  place: 'Syria pump station',
  footprint: { w: 5.4, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2ae', roughness: 0.98 });
    const wood = lib.standard('planks', { tint: '#a88455', roughness: 0.9 });
    const woodDark = lib.standard('planks', { tint: '#6e5434', roughness: 0.92 });
    const slat = lib.color('#c4a56c', { roughness: 0.9 });
    const dark = lib.color('#14110e', { roughness: 0.98 });
    const tarp = lib.color('#8d8474', { roughness: 0.95 });
    const tarpDark = lib.color('#5c564c', { roughness: 0.96 });

    addBox(lib, group, sand, 0.1, 0, 0.1, 5.15, 0.03, 4.95, 1.2);
    addBox(lib, group, dark, 1.15, 0.03, 1.05, 2.95, 1.35, 2.85, 0.6);

    const addCrate = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      face: 'z' | 'x',
    ): void => {
      addBox(lib, group, (x + z) % 0.5 > 0.25 ? wood : woodDark, x, y, z, w, h, d, 0.32);
      addBox(lib, group, slat, x + 0.04, y + h - 0.06, z + 0.04, w - 0.08, 0.045, d - 0.08, 0.15);
      addBox(lib, group, slat, x + 0.04, y + 0.05, z + 0.04, w - 0.08, 0.04, d - 0.08, 0.15);
      if (face === 'z') {
        addBox(lib, group, slat, x + 0.05, y + 0.1, z - 0.02, 0.04, h - 0.18, 0.025, 0.1);
        addBox(lib, group, slat, x + w - 0.09, y + 0.1, z - 0.02, 0.04, h - 0.18, 0.025, 0.1);
      } else {
        addBox(lib, group, slat, x - 0.02, y + 0.1, z + 0.05, 0.025, h - 0.18, 0.04, 0.1);
        addBox(lib, group, slat, x - 0.02, y + 0.1, z + d - 0.09, 0.025, h - 0.18, 0.04, 0.1);
      }
    };

    addCrate(0.55, 0.03, 4.15, 0.95, 0.72, 0.55, 'z');
    addCrate(1.58, 0.03, 4.18, 0.72, 0.86, 0.5, 'z');
    addCrate(2.38, 0.03, 4.12, 1.05, 0.68, 0.58, 'z');
    addCrate(3.5, 0.03, 4.2, 0.78, 0.8, 0.48, 'z');
    addCrate(0.7, 0.78, 4.22, 0.82, 0.58, 0.46, 'z');
    addCrate(1.62, 0.92, 4.2, 0.88, 0.52, 0.48, 'z');
    addCrate(2.6, 0.74, 4.25, 0.7, 0.66, 0.42, 'z');
    addCrate(3.45, 0.86, 4.18, 0.8, 0.55, 0.46, 'z');
    addCrate(1.75, 1.48, 4.28, 0.68, 0.4, 0.38, 'z');
    addCrate(3.4, 1.44, 4.22, 0.62, 0.42, 0.4, 'z');

    addCrate(0.48, 0.03, 0.85, 0.52, 0.78, 0.9, 'x');
    addCrate(0.52, 0.03, 1.82, 0.48, 0.66, 1.05, 'x');
    addCrate(0.46, 0.03, 2.95, 0.55, 0.84, 0.75, 'x');
    addCrate(0.48, 0.03, 3.68, 0.52, 0.8, 0.5, 'x');
    addCrate(0.55, 0.84, 1.05, 0.44, 0.55, 0.8, 'x');
    addCrate(0.5, 0.72, 2.05, 0.5, 0.62, 0.95, 'x');
    addCrate(0.58, 1.38, 1.7, 0.4, 0.42, 0.7, 'x');

    addCrate(4.35, 0.03, 0.9, 0.52, 0.7, 0.85, 'x');
    addCrate(4.4, 0.03, 1.85, 0.48, 0.9, 1.0, 'x');
    addCrate(4.32, 0.03, 2.95, 0.55, 0.64, 0.8, 'x');
    addCrate(4.32, 0.03, 3.7, 0.52, 0.72, 0.52, 'x');
    addCrate(4.42, 0.76, 1.15, 0.42, 0.58, 0.75, 'x');
    addCrate(4.38, 0.95, 2.15, 0.48, 0.5, 0.9, 'x');
    addCrate(4.45, 1.48, 1.85, 0.38, 0.36, 0.62, 'x');

    addSpan(lib, group, woodDark, 0.7, 0.2, 4.12, 1.35, 0.62, 4.12, 0.015);
    addSpan(lib, group, woodDark, 2.5, 0.18, 4.1, 3.3, 0.6, 4.1, 0.015);
    addSpan(lib, group, woodDark, 0.46, 0.2, 1.05, 0.46, 0.65, 1.6, 0.015);

    addBox(lib, group, tarp, 0.4, 1.9, 1.15, 4.55, 0.045, 3.15, 0.6);
    addBox(lib, group, tarpDark, 0.55, 1.72, 0.7, 4.2, 0.04, 0.7, 0.4);
    addBox(lib, group, tarp, 3.6, 1.35, 0.85, 0.9, 0.4, 0.04, 0.25);
    addBox(lib, group, tarpDark, 0.45, 1.86, 4.2, 1.3, 0.03, 0.45, 0.3);

    return group;
  },
};
