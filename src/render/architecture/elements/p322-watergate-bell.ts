import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const span = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  a: [number, number, number],
  b: [number, number, number],
): void => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p322-watergate-bell',
  name: 'Watergate bell',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.1, d: 2.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e8e2d4', { roughness: 0.86 });
    const plaster = lib.color('#f1ece2', { roughness: 0.9 });
    const wetStone = lib.color('#b7b2a6', { roughness: 0.72 });
    const door = lib.color('#2a241c', { roughness: 0.88 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.7 });
    const bronze = lib.track(
      new THREE.MeshStandardMaterial({ color: '#8d6234', roughness: 0.38, metalness: 0.72, side: THREE.DoubleSide }),
    );
    const rope = lib.color('#2f7a48', { roughness: 0.8 });
    const tide = lib.color('#35584a', { roughness: 0.9 });
    const tideHigh = lib.color('#6d7a70', { roughness: 0.88 });
    const hole = lib.color('#12110e', { roughness: 0.95 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, water, 2.9, 0.32, 1.2, 0.1, 0, 0.08, 0.6);
    box(lib, group, stone, 2.5, 0.4, 0.36, 0.3, 0, 1.12, 0.35);
    box(lib, group, wetStone, 2.5, 0.08, 0.08, 0.3, 0.32, 1.12, 0.2);
    box(lib, group, plaster, 2.5, 2.35, 0.3, 0.28, 0, 1.4, 0.7);
    box(lib, group, stone, 0.16, 1.85, 0.08, 0.72, 0.28, 1.34, 0.2);
    box(lib, group, stone, 0.16, 1.85, 0.08, 1.72, 0.28, 1.34, 0.2);
    box(lib, group, door, 0.84, 1.62, 0.06, 0.88, 0.3, 1.36, 0.25);
    box(lib, group, tide, 1.7, 0.07, 0.02, 0.55, 0.7, 1.345, 0.1);
    box(lib, group, tideHigh, 1.15, 0.025, 0.015, 0.78, 1.08, 1.34, 0.08);

    box(lib, group, iron, 0.06, 0.05, 0.48, 1.12, 1.74, 0.96, 0.15);
    box(lib, group, iron, 0.1, 0.04, 0.08, 1.1, 1.79, 0.92, 0.1);
    const bell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.1, 0.16, 12, 1, true)), bronze);
    bell.position.set(1.15, 1.5, 1.08);
    group.add(bell);
    const crown = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.028, 0.045, 10)), bronze);
    crown.position.set(1.15, 1.61, 1.08);
    group.add(crown);
    const knob = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.022, 8, 6)), bronze);
    knob.position.set(1.15, 1.645, 1.08);
    group.add(knob);
    const clapper = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.018, 8, 6)), iron);
    clapper.position.set(1.15, 1.46, 1.08);
    group.add(clapper);

    box(lib, group, hole, 0.07, 0.07, 0.16, 1.78, 1.6, 1.38, 0.08);
    span(lib, group, rope, 0.008, [1.15, 1.5, 1.08], [1.15, 1.76, 1.08]);
    span(lib, group, rope, 0.008, [1.15, 1.76, 1.08], [1.81, 1.635, 1.42]);
    span(lib, group, rope, 0.008, [1.81, 1.635, 1.42], [1.84, 1.635, 1.52]);
    return group;
  },
};
