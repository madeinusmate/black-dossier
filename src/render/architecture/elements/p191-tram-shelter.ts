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
  tile = 0.6,
): void => {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p191-tram-shelter',
  name: 'Tram shelter',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 8.4, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#9b968c', roughness: 0.96 });
    const iron = lib.color('#2c3330', { roughness: 0.48, metalness: 0.62 });
    const green = lib.color('#3d5a48', { roughness: 0.62, metalness: 0.28 });
    const flake = lib.color('#8a8478', { roughness: 0.84, metalness: 0.12 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c5d4d2',
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.4,
    }));
    const paper = lib.color('#efe6d2', { roughness: 0.88 });
    const wet = lib.color('#4a5550', { roughness: 0.22, metalness: 0.12 });
    const wood = lib.standard('planks', { tint: '#5c4e40', roughness: 0.88 });
    const rail = lib.color('#b7bcc0', { roughness: 0.28, metalness: 0.86 });
    const wire = lib.color('#1a1c1e', { roughness: 0.4, metalness: 0.7 });

    addBox(lib, group, sett, 0.1, 0, 0.1, 8.15, 0.08, 4.35, 1.1);
    addBox(lib, group, rail, 0.25, 0.08, 2.85, 7.9, 0.08, 0.08, 0.25);
    addBox(lib, group, rail, 0.25, 0.08, 3.85, 7.9, 0.08, 0.08, 0.25);
    addRod(lib, group, wire, 0.2, 4.55, 3.15, 8.2, 4.7, 3.15, 0.012);
    addRod(lib, group, wire, 0.2, 4.35, 3.55, 8.2, 4.5, 3.55, 0.01);

    addBox(lib, group, green, 1.15, 0.08, 0.55, 0.14, 2.55, 0.14, 0.25);
    addBox(lib, group, green, 4.55, 0.08, 0.55, 0.14, 2.55, 0.14, 0.25);
    addBox(lib, group, flake, 1.16, 1.1, 0.56, 0.12, 0.35, 0.08, 0.15);
    addBox(lib, group, flake, 4.58, 0.4, 0.56, 0.1, 0.5, 0.06, 0.15);
    addBox(lib, group, iron, 0.85, 2.6, 0.4, 4.1, 0.08, 1.55, 0.4);
    addBox(lib, group, green, 0.95, 2.68, 0.5, 3.9, 0.06, 1.35, 0.35);
    addBox(lib, group, iron, 0.9, 2.55, 0.42, 0.08, 0.12, 1.5, 0.2);
    addBox(lib, group, iron, 4.82, 2.55, 0.42, 0.08, 0.12, 1.5, 0.2);

    addBox(lib, group, wood, 1.35, 0.42, 0.85, 2.35, 0.06, 0.42, 0.4);
    addBox(lib, group, wet, 1.4, 0.48, 0.88, 2.2, 0.015, 0.34, 0.25);
    addBox(lib, group, iron, 1.45, 0.08, 0.9, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, group, iron, 3.5, 0.08, 0.9, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, group, iron, 1.45, 0.08, 1.15, 0.06, 0.36, 0.06, 0.15);
    addBox(lib, group, iron, 3.5, 0.08, 1.15, 0.06, 0.36, 0.06, 0.15);

    addBox(lib, group, iron, 3.85, 1.15, 0.72, 0.55, 0.7, 0.06, 0.25);
    addBox(lib, group, paper, 3.9, 1.22, 0.76, 0.44, 0.55, 0.02, 0.2);
    addBox(lib, group, glass, 3.88, 1.18, 0.79, 0.48, 0.62, 0.015, 0.2);
    addBox(lib, group, inkSafe(lib), 3.96, 1.48, 0.8, 0.32, 0.04, 0.01, 0.1);
    addBox(lib, group, iron, 5.15, 0.08, 1.55, 0.08, 3.4, 0.08, 0.2);
    addRod(lib, group, wire, 5.19, 3.45, 1.59, 5.19, 4.55, 3.2, 0.01);

    return group;
  },
};

const inkSafe = (lib: MaterialLibrary): THREE.Material => lib.color('#1c1a18', { roughness: 0.8 });
