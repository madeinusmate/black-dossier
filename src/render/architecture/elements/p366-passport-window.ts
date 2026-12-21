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
  tile = 0.4,
): void => {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p366-passport-window',
  name: 'Passport window',
  place: 'Bornholmer',
  front: '-z',
  footprint: { w: 4.8, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const floor = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const worn = lib.color('#6e6a64', { roughness: 0.9 });
    const concrete = lib.standard('concrete', { tint: '#b1aca4', roughness: 0.92 });
    const dark = lib.color('#121416', { roughness: 0.85 });
    const steel = lib.color('#e2e6ea', { roughness: 0.16, metalness: 0.86 });
    const frame = lib.color('#8e949a', { roughness: 0.35, metalness: 0.7 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#9aada8',
        roughness: 0.05,
        metalness: 0.2,
        transparent: true,
        opacity: 0.45,
      }),
    );

    addBox(lib, group, floor, 0, 0, 0, 4.8, 0.05, 3.4, 0.6);
    addBox(lib, group, worn, 1.4, 0.05, 0.35, 1.5, 0.008, 1.5, 0.35);

    const wallZ = 2.15;
    const wallT = 0.5;
    const wallH = 2.55;
    const winX = 1.65;
    const winW = 0.7;
    const winY = 1.32;
    const winH = 0.4;

    addBox(lib, group, concrete, 0.2, 0, wallZ, winX - 0.2, wallH, wallT, 0.5);
    addBox(lib, group, concrete, winX + winW, 0, wallZ, 4.55 - (winX + winW), wallH, wallT, 0.5);
    addBox(lib, group, concrete, winX, 0, wallZ, winW, winY, wallT, 0.45);
    addBox(lib, group, concrete, winX, winY + winH, wallZ, winW, wallH - (winY + winH), wallT, 0.45);

    addBox(lib, group, frame, winX - 0.04, winY - 0.04, wallZ - 0.02, winW + 0.08, 0.04, 0.08, 0.1);
    addBox(lib, group, frame, winX - 0.04, winY + winH, wallZ - 0.02, winW + 0.08, 0.04, 0.08, 0.1);
    addBox(lib, group, frame, winX - 0.04, winY - 0.04, wallZ - 0.02, 0.04, winH + 0.08, 0.08, 0.1);
    addBox(lib, group, frame, winX + winW, winY - 0.04, wallZ - 0.02, 0.04, winH + 0.08, 0.08, 0.1);

    addBox(lib, group, dark, winX + 0.04, winY + 0.03, wallZ + 0.22, winW - 0.08, winH - 0.06, 0.26, 0.2);
    addBox(lib, group, glass, winX + 0.05, winY + 0.04, wallZ + 0.06, winW - 0.1, winH - 0.08, 0.1, 0.15);

    addBox(lib, group, steel, winX - 0.06, 1.26, wallZ - 0.46, winW + 0.14, 0.022, 0.48, 0.15);
    addBox(lib, group, steel, winX - 0.06, 1.24, wallZ - 0.46, winW + 0.14, 0.02, 0.018, 0.1);

    const holeX = 2.62;
    const holeY = 1.4;
    const tunnel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.52, 12)), dark);
    tunnel.rotation.x = Math.PI / 2;
    tunnel.position.set(holeX, holeY, wallZ + wallT / 2);
    group.add(tunnel);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.046, 0.008, 6, 14)), steel);
    ring.position.set(holeX, holeY, wallZ - 0.005);
    group.add(ring);
    for (let i = 0; i < 4; i++) {
      addBox(lib, group, frame, holeX - 0.03, holeY - 0.012 + i * 0.01, wallZ - 0.012, 0.06, 0.004, 0.008, 0.05);
    }

    addBox(lib, group, frame, winX + 0.02, winY + 0.02, wallZ - 0.015, 0.02, 0.02, 0.02, 0.05);
    addBox(lib, group, frame, winX + winW - 0.04, winY + 0.02, wallZ - 0.015, 0.02, 0.02, 0.02, 0.05);
    addBox(lib, group, frame, winX + 0.02, winY + winH - 0.04, wallZ - 0.015, 0.02, 0.02, 0.02, 0.05);
    addBox(lib, group, frame, winX + winW - 0.04, winY + winH - 0.04, wallZ - 0.015, 0.02, 0.02, 0.02, 0.05);

    return group;
  },
};
