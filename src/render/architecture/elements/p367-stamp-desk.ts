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
  if (w < 0.004 || h < 0.004 || d < 0.004) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBeam = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02 || thick < 0.004) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(thick, len, thick, 0.15)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p367-stamp-desk',
  name: 'Stamp desk',
  place: 'Bornholmer',
  front: '-z',
  footprint: { w: 3.8, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const floor = lib.color('#6e7270', { roughness: 0.72 });
    const wall = lib.standard('concrete', { tint: '#c4beb2', roughness: 0.93 });
    const desk = lib.color('#6a543c', { roughness: 0.78 });
    const top = lib.color('#7a6248', { roughness: 0.62 });
    const cloth = lib.color('#1d4a34', { roughness: 0.8 });
    const paper = lib.color('#f4f0e6', { roughness: 0.75 });
    const ink = lib.color('#1a1a1a', { roughness: 0.6 });
    const red = lib.color('#9c2a28', { roughness: 0.55 });
    const chair = lib.color('#5c4634', { roughness: 0.8 });
    const steel = lib.color('#c8ccd0', { roughness: 0.28, metalness: 0.75 });
    const brass = lib.color('#b08a3e', { roughness: 0.35, metalness: 0.7 });
    const shade = lib.color('#1c6b3c', { roughness: 0.4, metalness: 0.12 });
    const bulb = lib.color('#f3e2b0', { roughness: 0.35, emissive: '#e8c878', emissiveIntensity: 0.7 });
    const mic = lib.color('#2a2c2e', { roughness: 0.45, metalness: 0.5 });
    const handle = lib.color('#4a3424', { roughness: 0.75 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#9aada8',
        roughness: 0.06,
        metalness: 0.16,
        transparent: true,
        opacity: 0.42,
      }),
    );

    addBox(lib, group, floor, 0, 0, 0, 3.8, 0.04, 3.4, 0.45);
    addBox(lib, group, wall, 0.08, 0, 0.15, 0.1, 2.15, 3.05, 0.4);

    const slotX = 1.45;
    const slotW = 0.55;
    const slotY = 1.28;
    const slotH = 0.28;
    const wallZ = 3.05;
    addBox(lib, group, wall, 0.08, 0, wallZ, slotX - 0.08, 2.15, 0.12, 0.4);
    addBox(lib, group, wall, slotX + slotW, 0, wallZ, 3.55 - (slotX + slotW), 2.15, 0.12, 0.4);
    addBox(lib, group, wall, slotX, 0, wallZ, slotW, slotY, 0.12, 0.35);
    addBox(lib, group, wall, slotX, slotY + slotH, wallZ, slotW, 2.15 - (slotY + slotH), 0.12, 0.35);
    addBox(lib, group, glass, slotX + 0.04, slotY + 0.03, wallZ + 0.02, slotW - 0.08, slotH - 0.06, 0.05, 0.1);

    addBox(lib, group, desk, 0.7, 0.04, 1.65, 0.08, 0.7, 0.85, 0.2);
    addBox(lib, group, desk, 2.55, 0.04, 1.65, 0.08, 0.7, 0.85, 0.2);
    addBox(lib, group, desk, 0.7, 0.35, 1.65, 1.93, 0.06, 0.85, 0.25);
    addBox(lib, group, top, 0.65, 0.74, 1.58, 2.05, 0.04, 0.98, 0.25);
    addBox(lib, group, cloth, 0.85, 0.782, 1.75, 1.15, 0.008, 0.55, 0.2);

    const sheet = new THREE.Mesh(lib.track(worldUvBox(0.24, 0.004, 0.32, 0.15)), paper);
    sheet.position.set(1.35, 0.79, 1.95);
    sheet.rotation.y = 0.18;
    group.add(sheet);
    addBox(lib, group, paper, 1.55, 0.785, 1.85, 0.2, 0.006, 0.28, 0.12);
    addBox(lib, group, ink, 1.62, 0.792, 1.95, 0.08, 0.004, 0.05, 0.08);
    addBox(lib, group, red, 1.78, 0.794, 2.05, 0.07, 0.004, 0.06, 0.08);

    addBox(lib, group, red, 2.05, 0.785, 2.15, 0.12, 0.015, 0.09, 0.1);
    addBox(lib, group, desk, 2.08, 0.8, 2.0, 0.045, 0.07, 0.045, 0.08);
    addBox(lib, group, handle, 2.09, 0.86, 2.01, 0.03, 0.045, 0.03, 0.08);

    addBox(lib, group, chair, 1.15, 0.42, 0.7, 0.42, 0.04, 0.4, 0.2);
    addBox(lib, group, chair, 1.18, 0.46, 0.68, 0.36, 0.42, 0.04, 0.15);
    addBox(lib, group, chair, 1.18, 0.04, 0.72, 0.04, 0.38, 0.04, 0.1);
    addBox(lib, group, chair, 1.5, 0.04, 0.72, 0.04, 0.38, 0.04, 0.1);
    addBox(lib, group, chair, 1.18, 0.04, 1.02, 0.04, 0.38, 0.04, 0.1);
    addBox(lib, group, chair, 1.5, 0.04, 1.02, 0.04, 0.38, 0.04, 0.1);

    addBox(lib, group, brass, 2.45, 0.785, 1.85, 0.12, 0.015, 0.12, 0.1);
    addBeam(lib, group, brass, 2.51, 0.8, 1.9, 2.58, 1.12, 1.78, 0.018);
    const shadeMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.15, 0.09, 12)), shade);
    shadeMesh.position.set(2.58, 1.14, 1.76);
    group.add(shadeMesh);
    const bulbMesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.03, 8, 6)), bulb);
    bulbMesh.position.set(2.58, 1.1, 1.76);
    group.add(bulbMesh);

    addBox(lib, group, steel, 0.95, 0.785, 2.15, 0.08, 0.015, 0.08, 0.08);
    addBeam(lib, group, mic, 0.99, 0.8, 2.18, 1.15, 1.05, 2.55, 0.015);
    addBox(lib, group, mic, 1.1, 1.0, 2.5, 0.045, 0.05, 0.07, 0.08);
    addBox(lib, group, steel, 1.11, 1.01, 2.56, 0.025, 0.03, 0.012, 0.05);

    return group;
  },
};
