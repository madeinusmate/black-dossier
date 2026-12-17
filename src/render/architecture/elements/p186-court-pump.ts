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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rt: number,
  rb: number,
  h: number,
  seg = 10,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rt, rb, h, seg)), mat);
  mesh.position.set(x, y, z);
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
  id: 'p186-court-pump',
  name: 'Court pump',
  place: 'East Berlin',
  footprint: { w: 6.2, d: 5.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#a39e94', roughness: 0.96 });
    const settWet = lib.standard('cobble', { tint: '#5c6568', roughness: 0.38, metalness: 0.16 });
    const stone = lib.standard('rock', { tint: '#c4beb2', roughness: 0.9 });
    const iron = lib.color('#1a1d20', { roughness: 0.36, metalness: 0.76 });
    const moss = lib.color('#3d6846', { roughness: 0.96 });
    const tin = lib.color('#d8dbdf', { roughness: 0.26, metalness: 0.84 });
    const water = lib.color('#243234', { roughness: 0.16, metalness: 0.14 });
    const rust = lib.color('#7a4630', { roughness: 0.86, metalness: 0.22 });

    const settGeo = lib.track(worldUvBox(0.28, 0.055, 0.18, 0.35));
    for (let x = 0.14; x < 5.85; x += 0.32) {
      for (let z = 0.14; z < 5.45; z += 0.22) {
        const dx = x + 0.14 - 3.05;
        const dz = z + 0.09 - 2.48;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.48) continue;
        if (x > 2.1 && x < 4.1 && z > 2.95 && z < 3.75) continue;
        const wet = dist < 1.9 && dz > -0.15 && Math.abs(dx) < dz + 0.85;
        const mesh = new THREE.Mesh(settGeo, wet ? settWet : sett);
        mesh.position.set(x + 0.14, wet ? 0.045 : 0.03, z + 0.09);
        group.add(mesh);
      }
    }

    const shine = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.05, 1.05, 0.015, 18)), water);
    shine.position.set(3.05, 0.08, 2.85);
    group.add(shine);

    addBox(lib, group, stone, 2.15, 0.06, 3.05, 1.78, 0.28, 0.64, 0.45);
    addBox(lib, group, stone, 2.26, 0.34, 3.12, 1.56, 0.07, 0.08, 0.25);
    addBox(lib, group, stone, 2.26, 0.34, 3.54, 1.56, 0.07, 0.08, 0.25);
    addBox(lib, group, stone, 2.15, 0.34, 3.12, 0.11, 0.07, 0.5, 0.25);
    addBox(lib, group, stone, 3.82, 0.34, 3.12, 0.11, 0.07, 0.5, 0.25);
    addBox(lib, group, water, 2.32, 0.32, 3.18, 1.44, 0.035, 0.34, 0.3);
    addBox(lib, group, moss, 2.2, 0.4, 3.08, 1.68, 0.03, 0.06, 0.2);
    addBox(lib, group, moss, 2.18, 0.16, 3.52, 0.22, 0.2, 0.14, 0.2);

    addBox(lib, group, stone, 2.7, 0.05, 2.15, 0.7, 0.2, 0.62, 0.4);
    addCyl(lib, group, rust, 3.05, 0.36, 2.46, 0.17, 0.2, 0.14, 10);
    addCyl(lib, group, iron, 3.05, 0.96, 2.46, 0.11, 0.14, 1.08, 10);
    addCyl(lib, group, iron, 3.05, 1.52, 2.46, 0.15, 0.11, 0.08, 10);
    addRod(lib, group, iron, 3.05, 1.12, 2.46, 3.05, 1.12, 3.18, 0.032);
    addCyl(lib, group, iron, 3.05, 1.08, 3.2, 0.045, 0.03, 0.1, 8);
    addRod(lib, group, iron, 3.16, 0.98, 2.46, 3.16, 1.4, 2.46, 0.028);
    addRod(lib, group, iron, 3.16, 1.36, 2.46, 3.92, 1.68, 2.46, 0.026);
    addBox(lib, group, iron, 3.84, 1.58, 2.38, 0.16, 0.08, 0.16, 0.2);
    addRod(lib, group, tin, 3.05, 1.02, 3.16, 3.32, 0.78, 3.32, 0.008);
    addRod(lib, group, tin, 3.12, 0.9, 3.24, 3.2, 0.82, 3.32, 0.008);
    addRod(lib, group, tin, 3.2, 0.82, 3.32, 3.28, 0.74, 3.36, 0.008);
    addCyl(lib, group, tin, 3.3, 0.66, 3.36, 0.042, 0.036, 0.08, 8);
    addRod(lib, group, tin, 3.26, 0.71, 3.36, 3.34, 0.71, 3.36, 0.007);

    return group;
  },
};
