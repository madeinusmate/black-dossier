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
  tile = 0.25,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius * 0.8, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p157-survey-tripod',
  name: 'Survey tripod',
  place: 'Syria pump station',
  footprint: { w: 3.8, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const wood = lib.color('#6e5034', { roughness: 0.88 });
    const brass = lib.color('#c6a15a', { roughness: 0.38, metalness: 0.72 });
    const red = lib.color('#e23a2c', { roughness: 0.5 });
    const white = lib.color('#f4f1ea', { roughness: 0.55 });
    const cloth = lib.color('#c4332c', { roughness: 0.9 });
    const peg = lib.color('#5c4030', { roughness: 0.9 });

    addBox(lib, group, sand, 0.08, 0, 0.08, 3.62, 0.03, 2.62, 0.8);

    const head: [number, number, number] = [1.45, 1.42, 0.95];
    addSpan(lib, group, wood, head[0], head[1], head[2], 0.38, 0.05, 0.28, 0.02);
    addSpan(lib, group, wood, head[0], head[1], head[2], 2.55, 0.05, 0.32, 0.02);
    addSpan(lib, group, wood, head[0], head[1], head[2], 1.5, 0.05, 1.65, 0.02);
    addSpan(lib, group, brass, 0.38, 0.08, 0.28, 0.55, 0.22, 0.4, 0.012);
    addSpan(lib, group, brass, 2.55, 0.08, 0.32, 2.35, 0.24, 0.45, 0.012);

    const headCup = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 10)), brass);
    headCup.position.set(1.45, 1.48, 0.95);
    group.add(headCup);
    addBox(lib, group, brass, 1.32, 1.52, 0.84, 0.26, 0.1, 0.22, 0.12);
    addBox(lib, group, brass, 1.4, 1.62, 0.9, 0.1, 0.06, 0.1, 0.08);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.012, 5, 10)), brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.45, 1.46, 0.95);
    group.add(ring);

    const bands = [red, white, red, white, red, white, red, white];
    bands.forEach((mat, i) => {
      const seg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.042, 0.042, 0.26, 8)), mat);
      seg.rotation.z = Math.PI / 2;
      seg.position.set(0.48 + i * 0.26, 0.09, 2.2);
      group.add(seg);
    });
    addBox(lib, group, brass, 2.5, 0.06, 2.14, 0.08, 0.06, 0.12, 0.08);

    addSpan(lib, group, peg, 3.25, 0.04, 1.15, 3.25, 0.72, 1.15, 0.015);
    addBox(lib, group, cloth, 3.26, 0.42, 1.15, 0.32, 0.22, 0.02, 0.12);
    addBox(lib, group, white, 3.26, 0.58, 1.15, 0.18, 0.08, 0.02, 0.08);
    addBox(lib, group, sand, 3.1, 0.03, 1.05, 0.18, 0.04, 0.16, 0.1);

    return group;
  },
};
