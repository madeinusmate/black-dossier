import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.55,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const span = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p387-thonet-stack',
  name: 'Thonet stack',
  place: 'Vienna canal',
  footprint: { w: 4.4, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p387-thonet-stack';
    const plaster = lib.standard('plaster', { tint: '#e6dfd2', roughness: 0.92 });
    const beech = lib.standard('planks', { tint: '#3a291f', roughness: 0.72 });
    const cane = lib.color('#c6a56e', { roughness: 0.88 });
    const mirror = lib.color('#1a242c', { roughness: 0.08, metalness: 0.82 });
    const frame = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.55 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5e4ea',
      transparent: true,
      opacity: 0.18,
      roughness: 0.06,
      metalness: 0.08,
    }));
    const sill = lib.standard('rock', { tint: '#d8d2c6', roughness: 0.8 });

    put(group, lib, plaster, 0.2, 0, 0.2, 4.0, 2.7, 0.16, 1);
    put(group, lib, plaster, 0.2, 0, 0.2, 0.22, 2.7, 2.5, 1);
    put(group, lib, plaster, 3.98, 0, 0.2, 0.22, 2.7, 2.5, 1);
    put(group, lib, sill, 0.35, 0, 2.35, 3.7, 0.12, 0.7, 0.5);
    put(group, lib, mirror, 0.85, 0.45, 0.4, 2.7, 1.7, 0.04, 0.6);

    const chair = (x: number, y: number, z: number): void => {
      put(group, lib, cane, x - 0.16, y, z - 0.16, 0.32, 0.02, 0.32, 0.3);
      const seat = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.18, 0.012, 5, 14)), beech);
      seat.rotation.x = Math.PI / 2;
      seat.position.set(x, y + 0.01, z);
      group.add(seat);
      const hoop = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.2, 0.011, 5, 16, Math.PI)), beech);
      hoop.position.set(x, y + 0.28, z - 0.12);
      group.add(hoop);
      span(group, lib, beech, x - 0.14, y, z - 0.12, x - 0.16, y - 0.4, z - 0.16, 0.012);
      span(group, lib, beech, x + 0.14, y, z - 0.12, x + 0.16, y - 0.4, z - 0.16, 0.012);
      span(group, lib, beech, x - 0.14, y, z + 0.12, x - 0.16, y - 0.4, z + 0.16, 0.012);
      span(group, lib, beech, x + 0.14, y, z + 0.12, x + 0.16, y - 0.4, z + 0.16, 0.012);
      span(group, lib, beech, x - 0.16, y, z - 0.08, x - 0.16, y + 0.22, z - 0.14, 0.011);
      span(group, lib, beech, x + 0.16, y, z - 0.08, x + 0.16, y + 0.22, z - 0.14, 0.011);
    };

    for (let i = 0; i < 6; i++) chair(2.2, 0.5 + i * 0.1, 1.15 + i * 0.045);

    put(group, lib, frame, 0.55, 0.32, 2.48, 0.08, 1.95, 0.08, 0.3);
    put(group, lib, frame, 3.77, 0.32, 2.48, 0.08, 1.95, 0.08, 0.3);
    put(group, lib, frame, 0.55, 2.19, 2.48, 3.3, 0.08, 0.08, 0.3);
    put(group, lib, frame, 0.55, 0.32, 2.48, 3.3, 0.08, 0.08, 0.3);
    put(group, lib, frame, 2.12, 0.4, 2.5, 0.06, 1.79, 0.05, 0.25);
    put(group, lib, glass, 0.68, 0.42, 2.42, 3.04, 1.74, 0.03, 0.5);

    return group;
  },
};
